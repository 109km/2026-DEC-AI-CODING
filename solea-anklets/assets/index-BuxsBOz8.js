var Ve=Object.defineProperty;var We=(t,o,e)=>o in t?Ve(t,o,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[o]=e;var s=(t,o,e)=>We(t,typeof o!="symbol"?o+"":o,e);(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&i(l)}).observe(document,{childList:!0,subtree:!0});function e(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=e(a);fetch(a.href,n)}})();const c=[{id:"paperclip-link",index:0,name:"Atelier Pavé Link Anklet",shortName:"Pavé Link",positionLabel:"Upper Ankle",description:"Elongated 18k yellow gold paperclip links micro-set with brilliant pavé diamonds that articulate cleanly with every step.",metal:"18k Yellow Gold",stones:"1.15 ct Pavé Diamonds, F-VS1",viewLabel:"4K Zoom · Live Relight",price:2850,priceFormatted:"$2,850",segmentHex:"#FF2A55",segmentRgb:[255,42,85],detailAlign:"right",heroAnchor:[.2847,.5128],soloAnchor:[.3397,.5128],assets:{layerDay:"./assets/layers/item_1_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_1_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_1_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_1_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_1.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_1.avif?v=tier2",soloHDEve:"./assets/zoom/solo_1_evening.avif?v=tier2"}},{id:"solitaire-station",index:1,name:"Solitaire Station Anklet",shortName:"Solitaire Station",positionLabel:"Upper-Mid Ankle",description:"Fine hand-drawn yellow gold cable chain punctuated by floating bezel-set round brilliant diamonds engineered to catch low light.",metal:"18k Yellow Gold",stones:"0.72 ct Bezel Solitaires, E-VVS2",viewLabel:"4K Zoom · Live Relight",price:2150,priceFormatted:"$2,150",segmentHex:"#FFAA00",segmentRgb:[255,170,0],detailAlign:"right",heroAnchor:[.3308,.5424],soloAnchor:[.3858,.5424],assets:{layerDay:"./assets/layers/item_2_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_2_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_2_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_2_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_2.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_2.avif?v=tier2",soloHDEve:"./assets/zoom/solo_2_evening.avif?v=tier2"}},{id:"collar-pave-bangle",index:2,name:"Collar Pavé Ankle Cuff",shortName:"Collar Cuff",positionLabel:"Mid Ankle",description:"Mirror-polished solid gold oval hinged ankle cuff secured by a central cylindrical diamond-set collar clasp.",metal:"18k Yellow Gold",stones:"0.38 ct Collar Pavé, F-G VS1",viewLabel:"4K Zoom · Live Relight",price:3600,priceFormatted:"$3,600",segmentHex:"#00D964",segmentRgb:[0,217,100],detailAlign:"right",heroAnchor:[.3756,.55],soloAnchor:[.4306,.55],assets:{layerDay:"./assets/layers/item_3_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_3_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_3_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_3_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_3.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_3.avif?v=tier2",soloHDEve:"./assets/zoom/solo_3_evening.avif?v=tier2"}},{id:"eternity-tennis",index:3,name:"Rivière Diamond Tennis Anklet",shortName:"Tennis Anklet",positionLabel:"Lower-Mid Ankle",description:"Unbroken ribbon of matched round brilliant diamonds set in low-profile platinum four-prong baskets for fluid movement.",metal:"Platinum 950",stones:"2.80 ct Round Brilliants, F-VS1",viewLabel:"4K Zoom · Live Relight",price:5400,priceFormatted:"$5,400",segmentHex:"#00C8FF",segmentRgb:[0,200,255],detailAlign:"right",heroAnchor:[.4199,.5792],soloAnchor:[.3649,.5792],assets:{layerDay:"./assets/layers/item_4_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_4_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_4_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_4_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_4.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_4.avif?v=tier2",soloHDEve:"./assets/zoom/solo_4_evening.avif?v=tier2"}},{id:"akoya-pearl-drop",index:4,name:"Lune Akoya Pearl Anklet",shortName:"Pearl Drop",positionLabel:"Ankle Bone",description:"Silk-fine 18k rose gold box chain traced with miniature Japanese Akoya pearls and a delicate pear-cut diamond drop.",metal:"18k Rose Gold",stones:"3.5 mm Akoya Pearls & 0.18 ct Pear Diamond",viewLabel:"4K Zoom · Live Relight",price:1850,priceFormatted:"$1,850",segmentHex:"#B64CFF",segmentRgb:[182,76,255],detailAlign:"right",heroAnchor:[.462,.61],soloAnchor:[.4416,.625],assets:{layerDay:"./assets/layers/item_5_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_5_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_5_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_5_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_5.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_5.avif?v=tier2",soloHDEve:"./assets/zoom/solo_5_evening.avif?v=tier2"}},{id:"marquise-instep-drape",index:5,name:"Marquise Vine Instep Anklet",shortName:"Instep Drape",positionLabel:"Lower Ankle & Arch",description:"Sculptural barefoot chain draping lightly from the ankle down the arch with east-west marquise diamonds resting against the skin.",metal:"18k Yellow Gold",stones:"0.95 ct Marquise Brilliants, F-VVS2",viewLabel:"4K Zoom · Live Relight",price:3250,priceFormatted:"$3,250",segmentHex:"#FF4FD8",segmentRgb:[255,79,216],detailAlign:"right",heroAnchor:[.5807,.625],soloAnchor:[.5257,.625],assets:{layerDay:"./assets/layers/item_6_day.webp?v=bvlgari4",shadowDay:"./assets/layers/shadow_6_day.webp?v=bvlgari4",layerEvening:"./assets/layers/item_6_evening.webp?v=bvlgari4",shadowEvening:"./assets/layers/shadow_6_evening.webp?v=bvlgari4",thumb:"./assets/thumbs/thumb_6.webp?v=bvlgari4",soloHD:"./assets/zoom/solo_6.avif?v=tier2",soloHDEve:"./assets/zoom/solo_6_evening.avif?v=tier2"}}],k={skin:{name:"Skin",rgb:[43,108,176]},travertine:{name:"Travertine",rgb:[85,60,154]},plaster:{name:"Lime Plaster",rgb:[0,0,0]}},y={bareDay:"./assets/hero/bare_day.avif?v=tier2",bareEvening:"./assets/hero/bare_evening.avif?v=tier2",mapNormals:"./assets/maps/map_normals.webp?v=tier2",mapNormalsBare:"./assets/maps/map_normals_bare.webp?v=bvlgari13",mapDepth:"./assets/maps/map_depth.webp?v=tier2",mapDepthSmooth:"./assets/maps/map_depth_smooth.webp?v=tier2",mapSegments:"./assets/maps/map_segments.png?v=bvlgari4",mapSparkle:"./assets/maps/map_sparkle.webp?v=tier2"},u=3840,v=2160,Se=2.25,Ae=.44,$e=`#version 300 es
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
`,Ze=`#version 300 es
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
`;function be(t,o,e){const i=t.createShader(o);if(!i)throw new Error("Unable to create shader");if(t.shaderSource(i,e),t.compileShader(i),!t.getShaderParameter(i,t.COMPILE_STATUS)){const a=t.getShaderInfoLog(i);throw t.deleteShader(i),new Error(`Shader compile error: ${a}`)}return i}function Ye(t,o,e){const i=be(t,t.VERTEX_SHADER,o),a=be(t,t.FRAGMENT_SHADER,e),n=t.createProgram();if(!n)throw new Error("Unable to create WebGL2 program");if(t.attachShader(n,i),t.attachShader(n,a),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw new Error(`Program link error: ${t.getProgramInfoLog(n)}`);return t.deleteShader(i),t.deleteShader(a),n}function p(t){return new Promise((o,e)=>{const i=new Image;i.decoding="sync",i.onload=()=>o(i),i.onerror=()=>e(new Error(`Failed to load ${t}`)),i.src=t})}function g(t,o,e=!1,i=!1){const a=t.createTexture();if(!a)throw new Error("Unable to create WebGL texture");if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e?t.NEAREST:i?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,e?t.NEAREST:t.LINEAR),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o),i&&!e){t.generateMipmap(t.TEXTURE_2D);const n=t.getExtension("EXT_texture_filter_anisotropic");if(n){const l=t.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT);t.texParameterf(t.TEXTURE_2D,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,l))}}return a}function je(t){const o=.5/Se,e=Math.min(1-o,Math.max(o,t[0])),i=Math.min(1-o,Math.max(o,t[1]));return[e-o,i-o,o*2,o*2]}class Ke{constructor(o){s(this,"canvas");s(this,"gl");s(this,"heroProg");s(this,"vao");s(this,"dayCanvas");s(this,"dayCtx");s(this,"eveCanvas");s(this,"eveCtx");s(this,"soloDayCanvas");s(this,"soloDayCtx");s(this,"soloEveCanvas");s(this,"soloEveCtx");s(this,"segData",null);s(this,"depthData",null);s(this,"lookupW",480);s(this,"lookupH",270);s(this,"bareDayImg");s(this,"bareEveImg",null);s(this,"itemDayImgs",[]);s(this,"shadowDayImgs",[]);s(this,"itemEveImgs",[]);s(this,"shadowEveImgs",[]);s(this,"eveningLoaded",!1);s(this,"eveningLoadPromise",null);s(this,"texCompDay");s(this,"texCompEve");s(this,"texSoloDay");s(this,"texSoloEve");s(this,"texSoloHD");s(this,"texSoloHDEve");s(this,"soloHDDayCache",new Map);s(this,"soloHDEveCache",new Map);s(this,"soloHDInFlight",new Map);s(this,"soloHDReady",!1);s(this,"activeSoloRect",[0,0,1,1]);s(this,"texNormals");s(this,"texNormalsBare");s(this,"texDepth");s(this,"texDepthSmooth");s(this,"texSegments");s(this,"texSparkle");s(this,"worn",[!0,!0,!0,!0,!0,!0]);s(this,"mode","hero");s(this,"detailShowStack",!1);s(this,"activeDetailIndex",0);s(this,"targetEvening",0);s(this,"pendingEvening",0);s(this,"currentEvening",0);s(this,"eveningFrom",0);s(this,"eveningAnimStart",0);s(this,"eveningAnimDur",460);s(this,"targetInspector",0);s(this,"currentInspector",0);s(this,"inspectorFrom",0);s(this,"inspectorAnimStart",0);s(this,"inspectorAnimDur",340);s(this,"wipeX",.24);s(this,"hoveredAnkletIndex",-1);s(this,"targetPointer",[0,0]);s(this,"currentPointer",[0,0]);s(this,"targetOrbit",[0,0]);s(this,"currentOrbit",[0,0]);s(this,"currentFocusZoom",0);s(this,"zoomAnimStart",0);s(this,"zoomAnimDur",720);s(this,"zoomFrom",0);s(this,"zoomTo",0);s(this,"currentFocusAnchor",[.45,.55]);s(this,"anchorFrom",[.45,.55]);s(this,"anchorTo",[.45,.55]);s(this,"anchorAnimStart",0);s(this,"anchorAnimDur",600);s(this,"currentSoloMix",0);s(this,"soloFrom",0);s(this,"soloTo",0);s(this,"soloAnimStart",0);s(this,"soloAnimDur",420);s(this,"rafId",0);s(this,"startTime",performance.now());s(this,"reducedMotion",window.matchMedia("(prefers-reduced-motion: reduce)").matches);this.canvas=o;const e=o.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!e)throw new Error("WebGL2 is required for SOLÉA.");this.gl=e,this.heroProg=Ye(e,$e,Ze);const i=e.createVertexArray();if(!i)throw new Error("Unable to create VAO");this.vao=i;const a=()=>{const n=document.createElement("canvas");n.width=u,n.height=v;const l=n.getContext("2d");return l.imageSmoothingQuality="high",[n,l]};[this.dayCanvas,this.dayCtx]=a(),[this.eveCanvas,this.eveCtx]=a(),[this.soloDayCanvas,this.soloDayCtx]=a(),[this.soloEveCanvas,this.soloEveCtx]=a(),this.handleResize(),window.addEventListener("resize",()=>this.handleResize())}async init(){const[o,e,i,a,n,l,h]=await Promise.all([p(y.bareDay),p(y.mapNormals),p(y.mapNormalsBare),p(y.mapDepth),p(y.mapDepthSmooth),p(y.mapSegments),p(y.mapSparkle)]);this.bareDayImg=o,(await Promise.all(c.map(x=>Promise.all([p(x.assets.layerDay),p(x.assets.shadowDay)])))).forEach(([x,O])=>{this.itemDayImgs.push(x),this.shadowDayImgs.push(O)});const m=document.createElement("canvas");m.width=this.lookupW,m.height=this.lookupH;const b=m.getContext("2d",{willReadFrequently:!0});b.imageSmoothingEnabled=!1,b.drawImage(l,0,0,this.lookupW,this.lookupH),this.segData=b.getImageData(0,0,this.lookupW,this.lookupH).data;const f=document.createElement("canvas");f.width=this.lookupW,f.height=this.lookupH;const C=f.getContext("2d",{willReadFrequently:!0});C.drawImage(a,0,0,this.lookupW,this.lookupH),this.depthData=C.getImageData(0,0,this.lookupW,this.lookupH).data,this.texNormals=g(this.gl,e,!1),this.texNormalsBare=g(this.gl,i,!1),this.texDepth=g(this.gl,a,!1),this.texDepthSmooth=g(this.gl,n,!1),this.texSegments=g(this.gl,l,!0),this.texSparkle=g(this.gl,h,!1),this.rebuildComposites(!0),this.rebuildSoloComposite(0,!0),this.texSoloHD=this.texSoloDay,this.texSoloHDEve=this.texSoloEve,this.startLoop()}prefetchEvening(){return this.eveningLoaded?Promise.resolve():this.eveningLoadPromise?this.eveningLoadPromise:(this.eveningLoadPromise=(async()=>{const[o,e]=await Promise.all([p(y.bareEvening),Promise.all(c.map(i=>Promise.all([p(i.assets.layerEvening),p(i.assets.shadowEvening)])))]);this.bareEveImg=o,this.itemEveImgs=e.map(([i])=>i),this.shadowEveImgs=e.map(([,i])=>i),this.eveningLoaded=!0,this.rebuildEveningComposite(),this.rebuildSoloEveningComposite(this.activeDetailIndex)})(),this.eveningLoadPromise)}loadSoloHDMode(o,e){const i=e==="day"?this.soloHDDayCache:this.soloHDEveCache,a=i.get(o);if(a)return Promise.resolve(a);const n=`${o}:${e}`,l=this.soloHDInFlight.get(n);if(l)return l;const h=c[o],d=e==="day"?h.assets.soloHD:h.assets.soloHDEve,m=p(d).then(b=>{const f=g(this.gl,b,!1,!0);return i.set(o,f),this.soloHDInFlight.delete(n),f});return this.soloHDInFlight.set(n,m),m}prefetchSoloHD(o){if(o<0||o>=c.length)return;const e=this.pendingEvening>.5?"eve":"day";this.loadSoloHDMode(o,e)}syncSoloHDTextures(o){const e=this.targetEvening>.5||this.currentEvening>.01,i=this.targetEvening<.5||this.currentEvening<.99,a=this.soloHDDayCache.get(o),n=this.soloHDEveCache.get(o);a?this.texSoloHD=a:this.texSoloHD=this.texSoloDay,n?this.texSoloHDEve=n:this.texSoloHDEve=this.texSoloEve;const l=(!i||!!a)&&(!e||!!n);this.soloHDReady=l;const h=()=>{if(this.activeDetailIndex!==o)return;const d=this.soloHDDayCache.get(o),m=this.soloHDEveCache.get(o);d&&(this.texSoloHD=d),m&&(this.texSoloHDEve=m);const b=this.targetEvening>.5||this.currentEvening>.01,f=this.targetEvening<.5||this.currentEvening<.99;this.soloHDReady=(!f||!!d)&&(!b||!!m)};i&&!a&&this.loadSoloHDMode(o,"day").then(h),e&&!n&&this.loadSoloHDMode(o,"eve").then(h)}rebuildSoloEveningComposite(o){if(!this.eveningLoaded||!this.bareEveImg)return;this.soloEveCtx.globalCompositeOperation="source-over",this.soloEveCtx.drawImage(this.bareEveImg,0,0,u,v),this.soloEveCtx.globalCompositeOperation="multiply",this.soloEveCtx.drawImage(this.shadowEveImgs[o],0,0,u,v),this.soloEveCtx.globalCompositeOperation="source-over",this.soloEveCtx.drawImage(this.itemEveImgs[o],0,0,u,v);const e=this.gl;e.bindTexture(e.TEXTURE_2D,this.texSoloEve),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,this.soloEveCanvas),e.generateMipmap(e.TEXTURE_2D)}rebuildSoloComposite(o,e=!1){this.soloDayCtx.globalCompositeOperation="source-over",this.soloDayCtx.drawImage(this.bareDayImg,0,0,u,v),this.soloDayCtx.globalCompositeOperation="multiply",this.soloDayCtx.drawImage(this.shadowDayImgs[o],0,0,u,v),this.soloDayCtx.globalCompositeOperation="source-over",this.soloDayCtx.drawImage(this.itemDayImgs[o],0,0,u,v);const i=this.gl;e?(this.texSoloDay=g(i,this.soloDayCanvas,!1,!0),this.texSoloEve=g(i,this.soloDayCanvas,!1,!0)):(i.bindTexture(i.TEXTURE_2D,this.texSoloDay),i.texSubImage2D(i.TEXTURE_2D,0,0,0,i.RGBA,i.UNSIGNED_BYTE,this.soloDayCanvas),i.generateMipmap(i.TEXTURE_2D)),this.eveningLoaded&&this.rebuildSoloEveningComposite(o)}openDetail(o,e=!1){const i=this.mode==="hero";this.activeDetailIndex=o,this.detailShowStack=e,this.mode="detail",this.targetOrbit=[0,0],this.currentOrbit=[0,0],this.rebuildSoloComposite(o,!1);const a=c[o];this.activeSoloRect=je(a.soloAnchor);const n=this.computeCameraAnchor(a.heroAnchor);this.syncSoloHDTextures(o);const l=performance.now();i?(this.currentFocusAnchor=[...n],this.anchorFrom=[...n],this.anchorTo=[...n],this.anchorAnimStart=l,this.anchorAnimDur=1):(this.anchorFrom=[...this.currentFocusAnchor],this.anchorTo=[...n],this.anchorAnimStart=l,this.anchorAnimDur=this.reducedMotion?10:560),this.zoomFrom=this.currentFocusZoom,this.zoomTo=1,this.zoomAnimStart=l,this.zoomAnimDur=this.reducedMotion?10:i?720:420,this.soloFrom=this.currentSoloMix,this.soloTo=e?0:1,this.soloAnimStart=l,this.soloAnimDur=this.reducedMotion?10:400}setEvening(o){const e=o>.5?"eve":"day";this.pendingEvening=o;const i=()=>{o>.5==this.pendingEvening>.5&&(this.eveningFrom=this.currentEvening,this.targetEvening=o,this.eveningAnimStart=performance.now(),this.eveningAnimDur=this.reducedMotion?10:460,this.mode==="detail"&&this.syncSoloHDTextures(this.activeDetailIndex))},a=[];if(o>.5&&!this.eveningLoaded&&a.push(this.prefetchEvening()),this.mode==="detail"&&((e==="day"?this.soloHDDayCache:this.soloHDEveCache).has(this.activeDetailIndex)||a.push(this.loadSoloHDMode(this.activeDetailIndex,e))),a.length>0){Promise.all(a).then(i);return}i()}setInspector(o){this.inspectorFrom=this.currentInspector,this.targetInspector=o,this.inspectorAnimStart=performance.now(),this.inspectorAnimDur=this.reducedMotion?10:340}setDetailShowStack(o){this.detailShowStack=o;const e=performance.now();this.soloFrom=this.currentSoloMix,this.soloTo=o?0:1,this.soloAnimStart=e,this.soloAnimDur=this.reducedMotion?10:380}returnToHero(){this.mode="hero",this.detailShowStack=!1;const o=performance.now();this.zoomFrom=this.currentFocusZoom,this.zoomTo=0,this.zoomAnimStart=o,this.zoomAnimDur=this.reducedMotion?10:640,this.soloFrom=this.currentSoloMix,this.soloTo=0,this.soloAnimStart=o,this.soloAnimDur=this.reducedMotion?10:380}rebuildEveningComposite(){if(!this.eveningLoaded||!this.bareEveImg)return;this.eveCtx.globalCompositeOperation="source-over",this.eveCtx.drawImage(this.bareEveImg,0,0,u,v);for(let e=0;e<c.length;e++)this.worn[e]&&(this.eveCtx.globalCompositeOperation="multiply",this.eveCtx.drawImage(this.shadowEveImgs[e],0,0,u,v));this.eveCtx.globalCompositeOperation="source-over";for(let e=0;e<c.length;e++)this.worn[e]&&this.eveCtx.drawImage(this.itemEveImgs[e],0,0,u,v);const o=this.gl;o.bindTexture(o.TEXTURE_2D,this.texCompEve),o.texSubImage2D(o.TEXTURE_2D,0,0,0,o.RGBA,o.UNSIGNED_BYTE,this.eveCanvas),o.generateMipmap(o.TEXTURE_2D)}rebuildComposites(o=!1){this.dayCtx.globalCompositeOperation="source-over",this.dayCtx.drawImage(this.bareDayImg,0,0,u,v);for(let i=0;i<c.length;i++)this.worn[i]&&(this.dayCtx.globalCompositeOperation="multiply",this.dayCtx.drawImage(this.shadowDayImgs[i],0,0,u,v));this.dayCtx.globalCompositeOperation="source-over";for(let i=0;i<c.length;i++)this.worn[i]&&this.dayCtx.drawImage(this.itemDayImgs[i],0,0,u,v);const e=this.gl;o?(this.texCompDay=g(e,this.dayCanvas,!1,!0),this.texCompEve=g(e,this.dayCanvas,!1,!0)):(e.bindTexture(e.TEXTURE_2D,this.texCompDay),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,this.dayCanvas),e.generateMipmap(e.TEXTURE_2D)),this.eveningLoaded&&this.rebuildEveningComposite()}sampleAtClientPoint(o,e){if(!this.segData||!this.depthData)return null;const i=this.canvas.getBoundingClientRect(),a=(o-i.left)/Math.max(i.width,1),n=(e-i.top)/Math.max(i.height,1),l=i.width/Math.max(i.height,1),h=16/9;let d=a-.5,m=n-.5;l>h?m*=h/l:d*=l/h;const b=d/1.016+.5,f=m/1.016+.5,C=1+(Se-1)*this.currentFocusZoom,x=.5/C,O=Math.min(1-x,Math.max(x,.5+(this.currentFocusAnchor[0]-.5)*this.currentFocusZoom)),_e=Math.min(1-x,Math.max(x,.5+(this.currentFocusAnchor[1]-.5)*this.currentFocusZoom)),X=(b-.5)/C+O,z=(f-.5)/C+_e;if(X<0||X>1||z<0||z>1)return null;const G=Math.min(this.lookupW-1,Math.max(0,Math.floor(X*this.lookupW))),V=Math.min(this.lookupH-1,Math.max(0,Math.floor(z*this.lookupH))),I=(V*this.lookupW+G)*4,Te=this.depthData[I]/255,Re=this.depthData[I+1]/255,Pe=this.depthData[I+2]/255,de=1.52-Math.min(1,Math.max(0,Te*.38+Re*.44+Pe*.18))*1.08,ue=(S,j)=>{const K=Math.min(this.lookupW-1,Math.max(0,S)),J=(Math.min(this.lookupH-1,Math.max(0,j))*this.lookupW+K)*4,Ue=this.segData[J],Ne=this.segData[J+1],Oe=this.segData[J+2];let pe=-1,ge=2600;for(let _=0;_<c.length;_++){const[Xe,ze,Ge]=c[_].segmentRgb,fe=(Ue-Xe)**2+(Ne-ze)**2+(Oe-Ge)**2;fe<ge&&(ge=fe,pe=_)}return pe};let D=ue(G,V);if(D<0){const S=[[-2,0],[2,0],[0,-2],[0,2],[-4,0],[4,0],[0,-4],[0,4],[-3,-3],[3,-3],[-3,3],[3,3]];for(const[j,K]of S){const q=ue(G+j,V+K);if(q>=0){D=q;break}}}if(D>=0&&(this.currentSoloMix>.5?D===this.activeDetailIndex:this.worn[D]))return{depthMeters:de,surfaceName:c[D].name,ankletIndex:D};const Fe=this.segData[I],He=this.segData[I+1],Be=this.segData[I+2],W=S=>(Fe-S[0])**2+(He-S[1])**2+(Be-S[2])**2,$=W(k.skin.rgb),Z=W(k.travertine.rgb),ve=W(k.plaster.rgb);let Y=k.plaster.name;return $<=Z&&$<=ve?Y=k.skin.name:Z<=$&&Z<=ve&&(Y=k.travertine.name),{depthMeters:de,surfaceName:Y,ankletIndex:-1}}computeCameraAnchor(o){const e=window.innerWidth>1080,i=e?.018:-.015,a=e?0:.045;return[Math.min(.77,Math.max(.23,o[0]+i)),Math.min(.76,Math.max(.24,o[1]+a))]}handleResize(){const o=Math.min(window.devicePixelRatio||1,2.5),e=Math.floor(window.innerWidth*o),i=Math.floor(window.innerHeight*o);if((this.canvas.width!==e||this.canvas.height!==i)&&(this.canvas.width=e,this.canvas.height=i,this.gl.viewport(0,0,e,i)),this.mode==="detail"){const a=this.computeCameraAnchor(c[this.activeDetailIndex].heroAnchor);this.anchorTo=a,this.currentFocusAnchor=a}}easeInOutCubic(o){const e=Math.max(0,Math.min(1,o));return e<.5?4*e*e*e:1-(-2*e+2)**3/2}easeOutCubic(o){return 1-(1-Math.max(0,Math.min(1,o)))**3}startLoop(){const o=e=>{const i=(e-this.eveningAnimStart)/Math.max(this.eveningAnimDur,1);this.currentEvening=this.eveningFrom+(this.targetEvening-this.eveningFrom)*this.easeInOutCubic(i);const a=(e-this.inspectorAnimStart)/Math.max(this.inspectorAnimDur,1);this.currentInspector=this.inspectorFrom+(this.targetInspector-this.inspectorFrom)*this.easeInOutCubic(a),this.currentPointer[0]+=(this.targetPointer[0]-this.currentPointer[0])*.08,this.currentPointer[1]+=(this.targetPointer[1]-this.currentPointer[1])*.08,this.currentOrbit[0]+=(this.targetOrbit[0]-this.currentOrbit[0])*.1,this.currentOrbit[1]+=(this.targetOrbit[1]-this.currentOrbit[1])*.1;const n=(e-this.zoomAnimStart)/Math.max(this.zoomAnimDur,1);this.currentFocusZoom=this.zoomFrom+(this.zoomTo-this.zoomFrom)*this.easeInOutCubic(n);const l=(e-this.anchorAnimStart)/Math.max(this.anchorAnimDur,1),h=this.easeInOutCubic(l);this.currentFocusAnchor=[this.anchorFrom[0]+(this.anchorTo[0]-this.anchorFrom[0])*h,this.anchorFrom[1]+(this.anchorTo[1]-this.anchorFrom[1])*h];const d=(e-this.soloAnimStart)/Math.max(this.soloAnimDur,1);this.currentSoloMix=this.soloFrom+(this.soloTo-this.soloFrom)*this.easeOutCubic(d),this.render((e-this.startTime)*.001),this.rafId=requestAnimationFrame(o)};this.rafId=requestAnimationFrame(o)}render(o){const e=this.gl;e.bindVertexArray(this.vao),e.disable(e.BLEND),e.useProgram(this.heroProg);const i=[["uCompDay",0,this.texCompDay],["uCompEve",1,this.texCompEve],["uSoloDay",2,this.texSoloDay],["uSoloEve",3,this.texSoloEve],["uSoloHD",4,this.texSoloHD],["uSoloHDEve",5,this.texSoloHDEve],["uNormals",6,this.texNormals],["uNormalsBare",7,this.texNormalsBare],["uDepth",8,this.texDepth],["uDepthSmooth",9,this.texDepthSmooth],["uSegments",10,this.texSegments],["uSparkle",11,this.texSparkle]];for(const[h,d,m]of i)e.activeTexture(e.TEXTURE0+d),e.bindTexture(e.TEXTURE_2D,m),e.uniform1i(e.getUniformLocation(this.heroProg,h),d);const a=this.mode==="detail"?this.currentOrbit[0]:this.currentPointer[0],n=this.mode==="detail"?this.currentOrbit[1]:this.currentPointer[1],l=this.soloHDReady?Math.max(0,Math.min(1,(this.currentFocusZoom-.55)/.35))*this.currentSoloMix:0;e.uniform2f(e.getUniformLocation(this.heroProg,"uResolution"),this.canvas.width,this.canvas.height),e.uniform2f(e.getUniformLocation(this.heroProg,"uPointer"),this.reducedMotion?0:a,this.reducedMotion?0:n),e.uniform1f(e.getUniformLocation(this.heroProg,"uTime"),this.reducedMotion?0:o),e.uniform1f(e.getUniformLocation(this.heroProg,"uEveningMix"),this.currentEvening),e.uniform1f(e.getUniformLocation(this.heroProg,"uSoloMix"),this.currentSoloMix),e.uniform1f(e.getUniformLocation(this.heroProg,"uSoloHDMix"),l),e.uniform4f(e.getUniformLocation(this.heroProg,"uSoloRect"),this.activeSoloRect[0],this.activeSoloRect[1],this.activeSoloRect[2],this.activeSoloRect[3]),e.uniform1f(e.getUniformLocation(this.heroProg,"uSelectedItem"),this.activeDetailIndex+1),e.uniform1f(e.getUniformLocation(this.heroProg,"uInspectorOn"),this.currentInspector),e.uniform1f(e.getUniformLocation(this.heroProg,"uWipeX"),this.wipeX),e.uniform1f(e.getUniformLocation(this.heroProg,"uHoveredItem"),this.hoveredAnkletIndex>=0?this.hoveredAnkletIndex+1:0),e.uniform1fv(e.getUniformLocation(this.heroProg,"uItemActive"),new Float32Array(this.worn.map(h=>h?1:0))),e.uniform1f(e.getUniformLocation(this.heroProg,"uFocusZoom"),this.currentFocusZoom),e.uniform2f(e.getUniformLocation(this.heroProg,"uFocusAnchor"),this.currentFocusAnchor[0],this.currentFocusAnchor[1]),e.drawArrays(e.TRIANGLES,0,3)}dispose(){cancelAnimationFrame(this.rafId)}}const w=document.getElementById("app"),R=document.getElementById("stage-canvas"),qe=document.getElementById("stage-loader"),Je=document.getElementById("brand-btn"),B=document.getElementById("btn-lighting"),Ce=document.getElementById("btn-maps"),Qe=document.getElementById("btn-bag"),Q=document.getElementById("bag-count"),xe=document.getElementById("anklet-tray"),Ee=document.getElementById("tray-caption"),Ie=document.getElementById("btn-toggle-all"),ye=document.getElementById("map-hud"),et=document.getElementById("map-label-photo"),te=document.getElementById("map-divider-handle"),we=document.getElementById("map-readout"),tt=Array.from(document.querySelectorAll(".map-strip-tag")),T=document.getElementById("hover-pill"),ot=document.getElementById("hover-pill-name"),oe=document.getElementById("detail-overlay"),it=document.getElementById("detail-title"),st=document.getElementById("detail-desc"),at=document.getElementById("spec-metal"),nt=document.getElementById("spec-stones"),rt=document.getElementById("spec-view"),lt=document.getElementById("spec-price"),ct=document.getElementById("btn-purchase"),ie=document.getElementById("btn-show-stack"),ht=document.getElementById("btn-return-ankle"),ke=document.getElementById("btn-prev-item"),Me=document.getElementById("btn-next-item"),mt=document.getElementById("detail-counter"),A=document.getElementById("bag-dialog"),dt=document.getElementById("btn-close-bag"),ee=document.getElementById("bag-items"),De=document.getElementById("bag-subtotal"),ut=document.getElementById("btn-checkout"),re=document.getElementById("bag-status"),r=new Ke(R);let le=!1,E=!1,ce=!1,P=!1,se=[0,0],ae=[0,0];const M=[],ne=[];function vt(){xe.innerHTML="",ne.length=0,c.forEach((t,o)=>{const e=document.createElement("button");e.type="button",e.className="tray-item",e.setAttribute("aria-pressed",String(r.worn[o])),e.setAttribute("aria-label",`Toggle ${t.name}`);const i=document.createElement("img");i.src=t.assets.thumb,i.alt=t.name,i.draggable=!1;const a=document.createElement("span");a.className="tray-inspect-dot",a.textContent="↗",a.title=`Inspect ${t.name} in 4K Macro`,a.addEventListener("click",n=>{n.stopPropagation(),U(o)}),e.appendChild(i),e.appendChild(a),e.addEventListener("mouseenter",()=>{r.hoveredAnkletIndex=o,r.prefetchSoloHD(o),Ee.textContent=`${t.name} · ${t.priceFormatted}`}),e.addEventListener("mouseleave",()=>{r.hoveredAnkletIndex===o&&(r.hoveredAnkletIndex=-1),Ee.textContent=""}),e.addEventListener("click",()=>{r.worn[o]=!r.worn[o],r.rebuildComposites(!1),F()}),xe.appendChild(e),ne.push(e)}),F()}function F(){const t=r.worn.filter(Boolean).length;ne.forEach((o,e)=>{o.setAttribute("aria-pressed",String(r.worn[e]))}),Ie.textContent=t===0?"Wear all":"Clear all"}function Le(t){le=t,r.setEvening(t?1:0),w.dataset.theme=t?"evening":"day",B.setAttribute("aria-pressed",String(t))}function he(){const t=window.innerWidth,o=Math.round(r.wipeX*t);te.style.left=`${o}px`,et.style.left=`${Math.max(115,o)}px`;const e=Ae*t*.25;tt.forEach((i,a)=>{const n=o+e*(a+.5);i.style.left=`${n}px`,i.style.opacity=e>50?"1":"0"})}function L(t){E=t,w.dataset.inspector=t?"on":"off",r.setInspector(t?1:0),Ce.setAttribute("aria-pressed",String(t)),ye.classList.toggle("is-visible",t),ye.setAttribute("aria-hidden",String(!t)),t&&(he(),H())}function U(t){L(!1),H(),w.dataset.mode="detail",oe.setAttribute("aria-hidden","false");const o=c[t];oe.dataset.align=o.detailAlign,it.textContent=o.name,st.textContent=o.description,at.textContent=o.metal,nt.textContent=o.stones,rt.textContent=o.viewLabel,lt.textContent=o.priceFormatted,mt.textContent=`${t+1} / ${c.length}`,ie.textContent="Show with stack",r.openDetail(t,!1)}function me(){w.dataset.mode="hero",oe.setAttribute("aria-hidden","true"),r.returnToHero()}function H(){T.classList.remove("is-visible"),w.classList.remove("is-hovering-item")}function N(){if(M.length===0){Q.hidden=!0,ee.innerHTML='<p class="bag-empty">Your atelier bag is empty. Select any piece in macro view to reserve it.</p>',De.textContent="$0";return}Q.hidden=!1,Q.textContent=String(M.length);let t=0;ee.innerHTML="",M.forEach((o,e)=>{const i=c.find(n=>n.id===o);if(!i)return;t+=i.price;const a=document.createElement("div");a.className="bag-row",a.innerHTML=`
      <img src="${i.assets.thumb}" alt="${i.name}" />
      <div>
        <div class="bag-row-title">${i.name}</div>
        <div class="bag-row-meta">${i.metal} · <span class="tabular">${i.priceFormatted}</span></div>
      </div>
      <button type="button" class="bag-remove" aria-label="Remove ${i.name}">Remove</button>
    `,a.querySelector(".bag-remove").addEventListener("click",()=>{M.splice(e,1),re.textContent="",N()}),ee.appendChild(a)}),De.textContent=`$${t.toLocaleString("en-US")}`}Je.addEventListener("click",()=>{r.mode==="detail"&&me(),E&&L(!1)});B.addEventListener("pointerenter",()=>void r.prefetchEvening());B.addEventListener("focus",()=>void r.prefetchEvening());B.addEventListener("click",()=>Le(!le));Ce.addEventListener("click",()=>L(!E));Ie.addEventListener("click",()=>{const t=r.worn.some(Boolean);r.worn=r.worn.map(()=>!t),r.rebuildComposites(!1),F()});ht.addEventListener("click",()=>me());ie.addEventListener("click",()=>{const t=!r.detailShowStack;t&&!r.worn[r.activeDetailIndex]&&(r.worn[r.activeDetailIndex]=!0,r.rebuildComposites(!1),F()),r.setDetailShowStack(t),ie.textContent=t?"Solo piece":"Show with stack"});ct.addEventListener("click",()=>{const t=c[r.activeDetailIndex];M.push(t.id),re.textContent="",N(),A.showModal()});ke.addEventListener("click",()=>{const t=(r.activeDetailIndex-1+c.length)%c.length;U(t)});Me.addEventListener("click",()=>{const t=(r.activeDetailIndex+1)%c.length;U(t)});Qe.addEventListener("click",()=>{N(),A.showModal()});dt.addEventListener("click",()=>A.close());A.addEventListener("click",t=>{t.target===A&&A.close()});ut.addEventListener("click",()=>{M.length!==0&&(re.textContent="Private atelier reservation noted. Our concierge will follow up shortly.")});te.addEventListener("pointerdown",t=>{ce=!0,te.setPointerCapture(t.pointerId)});window.addEventListener("pointermove",t=>{if(ce){r.wipeX=Math.min(1-Ae-.02,Math.max(.06,t.clientX/Math.max(window.innerWidth,1))),he();return}const o=t.clientX/Math.max(window.innerWidth,1)*2-1,e=t.clientY/Math.max(window.innerHeight,1)*2-1;if(r.targetPointer=[o,e],r.mode==="detail"){if(P){const a=(t.clientX-se[0])/Math.max(window.innerWidth*.35,1),n=(t.clientY-se[1])/Math.max(window.innerHeight*.35,1);r.targetOrbit=[Math.max(-1,Math.min(1,ae[0]+a)),Math.max(-1,Math.min(1,ae[1]+n))]}else r.targetOrbit=[o*.45,e*.45];if(E){const a=r.sampleAtClientPoint(t.clientX,t.clientY);a&&(we.textContent=`${a.depthMeters.toFixed(2)} m / ${a.surfaceName}`)}return}const i=r.sampleAtClientPoint(t.clientX,t.clientY);if(i){if(E){we.textContent=`${i.depthMeters.toFixed(2)} m / ${i.surfaceName}`,H();return}t.target===R&&i.ankletIndex>=0?(r.hoveredAnkletIndex=i.ankletIndex,r.prefetchSoloHD(i.ankletIndex),ot.textContent=c[i.ankletIndex].name,T.style.left=`${t.clientX}px`,T.style.top=`${t.clientY}px`,T.classList.add("is-visible"),w.classList.add("is-hovering-item")):t.target===R&&(r.hoveredAnkletIndex=-1,H())}});window.addEventListener("pointerup",()=>{ce=!1,P&&(P=!1,w.classList.remove("is-dragging"))});R.addEventListener("pointerdown",t=>{if(r.mode==="detail"){P=!0,se=[t.clientX,t.clientY],ae=[...r.targetOrbit],w.classList.add("is-dragging");return}if(E)return;const o=r.sampleAtClientPoint(t.clientX,t.clientY);o&&o.ankletIndex>=0&&U(o.ankletIndex)});window.addEventListener("resize",()=>{E&&he()});window.addEventListener("keydown",t=>{A.open||(t.key==="Escape"?r.mode==="detail"?me():E&&L(!1):t.key.toLowerCase()==="l"?Le(!le):t.key.toLowerCase()==="m"?L(!E):r.mode==="detail"&&t.key==="ArrowRight"?Me.click():r.mode==="detail"&&t.key==="ArrowLeft"&&ke.click())});async function pt(){vt(),N();try{await r.init(),await document.fonts.ready}finally{qe.classList.add("is-ready")}}pt();
