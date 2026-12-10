import {
  LinearFilter,
  LinearMipmapLinearFilter,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  UnsignedByteType,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

/**
 * Anti-aliased 320x240 RGB subpixel LCD shader (inspired by Pocketling's lcd.ts).
 * Copies the high-res iPod OS canvas texture into a mipmapped target, then renders
 * analytical box-filtered RGB subpixel stripes up close that smoothly blend into
 * mip-filtered sampling at distance (preventing Moiré shimmer), plus subtle
 * backlight falloff and off-axis LCD viewing-angle contrast shift.
 */
export class LcdScreen {
  readonly material: ShaderMaterial;
  private readonly rt: WebGLRenderTarget;
  private readonly copyScene = new Scene();
  private readonly copyCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly copyMat: ShaderMaterial;

  constructor(private readonly renderer: WebGLRenderer) {
    this.rt = new WebGLRenderTarget(640, 480, {
      minFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,
      type: UnsignedByteType,
      colorSpace: SRGBColorSpace,
      generateMipmaps: true,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this.rt.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    this.copyMat = new ShaderMaterial({
      uniforms: { tMap: { value: null as Texture | null } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          gl_FragColor = vec4(texture2D(tMap, vUv).rgb, 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.copyScene.add(new Mesh(new PlaneGeometry(2, 2), this.copyMat));

    this.material = new ShaderMaterial({
      uniforms: {
        tLcd: { value: this.rt.texture },
        uCells: { value: new Vector2(320, 240) },
        uBacklight: { value: 1.0 },
        uDirectSrgb: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vViewN;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = mv.xyz;
          vViewN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D tLcd;
        uniform vec2 uCells;
        uniform float uBacklight;
        uniform float uDirectSrgb;
        varying vec2 vUv;
        varying vec3 vViewPos;
        varying vec3 vViewN;

        // Analytical 1D box-filtered stripe coverage over [lo, hi] within a repeating unit cell
        float cover(float p, float w, float lo, float hi) {
          float a = p - 0.5 * w;
          float b = p + 0.5 * w;
          float ia = floor(a);
          float ib = floor(b);
          float fa = a - ia;
          float fb = b - ib;
          float span = hi - lo;
          if (ia == ib) {
            return max(0.0, min(fb, hi) - max(fa, lo)) / max(w, 1e-5);
          }
          float left = max(0.0, hi - max(fa, lo));
          float right = max(0.0, min(fb, hi) - lo);
          float mid = max(0.0, (ib - ia - 1.0) * span);
          return (left + right + mid) / max(w, 1e-5);
        }

        void main() {
          vec2 cell = vUv * uCells;
          vec2 fw = max(fwidth(cell), vec2(1e-4));

          // Nearest pixel-center sample for crisp subpixel rendering up close (decode sRGB -> Linear)
          vec2 snappedUv = (floor(cell) + 0.5) / uCells;
          vec3 pxCol = pow(max(texture2D(tLcd, snappedUv).rgb, vec3(0.0)), vec3(2.2));
          // Mip-filtered sample for smooth anti-aliased appearance at normal viewing distance
          vec3 mipCol = pow(max(texture2D(tLcd, vUv).rgb, vec3(0.0)), vec3(2.2));

          // RGB vertical subpixel stripes with subtle inter-pixel black matrix gaps
          float covY = cover(cell.y, fw.y, 0.06, 0.94);
          vec3 covRGB = vec3(
            cover(cell.x, fw.x, 0.05, 0.31),
            cover(cell.x, fw.x, 0.37, 0.63),
            cover(cell.x, fw.x, 0.69, 0.95)
          ) * covY;

          // Boost energy to compensate for black matrix duty cycle (~0.78 * 0.88)
          vec3 subpixelCol = pxCol * covRGB * 3.55;

          // Smoothly blend subpixel matrix -> mip-filtered image when zoomed in (>2.2 screen px per LCD cell)
          // Prevents any Moire vertical banding at normal viewing distance while showing real RGB stripes up close
          float pxSize = max(fw.x, fw.y);
          float subMix = 1.0 - smoothstep(0.18, 0.45, pxSize);
          vec3 col = mix(mipCol, subpixelCol, subMix * 0.75);

          // Realistic LED backlight edge vignette & subtle cool-white LCD tint
          vec2 edge = abs(vUv - 0.5) * 2.0;
          float vig = 1.0 - 0.065 * dot(edge * edge, vec2(0.65, 0.85));

          // Realistic TN-LCD off-axis viewing angle shift (slight contrast drop & cool shift at grazing angles)
          vec3 V = normalize(-vViewPos);
          float ndv = clamp(dot(normalize(vViewN), V), 0.0, 1.0);
          float angleLift = pow(1.0 - ndv, 2.2);
          col = mix(col, col * vec3(0.84, 0.89, 0.97) + vec3(0.015, 0.018, 0.024), angleLift * 0.50);

          // Output linear HDR radiance into PostStack (or encode sRGB directly when PostStack is bypassed)
          vec3 lit = (col * 0.98 + vec3(0.005, 0.006, 0.008)) * vig * uBacklight * 1.12;
          vec3 outCol = mix(lit, pow(max(lit, vec3(0.0)), vec3(1.0 / 2.2)), uDirectSrgb);
          gl_FragColor = vec4(outCol, 1.0);
        }`,
      toneMapped: false,
    });
  }

  /**
   * Copy updated iPod OS canvas texture into the mipmapped render target.
   */
  updateTexture(sourceTex: Texture) {
    this.copyMat.uniforms.tMap.value = sourceTex;
    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.copyScene, this.copyCam);
    this.renderer.setRenderTarget(prevTarget);
  }

  setBacklight(level: number) {
    this.material.uniforms.uBacklight.value = level;
  }

  setDirectSrgb(enabled: boolean) {
    this.material.uniforms.uDirectSrgb.value = enabled ? 1.0 : 0.0;
  }
}
