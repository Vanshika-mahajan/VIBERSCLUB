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
  cream: "#FCEFDF",
  maroon: "#8E2F2E",
  maroonDark: "#6F2223",
  band: "#A23B39",
  line: "#3A1A12",
  blush: "#F5B3AE",
  string: "#FFF8EE",
};

export type VibeyRig = {
  root: THREE.Group;
  /** moves up and down for breathing and sitting */
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  elbowL: THREE.Group;
  elbowR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  eyesOpen: THREE.Group;
  eyesHappy: THREE.Group;
  mouthCat: THREE.Object3D;
  mouthOpen: THREE.Object3D;
  shadow: THREE.Mesh;
};

// ---------- materials ----------

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  // three tones: shadow, mid, lit. Soft like the sticker shading.
  const data = new Uint8Array([196, 196, 196, 255, 232, 232, 232, 255, 255, 255, 255, 255]);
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
    const hull = new THREE.Mesh(hullGeometry(geo, outline), lineMat());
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

// ---------- the head ellipsoid, for placing the face on its surface ----------

const HEAD = { a: 1.12, b: 0.94, c: 1.0 };

/** Point on the front of the head at (x, y), plus the surface normal there. */
function onHead(x: number, y: number, lift = 0) {
  const { a, b, c } = HEAD;
  const zz = 1 - (x / a) ** 2 - (y / b) ** 2;
  const z = c * Math.sqrt(Math.max(zz, 0.0001));
  const normal = new THREE.Vector3(x / (a * a), y / (b * b), z / (c * c)).normalize();
  return { pos: new THREE.Vector3(x, y, z).addScaledVector(normal, lift), normal };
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

function placeOnHead(obj: THREE.Object3D, x: number, y: number, lift = 0) {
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

function buildHead(): Omit<VibeyRig, "root" | "hips" | "torso" | "armL" | "armR" | "elbowL" | "elbowR" | "legL" | "legR" | "shadow"> & { head: THREE.Group } {
  const head = new THREE.Group();
  head.name = "head";

  const cream = toon(VIBEY_COLORS.cream, "cream");
  const skullGeo = new THREE.SphereGeometry(1, 64, 48);
  skullGeo.scale(HEAD.a, HEAD.b, HEAD.c);
  head.add(part("skull", skullGeo, cream, 0.045));

  // the curl: a soft-serve tuft rising from the crown and tipping over to the right
  const curl = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.8, 0.22),
    new THREE.Vector3(0.02, 1.0, 0.22),
    new THREE.Vector3(0.12, 1.12, 0.2),
    new THREE.Vector3(0.26, 1.12, 0.18),
    new THREE.Vector3(0.33, 1.03, 0.16),
  ]);
  head.add(part("curl", sweep(curl, (t) => 0.2 * (1 - t) ** 0.9 + 0.025, 48, 18), cream, 0.04));

  // eyes: tall black ovals
  const eyesOpen = new THREE.Group();
  eyesOpen.name = "eyes_open";
  const eyeGeo = new THREE.SphereGeometry(0.085, 24, 16);
  eyeGeo.scale(0.9, 1.2, 0.35);
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#1E1210" });
  eyeMat.name = "eye";
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.name = s < 0 ? "eye_L" : "eye_R";
    placeOnHead(eye, s * 0.4, -0.06, 0.0);
    eyesOpen.add(eye);
  }
  head.add(eyesOpen);

  // happy closed eyes ^ ^ for cheering
  const eyesHappy = new THREE.Group();
  eyesHappy.name = "eyes_happy";
  for (const s of [-1, 1]) {
    eyesHappy.add(
      faceLine(`eye_happy_${s < 0 ? "L" : "R"}`, [
        [s * 0.4 - 0.1, -0.09],
        [s * 0.4, 0.0],
        [s * 0.4 + 0.1, -0.09],
      ], 0.026),
    );
  }
  eyesHappy.visible = false;
  head.add(eyesHappy);

  // the ":3" mouth
  const mouthCat = faceLine("mouth_cat", [
    [-0.12, -0.17],
    [-0.09, -0.215],
    [-0.04, -0.215],
    [0, -0.18],
    [0.04, -0.215],
    [0.09, -0.215],
    [0.12, -0.17],
  ], 0.02);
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
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), blushMat);
    blush.name = s < 0 ? "blush_L" : "blush_R";
    placeOnHead(blush, s * 0.64, -0.2, 0.018);
    head.add(blush);
  }

  head.add(buildHeadphones());
  return { head, eyesOpen, eyesHappy, mouthCat, mouthOpen };
}

function buildHeadphones() {
  const hp = new THREE.Group();
  hp.name = "headphones";
  const band = toon(VIBEY_COLORS.band, "headphone_band");
  const housing = toon(VIBEY_COLORS.maroon, "headphone_cup");
  const face = toon(VIBEY_COLORS.cream, "headphone_face", logoTexture());

  // band over the top, flat and wide
  const bandGeo = new THREE.TorusGeometry(1, 0.1, 18, 80, Math.PI * 0.86);
  bandGeo.rotateZ(Math.PI * 0.07);
  bandGeo.scale(1.25, 1.1, 1.9);
  const bandMesh = part("band", bandGeo, band, 0.035);
  bandMesh.position.set(0, -0.02, -0.12);
  hp.add(bandMesh);

  // sliders where the band meets the cups
  for (const s of [-1, 1]) {
    const slider = part(`slider_${s < 0 ? "L" : "R"}`, new THREE.CapsuleGeometry(0.11, 0.16, 6, 16), housing, 0.03);
    slider.position.set(s * 1.2, 0.3, -0.12);
    slider.rotation.z = s * 0.25;
    slider.scale.set(1, 1, 1.5);
    hp.add(slider);
  }

  for (const s of [-1, 1]) {
    const cup = new THREE.Group();
    cup.name = s < 0 ? "earcup_L" : "earcup_R";
    // a rounded puck along the x axis
    const puck = lathe([
      [0.0, -0.2],
      [0.5, -0.2],
      [0.6, -0.14],
      [0.62, 0.0],
      [0.58, 0.14],
      [0.5, 0.19],
      [0.0, 0.19],
    ]);
    puck.rotateZ(-s * Math.PI / 2);
    cup.add(part("cup", puck, housing, 0.035));
    // the cream outer face, gently domed, with the logo facing out
    const faceGeo = new THREE.SphereGeometry(0.5, 48, 16, 0, Math.PI * 2, 0, 0.55);
    faceGeo.translate(0, -0.5 * Math.cos(0.55), 0);
    faceGeo.scale(1, 0.9, 1);
    // planar uv from x/z so the logo is not stretched round the dome
    const uv = faceGeo.getAttribute("uv");
    const pos = faceGeo.getAttribute("position");
    const rimR = 0.5 * Math.sin(0.55);
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, 0.5 + (pos.getX(i) / rimR) * 0.5 * (s < 0 ? -1 : 1) * -1, 0.5 + (pos.getZ(i) / rimR) * 0.5 * s);
    }
    faceGeo.scale(0.48 / rimR, 1, 0.48 / rimR);
    faceGeo.rotateZ(-s * Math.PI / 2);
    // as the dome turns sideways its +z becomes the logo's up; rotate so the logo reads upright
    faceGeo.rotateX(Math.PI / 2 * -s);
    const faceMesh = part("cup_face", faceGeo, face, 0);
    faceMesh.position.x = s * 0.17;
    cup.add(faceMesh);
    cup.position.set(s * 1.1, -0.08, 0.1);
    cup.rotation.y = -s * 0.55;
    hp.add(cup);
  }
  return hp;
}

function buildArm(side: -1 | 1, maroon: THREE.Material, cream: THREE.Material) {
  const arm = new THREE.Group();
  arm.name = side < 0 ? "arm_L" : "arm_R";
  const upper = new THREE.CapsuleGeometry(0.19, 0.3, 8, 20);
  upper.translate(0, -0.24, 0);
  arm.add(part("sleeve_upper", upper, maroon, 0.035));
  const elbow = new THREE.Group();
  elbow.name = side < 0 ? "elbow_L" : "elbow_R";
  elbow.position.y = -0.44;
  const lower = new THREE.CapsuleGeometry(0.185, 0.14, 8, 20);
  lower.translate(0, -0.12, 0);
  elbow.add(part("sleeve_lower", lower, maroon, 0.035));
  const cuffGeo = new THREE.TorusGeometry(0.15, 0.06, 10, 24);
  cuffGeo.rotateX(Math.PI / 2);
  const cuff = part("cuff", cuffGeo, toon(VIBEY_COLORS.maroonDark, "cuff"), 0.02);
  cuff.position.y = -0.3;
  elbow.add(cuff);
  const hand = new THREE.SphereGeometry(0.19, 28, 20);
  hand.scale(1, 0.95, 0.9);
  const handMesh = part("hand", hand, cream, 0.035);
  handMesh.position.y = -0.42;
  elbow.add(handMesh);
  arm.add(elbow);
  return { arm, elbow };
}

function buildLeg(side: -1 | 1, maroon: THREE.Material, cream: THREE.Material) {
  const leg = new THREE.Group();
  leg.name = side < 0 ? "leg_L" : "leg_R";
  const shin = new THREE.CapsuleGeometry(0.24, 0.12, 8, 24);
  shin.translate(0, -0.2, 0.02);
  leg.add(part("leg", shin, cream, 0.035));
  // the maroon shoe/sole: a squashed disc at the bottom that shows when sitting
  const sole = new THREE.SphereGeometry(0.27, 28, 16);
  sole.scale(1, 0.45, 1.08);
  const soleMesh = part("sole", sole, maroon, 0.035);
  soleMesh.position.set(0, -0.4, 0.04);
  leg.add(soleMesh);
  return leg;
}

export function buildVibey(): VibeyRig {
  const root = new THREE.Group();
  root.name = "Vibey";

  const maroon = toon(VIBEY_COLORS.maroon, "hoodie");
  const cream = toon(VIBEY_COLORS.cream, "skin");

  const hips = new THREE.Group();
  hips.name = "hips";
  hips.position.y = 0.5;
  root.add(hips);

  // legs hang from the hips
  const legL = buildLeg(-1, maroon, cream);
  const legR = buildLeg(1, maroon, cream);
  legL.position.set(-0.33, 0.02, 0);
  legR.position.set(0.33, 0.02, 0);
  hips.add(legL, legR);

  // the hoodie
  const torso = new THREE.Group();
  torso.name = "torso";
  hips.add(torso);
  const bodyGeo = lathe([
    [0.0, -0.12],
    [0.66, -0.12],
    [0.82, 0.0],
    [0.84, 0.3],
    [0.76, 0.62],
    [0.6, 0.86],
    [0.38, 0.98],
    [0.0, 1.0],
  ]);
  bodyGeo.scale(1, 1, 0.82);
  torso.add(part("hoodie", bodyGeo, maroon, 0.04));

  const hemGeo = new THREE.TorusGeometry(0.74, 0.08, 12, 48);
  hemGeo.rotateX(Math.PI / 2);
  hemGeo.scale(1, 1, 0.82);
  const hem = part("hem", hemGeo, toon(VIBEY_COLORS.maroonDark, "hem"), 0.025);
  hem.position.y = -0.06;
  torso.add(hem);

  // the hood, a thick collar round the neck
  const hoodGeo = new THREE.TorusGeometry(0.56, 0.2, 16, 48);
  hoodGeo.rotateX(Math.PI / 2);
  hoodGeo.scale(1.05, 1, 0.85);
  const hood = part("hood", hoodGeo, maroon, 0.035);
  hood.position.set(0, 0.86, -0.04);
  hood.rotation.x = -0.18;
  torso.add(hood);

  // drawstrings
  const stringMat = toon(VIBEY_COLORS.string, "drawstring");
  for (const s of [-1, 1]) {
    const str = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.14, 0.86, 0.56),
      new THREE.Vector3(s * 0.15, 0.72, 0.64),
      new THREE.Vector3(s * 0.155, 0.6, 0.67),
    ]);
    const g = sweep(str, (t) => (t > 0.82 ? 0.05 : 0.032), 24, 10);
    torso.add(part(`drawstring_${s < 0 ? "L" : "R"}`, g, stringMat, 0.018));
  }

  // pocket seam: a line on the front of the hoodie
  const surf = (u: number, y: number) => {
    // radius of the lathe at height y (rough), front side at angle u
    const r = y < 0.3 ? 0.84 : 0.84 - (y - 0.3) * 0.25;
    return new THREE.Vector3(r * Math.sin(u), y, 0.82 * r * Math.cos(u) + 0.012);
  };
  const pocket = new THREE.CatmullRomCurve3([
    surf(-0.75, 0.05),
    surf(-0.62, 0.3),
    surf(-0.3, 0.42),
    surf(0.3, 0.42),
    surf(0.62, 0.3),
    surf(0.75, 0.05),
  ]);
  const pocketLine = new THREE.Mesh(sweep(pocket, () => 0.02, 60, 8), lineMat());
  pocketLine.name = "pocket_seam";
  torso.add(pocketLine);

  // arms
  const { arm: armL, elbow: elbowL } = buildArm(-1, maroon, cream);
  const { arm: armR, elbow: elbowR } = buildArm(1, maroon, cream);
  armL.position.set(-0.6, 0.74, 0.08);
  armR.position.set(0.6, 0.74, 0.08);
  torso.add(armL, armR);

  // head
  const h = buildHead();
  h.head.position.set(0, 1.62, 0.04);
  torso.add(h.head);

  // soft shadow on the ground
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: "#E9BBA8", transparent: true, opacity: 0.55, depthWrite: false }),
  );
  shadow.name = "shadow";
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.25, 0.75, 1);
  shadow.position.y = 0.002;
  root.add(shadow);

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
    shadow,
  };
}
