import {
  Color,
  LinearFilter,
  Mesh,
  MeshDepthMaterial,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { STUDIO_KEY } from './studio';

const SHADOW_RES = 256;
const SHADOW_EXTENT = 14.5;

/**
 * Curved studio seamless paper sweep with a soft, blurred directional drop shadow
 * cast by the floating iPod (exact technique used in Pocketling).
 */
export class Backdrop {
  readonly mesh: Mesh;
  readonly material: ShaderMaterial;
  private readonly depthRT: WebGLRenderTarget;
  private readonly blurRT: WebGLRenderTarget;
  private readonly blurScene = new Scene();
  private readonly blurCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly blurMat: ShaderMaterial;
  private readonly shadowCam: OrthographicCamera;
  private readonly depthMat = new MeshDepthMaterial();

  constructor() {
    this.depthRT = new WebGLRenderTarget(SHADOW_RES, SHADOW_RES, {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      type: UnsignedByteType,
    });
    this.blurRT = new WebGLRenderTarget(SHADOW_RES, SHADOW_RES, {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      type: UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    });

    this.shadowCam = new OrthographicCamera(
      -SHADOW_EXTENT,
      SHADOW_EXTENT,
      SHADOW_EXTENT,
      -SHADOW_EXTENT,
      1,
      40
    );
    this.shadowCam.position.copy(STUDIO_KEY.shadowDir).multiplyScalar(18);
    this.shadowCam.lookAt(0, 0, 0);
    this.shadowCam.updateMatrixWorld();

    this.blurMat = new ShaderMaterial({
      uniforms: {
        tMap: { value: this.depthRT.texture },
        dir: { value: new Vector2(1, 0) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D tMap;
        uniform vec2 dir;
        varying vec2 vUv;
        void main() {
          // 13-tap wide Gaussian blur for realistic softbox shadow diffusion
          float w[7];
          w[0] = 0.145; w[1] = 0.132; w[2] = 0.104; w[3] = 0.072; w[4] = 0.044; w[5] = 0.023; w[6] = 0.011;
          vec2 stepUv = dir * (2.6 / ${SHADOW_RES}.0);
          float acc = texture2D(tMap, vUv).r * w[0];
          for (int i = 1; i < 7; i++) {
            vec2 off = stepUv * float(i);
            acc += (texture2D(tMap, vUv + off).r + texture2D(tMap, vUv - off).r) * w[i];
          }
          gl_FragColor = vec4(acc, acc, acc, 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });
    this.blurScene.add(new Mesh(new PlaneGeometry(2, 2), this.blurMat));

    this.material = new ShaderMaterial({
      uniforms: {
        uPaper: { value: new Color('#EDEAE4') },
        uShadow: { value: this.blurRT.texture },
        uShadowMatrix: { value: this.shadowCam.projectionMatrix.clone().multiply(this.shadowCam.matrixWorldInverse) },
        uShadowStrength: { value: 0.32 },
        uDark: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorld;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uPaper;
        uniform sampler2D uShadow;
        uniform mat4 uShadowMatrix;
        uniform float uShadowStrength;
        uniform float uDark;
        varying vec3 vWorld;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          // Soft studio key-light gradient across the paper sweep (+ cinematic halo on dark backdrops)
          float rad = length(vWorld.xy * vec2(0.052, 0.046) - vec2(-0.08, 0.12));
          float lightGrad = mix(1.04, 0.84, smoothstep(0.0, 1.15, rad));
          float darkHalo = mix(1.55, 0.52, smoothstep(0.0, 1.05, rad));
          float studioGrad = mix(lightGrad, darkHalo, uDark);
          // Subtle fine cotton-paper tooth
          float grain = (hash21(floor(vWorld.xy * 120.0)) - 0.5) * 0.012;

          // Project into directional softbox shadow space with smooth edge falloff (no frustum seam)
          vec4 sp = uShadowMatrix * vec4(vWorld, 1.0);
          vec2 suv = sp.xy / sp.w * 0.5 + 0.5;
          vec2 edgeFade = smoothstep(vec2(0.02), vec2(0.14), suv) * smoothstep(vec2(0.02), vec2(0.14), 1.0 - suv);
          float inBounds = edgeFade.x * edgeFade.y;
          // Depth map encodes closer objects as < 1.0 (white = empty background)
          float occ = (1.0 - texture2D(uShadow, suv).r) * inBounds;
          float shadowAmt = smoothstep(0.015, 0.92, occ) * uShadowStrength * mix(1.0, 1.35, uDark);

          vec3 col = uPaper * (studioGrad + grain);
          vec3 shadowTint = mix(vec3(0.68, 0.66, 0.65), vec3(0.46, 0.48, 0.52), uDark);
          col = mix(col, col * shadowTint, shadowAmt);
          gl_FragColor = vec4(col, 1.0);
        }`,
      depthWrite: false,
    });

    // Large seamless backdrop plane placed gently behind the iPod
    const geo = new PlaneGeometry(90, 90, 1, 1);
    this.mesh = new Mesh(geo, this.material);
    this.mesh.position.set(0, 0, -2.6);
    this.mesh.renderOrder = -10;
  }

  setPaperColor(hex: string, isDark = false) {
    this.material.uniforms.uPaper.value.set(hex);
    this.material.uniforms.uDark.value = isDark ? 1.0 : 0.0;
  }

  setLightDir(dir: Vector3) {
    // Keep shadow projector in front of the paper sweep (+Z) while following key azimuth & elevation
    const safeDir = new Vector3(dir.x, dir.y, Math.max(0.45, Math.abs(dir.z))).normalize();
    this.shadowCam.position.copy(safeDir).multiplyScalar(18);
    this.shadowCam.lookAt(0, 0, 0);
    this.shadowCam.updateMatrixWorld();
    this.material.uniforms.uShadowMatrix.value
      .copy(this.shadowCam.projectionMatrix)
      .multiply(this.shadowCam.matrixWorldInverse);
  }

  setShadowStrength(strength: number) {
    this.material.uniforms.uShadowStrength.value = Math.max(0, Math.min(0.75, strength));
  }

  /**
   * Render the device silhouette depth pass and run a 2-pass separable Gaussian blur.
   */
  updateShadow(renderer: WebGLRenderer, deviceScene: Scene) {
    const prevTarget = renderer.getRenderTarget();
    const prevOverride = deviceScene.overrideMaterial;
    const prevClearColor = renderer.getClearColor(new Color());
    const prevClearAlpha = renderer.getClearAlpha();

    this.mesh.visible = false;
    deviceScene.overrideMaterial = this.depthMat;
    renderer.setClearColor(0xffffff, 1);
    renderer.setRenderTarget(this.depthRT);
    renderer.clear();
    renderer.render(deviceScene, this.shadowCam);

    deviceScene.overrideMaterial = prevOverride;
    this.mesh.visible = true;

    // Horizontal blur: depthRT -> blurRT
    this.blurMat.uniforms.tMap.value = this.depthRT.texture;
    this.blurMat.uniforms.dir.value.set(1, 0);
    renderer.setRenderTarget(this.blurRT);
    renderer.render(this.blurScene, this.blurCam);

    // Vertical blur: blurRT -> depthRT -> blurRT (ping-pong twice for ultra-soft studio shadow)
    this.blurMat.uniforms.tMap.value = this.blurRT.texture;
    this.blurMat.uniforms.dir.value.set(0, 1);
    renderer.setRenderTarget(this.depthRT);
    renderer.render(this.blurScene, this.blurCam);

    this.blurMat.uniforms.tMap.value = this.depthRT.texture;
    this.blurMat.uniforms.dir.value.set(1.5, 0);
    renderer.setRenderTarget(this.blurRT);
    renderer.render(this.blurScene, this.blurCam);

    this.blurMat.uniforms.tMap.value = this.blurRT.texture;
    this.blurMat.uniforms.dir.value.set(0, 1.5);
    renderer.setRenderTarget(this.depthRT);
    renderer.render(this.blurScene, this.blurCam);

    // Final vertical copy into blurRT
    this.blurMat.uniforms.tMap.value = this.depthRT.texture;
    this.blurMat.uniforms.dir.value.set(0.7, 0.7);
    renderer.setRenderTarget(this.blurRT);
    renderer.render(this.blurScene, this.blurCam);

    renderer.setClearColor(prevClearColor, prevClearAlpha);
    renderer.setRenderTarget(prevTarget);
  }
}
