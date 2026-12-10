import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type {
  CakeCrown,
  CakeLayerConfig,
  CakeStand,
  CakeTheme,
  CakeViewMode,
} from '../data/cakeData';
import { buildCakeAssembly } from './cakeBuilder';
import { createStudioEnvironment, getSoftShadowTexture } from './patisserieTextures';

interface CakeStageProps {
  layers: CakeLayerConfig[];
  crown: CakeCrown;
  stand: CakeStand;
  viewMode: CakeViewMode;
  selectedLayerId: string | null;
  onSelectLayer: (layerId: string) => void;
  theme: CakeTheme;
  pulseKey: number;
}

export const CakeStage: React.FC<CakeStageProps> = ({
  layers,
  crown,
  stand,
  viewMode,
  selectedLayerId,
  onSelectLayer,
  pulseKey,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Persistent mutable state for animation loop
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cakeHolderRef = useRef<THREE.Group | null>(null);
  const layerGroupsRef = useRef<THREE.Group[]>([]);
  const crownGroupRef = useRef<THREE.Group | null>(null);

  const orbitRef = useRef({
    rotY: -0.45,
    targetRotY: -0.45,
    rotX: 0.16,
    targetRotX: 0.16,
    isDown: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0,
  });

  const pointerNormRef = useRef({ x: 0, y: 0 });
  const bounceRef = useRef({ vel: 0, scaleY: 1, dropOffset: 0 });
  const haloTimerRef = useRef(0);
  const targetCamRef = useRef({ y: 0.9, z: 5.5, lookY: 0.65 });
  const onSelectLayerRef = useRef(onSelectLayer);
  onSelectLayerRef.current = onSelectLayer;

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 640;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    camera.position.set(0, 1.0, 5.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    // Apple-style photo studio lighting rig:
    // 1. Soft neutral-warm ambient skylight
    const hemi = new THREE.HemisphereLight('#FFFBF4', '#261E1C', 0.56);
    scene.add(hemi);

    // 2. Feathered primary softbox key with tightened 2048px shadow frustum for razor-soft micro shadows
    const keyLight = new THREE.DirectionalLight('#FFF5E6', 2.15);
    keyLight.position.set(-4.0, 6.2, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.camera.near = 2.0;
    keyLight.shadow.camera.far = 16.0;
    keyLight.shadow.bias = -0.00025;
    keyLight.shadow.normalBias = 0.018;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    // 3. Subtle cool-neutral studio fill card opposite the key
    const fillLight = new THREE.DirectionalLight('#EBF1FF', 0.48);
    fillLight.position.set(5.4, 2.2, 3.2);
    scene.add(fillLight);

    // 4. Crisp architectural back-rim strip separating glaze, berries & stand edge
    const rimLight = new THREE.DirectionalLight('#FFE9CC', 1.45);
    rimLight.position.set(2.6, 5.2, -5.2);
    scene.add(rimLight);

    // 5. Subtle warm bounce off the pedestal platter upward onto lower cake overhang
    const platterBounce = new THREE.PointLight('#FFF2DE', 0.42, 4.5, 2);
    platterBounce.position.set(-0.6, -0.15, 1.35);
    scene.add(platterBounce);

    // Soft radial studio shadow grounding the pedestal cleanly (no harsh circular cutout!)
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(),
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.785;
    scene.add(shadowPlane);

    const cakeHolder = new THREE.Group();
    scene.add(cakeHolder);
    cakeHolderRef.current = cakeHolder;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDown = true;
      orbitRef.current.moved = false;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.downX = e.clientX;
      orbitRef.current.downY = e.clientY;
      setIsDragging(true);
      (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      const nx = (relX / rect.width) * 2 - 1;
      const ny = -(relY / rect.height) * 2 + 1;
      pointerNormRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerNormRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (orbitRef.current.isDown) {
        const dx = e.clientX - orbitRef.current.lastX;
        const dy = e.clientY - orbitRef.current.lastY;
        orbitRef.current.lastX = e.clientX;
        orbitRef.current.lastY = e.clientY;

        if (
          Math.hypot(e.clientX - orbitRef.current.downX, e.clientY - orbitRef.current.downY) > 5
        ) {
          orbitRef.current.moved = true;
        }

        orbitRef.current.targetRotY += dx * 0.0085;
        orbitRef.current.targetRotX = THREE.MathUtils.clamp(
          orbitRef.current.targetRotX + dy * 0.005,
          -0.18,
          0.62
        );
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = orbitRef.current.isDown && !orbitRef.current.moved;
      orbitRef.current.isDown = false;
      setIsDragging(false);

      if (wasClick && cakeHolderRef.current) {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(cakeHolderRef.current.children, true);
        for (const hit of hits) {
          let obj: THREE.Object3D | null = hit.object;
          while (obj) {
            if (obj.userData && typeof obj.userData.layerId === 'string') {
              onSelectLayerRef.current(obj.userData.layerId);
              return;
            }
            obj = obj.parent;
          }
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      // Gentle idle turntable drift when not dragging
      if (!orbitRef.current.isDown) {
        orbitRef.current.targetRotY += dt * 0.14;
      }

      orbitRef.current.rotY += (orbitRef.current.targetRotY - orbitRef.current.rotY) * 0.1;
      orbitRef.current.rotX += (orbitRef.current.targetRotX - orbitRef.current.rotX) * 0.1;

      // Spring squash-and-stretch on layer/theme update
      const b = bounceRef.current;
      const force = (1 - b.scaleY) * 140;
      b.vel = (b.vel + force * dt) * Math.pow(0.08, dt);
      b.scaleY += b.vel * dt;
      b.dropOffset += (0 - b.dropOffset) * Math.min(1, dt * 11);

      if (cakeHolderRef.current) {
        cakeHolderRef.current.rotation.y = orbitRef.current.rotY;
        cakeHolderRef.current.rotation.x = orbitRef.current.rotX;
        const xzScale = 1 / Math.sqrt(Math.max(0.75, b.scaleY));
        cakeHolderRef.current.scale.set(xzScale, b.scaleY, xzScale);
        cakeHolderRef.current.position.y = b.dropOffset;
      }

      // Transient selection halo: gently flashes for 1.1s on layer switch, then vanishes cleanly
      if (haloTimerRef.current > 0) {
        haloTimerRef.current = Math.max(0, haloTimerRef.current - dt);
      }
      for (const lg of layerGroupsRef.current) {
        const halo = lg.getObjectByName('selection-halo') as THREE.Mesh | undefined;
        if (halo) {
          const mat = halo.material as THREE.MeshBasicMaterial;
          const fade = Math.min(1, haloTimerRef.current / 0.8);
          mat.opacity = fade * 0.34;
          halo.visible = fade > 0.01;
        }
      }

      // Smoothly adapt camera framing as cake grows from 1 to 9 layers!
      const tc = targetCamRef.current;
      camera.position.y += (tc.y - camera.position.y) * 0.08;
      camera.position.z += (tc.z - camera.position.z) * 0.08;
      camera.position.x += (pointerNormRef.current.x * 0.18 - camera.position.x) * 0.06;
      camera.lookAt(0, tc.lookY, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      envTex.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  // Rebuild 3D cake whenever layers, crown, stand, viewMode, or selection changes
  useEffect(() => {
    const holder = cakeHolderRef.current;
    if (!holder) return;

    while (holder.children.length > 0) {
      holder.remove(holder.children[0]);
    }

    const built = buildCakeAssembly(layers, crown, stand, viewMode, selectedLayerId);
    holder.add(built.root);
    layerGroupsRef.current = built.layerGroups;
    crownGroupRef.current = built.crownGroup;

    // Frame camera automatically for 1..9 layers so the whole tower always looks monumental
    const centerY = (built.baseY + built.totalHeight) * 0.44;
    const span = built.totalHeight - built.baseY;
    const dist = Math.max(4.8, span * 1.78 + 1.15);
    targetCamRef.current = {
      y: centerY + span * 0.14,
      z: dist,
      lookY: centerY,
    };

    // Snap slice view to face viewer nicely when entering slice mode
    if (viewMode === 'slice') {
      orbitRef.current.targetRotY = -0.35;
    }
  }, [layers, crown, stand, viewMode, selectedLayerId]);

  // Brief visual selection pulse only when the user actively picks a layer
  const prevSelectedRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevSelectedRef.current && selectedLayerId && prevSelectedRef.current !== selectedLayerId) {
      haloTimerRef.current = 1.1;
    }
    prevSelectedRef.current = selectedLayerId;
  }, [selectedLayerId]);

  // Tactile spring bounce when layers are added/changed or flavour switches
  useEffect(() => {
    bounceRef.current.scaleY = 0.91;
    bounceRef.current.vel = 1.6;
    bounceRef.current.dropOffset = 0.08;
  }, [pulseKey, layers.length, crown]);

  return (
    <div
      ref={containerRef}
      className={`cake-stage-canvas ${isDragging ? 'is-dragging' : ''}`}
      aria-label="Interactive 3D layered cake stage. Drag to orbit or click any layer to select it."
    />
  );
};
