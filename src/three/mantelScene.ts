import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraPreset, Participant, StockingIdea } from '../types';
import { buildStockingAssembly, StockingVisualHandles } from './stockingModel';
import { createContactShadowTexture, createWalnutWoodTextures } from './textures';

export interface MantelSceneController {
  updateData: (
    participants: Participant[],
    ideas: StockingIdea[],
    selectedId: string
  ) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setRightPanelOpen: (open: boolean) => void;
  dispose: () => void;
}

// Reusable scratch math objects (zero GC in render loop)
const _targetCamPos = new THREE.Vector3();
const _targetControlsLook = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _colorScratch = new THREE.Color();

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createMantelScene(
  container: HTMLElement,
  initialParticipants: Participant[],
  initialIdeas: StockingIdea[],
  initialSelectedId: string,
  onSelectParticipant: (id: string) => void,
  onContextStatusChange?: (lost: boolean) => void
): MantelSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0x131a15);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x131a15, 0.048);

  // Studio environment reflections via RoomEnvironment + PMREMGenerator
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
  camera.position.set(0.65, 0.15, 5.25);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enableRotate = false;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.autoRotate = false;
  controls.minDistance = 1.15;
  controls.maxDistance = 7.5;
  controls.target.set(0.65, -0.5, 0.15);
  controls.update();

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  // Balanced 3-point warm/cool studio + hearth lighting (<= 3 shadow casters)
  const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.2);
  keyLight.position.set(3.2, 4.4, 4.6);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 3.5;
  keyLight.shadow.camera.bottom = -3.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const hemiFill = new THREE.HemisphereLight(0xaec8e8, 0x452b1b, 0.85);
  scene.add(hemiFill);

  const rimLight = new THREE.DirectionalLight(0xffbe7a, 1.0);
  rimLight.position.set(-4.0, 2.5, -2.2);
  scene.add(rimLight);

  const hearthLight = new THREE.PointLight(0xff7b39, 2.2, 8.5, 2);
  hearthLight.position.set(0, -1.75, -0.05);
  scene.add(hearthLight);

  // Warm golden focus spotlight illuminating the currently selected stocking
  const highlightLight = new THREE.PointLight(0xffd27a, 3.0, 3.2, 2);
  highlightLight.position.set(0, -0.35, 1.15);
  scene.add(highlightLight);

  // Track static stage disposables
  const stageDisposables: Array<{ dispose: () => void }> = [envTex];
  const trackStage = <T extends { dispose: () => void }>(d: T): T => {
    stageDisposables.push(d);
    return d;
  };

  const contactShadowTex = trackStage(createContactShadowTexture());
  const walnutTex = createWalnutWoodTextures(maxAnisotropy);
  trackStage(walnutTex.map);
  trackStage(walnutTex.bumpMap);

  // Build Architectural Hearth & Walnut Mantel Stage
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const walnutMat = trackStage(
    new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.56,
      metalness: 0.04,
    })
  );

  // Beveled Walnut Mantel Beam (top face sits at y = 0.0, front lip at z = +0.28)
  const beamShape = new THREE.Shape();
  beamShape.moveTo(-3.6, -0.26);
  beamShape.lineTo(3.6, -0.26);
  beamShape.lineTo(3.6, 0.0);
  beamShape.lineTo(-3.6, 0.0);
  beamShape.closePath();

  const beamGeo = trackStage(
    new THREE.ExtrudeGeometry(beamShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.022,
      bevelSegments: 3,
    })
  );
  // Shift so top surface (with bevel) is flush at y = 0 and front lip at z = 0.28
  beamGeo.translate(0, -0.022, -0.28);
  const mantelBeam = new THREE.Mesh(beamGeo, walnutMat);
  mantelBeam.castShadow = true;
  mantelBeam.receiveShadow = true;
  stageGroup.add(mantelBeam);

  // Carved Walnut Corbels under left & right mantel ends
  const corbelGeo = trackStage(new THREE.BoxGeometry(0.28, 0.55, 0.44));
  [-2.95, 2.95].forEach((cx) => {
    const corbel = new THREE.Mesh(corbelGeo, walnutMat);
    corbel.position.set(cx, -0.52, -0.04);
    corbel.castShadow = true;
    corbel.receiveShadow = true;
    stageGroup.add(corbel);
  });

  // Forest-slate Chimney Breast & Brick Hearth Backdrop (recessed behind mantel)
  const wallMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0x1d2620,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const chimneyWallGeo = trackStage(new THREE.BoxGeometry(10.5, 6.2, 0.3));
  const chimneyWall = new THREE.Mesh(chimneyWallGeo, wallMat);
  chimneyWall.position.set(0, 0.2, -0.45);
  chimneyWall.receiveShadow = true;
  stageGroup.add(chimneyWall);

  // Subtle recessed hearth opening + glowing ember bed below the stockings
  const fireboxGeo = trackStage(new THREE.BoxGeometry(4.4, 1.4, 0.35));
  const fireboxMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0x0b0c0c,
      roughness: 0.96,
    })
  );
  const firebox = new THREE.Mesh(fireboxGeo, fireboxMat);
  firebox.position.set(0, -1.65, -0.32);
  stageGroup.add(firebox);

  const emberGeo = trackStage(new THREE.BoxGeometry(2.6, 0.12, 0.22));
  const emberMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0x3b1208,
      emissive: 0xff5a1f,
      emissiveIntensity: 1.5,
      roughness: 0.7,
    })
  );
  const emberBed = new THREE.Mesh(emberGeo, emberMat);
  emberBed.position.set(0, -2.2, -0.22);
  stageGroup.add(emberBed);

  // Brass Mantel Candlesticks on outer left & right (grounded at y=0)
  const brassDecorMat = trackStage(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4a948,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.8,
    })
  );
  const candleWaxMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0xf4ebd9,
      roughness: 0.55,
    })
  );
  const flameMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xff9b26,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );

  const holderPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.10, 0.03),
    new THREE.Vector2(0.035, 0.08),
    new THREE.Vector2(0.025, 0.22),
    new THREE.Vector2(0.06, 0.26),
    new THREE.Vector2(0.045, 0.29),
    new THREE.Vector2(0, 0.29),
  ];
  const holderGeo = trackStage(new THREE.LatheGeometry(holderPoints, 24));
  const taperGeo = trackStage(new THREE.CylinderGeometry(0.024, 0.028, 0.34, 16));
  const flameGeo = trackStage(new THREE.ConeGeometry(0.018, 0.065, 12));

  [-3.15, 3.15].forEach((cx) => {
    const holder = new THREE.Mesh(holderGeo, brassDecorMat);
    holder.position.set(cx, 0, 0.04);
    holder.castShadow = true;
    stageGroup.add(holder);

    const taper = new THREE.Mesh(taperGeo, candleWaxMat);
    taper.position.set(cx, 0.29 + 0.17, 0.04);
    taper.castShadow = true;
    stageGroup.add(taper);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(cx, 0.29 + 0.34 + 0.035, 0.04);
    stageGroup.add(flame);
  });

  // Instanced Evergreen Pine Garland Clusters + Warm Fairy Bulbs along top back of mantel
  const pineCount = 96;
  const pineConeGeo = trackStage(new THREE.ConeGeometry(0.065, 0.22, 6));
  const pineMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const pineInstanced = new THREE.InstancedMesh(pineConeGeo, pineMat, pineCount);
  pineInstanced.castShadow = !isSoftwareGl;
  pineInstanced.receiveShadow = true;

  let seed = 9182;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < pineCount; i++) {
    const t = i / (pineCount - 1);
    const x = -3.0 + t * 6.0;
    const z = -0.14 + (rand() - 0.5) * 0.14;
    const y = 0.06 + rand() * 0.07;

    _dummyObj.position.set(x, y, z);
    _dummyObj.rotation.set(
      (rand() - 0.5) * 1.1,
      rand() * Math.PI * 2,
      Math.PI / 2 + (rand() - 0.5) * 0.8
    );
    const s = 0.85 + rand() * 0.3;
    _dummyObj.scale.setScalar(s);
    _dummyObj.updateMatrix();
    pineInstanced.setMatrixAt(i, _dummyObj.matrix);

    // Subtle botanical green variation
    _colorScratch.setHSL(0.39 + (rand() - 0.5) * 0.04, 0.52, 0.16 + rand() * 0.08);
    pineInstanced.setColorAt(i, _colorScratch);
  }
  pineInstanced.instanceMatrix.needsUpdate = true;
  if (pineInstanced.instanceColor) pineInstanced.instanceColor.needsUpdate = true;
  pineInstanced.computeBoundingSphere();
  stageGroup.add(pineInstanced);

  // Instanced Warm Garland Fairy Bulbs & Ornaments (28 items)
  const bulbCount = 28;
  const bulbGeo = trackStage(new THREE.SphereGeometry(0.026, 10, 10));
  const bulbMat = trackStage(
    new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb347,
      emissiveIntensity: 1.6,
      roughness: 0.25,
    })
  );
  const bulbInstanced = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    _dummyObj.position.set(-2.9 + t * 5.8, 0.09 + Math.sin(i * 1.4) * 0.03, -0.05 + (rand() - 0.5) * 0.1);
    _dummyObj.rotation.set(0, 0, 0);
    _dummyObj.scale.setScalar(0.85 + rand() * 0.3);
    _dummyObj.updateMatrix();
    bulbInstanced.setMatrixAt(i, _dummyObj.matrix);
  }
  bulbInstanced.instanceMatrix.needsUpdate = true;
  bulbInstanced.computeBoundingSphere();
  stageGroup.add(bulbInstanced);

  // Stocking Group Container
  const stockingsContainer = new THREE.Group();
  scene.add(stockingsContainer);

  let stockingHandles: Array<{
    id: string;
    x: number;
    highlight: number;
    handle: StockingVisualHandles;
  }> = [];
  let currentSelectedId = initialSelectedId;
  let currentPreset: CameraPreset = 'mantel';
  let isTransitioningCamera = false;
  let rightPanelOpen = (container.clientWidth || window.innerWidth) >= 768;
  let lastStructureSignature = '';

  const getStockingXPositions = (count: number): number[] => {
    const spacing = Math.min(1.38, 4.8 / Math.max(count - 1, 1));
    const totalW = spacing * (count - 1);
    return Array.from({ length: count }, (_, idx) => -totalW / 2 + idx * spacing);
  };

  const getStructureSignature = (
    participants: Participant[],
    ideas: StockingIdea[]
  ): string => {
    return participants
      .map((p) => {
        const pIdeas = ideas.filter((item) => item.recipientId === p.id);
        const claimed = pIdeas.filter((item) => item.claimedBy !== null).length;
        return `${p.id}:${p.name}:${p.monogram}:${p.knitStyle}:${p.primaryColor}:${p.accentColor}:${p.cuffColor}:${claimed}:${pIdeas.length}`;
      })
      .join('|');
  };

  const computePresetTargets = (preset: CameraPreset, selectedId: string) => {
    const found = stockingHandles.find((s) => s.id === selectedId) || stockingHandles[0];
    const focusX = found ? found.x : 0;
    const panelOffset = rightPanelOpen ? 0.42 : 0;

    if (preset === 'mantel' || !found) {
      const mantelShift = rightPanelOpen ? 0.65 : 0.1;
      _targetCamPos.set(mantelShift, 0.15, rightPanelOpen ? 5.3 : 4.95);
      _targetControlsLook.set(mantelShift, -0.5, 0.15);
    } else if (preset === 'focus') {
      // Nearer close-up framing the entire selected stocking in the open left-center area
      _targetCamPos.set(focusX + 0.24 + panelOffset, -0.32, rightPanelOpen ? 2.04 : 1.88);
      _targetControlsLook.set(focusX + 0.12 + panelOffset, -0.54, 0.34);
    } else {
      // Detail close-up on knit texture, sherpa cuff, medallion, and stuffer props
      _targetCamPos.set(focusX + 0.16 + panelOffset * 0.72, -0.18, rightPanelOpen ? 1.42 : 1.3);
      _targetControlsLook.set(focusX + 0.08 + panelOffset * 0.72, -0.3, 0.36);
    }
  };

  const rebuildStockings = (
    participants: Participant[],
    ideas: StockingIdea[],
    selectedId: string
  ) => {
    for (const entry of stockingHandles) {
      stockingsContainer.remove(entry.handle.root);
      entry.handle.dispose();
    }
    stockingHandles = [];

    const positions = getStockingXPositions(participants.length);
    participants.forEach((p, idx) => {
      const pIdeas = ideas.filter((item) => item.recipientId === p.id);
      const claimedCount = pIdeas.filter((item) => item.claimedBy !== null).length;
      const handle = buildStockingAssembly(
        p,
        claimedCount,
        pIdeas.length,
        maxAnisotropy,
        contactShadowTex
      );
      const x = positions[idx];
      handle.root.position.set(x, 0, 0);

      const isSelected = p.id === selectedId;
      const initialHighlight = isSelected ? 1 : 0;
      handle.setHighlight(initialHighlight);

      stockingsContainer.add(handle.root);
      stockingHandles.push({
        id: p.id,
        x,
        highlight: initialHighlight,
        handle,
      });
    });

    currentSelectedId = selectedId;
    lastStructureSignature = getStructureSignature(participants, ideas);

    const selectedEntry = stockingHandles.find((s) => s.id === selectedId);
    if (selectedEntry) {
      highlightLight.position.set(selectedEntry.x + 0.14, -0.35, 1.15);
      highlightLight.intensity = 3.0;
    } else {
      highlightLight.intensity = 0;
    }
  };

  rebuildStockings(initialParticipants, initialIdeas, initialSelectedId);

  // Cancel scripted camera transition when user drags OrbitControls
  controls.addEventListener('start', () => {
    isTransitioningCamera = false;
  });

  // Raycaster on dedicated layer 1 for crisp stocking click & hover selection
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };
  let lastHoverCheck = 0;

  const updatePointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const handlePointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const colliders = stockingHandles.map((s) => s.handle.proxyCollider);
    const hits = raycaster.intersectObjects(colliders, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData?.participantId as string | undefined;
      if (id) {
        currentSelectedId = id;
        currentPreset = 'focus';
        computePresetTargets('focus', id);
        isTransitioningCamera = true;
        onSelectParticipant(id);
      }
    }
  };

  const handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 60) return;
    lastHoverCheck = now;

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const colliders = stockingHandles.map((s) => s.handle.proxyCollider);
    const hits = raycaster.intersectObjects(colliders, false);
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);
  renderer.domElement.addEventListener('pointermove', handlePointerMove);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextStatusChange?.(true);
  };
  const handleContextRestored = () => {
    onContextStatusChange?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  // Pre-warm shaders once on GPU
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Animation loop with software WebGL pacing (`afterDraw`)
  let frameId = 0;
  let disposed = false;
  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;

    // Gentle hearth ember shimmer without rotating the stockings
    if (!prefersReducedMotion) {
      hearthLight.intensity = 2.1 + Math.sin(elapsed * 4.2) * 0.22 + Math.cos(elapsed * 7.1) * 0.12;
    }

    // Smoothly interpolate highlight glow & spotlight onto selected stocking
    let targetLightX = 0;
    let hasSelected = false;
    const glowAlpha = isSoftwareGl ? 1 : 1 - Math.exp(-8.5 * dt);
    stockingHandles.forEach((entry) => {
      const isSel = entry.id === currentSelectedId;
      if (isSel) {
        targetLightX = entry.x + 0.14;
        hasSelected = true;
      }
      const targetHighlight = isSel ? 1 : 0;
      entry.highlight = THREE.MathUtils.lerp(entry.highlight, targetHighlight, glowAlpha);
      entry.handle.setHighlight(entry.highlight);
    });
    highlightLight.intensity = THREE.MathUtils.lerp(
      highlightLight.intensity,
      hasSelected ? 3.0 : 0,
      glowAlpha
    );
    highlightLight.position.x = THREE.MathUtils.lerp(
      highlightLight.position.x,
      targetLightX,
      glowAlpha
    );

    // Damped camera preset transitions
    if (isTransitioningCamera) {
      if (isSoftwareGl) {
        camera.position.copy(_targetCamPos);
        controls.target.copy(_targetControlsLook);
        isTransitioningCamera = false;
      } else {
        const alpha = 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(_targetCamPos, alpha);
        controls.target.lerp(_targetControlsLook, alpha);
        if (
          camera.position.distanceTo(_targetCamPos) < 0.012 &&
          controls.target.distanceTo(_targetControlsLook) < 0.012
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetControlsLook);
          isTransitioningCamera = false;
        }
      }
    }

    controls.update();

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  // ResizeObserver for crisp layout adaptation
  let resizeRafId = 0;
  let lastW = width;
  let lastH = height;
  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(() => {
      if (disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0 || (w === lastW && h === lastH)) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
  });
  resizeObserver.observe(container);

  return {
    updateData: (participants, ideas, selectedId) => {
      const selectedChanged = selectedId !== currentSelectedId;
      const nextSig = getStructureSignature(participants, ideas);
      if (nextSig !== lastStructureSignature) {
        rebuildStockings(participants, ideas, selectedId);
      } else {
        currentSelectedId = selectedId;
      }
      if (selectedChanged) {
        // Focus nearer to the newly selected stocking
        if (currentPreset === 'mantel') {
          currentPreset = 'focus';
        }
        computePresetTargets(currentPreset, selectedId);
        isTransitioningCamera = true;
      }
    },
    setCameraPreset: (preset) => {
      currentPreset = preset;
      computePresetTargets(preset, currentSelectedId);
      isTransitioningCamera = true;
    },
    setRightPanelOpen: (open) => {
      rightPanelOpen = open;
      computePresetTargets(currentPreset, currentSelectedId);
      isTransitioningCamera = true;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const entry of stockingHandles) {
        entry.handle.dispose();
      }
      for (const d of stageDisposables) {
        d.dispose();
      }
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
