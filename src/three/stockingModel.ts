import * as THREE from 'three';
import { Participant } from '../types';
import {
  createCandyCaneTexture,
  createGlowAuraTexture,
  createKnitTextures,
  createNameTagTexture,
  createSherpaTextures,
} from './textures';

export interface StockingVisualHandles {
  root: THREE.Group;
  swingGroup: THREE.Group;
  proxyCollider: THREE.Mesh;
  selectionRing: THREE.Mesh;
  stufferGroup: THREE.Group;
  setHighlight: (amount: number) => void;
  dispose: () => void;
}

/**
 * Builds a 9-part procedural 3D Holiday Stocking + Brass Mantel Hook assembly:
 * 1. Brass Hook Base & S-Hook (weighted base flush at y=0 on mantel top)
 * 2. Plush Folded Sherpa Cuff (LatheGeometry)
 * 3. Braided Hanging Loop (TubeGeometry)
 * 4. Upper Knit Leg Shaft (LatheGeometry, ovalized, bump-mapped knit)
 * 5. Contrasting Heel Dome (Sculpted SphereGeometry)
 * 6. Foot & Ankle Curve (TubeGeometry along CatmullRomCurve3)
 * 7. Contrasting Toe Box Cap (Sculpted SphereGeometry)
 * 8. Embroidered Brass-Rimmed Name Medallion (Beveled ExtrudeGeometry + CanvasTexture)
 * 9. Yarn Pom-Poms + Dynamic Stuffer Peek-Out Props (Wrapped Gift Box, Candy Cane, Bell)
 */
export function buildStockingAssembly(
  participant: Participant,
  claimedCount: number,
  totalIdeas: number,
  maxAnisotropy: number,
  contactShadowTexture: THREE.CanvasTexture
): StockingVisualHandles {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = `stocking-${participant.id}`;

  const glowEmissiveColor = new THREE.Color(0xe6ab45);

  // Materials with realistic roughness/metalness contrast across adjacent parts
  const knitTex = createKnitTextures(
    participant.primaryColor,
    participant.accentColor,
    participant.knitStyle,
    maxAnisotropy
  );
  track(knitTex.map);
  track(knitTex.bumpMap);

  const accentTex = createKnitTextures(
    participant.accentColor,
    participant.primaryColor,
    'ribbed',
    maxAnisotropy
  );
  track(accentTex.map);
  track(accentTex.bumpMap);

  const sherpaTex = createSherpaTextures(participant.cuffColor, maxAnisotropy);
  track(sherpaTex.map);
  track(sherpaTex.bumpMap);

  const primaryKnitMat = track(
    new THREE.MeshPhysicalMaterial({
      map: knitTex.map,
      bumpMap: knitTex.bumpMap,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.02,
      sheen: 0.72,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(participant.primaryColor).lerp(new THREE.Color('#ffffff'), 0.4),
      emissive: glowEmissiveColor,
      emissiveIntensity: 0,
    })
  );

  const accentKnitMat = track(
    new THREE.MeshPhysicalMaterial({
      map: accentTex.map,
      bumpMap: accentTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.85,
      metalness: 0.02,
      sheen: 0.68,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(participant.accentColor),
      emissive: glowEmissiveColor,
      emissiveIntensity: 0,
    })
  );

  const sherpaMat = track(
    new THREE.MeshPhysicalMaterial({
      map: sherpaTex.map,
      bumpMap: sherpaTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.92,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color('#fffdf8'),
      emissive: glowEmissiveColor,
      emissiveIntensity: 0,
    })
  );

  const brassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4a948,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.85,
      anisotropyRotation: 0.4,
      emissive: glowEmissiveColor,
      emissiveIntensity: 0,
    })
  );

  // 1. Brass Mantel Hook Base (pivoted bottom-center at y = 0 on mantel surface)
  const hookBaseGroup = new THREE.Group();
  const baseDiscGeo = track(new THREE.CylinderGeometry(0.14, 0.16, 0.036, 28));
  const baseDisc = new THREE.Mesh(baseDiscGeo, brassMat);
  baseDisc.position.set(0, 0.018, -0.02);
  baseDisc.castShadow = true;
  baseDisc.receiveShadow = true;
  hookBaseGroup.add(baseDisc);

  const collarGeo = track(new THREE.TorusGeometry(0.085, 0.018, 12, 24));
  const collar = new THREE.Mesh(collarGeo, brassMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.04, -0.02);
  hookBaseGroup.add(collar);

  // Soft radial contact shadow under brass base on mantel top (offset +0.004 to avoid z-fighting)
  const shadowPlaneGeo = track(new THREE.PlaneGeometry(0.46, 0.46));
  const shadowPlaneMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    })
  );
  const baseShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  baseShadow.rotation.x = -Math.PI / 2;
  baseShadow.position.set(0, 0.004, -0.02);
  hookBaseGroup.add(baseShadow);

  // Curved brass S-hook reaching forward over the mantel lip (mantel front edge is at z = +0.28)
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.035, -0.02),
    new THREE.Vector3(0, 0.07, 0.12),
    new THREE.Vector3(0, 0.045, 0.30),
    new THREE.Vector3(0, -0.07, 0.34),
    new THREE.Vector3(0, -0.17, 0.31),
    new THREE.Vector3(0, -0.20, 0.36),
    new THREE.Vector3(0, -0.15, 0.40),
  ]);
  const hookGeo = track(new THREE.TubeGeometry(hookCurve, 32, 0.016, 12, false));
  const hookMesh = new THREE.Mesh(hookGeo, brassMat);
  hookMesh.castShadow = true;
  hookBaseGroup.add(hookMesh);

  root.add(hookBaseGroup);

  // Selection ring indicator resting softly on the mantel around the brass base
  const ringGeo = track(new THREE.RingGeometry(0.18, 0.24, 36));
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const selectionRing = new THREE.Mesh(ringGeo, ringMat);
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.set(0, 0.008, -0.02);
  root.add(selectionRing);

  // Swing group pivoted at the hook cradle (0, -0.18, 0.33)
  const swingGroup = new THREE.Group();
  swingGroup.position.set(0, -0.18, 0.33);
  root.add(swingGroup);

  // Soft additive warm golden halo behind the stocking for selection highlight glow
  const auraTex = track(createGlowAuraTexture());
  const auraGeo = track(new THREE.PlaneGeometry(1.55, 1.85));
  const auraMat = track(
    new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const auraPlane = new THREE.Mesh(auraGeo, auraMat);
  auraPlane.position.set(0.14, -0.52, -0.18);
  swingGroup.add(auraPlane);

  // Slight charming rotation toward viewer so the boot toe silhouette reads clearly
  const stockingBody = new THREE.Group();
  stockingBody.position.set(0.08, -0.06, 0.02);
  stockingBody.rotation.y = -0.18;
  swingGroup.add(stockingBody);

  // 2. Braided Hanging Loop (stitches from top-left cuff corner up to hook cradle)
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -0.04, 0),
    new THREE.Vector3(-0.15, 0.05, 0),
    new THREE.Vector3(-0.08, 0.08, -0.01),
    new THREE.Vector3(-0.02, 0.03, -0.01),
    new THREE.Vector3(-0.09, -0.05, 0),
  ]);
  const loopGeo = track(new THREE.TubeGeometry(loopCurve, 24, 0.022, 10, false));
  const loopMesh = new THREE.Mesh(loopGeo, accentKnitMat);
  loopMesh.castShadow = true;
  stockingBody.add(loopMesh);

  // 3. Plush Folded Sherpa Cuff (LatheGeometry with rounded overhanging roll)
  const cuffPoints = [
    new THREE.Vector2(0.17, -0.24),
    new THREE.Vector2(0.245, -0.23),
    new THREE.Vector2(0.262, -0.14),
    new THREE.Vector2(0.255, -0.04),
    new THREE.Vector2(0.235, 0.02),
    new THREE.Vector2(0.18, 0.025),
    new THREE.Vector2(0.16, -0.03),
  ];
  const cuffGeo = track(new THREE.LatheGeometry(cuffPoints, 32));
  cuffGeo.scale(1.0, 1.0, 0.72); // plush oval cross-section
  cuffGeo.computeVertexNormals();
  const cuffMesh = new THREE.Mesh(cuffGeo, sherpaMat);
  cuffMesh.castShadow = true;
  cuffMesh.receiveShadow = true;
  stockingBody.add(cuffMesh);

  // Dark inner cuff recess so peeking inside looks deep and cozy
  const innerRecessGeo = track(new THREE.CylinderGeometry(0.165, 0.15, 0.12, 24));
  innerRecessGeo.scale(1.0, 1.0, 0.7);
  const innerRecessMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e1312,
      roughness: 0.98,
    })
  );
  const innerRecess = new THREE.Mesh(innerRecessGeo, innerRecessMat);
  innerRecess.position.set(0, -0.04, 0);
  stockingBody.add(innerRecess);

  // 4. Upper Knit Leg Shaft (LatheGeometry)
  const legPoints = [
    new THREE.Vector2(0.195, -0.68),
    new THREE.Vector2(0.205, -0.52),
    new THREE.Vector2(0.215, -0.34),
    new THREE.Vector2(0.218, -0.20),
    new THREE.Vector2(0.185, -0.18),
  ];
  const legGeo = track(new THREE.LatheGeometry(legPoints, 32));
  legGeo.scale(1.0, 1.0, 0.74);
  legGeo.computeVertexNormals();
  const legMesh = new THREE.Mesh(legGeo, primaryKnitMat);
  legMesh.castShadow = true;
  legMesh.receiveShadow = true;
  stockingBody.add(legMesh);

  // 5. Foot & Ankle Curve (TubeGeometry along smooth boot bend pointing +X)
  const footCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.62, 0),
    new THREE.Vector3(0.01, -0.76, 0),
    new THREE.Vector3(0.08, -0.88, 0),
    new THREE.Vector3(0.24, -0.94, 0),
    new THREE.Vector3(0.39, -0.94, 0),
  ]);
  const footGeo = track(new THREE.TubeGeometry(footCurve, 28, 0.195, 24, false));
  footGeo.scale(1.0, 1.0, 0.74);
  footGeo.computeVertexNormals();
  const footMesh = new THREE.Mesh(footGeo, primaryKnitMat);
  footMesh.castShadow = true;
  footMesh.receiveShadow = true;
  stockingBody.add(footMesh);

  // 6. Contrasting Heel Dome
  const heelGeo = track(new THREE.SphereGeometry(0.195, 24, 20));
  heelGeo.scale(1.05, 1.02, 0.75);
  const heelMesh = new THREE.Mesh(heelGeo, accentKnitMat);
  heelMesh.position.set(-0.025, -0.86, 0);
  heelMesh.castShadow = true;
  heelMesh.receiveShadow = true;
  stockingBody.add(heelMesh);

  // 7. Contrasting Toe Cap
  const toeGeo = track(new THREE.SphereGeometry(0.202, 24, 20));
  toeGeo.scale(1.22, 0.98, 0.75);
  const toeMesh = new THREE.Mesh(toeGeo, accentKnitMat);
  toeMesh.position.set(0.41, -0.935, 0);
  toeMesh.castShadow = true;
  toeMesh.receiveShadow = true;
  stockingBody.add(toeMesh);

  // 8. Embroidered Brass-Rimmed Gift Tag Medallion
  const tagGroup = new THREE.Group();
  tagGroup.position.set(0.02, -0.25, 0.21);
  tagGroup.rotation.z = -0.08;

  const tagRingGeo = track(new THREE.TorusGeometry(0.024, 0.005, 8, 16));
  const tagRing = new THREE.Mesh(tagRingGeo, brassMat);
  tagRing.position.set(0, 0.075, 0);
  tagGroup.add(tagRing);

  const tagShape = new THREE.Shape();
  const tw = 0.085;
  const th = 0.11;
  tagShape.moveTo(-tw, -th);
  tagShape.lineTo(tw, -th);
  tagShape.lineTo(tw, th * 0.65);
  tagShape.lineTo(tw * 0.5, th);
  tagShape.lineTo(-tw * 0.5, th);
  tagShape.lineTo(-tw, th * 0.65);
  tagShape.closePath();

  const tagGeo = track(
    new THREE.ExtrudeGeometry(tagShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    })
  );
  tagGeo.center();

  const tagTex = createNameTagTexture(
    participant.monogram,
    participant.name,
    participant.primaryColor,
    maxAnisotropy
  );
  track(tagTex);

  const tagFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: tagTex,
      roughness: 0.42,
      metalness: 0.12,
      emissive: glowEmissiveColor,
      emissiveIntensity: 0,
    })
  );
  const tagMesh = new THREE.Mesh(tagGeo, [tagFaceMat, brassMat]);
  tagMesh.position.set(0, -0.02, 0);
  tagMesh.castShadow = true;
  tagGroup.add(tagMesh);

  // Fix UVs on front face of extruded tag so name & monogram map cleanly
  const uvAttr = tagGeo.attributes.uv;
  const posAttr = tagGeo.attributes.position;
  tagGeo.computeBoundingBox();
  const bb = tagGeo.boundingBox!;
  const rangeX = bb.max.x - bb.min.x || 1;
  const rangeY = bb.max.y - bb.min.y || 1;
  for (let i = 0; i < uvAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvAttr.setXY(i, (px - bb.min.x) / rangeX, (py - bb.min.y) / rangeY);
  }
  uvAttr.needsUpdate = true;

  stockingBody.add(tagGroup);

  // 9. Twin Yarn Pom-Poms on a Cord
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, -0.18, 0.11),
    new THREE.Vector3(-0.22, -0.32, 0.13),
    new THREE.Vector3(-0.24, -0.44, 0.12),
  ]);
  const cordGeo = track(new THREE.TubeGeometry(cordCurve, 12, 0.009, 6, false));
  const cordMesh = new THREE.Mesh(cordGeo, accentKnitMat);
  stockingBody.add(cordMesh);

  const pomGeo = track(new THREE.IcosahedronGeometry(0.056, 2));
  const pom1 = new THREE.Mesh(pomGeo, sherpaMat);
  pom1.position.set(-0.23, -0.44, 0.12);
  pom1.castShadow = true;
  stockingBody.add(pom1);

  const pom2 = new THREE.Mesh(pomGeo, accentKnitMat);
  pom2.position.set(-0.19, -0.36, 0.14);
  pom2.scale.setScalar(0.82);
  pom2.castShadow = true;
  stockingBody.add(pom2);

  // Dynamic Stuffer Peek-Out Props inside the cuff!
  const stufferGroup = new THREE.Group();
  stufferGroup.position.set(0, 0.0, 0);
  stockingBody.add(stufferGroup);

  if (totalIdeas > 0) {
    // Mini wrapped parcel peeking out of the right side of the cuff
    const boxGeo = track(new THREE.BoxGeometry(0.14, 0.16, 0.11));
    const wrapMat = track(
      new THREE.MeshPhysicalMaterial({
        color: participant.primaryColor === '#1b4332' ? 0xb43238 : 0x22543d,
        roughness: 0.35,
        metalness: 0.12,
        clearcoat: 0.4,
      })
    );
    const parcel = new THREE.Mesh(boxGeo, wrapMat);
    parcel.position.set(0.06, 0.05, 0.01);
    parcel.rotation.z = -0.16;
    parcel.rotation.y = 0.25;
    parcel.castShadow = true;
    stufferGroup.add(parcel);

    const ribbonGeo = track(new THREE.BoxGeometry(0.146, 0.025, 0.116));
    const ribbon = new THREE.Mesh(ribbonGeo, brassMat);
    ribbon.position.copy(parcel.position);
    ribbon.rotation.copy(parcel.rotation);
    stufferGroup.add(ribbon);
  }

  if (claimedCount > 0 || totalIdeas >= 2) {
    // Peppermint Candy Cane peeking from the left side of the cuff
    const caneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.07, -0.05, -0.02),
      new THREE.Vector3(-0.09, 0.14, 0.01),
      new THREE.Vector3(-0.07, 0.23, 0.02),
      new THREE.Vector3(-0.01, 0.25, 0.03),
      new THREE.Vector3(0.03, 0.20, 0.04),
    ]);
    const caneGeo = track(new THREE.TubeGeometry(caneCurve, 28, 0.022, 12, false));
    const caneTex = createCandyCaneTexture(maxAnisotropy);
    track(caneTex);
    const caneMat = track(
      new THREE.MeshPhysicalMaterial({
        map: caneTex,
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      })
    );
    const caneMesh = new THREE.Mesh(caneGeo, caneMat);
    caneMesh.castShadow = true;
    stufferGroup.add(caneMesh);
  }

  if (claimedCount >= 2) {
    // Extra golden bell / ornament tag peeking out when multiple items are claimed
    const bellGeo = track(new THREE.SphereGeometry(0.048, 18, 14));
    const bell = new THREE.Mesh(bellGeo, brassMat);
    bell.position.set(0.01, 0.06, 0.085);
    bell.castShadow = true;
    stufferGroup.add(bell);
  }

  // Simplified invisible collision proxy on Layer 1 for instant raycasting
  const proxyGeo = track(new THREE.BoxGeometry(0.75, 1.25, 0.55));
  const proxyMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const proxyCollider = new THREE.Mesh(proxyGeo, proxyMat);
  proxyCollider.position.set(0.14, -0.52, 0.02);
  proxyCollider.layers.set(1);
  proxyCollider.userData = { participantId: participant.id };
  swingGroup.add(proxyCollider);

  const setHighlight = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    ringMat.opacity = t * 0.95;
    auraMat.opacity = t * 0.72;
    primaryKnitMat.emissiveIntensity = t * 0.18;
    accentKnitMat.emissiveIntensity = t * 0.18;
    sherpaMat.emissiveIntensity = t * 0.12;
    brassMat.emissiveIntensity = t * 0.34;
    tagFaceMat.emissiveIntensity = t * 0.12;
    const scale = 1 + t * 0.045;
    swingGroup.scale.setScalar(scale);
  };

  return {
    root,
    swingGroup,
    proxyCollider,
    selectionRing,
    stufferGroup,
    setHighlight,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
