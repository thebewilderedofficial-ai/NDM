import * as THREE from "three";

export type ServiceIconId =
  | "wikipedia"
  | "instagram-unban"
  | "username-claim"
  | "meta-verify"
  | "news-pr"
  | "web-development";

export interface BuiltIconModel {
  root: THREE.Group;
  /** Optional secondary animated accents (orbiting rings / nodes) */
  accentGroup?: THREE.Object3D;
  /** Default sculptural resting Euler angles for crisp 3/4 studio read */
  restRotation: [number, number, number];
  dispose: () => void;
}

function createCheckmarkShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.42 * scale, -0.02 * scale);
  s.lineTo(-0.28 * scale, 0.12 * scale);
  s.lineTo(-0.1 * scale, -0.08 * scale);
  s.lineTo(0.32 * scale, 0.36 * scale);
  s.lineTo(0.46 * scale, 0.22 * scale);
  s.lineTo(-0.1 * scale, -0.36 * scale);
  s.closePath();
  return s;
}

function createShieldShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.88);
  s.quadraticCurveTo(0.42, 0.84, 0.72, 0.64);
  s.lineTo(0.72, 0.08);
  s.bezierCurveTo(0.72, -0.44, 0.34, -0.76, 0, -0.94);
  s.bezierCurveTo(-0.34, -0.76, -0.72, -0.44, -0.72, 0.08);
  s.lineTo(-0.72, 0.64);
  s.quadraticCurveTo(-0.42, 0.84, 0, 0.88);
  return s;
}

function createScallopedSealShape(lobes = 8, outerR = 0.9, innerR = 0.72): THREE.Shape {
  const shape = new THREE.Shape();
  const totalSteps = lobes * 16;
  for (let i = 0; i <= totalSteps; i++) {
    const t = (i / totalSteps) * Math.PI * 2;
    const wave = 0.5 + 0.5 * Math.cos(t * lobes);
    const r = innerR + (outerR - innerR) * Math.pow(wave, 0.75);
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createBracketShape(direction: -1 | 1): THREE.Shape {
  const s = new THREE.Shape();
  const d = direction;
  s.moveTo(d * 0.14, 0.58);
  s.lineTo(d * 0.32, 0.44);
  s.lineTo(d * -0.1, 0);
  s.lineTo(d * 0.32, -0.44);
  s.lineTo(d * 0.14, -0.58);
  s.lineTo(d * -0.42, 0);
  s.closePath();
  return s;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function collectDisposer(root: THREE.Group): () => void {
  return () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry) geometries.add(obj.geometry);
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => materials.add(m));
        } else if (obj.material) {
          materials.add(obj.material);
        }
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };
}

function buildWikipediaModel(): BuiltIconModel {
  const root = new THREE.Group();

  // Primary silhouette: deep cobalt sapphire globe core
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), coreMat);
  root.add(core);

  // Secondary read: brushed silver meridian & equatorial armillary rings
  const silverMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 0.4,
  });
  const ringGeo = new THREE.TorusGeometry(0.76, 0.048, 14, 48);

  const eqRing = new THREE.Mesh(ringGeo, silverMat);
  eqRing.rotation.x = Math.PI / 2;
  root.add(eqRing);

  const meridianA = new THREE.Mesh(ringGeo, silverMat);
  meridianA.rotation.y = Math.PI / 6;
  root.add(meridianA);

  const meridianB = new THREE.Mesh(ringGeo, silverMat);
  meridianB.rotation.y = -Math.PI / 3;
  meridianB.rotation.x = 0.25;
  root.add(meridianB);

  // Accent detail: orbital gold-champagne knowledge ring + nodes
  const accentGroup = new THREE.Group();
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    metalness: 0.88,
    roughness: 0.14,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.18,
  });

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.028, 12, 56),
    goldMat
  );
  orbitRing.rotation.x = Math.PI * 0.36;
  orbitRing.rotation.y = 0.25;
  accentGroup.add(orbitRing);

  const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.95,
    roughness: 0.1,
  });
  const node1 = new THREE.Mesh(nodeGeo, nodeMat);
  node1.position.set(0.95, 0, 0);
  orbitRing.add(node1);

  const node2 = new THREE.Mesh(nodeGeo, nodeMat);
  node2.position.set(-0.95, 0, 0);
  orbitRing.add(node2);

  root.add(accentGroup);

  return {
    root,
    accentGroup,
    restRotation: [0.22, -0.35, 0.08],
    dispose: collectDisposer(root),
  };
}

function buildInstagramRecoveryModel(): BuiltIconModel {
  const root = new THREE.Group();

  // Primary silhouette: polished rose-crimson beveled heraldic shield
  const shieldGeo = new THREE.ExtrudeGeometry(createShieldShape(), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 20,
  });
  shieldGeo.center();

  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    metalness: 0.36,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  root.add(shieldMesh);

  // Secondary read: brushed titanium outer collar frame
  const rimGeo = new THREE.ExtrudeGeometry(createShieldShape(), {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
    curveSegments: 20,
  });
  rimGeo.center();
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    metalness: 0.92,
    roughness: 0.18,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.scale.set(1.07, 1.07, 0.72);
  rimMesh.position.z = -0.05;
  root.add(rimMesh);

  // Accent detail: crisp sculpted platinum recovery checkmark proud on front
  const checkGeo = new THREE.ExtrudeGeometry(createCheckmarkShape(0.82), {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  checkGeo.center();
  const checkMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.85,
    roughness: 0.12,
    clearcoat: 0.6,
  });
  const checkMesh = new THREE.Mesh(checkGeo, checkMat);
  checkMesh.position.set(0.02, 0.04, 0.18);
  root.add(checkMesh);

  // Subtle back emblem bar for full 360° solidity
  const crestGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xfda4af,
      metalness: 0.75,
      roughness: 0.14,
    })
  );
  crestGem.position.set(0, 0.82, 0.08);
  root.add(crestGem);

  return {
    root,
    restRotation: [0.12, -0.34, 0.04],
    dispose: collectDisposer(root),
  };
}

function buildUsernameClaimModel(): BuiltIconModel {
  const root = new THREE.Group();

  const skyMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    metalness: 0.62,
    roughness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });

  const platinumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    metalness: 0.92,
    roughness: 0.14,
  });

  // Primary silhouette: sweeping outer open arc of the @ symbol
  const outerArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.115, 18, 56, Math.PI * 1.68),
    skyMetalMat
  );
  outerArc.rotation.z = -Math.PI * 0.22;
  root.add(outerArc);

  // Rounded end caps on the outer arc for seamless bevel look
  const capGeo = new THREE.SphereGeometry(0.115, 16, 16);
  const startCap = new THREE.Mesh(capGeo, skyMetalMat);
  startCap.position.set(
    Math.cos(-Math.PI * 0.22) * 0.76,
    Math.sin(-Math.PI * 0.22) * 0.76,
    0
  );
  root.add(startCap);

  const endAngle = -Math.PI * 0.22 + Math.PI * 1.68;
  const endCap = new THREE.Mesh(capGeo, skyMetalMat);
  endCap.position.set(Math.cos(endAngle) * 0.76, Math.sin(endAngle) * 0.76, 0);
  root.add(endCap);

  // Secondary read: inner precision ring + right vertical stem
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.105, 16, 40),
    platinumMat
  );
  innerRing.position.set(-0.04, 0.02, 0.04);
  root.add(innerRing);

  const stem = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.44, 8, 16),
    platinumMat
  );
  stem.position.set(0.31, -0.02, 0.04);
  stem.rotation.z = -0.14;
  root.add(stem);

  // Accent detail: specular diamond orb floating in center
  const accentGroup = new THREE.Group();
  const coreOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.15, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.82,
      roughness: 0.1,
      clearcoat: 1.0,
    })
  );
  coreOrb.position.set(-0.04, 0.02, 0.05);
  accentGroup.add(coreOrb);
  root.add(accentGroup);

  return {
    root,
    accentGroup,
    restRotation: [0.18, -0.32, 0.05],
    dispose: collectDisposer(root),
  };
}

function buildMetaVerifyModel(): BuiltIconModel {
  const root = new THREE.Group();

  // Primary silhouette: 8-lobe scalloped verification rosette
  const sealGeo = new THREE.ExtrudeGeometry(createScallopedSealShape(8, 0.88, 0.71), {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 16,
  });
  sealGeo.center();

  const sealMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d9bf0,
    metalness: 0.42,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const sealMesh = new THREE.Mesh(sealGeo, sealMat);
  root.add(sealMesh);

  // Secondary read: recessed brushed-silver halo ring on both sides
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.92,
    roughness: 0.14,
  });
  const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.036, 14, 48), bezelMat);
  frontBezel.position.z = 0.14;
  root.add(frontBezel);

  const backBezel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.036, 14, 48), bezelMat);
  backBezel.position.z = -0.14;
  root.add(backBezel);

  // Accent detail: crisp extruded platinum checkmark on front & back
  const checkGeo = new THREE.ExtrudeGeometry(createCheckmarkShape(0.86), {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  checkGeo.center();
  const checkMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.88,
    roughness: 0.1,
  });

  const frontCheck = new THREE.Mesh(checkGeo, checkMat);
  frontCheck.position.set(0.02, 0.02, 0.17);
  root.add(frontCheck);

  const backCheck = new THREE.Mesh(checkGeo, checkMat);
  backCheck.position.set(-0.02, 0.02, -0.17);
  backCheck.rotation.y = Math.PI;
  root.add(backCheck);

  return {
    root,
    restRotation: [0.16, -0.36, 0.06],
    dispose: collectDisposer(root),
  };
}

function buildNewsPrModel(): BuiltIconModel {
  const root = new THREE.Group();

  // Primary silhouette: crisp matte architectural broadsheet slab
  const pageGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.24, 1.48, 0.14), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  pageGeo.center();

  const pageMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.12,
    roughness: 0.48,
    clearcoat: 0.35,
  });
  const pageMesh = new THREE.Mesh(pageGeo, pageMat);
  root.add(pageMesh);

  // Secondary read: folded rear spine page offset cleanly behind
  const spineMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    metalness: 0.78,
    roughness: 0.22,
  });
  const rearSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 1.42, 0.12),
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.28,
      roughness: 0.42,
    })
  );
  rearSheet.position.set(0.11, -0.08, -0.14);
  rearSheet.rotation.z = -0.05;
  root.add(rearSheet);

  // Brushed gold masthead header bar
  const masthead = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.08), spineMat);
  masthead.position.set(0, 0.48, 0.14);
  root.add(masthead);

  // Raised slate-titanium feature photo block + headline lines
  const inkMat = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.55,
    roughness: 0.3,
  });
  const accentGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.88,
    roughness: 0.15,
  });

  const heroBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.07), accentGoldMat);
  heroBlock.position.set(-0.25, 0.04, 0.13);
  root.add(heroBlock);

  const linePositions: [number, number, number][] = [
    [0.24, 0.18, 0.42],
    [0.24, 0.04, 0.42],
    [0.24, -0.1, 0.36],
    [0, -0.34, 0.94],
    [-0.08, -0.5, 0.78],
  ];
  linePositions.forEach(([x, y, w]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.06), inkMat);
    bar.position.set(x, y, 0.13);
    root.add(bar);
  });

  // Subtle floating golden editorial diamond accent
  const accentGroup = new THREE.Group();
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), accentGoldMat);
  beacon.position.set(0.68, 0.72, 0.22);
  accentGroup.add(beacon);
  root.add(accentGroup);

  return {
    root,
    accentGroup,
    restRotation: [0.18, -0.38, -0.04],
    dispose: collectDisposer(root),
  };
}

function buildWebDevelopmentModel(): BuiltIconModel {
  const root = new THREE.Group();

  const emeraldMat = new THREE.MeshPhysicalMaterial({
    color: 0x059669,
    metalness: 0.52,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.14,
  });

  const extrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
  };

  // Primary silhouette: sculpted 3D bevelled < and > angle brackets
  const leftGeo = new THREE.ExtrudeGeometry(createBracketShape(1), extrudeOpts);
  leftGeo.center();
  const leftBracket = new THREE.Mesh(leftGeo, emeraldMat);
  leftBracket.position.set(-0.56, 0, 0.04);
  root.add(leftBracket);

  const rightGeo = new THREE.ExtrudeGeometry(createBracketShape(-1), extrudeOpts);
  rightGeo.center();
  const rightBracket = new THREE.Mesh(rightGeo, emeraldMat);
  rightBracket.position.set(0.56, 0, 0.04);
  root.add(rightBracket);

  // Secondary read: precision brushed-titanium tilted slash /
  const slash = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.92, 8, 16), titaniumMat);
  slash.rotation.z = -0.32;
  slash.position.set(0, 0, 0.08);
  root.add(slash);

  // Accent detail: geometric hexagonal halo frame behind the brackets
  const accentGroup = new THREE.Group();
  const hexRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.035, 10, 6),
    new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      metalness: 0.85,
      roughness: 0.16,
    })
  );
  hexRing.position.z = -0.18;
  accentGroup.add(hexRing);
  root.add(accentGroup);

  return {
    root,
    accentGroup,
    restRotation: [0.18, -0.3, 0.04],
    dispose: collectDisposer(root),
  };
}

export function buildServiceIconModel(serviceId: string): BuiltIconModel {
  switch (serviceId as ServiceIconId) {
    case "wikipedia":
      return buildWikipediaModel();
    case "instagram-unban":
      return buildInstagramRecoveryModel();
    case "username-claim":
      return buildUsernameClaimModel();
    case "meta-verify":
      return buildMetaVerifyModel();
    case "news-pr":
      return buildNewsPrModel();
    case "web-development":
      return buildWebDevelopmentModel();
    default:
      return buildWikipediaModel();
  }
}
