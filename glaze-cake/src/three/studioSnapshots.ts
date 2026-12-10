import * as THREE from 'three';
import { CAKE_THEMES, INGREDIENT_STORIES, hydrateThemeLayers } from '../data/cakeData';
import { buildCakeAssembly, buildHeroIngredientMesh } from './cakeBuilder';
import { createStudioEnvironment } from './patisserieTextures';

export interface StudioSnapshots {
  cakes: Record<string, string>;
  ingredients: Record<string, string>;
  emptyStand: string;
}

let cachedSnapshots: StudioSnapshots | null = null;

/**
 * Generates crisp, studio-lit 3D offscreen photographs for:
 * - Any signature cake without a raster image (e.g. fallback or Ube)
 * - All 6 sculpted 3D food ingredients
 * - The empty fluted glass pedestal shown in the footer
 */
export function generateStudioSnapshots(): StudioSnapshots {
  if (cachedSnapshots) return cachedSnapshots;

  const width = 720;
  const height = 720;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const envTex = createStudioEnvironment(renderer);

  const setupScene = () => {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.add(new THREE.HemisphereLight('#FFFBF4', '#261E1C', 0.6));
    const key = new THREE.DirectionalLight('#FFF5E6', 2.15);
    key.position.set(-4.0, 6.2, 5.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2.4;
    key.shadow.camera.right = 2.4;
    key.shadow.camera.top = 3.2;
    key.shadow.camera.bottom = -1.6;
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.018;
    scene.add(key);
    const fill = new THREE.DirectionalLight('#EBF1FF', 0.48);
    fill.position.set(5.2, 2.2, 3.2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight('#FFE9CC', 1.4);
    rim.position.set(2.4, 5.0, -5.0);
    scene.add(rim);
    const bounce = new THREE.PointLight('#FFF2DE', 0.4, 4.5, 2);
    bounce.position.set(-0.6, -0.15, 1.35);
    scene.add(bounce);
    return scene;
  };

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);

  // 1. Signature cake renders (reliable crisp 3D renders for every cake)
  const cakes: Record<string, string> = {};
  for (const theme of CAKE_THEMES) {
    const scene = setupScene();
    const layers = hydrateThemeLayers(theme);
    const built = buildCakeAssembly(
      layers,
      theme.defaultCrown,
      theme.defaultStand,
      'whole',
      null
    );
    built.root.rotation.y = -0.35;
    built.root.rotation.x = 0.12;
    scene.add(built.root);

    const centerY = (built.baseY + built.totalHeight) * 0.44;
    const span = built.totalHeight - built.baseY;
    camera.position.set(0, centerY + span * 0.15, Math.max(4.4, span * 1.72 + 0.9));
    camera.lookAt(0, centerY, 0);

    renderer.render(scene, camera);
    cakes[theme.id] = renderer.domElement.toDataURL('image/png');
  }

  // 2. Sculpted 3D ingredient renders
  const ingredients: Record<string, string> = {};
  for (const story of INGREDIENT_STORIES) {
    const scene = setupScene();
    const mesh = buildHeroIngredientMesh(story.kind, 2.25);
    mesh.rotation.y = 0.35;
    mesh.rotation.x = 0.15;
    scene.add(mesh);

    camera.position.set(0, 0.18, 2.5);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    ingredients[story.id] = renderer.domElement.toDataURL('image/png');
  }

  // 3. Empty fluted glass cake pedestal for the footer ("07 / ??? · THE STAND IS EMPTY. FOR NOW.")
  const standScene = setupScene();
  const standBuilt = buildCakeAssembly([], 'rosettes-cherries', 'glass', 'whole', null);
  // Remove crown so stand is completely empty
  standBuilt.root.remove(standBuilt.crownGroup);
  standBuilt.root.rotation.x = 0.18;
  standScene.add(standBuilt.root);
  camera.position.set(0, 0.25, 3.6);
  camera.lookAt(0, -0.36, 0);
  renderer.render(standScene, camera);
  const emptyStand = renderer.domElement.toDataURL('image/png');

  envTex.dispose();
  renderer.dispose();

  cachedSnapshots = { cakes, ingredients, emptyStand };
  return cachedSnapshots;
}
