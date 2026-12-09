import {
  CanvasTexture,
  Color,
  CustomBlending,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  SRGBColorSpace,
  type IUniform,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { DIMS } from './dims';
import { GLSL_NOISE, GLSL_WEAR, GLSL_WHEEL_ICONS } from './glsl';

export interface MaterialRig {
  front: MeshPhysicalMaterial;
  center: MeshPhysicalMaterial;
  wheel: MeshPhysicalMaterial;
  back: MeshPhysicalMaterial;
  mask: MeshStandardMaterial;
  lens: MeshPhysicalMaterial;
  darkRecess: MeshStandardMaterial;
  metalTrim: MeshStandardMaterial;
  holdOrange: MeshStandardMaterial;
  setAppearance: (shellHex: string, wheelLight: boolean, roughness?: number) => void;
  setGlassGlare: (amount: number) => void;
  stepTransition: (dt: number) => void;
}

const VERT_PARS = /* glsl */ `
attribute vec4 bake;
varying vec4 vBake;
varying vec3 vObj;
varying vec3 vObjN;
`;

const VERT_MAIN = /* glsl */ `
vBake = bake;
vObj = position;
vObjN = objectNormal;
`;

/**
 * Procedurally render crisp high-res laser-etched back markings for the stainless steel shell.
 * Returns a grayscale CanvasTexture where white = laser-etched frosted aluminum/steel.
 */
function createBackEngravingTexture(): CanvasTexture {
  const w = 1024;
  const h = 1715;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Classic minimalist Apple-inspired bitten fruit silhouette (clean geometric icon)
  ctx.save();
  ctx.translate(w * 0.5, h * 0.34);
  // Subtle rounded pear/apple emblem using bezier curves
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.bezierCurveTo(32, -88, 92, -62, 88, 6);
  ctx.bezierCurveTo(84, 72, 46, 118, 22, 114);
  ctx.bezierCurveTo(8, 111, -8, 111, -22, 114);
  ctx.bezierCurveTo(-46, 118, -84, 72, -88, 6);
  ctx.bezierCurveTo(-92, -62, -32, -88, 0, -68);
  ctx.closePath();
  ctx.fill();
  // Characteristic bite cutout on right side
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(88, -8, 38, 0, Math.PI * 2);
  ctx.fill();
  // Leaf above
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(2, -82);
  ctx.bezierCurveTo(4, -124, 42, -142, 48, -138);
  ctx.bezierCurveTo(46, -104, 24, -84, 2, -82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // "iPod" wordmark
  ctx.font = '400 72px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('iPod', w * 0.5, h * 0.475);

  // "160GB" capacity stamp
  ctx.font = '400 44px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillText('160GB', w * 0.5, h * 0.538);

  // Subtle classic bottom regulatory laser engraving
  ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('Designed in California  ·  Assembled in China', w * 0.5, h * 0.785);
  ctx.font = '400 15px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Model No: A1238   EMC 2173   Rated 5-30Vdc 1A Max', w * 0.5, h * 0.808);
  ctx.fillText('Serial No. 8K93821P9ZS   ·   TM and © Classic Studio', w * 0.5, h * 0.828);

  // Regulatory marks aligned cleanly on a single shared centerline
  const rowY = Math.round(h * 0.862);
  const boxW = 36;
  const boxH = 22;
  const fcX = w * 0.5 - 50;
  const ceX = w * 0.5 + 4;
  const markX = w * 0.5 + 52;

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // FC box centered vertically on rowY
  ctx.strokeRect(fcX - boxW * 0.5, rowY - boxH * 0.5, boxW, boxH);
  ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.fillText('FC', fcX, rowY + 0.5);

  // CE mark centered on rowY
  ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.fillText('CE', ceX, rowY + 1);

  // Circular compliance mark matching exact 22px height (r = 11)
  ctx.beginPath();
  ctx.arc(markX, rowY, boxH * 0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.fillText('!', markX, rowY + 0.5);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterials(): MaterialRig {
  const targetShellColor = new Color('#84868a');
  const currentShellColor = targetShellColor.clone();
  let targetRoughness = 0.40;
  let targetWheelLight = 0.0;

  const uShellColor: IUniform<Color> = { value: currentShellColor };
  const uShellRough: IUniform<number> = { value: targetRoughness };
  const uWheelLight: IUniform<number> = { value: targetWheelLight };
  const backEtchTex = createBackEngravingTexture();

  // 1. Bead-blasted Anodized Space-Gray Aluminum (Front Faceplate)
  const front = new MeshPhysicalMaterial({
    color: new Color('#444649'),
    metalness: 0.74,
    roughness: 0.36,
    clearcoat: 0.10,
    clearcoatRoughness: 0.36,
    envMapIntensity: 1.18,
  });

  front.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uShellColor = uShellColor;
    shader.uniforms.uShellRough = uShellRough;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MAIN}`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uShellColor;
        uniform float uShellRough;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${GLSL_NOISE}
        ${GLSL_WEAR}
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Dynamic anodized aluminum shell color
        diffuseColor.rgb = uShellColor;

        // Analytical per-pixel crevice AO around screen window, click wheel pocket, and parting seam
        float dScreen = ip_sdRoundBox(vObj.xy - vec2(0.0, ${DIMS.SCREEN_CY.toFixed(4)}), vec2(${(DIMS.SCREEN_OUTER_W * 0.5).toFixed(4)}, ${(DIMS.SCREEN_OUTER_H * 0.5).toFixed(4)}), ${DIMS.SCREEN_OUTER_R.toFixed(4)});
        float dWheel = length(vObj.xy - vec2(0.0, ${DIMS.WHEEL_CY.toFixed(4)})) - ${DIMS.WHEEL_RECESS_R.toFixed(4)};
        float screenRimAO = smoothstep(0.0, 0.08, max(dScreen, 0.0));
        float wheelRimAO = smoothstep(0.0, 0.09, max(dWheel, 0.0));
        float creviceAO = vBake.r * mix(0.76, 1.0, screenRimAO) * mix(0.78, 1.0, wheelRimAO);

        // Anodized micro-sparkle bead-blast tonal variation
        vec4 bead1 = ip_noised(vObj * 78.0);
        vec4 bead2 = ip_noised(vObj * 165.0 + vec3(4.2, 9.1, 2.3));
        float sparkle = bead1.x * 0.55 + bead2.x * 0.45;

        // Subtle curved edge-wear brightening along outer aluminum bevel
        float edgeWear = vBake.g * (0.06 + 0.05 * max(0.0, ip_fbm(vObj * 2.4)));
        // Fine skin-oil darkening near lower sides where fingers grip the iPod
        float gripOil = ip_smudge(vObj.xy, vec2(-2.35, -1.9), 0.25, vec2(0.95, 1.65), 11.0) * 0.42
                      + ip_smudge(vObj.xy, vec2(2.35, -1.6), -0.22, vec2(0.95, 1.65), 11.0) * 0.38;

        // Microscopic anodized wear scratches & dust
        float scr = ip_scratches(vObj.xy, 3.2, 11.7) * 0.22;
        float dust = ip_dust(vObj.xy, 14.0);

        diffuseColor.rgb *= (0.94 + 0.09 * sparkle);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.24 + vec3(0.035), edgeWear + scr * 0.6);
        diffuseColor.rgb *= (1.0 - gripOil * 0.09);
        diffuseColor.rgb *= mix(0.52, 1.0, creviceAO);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.77, 0.75), dust * 0.16);
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float rBead = ip_noised(vObj * 95.0).x * 0.045 + ip_noised(vObj * 190.0).x * 0.025;
        float rOil = ip_smudge(vObj.xy, vec2(-2.35, -1.9), 0.25, vec2(0.95, 1.65), 11.0) * 0.35
                   + ip_smudge(vObj.xy, vec2(2.35, -1.6), -0.22, vec2(0.95, 1.65), 11.0) * 0.32;
        float rScr = ip_scratches(vObj.xy, 3.2, 11.7);
        roughnessFactor = clamp(uShellRough + rBead - rOil * 0.07 - vBake.g * 0.035 - rScr * 0.12, 0.20, 0.58);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        // Fine sandblasted anodized aluminum micro-grain normal perturbation
        vec3 nBead = ip_noised(vObj * 135.0).yzw * 0.011 + ip_noised(vObj * 260.0 + 7.3).yzw * 0.006;
        normal = normalize(normal + (viewMatrix * vec4(nBead, 0.0)).xyz);
        `
      );
  };

  // 2. Concave Anodized Aluminum Center Select Button (matches faceplate with subtle radial anodized dish sheen)
  const center = new MeshPhysicalMaterial({
    color: new Color('#444649'),
    metalness: 0.74,
    roughness: 0.35,
    clearcoat: 0.11,
    clearcoatRoughness: 0.34,
    envMapIntensity: 1.22,
  });

  center.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uShellColor = uShellColor;
    shader.uniforms.uShellRough = uShellRough;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MAIN}`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uShellColor;
        uniform float uShellRough;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${GLSL_NOISE}
        ${GLSL_WEAR}
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        diffuseColor.rgb = uShellColor * 0.96;
        float bead = ip_noised(vObj * 95.0).x * 0.06;
        // Center thumb polish slightly darkens & smooths the very center of the dish
        float thumb = exp(-dot(vObj.xy, vObj.xy) * 3.8);
        diffuseColor.rgb *= (0.97 + bead) * mix(0.6, 1.0, vBake.r);
        diffuseColor.rgb *= (1.0 - thumb * 0.05);
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float thumbR = exp(-dot(vObj.xy, vObj.xy) * 3.5);
        roughnessFactor = clamp(uShellRough - 0.01 - thumbR * 0.05 + ip_noised(vObj * 110.0).x * 0.03, 0.22, 0.52);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 nBeadC = ip_noised(vObj * 145.0).yzw * 0.009;
        normal = normalize(normal + (viewMatrix * vec4(nBeadC, 0.0)).xyz);
        `
      );
  };

  // 3. Matte Polycarbonate Click Wheel with SDF Silkscreened Legends (MENU, Prev, Next, Play/Pause)
  const wheel = new MeshPhysicalMaterial({
    color: new Color('#1b1c1f'),
    metalness: 0.02,
    roughness: 0.58,
    sheen: 0.12,
    sheenRoughness: 0.72,
    clearcoat: 0.0,
    clearcoatRoughness: 0.65,
    envMapIntensity: 0.78,
  });

  wheel.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uWheelLight = uWheelLight;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MAIN}`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWheelLight;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${GLSL_NOISE}
        ${GLSL_WEAR}
        ${GLSL_WHEEL_ICONS}
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float r = length(vObj.xy);
        // Subtle crevice darkening right next to outer rim & center button gap
        float rimAO = smoothstep(0.0, 0.08, ${DIMS.WHEEL_OUTER_R.toFixed(4)} - r)
                    * smoothstep(0.0, 0.08, r - ${DIMS.WHEEL_INNER_R.toFixed(4)});
        float grain = ip_noised(vObj * 120.0).x * 0.04;
        // Circular thumb-scroll wear ring around mid-radius (r ~ 1.40 cm)
        float track = exp(-pow((r - 1.38) / 0.36, 2.0));
        float oil = track * (0.28 + 0.18 * ip_noised(vec3(vObj.xy * 2.2, 0.5)).x);
        float dust = ip_dust(vObj.xy, 16.0);

        // Dark matte polycarbonate wheel OR classic Apple white polycarbonate wheel
        vec3 darkPoly = vec3(0.022, 0.023, 0.026) * (0.94 + grain) * mix(0.68, 1.0, rimAO);
        vec3 lightPoly = vec3(0.76, 0.77, 0.79) * (0.97 + grain * 0.5) * mix(0.84, 1.0, rimAO);
        vec3 poly = mix(darkPoly, lightPoly, uWheelLight);
        poly = mix(poly, poly * mix(0.88, 0.96, uWheelLight), oil * 0.32);

        // Crisp silkscreened legends (white ink on dark wheel, satin gray ink on white wheel)
        float aa = max(fwidth(vObj.x), fwidth(vObj.y)) * 1.15;
        float ink = step(-0.002, vObj.z) * ip_wheelIcons(vObj.xy, max(aa, 0.004));
        vec3 inkCol = mix(vec3(0.84, 0.85, 0.87), vec3(0.24, 0.25, 0.28), uWheelLight);

        diffuseColor.rgb = mix(poly, inkCol, ink);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.69, 0.67), dust * 0.14 * (1.0 - ink) * (1.0 - uWheelLight * 0.6));
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float rW = length(vObj.xy);
        float trackW = exp(-pow((rW - 1.38) / 0.36, 2.0));
        float aaR = max(fwidth(vObj.x), fwidth(vObj.y)) * 1.15;
        float inkR = step(-0.002, vObj.z) * ip_wheelIcons(vObj.xy, max(aaR, 0.004));
        float grainR = ip_noised(vObj * 140.0).x * 0.04;
        // Thumbs polish the circular scroll track slightly smoother; ink is slightly crisper
        roughnessFactor = clamp(0.58 + grainR - trackW * 0.13 - inkR * 0.12, 0.30, 0.72);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        // Subtle matte polycarbonate micro-pebble normal
        vec3 nPebble = ip_noised(vObj * 180.0).yzw * 0.009;
        normal = normalize(normal + (viewMatrix * vec4(nPebble, 0.0)).xyz);
        `
      );
  };

  // 4. Mirror-Polished Stainless Steel Back Shell with Laser Engraving & Authentic Hairline Scratches
  const back = new MeshPhysicalMaterial({
    color: new Color('#eceef2'),
    metalness: 0.975,
    roughness: 0.062,
    clearcoat: 0.14,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.12,
  });

  back.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.tEtch = { value: backEtchTex };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MAIN}`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D tEtch;
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${GLSL_NOISE}
        ${GLSL_WEAR}
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Map back face object XY to laser-etching UVs (flipped X because viewing from -Z)
        vec2 eUv = vec2(-vObj.x / ${DIMS.W.toFixed(4)} + 0.5, vObj.y / ${DIMS.H.toFixed(4)} + 0.5);
        float onBack = smoothstep(-0.35, -0.75, vObjN.z)
                     * step(0.02, eUv.x) * step(eUv.x, 0.98)
                     * step(0.02, eUv.y) * step(eUv.y, 0.98);
        float etch = texture2D(tEtch, eUv).r * onBack;

        // Mirror stainless steel with subtle warm chrome tint + laser-etched frosted markings
        vec3 steel = vec3(0.84, 0.85, 0.87) * mix(0.42, 1.0, vBake.r);
        vec3 frosted = vec3(0.42, 0.43, 0.45);
        diffuseColor.rgb = mix(steel, frosted, etch * 0.72);
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        vec2 eUvR = vec2(-vObj.x / ${DIMS.W.toFixed(4)} + 0.5, vObj.y / ${DIMS.H.toFixed(4)} + 0.5);
        float onBackR = smoothstep(-0.35, -0.75, vObjN.z)
                      * step(0.02, eUvR.x) * step(eUvR.x, 0.98)
                      * step(0.02, eUvR.y) * step(eUvR.y, 0.98);
        float etchR = texture2D(tEtch, eUvR).r * onBackR;

        // Iconic iPod Classic mirror-back micro-scratches & faint finger smudges!
        float hairlines = ip_scratches(vObj.xy, 2.2, 3.1) * 0.7
                        + ip_scratches(vObj.xy * 1.4, 4.5, 19.4) * 0.45;
        float smudges = ip_smudge(vObj.xy, vec2(0.85, -1.2), 0.4, vec2(1.3, 1.8), 10.0) * 0.35
                      + ip_smudge(vObj.xy, vec2(-1.1, 0.9), -0.5, vec2(1.4, 1.5), 9.0) * 0.28;

        roughnessFactor = clamp(0.048 + hairlines * 0.14 + smudges * 0.11 + etchR * 0.44, 0.035, 0.62);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        // Microscopic polish wave + hairline scratch glint on chrome
        vec3 nChrome = ip_noised(vObj * 1.6).yzw * 0.0025;
        float hGrad = ip_scratches(vObj.xy + vec2(0.004, 0.0), 2.2, 3.1) - ip_scratches(vObj.xy, 2.2, 3.1);
        normal = normalize(normal + (viewMatrix * vec4(nChrome + vec3(hGrad * 0.04, 0.0, 0.0), 0.0)).xyz);
        `
      );
  };

  // 5. Recessed Glossy Black Mask around the active LCD
  const mask = new MeshStandardMaterial({
    color: new Color('#050506'),
    roughness: 0.18,
    metalness: 0.05,
  });

  // 6. Optical Glass Cover Lens (subtle specular reflection over LCD without washing out blacks)
  const lens = new MeshPhysicalMaterial({
    color: new Color('#000000'),
    metalness: 0.0,
    roughness: 0.04,
    ior: 1.48,
    reflectivity: 0.52,
    clearcoat: 0.42,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.015,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    envMapIntensity: 0.36,
  });

  lens.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MAIN}`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec4 vBake;
        varying vec3 vObj;
        varying vec3 vObjN;
        ${GLSL_NOISE}
        ${GLSL_WEAR}
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float gSmudge = ip_smudge(vObj.xy, vec2(1.1, 2.2), 0.35, vec2(1.2, 1.0), 12.0) * 0.25
                      + ip_smudge(vObj.xy, vec2(-1.4, 3.1), -0.4, vec2(1.0, 1.2), 11.0) * 0.20;
        float gScr = ip_scratches(vObj.xy, 3.5, 42.1) * 0.22;
        roughnessFactor = clamp(0.022 + gSmudge * 0.14 + gScr * 0.12, 0.015, 0.35);
        `
      )
      .replace(
        '#include <dithering_fragment>',
        `
        // Faint dust speck glints on the glass lens
        float gDust = ip_dust(vObj.xy, 18.0);
        gl_FragColor.rgb += vec3(0.32, 0.31, 0.30) * gDust * 0.22;
        #include <dithering_fragment>
        `
      );
  };

  // 7. Hardware port/switch accent materials
  const darkRecess = new MeshStandardMaterial({
    color: new Color('#0b0c0e'),
    roughness: 0.72,
    metalness: 0.1,
  });

  const metalTrim = new MeshStandardMaterial({
    color: new Color('#8c9096'),
    roughness: 0.26,
    metalness: 0.92,
  });

  const holdOrange = new MeshStandardMaterial({
    color: new Color('#ff6b1a'),
    roughness: 0.35,
    metalness: 0.0,
  });

  return {
    front,
    center,
    wheel,
    back,
    mask,
    lens,
    darkRecess,
    metalTrim,
    holdOrange,
    setAppearance(shellHex, wheelLight, roughness = 0.38) {
      targetShellColor.set(shellHex);
      targetWheelLight = wheelLight ? 1.0 : 0.0;
      targetRoughness = roughness;
    },
    setGlassGlare(amount) {
      const a = Math.max(0, Math.min(1.5, amount));
      lens.envMapIntensity = a * 0.95;
      lens.clearcoat = Math.min(1.0, a * 1.05);
      lens.reflectivity = Math.min(1.0, a * 1.1);
      lens.opacity = Math.min(0.08, a * 0.04);
    },
    stepTransition(dt) {
      const k = 1 - Math.exp(-Math.min(dt, 0.05) * 9.5);
      currentShellColor.lerp(targetShellColor, k);
      uShellRough.value += (targetRoughness - uShellRough.value) * k;
      uWheelLight.value += (targetWheelLight - uWheelLight.value) * k;
    },
  };
}
