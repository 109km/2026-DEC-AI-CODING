// Offscreen studio-lit 3D headshot renderer for the Cat Roster sheet (cached per cat, 0 KB bundle cost)
import * as THREE from 'three';
import { createCatRig } from './catBuilder.js';
import { disposeObject3D } from './disposeUtils.js';

export class CatPortraitRenderer {
  constructor() {
    this.cache = new Map();
    this._rt = null;
    this._scene = null;
    this._cam = null;
  }

  render(renderer, envRenderTarget, catConfig) {
    if (!catConfig?.id || !renderer) return null;
    if (this.cache.has(catConfig.id)) {
      return this.cache.get(catConfig.id);
    }

    const S = 256;
    if (!this._rt) {
      this._rt = new THREE.WebGLRenderTarget(S, S, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      });
      this._scene = new THREE.Scene();
      if (envRenderTarget) {
        this._scene.environment = envRenderTarget.texture;
        this._scene.environmentIntensity = 0.28;
      }
      this._scene.add(new THREE.HemisphereLight(0xfef3e4, 0xc9a88c, 0.95));
      const pKey = new THREE.DirectionalLight(0xffebd2, 1.18);
      pKey.position.set(1.6, 2.2, 3.4);
      this._scene.add(pKey);
      const pRim = new THREE.DirectionalLight(0xfff1dc, 0.42);
      pRim.position.set(-2.0, 1.5, -2.0);
      this._scene.add(pRim);
      this._cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
    }

    const rig = createCatRig(catConfig, 'none');
    if (rig.malletGroup) rig.malletGroup.visible = false;
    if (rig.bowlMalletGroup) rig.bowlMalletGroup.visible = false;
    rig.root.rotation.y = 0.12;
    this._scene.add(rig.root);
    rig.root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(rig.headPivot);
    if (catConfig.id === 'mainecoon') {
      // Include Maine Coon's iconic fluffy white lion mane around its face
      box.min.y -= 0.08;
      box.min.x -= 0.09;
      box.max.x += 0.09;
    }
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y) * 0.47;
    const fovRad = THREE.MathUtils.degToRad(this._cam.fov * 0.5);
    const dist = maxSpan / Math.tan(fovRad) + size.z * 0.36;
    const targetY = center.y - size.y * 0.01;
    this._cam.position.set(center.x, targetY + size.y * 0.03, center.z + dist);
    this._cam.lookAt(center.x, targetY, center.z);
    this._cam.updateMatrixWorld(true);

    const prevTarget = renderer.getRenderTarget();
    const prevClearColor = new THREE.Color();
    renderer.getClearColor(prevClearColor);
    const prevClearAlpha = renderer.getClearAlpha();

    renderer.setRenderTarget(this._rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(this._scene, this._cam);

    const pixels = new Uint8Array(S * S * 4);
    renderer.readRenderTargetPixels(this._rt, 0, 0, S, S, pixels);

    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);

    this._scene.remove(rig.root);
    disposeObject3D(rig.root);

    // Convert linear render-target pixels -> ACES Filmic sRGB + flip Y + 2x SSAA downscale to 128x128
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = S;
    rawCanvas.height = S;
    const rctx = rawCanvas.getContext('2d');
    const imgData = rctx.createImageData(S, S);
    const dst = imgData.data;
    const aces = (v) => {
      const x = v * 0.94;
      const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      const clamped = Math.max(0, Math.min(1, y));
      return clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    };

    for (let y = 0; y < S; y++) {
      const srcRow = (S - 1 - y) * S * 4;
      const dstRow = y * S * 4;
      for (let x = 0; x < S; x++) {
        const si = srcRow + x * 4;
        const di = dstRow + x * 4;
        const a = pixels[si + 3];
        if (a === 0) {
          dst[di] = 0;
          dst[di + 1] = 0;
          dst[di + 2] = 0;
          dst[di + 3] = 0;
        } else {
          dst[di] = Math.round(aces(pixels[si] / 255) * 255);
          dst[di + 1] = Math.round(aces(pixels[si + 1] / 255) * 255);
          dst[di + 2] = Math.round(aces(pixels[si + 2] / 255) * 255);
          dst[di + 3] = a;
        }
      }
    }
    rctx.putImageData(imgData, 0, 0);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = 128;
    outCanvas.height = 128;
    const octx = outCanvas.getContext('2d');
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(rawCanvas, 0, 0, 128, 128);

    const url = outCanvas.toDataURL('image/png');
    this.cache.set(catConfig.id, url);
    return url;
  }

  dispose() {
    if (this._rt) {
      this._rt.dispose();
      this._rt = null;
    }
    if (this._scene) {
      disposeObject3D(this._scene);
      this._scene = null;
    }
    this._cam = null;
    this.cache.clear();
  }
}
