import * as THREE from 'three';

export const SNOW_GLOBE_RADIUS = 37.8;
export const SNOW_GLOBE_CENTER_Y = 6.2;
export const SNOW_GLOBE_SPHERE_R = 38.4;

export interface SnowGlobeRig {
  group: THREE.Group;
  glassDome: THREE.Mesh;
  update: (elapsedSeconds: number) => void;
  dispose: () => void;
}

const GLASS_DOME_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GLASS_DOME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uKeyLightDir;
  uniform vec3 uRimLightDir;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;

  float hash31(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  // Ridged feathery frost-fern veins seamless in 3D sphere space
  float frostFbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.54;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(noise3D(p) * 2.0 - 1.0);
      sum += n * n * amp;
      p = p * 2.18 + vec3(1.7, 9.2, 4.3);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) {
      N = -N;
    }

    vec3 dir = normalize(vLocalDir);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Dual-stage Fresnel: broad crystalline glass sheen + sharp glacial rim edge
    float fresnelBroad = pow(1.0 - ndotv, 1.85);
    float fresnelRim = pow(1.0 - ndotv, 4.0);

    // Feathery frost veins creeping up from the icy collar & lightly dusting the polar crown
    float frostVeins = frostFbm(dir * 7.2);
    float fineFrost = noise3D(dir * 26.0);

    float lowerFrostMask = smoothstep(7.2, -0.35, vWorldPos.y + (frostVeins - 0.48) * 5.8) * (0.28 + 0.72 * fresnelBroad);
    float collarRimBand = smoothstep(2.8, -0.25, vWorldPos.y);
    float upperCrownFrost = smoothstep(0.68, 0.99, dir.y + (frostVeins - 0.5) * 0.25) * 0.44;

    float frostDensity = clamp(
      lowerFrostMask * (0.34 + 0.62 * frostVeins) +
      collarRimBand * (0.35 + 0.35 * fineFrost) +
      upperCrownFrost * (0.38 + 0.58 * frostVeins),
      0.0,
      1.0
    );

    // Subtle twinkling micro ice-crystals across the frozen glass
    vec3 crystalCell = floor(dir * 165.0);
    float sparkSeed = hash31(crystalCell);
    float sparkGate = step(0.972, sparkSeed);
    float sparkPulse = pow(0.5 + 0.5 * sin(uTime * 2.6 + sparkSeed * 62.8 + dot(V, N) * 14.0), 4.0);
    float iceSparkle = sparkGate * sparkPulse * (0.45 + 0.75 * frostDensity + 0.65 * fresnelBroad);

    // Specular highlights (warm moonlight key + glacial cyan rim)
    vec3 H1 = normalize(uKeyLightDir + V);
    float specKey = pow(max(dot(N, H1), 0.0), 140.0);

    vec3 H2 = normalize(uRimLightDir + V);
    float specRim = pow(max(dot(N, H2), 0.0), 85.0);

    // Curved glossy studio reflection crescents across the spherical dome
    vec3 R = reflect(-V, N);
    float studioArcA = smoothstep(0.28, 0.86, R.y) * smoothstep(0.12, 0.68, R.x * 0.75 + 0.32);
    float studioArcB = smoothstep(0.42, 0.90, R.y) * smoothstep(0.22, 0.78, -R.z * 0.8 + 0.25);
    float horizonSweep = smoothstep(0.08, 0.36, dir.y) * (1.0 - smoothstep(0.36, 0.72, dir.y)) * fresnelBroad;

    // Subtle northern aurora reflection tint on the -Z hemisphere
    float auroraReflect = smoothstep(0.1, -0.85, dir.z) * (0.25 + 0.75 * fresnelBroad);

    vec3 iceBaseCol = mix(vec3(0.58, 0.84, 0.98), vec3(0.88, 0.97, 1.0), fresnelBroad);
    vec3 frostCol = mix(vec3(0.76, 0.92, 1.0), vec3(0.95, 0.99, 1.0), frostVeins);
    vec3 auroraTint = vec3(0.18, 0.92, 0.72) * auroraReflect * 0.22;

    vec3 highlightCol = vec3(1.0, 0.96, 0.88) * specKey * 1.35
                      + vec3(0.55, 0.90, 1.0) * specRim * 0.85
                      + vec3(0.86, 0.96, 1.0) * (studioArcA * 0.34 + studioArcB * 0.18 + horizonSweep * 0.26)
                      + vec3(0.94, 0.99, 1.0) * iceSparkle * 1.15;

    float viewSideScale = gl_FrontFacing ? 1.0 : 0.62;
    float baseAlpha = gl_FrontFacing ? 0.018 : 0.008;
    float glassAlpha = fresnelBroad * (gl_FrontFacing ? 0.38 : 0.2) + fresnelRim * (gl_FrontFacing ? 0.5 : 0.3);
    float frostAlpha = frostDensity * (0.24 + 0.32 * fresnelBroad) * (gl_FrontFacing ? 1.0 : 0.45);
    float specAlpha = clamp((specKey * 0.85 + specRim * 0.55 + studioArcA * 0.20 + iceSparkle * 0.65) * viewSideScale, 0.0, 0.82);

    float alpha = clamp(baseAlpha + glassAlpha + frostAlpha + specAlpha, 0.0, 0.88);

    vec3 col = iceBaseCol * (0.38 + 0.62 * fresnelBroad) * viewSideScale
             + frostCol * frostDensity * 0.58
             + auroraTint
             + highlightCol * viewSideScale;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createMahoganyLacquerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  baseGrad.addColorStop(0, '#3a140c');
  baseGrad.addColorStop(0.5, '#461a10');
  baseGrad.addColorStop(1, '#2b0d07');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine horizontal mahogany wood-grain veins that catch glossy lacquer reflections
  for (let i = 0; i < 220; i++) {
    const y = (i / 220) * canvas.height;
    const alpha = 0.06 + ((i * 37) % 10) * 0.015;
    ctx.strokeStyle = i % 3 === 0 ? `rgba(22, 6, 3, ${alpha})` : `rgba(104, 42, 24, ${alpha * 0.7})`;
    ctx.lineWidth = 1 + ((i * 13) % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= canvas.width; x += 32) {
      const wave = Math.sin(x * 0.025 + i * 0.65) * 3.2;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSatinRibbonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Rich crimson satin cross-gradient with subtly deeper woven selvedge edges
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#68050e');
  grad.addColorStop(0.06, '#a50a18');
  grad.addColorStop(0.24, '#cf1124');
  grad.addColorStop(0.5, '#e0162b');
  grad.addColorStop(0.76, '#cf1124');
  grad.addColorStop(0.94, '#a50a18');
  grad.addColorStop(1.0, '#68050e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle longitudinal silk weave threads
  for (let y = 2; y < canvas.height; y += 2) {
    const lum = (y * 17) % 11 === 0 ? 0.09 : 0.04;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255, 190, 195, ${lum})` : `rgba(60, 0, 8, ${lum})`;
    ctx.fillRect(0, y, canvas.width, 1);
  }

  // Fine transverse weft sheen
  for (let x = 0; x < canvas.width; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255, 220, 225, 0.028)' : 'rgba(40, 0, 6, 0.025)';
    ctx.fillRect(x, 0, 1, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

interface RibbonSample {
  center: THREE.Vector3;
  widthDir: THREE.Vector3;
  normalDir: THREE.Vector3;
  halfWidth: number;
  halfThick: number;
  cup?: number;
  pleat?: number;
}

/**
 * Generates a watertight, double-sided 3D ribbon mesh with rounded thickness edges,
 * optional longitudinal cupping/gather pleats, and optional V-notch swallowtail cut.
 */
function buildThickRibbonGeometry(
  samples: RibbonSample[],
  options: { closedLength?: boolean; vSegments?: number; endVNotch?: number } = {}
): THREE.BufferGeometry {
  const { closedLength = false, vSegments = 8, endVNotch = 0 } = options;
  const ringVerts = vSegments * 2 + 2; // top face (vSegments+1) + bottom face (vSegments+1)
  const sampleCount = samples.length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tmpPos = new THREE.Vector3();
  const prevC = new THREE.Vector3();
  const nextC = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  for (let i = 0; i < sampleCount; i++) {
    const s = sampleCount > 1 ? i / (sampleCount - 1) : 0;
    const smp = samples[i];
    const cup = smp.cup ?? 0;
    const pleat = smp.pleat ?? 0;

    // Tangent direction for optional V-notch swallowtail cut near s = 1
    if (endVNotch > 0 && i > 0) {
      prevC.copy(samples[Math.max(0, i - 1)].center);
      nextC.copy(samples[Math.min(sampleCount - 1, i + 1)].center);
      tangent.subVectors(nextC, prevC).normalize();
    } else {
      tangent.set(0, -1, 0);
    }

    const pushVert = (uNorm: number, thicknessSign: number, uvV: number) => {
      // Smooth rounded capsule thickness taper right at the outer ribbon edges
      const edgeTaper = Math.sqrt(Math.max(0.08, 1.0 - uNorm * uNorm * 0.92));
      const cupOffset = cup * (uNorm * uNorm - 0.35);
      const pleatOffset = pleat * Math.cos(uNorm * Math.PI * 2.5);
      const normalOffset = thicknessSign * smp.halfThick * edgeTaper + cupOffset + pleatOffset;

      tmpPos
        .copy(smp.center)
        .addScaledVector(smp.widthDir, uNorm * smp.halfWidth)
        .addScaledVector(smp.normalDir, normalOffset);

      if (endVNotch > 0 && s > 0.35) {
        const notchFactor = Math.pow((s - 0.35) / 0.65, 1.55);
        const centerCut = 1.0 - Math.abs(uNorm);
        tmpPos.addScaledVector(tangent, -endVNotch * centerCut * notchFactor);
      }

      positions.push(tmpPos.x, tmpPos.y, tmpPos.z);
      uvs.push(s, uvV);
    };

    // Top strip: u from -1 to +1
    for (let j = 0; j <= vSegments; j++) {
      const t = j / vSegments;
      pushVert(-1 + 2 * t, +1, t);
    }
    // Bottom strip: u from +1 back to -1
    for (let j = 0; j <= vSegments; j++) {
      const t = j / vSegments;
      pushVert(1 - 2 * t, -1, 1 - t);
    }
  }

  const segTotal = closedLength ? sampleCount : sampleCount - 1;
  for (let i = 0; i < segTotal; i++) {
    const iNext = closedLength ? (i + 1) % sampleCount : i + 1;
    const rowA = i * ringVerts;
    const rowB = iNext * ringVerts;
    for (let j = 0; j < ringVerts; j++) {
      const jNext = (j + 1) % ringVerts;
      const a = rowA + j;
      const b = rowA + jNext;
      const c = rowB + j;
      const d = rowB + jNext;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Cap open ends so tails/loops have clean solid seams
  if (!closedLength && sampleCount >= 2) {
    const capEnd = (rowOffset: number, reverse: boolean) => {
      for (let j = 1; j <= vSegments; j++) {
        const tL = rowOffset + j - 1;
        const tR = rowOffset + j;
        const bR = rowOffset + (ringVerts - 1 - j);
        const bL = rowOffset + (ringVerts - j);
        if (reverse) {
          indices.push(tL, bL, tR);
          indices.push(tR, bL, bR);
        } else {
          indices.push(tL, tR, bL);
          indices.push(tR, bR, bL);
        }
      }
    };
    capEnd(0, false);
    capEnd((sampleCount - 1) * ringVerts, true);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the circular Snow Globe enclosure around the village:
 * - Cut-earth cross-section rim & bedrock strata where the terrain ends
 * - Tall sculpted high-gloss mahogany turned pedestal base matching classic heirloom proportions
 * - Crimson satin ribbon wrapped around the glass waist with a sculpted 3D bow & swallowtail tails
 * - Frosted ice collar & faceted ice rim crystals
 * - Curved frosted Fresnel crystal glass dome enclosing the entire map
 */
export function createSnowGlobeEnclosure(options: {
  groundHeightAt: (x: number, z: number) => number;
  walnutMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  maxAnisotropy: number;
  isLow: boolean;
}): SnowGlobeRig {
  const { groundHeightAt, brassMat, maxAnisotropy, isLow } = options;

  const group = new THREE.Group();
  group.name = 'Globo_De_Neve';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const radialSegs = isLow ? 72 : 112;

  // 1. Cut-Earth Strata Wall where the Snow Map Ends (Snow Lip -> Frozen Soil -> Dark Bedrock)
  const buildCutStrataRing = (
    rTop: number,
    rBot: number,
    yTopFn: (x: number, z: number) => number,
    yBot: number,
    mat: THREE.Material
  ) => {
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= radialSegs; i++) {
      const ang = (i / radialSegs) * Math.PI * 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const tx = cos * rTop;
      const tz = sin * rTop;
      const bx = cos * rBot;
      const bz = sin * rBot;
      pos.push(tx, yTopFn(tx, tz), tz);
      pos.push(bx, yBot, bz);
    }
    for (let i = 0; i < radialSegs; i++) {
      const a = i * 2;
      const b = (i + 1) * 2;
      idx.push(a, b, a + 1);
      idx.push(a + 1, b, b + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    geometries.push(geo);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  const snowEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xb7c9da,
    roughness: 0.9,
    metalness: 0.02,
  });
  const frozenSoilMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a20,
    roughness: 0.95,
    metalness: 0.02,
  });
  const bedrockMat = new THREE.MeshStandardMaterial({
    color: 0x1e242d,
    roughness: 0.9,
    metalness: 0.06,
  });
  materials.push(snowEdgeMat, frozenSoilMat, bedrockMat);

  buildCutStrataRing(
    SNOW_GLOBE_RADIUS,
    SNOW_GLOBE_RADIUS + 0.04,
    (x, z) => groundHeightAt(x, z),
    -0.24,
    snowEdgeMat
  );
  buildCutStrataRing(
    SNOW_GLOBE_RADIUS + 0.04,
    SNOW_GLOBE_RADIUS + 0.16,
    () => -0.24,
    -0.85,
    frozenSoilMat
  );
  buildCutStrataRing(
    SNOW_GLOBE_RADIUS + 0.16,
    SNOW_GLOBE_RADIUS + 0.24,
    () => -0.85,
    -1.8,
    bedrockMat
  );

  // 2. Slim Recessed Brass Inner Glass-Seating Bezel tucked cleanly under the snow/ice edge
  const collarProfile = [
    new THREE.Vector2(SNOW_GLOBE_RADIUS - 0.08, -0.45),
    new THREE.Vector2(SNOW_GLOBE_RADIUS - 0.02, 0.28),
    new THREE.Vector2(SNOW_GLOBE_RADIUS + 0.26, 0.34),
    new THREE.Vector2(SNOW_GLOBE_RADIUS + 0.36, 0.02),
    new THREE.Vector2(SNOW_GLOBE_RADIUS + 0.32, -0.45),
    new THREE.Vector2(SNOW_GLOBE_RADIUS - 0.08, -0.45),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, radialSegs);
  geometries.push(collarGeo);

  const collarMesh = new THREE.Mesh(collarGeo, brassMat);
  collarMesh.receiveShadow = true;
  group.add(collarMesh);

  // 2b. Frosted Ice Rim Ring & Faceted Perimeter Ice Crystals anchoring the frozen dome
  const iceRimMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbeeff,
    emissive: 0x0d4f6b,
    emissiveIntensity: 0.32,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.95,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.25,
  });
  materials.push(iceRimMat);

  const iceGasketGeo = new THREE.TorusGeometry(SNOW_GLOBE_RADIUS + 0.01, 0.2, 10, radialSegs);
  iceGasketGeo.rotateX(Math.PI / 2);
  geometries.push(iceGasketGeo);
  const iceGasketMesh = new THREE.Mesh(iceGasketGeo, iceRimMat);
  iceGasketMesh.position.y = 0.36;
  group.add(iceGasketMesh);

  const crystalCount = isLow ? 72 : 108;
  const crystalGeo = new THREE.OctahedronGeometry(0.32, 0);
  geometries.push(crystalGeo);
  const crystalInst = new THREE.InstancedMesh(crystalGeo, iceRimMat, crystalCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crystalCount; i++) {
    const ang = (i / crystalCount) * Math.PI * 2 + Math.sin(i * 2.1) * 0.015;
    const rad = SNOW_GLOBE_RADIUS - 0.16 + Math.sin(i * 3.7) * 0.12;
    const hScale = 0.65 + ((i * 29) % 10) * 0.11;
    const wScale = 0.45 + ((i * 17) % 7) * 0.07;
    dummy.position.set(Math.cos(ang) * rad, 0.26 + (i % 3) * 0.05, Math.sin(ang) * rad);
    dummy.rotation.set(
      Math.sin(i * 1.9) * 0.22,
      ang + (i % 5) * 0.4,
      Math.cos(i * 2.3) * 0.22
    );
    dummy.scale.set(wScale, hScale, wScale);
    dummy.updateMatrix();
    crystalInst.setMatrixAt(i, dummy.matrix);
  }
  crystalInst.instanceMatrix.needsUpdate = true;
  crystalInst.computeBoundingSphere();
  group.add(crystalInst);

  // 3. Sculpted High-Gloss Lacquered Mahogany Pedestal Body (tall heirloom snow-globe profile)
  const mahoganyTex = createMahoganyLacquerTexture(maxAnisotropy);
  textures.push(mahoganyTex);
  const lacqueredMahoganyMat = new THREE.MeshPhysicalMaterial({
    map: mahoganyTex,
    color: 0xffffff,
    roughness: 0.17,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.075,
    envMapIntensity: 1.55,
  });
  materials.push(lacqueredMahoganyMat);

  // Smooth multi-point lathe profile mirroring the classic stepped dark-wood pedestal silhouette
  const pedestalProfile = [
    new THREE.Vector2(0.0, -18.5),
    new THREE.Vector2(43.2, -18.5),
    new THREE.Vector2(44.2, -18.35),
    new THREE.Vector2(44.55, -17.95),
    new THREE.Vector2(44.55, -17.25),
    new THREE.Vector2(44.15, -16.8),
    new THREE.Vector2(43.1, -16.45),
    new THREE.Vector2(42.45, -15.95),
    new THREE.Vector2(42.15, -15.25),
    // Gently tapered cylindrical drum body
    new THREE.Vector2(41.65, -11.5),
    new THREE.Vector2(41.15, -7.8),
    new THREE.Vector2(40.7, -4.35),
    // Lower turned collar ovolo ring
    new THREE.Vector2(41.2, -3.95),
    new THREE.Vector2(41.45, -3.4),
    new THREE.Vector2(41.2, -2.85),
    new THREE.Vector2(40.0, -2.48),
    // Upper turned collar ovolo ring cradling the glass dome
    new THREE.Vector2(40.42, -2.05),
    new THREE.Vector2(40.58, -1.55),
    new THREE.Vector2(40.32, -1.08),
    new THREE.Vector2(38.95, -0.78),
    new THREE.Vector2(38.28, -0.42),
    new THREE.Vector2(SNOW_GLOBE_RADIUS - 0.1, -0.42),
    new THREE.Vector2(0.0, -0.42),
  ];
  const pedestalGeo = new THREE.LatheGeometry(pedestalProfile, radialSegs);
  geometries.push(pedestalGeo);

  const pedestalMesh = new THREE.Mesh(pedestalGeo, lacqueredMahoganyMat);
  pedestalMesh.receiveShadow = true;
  group.add(pedestalMesh);

  // Subtle dark antique-brass hairline trim ring nestled inside the waist cove
  const waistInlayGeo = new THREE.TorusGeometry(40.06, 0.08, 10, radialSegs);
  waistInlayGeo.rotateX(Math.PI / 2);
  geometries.push(waistInlayGeo);
  const waistInlayMesh = new THREE.Mesh(waistInlayGeo, brassMat);
  waistInlayMesh.position.y = -2.48;
  group.add(waistInlayMesh);

  // 4. Crimson Satin Ribbon Band, Central Knot, Sculpted 3D Bow Loops & Swallowtail Tails
  const ribbonGroup = new THREE.Group();
  ribbonGroup.name = 'Fita_Laco_Cetim';
  group.add(ribbonGroup);

  const satinTex = createSatinRibbonTexture(maxAnisotropy);
  textures.push(satinTex);
  const satinMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: satinTex,
    emissive: 0x290207,
    emissiveIntensity: 0.28,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    sheen: 1.0,
    sheenRoughness: 0.25,
    sheenColor: new THREE.Color(0xff7e8b),
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });
  materials.push(satinMat);

  // Helper: glass sphere radius at height y
  const glassRadiusAtY = (y: number) =>
    Math.sqrt(
      Math.max(1, SNOW_GLOBE_SPHERE_R * SNOW_GLOBE_SPHERE_R - (y - SNOW_GLOBE_CENTER_Y) ** 2)
    );

  // 4a. 360-degree Satin Ribbon Band hugging the lower curve of the glass dome
  const bandSegs = isLow ? 84 : 128;
  const bandSamples: RibbonSample[] = [];
  const upAxis = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < bandSegs; i++) {
    const phi = (i / bandSegs) * Math.PI * 2; // phi = 0 is +Z front center
    const frontEase = 0.5 * (1 - Math.cos(phi)); // 0 at front knot, 1 at back
    const yCenter = 0.12 + 2.35 * Math.pow(frontEase, 0.72);
    const pinchFront = Math.exp(-Math.pow(Math.sin(phi * 0.5) / 0.14, 2));
    const rGlass = glassRadiusAtY(yCenter);
    const rBand = Math.max(rGlass + 0.26, 38.35) + pinchFront * 0.85;

    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const center = new THREE.Vector3(sinP * rBand, yCenter, cosP * rBand);
    const radialOut = new THREE.Vector3(sinP, 0, cosP);

    // Follow glass sphere slope cleanly
    const slopeVec = new THREE.Vector3(
      sinP * ((yCenter - SNOW_GLOBE_CENTER_Y) / SNOW_GLOBE_SPHERE_R),
      rGlass / SNOW_GLOBE_SPHERE_R,
      cosP * ((yCenter - SNOW_GLOBE_CENTER_Y) / SNOW_GLOBE_SPHERE_R)
    ).normalize();
    const widthDir = slopeVec.clone().lerp(upAxis, 0.22).normalize();
    const normalDir = radialOut
      .clone()
      .addScaledVector(widthDir, -radialOut.dot(widthDir))
      .normalize();

    bandSamples.push({
      center,
      widthDir,
      normalDir,
      halfWidth: 1.38 - pinchFront * 0.65,
      halfThick: 0.09,
      cup: 0.08 + pinchFront * 0.16,
      pleat: pinchFront * 0.12,
    });
  }
  const bandGeo = buildThickRibbonGeometry(bandSamples, { closedLength: true, vSegments: 6 });
  geometries.push(bandGeo);
  const bandMesh = new THREE.Mesh(bandGeo, satinMat);
  ribbonGroup.add(bandMesh);

  // 4b. Sculpted Central Gathered Knot (+Z)
  const knotGeo = new THREE.SphereGeometry(1.45, 24, 18);
  const kPos = knotGeo.attributes.position;
  for (let i = 0; i < kPos.count; i++) {
    let x = kPos.getX(i);
    let y = kPos.getY(i);
    let z = kPos.getZ(i);
    const ny = y / 1.45;
    const nx = x / 1.45;
    // Softly pinched vertical hourglass gather with horizontal satin fold creases
    const pinchX = 1.18 - 0.18 * Math.exp(-ny * ny * 3.5);
    const foldCrease = 1.0 + 0.08 * Math.cos(ny * Math.PI * 3.0) * Math.max(0, z / 1.45);
    x *= pinchX;
    y *= 0.92;
    z *= 0.88 * foldCrease * (1.0 - 0.14 * nx * nx);
    kPos.setXYZ(i, x, y, z);
  }
  knotGeo.computeVertexNormals();
  geometries.push(knotGeo);

  const knotMesh = new THREE.Mesh(knotGeo, satinMat);
  knotMesh.position.set(0, -0.35, 40.35);
  ribbonGroup.add(knotMesh);

  // Helper: map cylindrical (theta, y, r) around globe center to 3D world vector
  const cylToVec = (theta: number, y: number, r: number) =>
    new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r);

  // 4c. Two Sculpted 3D Bow Loops (left & right) with realistic hollow satin fold
  for (const side of [-1, 1] as const) {
    const loopPoints = [
      cylToVec(0.015 * side, -0.05, 40.35),
      cylToVec(0.095 * side, 1.95, 41.95),
      cylToVec(0.225 * side, 2.55, 41.85),
      cylToVec(0.285 * side, 0.25, 41.75),
      cylToVec(0.225 * side, -2.35, 42.35),
      cylToVec(0.095 * side, -1.95, 41.75),
      cylToVec(0.015 * side, -0.65, 40.35),
    ];
    const loopCurve = new THREE.CatmullRomCurve3(loopPoints, false, 'centripetal', 0.5);
    const loopSteps = isLow ? 42 : 64;
    const loopSamples: RibbonSample[] = [];

    for (let i = 0; i <= loopSteps; i++) {
      const t = i / loopSteps;
      const center = loopCurve.getPoint(t);
      const tangent = loopCurve.getTangent(t).normalize();

      // Radial outward vector from the pedestal axis
      const radialOut = new THREE.Vector3(center.x, 0, center.z).normalize();
      // Tilt width gently upward along top arch so viewer sees lush broad satin surface
      const archBias = Math.cos(t * Math.PI); // +1 at top emerge, -1 at bottom return
      const rawWidth = radialOut
        .clone()
        .addScaledVector(upAxis, 0.34 * archBias + 0.14)
        .normalize();

      // Ensure zero twist & strict orthogonality with curve tangent
      const widthDir = rawWidth
        .clone()
        .addScaledVector(tangent, -rawWidth.dot(tangent))
        .normalize();
      const normalDir = new THREE.Vector3()
        .crossVectors(tangent, widthDir)
        .multiplyScalar(side)
        .normalize();

      const swell = Math.sin(Math.PI * t);
      const halfWidth = 0.58 + 1.55 * Math.pow(swell, 0.72);
      const gatherPinch = Math.pow(1.0 - swell, 1.8);

      loopSamples.push({
        center,
        widthDir,
        normalDir,
        halfWidth,
        halfThick: 0.085,
        cup: 0.18 * swell,
        pleat: 0.16 * gatherPinch,
      });
    }

    const loopGeo = buildThickRibbonGeometry(loopSamples, { closedLength: false, vSegments: 8 });
    geometries.push(loopGeo);
    const loopMesh = new THREE.Mesh(loopGeo, satinMat);
    ribbonGroup.add(loopMesh);
  }

  // 4d. Two Flowing Swallowtail Tails draping gracefully over the glossy mahogany drum
  for (const side of [-1, 1] as const) {
    const tailPoints = [
      cylToVec(0.022 * side, -0.95, 40.65),
      cylToVec(0.075 * side, -2.55, 42.15),
      cylToVec(0.145 * side, -5.25, 41.85),
      cylToVec(0.205 * side, -8.85, 42.45),
      cylToVec(0.255 * side, -12.45, 42.95),
      cylToVec(0.295 * side, -15.35, 43.25),
    ];
    const tailCurve = new THREE.CatmullRomCurve3(tailPoints, false, 'centripetal', 0.5);
    const tailSteps = isLow ? 34 : 52;
    const tailSamples: RibbonSample[] = [];

    for (let i = 0; i <= tailSteps; i++) {
      const t = i / tailSteps;
      const center = tailCurve.getPoint(t);
      const tangent = tailCurve.getTangent(t).normalize();
      const radialOut = new THREE.Vector3(center.x, 0, center.z).normalize();

      // Ribbon width wraps tangentially around the curved mahogany drum
      const rawWidth = new THREE.Vector3().crossVectors(upAxis, radialOut).normalize();
      const widthDir = rawWidth
        .clone()
        .addScaledVector(tangent, -rawWidth.dot(tangent))
        .normalize();
      const normalDir = new THREE.Vector3().crossVectors(widthDir, tangent).normalize();
      if (normalDir.dot(radialOut) < 0) {
        normalDir.negate();
      }

      const halfWidth = 0.72 + 1.85 * Math.pow(t, 0.85);
      const gatherPinch = Math.pow(1.0 - t, 2.2);

      tailSamples.push({
        center,
        widthDir,
        normalDir,
        halfWidth,
        halfThick: 0.08,
        cup: 0.14 * Math.sin(Math.PI * t),
        pleat: 0.18 * gatherPinch,
      });
    }

    const tailGeo = buildThickRibbonGeometry(tailSamples, {
      closedLength: false,
      vSegments: 8,
      endVNotch: 2.35,
    });
    geometries.push(tailGeo);
    const tailMesh = new THREE.Mesh(tailGeo, satinMat);
    ribbonGroup.add(tailMesh);
  }

  // 5. Curved Frosted Crystal Glass Dome (slightly bulbous snow-globe profile anchored into collar)
  const thetaMax = Math.acos((-0.38 - SNOW_GLOBE_CENTER_Y) / SNOW_GLOBE_SPHERE_R);
  const glassGeo = new THREE.SphereGeometry(
    SNOW_GLOBE_SPHERE_R,
    isLow ? 48 : 72,
    isLow ? 32 : 48,
    0,
    Math.PI * 2,
    0,
    thetaMax
  );
  geometries.push(glassGeo);

  const glassMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uKeyLightDir: { value: new THREE.Vector3(7.5, 11.5, 8.5).normalize() },
      uRimLightDir: { value: new THREE.Vector3(-8.0, 6.5, -9.0).normalize() },
    },
    vertexShader: GLASS_DOME_VERT,
    fragmentShader: GLASS_DOME_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    fog: false,
  });
  materials.push(glassMat);

  const glassDome = new THREE.Mesh(glassGeo, glassMat);
  glassDome.name = 'Domo_De_Vidro';
  glassDome.position.set(0, SNOW_GLOBE_CENTER_Y, 0);
  glassDome.renderOrder = 20;
  glassDome.castShadow = false;
  glassDome.receiveShadow = false;
  group.add(glassDome);

  return {
    group,
    glassDome,
    update: (elapsedSeconds: number) => {
      glassMat.uniforms.uTime.value = elapsedSeconds;
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
