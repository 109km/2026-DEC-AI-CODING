import { ANKLET_COLLECTION, HERO_ASSETS, SURFACE_SEGMENTS } from '../data/collection';

const STAGE_W = 3840;
const STAGE_H = 2160;
const DETAIL_ZOOM = 2.25;
export const SCANNER_TOTAL_W = 0.44; // 4 crisp bands × 11% each (like KARMELITA)

const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vUv = pos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const HERO_FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uCompDay;
uniform sampler2D uCompEve;
uniform sampler2D uSoloDay;
uniform sampler2D uSoloEve;
uniform sampler2D uSoloHD;
uniform sampler2D uSoloHDEve;
uniform sampler2D uNormals;
uniform sampler2D uNormalsBare;
uniform sampler2D uDepth;
uniform sampler2D uDepthSmooth;
uniform sampler2D uSegments;
uniform sampler2D uSparkle;

uniform vec2 uResolution;
uniform vec2 uPointer;       // normalized -1..1
uniform float uTime;
uniform float uEveningMix;   // 0 = day, 1 = evening
uniform float uSoloMix;      // 0 = full worn stack, 1 = solo focused anklet
uniform float uSoloHDMix;    // 0..1 seamless pixel-locked 4K solo detail blend
uniform vec4 uSoloRect;      // (x0, y0, w, h) exact normalized crop box of uSoloHD
uniform float uSelectedItem; // 1..6 when inspecting
uniform float uInspectorOn;  // 0 = off, 1 = on
uniform float uWipeX;        // 0..1 screen x where 4-band perception scanner begins
uniform float uHoveredItem;  // 0 = none, 1..6 = anklet index
uniform float uItemActive[6];
uniform float uFocusZoom;    // 0 = full ankle (1.0x), 1 = zoomed in-page focus (2.25x)
uniform vec2 uFocusAnchor;   // normalized uv anchor for in-page camera zoom

vec2 coverUv(vec2 screenUv, float overscan) {
  float viewAspect = uResolution.x / max(uResolution.y, 1.0);
  float imgAspect = 16.0 / 9.0;
  vec2 uv = screenUv - 0.5;
  if (viewAspect > imgAspect) {
    uv.y *= imgAspect / viewAspect;
  } else {
    uv.x *= viewAspect / imgAspect;
  }
  uv /= overscan;
  return uv + 0.5;
}

float sampleSmoothDepth(vec2 uv) {
  vec3 d = texture(uDepthSmooth, uv).rgb;
  return clamp(dot(d, vec3(0.38, 0.44, 0.18)), 0.0, 1.0);
}

// AMD FidelityFX CAS (Contrast Adaptive Sharpening)
vec3 sampleCAS(sampler2D tex, vec2 uv, vec2 px, float sharpness) {
  vec3 c = texture(tex, uv).rgb;
  vec3 n = texture(tex, uv + vec2(0.0, -px.y)).rgb;
  vec3 s = texture(tex, uv + vec2(0.0,  px.y)).rgb;
  vec3 w = texture(tex, uv + vec2(-px.x, 0.0)).rgb;
  vec3 e = texture(tex, uv + vec2( px.x, 0.0)).rgb;

  vec3 mn = min(c, min(min(n, s), min(w, e)));
  vec3 mx = max(c, max(max(n, s), max(w, e)));

  vec3 amp = clamp(min(mn, 1.0 - mx) / max(mx, vec3(1e-4)), 0.0, 1.0);
  amp = sqrt(amp);
  vec3 weight = amp * (-1.0 / mix(8.0, 4.8, sharpness));
  vec3 outCol = (c + (n + s + w + e) * weight) / (1.0 + 4.0 * weight);
  return clamp(outCol, 0.0, 1.0);
}

int decodeAnkletId(vec3 rgb) {
  vec3 c = rgb * 255.0;
  float bestD = 999999.0;
  int bestId = 0;
  vec3 pal[6];
  pal[0] = vec3(255.0, 42.0, 85.0);
  pal[1] = vec3(255.0, 170.0, 0.0);
  pal[2] = vec3(0.0, 217.0, 100.0);
  pal[3] = vec3(0.0, 200.0, 255.0);
  pal[4] = vec3(182.0, 76.0, 255.0);
  pal[5] = vec3(255.0, 79.0, 216.0);

  for (int i = 0; i < 6; i++) {
    vec3 diff = c - pal[i];
    float d = dot(diff, diff);
    if (d < bestD) {
      bestD = d;
      bestId = i + 1;
    }
  }
  return (bestD < 1800.0) ? bestId : 0;
}

bool isItemActive(int id) {
  if (id == 1) return uItemActive[0] > 0.5;
  if (id == 2) return uItemActive[1] > 0.5;
  if (id == 3) return uItemActive[2] > 0.5;
  if (id == 4) return uItemActive[3] > 0.5;
  if (id == 5) return uItemActive[4] > 0.5;
  if (id == 6) return uItemActive[5] > 0.5;
  return false;
}

// Optical diamond diffraction starburst: razor-thin pinpoint spikes ONLY on 1-2 moving peak facets
// (ZERO flat white wash over the diamond face so every dark internal pavilion facet stays 100% crisp!)
vec3 diamondStarburst(vec2 uv, vec2 px, float phase, float activeGate, float lightAlign) {
  if (activeGate < 0.05) return vec3(0.0);

  float primary = 0.0;
  float fireR = 0.0;
  float fireB = 0.0;

  vec2 ax1 = vec2(0.97, 0.24) * px;
  vec2 ax2 = vec2(-0.24, 0.97) * px;

  for (int i = 1; i <= 6; i++) {
    float fi = float(i);
    float w1 = exp(-fi * 0.56);
    float step1 = fi * 1.9;
    float a1 = smoothstep(0.92, 0.995, texture(uSparkle, uv + ax1 * step1).r);
    float a2 = smoothstep(0.92, 0.995, texture(uSparkle, uv - ax1 * step1).r);
    float b1 = smoothstep(0.92, 0.995, texture(uSparkle, uv + ax2 * step1).r);
    float b2 = smoothstep(0.92, 0.995, texture(uSparkle, uv - ax2 * step1).r);
    primary += (a1 + a2 + b1 + b2) * w1;
    fireR += (a1 + b1) * w1 * 0.16;
    fireB += (a2 + b2) * w1 * 0.16;
  }

  // Sharp selective glint wave: only isolated pinpoint facets sparkle as cursor moves, preserving 98% of facets untouched
  float cellWave = sin(phase * 2.4 + uv.x * 84.0 + uv.y * 58.0);
  float twinkle = pow(max(0.0, cellWave), 5.0);

  float intensity = primary * 0.11 * twinkle * (0.25 + 0.85 * lightAlign) * activeGate;
  vec3 tint = vec3(1.0 + fireR, 0.99, 0.97 + fireB);
  return tint * intensity;
}

void main() {
  // Continuous in-page camera zoom onto uFocusAnchor (1.0x -> 2.25x, clamped to [0,1])
  vec2 screenBase = coverUv(vUv, 1.016);
  float targetZoom = mix(1.0, 2.25, uFocusZoom);
  vec2 halfSpan = vec2(0.5) / targetZoom;
  vec2 clampedCenter = clamp(mix(vec2(0.5), uFocusAnchor, uFocusZoom), halfSpan, vec2(1.0) - halfSpan);
  vec2 baseUv = (screenBase - 0.5) / targetZoom + clampedCenter;

  // Smooth low-frequency depth parallax + gentle camera glide (zero jewelry tearing!)
  float ds = sampleSmoothDepth(baseUv);
  float parallaxScale = mix(0.0055, 0.0028, uFocusZoom);
  vec2 panOffset = uPointer * ((ds - 0.48) * parallaxScale + mix(0.003, 0.006, uFocusZoom));
  vec2 uv = clamp(baseUv - panOffset, vec2(0.001), vec2(0.999));

  vec2 px = 1.0 / vec2(3840.0, 2160.0);

  // Determine jewelry visibility first so CAS sharpening keeps porcelain skin ultra-smooth while making 4K jewelry razor-sharp
  vec3 segRgb = texture(uSegments, uv).rgb;
  int itemId = decodeAnkletId(segRgb);
  bool wornInStack = isItemActive(itemId);
  bool isSelected = (uSelectedItem > 0.5 && abs(float(itemId) - uSelectedItem) < 0.25);
  float stackVis = wornInStack ? 1.0 : 0.0;
  float soloVis = isSelected ? 1.0 : 0.0;
  float jewelVis = mix(stackVis, soloVis, uSoloMix);

  // Subtle CAS on porcelain skin (0.08), crisp CAS on jewelry & facets (0.42)
  float casAmt = mix(0.08, 0.42, jewelVis);

  // Full worn stack (native 4K 3840x2160)
  vec3 stackDay = sampleCAS(uCompDay, uv, px, casAmt);
  vec3 stackEve = sampleCAS(uCompEve, uv, px, casAmt);
  vec3 stackCol = mix(stackDay, stackEve, uEveningMix);

  // Solo selected piece (upgraded seamlessly with pixel-locked native 4K 3840x2160 solo patch when zoomed in!)
  vec3 col = stackCol;
  if (uSoloMix > 0.001) {
    vec3 soloDay = sampleCAS(uSoloDay, uv, px, casAmt);
    vec3 soloEve = sampleCAS(uSoloEve, uv, px, casAmt);
    vec3 soloCol = mix(soloDay, soloEve, uEveningMix);

    if (uSoloHDMix > 0.001) {
      vec2 hdUv = (uv - uSoloRect.xy) / uSoloRect.zw;
      if (hdUv.x > 0.001 && hdUv.x < 0.999 && hdUv.y > 0.001 && hdUv.y < 0.999) {
        float hdCas = mix(0.06, 0.40, jewelVis);
        vec3 hdDay = sampleCAS(uSoloHD, hdUv, px, hdCas);
        vec3 hdEve = sampleCAS(uSoloHDEve, hdUv, px, hdCas);
        vec3 hdFinal = mix(hdDay, hdEve, uEveningMix);
        float edgeFade = smoothstep(0.0, 0.05, hdUv.x) * smoothstep(1.0, 0.95, hdUv.x)
                       * smoothstep(0.0, 0.05, hdUv.y) * smoothstep(1.0, 0.95, hdUv.y);
        soloCol = mix(soloCol, hdFinal, uSoloHDMix * edgeFade);
      }
    }

    col = mix(stackCol, soloCol, uSoloMix);
  }

  // Decode DeepMind Camera-Space 3D Surface Normals: R=(1-nx)/2, G=(1+ny)/2, B=(1+nz)/2
  // Use crisp 3D jewelry normals ONLY on active visible anklets; use 100% jewelry-free bare normals everywhere else
  // so hidden/removed anklets leave ZERO normal-map shadow or embossed outline on bare skin!
  vec3 bareN = texture(uNormalsBare, uv).rgb;
  vec3 jewelN = texture(uNormals, uv).rgb;
  vec3 rawN = mix(bareN, jewelN, smoothstep(0.15, 0.85, jewelVis));
  vec3 vn = normalize(rawN * 2.0 - 1.0 + vec3(1e-5));
  vec3 N = normalize(vec3(-vn.x, vn.y, vn.z));

  float sparkleVal = texture(uSparkle, uv).r * jewelVis;

  // Dynamic pointer-driven light evaluated against normals & depth
  vec3 lightPos = vec3(uPointer.x * 1.05, -uPointer.y * 0.8 + 0.35, 0.82);
  vec3 fragPos = vec3((uv.x - 0.5) * 1.77, (0.5 - uv.y), ds * 0.55);
  vec3 Lvec = lightPos - fragPos;
  float Ldist = length(Lvec);
  vec3 L = Lvec / max(Ldist, 0.001);
  vec3 V = normalize(vec3(0.0, 0.0, 1.0) - fragPos * 0.25);
  vec3 H = normalize(L + V);

  float atten = 1.0 / (1.0 + 0.52 * Ldist * Ldist);
  float ndotl = max(dot(N, L), 0.0);
  float ndoth = max(dot(N, H), 0.0);

  // Suppress normal-bump relighting completely (0.0) outside the selected piece during solo inspection so hidden items leave ZERO outline
  float soloSmoothGate = mix(1.0, soloVis, uSoloMix);
  vec3 lightTint = mix(vec3(1.02, 0.99, 0.95), vec3(1.14, 0.86, 0.58), uEveningMix);
  float relightStrength = mix(0.055, 0.15, uEveningMix) * soloSmoothGate;
  col *= (1.0 - relightStrength * 0.28) + relightStrength * ndotl * atten * lightTint * 1.4;

  // Preserve crisp BVLGARI dark-and-bright internal diamond facet contrast (NEVER clip diamonds to flat white!)
  float gemMask = smoothstep(0.68, 0.96, sparkleVal);
  if (gemMask > 0.01) {
    // Keep obsidian pavilion reflections deep and white tables glassy without flattening mid-facets
    vec3 faceted = clamp((col - 0.54) * 1.12 + 0.52, 0.0, 1.0);
    col = mix(col, faceted, gemMask * 0.55);
  }

  // Controlled specular sheen with filmic shoulder rolloff so highlights never blow out BVLGARI diamond facets
  float metalSpec = pow(ndoth, 56.0) * smoothstep(0.24, 0.62, sparkleVal) * atten;
  float gemSpec = pow(ndoth, 200.0) * smoothstep(0.86, 0.99, sparkleVal) * atten;
  vec3 burst = diamondStarburst(uv, px, uTime + uPointer.x * 5.0 - uPointer.y * 3.2, jewelVis, pow(ndoth, 6.0) * atten);

  vec3 specTint = mix(vec3(1.0, 0.98, 0.94), vec3(1.0, 0.93, 0.80), uEveningMix);
  vec3 addLight = specTint * (metalSpec * 0.14 + gemSpec * 0.22) + burst * mix(0.48, 0.82, uEveningMix);
  // Filmic highlight shoulder preserves razor-sharp black-and-white facet junctions
  col += addLight * (1.0 - col * 0.75);

  // Subtle warm lift when hovering a worn anklet on homepage
  if (uFocusZoom < 0.15 && uHoveredItem > 0.5 && abs(float(itemId) - uHoveredItem) < 0.25 && wornInStack) {
    col += vec3(0.14, 0.11, 0.07) * (0.4 + 0.6 * sparkleVal);
  }

  // KARMELITA-style 4-Band Sliding Perception Scanner (4 narrow 11% bands sweeping across the ankle!)
  float scanEnd = uWipeX + 0.44;
  if (uInspectorOn > 0.001 && vUv.x >= uWipeX && vUv.x <= scanEnd) {
    float rel = clamp((vUv.x - uWipeX) / 0.44, 0.0, 0.9999);
    int strip = int(floor(rel * 4.0));
    vec3 mapCol = col;
    if (strip == 0) {
      mapCol = rawN;
    } else if (strip == 1) {
      mapCol = texture(uDepth, uv).rgb;
    } else if (strip == 2) {
      if (itemId > 0 && jewelVis < 0.5) {
        mapCol = vec3(43.0, 108.0, 176.0) / 255.0;
      } else {
        mapCol = segRgb;
      }
    } else {
      mapCol = vec3(sparkleVal);
    }

    // Crisp hairline borders between the 4 bands and outer right edge
    float stripEdge = fract(rel * 4.0);
    float innerLine = smoothstep(0.014, 0.0, stripEdge) * float(strip > 0);
    float rightBorder = smoothstep(0.994, 1.0, rel);
    mapCol = mix(mapCol, vec3(0.96, 0.93, 0.88), max(innerLine * 0.30, rightBorder * 0.45));

    col = mix(col, mapCol, uInspectorOn);
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error('Unable to create shader');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile error: ${log}`);
  }
  return s;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Unable to create WebGL2 program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function createTexture(
  gl: WebGL2RenderingContext,
  source: TexImageSource,
  nearest = false,
  mipmaps = false
): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error('Unable to create WebGL texture');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    nearest ? gl.NEAREST : mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (mipmaps && !nearest) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) {
      const maxA = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxA));
    }
  }
  return tex;
}

function computeSoloRect(anchor: [number, number]): [number, number, number, number] {
  const half = 0.5 / DETAIL_ZOOM;
  const cx = Math.min(1 - half, Math.max(half, anchor[0]));
  const cy = Math.min(1 - half, Math.max(half, anchor[1]));
  return [cx - half, cy - half, half * 2, half * 2];
}

export interface SampleHit {
  depthMeters: number;
  surfaceName: string;
  ankletIndex: number;
}

export class WebGLStage {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private heroProg: WebGLProgram;
  private vao: WebGLVertexArrayObject;

  private dayCanvas: HTMLCanvasElement;
  private dayCtx: CanvasRenderingContext2D;
  private eveCanvas: HTMLCanvasElement;
  private eveCtx: CanvasRenderingContext2D;
  private soloDayCanvas: HTMLCanvasElement;
  private soloDayCtx: CanvasRenderingContext2D;
  private soloEveCanvas: HTMLCanvasElement;
  private soloEveCtx: CanvasRenderingContext2D;

  private segData: Uint8ClampedArray | null = null;
  private depthData: Uint8ClampedArray | null = null;
  private lookupW = 480;
  private lookupH = 270;

  private bareDayImg!: HTMLImageElement;
  private bareEveImg: HTMLImageElement | null = null;
  private itemDayImgs: HTMLImageElement[] = [];
  private shadowDayImgs: HTMLImageElement[] = [];
  private itemEveImgs: HTMLImageElement[] = [];
  private shadowEveImgs: HTMLImageElement[] = [];
  private eveningLoaded = false;
  private eveningLoadPromise: Promise<void> | null = null;

  private texCompDay!: WebGLTexture;
  private texCompEve!: WebGLTexture;
  private texSoloDay!: WebGLTexture;
  private texSoloEve!: WebGLTexture;
  private texSoloHD!: WebGLTexture;
  private texSoloHDEve!: WebGLTexture;
  private soloHDDayCache = new Map<number, WebGLTexture>();
  private soloHDEveCache = new Map<number, WebGLTexture>();
  private soloHDInFlight = new Map<string, Promise<WebGLTexture>>();
  private soloHDReady = false;
  private activeSoloRect: [number, number, number, number] = [0, 0, 1, 1];

  private texNormals!: WebGLTexture;
  private texNormalsBare!: WebGLTexture;
  private texDepth!: WebGLTexture;
  private texDepthSmooth!: WebGLTexture;
  private texSegments!: WebGLTexture;
  private texSparkle!: WebGLTexture;

  public worn = [true, true, true, true, true, true];
  public mode: 'hero' | 'detail' = 'hero';
  public detailShowStack = false;
  public activeDetailIndex = 0;

  public targetEvening = 0;
  private pendingEvening = 0;
  private currentEvening = 0;
  private eveningFrom = 0;
  private eveningAnimStart = 0;
  private eveningAnimDur = 460;

  public targetInspector = 0;
  private currentInspector = 0;
  private inspectorFrom = 0;
  private inspectorAnimStart = 0;
  private inspectorAnimDur = 340;
  public wipeX = 0.24; // Starts directly over Anklets 1-6 so all 4 bands show live jewelry!
  public hoveredAnkletIndex = -1;

  public targetPointer: [number, number] = [0, 0];
  private currentPointer: [number, number] = [0, 0];
  public targetOrbit: [number, number] = [0, 0];
  private currentOrbit: [number, number] = [0, 0];

  private currentFocusZoom = 0;
  private zoomAnimStart = 0;
  private zoomAnimDur = 720;
  private zoomFrom = 0;
  private zoomTo = 0;

  private currentFocusAnchor: [number, number] = [0.45, 0.55];
  private anchorFrom: [number, number] = [0.45, 0.55];
  private anchorTo: [number, number] = [0.45, 0.55];
  private anchorAnimStart = 0;
  private anchorAnimDur = 600;

  private currentSoloMix = 0;
  private soloFrom = 0;
  private soloTo = 0;
  private soloAnimStart = 0;
  private soloAnimDur = 420;

  private rafId = 0;
  private startTime = performance.now();
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is required for SOLÉA.');
    this.gl = gl;

    this.heroProg = createProgram(gl, VERT_SRC, HERO_FRAG_SRC);
    const vao = gl.createVertexArray();
    if (!vao) throw new Error('Unable to create VAO');
    this.vao = vao;

    const makeCanvas = () => {
      const c = document.createElement('canvas');
      c.width = STAGE_W;
      c.height = STAGE_H;
      const ctx = c.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      return [c, ctx] as const;
    };

    [this.dayCanvas, this.dayCtx] = makeCanvas();
    [this.eveCanvas, this.eveCtx] = makeCanvas();
    [this.soloDayCanvas, this.soloDayCtx] = makeCanvas();
    [this.soloEveCanvas, this.soloEveCtx] = makeCanvas();

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  public async init(): Promise<void> {
    // Load ONLY Daylight hero, Daylight layers, and perception maps on startup (~1.4 MB total)
    const [bareDay, normalsImg, normalsBareImg, depthImg, depthSmoothImg, segImg, sparkleImg] =
      await Promise.all([
        loadImage(HERO_ASSETS.bareDay),
        loadImage(HERO_ASSETS.mapNormals),
        loadImage(HERO_ASSETS.mapNormalsBare),
        loadImage(HERO_ASSETS.mapDepth),
        loadImage(HERO_ASSETS.mapDepthSmooth),
        loadImage(HERO_ASSETS.mapSegments),
        loadImage(HERO_ASSETS.mapSparkle),
      ]);

    this.bareDayImg = bareDay;

    const layerResults = await Promise.all(
      ANKLET_COLLECTION.map((item) =>
        Promise.all([loadImage(item.assets.layerDay), loadImage(item.assets.shadowDay)])
      )
    );

    layerResults.forEach(([ld, sd]) => {
      this.itemDayImgs.push(ld);
      this.shadowDayImgs.push(sd);
    });

    const segC = document.createElement('canvas');
    segC.width = this.lookupW;
    segC.height = this.lookupH;
    const segCtx = segC.getContext('2d', { willReadFrequently: true })!;
    segCtx.imageSmoothingEnabled = false;
    segCtx.drawImage(segImg, 0, 0, this.lookupW, this.lookupH);
    this.segData = segCtx.getImageData(0, 0, this.lookupW, this.lookupH).data;

    const depC = document.createElement('canvas');
    depC.width = this.lookupW;
    depC.height = this.lookupH;
    const depCtx = depC.getContext('2d', { willReadFrequently: true })!;
    depCtx.drawImage(depthImg, 0, 0, this.lookupW, this.lookupH);
    this.depthData = depCtx.getImageData(0, 0, this.lookupW, this.lookupH).data;

    this.texNormals = createTexture(this.gl, normalsImg, false);
    this.texNormalsBare = createTexture(this.gl, normalsBareImg, false);
    this.texDepth = createTexture(this.gl, depthImg, false);
    this.texDepthSmooth = createTexture(this.gl, depthSmoothImg, false);
    this.texSegments = createTexture(this.gl, segImg, true);
    this.texSparkle = createTexture(this.gl, sparkleImg, false);

    this.rebuildComposites(true);
    this.rebuildSoloComposite(0, true);
    // Fallback initial textures until an anklet is hovered or inspected
    this.texSoloHD = this.texSoloDay;
    this.texSoloHDEve = this.texSoloEve;

    this.startLoop();
  }

  public prefetchEvening(): Promise<void> {
    if (this.eveningLoaded) return Promise.resolve();
    if (this.eveningLoadPromise) return this.eveningLoadPromise;

    this.eveningLoadPromise = (async () => {
      const [bareEve, eveLayers] = await Promise.all([
        loadImage(HERO_ASSETS.bareEvening),
        Promise.all(
          ANKLET_COLLECTION.map((item) =>
            Promise.all([loadImage(item.assets.layerEvening), loadImage(item.assets.shadowEvening)])
          )
        ),
      ]);
      this.bareEveImg = bareEve;
      this.itemEveImgs = eveLayers.map(([le]) => le);
      this.shadowEveImgs = eveLayers.map(([, se]) => se);
      this.eveningLoaded = true;
      this.rebuildEveningComposite();
      this.rebuildSoloEveningComposite(this.activeDetailIndex);
    })();
    return this.eveningLoadPromise;
  }

  private loadSoloHDMode(index: number, mode: 'day' | 'eve'): Promise<WebGLTexture> {
    const cache = mode === 'day' ? this.soloHDDayCache : this.soloHDEveCache;
    const cached = cache.get(index);
    if (cached) return Promise.resolve(cached);

    const key = `${index}:${mode}`;
    const inflight = this.soloHDInFlight.get(key);
    if (inflight) return inflight;

    const item = ANKLET_COLLECTION[index];
    const src = mode === 'day' ? item.assets.soloHD : item.assets.soloHDEve;
    const p = loadImage(src).then((img) => {
      const tex = createTexture(this.gl, img, false, true);
      cache.set(index, tex);
      this.soloHDInFlight.delete(key);
      return tex;
    });
    this.soloHDInFlight.set(key, p);
    return p;
  }

  public prefetchSoloHD(index: number): void {
    if (index < 0 || index >= ANKLET_COLLECTION.length) return;
    const mode = this.pendingEvening > 0.5 ? 'eve' : 'day';
    void this.loadSoloHDMode(index, mode);
  }

  private syncSoloHDTextures(index: number): void {
    const needEve = this.targetEvening > 0.5 || this.currentEvening > 0.01;
    const needDay = this.targetEvening < 0.5 || this.currentEvening < 0.99;

    const cachedDay = this.soloHDDayCache.get(index);
    const cachedEve = this.soloHDEveCache.get(index);

    if (cachedDay) this.texSoloHD = cachedDay;
    else this.texSoloHD = this.texSoloDay;

    if (cachedEve) this.texSoloHDEve = cachedEve;
    else this.texSoloHDEve = this.texSoloEve;

    const ready = (!needDay || Boolean(cachedDay)) && (!needEve || Boolean(cachedEve));
    this.soloHDReady = ready;

    const updateReady = () => {
      if (this.activeDetailIndex !== index) return;
      const d = this.soloHDDayCache.get(index);
      const e = this.soloHDEveCache.get(index);
      if (d) this.texSoloHD = d;
      if (e) this.texSoloHDEve = e;
      const nE = this.targetEvening > 0.5 || this.currentEvening > 0.01;
      const nD = this.targetEvening < 0.5 || this.currentEvening < 0.99;
      this.soloHDReady = (!nD || Boolean(d)) && (!nE || Boolean(e));
    };

    if (needDay && !cachedDay) {
      void this.loadSoloHDMode(index, 'day').then(updateReady);
    }
    if (needEve && !cachedEve) {
      void this.loadSoloHDMode(index, 'eve').then(updateReady);
    }
  }

  private rebuildSoloEveningComposite(index: number): void {
    if (!this.eveningLoaded || !this.bareEveImg) return;
    this.soloEveCtx.globalCompositeOperation = 'source-over';
    this.soloEveCtx.drawImage(this.bareEveImg, 0, 0, STAGE_W, STAGE_H);
    this.soloEveCtx.globalCompositeOperation = 'multiply';
    this.soloEveCtx.drawImage(this.shadowEveImgs[index], 0, 0, STAGE_W, STAGE_H);
    this.soloEveCtx.globalCompositeOperation = 'source-over';
    this.soloEveCtx.drawImage(this.itemEveImgs[index], 0, 0, STAGE_W, STAGE_H);

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.texSoloEve);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.soloEveCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  private rebuildSoloComposite(index: number, createTextures = false): void {
    this.soloDayCtx.globalCompositeOperation = 'source-over';
    this.soloDayCtx.drawImage(this.bareDayImg, 0, 0, STAGE_W, STAGE_H);
    this.soloDayCtx.globalCompositeOperation = 'multiply';
    this.soloDayCtx.drawImage(this.shadowDayImgs[index], 0, 0, STAGE_W, STAGE_H);
    this.soloDayCtx.globalCompositeOperation = 'source-over';
    this.soloDayCtx.drawImage(this.itemDayImgs[index], 0, 0, STAGE_W, STAGE_H);

    const gl = this.gl;
    if (createTextures) {
      this.texSoloDay = createTexture(gl, this.soloDayCanvas, false, true);
      this.texSoloEve = createTexture(gl, this.soloDayCanvas, false, true);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, this.texSoloDay);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.soloDayCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    if (this.eveningLoaded) {
      this.rebuildSoloEveningComposite(index);
    }
  }

  public openDetail(index: number, showStack = false): void {
    const wasHero = this.mode === 'hero';
    this.activeDetailIndex = index;
    this.detailShowStack = showStack;
    this.mode = 'detail';
    this.targetOrbit = [0, 0];
    this.currentOrbit = [0, 0];

    this.rebuildSoloComposite(index, false);

    const item = ANKLET_COLLECTION[index];
    this.activeSoloRect = computeSoloRect(item.soloAnchor);

    // Compute camera focus center: dead-center on the anklet itself!
    // On wide desktop (> 1080px), nudge camera slightly right (+0.03) so the anklet sits centered in the open visual area beside the right editorial panel;
    // on narrower / split-pane windows, keep the anklet 100% dead-center in the middle of the frame.
    const camAnchor = this.computeCameraAnchor(item.heroAnchor);

    // Bind active-mode 4K solo AVIF on demand (lazy-loaded per lighting mode)
    this.syncSoloHDTextures(index);

    const now = performance.now();
    if (wasHero) {
      this.currentFocusAnchor = [...camAnchor];
      this.anchorFrom = [...camAnchor];
      this.anchorTo = [...camAnchor];
      this.anchorAnimStart = now;
      this.anchorAnimDur = 1;
    } else {
      this.anchorFrom = [...this.currentFocusAnchor];
      this.anchorTo = [...camAnchor];
      this.anchorAnimStart = now;
      this.anchorAnimDur = this.reducedMotion ? 10 : 560;
    }

    this.zoomFrom = this.currentFocusZoom;
    this.zoomTo = 1.0;
    this.zoomAnimStart = now;
    this.zoomAnimDur = this.reducedMotion ? 10 : wasHero ? 720 : 420;

    this.soloFrom = this.currentSoloMix;
    this.soloTo = showStack ? 0 : 1;
    this.soloAnimStart = now;
    this.soloAnimDur = this.reducedMotion ? 10 : 400;
  }

  public setEvening(target: number): void {
    const mode: 'day' | 'eve' = target > 0.5 ? 'eve' : 'day';
    this.pendingEvening = target;

    const startTransition = () => {
      if ((target > 0.5) !== (this.pendingEvening > 0.5)) return;
      this.eveningFrom = this.currentEvening;
      this.targetEvening = target;
      this.eveningAnimStart = performance.now();
      this.eveningAnimDur = this.reducedMotion ? 10 : 460;
      if (this.mode === 'detail') {
        this.syncSoloHDTextures(this.activeDetailIndex);
      }
    };

    const tasks: Promise<unknown>[] = [];
    if (target > 0.5 && !this.eveningLoaded) {
      tasks.push(this.prefetchEvening());
    }
    if (this.mode === 'detail') {
      const cache = mode === 'day' ? this.soloHDDayCache : this.soloHDEveCache;
      if (!cache.has(this.activeDetailIndex)) {
        tasks.push(this.loadSoloHDMode(this.activeDetailIndex, mode));
      }
    }

    if (tasks.length > 0) {
      void Promise.all(tasks).then(startTransition);
      return;
    }
    startTransition();
  }

  public setInspector(target: number): void {
    this.inspectorFrom = this.currentInspector;
    this.targetInspector = target;
    this.inspectorAnimStart = performance.now();
    this.inspectorAnimDur = this.reducedMotion ? 10 : 340;
  }

  public setDetailShowStack(showStack: boolean): void {
    this.detailShowStack = showStack;
    const now = performance.now();
    this.soloFrom = this.currentSoloMix;
    this.soloTo = showStack ? 0 : 1;
    this.soloAnimStart = now;
    this.soloAnimDur = this.reducedMotion ? 10 : 380;
  }

  public returnToHero(): void {
    this.mode = 'hero';
    this.detailShowStack = false;
    const now = performance.now();

    this.zoomFrom = this.currentFocusZoom;
    this.zoomTo = 0;
    this.zoomAnimStart = now;
    this.zoomAnimDur = this.reducedMotion ? 10 : 640;

    this.soloFrom = this.currentSoloMix;
    this.soloTo = 0;
    this.soloAnimStart = now;
    this.soloAnimDur = this.reducedMotion ? 10 : 380;
  }

  private rebuildEveningComposite(): void {
    if (!this.eveningLoaded || !this.bareEveImg) return;
    this.eveCtx.globalCompositeOperation = 'source-over';
    this.eveCtx.drawImage(this.bareEveImg, 0, 0, STAGE_W, STAGE_H);

    for (let i = 0; i < ANKLET_COLLECTION.length; i++) {
      if (!this.worn[i]) continue;
      this.eveCtx.globalCompositeOperation = 'multiply';
      this.eveCtx.drawImage(this.shadowEveImgs[i], 0, 0, STAGE_W, STAGE_H);
    }
    this.eveCtx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < ANKLET_COLLECTION.length; i++) {
      if (!this.worn[i]) continue;
      this.eveCtx.drawImage(this.itemEveImgs[i], 0, 0, STAGE_W, STAGE_H);
    }

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.texCompEve);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.eveCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  public rebuildComposites(createTextures = false): void {
    this.dayCtx.globalCompositeOperation = 'source-over';
    this.dayCtx.drawImage(this.bareDayImg, 0, 0, STAGE_W, STAGE_H);

    for (let i = 0; i < ANKLET_COLLECTION.length; i++) {
      if (!this.worn[i]) continue;
      this.dayCtx.globalCompositeOperation = 'multiply';
      this.dayCtx.drawImage(this.shadowDayImgs[i], 0, 0, STAGE_W, STAGE_H);
    }
    this.dayCtx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < ANKLET_COLLECTION.length; i++) {
      if (!this.worn[i]) continue;
      this.dayCtx.drawImage(this.itemDayImgs[i], 0, 0, STAGE_W, STAGE_H);
    }

    const gl = this.gl;
    if (createTextures) {
      this.texCompDay = createTexture(gl, this.dayCanvas, false, true);
      this.texCompEve = createTexture(gl, this.dayCanvas, false, true);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, this.texCompDay);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.dayCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    if (this.eveningLoaded) {
      this.rebuildEveningComposite();
    }
  }

  public sampleAtClientPoint(clientX: number, clientY: number): SampleHit | null {
    if (!this.segData || !this.depthData) return null;
    const rect = this.canvas.getBoundingClientRect();
    const sx = (clientX - rect.left) / Math.max(rect.width, 1);
    const sy = (clientY - rect.top) / Math.max(rect.height, 1);

    const viewAspect = rect.width / Math.max(rect.height, 1);
    const imgAspect = 16 / 9;
    let ux = sx - 0.5;
    let uy = sy - 0.5;
    if (viewAspect > imgAspect) {
      uy *= imgAspect / viewAspect;
    } else {
      ux *= viewAspect / imgAspect;
    }
    const screenBaseX = ux / 1.016 + 0.5;
    const screenBaseY = uy / 1.016 + 0.5;

    const targetZoom = 1 + (DETAIL_ZOOM - 1) * this.currentFocusZoom;
    const halfSpan = 0.5 / targetZoom;
    const cx = Math.min(
      1 - halfSpan,
      Math.max(halfSpan, 0.5 + (this.currentFocusAnchor[0] - 0.5) * this.currentFocusZoom)
    );
    const cy = Math.min(
      1 - halfSpan,
      Math.max(halfSpan, 0.5 + (this.currentFocusAnchor[1] - 0.5) * this.currentFocusZoom)
    );
    const finalX = (screenBaseX - 0.5) / targetZoom + cx;
    const finalY = (screenBaseY - 0.5) / targetZoom + cy;

    if (finalX < 0 || finalX > 1 || finalY < 0 || finalY > 1) return null;

    const px = Math.min(this.lookupW - 1, Math.max(0, Math.floor(finalX * this.lookupW)));
    const py = Math.min(this.lookupH - 1, Math.max(0, Math.floor(finalY * this.lookupH)));
    const off = (py * this.lookupW + px) * 4;

    const dr = this.depthData[off] / 255;
    const dg = this.depthData[off + 1] / 255;
    const db = this.depthData[off + 2] / 255;
    const depthScalar = Math.min(1, Math.max(0, dr * 0.38 + dg * 0.44 + db * 0.18));
    const depthMeters = 1.52 - depthScalar * 1.08;

    const classify = (rx: number, ry: number): number => {
      const rxC = Math.min(this.lookupW - 1, Math.max(0, rx));
      const ryC = Math.min(this.lookupH - 1, Math.max(0, ry));
      const o = (ryC * this.lookupW + rxC) * 4;
      const r = this.segData![o];
      const g = this.segData![o + 1];
      const b = this.segData![o + 2];

      let best = -1;
      let bestDist = 2600;
      for (let i = 0; i < ANKLET_COLLECTION.length; i++) {
        const [pr, pg, pb] = ANKLET_COLLECTION[i].segmentRgb;
        const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    };

    let ankletIndex = classify(px, py);
    if (ankletIndex < 0) {
      const offsets = [
        [-2, 0], [2, 0], [0, -2], [0, 2],
        [-4, 0], [4, 0], [0, -4], [0, 4],
        [-3, -3], [3, -3], [-3, 3], [3, 3],
      ];
      for (const [ox, oy] of offsets) {
        const c = classify(px + ox, py + oy);
        if (c >= 0) {
          ankletIndex = c;
          break;
        }
      }
    }

    const visibleAnklet =
      ankletIndex >= 0 &&
      (this.currentSoloMix > 0.5 ? ankletIndex === this.activeDetailIndex : this.worn[ankletIndex]);

    if (visibleAnklet) {
      return {
        depthMeters,
        surfaceName: ANKLET_COLLECTION[ankletIndex].name,
        ankletIndex,
      };
    }

    const r = this.segData[off];
    const g = this.segData[off + 1];
    const b = this.segData[off + 2];
    const distTo = (rgb: [number, number, number]) =>
      (r - rgb[0]) ** 2 + (g - rgb[1]) ** 2 + (b - rgb[2]) ** 2;

    const dSkin = distTo(SURFACE_SEGMENTS.skin.rgb);
    const dTrav = distTo(SURFACE_SEGMENTS.travertine.rgb);
    const dWall = distTo(SURFACE_SEGMENTS.plaster.rgb);

    let surfaceName = SURFACE_SEGMENTS.plaster.name;
    if (dSkin <= dTrav && dSkin <= dWall) surfaceName = SURFACE_SEGMENTS.skin.name;
    else if (dTrav <= dSkin && dTrav <= dWall) surfaceName = SURFACE_SEGMENTS.travertine.name;

    return {
      depthMeters,
      surfaceName,
      ankletIndex: -1,
    };
  }

  private computeCameraAnchor(centroid: [number, number]): [number, number] {
    const isWide = window.innerWidth > 1080;
    const xShift = isWide ? 0.018 : -0.015;
    const yShift = isWide ? 0.0 : 0.045;
    return [
      Math.min(0.77, Math.max(0.23, centroid[0] + xShift)),
      Math.min(0.76, Math.max(0.24, centroid[1] + yShift)),
    ];
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
    if (this.mode === 'detail') {
      const updated = this.computeCameraAnchor(ANKLET_COLLECTION[this.activeDetailIndex].heroAnchor);
      this.anchorTo = updated;
      this.currentFocusAnchor = updated;
    }
  }

  private easeInOutCubic(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
  }

  private easeOutCubic(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return 1 - (1 - c) ** 3;
  }

  private startLoop(): void {
    const tick = (now: number) => {
      const et = (now - this.eveningAnimStart) / Math.max(this.eveningAnimDur, 1);
      this.currentEvening =
        this.eveningFrom + (this.targetEvening - this.eveningFrom) * this.easeInOutCubic(et);
      const it = (now - this.inspectorAnimStart) / Math.max(this.inspectorAnimDur, 1);
      this.currentInspector =
        this.inspectorFrom + (this.targetInspector - this.inspectorFrom) * this.easeInOutCubic(it);
      this.currentPointer[0] += (this.targetPointer[0] - this.currentPointer[0]) * 0.08;
      this.currentPointer[1] += (this.targetPointer[1] - this.currentPointer[1]) * 0.08;
      this.currentOrbit[0] += (this.targetOrbit[0] - this.currentOrbit[0]) * 0.1;
      this.currentOrbit[1] += (this.targetOrbit[1] - this.currentOrbit[1]) * 0.1;

      const zt = (now - this.zoomAnimStart) / Math.max(this.zoomAnimDur, 1);
      this.currentFocusZoom =
        this.zoomFrom + (this.zoomTo - this.zoomFrom) * this.easeInOutCubic(zt);

      const at = (now - this.anchorAnimStart) / Math.max(this.anchorAnimDur, 1);
      const ae = this.easeInOutCubic(at);
      this.currentFocusAnchor = [
        this.anchorFrom[0] + (this.anchorTo[0] - this.anchorFrom[0]) * ae,
        this.anchorFrom[1] + (this.anchorTo[1] - this.anchorFrom[1]) * ae,
      ];

      const st = (now - this.soloAnimStart) / Math.max(this.soloAnimDur, 1);
      this.currentSoloMix =
        this.soloFrom + (this.soloTo - this.soloFrom) * this.easeOutCubic(st);

      this.render((now - this.startTime) * 0.001);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private render(elapsed: number): void {
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.disable(gl.BLEND);
    gl.useProgram(this.heroProg);

    const binds: [string, number, WebGLTexture][] = [
      ['uCompDay', 0, this.texCompDay],
      ['uCompEve', 1, this.texCompEve],
      ['uSoloDay', 2, this.texSoloDay],
      ['uSoloEve', 3, this.texSoloEve],
      ['uSoloHD', 4, this.texSoloHD],
      ['uSoloHDEve', 5, this.texSoloHDEve],
      ['uNormals', 6, this.texNormals],
      ['uNormalsBare', 7, this.texNormalsBare],
      ['uDepth', 8, this.texDepth],
      ['uDepthSmooth', 9, this.texDepthSmooth],
      ['uSegments', 10, this.texSegments],
      ['uSparkle', 11, this.texSparkle],
    ];
    for (const [name, unit, tex] of binds) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(gl.getUniformLocation(this.heroProg, name), unit);
    }

    const ptrX = this.mode === 'detail' ? this.currentOrbit[0] : this.currentPointer[0];
    const ptrY = this.mode === 'detail' ? this.currentOrbit[1] : this.currentPointer[1];

    // Smoothly fade in pixel-locked 4K HD solo patch once zoomed past 55% so zoom stays 100% seamless
    const hdGate = this.soloHDReady
      ? Math.max(0, Math.min(1, (this.currentFocusZoom - 0.55) / 0.35)) * this.currentSoloMix
      : 0;

    gl.uniform2f(
      gl.getUniformLocation(this.heroProg, 'uResolution'),
      this.canvas.width,
      this.canvas.height
    );
    gl.uniform2f(
      gl.getUniformLocation(this.heroProg, 'uPointer'),
      this.reducedMotion ? 0 : ptrX,
      this.reducedMotion ? 0 : ptrY
    );
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uTime'), this.reducedMotion ? 0 : elapsed);
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uEveningMix'), this.currentEvening);
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uSoloMix'), this.currentSoloMix);
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uSoloHDMix'), hdGate);
    gl.uniform4f(
      gl.getUniformLocation(this.heroProg, 'uSoloRect'),
      this.activeSoloRect[0],
      this.activeSoloRect[1],
      this.activeSoloRect[2],
      this.activeSoloRect[3]
    );
    gl.uniform1f(
      gl.getUniformLocation(this.heroProg, 'uSelectedItem'),
      this.activeDetailIndex + 1
    );
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uInspectorOn'), this.currentInspector);
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uWipeX'), this.wipeX);
    gl.uniform1f(
      gl.getUniformLocation(this.heroProg, 'uHoveredItem'),
      this.hoveredAnkletIndex >= 0 ? this.hoveredAnkletIndex + 1 : 0
    );
    gl.uniform1fv(
      gl.getUniformLocation(this.heroProg, 'uItemActive'),
      new Float32Array(this.worn.map((w) => (w ? 1 : 0)))
    );
    gl.uniform1f(gl.getUniformLocation(this.heroProg, 'uFocusZoom'), this.currentFocusZoom);
    gl.uniform2f(
      gl.getUniformLocation(this.heroProg, 'uFocusAnchor'),
      this.currentFocusAnchor[0],
      this.currentFocusAnchor[1]
    );

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}
