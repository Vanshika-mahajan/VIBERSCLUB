/**
 * Vibey in 3D, built from round shapes after the Vibers Connect sticker sheets: a wide cream head
 * with a soft curl on top, big maroon headphones with cream ear cups and the infinity logo, a
 * small maroon hoodie with white drawstrings, cream hands and short legs with maroon soles.
 *
 * Toon shading with an "inverted hull" outline gives the drawn look. The hull meshes have their
 * winding flipped, so they also survive a GLB export (glTF has no front-face culling switch).
 *
 * Every moving part is a named Object3D pivot (see `VibeyRig`), so poses and animations only set
 * rotations: the same names exist in the exported GLB.
 */
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const VIBEY_COLORS = {
  cream: "#FDEFE6",
  maroon: "#B24747",
  maroonDark: "#8E2E2F",
  band: "#CF595A",
  line: "#120806",
  blush: "#F9AAA3",
  string: "#FFF8F2",
};

export type VibeyRig = {
  root: THREE.Group;
  /** moves up and down for breathing and sitting */
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  elbowL: THREE.Object3D;
  elbowR: THREE.Object3D;
  legL: THREE.Group;
  legR: THREE.Group;
  eyesOpen: THREE.Group;
  eyesHappy: THREE.Group;
  mouthCat: THREE.Object3D;
  mouthOpen: THREE.Object3D;
  /** closed, sleepy eyes */
  eyesSleep: THREE.Group;
  shadow: THREE.Mesh;
  /** what an outfit changes: the cloth and trim materials and the parts it can hide */
  dress: {
    cloth: THREE.MeshToonMaterial;
    /** the sleeves, which some outfits colour apart from the body */
    sleeve: THREE.MeshToonMaterial;
    trim: THREE.MeshToonMaterial;
    strings: THREE.Object3D[];
    pocket: THREE.Object3D;
    hood: THREE.Object3D[];
    band: THREE.Object3D[];
    tuft: THREE.Object3D;
    hands: THREE.Object3D[];
  };
};

// ---------- materials ----------

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  // three tones: shadow, mid, lit. Soft like the sticker shading.
  const data = new Uint8Array([186, 186, 186, 255, 226, 226, 226, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

function toon(color: string, name: string, map?: THREE.Texture) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), map: map ?? null });
  m.name = name;
  return m;
}

const lineMat = () => {
  const m = new THREE.MeshBasicMaterial({ color: VIBEY_COLORS.line });
  m.name = "outline";
  return m;
};

// ---------- geometry helpers ----------

/** A copy of `geo` pushed out along smooth normals with its triangles flipped: the drawn outline. */
function hullGeometry(geo: THREE.BufferGeometry, thickness: number) {
  const g = geo.clone();
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const merged = mergeVertices(g, 1e-4);
  merged.computeVertexNormals();
  const pos = merged.getAttribute("position");
  const nor = merged.getAttribute("normal");
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(
      i,
      pos.getX(i) + nor.getX(i) * thickness,
      pos.getY(i) + nor.getY(i) * thickness,
      pos.getZ(i) + nor.getZ(i) * thickness,
    );
  }
  const idx = merged.getIndex();
  if (idx) {
    const a = idx.array as Uint16Array | Uint32Array;
    for (let i = 0; i < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
  }
  // flip normals too, so lit materials stay correct if someone swaps the material
  for (let i = 0; i < nor.count; i++) nor.setXYZ(i, -nor.getX(i), -nor.getY(i), -nor.getZ(i));
  return merged;
}

/** A toon mesh with its outline as a child. `outline` is in the mesh's own (unscaled) units. */
function part(name: string, geo: THREE.BufferGeometry, mat: THREE.Material, outline = 0.035) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  if (outline > 0) {
    const hull = new THREE.Mesh(hullGeometry(geo, outline * 2.1), lineMat());
    hull.name = `${name}_outline`;
    mesh.add(hull);
  }
  return mesh;
}

/** A tube whose radius follows `radius(t)`; used for the curl and the drawn lines on the face. */
function sweep(curve: THREE.Curve<THREE.Vector3>, radius: (t: number) => number, segs = 48, radial = 14) {
  const frames = curve.computeFrenetFrames(segs, false);
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const r = radius(t);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      positions.push(p.x + r * (c * n.x + s * b.x), p.y + r * (c * n.y + s * b.y), p.z + r * (c * n.z + s * b.z));
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  // round end caps: a fan to the end points
  const start = positions.length / 3;
  const p0 = curve.getPointAt(0);
  const p1 = curve.getPointAt(1);
  positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
  for (let j = 0; j < radial; j++) {
    indices.push(start, j, j + 1);
    const last = segs * (radial + 1);
    indices.push(start + 1, last + j + 1, last + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function lathe(points: [number, number][], segs = 48) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const pts = curve.getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  return new THREE.LatheGeometry(pts, segs);
}

// ---------- the head: a wide mochi dome, round on top and flatter underneath ----------

export const HEAD = { w: 1.12, top: 1.1, bottom: 0.72, d: 1.0 };

function skullGeometry() {
  const g = new THREE.SphereGeometry(1, 72, 56);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // lower half squashed into a soft, wide base, like the sticker's bun shape
    const ny = y >= 0 ? y * HEAD.top : y * HEAD.bottom;
    const widen = y < 0 ? 1 + 0.05 * Math.sin(-y * Math.PI) : 1;
    pos.setXYZ(i, x * HEAD.w * widen, ny, z * HEAD.d * widen);
  }
  g.computeVertexNormals();
  return g;
}


let skullForRays: THREE.Mesh | null = null;
const ray = new THREE.Raycaster();
/** Point on the front of the head at (x, y), plus the surface normal there. */
function onHead(x: number, y: number, lift = 0) {
  skullForRays ??= new THREE.Mesh(skullGeometry(), new THREE.MeshBasicMaterial({ side: THREE.FrontSide }));
  ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));
  const hit = ray.intersectObject(skullForRays)[0];
  const pos = hit ? hit.point.clone() : new THREE.Vector3(x, y, 0.8);
  const normal = hit?.face ? hit.face.normal.clone().normalize() : new THREE.Vector3(0, 0, 1);
  return { pos: pos.addScaledVector(normal, lift), normal };
}

/** A curve drawn on the face: 2D points (x, y) laid onto the head surface. */
function faceCurve(points: [number, number][], lift = 0.01) {
  return new THREE.CatmullRomCurve3(points.map(([x, y]) => onHead(x, y, lift).pos));
}

function faceLine(name: string, points: [number, number][], r = 0.024) {
  const mesh = new THREE.Mesh(
    sweep(faceCurve(points), () => r, 40, 8),
    lineMat(),
  );
  mesh.name = name;
  return mesh;
}

export function placeOnHead(obj: THREE.Object3D, x: number, y: number, lift = 0) {
  const { pos, normal } = onHead(x, y, lift);
  obj.position.copy(pos);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
}

// ---------- the logo on the ear cups ----------

function logoTexture() {
  if (typeof document === "undefined") return undefined;
  const size = 512;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = VIBEY_COLORS.cream;
  ctx.fillRect(0, 0, size, size);
  const grad = ctx.createLinearGradient(130, 0, 400, 0);
  grad.addColorStop(0, "#7B3FE4");
  grad.addColorStop(0.35, "#E2367A");
  grad.addColorStop(0.7, "#F2662B");
  grad.addColorStop(1, "#3F7BEA");
  ctx.strokeStyle = grad;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 26;
  // the "v"
  ctx.beginPath();
  ctx.moveTo(150, 222);
  ctx.lineTo(186, 292);
  ctx.lineTo(222, 222);
  ctx.stroke();
  // the infinity loop
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const x = 305 + (78 * Math.cos(t)) / d;
    const y = 256 + (78 * Math.sin(t) * Math.cos(t)) / d;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ---------- building ----------

function buildHead() {
  const head = new THREE.Group();
  head.name = "head";

  const cream = toon(VIBEY_COLORS.cream, "cream");
  head.add(part("skull", skullGeometry(), cream, 0.045));

  // the curl: a soft-serve tuft rising from the crown and tipping over to the right
  // the hair: a soft dollop on the crown, leaning right, with one drawn stroke for the swirl
  const tuftGeo = new THREE.SphereGeometry(1, 40, 28);
  {
    // a teardrop: round at the bottom left, narrowing to a tip at the top right
    const tp = tuftGeo.getAttribute("position");
    for (let k = 0; k < tp.count; k++) {
      const y = tp.getY(k);
      const taper = 1 - 0.8 * Math.max(0, y) ** 1.3;
      tp.setXYZ(k, tp.getX(k) * taper + 0.35 * Math.max(0, y) ** 2, y, tp.getZ(k) * taper);
    }
    tuftGeo.computeVertexNormals();
  }
  tuftGeo.scale(0.34, 0.33, 0.24);
  const tuft = part("curl", tuftGeo, cream, 0.022);
  tuft.position.set(0.02, 1.0, 0.55);
  tuft.rotation.set(0.25, 0, -0.25);
  head.add(tuft);
  const swirl = new THREE.Mesh(
    sweep(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, 0.17, 0.2),
        new THREE.Vector3(0.19, 0.04, 0.21),
        new THREE.Vector3(0.15, -0.1, 0.22),
      ]),
      (t) => 0.012 + 0.012 * Math.sin(Math.PI * t),
      20,
      8,
    ),
    lineMat(),
  );
  swirl.name = "curl_swirl";
  tuft.add(swirl);

  // eyes: tall black ovals
  const eyesOpen = new THREE.Group();
  eyesOpen.name = "eyes_open";
  const eyeGeo = new THREE.SphereGeometry(0.13, 24, 16);
  eyeGeo.scale(0.82, 1.12, 0.35);
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#0E0806" });
  eyeMat.name = "eye";
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.name = s < 0 ? "eye_L" : "eye_R";
    placeOnHead(eye, s * 0.42, -0.17, 0.0);
    // two sparkles in each eye
    const sparkle = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
    sparkle.name = "sparkle";
    const big = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 8), sparkle);
    big.name = "sparkle_big";
    big.position.set(-0.03, 0.05, 0.045);
    const small = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 6), sparkle);
    small.name = "sparkle_small";
    small.position.set(0.035, -0.045, 0.045);
    eye.add(big, small);
    eyesOpen.add(eye);
  }
  head.add(eyesOpen);

  // happy closed eyes ^ ^ for cheering
  const eyesHappy = new THREE.Group();
  eyesHappy.name = "eyes_happy";
  for (const s of [-1, 1]) {
    eyesHappy.add(
      faceLine(`eye_happy_${s < 0 ? "L" : "R"}`, [
        [s * 0.42 - 0.11, -0.2],
        [s * 0.42, -0.1],
        [s * 0.42 + 0.11, -0.2],
      ], 0.026),
    );
  }
  eyesHappy.visible = false;
  head.add(eyesHappy);

  // sleepy closed eyes, curved down
  const eyesSleep = new THREE.Group();
  eyesSleep.name = "eyes_sleep";
  for (const s of [-1, 1]) {
    eyesSleep.add(
      faceLine(`eye_sleep_${s < 0 ? "L" : "R"}`, [
        [s * 0.42 - 0.11, -0.15],
        [s * 0.42, -0.21],
        [s * 0.42 + 0.11, -0.15],
      ], 0.026),
    );
  }
  eyesSleep.visible = false;
  head.add(eyesSleep);

  // the ":3" mouth
  const mouthCat = faceLine("mouth_cat", [
    [-0.13, -0.16],
    [-0.1, -0.21],
    [-0.045, -0.215],
    [0, -0.175],
    [0.045, -0.215],
    [0.1, -0.21],
    [0.13, -0.16],
  ], 0.022);
  head.add(mouthCat);

  // an open smile for cheering
  const mouthOpen = new THREE.Group();
  mouthOpen.name = "mouth_open";
  const smileShape = new THREE.Shape();
  smileShape.moveTo(-0.09, 0);
  smileShape.quadraticCurveTo(0, -0.17, 0.09, 0);
  smileShape.lineTo(-0.09, 0);
  const smile = new THREE.Mesh(new THREE.ShapeGeometry(smileShape, 16), new THREE.MeshBasicMaterial({ color: "#4A1C18" }));
  smile.name = "smile";
  placeOnHead(smile, 0, -0.16, 0.012);
  mouthOpen.add(smile);
  mouthOpen.visible = false;
  head.add(mouthOpen);

  // blush
  const blushMat = new THREE.MeshBasicMaterial({ color: VIBEY_COLORS.blush, transparent: true, opacity: 0.85, depthWrite: false });
  blushMat.name = "blush";
  for (const s of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), blushMat);
    blush.name = s < 0 ? "blush_L" : "blush_R";
    blush.scale.set(1.1, 0.9, 1);
    placeOnHead(blush, s * 0.66, -0.3, 0.03);
    head.add(blush);
  }

  head.add(buildHeadphones());
  return { head, eyesOpen, eyesHappy, eyesSleep, mouthCat, mouthOpen, tuft };
}

function buildHeadphones() {
  const hp = new THREE.Group();
  hp.name = "headphones";
  const band = toon(VIBEY_COLORS.band, "headphone_band");
  const face = toon(VIBEY_COLORS.cream, "headphone_face", logoTexture());

  // the band arcs over the head with a gap, a chunky outer band and a thin inner one
  const arc = (rx: number, ry: number, y0: number, z: number) =>
    new THREE.CatmullRomCurve3(
      Array.from({ length: 25 }, (_, k) => {
        const a = Math.PI * (0.03 + 0.94 * (k / 24));
        return new THREE.Vector3(-Math.cos(a) * rx, y0 + Math.sin(a) * ry, z);
      }),
    );
  const outer = sweep(arc(1.24, 1.08, 0.24, 0), () => 0.115, 80, 16);
  outer.scale(1, 1, 1.45);
  const outerMesh = part("band", outer, band, 0.035);
  outerMesh.position.z = -0.22;
  hp.add(outerMesh);
  const inner = sweep(arc(1.08, 0.9, 0.24, 0), () => 0.05, 80, 10);
  inner.scale(1, 1, 1.6);
  const innerMesh = part("band_inner", inner, band, 0.025);
  innerMesh.position.z = -0.22;
  hp.add(innerMesh);

  // the glossy stripe along the top of the band, as in the sticker
  const shine = new THREE.MeshBasicMaterial({ color: "#F6A49C" });
  shine.name = "shine";
  const stripe = new THREE.Mesh(
    sweep(arc(1.235, 1.075, 0.24, 0), (t) => 0.028 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.76))) + 0.001, 80, 8),
    shine,
  );
  stripe.name = "band_shine";
  stripe.position.z = -0.22 + 0.13;
  hp.add(stripe);

  // sliders where the band meets the cups
  for (const s of [-1, 1]) {
    const slider = part(`slider_${s < 0 ? "L" : "R"}`, new THREE.CapsuleGeometry(0.13, 0.12, 6, 16), band, 0.03);
    slider.position.set(s * 1.2, 0.3, -0.12);
    slider.scale.set(1, 1, 1.4);
    hp.add(slider);
  }

  for (const s of [-1, 1]) {
    const cup = new THREE.Group();
    cup.name = s < 0 ? "earcup_L" : "earcup_R";
    // a rounded puck along the x axis
    const puck = lathe([
      [0.0, -0.18],
      [0.4, -0.18],
      [0.5, -0.12],
      [0.53, 0.0],
      [0.5, 0.12],
      [0.42, 0.17],
      [0.0, 0.17],
    ]);
    puck.rotateZ(-s * Math.PI / 2);
    cup.add(part("cup", puck, band, 0.035));
    // the cream outer face, domed, with the logo facing out
    const faceGeo = new THREE.SphereGeometry(0.5, 48, 16, 0, Math.PI * 2, 0, 0.75);
    faceGeo.translate(0, -0.5 * Math.cos(0.75), 0);
    const uv = faceGeo.getAttribute("uv");
    const pos = faceGeo.getAttribute("position");
    const rimR = 0.5 * Math.sin(0.75);
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, 0.5 + (pos.getX(i) / rimR) * 0.5 * (s < 0 ? -1 : 1) * -1, 0.5 + (pos.getZ(i) / rimR) * 0.5 * s);
    }
    faceGeo.scale(0.38 / rimR, 1.0, 0.38 / rimR);
    faceGeo.rotateZ(-s * Math.PI / 2);
    faceGeo.rotateX(Math.PI / 2 * -s);
    const faceMesh = part("cup_face", faceGeo, face, 0.03);
    cup.scale.setScalar(1.12);
    // a highlight arc on the cup rim, upper left
    const rimShine = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.022, 6, 32, 1.1), shine);
    rimShine.name = "cup_shine";
    rimShine.rotation.y = Math.PI / 2;
    rimShine.rotation.x = s < 0 ? 1.7 : 0.4;
    rimShine.position.x = s * 0.13;
    cup.add(rimShine);
    faceMesh.position.x = s * 0.16;
    cup.add(faceMesh);
    // a red bezel round the cream face, so the cup reads as hardware, not an ear
    const bezelGeo = new THREE.TorusGeometry(0.42, 0.065, 12, 40);
    bezelGeo.rotateY(Math.PI / 2);
    const bezel = part("cup_bezel", bezelGeo, band, 0.022);
    bezel.position.x = s * 0.17;
    cup.add(bezel);
    // the dark ear cushion between the cup and the head
    const cushionGeo = new THREE.TorusGeometry(0.36, 0.12, 12, 40);
    cushionGeo.rotateY(Math.PI / 2);
    const cushion = part("cup_cushion", cushionGeo, toon("#5A1C1D", "cushion"), 0.022);
    cushion.position.x = -s * 0.2;
    cup.add(cushion);
    // the yoke: a fork that holds the cup from above and rises into the slider
    const forkGeo = new THREE.TorusGeometry(0.6, 0.045, 8, 32, Math.PI * 0.7);
    forkGeo.rotateZ(Math.PI * 0.15);
    forkGeo.rotateY(Math.PI / 2);
    const fork = part("cup_yoke", forkGeo, band, 0.018);
    cup.add(fork);
    const stem = part("cup_stem", new THREE.CapsuleGeometry(0.05, 0.16, 4, 10), band, 0.018);
    stem.position.y = 0.66;
    cup.add(stem);
    cup.position.set(s * 1.16, -0.12, 0.14);
    cup.rotation.y = -s * 0.7;
    hp.add(cup);
  }
  return hp;
}

const ELBOW_Y = -0.4;

/** Weights each sleeve vertex between the upper arm (0) and the forearm (1), blending round the elbow. */
function skinSleeve(geo: THREE.BufferGeometry) {
  const pos = geo.getAttribute("position");
  const idx: number[] = [];
  const w: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.smoothstep(-pos.getY(i), -ELBOW_Y - 0.11, -ELBOW_Y + 0.11);
    idx.push(0, 1, 0, 0);
    w.push(1 - t, t, 0, 0);
  }
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(idx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(w, 4));
  return geo;
}

function buildArm(side: -1 | 1, maroon: THREE.Material, cream: THREE.Material, trim: THREE.Material) {
  const arm = new THREE.Group();
  arm.name = side < 0 ? "arm_L" : "arm_R";
  // the sleeve is one soft tube that bends at the elbow (skinned to two bones),
  // so there is no seam or crossing outline where the upper arm meets the forearm
  const shoulderBone = new THREE.Bone();
  shoulderBone.name = side < 0 ? "upperarm_L" : "upperarm_R";
  arm.add(shoulderBone);
  const elbow = new THREE.Bone();
  elbow.name = side < 0 ? "elbow_L" : "elbow_R";
  elbow.position.y = ELBOW_Y;
  shoulderBone.add(elbow);
  const sleeveGeo = lathe([
    [0.2, -0.7],
    [0.205, -0.55],
    [0.21, ELBOW_Y],
    [0.215, -0.22],
    [0.21, -0.07],
    [0.17, 0.04],
    [0.09, 0.1],
    [0, 0.115],
  ], 32);
  const skeleton = new THREE.Skeleton([shoulderBone, elbow]);
  const sleeveMesh = new THREE.SkinnedMesh(skinSleeve(sleeveGeo), maroon);
  sleeveMesh.name = "sleeve";
  const hullMesh = new THREE.SkinnedMesh(skinSleeve(hullGeometry(sleeveGeo, 0.035 * 2.1)), lineMat());
  hullMesh.name = "sleeve_outline";
  arm.add(sleeveMesh, hullMesh);
  const cuffGeo = new THREE.TorusGeometry(0.165, 0.06, 10, 24);
  cuffGeo.rotateX(Math.PI / 2);
  const cuff = part("cuff", cuffGeo, trim, 0.02);
  cuff.position.y = -0.27;
  elbow.add(cuff);
  const hand = new THREE.SphereGeometry(0.2, 28, 20);
  hand.scale(1, 0.95, 0.9);
  const handMesh = part("hand", hand, cream, 0.035);
  handMesh.position.y = -0.38;
  elbow.add(handMesh);
  const bind = () => {
    sleeveMesh.bind(skeleton);
    hullMesh.bind(skeleton);
  };
  return { arm, elbow, hand: handMesh, bind };
}

function buildLeg(side: -1 | 1, maroon: THREE.Material, cream: THREE.Material) {
  const leg = new THREE.Group();
  leg.name = side < 0 ? "leg_L" : "leg_R";
  const shin = new THREE.CapsuleGeometry(0.24, 0.12, 8, 24);
  shin.translate(0, -0.2, 0.02);
  leg.add(part("leg", shin, cream, 0.035));
  // the maroon shoe/sole: a squashed disc at the bottom that shows when sitting
  const sole = new THREE.SphereGeometry(0.27, 28, 16);
  sole.scale(1.02, 0.42, 1.1);
  const soleMesh = part("sole", sole, toon(VIBEY_COLORS.maroonDark, "shoe"), 0.035);
  soleMesh.position.set(0, -0.4, 0.04);
  leg.add(soleMesh);
  return leg;
}

const BODY_SLIM = 0.84;

export function buildVibey(): VibeyRig {
  const root = new THREE.Group();
  root.name = "Vibey";

  const maroon = toon(VIBEY_COLORS.maroon, "hoodie");
  const trim = toon(VIBEY_COLORS.maroonDark, "trim");
  const sleeve = toon(VIBEY_COLORS.maroon, "sleeve");
  const cream = toon(VIBEY_COLORS.cream, "skin");

  const hips = new THREE.Group();
  hips.name = "hips";
  hips.position.y = 0.54;
  root.add(hips);

  // legs hang from the hips
  const legL = buildLeg(-1, maroon, cream);
  const legR = buildLeg(1, maroon, cream);
  legL.position.set(-0.4, 0.02, 0);
  legR.position.set(0.4, 0.02, 0);
  hips.add(legL, legR);

  // the hoodie
  const torso = new THREE.Group();
  torso.name = "torso";
  hips.add(torso);
  const bodyGeo = lathe([
    [0.0, -0.1],
    [0.92, -0.1],
    [1.06, 0.04],
    [1.07, 0.24],
    [0.99, 0.5],
    [0.82, 0.7],
    [0.55, 0.84],
    [0.0, 0.88],
  ]);
  bodyGeo.scale(1, 1, 0.8);
  torso.add(part("hoodie", bodyGeo, maroon, 0.04));

  const hemGeo = new THREE.TorusGeometry(0.98, 0.09, 12, 48);
  hemGeo.rotateX(Math.PI / 2);
  hemGeo.scale(1, 1, 0.8);
  const hem = part("hem", hemGeo, trim, 0.025);
  hem.position.y = -0.06;
  torso.add(hem);

  // the hood, a thick collar round the neck
  const hoodGeo = new THREE.TorusGeometry(0.66, 0.25, 16, 48);
  hoodGeo.rotateX(Math.PI / 2);
  hoodGeo.scale(1.12, 1, 0.9);
  const hood = part("hood", hoodGeo, maroon, 0.035);
  hood.position.set(0, 0.8, -0.02);
  hood.rotation.x = 0.5;
  torso.add(hood);

  // drawstrings
  const strings: THREE.Object3D[] = [];
  const stringMat = toon(VIBEY_COLORS.string, "drawstring");
  for (const s of [-1, 1]) {
    const str = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.15, 0.58, 0.9),
      new THREE.Vector3(s * 0.16, 0.43, 0.87),
      new THREE.Vector3(s * 0.165, 0.28, 0.84),
    ]);
    const g = sweep(str, (t) => (t > 0.85 ? 0.055 : 0.034), 24, 10);
    const ds = part(`drawstring_${s < 0 ? "L" : "R"}`, g, stringMat, 0.018);
    strings.push(ds);
    torso.add(ds);
  }

  // pocket seam: a line on the front of the hoodie
  const surf = (u: number, y: number) => {
    // radius of the lathe at height y (rough), front side at angle u
    const r = y < 0.24 ? 1.07 : 1.07 - (y - 0.24) * 0.32;
    return new THREE.Vector3(r * Math.sin(u), y, 0.8 * r * Math.cos(u) + 0.012);
  };
  const pocket = new THREE.CatmullRomCurve3([
    surf(-0.9, -0.04),
    surf(-0.62, 0.22),
    surf(-0.45, 0.38),
    surf(-0.2, 0.4),
    surf(0.2, 0.4),
    surf(0.45, 0.38),
    surf(0.62, 0.22),
    surf(0.9, -0.04),
  ]);
  const pocketLine = new THREE.Mesh(sweep(pocket, () => 0.038, 80, 8), lineMat());
  pocketLine.name = "pocket_seam";
  torso.add(pocketLine);

  // the front of the hood: a soft roll that dips into a V where the drawstrings come out
  const collarPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 20; k++) {
    const u = -1 + (2 * k) / 20; // -1..1 across the front
    const ang = u * 1.35;
    const r = 0.78;
    const dip = 0.26 * (1 - Math.min(1, Math.abs(u) * 1.5));
    collarPts.push(new THREE.Vector3(Math.sin(ang) * r, 0.78 - dip, Math.cos(ang) * r * 0.9 + 0.04));
  }
  const collar = part("hood_front", sweep(new THREE.CatmullRomCurve3(collarPts), () => 0.15, 60, 14), maroon, 0.04);
  torso.add(collar);

  // the hoodie is a little narrower than the head, so the arms hang from its shoulders
  // instead of sinking into its sides (sticker proportions)
  for (const o of torso.children) o.scale.x *= BODY_SLIM;

  // arms
  const { arm: armL, elbow: elbowL, hand: handL, bind: bindL } = buildArm(-1, sleeve, cream, trim);
  const { arm: armR, elbow: elbowR, hand: handR, bind: bindR } = buildArm(1, sleeve, cream, trim);
  armL.position.set(-0.8, 0.48, 0.08);
  armR.position.set(0.8, 0.48, 0.08);
  torso.add(armL, armR);

  // head
  const h = buildHead();
  h.head.position.set(0, 1.64, 0.04);
  // a bigger head on the same little body reads cuter
  h.head.scale.setScalar(1.1);
  torso.add(h.head);

  // soft shadow on the ground
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: "#E9BBA8", transparent: true, opacity: 0.55, depthWrite: false }),
  );
  shadow.name = "shadow";
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.4, 0.8, 1);
  shadow.position.y = 0.002;
  root.add(shadow);

  // bind the sleeves in the rest pose, once everything is placed
  root.updateMatrixWorld(true);
  bindL();
  bindR();

  return {
    root,
    hips,
    torso,
    head: h.head,
    armL,
    armR,
    elbowL,
    elbowR,
    legL,
    legR,
    eyesOpen: h.eyesOpen,
    eyesHappy: h.eyesHappy,
    mouthCat: h.mouthCat,
    mouthOpen: h.mouthOpen,
    eyesSleep: h.eyesSleep,
    shadow,
    dress: {
      cloth: maroon,
      sleeve,
      trim,
      strings,
      pocket: pocketLine,
      hood: [hood, collar],
      band: (h.head.getObjectByName("headphones")?.children ?? []).filter(
        (c) => c.name.startsWith("band"),
      ),
      tuft: h.tuft,
      hands: [handL, handR],
    },
  };
}
