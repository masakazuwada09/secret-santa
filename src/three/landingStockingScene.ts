import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { KnitStyle, Participant } from '../types';
import { buildStockingAssembly, StockingVisualHandles } from './stockingModel';
import { detectSoftwareWebGL } from './mantelScene';
import { createContactShadowTexture, createWalnutWoodTextures } from './textures';

export type StockingCameraFocus = 'full' | 'tag';

export interface LandingStockingSceneController {
  updateStyle: (
    knitStyle: KnitStyle,
    primaryColor: string,
    accentColor: string,
    monogram?: string,
    label?: string,
    swirlOnUpdate?: boolean
  ) => void;
  setCameraFocus: (focus: StockingCameraFocus) => void;
  triggerSnowSwirl: () => void;
  dispose: () => void;
}

const _dummyObj = new THREE.Object3D();
const _colorScratch = new THREE.Color();

function createSnowflakeSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(half, half);
  ctx.strokeStyle = 'rgba(255, 252, 245, 0.96)';
  ctx.fillStyle = 'rgba(255, 252, 245, 0.96)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.2;

  const armLen = 50;
  for (let a = 0; a < 6; a++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * a);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -armLen);
    ctx.stroke();

    // Outer branches
    const b1Y = -armLen * 0.68;
    ctx.beginPath();
    ctx.moveTo(0, b1Y);
    ctx.lineTo(-12, b1Y - 11);
    ctx.moveTo(0, b1Y);
    ctx.lineTo(12, b1Y - 11);
    ctx.stroke();

    // Inner branches
    const b2Y = -armLen * 0.36;
    ctx.beginPath();
    ctx.moveTo(0, b2Y);
    ctx.lineTo(-9, b2Y - 8);
    ctx.moveTo(0, b2Y);
    ctx.lineTo(9, b2Y - 8);
    ctx.stroke();

    ctx.restore();
  }

  // Hexagonal star core
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = Math.cos(angle) * 6;
    const py = Math.sin(angle) * 6;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLandingStockingScene(
  container: HTMLElement,
  initialConfig: {
    knitStyle: KnitStyle;
    primaryColor: string;
    accentColor: string;
    monogram: string;
    label: string;
  },
  onStockingClick?: () => void,
  onContextStatusChange?: (lost: boolean) => void,
  initialFocus: StockingCameraFocus = 'full'
): LandingStockingSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const width = container.clientWidth || 520;
  const height = container.clientHeight || 460;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16221b);
  scene.fog = new THREE.FogExp2(0x16221b, 0.065);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const FULL_CAM_POS = new THREE.Vector3(0.16, -0.42, 3.12);
  const FULL_CAM_LOOKAT = new THREE.Vector3(0.16, -0.46, 0.12);
  const TAG_CAM_POS = new THREE.Vector3(-0.07, -0.49, 1.32);
  const TAG_CAM_LOOKAT = new THREE.Vector3(0.062, -0.50, 0.56);

  const targetCamPos = (initialFocus === 'tag' ? TAG_CAM_POS : FULL_CAM_POS).clone();
  const targetCamLookAt = (initialFocus === 'tag' ? TAG_CAM_LOOKAT : FULL_CAM_LOOKAT).clone();
  const currentCamLookAt = targetCamLookAt.clone();

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.copy(targetCamPos);
  camera.lookAt(currentCamLookAt);

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [envTex];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // Warm/Cool 3-Point Studio + Hearth Lighting
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.25);
  keyLight.position.set(2.4, 3.2, 3.6);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.camera.left = -2.2;
  keyLight.shadow.camera.right = 2.2;
  keyLight.shadow.camera.top = 2.2;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const hemiFill = new THREE.HemisphereLight(0xaec8e8, 0x3b2416, 0.9);
  scene.add(hemiFill);

  const rimLight = new THREE.DirectionalLight(0xffbd75, 1.05);
  rimLight.position.set(-2.5, 1.8, -1.8);
  scene.add(rimLight);

  const hearthLight = new THREE.PointLight(0xff8442, 2.1, 6.5, 2);
  hearthLight.position.set(0, -1.55, 0.15);
  scene.add(hearthLight);

  const studioFill = new THREE.PointLight(0xfff1dc, 1.15, 7.0, 2);
  studioFill.position.set(0.2, -0.35, 1.8);
  scene.add(studioFill);

  // Walnut Mantel Shelf Segment + Evergreen Pine Garland + Bulbs
  const contactShadowTex = track(createContactShadowTexture());
  const walnutTex = createWalnutWoodTextures(maxAnisotropy);
  track(walnutTex.map);
  track(walnutTex.bumpMap);

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.54,
      metalness: 0.05,
    })
  );

  const beamShape = new THREE.Shape();
  beamShape.moveTo(-1.35, -0.22);
  beamShape.lineTo(1.35, -0.22);
  beamShape.lineTo(1.35, 0.0);
  beamShape.lineTo(-1.35, 0.0);
  beamShape.closePath();

  const beamGeo = track(
    new THREE.ExtrudeGeometry(beamShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.022,
      bevelSegments: 3,
    })
  );
  beamGeo.translate(0, -0.022, -0.28);
  const mantelBeam = new THREE.Mesh(beamGeo, walnutMat);
  mantelBeam.castShadow = true;
  mantelBeam.receiveShadow = true;
  scene.add(mantelBeam);

  // Recessed forest-slate hearth wall behind shelf
  const wallGeo = track(new THREE.BoxGeometry(6.5, 4.6, 0.25));
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c2720,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(0, -0.3, -0.45);
  wall.receiveShadow = true;
  scene.add(wall);

  // Instanced Pine Garland along top back of mantel shelf
  const pineCount = 34;
  const pineGeo = track(new THREE.ConeGeometry(0.058, 0.19, 6));
  const pineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const pineInstanced = new THREE.InstancedMesh(pineGeo, pineMat, pineCount);
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < pineCount; i++) {
    const t = i / (pineCount - 1);
    _dummyObj.position.set(-1.15 + t * 2.3, 0.055 + rand() * 0.06, -0.14 + (rand() - 0.5) * 0.12);
    _dummyObj.rotation.set(
      (rand() - 0.5) * 1.1,
      rand() * Math.PI * 2,
      Math.PI / 2 + (rand() - 0.5) * 0.8
    );
    _dummyObj.scale.setScalar(0.85 + rand() * 0.3);
    _dummyObj.updateMatrix();
    pineInstanced.setMatrixAt(i, _dummyObj.matrix);
    _colorScratch.setHSL(0.39 + (rand() - 0.5) * 0.04, 0.52, 0.17 + rand() * 0.08);
    pineInstanced.setColorAt(i, _colorScratch);
  }
  pineInstanced.instanceMatrix.needsUpdate = true;
  if (pineInstanced.instanceColor) pineInstanced.instanceColor.needsUpdate = true;
  pineInstanced.computeBoundingSphere();
  scene.add(pineInstanced);

  // Warm fairy bulbs along garland
  const bulbCount = 12;
  const bulbGeo = track(new THREE.SphereGeometry(0.024, 10, 10));
  const bulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb347,
      emissiveIntensity: 1.7,
      roughness: 0.25,
    })
  );
  const bulbInstanced = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    _dummyObj.position.set(-1.08 + t * 2.16, 0.085 + Math.sin(i * 1.3) * 0.025, -0.05);
    _dummyObj.rotation.set(0, 0, 0);
    _dummyObj.scale.setScalar(0.9 + rand() * 0.22);
    _dummyObj.updateMatrix();
    bulbInstanced.setMatrixAt(i, _dummyObj.matrix);
  }
  bulbInstanced.instanceMatrix.needsUpdate = true;
  bulbInstanced.computeBoundingSphere();
  scene.add(bulbInstanced);

  // Build Hero Procedural Knit Stocking (non-rotating, full view, un-highlighted)
  const stockingAnchor = new THREE.Group();
  scene.add(stockingAnchor);
  let currentHandle: StockingVisualHandles | null = null;

  const mountStocking = (cfg: {
    knitStyle: KnitStyle;
    primaryColor: string;
    accentColor: string;
    monogram: string;
    label: string;
  }) => {
    if (currentHandle) {
      stockingAnchor.remove(currentHandle.root);
      currentHandle.dispose();
    }
    const participant: Participant = {
      id: 'hero-stocking',
      name: cfg.label,
      isYou: false,
      budgetCap: 15,
      ageOrVibe: 'Hero Showcase',
      hobbies: [],
      monogram: cfg.monogram,
      knitStyle: cfg.knitStyle,
      primaryColor: cfg.primaryColor,
      accentColor: cfg.accentColor,
      cuffColor: '#faf5eb',
      vibePrompts: [],
    };
    currentHandle = buildStockingAssembly(
      participant,
      2,
      3,
      maxAnisotropy,
      contactShadowTex
    );
    currentHandle.setHighlight(0);
    stockingAnchor.add(currentHandle.root);
  };

  mountStocking(initialConfig);

  // 3D Interactive Snow Particles inside the Stocking Showcase
  const snowCount = prefersReducedMotion ? 45 : 140;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowVelocities = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 3.0;
    snowPositions[i * 3 + 1] = -1.6 + Math.random() * 2.8;
    snowPositions[i * 3 + 2] = -0.1 + Math.random() * 1.45;
    snowVelocities[i * 3] = (Math.random() - 0.5) * 0.12;
    snowVelocities[i * 3 + 1] = -(0.22 + Math.random() * 0.28);
    snowVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
  }

  const snowGeo = track(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowTex = track(createSnowflakeSpriteTexture());
  const snowMat = track(
    new THREE.PointsMaterial({
      map: snowTex,
      size: 0.095,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xfaf5eb,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  scene.add(snowPoints);

  // Pointer interaction: cursor wind on 3D snow + gentle key light parallax + click burst/glow
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let pointerInside = false;
  let swirlEnergy = 0;

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointerVec = new THREE.Vector2();

  const handlePointerMove = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointerInside = true;

    pointerVec.set(pointerNdcX, pointerNdcY);
    raycaster.setFromCamera(pointerVec, camera);
    const hits = currentHandle
      ? raycaster.intersectObjects([currentHandle.proxyCollider], false)
      : [];
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'crosshair';
  };

  const handlePointerLeave = () => {
    pointerInside = false;
    renderer.domElement.style.cursor = 'default';
  };

  const triggerSnowSwirl = () => {
    swirlEnergy = 1.0;
    for (let i = 0; i < snowCount; i++) {
      const ix = i * 3;
      const x = snowPositions[ix];
      const y = snowPositions[ix + 1] + 0.45;
      const angle = Math.atan2(y, x) + Math.PI * 0.45;
      snowVelocities[ix] += Math.cos(angle) * (0.45 + Math.random() * 0.4);
      snowVelocities[ix + 1] += 0.35 + Math.random() * 0.45;
    }
  };

  const handlePointerDown = () => {
    triggerSnowSwirl();
    onStockingClick?.();
  };

  renderer.domElement.addEventListener('pointermove', handlePointerMove);
  renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextStatusChange?.(true);
  };
  const handleContextRestored = () => {
    onContextStatusChange?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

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
    const dt = Math.min(clock.getDelta(), 0.08);
    const elapsed = clock.elapsedTime;

    if (!prefersReducedMotion) {
      hearthLight.intensity = 2.0 + Math.sin(elapsed * 4.0) * 0.22;
    }

    // Subtle key light parallax following pointer without rotating the stocking
    const targetKeyX = pointerInside ? 2.4 + pointerNdcX * 0.9 : 2.4;
    const targetKeyY = pointerInside ? 3.2 + pointerNdcY * 0.55 : 3.2;
    const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-6.0 * dt);
    keyLight.position.x = THREE.MathUtils.lerp(keyLight.position.x, targetKeyX, alpha);
    keyLight.position.y = THREE.MathUtils.lerp(keyLight.position.y, targetKeyY, alpha);

    // Smooth camera zoom between tag close-up ('tag') and full stocking view ('full')
    const camAlpha = isSoftwareGl || prefersReducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
    camera.position.lerp(targetCamPos, camAlpha);
    currentCamLookAt.lerp(targetCamLookAt, camAlpha);
    camera.lookAt(currentCamLookAt);

    // Keep landing stocking naturally lit and un-highlighted
    currentHandle?.setHighlight(0);

    // Update 3D snow particles (wind responds to pointer X, swirl decays smoothly)
    swirlEnergy = Math.max(0, swirlEnergy - dt * 1.15);
    const windX = pointerInside ? pointerNdcX * 0.65 : Math.sin(elapsed * 0.4) * 0.08;
    const speedFactor = prefersReducedMotion ? 0.3 : 1;

    const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < snowCount; i++) {
      const ix = i * 3;
      const baseFall = -(0.22 + (i % 5) * 0.055) * speedFactor;

      if (pointerInside && !prefersReducedMotion) {
        const px = pointerNdcX * 1.15;
        const py = pointerNdcY * 0.9 - 0.4;
        const dx = snowPositions[ix] - px;
        const dy = snowPositions[ix + 1] - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.45 && d2 > 0.001) {
          const push = (0.45 - d2) * 1.5;
          snowVelocities[ix] += dx * push * dt;
          snowVelocities[ix + 1] += dy * push * dt;
        }
      }

      snowVelocities[ix] += (windX - snowVelocities[ix]) * Math.min(1, 2.0 * dt);
      snowVelocities[ix + 1] += (baseFall - snowVelocities[ix + 1]) * Math.min(1, 1.8 * dt);

      snowPositions[ix] +=
        (snowVelocities[ix] + Math.sin(elapsed * 1.4 + i) * 0.09 * speedFactor) * dt;
      snowPositions[ix + 1] += snowVelocities[ix + 1] * dt;
      snowPositions[ix + 2] += snowVelocities[ix + 2] * dt;

      if (snowPositions[ix + 1] < -1.55) {
        snowPositions[ix + 1] = 1.25;
        snowPositions[ix] = (Math.random() - 0.5) * 3.0;
      }
      if (snowPositions[ix] < -1.6) snowPositions[ix] = 1.6;
      if (snowPositions[ix] > 1.6) snowPositions[ix] = -1.6;
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  let resizeRafId = 0;
  let lastW = width;
  let lastH = height;
  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(() => {
      if (disposed) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 460;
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
    updateStyle: (
      knitStyle,
      primaryColor,
      accentColor,
      monogram = 'S',
      label = 'Santa',
      swirlOnUpdate = true
    ) => {
      mountStocking({
        knitStyle,
        primaryColor,
        accentColor,
        monogram,
        label,
      });
      if (swirlOnUpdate) {
        triggerSnowSwirl();
      }
    },
    setCameraFocus: (focus: StockingCameraFocus) => {
      if (focus === 'tag') {
        targetCamPos.copy(TAG_CAM_POS);
        targetCamLookAt.copy(TAG_CAM_LOOKAT);
      } else {
        targetCamPos.copy(FULL_CAM_POS);
        targetCamLookAt.copy(FULL_CAM_LOOKAT);
      }
    },
    triggerSnowSwirl,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      currentHandle?.dispose();
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
