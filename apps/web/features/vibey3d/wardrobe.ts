/**
 * Vibey's wardrobe, after the second sticker sheet: outfits (cloth colour or pattern, what shows,
 * hats and extras) and the props Vibey holds in some poses. Everything is built once and switched
 * on and off, so changing clothes is instant and the GLB carries the chosen outfit.
 */
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { VibeyRig } from "./buildVibey";

// ---------- small helpers (kept local so buildVibey stays readable) ----------

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([186, 186, 186, 255, 226, 226, 226, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}
const toon = (color: string, name: string, map: THREE.Texture | null = null) => {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), map });
  m.name = name;
  return m;
};
const LINE = "#120806";
const lineMat = () => {
  const m = new THREE.MeshBasicMaterial({ color: LINE });
  m.name = "outline";
  return m;
};

function hull(geo: THREE.BufferGeometry, t: number) {
  const g = geo.clone();
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  const p = m.getAttribute("position");
  const n = m.getAttribute("normal");
  for (let i = 0; i < p.count; i++)
    p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  const idx = m.getIndex();
  if (idx) {
    const a = idx.array as Uint16Array | Uint32Array;
    for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
  }
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return m;
}

function piece(name: string, geo: THREE.BufferGeometry, mat: THREE.Material, outline = 0.05) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  if (outline > 0) {
    const h = new THREE.Mesh(hull(geo, outline), lineMat());
    h.name = `${name}_outline`;
    mesh.add(h);
  }
  return mesh;
}

function lathe(points: [number, number][], segs = 48) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(
    curve.getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)),
    segs,
  );
}

function roundedBox(w: number, h: number, d: number, r = 0.04) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -d / 2);
  return g;
}

// ---------- patterns ----------

function canvasTex(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, repeat: [number, number]) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  draw(cv.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

const knit = (base: string, rib: string) =>
  canvasTex(128, (c, s) => {
    c.fillStyle = base;
    c.fillRect(0, 0, s, s);
    c.strokeStyle = rib;
    c.lineWidth = 6;
    for (let x = 0; x <= s; x += 32) {
      for (let y = -16; y <= s; y += 32) {
        c.beginPath();
        c.moveTo(x - 12, y);
        c.lineTo(x, y + 16);
        c.lineTo(x + 12, y);
        c.stroke();
      }
    }
  }, [10, 3]);

const floral = () =>
  canvasTex(256, (c, s) => {
    c.fillStyle = "#F2884B";
    c.fillRect(0, 0, s, s);
    const flower = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#F7C948";
      c.beginPath();
      c.arc(x, y, r * 0.55, 0, Math.PI * 2);
      c.fill();
    };
    c.fillStyle = "#5E9E5A";
    for (const [x, y] of [[60, 120], [190, 40], [200, 200]]) {
      c.beginPath();
      c.ellipse(x, y, 22, 9, 0.7, 0, Math.PI * 2);
      c.fill();
    }
    flower(40, 50, 18, "#FFF6EC");
    flower(150, 110, 22, "#FFF6EC");
    flower(90, 200, 16, "#FBD3C1");
    flower(230, 160, 14, "#FFF6EC");
  }, [4, 2]);

const plaid = (a: string, b: string) =>
  canvasTex(128, (c, s) => {
    c.fillStyle = a;
    c.fillRect(0, 0, s, s);
    c.fillStyle = b;
    c.globalAlpha = 0.55;
    c.fillRect(0, 40, s, 24);
    c.fillRect(40, 0, 24, s);
    c.globalAlpha = 1;
    c.fillStyle = "#3A1214";
    c.fillRect(0, 100, s, 6);
    c.fillRect(100, 0, 6, s);
  }, [6, 2]);

function logoCanvasTex(bg: string) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  c.fillStyle = bg;
  c.fillRect(0, 0, 256, 256);
  const g = c.createLinearGradient(60, 0, 200, 0);
  g.addColorStop(0, "#7B3FE4");
  g.addColorStop(0.4, "#E2367A");
  g.addColorStop(0.75, "#F2662B");
  g.addColorStop(1, "#3F7BEA");
  c.strokeStyle = g;
  c.lineWidth = 13;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(75, 111);
  c.lineTo(93, 146);
  c.lineTo(111, 111);
  c.stroke();
  c.beginPath();
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const x = 152 + (39 * Math.cos(t)) / d;
    const y = 128 + (39 * Math.sin(t) * Math.cos(t)) / d;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- outfits ----------

export type VibeyOutfitName = "hoodie" | "explorer" | "beach" | "cozy" | "winter" | "night";

type OutfitSpec = {
  label: string;
  cloth: string;
  trim: string;
  map?: () => THREE.Texture | null;
  strings: boolean;
  pocket: boolean;
  hood: boolean;
  extras: string[];
};

export const OUTFITS: Record<VibeyOutfitName, OutfitSpec> = {
  hoodie: { label: "Maroon hoodie", cloth: "#B24747", trim: "#8E2E2F", strings: true, pocket: true, hood: true, extras: [] },
  explorer: { label: "Explorer", cloth: "#E8D9B8", trim: "#C9B48C", strings: false, pocket: false, hood: false, extras: ["bucket_hat", "satchel", "shirt_collar"] },
  beach: { label: "Beach", cloth: "#FFFFFF", trim: "#D96A33", map: floral, strings: false, pocket: false, hood: false, extras: ["sunglasses", "shirt_collar"] },
  cozy: { label: "Cozy sweater", cloth: "#FFFFFF", trim: "#E2D2BA", map: () => knit("#F3E6D3", "#E2CFB4"), strings: false, pocket: false, hood: true, extras: [] },
  winter: { label: "Winter", cloth: "#FFFFFF", trim: "#8E2E2F", map: () => knit("#B24747", "#9A3A3B"), strings: false, pocket: false, hood: false, extras: ["beanie", "scarf"] },
  night: { label: "Black hoodie", cloth: "#2E2B33", trim: "#1E1C22", strings: true, pocket: true, hood: true, extras: ["cap"] },
};

// ---------- building the extras and props ----------

function buildExtras(rig: VibeyRig) {
  const extras: Record<string, THREE.Object3D> = {};

  // explorer bucket hat, over the headphones band
  {
    const hatMat = toon("#EFE2C6", "hat");
    const g = new THREE.Group();
    g.name = "bucket_hat";
    g.add(piece("hat_crown", lathe([[1.06, 0.92], [1.02, 1.18], [0.9, 1.46], [0.6, 1.6], [0, 1.62]]), hatMat));
    g.add(piece("hat_brim", lathe([[1.0, 0.9], [1.3, 0.8], [1.52, 0.74], [1.5, 0.78], [1.3, 0.86], [1.0, 0.98]]), hatMat));
    const bandGeo = new THREE.TorusGeometry(1.03, 0.07, 10, 48);
    bandGeo.rotateX(Math.PI / 2);
    const hb = piece("hat_band", bandGeo, toon("#8A5A35", "hat_band"), 0.02);
    hb.position.y = 1.02;
    g.add(hb);
    g.rotation.x = -0.1;
    g.position.set(0, -0.14, -0.04);
    rig.head.add(g);
    extras.bucket_hat = g;
  }

  // winter beanie with a pompom
  {
    const g = new THREE.Group();
    g.name = "beanie";
    const knitTex = knit("#B24747", "#943637");
    const m = toon(knitTex ? "#FFFFFF" : "#B24747", "beanie", knitTex);
    g.add(piece("beanie_dome", lathe([[1.18, 0.78], [1.16, 1.0], [1.05, 1.3], [0.7, 1.56], [0, 1.62]]), m));
    const cuffGeo = new THREE.TorusGeometry(1.16, 0.14, 12, 56);
    cuffGeo.rotateX(Math.PI / 2);
    g.add(piece("beanie_cuff", cuffGeo, toon("#9A3A3B", "beanie_cuff"), 0.04));
    g.children[1].position.y = 0.82;
    const pom = piece("pompom", new THREE.SphereGeometry(0.24, 24, 16), toon("#FBEFE2", "pompom"), 0.04);
    pom.position.y = 1.72;
    g.add(pom);
    rig.head.add(g);
    extras.beanie = g;
  }

  // a black cap for the night look
  {
    const g = new THREE.Group();
    g.name = "cap";
    const m = toon("#2E2B33", "cap");
    g.add(piece("cap_crown", lathe([[1.1, 0.95], [0.98, 1.3], [0.65, 1.56], [0, 1.6]]), m));
    const peak = new THREE.CylinderGeometry(0.8, 0.8, 0.06, 32, 1, false, -Math.PI / 2, Math.PI);
    peak.scale(1, 1, 0.85);
    const pk = piece("cap_peak", peak, m, 0.03);
    pk.position.set(0, 0.94, 0.6);
    pk.rotation.x = 0.28;
    g.add(pk);
    rig.head.add(g);
    extras.cap = g;
  }

  // sunglasses pushed up on the head (beach)
  {
    const g = new THREE.Group();
    g.name = "sunglasses";
    const m = toon("#1C1717", "sunglasses");
    for (const s of [-1, 1]) {
      const lens = piece(`lens_${s < 0 ? "L" : "R"}`, roundedBox(0.4, 0.26, 0.05, 0.1), m, 0.02);
      lens.position.set(s * 0.25, 0, 0);
      lens.rotation.y = s * 0.18;
      g.add(lens);
    }
    const bridge = piece("bridge", new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8).rotateZ(Math.PI / 2), m, 0.01);
    bridge.position.y = 0.06;
    g.add(bridge);
    g.position.set(0, 0.62, 0.86);
    g.rotation.x = -0.75;
    rig.head.add(g);
    extras.sunglasses = g;
  }

  // a shirt collar for explorer and beach
  {
    const g = new THREE.Group();
    g.name = "shirt_collar";
    const m = rig.dress.trim;
    for (const s of [-1, 1]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(s * 0.42, 0.06);
      shape.lineTo(s * 0.16, -0.32);
      shape.lineTo(0, 0);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
      const flap = piece(`collar_${s < 0 ? "L" : "R"}`, geo, m, 0.02);
      flap.position.set(0, 0.8, 0.62);
      flap.rotation.x = -0.35;
      g.add(flap);
    }
    rig.torso.add(g);
    extras.shirt_collar = g;
  }

  // explorer satchel: strap over the right shoulder, bag on the left hip
  {
    const g = new THREE.Group();
    g.name = "satchel";
    const brown = toon("#8A5A35", "satchel");
    const strap = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.62, 0.78, -0.2),
      new THREE.Vector3(0.6, 0.8, 0.35),
      new THREE.Vector3(0.2, 0.55, 0.82),
      new THREE.Vector3(-0.45, 0.2, 0.85),
      new THREE.Vector3(-0.85, 0.05, 0.55),
    ]);
    g.add(piece("strap", new THREE.TubeGeometry(strap, 40, 0.045, 8), brown, 0.02));
    const bag = piece("bag", roundedBox(0.5, 0.42, 0.2, 0.08), brown, 0.03);
    bag.position.set(-0.95, -0.02, 0.5);
    bag.rotation.y = -0.9;
    g.add(bag);
    const logoTex = logoCanvasTex("#8A5A35");
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ map: logoTex }));
    badge.name = "bag_logo";
    badge.position.set(-0.86, 0.0, 0.62);
    badge.rotation.y = -0.9;
    g.add(badge);
    rig.torso.add(g);
    extras.satchel = g;
  }

  // winter scarf
  {
    const g = new THREE.Group();
    g.name = "scarf";
    const tex = plaid("#C24B4B", "#F3E6D3");
    const m = toon(tex ? "#FFFFFF" : "#C24B4B", "scarf", tex);
    const ring = new THREE.TorusGeometry(0.74, 0.22, 14, 48);
    ring.rotateX(Math.PI / 2);
    ring.scale(1.1, 1, 0.92);
    const r = piece("scarf_ring", ring, m, 0.04);
    r.position.y = 0.8;
    g.add(r);
    const tail = piece("scarf_tail", roundedBox(0.3, 0.62, 0.12, 0.08), m, 0.03);
    tail.position.set(-0.3, 0.42, 0.84);
    tail.rotation.set(-0.2, 0, -0.12);
    g.add(tail);
    rig.torso.add(g);
    extras.scarf = g;
  }

  for (const e of Object.values(extras)) e.visible = false;
  return extras;
}

export type VibeyPropName = "laptop" | "book" | "mug" | "map";

/** Props live on the torso, in front of the hands that hold them. */
export function buildProps(rig: VibeyRig) {
  const props: Record<VibeyPropName, THREE.Object3D> = {} as Record<VibeyPropName, THREE.Object3D>;
  const logoOn = (bg: string) => logoCanvasTex(bg);

  {
    const g = new THREE.Group();
    g.name = "prop_laptop";
    const silver = toon("#ECE9E5", "laptop");
    const base = piece("laptop_base", roundedBox(1.0, 0.68, 0.06, 0.06).rotateX(-Math.PI / 2), silver, 0.025);
    g.add(base);
    const lid = new THREE.Group();
    lid.name = "laptop_lid";
    lid.position.set(0, 0.03, -0.32);
    const screen = piece("laptop_screen", roundedBox(1.0, 0.66, 0.05, 0.06), silver, 0.025);
    screen.position.y = 0.33;
    lid.add(screen);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: logoOn("#ECE9E5") }));
    logo.name = "laptop_logo";
    logo.position.set(0, 0.33, -0.035);
    logo.rotation.y = Math.PI;
    lid.add(logo);
    lid.rotation.x = 0.25;
    g.add(lid);
    // the lid faces Vibey, so its back (with the logo) faces us
    g.rotation.y = Math.PI;
    g.position.set(0, -0.08, 1.12);
    props.laptop = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_book";
    const cover = toon("#5B3A8C", "book_cover");
    const page = toon("#FBF4E8", "book_pages");
    for (const s of [-1, 1]) {
      const half = new THREE.Group();
      half.name = `book_half_${s < 0 ? "L" : "R"}`;
      const c = piece("book_cover", roundedBox(0.42, 0.56, 0.04, 0.03), cover, 0.02);
      c.position.x = s * 0.22;
      const p = piece("book_page", roundedBox(0.38, 0.52, 0.03, 0.02), page, 0.015);
      p.position.set(s * 0.22, 0, 0.035);
      half.add(c, p);
      half.rotation.y = -s * 0.35;
      g.add(half);
    }
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ map: logoOn("#5B3A8C") }));
    logo.name = "book_logo";
    logo.position.set(0.3, 0, -0.05);
    logo.rotation.y = Math.PI;
    g.add(logo);
    // open towards Vibey's face; the cover with the logo faces us
    g.rotation.set(-0.55, Math.PI, 0);
    g.position.set(0, 0.32, 0.98);
    props.book = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_mug";
    const tex = logoOn("#FBF4E8");
    const mugMat = toon(tex ? "#FFFFFF" : "#FBF4E8", "mug", tex);
    const body = piece("mug_body", new THREE.CylinderGeometry(0.17, 0.16, 0.32, 28), mugMat, 0.025);
    g.add(body);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), toon("#6B3E26", "coffee"));
    coffee.name = "coffee";
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.155;
    g.add(coffee);
    const handle = piece("mug_handle", new THREE.TorusGeometry(0.09, 0.03, 8, 16, Math.PI), mugMat, 0.015);
    handle.rotation.z = -Math.PI / 2;
    handle.position.x = 0.17;
    g.add(handle);
    g.rotation.y = -Math.PI / 2 + 0.3;
    g.scale.setScalar(1.35);
    g.position.set(0, 0.46, 0.96);
    props.mug = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_map";
    const tex = logoOn("#F6EBD3");
    const paper = toon(tex ? "#FFFFFF" : "#F6EBD3", "map", tex);
    const plain = toon("#F6EBD3", "map_side");
    for (const [i, x] of [-0.34, 0, 0.34].entries()) {
      const panel = piece(`map_panel_${i}`, roundedBox(0.34, 0.5, 0.02, 0.01), i === 1 ? paper : plain, 0.015);
      panel.position.set(x, 0, Math.abs(x) * -0.3);
      panel.rotation.y = x === 0 ? 0 : -Math.sign(x) * 0.3;
      g.add(panel);
    }
    g.rotation.set(-0.25, 0, 0);
    g.position.set(0, 0.46, 0.98);
    props.map = g;
  }
  for (const p of Object.values(props)) {
    p.visible = false;
    rig.torso.add(p);
  }
  return props;
}

/** Dresses Vibey. Returns a function that switches outfits. */
export function buildWardrobe(rig: VibeyRig) {
  const extras = buildExtras(rig);
  const maps = new Map<VibeyOutfitName, THREE.Texture | null>();
  return (name: VibeyOutfitName) => {
    const o = OUTFITS[name];
    if (!maps.has(name)) maps.set(name, o.map?.() ?? null);
    const map = maps.get(name) ?? null;
    rig.dress.cloth.map = map;
    rig.dress.cloth.color.set(map ? "#FFFFFF" : o.cloth);
    rig.dress.cloth.needsUpdate = true;
    rig.dress.trim.color.set(o.trim);
    for (const s of rig.dress.strings) s.visible = o.strings;
    rig.dress.pocket.visible = o.pocket;
    for (const h of rig.dress.hood) h.visible = o.hood;
    const hat = o.extras.some((e) => e === "bucket_hat" || e === "beanie" || e === "cap");
    for (const b of rig.dress.band) b.visible = !hat;
    rig.dress.tuft.visible = !hat;
    for (const [k, e] of Object.entries(extras)) e.visible = o.extras.includes(k);
  };
}
