/**
 * Vibey's wardrobe, after the second sticker sheet: outfits (cloth colour or pattern, what shows,
 * hats and extras) and the props Vibey holds in some poses. Everything is built once and switched
 * on and off, so changing clothes is instant and the GLB carries the chosen outfit.
 */
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { placeOnHead, type VibeyRig } from "./buildVibey";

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

const stripes = (a: string, b: string) =>
  canvasTex(64, (c, s) => {
    c.fillStyle = a;
    c.fillRect(0, 0, s, s);
    c.fillStyle = b;
    c.fillRect(0, 0, s, s / 2);
  }, [1, 7]);

const floral = () =>
  canvasTex(256, (c, s) => {
    c.fillStyle = "#4FA3A5";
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
    c.fillStyle = "#2F7A5A";
    for (const [x, y] of [[60, 120], [190, 40], [200, 200]]) {
      c.beginPath();
      c.ellipse(x, y, 24, 10, 0.7, 0, Math.PI * 2);
      c.fill();
    }
    flower(40, 50, 18, "#FFF6EC");
    flower(150, 110, 22, "#F2884B");
    flower(90, 200, 16, "#FFF6EC");
    flower(230, 160, 14, "#F2884B");
  }, [4, 2]);

// the Kullu weave: rows of bright diamonds between stripes
const kullu = (bg: string) =>
  canvasTex(128, (c, s) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, s, s);
    const cols = ["#E2524A", "#F2C94C", "#4F86C6", "#5E9E5A"];
    c.fillStyle = "#E2524A";
    c.fillRect(0, 8, s, 10);
    c.fillRect(0, s - 18, s, 10);
    for (let k = 0; k < 4; k++) {
      c.fillStyle = cols[k];
      const x = 16 + k * 32;
      c.beginPath();
      c.moveTo(x, 40);
      c.lineTo(x + 14, 64);
      c.lineTo(x, 88);
      c.lineTo(x - 14, 64);
      c.closePath();
      c.fill();
    }
  }, [6, 1]);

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

export type VibeyOutfitName =
  | "hoodie"
  | "cozy"
  | "winter"
  | "kullu"
  | "campfire"
  | "cafe"
  | "biker"
  | "date"
  | "tee"
  | "straw"
  | "kurta";

type OutfitSpec = {
  label: string;
  cloth: string;
  /** sleeves, when they differ from the body */
  sleeve?: string;
  trim: string;
  map?: () => THREE.Texture | null;
  strings: boolean;
  pocket: boolean;
  hood: boolean;
  extras: string[];
  /** short sleeves: the sleeve shows this colour at the shoulder, then bare arm */
  shortSleeve?: string;
};

export const OUTFITS: Record<VibeyOutfitName, OutfitSpec> = {
  hoodie: { label: "Maroon hoodie", cloth: "#B24747", trim: "#8E2E2F", strings: true, pocket: true, hood: true, extras: [] },
  cozy: { label: "Cozy sweater", cloth: "#FFFFFF", trim: "#E2D2BA", map: () => knit("#F3E6D3", "#E2CFB4"), strings: false, pocket: false, hood: true, extras: [] },
  kullu: { label: "Kullu cap", cloth: "#B24747", trim: "#8E2E2F", strings: false, pocket: true, hood: false, extras: ["kullu_topi", "shawl"] },
  campfire: { label: "Campfire", cloth: "#FFFFFF", trim: "#7E2420", map: () => plaid("#C23B32", "#2A1B1B"), strings: false, pocket: false, hood: false, extras: ["flannel_collar"] },
  cafe: { label: "Café host", cloth: "#F2ECE1", trim: "#D8CDBB", strings: false, pocket: false, hood: false, extras: ["apron", "barista_cap"] },
  biker: { label: "Biker", cloth: "#2E2B30", trim: "#1C1A1E", strings: false, pocket: false, hood: false, extras: ["jacket", "goggles"] },
  date: { label: "Date night", cloth: "#2C3550", trim: "#1E2538", strings: false, pocket: false, hood: false, extras: ["blazer"] },
  tee: { label: "Summer tee", cloth: "#FFFFFF", trim: "#F2884B", map: () => stripes("#FFF8EC", "#F2884B"), strings: false, pocket: false, hood: false, extras: ["sunglasses"], shortSleeve: "#F2884B" },
  straw: { label: "Straw hat", cloth: "#FFFFFF", trim: "#2F7A5A", map: floral, strings: false, pocket: false, hood: false, extras: ["straw_hat", "shirt_collar"], shortSleeve: "#4FA3A5" },
  kurta: { label: "Linen kurta", cloth: "#BFE0D3", trim: "#93C3B0", strings: false, pocket: false, hood: false, extras: ["kurta"], shortSleeve: "#BFE0D3" },
  winter: { label: "Winter", cloth: "#FFFFFF", trim: "#8E2E2F", map: () => knit("#B24747", "#9A3A3B"), strings: false, pocket: false, hood: false, extras: ["beanie", "scarf"] },
};

// ---------- building the extras and props ----------

function buildExtras(rig: VibeyRig) {
  const extras: Record<string, THREE.Object3D> = {};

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

  // the logo on the front of each hat, as in the sticker sheet
  const hatLogo = (parent: THREE.Object3D, bg: string, pos: [number, number, number], tilt: number, size = 0.36) => {
    const tex = logoCanvasTex(bg);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.6), new THREE.MeshBasicMaterial({ map: tex }));
    m.name = `${parent.name}_logo`;
    if (tex) {
      tex.repeat.set(1, 0.6);
      tex.offset.set(0, 0.2);
    }
    m.position.set(...pos);
    m.rotation.x = tilt;
    parent.add(m);
  };
  hatLogo(extras.beanie, "#9A3A3B", [0, 0.84, 1.315], -0.1);

  // Kullu topi: a round flat-topped cap with the woven band at the front
  {
    const g = new THREE.Group();
    g.name = "kullu_topi";
    g.add(piece("topi_crown", lathe([[1.15, 0.76], [1.15, 1.08], [1.08, 1.24], [0.6, 1.3], [0, 1.3]]), toon("#2F5D46", "topi")));
    const tex = kullu("#2F5D46");
    const bandGeo = new THREE.CylinderGeometry(1.165, 1.165, 0.24, 56, 1, true);
    const band = new THREE.Mesh(bandGeo, toon(tex ? "#FFFFFF" : "#E2524A", "topi_band", tex));
    band.name = "topi_band";
    band.position.y = 0.9;
    g.add(band);
    g.rotation.x = -0.08;
    g.position.y = -0.05;
    rig.head.add(g);
    extras.kullu_topi = g;
  }
  // Kullu shawl over the shoulders, one end hanging in front
  {
    const g = new THREE.Group();
    g.name = "shawl";
    const tex = kullu("#F1E6D2");
    const m = toon(tex ? "#FFFFFF" : "#F1E6D2", "shawl", tex);
    const drape = new THREE.TorusGeometry(0.72, 0.2, 14, 48);
    drape.rotateX(Math.PI / 2);
    drape.scale(1.18, 0.75, 1.02);
    const d = piece("shawl_drape", drape, m, 0.035);
    d.position.y = 0.7;
    g.add(d);
    const end = piece("shawl_end", roundedBox(0.36, 0.7, 0.08, 0.06), m, 0.03);
    end.position.set(0.32, 0.36, 0.78);
    end.rotation.set(-0.22, 0, 0.1);
    g.add(end);
    rig.torso.add(g);
    extras.shawl = g;
  }
  // flannel shirt collar
  {
    const g = new THREE.Group();
    g.name = "flannel_collar";
    const m = toon("#9E2E28", "flannel_collar");
    for (const sd of [-1, 1]) {
      const flap = piece(`collar_${sd < 0 ? "L" : "R"}`, new THREE.ConeGeometry(0.17, 0.32, 3).rotateZ(Math.PI).scale(1, 1, 0.25), m, 0.02);
      flap.position.set(sd * 0.17, 0.74, 0.66);
      flap.rotation.set(-0.5, 0, sd * 0.35);
      g.add(flap);
    }
    rig.torso.add(g);
    extras.flannel_collar = g;
  }
  // café apron with the logo, tied at the neck
  {
    const g = new THREE.Group();
    g.name = "apron";
    const m = toon("#6B4A35", "apron");
    const front = new THREE.CylinderGeometry(0.99, 0.99, 0.62, 40, 1, true, -0.55, 1.1);
    const f = piece("apron_front", front, m, 0.02);
    f.scale.set(0.84 * 1.015, 1, 0.8 * 1.03);
    f.position.y = 0.22;
    g.add(f);
    const bib = piece("apron_bib", roundedBox(0.5, 0.3, 0.03, 0.05), m, 0.02);
    bib.position.set(0, 0.6, 0.73);
    bib.rotation.x = -0.32;
    g.add(bib);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ map: logoCanvasTex("#6B4A35") }));
    logo.name = "apron_logo";
    logo.position.set(0, 0.6, 0.77);
    logo.rotation.x = -0.32;
    g.add(logo);
    for (const sd of [-1, 1]) {
      const strap = piece("apron_strap", new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), m, 0.01);
      strap.position.set(sd * 0.27, 0.8, 0.58);
      strap.rotation.set(-0.7, 0, sd * 0.35);
      g.add(strap);
    }
    rig.torso.add(g);
    extras.apron = g;
  }
  // barista flat cap with a short peak
  {
    const g = new THREE.Group();
    g.name = "barista_cap";
    const m = toon("#6B4A35", "barista_cap");
    g.add(piece("barista_crown", lathe([[1.12, 0.92], [1.05, 1.2], [0.7, 1.4], [0, 1.44]]), m));
    const peak = new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32, 1, false, -Math.PI / 2, Math.PI);
    peak.scale(1, 1, 0.8);
    const pk = piece("barista_peak", peak, m, 0.02);
    pk.position.set(0, 0.97, 0.72);
    pk.rotation.x = 0.22;
    g.add(pk);
    rig.head.add(g);
    extras.barista_cap = g;
    hatLogo(g, "#6B4A35", [0, 1.18, 1.0], -0.5, 0.3);
  }
  // biker jacket details: a zip, lapels and a belt line
  {
    const g = new THREE.Group();
    g.name = "jacket";
    const metal = toon("#C9CED6", "zip");
    const zip = piece("jacket_zip", new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), metal, 0.01);
    zip.position.set(0.08, 0.38, 0.8);
    zip.rotation.x = -0.12;
    g.add(zip);
    const pull = piece("jacket_pull", roundedBox(0.05, 0.1, 0.02, 0.01), metal, 0.008);
    pull.position.set(0.08, 0.6, 0.79);
    g.add(pull);
    const lapelM = toon("#3A373D", "lapel");
    for (const sd of [-1, 1]) {
      const lapel = piece("jacket_lapel", new THREE.ConeGeometry(0.2, 0.4, 3).rotateZ(Math.PI).scale(1, 1, 0.22), lapelM, 0.02);
      lapel.position.set(sd * 0.2, 0.66, 0.68);
      lapel.rotation.set(-0.45, 0, sd * 0.3);
      g.add(lapel);
    }
    rig.torso.add(g);
    extras.jacket = g;
  }
  // date night: white shirt front, lapels, a red bow tie and a pocket square
  {
    const g = new THREE.Group();
    g.name = "blazer";
    const shirt = piece("shirt_front", new THREE.ConeGeometry(0.4, 0.5, 3).rotateZ(Math.PI).scale(1, 1, 0.2), toon("#FBF7F0", "shirt"), 0.02);
    shirt.position.set(0, 0.6, 0.7);
    shirt.rotation.x = -0.38;
    g.add(shirt);
    const lapelM = toon("#232B44", "blazer_lapel");
    for (const sd of [-1, 1]) {
      const lapel = piece("blazer_lapel", new THREE.ConeGeometry(0.18, 0.5, 3).rotateZ(Math.PI).scale(1, 1, 0.22), lapelM, 0.02);
      lapel.position.set(sd * 0.32, 0.55, 0.69);
      lapel.rotation.set(-0.4, 0, sd * 0.45);
      g.add(lapel);
    }
    const red = toon("#C8323A", "bow_tie");
    const bow = new THREE.Group();
    bow.name = "bow_tie";
    for (const sd of [-1, 1]) {
      const wing = piece("bow_wing", new THREE.ConeGeometry(0.1, 0.18, 4).rotateZ((sd * Math.PI) / 2).scale(1, 1, 0.45), red, 0.015);
      wing.position.x = sd * 0.09;
      bow.add(wing);
    }
    bow.add(piece("bow_knot", new THREE.SphereGeometry(0.05, 12, 10), red, 0.012));
    bow.position.set(0, 0.76, 0.66);
    bow.rotation.x = -0.45;
    g.add(bow);
    const square = piece("pocket_square", new THREE.ConeGeometry(0.08, 0.1, 3).scale(1, 1, 0.3), red, 0.012);
    square.position.set(0.42, 0.5, 0.7);
    square.rotation.set(-0.3, 0.45, 0);
    g.add(square);
    const btnM = toon("#C9A96E", "blazer_button");
    for (let k = 0; k < 2; k++) {
      const b = piece("blazer_button", new THREE.SphereGeometry(0.035, 10, 8), btnM, 0.01);
      b.position.set(0.02, 0.26 - k * 0.16, 0.81);
      g.add(b);
    }
    rig.torso.add(g);
    extras.blazer = g;
  }
  // summer sunglasses pushed up on the head
  {
    const g = new THREE.Group();
    g.name = "sunglasses";
    const frame = toon("#1E1C22", "sunglasses");
    for (const sd of [-1, 1]) {
      const lens = new THREE.Group();
      lens.name = `shade_${sd < 0 ? "L" : "R"}`;
      lens.add(piece("shade_lens", new THREE.CylinderGeometry(0.2, 0.2, 0.04, 28).rotateX(Math.PI / 2).scale(1.15, 0.85, 1), frame, 0.015));
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: "#5A5F6A" }));
      glint.name = "shade_glint";
      glint.position.set(-0.07, 0.05, 0.025);
      lens.add(glint);
      placeOnHead(lens, sd * 0.3, 0.62, 0.04);
      g.add(lens);
    }
    const bridge = new THREE.Group();
    bridge.name = "shade_bridge";
    bridge.add(piece("shade_bridge_bar", new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8).rotateZ(Math.PI / 2), frame, 0.01));
    placeOnHead(bridge, 0, 0.66, 0.05);
    g.add(bridge);
    rig.head.add(g);
    extras.sunglasses = g;
  }
  // straw sun hat with a red ribbon
  {
    const g = new THREE.Group();
    g.name = "straw_hat";
    const m = toon("#E6C98A", "straw");
    g.add(piece("straw_crown", lathe([[1.08, 0.9], [1.04, 1.18], [0.9, 1.42], [0.55, 1.52], [0, 1.54]]), m));
    g.add(piece("straw_brim", lathe([[1.0, 0.86], [1.35, 0.8], [1.68, 0.74], [1.66, 0.79], [1.34, 0.88], [1.0, 1.0]]), m));
    const ribbonGeo = new THREE.TorusGeometry(1.06, 0.075, 10, 48);
    ribbonGeo.rotateX(Math.PI / 2);
    const rb = piece("straw_ribbon", ribbonGeo, toon("#E2524A", "straw_ribbon"), 0.02);
    rb.position.y = 1.0;
    g.add(rb);
    g.rotation.x = -0.1;
    g.position.set(0, -0.14, -0.04);
    rig.head.add(g);
    extras.straw_hat = g;
    hatLogo(g, "#E6C98A", [0, 1.3, 0.985], -0.42);
  }
  // a camp collar for the summer shirt
  {
    const g = new THREE.Group();
    g.name = "shirt_collar";
    const m = toon("#3E8E8F", "shirt_collar");
    for (const sd of [-1, 1]) {
      const flap = piece(`shirt_collar_${sd < 0 ? "L" : "R"}`, new THREE.ConeGeometry(0.2, 0.34, 3).rotateZ(Math.PI).scale(1, 1, 0.25), m, 0.02);
      flap.position.set(sd * 0.2, 0.73, 0.66);
      flap.rotation.set(-0.5, 0, sd * 0.4);
      g.add(flap);
    }
    rig.torso.add(g);
    extras.shirt_collar = g;
  }
  // linen kurta: a mandarin collar and a buttoned placket
  {
    const g = new THREE.Group();
    g.name = "kurta";
    const m = toon("#93C3B0", "kurta_trim");
    const collar = new THREE.TorusGeometry(0.56, 0.06, 10, 40, Math.PI * 1.6);
    collar.rotateX(Math.PI / 2);
    collar.rotateY(-Math.PI * 0.3);
    const c = piece("kurta_collar", collar, m, 0.02);
    c.scale.set(1.05, 1, 0.95);
    c.position.y = 0.8;
    g.add(c);
    const placket = piece("kurta_placket", roundedBox(0.14, 0.5, 0.03, 0.03), m, 0.015);
    placket.position.set(0, 0.52, 0.76);
    placket.rotation.x = -0.25;
    g.add(placket);
    const btn = toon("#B8A47E", "kurta_button");
    for (let k = 0; k < 3; k++) {
      const b = piece("kurta_button", new THREE.SphereGeometry(0.028, 10, 8), btn, 0.008);
      b.position.set(0, 0.7 - k * 0.14, 0.81 - k * 0.0);
      b.position.z = 0.73 + k * 0.035 + 0.03;
      g.add(b);
    }
    rig.torso.add(g);
    extras.kurta = g;
  }
  // riding goggles pushed up on the forehead
  {
    const g = new THREE.Group();
    g.name = "goggles";
    const strap = new THREE.TorusGeometry(1.2, 0.06, 8, 64);
    strap.rotateX(Math.PI / 2);
    const st = piece("goggle_strap", strap, toon("#3A2A22", "goggle_strap"), 0.02);
    st.position.y = 0.5;
    st.rotation.x = -0.18;
    g.add(st);
    for (const sd of [-1, 1]) {
      const lens = new THREE.Group();
      lens.name = `goggle_${sd < 0 ? "L" : "R"}`;
      lens.add(piece("goggle_rim", new THREE.TorusGeometry(0.19, 0.06, 10, 28), toon("#8A6A3A", "goggle_rim"), 0.02));
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: "#7FB6D8" }));
      glass.name = "goggle_glass";
      glass.position.z = 0.02;
      lens.add(glass);
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }));
      glint.name = "goggle_glint";
      glint.position.set(-0.06, 0.06, 0.03);
      lens.add(glint);
      placeOnHead(lens, sd * 0.3, 0.55, 0.06);
      g.add(lens);
    }
    rig.head.add(g);
    extras.goggles = g;
  }


  for (const e of Object.values(extras)) e.visible = false;
  return extras;
}

export type VibeyPropName = "laptop" | "book" | "mug" | "map" | "camera" | "coconut" | "paint" | "diploma" | "bedtime" | "marshmallow";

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
    g.position.set(0, -0.01, 0.98);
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
      half.rotation.y = -s * 0.22;
      g.add(half);
    }
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ map: logoOn("#5B3A8C") }));
    logo.name = "book_logo";
    logo.position.set(0.3, 0, -0.05);
    logo.rotation.y = Math.PI;
    g.add(logo);
    // open towards Vibey's face; the cover with the logo faces us
    g.rotation.set(-0.15, Math.PI, 0);
    g.scale.setScalar(1.1);
    g.position.set(0, 0.46, 1.0);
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
    g.position.set(0, 0.48, 0.86);
    props.mug = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_map";
    const plain = toon("#F6EBD3", "map_side");
    // a little trail map drawn across the three panels: hills, a lake, a dashed path and a red pin
    const drawPanel = (i: number) =>
      canvasTex(128, (c, sz) => {
        c.fillStyle = "#F6EBD3";
        c.fillRect(0, 0, sz, sz);
        c.lineWidth = 5;
        if (i === 0) {
          c.fillStyle = "#A9C98A";
          c.beginPath();
          c.ellipse(46, 40, 34, 22, 0.3, 0, Math.PI * 2);
          c.fill();
        }
        if (i === 2) {
          c.fillStyle = "#8EBBDD";
          c.beginPath();
          c.ellipse(70, 92, 36, 20, -0.2, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#9C8B7A";
          c.beginPath();
          c.moveTo(40, 52);
          c.lineTo(68, 12);
          c.lineTo(96, 52);
          c.fill();
        }
        c.strokeStyle = "#B24747";
        c.setLineDash([10, 8]);
        c.beginPath();
        const y0 = [100, 70, 40][i];
        const y1 = [70, 40, 30][i];
        c.moveTo(0, y0);
        c.quadraticCurveTo(sz / 2, (y0 + y1) / 2 + 20, sz, y1);
        c.stroke();
        if (i === 1) {
          c.setLineDash([]);
          c.fillStyle = "#E2524A";
          c.beginPath();
          c.arc(64, 44, 12, Math.PI, 0);
          c.lineTo(64, 72);
          c.closePath();
          c.fill();
          c.fillStyle = "#FBF4E8";
          c.beginPath();
          c.arc(64, 44, 5, 0, Math.PI * 2);
          c.fill();
        }
      }, [1, 1]);
    for (const [i, x] of [-0.42, 0, 0.42].entries()) {
      const panel = piece(`map_panel_${i}`, roundedBox(0.42, 0.6, 0.02, 0.01), plain, 0.015);
      panel.position.set(x, 0, Math.abs(x) * -0.18);
      panel.rotation.y = x === 0 ? 0 : -Math.sign(x) * 0.18;
      const tex = drawPanel(i);
      if (tex) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.56), new THREE.MeshBasicMaterial({ map: tex }));
        face.name = `map_face_${i}`;
        face.position.z = 0.024;
        panel.add(face);
      }
      g.add(panel);
    }
    g.rotation.set(0.12, 0, 0);
    g.position.set(0, 0.6, 1.02);
    props.map = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_camera";
    const body = piece("camera_body", roundedBox(0.66, 0.42, 0.26, 0.07), toon("#B7A6E0", "camera"), 0.025);
    g.add(body);
    const top = piece("camera_top", roundedBox(0.7, 0.1, 0.3, 0.03), toon("#3A3540", "camera_top"), 0.02);
    top.position.y = 0.23;
    g.add(top);
    const lens = piece("camera_lens", new THREE.CylinderGeometry(0.15, 0.16, 0.16, 28).rotateX(Math.PI / 2), toon("#3A3540", "lens"), 0.02);
    lens.position.z = 0.19;
    g.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: "#6E8FB8" }));
    glass.name = "camera_glass";
    glass.position.z = 0.275;
    g.add(glass);
    g.position.set(0, 0.5, 0.93);
    props.camera = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_coconut";
    const shell = piece("coconut_shell", new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0.45, Math.PI - 0.45), toon("#7A4A2A", "coconut"), 0.025);
    g.add(shell);
    const meat = new THREE.Mesh(new THREE.CircleGeometry(0.2 * Math.sin(0.45) + 0.01, 24), toon("#FBF4EA", "coconut_meat"));
    meat.name = "coconut_meat";
    meat.rotation.x = -Math.PI / 2;
    meat.position.y = 0.22 * Math.cos(0.45);
    g.add(meat);
    const straw = piece("straw", new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), toon("#F28CB0", "straw"), 0.01);
    straw.position.set(0.04, 0.32, 0);
    straw.rotation.z = -0.3;
    g.add(straw);
    const umbrella = piece("umbrella", new THREE.ConeGeometry(0.14, 0.07, 12), toon("#F2A23C", "umbrella"), 0.012);
    umbrella.position.set(-0.08, 0.34, 0.02);
    umbrella.rotation.z = 0.4;
    g.add(umbrella);
    g.position.set(0, 0.44, 0.88);
    props.coconut = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_paint";
    const palette = piece("palette", new THREE.CylinderGeometry(0.4, 0.4, 0.04, 32).scale(1, 1, 0.75).rotateX(Math.PI / 2), toon("#E8C99A", "palette"), 0.02);
    palette.position.set(-0.92, 0.4, 0.74);
    palette.rotation.set(-0.15, 0.35, 0.25);
    g.add(palette);
    ["#E2524A", "#F2C94C", "#4F86C6", "#5E9E5A", "#B37ACF"].forEach((c, k) => {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), new THREE.MeshBasicMaterial({ color: c }));
      dot.name = "paint_dot";
      const a = -0.6 + k * 0.5;
      dot.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.17, 0.025);
      palette.add(dot);
    });
    const brush = new THREE.Group();
    brush.name = "brush";
    brush.add(piece("brush_handle", new THREE.CylinderGeometry(0.035, 0.045, 0.72, 10), toon("#8A5A35", "brush"), 0.012));
    const ferrule = piece("brush_ferrule", new THREE.CylinderGeometry(0.05, 0.04, 0.1, 10), toon("#C9CED6", "brush_ferrule"), 0.012);
    ferrule.position.y = 0.41;
    brush.add(ferrule);
    const tip = piece("brush_tip", new THREE.ConeGeometry(0.06, 0.18, 10), toon("#E2524A", "brush_tip"), 0.012);
    tip.position.y = 0.55;
    brush.add(tip);
    brush.position.set(1.24, 0.86, 0.44);
    brush.rotation.set(0.2, 0, -0.45);
    g.add(brush);
    props.paint = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_diploma";
    const scroll = piece("scroll", new THREE.CylinderGeometry(0.1, 0.1, 0.82, 18), toon("#FBF4E8", "scroll"), 0.015);
    g.add(scroll);
    const ribbon = piece("ribbon", new THREE.TorusGeometry(0.105, 0.03, 8, 20).rotateX(Math.PI / 2), toon("#D6403A", "ribbon"), 0.01);
    g.add(ribbon);
    g.position.set(1.2, 0.98, 0.42);
    g.rotation.set(0.25, 0, -0.6);
    g.scale.setScalar(1.25);
    props.diploma = g;
  }
  {
    const g = new THREE.Group();
    g.name = "prop_bedtime";
    const starTex = canvasTex(128, (c, sz) => {
      c.fillStyle = "#B9A6D9";
      c.fillRect(0, 0, sz, sz);
      c.fillStyle = "#FBF4EA";
      for (const [x, y] of [[30, 30], [90, 70], [50, 105]]) {
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 ? 6 : 14;
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.fill();
      }
    }, [4, 2]);
    const blanketGeo = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    blanketGeo.scale(1.25, 0.5, 0.9);
    const blanket = piece("blanket", blanketGeo, toon(starTex ? "#FFFFFF" : "#B9A6D9", "blanket", starTex), 0.035);
    blanket.position.set(0, -0.08, 0.72);
    g.add(blanket);
    const starShape = new THREE.Shape();
    for (let k = 0; k <= 10; k++) {
      const r = k % 2 ? 0.16 : 0.36;
      const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
      if (k) starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
    starGeo.translate(0, 0, -0.06);
    const star = piece("star_plush", starGeo, toon("#F7D24A", "star"), 0.025);
    star.position.set(0, 0.52, 0.86);
    star.rotation.set(-0.1, 0, 0.15);
    for (const sx of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), new THREE.MeshBasicMaterial({ color: LINE }));
      e.name = "star_eye";
      e.position.set(sx * 0.07, 0.02, 0.105);
      star.add(e);
    }
    g.add(star);
    props.bedtime = g;
  }
  {
    // a toasted marshmallow on a long stick
    const g = new THREE.Group();
    g.name = "prop_marshmallow";
    const stick = piece("stick", new THREE.CylinderGeometry(0.025, 0.03, 1.1, 8), toon("#8A5A35", "stick"), 0.012);
    stick.position.y = 0.45;
    g.add(stick);
    const mm = piece("marshmallow", new THREE.CylinderGeometry(0.15, 0.15, 0.22, 20), toon("#FBF1E4", "marshmallow"), 0.02);
    mm.position.y = 0.98;
    g.add(mm);
    const toast = piece("marshmallow_toast", new THREE.CylinderGeometry(0.152, 0.152, 0.07, 20), toon("#C98A4B", "marshmallow_toast"), 0.0);
    toast.position.y = 1.08;
    g.add(toast);
    g.position.set(0.62, 0.56, 0.78);
    g.rotation.set(0.85, 0, -0.35);
    props.marshmallow = g;
  }
  for (const p of Object.values(props)) {
    p.visible = false;
    rig.torso.add(p);
  }
  return props;
}

const HATS = new Set(["beanie", "kullu_topi", "barista_cap", "straw_hat"]);

/** A sleeve texture for short sleeves: cloth at the shoulder, a hem, then bare cream arm. */
function shortSleeveTex(cloth: string, hem: string) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#FDEFE6";
  c.fillRect(0, 0, 4, 128);
  c.fillStyle = cloth;
  c.fillRect(0, 0, 4, 58);
  c.fillStyle = hem;
  c.fillRect(0, 54, 4, 6);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Dresses Vibey. Returns a function that switches outfits. */
export function buildWardrobe(rig: VibeyRig) {
  const extras = buildExtras(rig);
  const maps = new Map<VibeyOutfitName, THREE.Texture | null>();
  const shorts = new Map<VibeyOutfitName, THREE.Texture | null>();
  return (name: VibeyOutfitName) => {
    const o = OUTFITS[name];
    if (!maps.has(name)) maps.set(name, o.map?.() ?? null);
    const map = maps.get(name) ?? null;
    rig.dress.cloth.map = map;
    rig.dress.cloth.color.set(map ? "#FFFFFF" : o.cloth);
    rig.dress.cloth.needsUpdate = true;
    if (o.shortSleeve) {
      if (!shorts.has(name)) shorts.set(name, shortSleeveTex(o.shortSleeve, o.trim));
      rig.dress.sleeve.map = shorts.get(name) ?? null;
      rig.dress.sleeve.color.set(rig.dress.sleeve.map ? "#FFFFFF" : o.shortSleeve);
    } else {
      rig.dress.sleeve.map = o.sleeve ? null : map;
      rig.dress.sleeve.color.set(o.sleeve ?? (map ? "#FFFFFF" : o.cloth));
    }
    rig.dress.sleeve.needsUpdate = true;
    rig.dress.trim.color.set(o.trim);
    for (const s of rig.dress.strings) s.visible = o.strings;
    rig.dress.pocket.visible = o.pocket;
    for (const h of rig.dress.hood) h.visible = o.hood;
    const hat = o.extras.some((e) => HATS.has(e));
    for (const b of rig.dress.band) b.visible = !hat;
    rig.dress.tuft.visible = !hat;
    for (const [k, e] of Object.entries(extras)) e.visible = o.extras.includes(k);
  };
}
