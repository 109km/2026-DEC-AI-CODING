import {
  BackSide,
  Color,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';

export const STUDIO_KEY = {
  dir: new Vector3(-0.36, 0.46, 0.81).normalize(),
  shadowDir: new Vector3(-0.42, 0.46, 0.78).normalize(),
};

/**
 * Cinema studio cyclorama dome with deep negative-fill walls (crucial for
 * Apple commercial metal contrast) and soft ambient floor bounce.
 */
const roomMat = new ShaderMaterial({
  side: BackSide,
  depthWrite: false,
  uniforms: {
    paper: { value: new Color('#EDEAE4') },
  },
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 paper;
    varying vec3 vDir;
    void main() {
      vec3 d = normalize(vDir);
      // Balanced cinema studio wrap (keeps anodized bead-blast & curved chamfers luminous and detailed)
      vec3 darkStudio = mix(vec3(0.085, 0.088, 0.096), vec3(0.038, 0.042, 0.048), smoothstep(-0.15, 0.75, d.y));
      // Subtle horizon studio sweep reflection behind and beneath
      float behind = smoothstep(0.12, -0.35, d.z);
      float floorUnder = smoothstep(-0.12, -0.58, d.y) * smoothstep(0.85, 0.15, d.z);
      float horizonGlow = exp(-pow(d.y * 2.3, 2.0)) * 0.22;
      float lit = 0.52 + 0.24 * smoothstep(-0.55, 0.55, d.y) + 0.12 * smoothstep(0.3, -0.7, d.x);
      vec3 sweep = paper * lit;
      vec3 c = mix(darkStudio + vec3(horizonGlow), sweep, max(behind * 0.85, floorUnder * 0.75));
      gl_FragColor = vec4(c, 1.0);
    }`,
});

/**
 * Apple-commercial style gradient light scrim:
 * Instead of a flat harsh white box, luminance rolls smoothly across the silk
 * diffuser with an exponential bright leading edge fading into velvety shadow,
 * creating the signature sweeping specular ribbon across anodized aluminum & chrome!
 */
function addGradientScrim(
  scene: Scene,
  dir: Vector3,
  dist: number,
  w: number,
  h: number,
  color: Color,
  intensity: number,
  opts: { roll?: number; gradX?: number; gradY?: number; power?: number } = {}
) {
  const { roll = 0, gradX = 0, gradY = 0, power = 1.8 } = opts;
  const mat = new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      color: { value: color.clone().multiplyScalar(intensity) },
      edge: { value: [0.12 * Math.min(w, h) / w, 0.12 * Math.min(w, h) / h] },
      gradDir: { value: [gradX, gradY] },
      power: { value: power },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform vec2 edge;
      uniform vec2 gradDir;
      uniform float power;
      varying vec2 vUv;
      void main() {
        vec2 d = min(vUv, 1.0 - vUv) / edge;
        float feather = smoothstep(0.0, 1.0, min(d.x, d.y));

        // Exponential silk-scrim light gradient (bright leading edge -> velvety tail)
        float g = 1.0;
        if (abs(gradDir.x) > 0.001) {
          float tx = gradDir.x > 0.0 ? vUv.x : (1.0 - vUv.x);
          g *= mix(1.0, pow(clamp(tx, 0.0, 1.0), power), abs(gradDir.x));
        }
        if (abs(gradDir.y) > 0.001) {
          float ty = gradDir.y > 0.0 ? vUv.y : (1.0 - vUv.y);
          g *= mix(1.0, pow(clamp(ty, 0.0, 1.0), power), abs(gradDir.y));
        }

        // Subtle silk hotspot falloff from center line
        float core = 0.86 + 0.18 * exp(-dot(vUv - 0.5, vUv - 0.5) * 3.2);
        gl_FragColor = vec4(color * feather * g * core, 1.0);
      }`,
  });

  const mesh = new Mesh(new PlaneGeometry(w, h), mat);
  mesh.position.copy(dir).normalize().multiplyScalar(dist);
  mesh.lookAt(0, 0, 0);
  if (roll !== 0) mesh.rotateZ(roll);
  scene.add(mesh);
}

/**
 * Build an Apple commercial film-grade studio IBL environment map:
 * - Diagonal sweeping silk key blade (sculpts anodized aluminum & concave center dish)
 * - Long precision left & right edge-rim light strips (gives liquid-silver chamfer outlines)
 * - Soft overhead halo scrim (traces top rounded corners & hold switch)
 * - Warm-neutral lower bounce card + sculptural dark negative-fill contrast
 * - Twin cinema gradient ribbons in the rear hemisphere for liquid mirror-steel back reflections
 */
export function buildStudioEnv(renderer: WebGLRenderer, paperColor = '#EDEAE4'): Texture {
  const scene = new Scene();
  roomMat.uniforms.paper.value.set(paperColor);
  scene.add(new Mesh(new SphereGeometry(60, 48, 32), roomMat));

  // 1. Hero Diagonal Silk Scrim (top-left sweeping gradient blade — signature Apple ad sheen)
  addGradientScrim(scene, new Vector3(-0.42, 0.52, 0.74), 30, 30, 20, new Color('#fffdf9'), 3.45, {
    roll: -0.26,
    gradY: 0.58,
    gradX: -0.38,
    power: 1.35,
  });

  // 2. Razor-crisp Left Vertical Edge Strip (traces the left curved aluminum shoulder like a keynote render)
  addGradientScrim(scene, new Vector3(-0.92, 0.06, 0.38), 24, 6.8, 40, new Color('#ffffff'), 3.85, {
    gradX: 0.55,
    power: 1.25,
  });

  // 3. Opposing Cool-Silver Right Rim Strip (sculpts right bevel & aluminum-to-steel seam)
  addGradientScrim(scene, new Vector3(0.93, 0.08, 0.34), 24, 6.2, 38, new Color('#edf4ff'), 3.4, {
    gradX: -0.58,
    power: 1.3,
  });

  // 4. Overhead Cinema Crown Strip (silky highlight across top rounded corners)
  addGradientScrim(scene, new Vector3(0.0, 0.95, 0.32), 26, 34, 12, new Color('#fafcff'), 3.1, {
    gradY: -0.55,
    power: 1.35,
  });

  // 5. Broad Luminous Front-Right Fill Silk (reveals anodized bead-blast grain & faceplate details clearly)
  addGradientScrim(scene, new Vector3(0.38, -0.08, 0.92), 30, 28, 28, new Color('#fdfaf5'), 1.75, {
    gradX: -0.4,
    power: 1.4,
  });

  // 6. Soft Floor Bounce Ribbon (illuminates bottom curved bevel & concave center button dish)
  addGradientScrim(scene, new Vector3(0.0, -0.78, 0.62), 28, 32, 14, new Color('#f8f2ea'), 1.6, {
    gradY: 0.6,
    power: 1.3,
  });

  // 7. Rear Cinema Sweeping Ribbons (bright liquid mirror-steel reflections on the back shell)
  addGradientScrim(scene, new Vector3(-0.44, 0.34, -0.83), 26, 24, 36, new Color('#ffffff'), 3.3, {
    roll: 0.16,
    gradX: 0.6,
    power: 1.4,
  });
  addGradientScrim(scene, new Vector3(0.50, -0.08, -0.86), 26, 20, 32, new Color('#ebf3ff'), 2.75, {
    roll: -0.14,
    gradX: -0.58,
    power: 1.4,
  });
  addGradientScrim(scene, new Vector3(0.0, 0.86, -0.50), 26, 34, 13, new Color('#fffaf2'), 2.85, {
    gradY: -0.5,
    power: 1.35,
  });

  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(scene, 0.012, 0.1, 120);
  pmrem.dispose();
  return rt.texture;
}
