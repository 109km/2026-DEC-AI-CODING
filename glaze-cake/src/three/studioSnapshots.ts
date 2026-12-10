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

  const width = 600;
  const height = 600;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const envTex = createStudioEnvironment(renderer);

  const setupScene = () => {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.add(new THREE.HemisphereLight('#FFFBF4', '#261E1C', 0.62));
    const key = new THREE.DirectionalLight('#FFF5E6', 2.15);
    key.position.set(-3.8, 5.6, 4.8);
    scene.add(key);
    const fill = new THREE.DirectionalLight('#EBF1FF', 0.52);
    fill.position.set(4.8, 2.4, 3.0);
    scene.add(fill);
    const rim = new THREE.DirectionalLight('#FFE9CC', 1.45);
    rim.position.set(2.2, 4.8, -5.0);
    scene.add(rim);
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
