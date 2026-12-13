/**
 * Poses for the 3D Vibey, after the sticker sheets, plus the small life on top (breathing, blinks,
 * a sway, the wave). A pose is only joint angles; `VibeyAnimator` eases from one to the next.
 */
import * as THREE from "three";
import type { VibeyRig } from "./buildVibey";
import type { VibeyPropName } from "./wardrobe";

type Euler3 = [number, number, number];

export type VibeyPose = {
  label: string;
  hipsY: number;
  torso: Euler3;
  head: Euler3;
  armL: Euler3;
  armR: Euler3;
  elbowL: Euler3;
  elbowR: Euler3;
  legL: Euler3;
  legR: Euler3;
  /** legs move forward when sitting, so the soles show */
  legZ?: number;
  face: "cat" | "happy" | "sleep";
  /** something Vibey holds in this pose */
  prop?: VibeyPropName;
  /** the right hand waves */
  wave?: boolean;
  /** both arms pump */
  pump?: boolean;
};

const STAND = { hipsY: 0.54, legL: [0, 0, 0] as Euler3, legR: [0, 0, 0] as Euler3 };

export const POSES = {
  hello: {
    label: "Hello",
    ...STAND,
    torso: [0, 0, 0],
    head: [0.04, 0, 0],
    armL: [-0.2, 0, -0.55],
    armR: [-0.2, 0, 0.55],
    elbowL: [-0.9, 0, 0.3],
    elbowR: [-0.9, 0, -0.3],
    face: "cat",
  },
  wave: {
    label: "Wave",
    ...STAND,
    torso: [0, 0, -0.04],
    head: [0.02, 0.1, 0.12],
    armL: [-0.2, 0, -0.55],
    armR: [1.08, 0, 2.3],
    elbowL: [-0.9, 0, 0.3],
    elbowR: [0, 0, 0.4],
    face: "cat",
    wave: true,
  },
  cheer: {
    label: "Cheer",
    ...STAND,
    torso: [0.04, 0, 0],
    head: [-0.1, 0, 0],
    armL: [1.08, 0, -2.3],
    armR: [1.08, 0, 2.3],
    elbowL: [0, 0, -0.3],
    elbowR: [0, 0, 0.3],
    face: "happy",
    pump: true,
  },
  sit: {
    label: "Sit",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    head: [0.06, 0, -0.06],
    armL: [-0.82, 0, -0.38],
    armR: [-0.82, 0, 0.37],
    elbowL: [0, 0, 0],
    elbowR: [-0.01, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    face: "cat",
  },
  think: {
    label: "Think",
    ...STAND,
    torso: [0, 0, 0],
    head: [0.08, -0.12, -0.14],
    armL: [-0.2, 0, -0.55],
    armR: [-1.92, 0, -0.23],
    elbowL: [-0.9, 0, 0.3],
    elbowR: [0, 0, 0.01],
    face: "cat",
  },
  laptop: {
    label: "Laptop",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    head: [0.18, 0, 0],
    armL: [-1.07, 0, 0.24],
    armR: [-1.07, 0, -0.24],
    elbowL: [0, 0, 0],
    elbowR: [0, 0, 0.01],
    face: "cat",
    prop: "laptop",
  },
  read: {
    label: "Reading",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    head: [0.2, 0, 0.06],
    armL: [-1.48, 0, 0.39],
    armR: [-1.49, 0, -0.39],
    elbowL: [0, 0, 0],
    elbowR: [0, 0, 0],
    face: "cat",
    prop: "book",
  },
  coffee: {
    label: "Coffee",
    ...STAND,
    torso: [0, 0, 0],
    head: [0.05, 0, 0.08],
    armL: [-1.39, 0, 0.47],
    armR: [-1.39, 0, -0.47],
    elbowL: [0, 0, -0.01],
    elbowR: [0, 0, 0.01],
    face: "happy",
    prop: "mug",
  },
  map: {
    label: "Map",
    ...STAND,
    torso: [0, 0, 0],
    head: [0.12, 0.08, -0.06],
    armL: [-1.67, 0, 0.17],
    armR: [-1.66, 0, -0.18],
    elbowL: [0, 0, 0],
    elbowR: [0, 0, 0],
    face: "cat",
    prop: "map",
  },
  sleepy: {
    label: "Sleepy",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    head: [0.22, 0, 0.28],
    armL: [-0.81, 0, 0.24],
    armR: [-0.81, 0, -0.24],
    elbowL: [0, 0, -0.01],
    elbowR: [0, 0, 0.01],
    face: "sleep",
  },
  photo: {
    label: "Photo",
    ...STAND,
    torso: [0, 0, 0],
    head: [0.04, 0, -0.08],
    armL: [1.7, 0, 2.76],
    armR: [1.71, 0, -2.76],
    elbowL: [0, 0, 0.01],
    elbowR: [0, 0, 0],
    face: "cat",
    prop: "camera",
  },
  coconut: {
    label: "Coconut",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    head: [0.02, 0, 0.1],
    armL: [-1.39, 0, 0.47],
    armR: [-1.39, 0, -0.46],
    elbowL: [0, 0, -0.01],
    elbowR: [0, 0, 0],
    face: "happy",
    prop: "coconut",
  },
  paint: {
    label: "Painting",
    ...STAND,
    torso: [0, 0, -0.04],
    head: [0.02, 0.1, 0.1],
    armL: [-0.57, 0, 0.06],
    armR: [-1.21, 0, 1.09],
    elbowL: [-1.33, 0, -0.52],
    elbowR: [-0.96, 0, -0.06],
    face: "happy",
    prop: "paint",
  },
  graduate: {
    label: "Graduate",
    ...STAND,
    torso: [0, 0, -0.04],
    head: [-0.05, 0.08, 0.1],
    armL: [-0.2, 0, -0.55],
    armR: [-2.33, 0, 1.22],
    elbowL: [-0.9, 0, 0.3],
    elbowR: [-0.06, 0, -0.84],
    face: "happy",
    prop: "diploma",
  },
  campfire: {
    label: "Campfire",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    head: [0.08, 0, 0.1],
    armL: [-0.9, 0, 0.47],
    armR: [-1.27, 0, -0.26],
    elbowL: [-0.75, 0, -0.15],
    elbowR: [-0.79, 0, 0.03],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    face: "happy",
    prop: "marshmallow",
  },
  bedtime: {
    label: "Bedtime",
    hipsY: 0.26,
    torso: [-0.05, 0, 0],
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    legZ: 0.38,
    head: [0.2, 0, 0.3],
    armL: [-1.47, 0, 0.54],
    armR: [-1.47, 0, -0.54],
    elbowL: [0, 0, 0],
    elbowR: [0, 0, 0],
    face: "sleep",
    prop: "bedtime",
  },
} satisfies Record<string, VibeyPose>;

export type VibeyPoseName = keyof typeof POSES;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Euler3, b: Euler3, t: number): Euler3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function mix(a: VibeyPose, b: VibeyPose, t: number): VibeyPose {
  return {
    ...b,
    hipsY: lerp(a.hipsY, b.hipsY, t),
    torso: lerp3(a.torso, b.torso, t),
    head: lerp3(a.head, b.head, t),
    armL: lerp3(a.armL, b.armL, t),
    armR: lerp3(a.armR, b.armR, t),
    elbowL: lerp3(a.elbowL, b.elbowL, t),
    elbowR: lerp3(a.elbowR, b.elbowR, t),
    legL: lerp3(a.legL, b.legL, t),
    legR: lerp3(a.legR, b.legR, t),
    legZ: lerp(a.legZ ?? 0, b.legZ ?? 0, t),
    face: t < 0.5 ? a.face : b.face,
    prop: t < 0.5 ? a.prop : b.prop,
  };
}

const set = (o: THREE.Object3D, e: Euler3) => o.rotation.set(e[0], e[1], e[2]);

/** Eases Vibey between poses and adds breathing, blinking and the gestures. */
export class VibeyAnimator {
  private from: VibeyPose = POSES.hello;
  private to: VibeyPose = POSES.hello;
  private blendStart = -10;
  private readonly blendDur = 0.55;
  private nextBlink = 1.8;
  name: VibeyPoseName = "hello";

  constructor(
    private rig: VibeyRig,
    private props?: Partial<Record<VibeyPropName, THREE.Object3D>>,
  ) {}

  setPose(name: VibeyPoseName, now: number) {
    if (name === this.name) return;
    this.from = this.current(now);
    this.to = POSES[name];
    this.name = name;
    this.blendStart = now;
  }

  private current(now: number) {
    const k = Math.min(1, (now - this.blendStart) / this.blendDur);
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    return mix(this.from, this.to, e);
  }

  /** `now` in seconds. `still` freezes the life (reduced motion) but keeps the pose. */
  update(now: number, still = false) {
    const r = this.rig;
    const p = this.current(now);
    const live = still ? 0 : 1;

    const breathe = Math.sin(now * 2.2) * live;
    r.hips.position.y = p.hipsY + breathe * 0.012 + (p.pump ? Math.abs(Math.sin(now * 5)) * 0.06 * live : 0);
    set(r.torso, p.torso);
    r.torso.scale.set(1 + breathe * 0.008, 1 - breathe * 0.006, 1 + breathe * 0.008);
    set(r.head, p.head);
    r.head.rotation.z += Math.sin(now * 0.9) * 0.035 * live;
    r.head.rotation.y += Math.sin(now * 0.6 + 1) * 0.05 * live;
    set(r.armL, p.armL);
    set(r.armR, p.armR);
    set(r.elbowL, p.elbowL);
    set(r.elbowR, p.elbowR);
    set(r.legL, p.legL);
    set(r.legR, p.legR);
    r.legL.position.z = r.legR.position.z = p.legZ ?? 0;

    if (p.wave) {
      r.armR.rotation.z += Math.sin(now * 8) * 0.18 * live;
      r.elbowR.rotation.z += Math.sin(now * 8 - 0.6) * 0.4 * live;
    }
    if (p.pump) {
      r.armL.rotation.z += Math.sin(now * 5) * 0.15 * live;
      r.armR.rotation.z -= Math.sin(now * 5) * 0.15 * live;
    }

    // face
    const happy = p.face === "happy";
    const sleep = p.face === "sleep";
    r.eyesHappy.visible = happy;
    r.eyesSleep.visible = sleep;
    r.eyesOpen.visible = !happy && !sleep;
    if (this.props) for (const [k, o] of Object.entries(this.props)) if (o) o.visible = p.prop === k;
    if (sleep) r.head.rotation.z += Math.sin(now * 1.1) * 0.05 * live;
    r.mouthOpen.visible = happy;
    r.mouthCat.visible = !happy;
    if (!happy && !sleep && !still) {
      if (now > this.nextBlink + 0.14) this.nextBlink = now + 2 + Math.random() * 3;
      const blinking = now > this.nextBlink;
      for (const e of r.eyesOpen.children) e.scale.y = blinking ? 0.12 : 1;
    } else for (const e of r.eyesOpen.children) e.scale.y = 1;

    // the shadow shrinks a little when Vibey bounces
    const lift = r.hips.position.y - p.hipsY;
    r.shadow.scale.set(1.4 - lift * 1.5, 0.8 - lift, 1);
  }
}
