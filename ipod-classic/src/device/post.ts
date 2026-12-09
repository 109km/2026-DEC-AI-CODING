import {
  AdditiveBlending,
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

const BLOOM_MIPS = 5;

/**
 * Filmic studio post-processing stack (inspired by Pocketling's post.ts):
 * - 4x MSAA HalfFloat HDR scene target
 * - 5-level Karis-averaged downsample/upsample bloom (soft glints on chrome & glass)
 * - Neutral filmic tone mapping + subtle studio vignette + IGN film grain dithering
 */
export class PostStack {
  private readonly sceneRT: WebGLRenderTarget;
  private readonly mips: WebGLRenderTarget[] = [];
  private readonly quadScene = new Scene();
  private readonly quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quadMesh: Mesh;

  private readonly prefilterMat: ShaderMaterial;
  private readonly downMat: ShaderMaterial;
  private readonly upMat: ShaderMaterial;
  private readonly finalMat: ShaderMaterial;

  constructor(private readonly renderer: WebGLRenderer, width: number, height: number) {
    this.sceneRT = new WebGLRenderTarget(width, height, {
      type: HalfFloatType,
      format: RGBAFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      samples: 4,
    });

    let mw = Math.max(2, Math.floor(width / 2));
    let mh = Math.max(2, Math.floor(height / 2));
    for (let i = 0; i < BLOOM_MIPS; i++) {
      this.mips.push(
        new WebGLRenderTarget(mw, mh, {
          type: HalfFloatType,
          format: RGBAFormat,
          minFilter: LinearFilter,
          magFilter: LinearFilter,
          depthBuffer: false,
          stencilBuffer: false,
        })
      );
      mw = Math.max(2, Math.floor(mw / 2));
      mh = Math.max(2, Math.floor(mh / 2));
    }

    const vert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`;

    this.prefilterMat = new ShaderMaterial({
      uniforms: {
        tInput: { value: this.sceneRT.texture },
        uTexel: { value: new Vector2(1 / width, 1 / height) },
      },
      vertexShader: vert,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform vec2 uTexel;
        varying vec2 vUv;
        vec3 karis(vec3 c) {
          float l = max(c.r, max(c.g, c.b));
          return c / (1.0 + l);
        }
        void main() {
          vec2 d = uTexel;
          vec3 c0 = karis(texture2D(tInput, vUv + vec2(-d.x, -d.y)).rgb);
          vec3 c1 = karis(texture2D(tInput, vUv + vec2( d.x, -d.y)).rgb);
          vec3 c2 = karis(texture2D(tInput, vUv + vec2(-d.x,  d.y)).rgb);
          vec3 c3 = karis(texture2D(tInput, vUv + vec2( d.x,  d.y)).rgb);
          vec3 avg = (c0 + c1 + c2 + c3) * 0.25;
          float lum = max(avg.r, max(avg.g, avg.b));
          float knee = smoothstep(1.08, 1.65, lum);
          gl_FragColor = vec4(avg * knee, 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });

    this.downMat = new ShaderMaterial({
      uniforms: {
        tInput: { value: null },
        uTexel: { value: new Vector2(1, 1) },
      },
      vertexShader: vert,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec2 d = uTexel;
          vec3 c = texture2D(tInput, vUv).rgb * 0.5;
          c += (texture2D(tInput, vUv + vec2(-d.x, -d.y)).rgb
              + texture2D(tInput, vUv + vec2( d.x, -d.y)).rgb
              + texture2D(tInput, vUv + vec2(-d.x,  d.y)).rgb
              + texture2D(tInput, vUv + vec2( d.x,  d.y)).rgb) * 0.125;
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });

    this.upMat = new ShaderMaterial({
      uniforms: {
        tLow: { value: null },
        uTexel: { value: new Vector2(1, 1) },
      },
      vertexShader: vert,
      fragmentShader: `
        uniform sampler2D tLow;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec2 d = uTexel * 1.4;
          vec3 tent = texture2D(tLow, vUv).rgb * 4.0;
          tent += (texture2D(tLow, vUv + vec2(-d.x, 0.0)).rgb
                 + texture2D(tLow, vUv + vec2( d.x, 0.0)).rgb
                 + texture2D(tLow, vUv + vec2(0.0, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2(0.0,  d.y)).rgb) * 2.0;
          tent += (texture2D(tLow, vUv + vec2(-d.x, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2( d.x, -d.y)).rgb
                 + texture2D(tLow, vUv + vec2(-d.x,  d.y)).rgb
                 + texture2D(tLow, vUv + vec2( d.x,  d.y)).rgb);
          gl_FragColor = vec4(tent / 16.0, 1.0);
        }`,
      blending: AdditiveBlending,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    this.finalMat = new ShaderMaterial({
      uniforms: {
        tScene: { value: this.sceneRT.texture },
        tBloom: { value: this.mips[0].texture },
        uBloomStrength: { value: 0.032 },
        uTime: { value: 0 },
      },
      vertexShader: vert,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform float uBloomStrength;
        uniform float uTime;
        varying vec2 vUv;

        // Khronos PBR Neutral tone mapping for clean product photography colors
        vec3 pbrNeutral(vec3 color) {
          const float startCompression = 0.8 - 0.04;
          const float desaturation = 0.15;
          float x = min(color.r, min(color.g, color.b));
          float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
          color -= offset;
          float peak = max(color.r, max(color.g, color.b));
          if (peak < startCompression) return color;
          float d = 1.0 - startCompression;
          float newPeak = 1.0 - d * d / (peak + d - startCompression);
          color *= newPeak / peak;
          float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
          return mix(color, vec3(newPeak), g);
        }

        // Interleaved gradient noise for banding-free studio film grain
        float ign(vec2 p) {
          return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
        }

        void main() {
          vec3 col = texture2D(tScene, vUv).rgb;
          vec3 bloom = texture2D(tBloom, vUv).rgb;
          col += bloom * uBloomStrength;

          // Neutral filmic tone mapping
          col = pbrNeutral(max(col, vec3(0.0)));

          // Gentle studio vignette
          vec2 q = vUv - 0.5;
          float vig = 1.0 - dot(q, q) * 0.24;
          col *= vig;

          // Linear -> sRGB
          col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

          // Subtle photographic film grain + 8-bit dither
          float n = ign(gl_FragCoord.xy + fract(uTime * 17.3) * 64.0) - 0.5;
          col += n * (1.6 / 255.0);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });

    this.quadMesh = new Mesh(new PlaneGeometry(2, 2), this.finalMat);
    this.quadScene.add(this.quadMesh);
  }

  setBloom(strength: number) {
    this.finalMat.uniforms.uBloomStrength.value = Math.max(0, Math.min(0.25, strength));
  }

  resize(width: number, height: number) {
    this.sceneRT.setSize(width, height);
    this.prefilterMat.uniforms.uTexel.value.set(1 / width, 1 / height);
    let mw = Math.max(2, Math.floor(width / 2));
    let mh = Math.max(2, Math.floor(height / 2));
    for (let i = 0; i < BLOOM_MIPS; i++) {
      this.mips[i].setSize(mw, mh);
      mw = Math.max(2, Math.floor(mw / 2));
      mh = Math.max(2, Math.floor(mh / 2));
    }
  }

  render(scene: Scene, camera: Camera, time: number) {
    // 1. Render scene into 4x MSAA HalfFloat HDR buffer
    this.renderer.setRenderTarget(this.sceneRT);
    this.renderer.clear();
    this.renderer.render(scene, camera);

    // 2. Karis-averaged bright-pass prefilter -> mip[0]
    this.quadMesh.material = this.prefilterMat;
    this.prefilterMat.uniforms.tInput.value = this.sceneRT.texture;
    this.renderer.setRenderTarget(this.mips[0]);
    this.renderer.render(this.quadScene, this.quadCam);

    // 3. Downsample pyramid
    this.quadMesh.material = this.downMat;
    for (let i = 1; i < BLOOM_MIPS; i++) {
      const prev = this.mips[i - 1];
      this.downMat.uniforms.tInput.value = prev.texture;
      this.downMat.uniforms.uTexel.value.set(1 / prev.width, 1 / prev.height);
      this.renderer.setRenderTarget(this.mips[i]);
      this.renderer.render(this.quadScene, this.quadCam);
    }

    // 4. Additive upsample tent filter back to mip[0] (no read/write feedback loop!)
    const prevAutoClear = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.quadMesh.material = this.upMat;
    for (let i = BLOOM_MIPS - 1; i > 0; i--) {
      const low = this.mips[i];
      const high = this.mips[i - 1];
      this.upMat.uniforms.tLow.value = low.texture;
      this.upMat.uniforms.uTexel.value.set(1 / low.width, 1 / low.height);
      this.renderer.setRenderTarget(high);
      this.renderer.render(this.quadScene, this.quadCam);
    }
    this.renderer.autoClear = prevAutoClear;

    // 5. Final composite + tone mapping + vignette + grain to screen
    this.quadMesh.material = this.finalMat;
    this.finalMat.uniforms.tBloom.value = this.mips[0].texture;
    this.finalMat.uniforms.uTime.value = time;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.quadScene, this.quadCam);
  }
}
