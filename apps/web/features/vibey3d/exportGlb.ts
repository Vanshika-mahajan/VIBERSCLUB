/**
 * Turns the live Vibey into a .glb: the model, its named joints and one looping animation clip per
 * pose (hello, wave, cheer, sit, think), sampled from `VibeyAnimator`. Face swaps become scale
 * tracks (0 or 1), since glTF cannot animate visibility.
 */
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { buildVibey, type VibeyRig } from "./buildVibey";
import { POSES, VibeyAnimator, type VibeyPoseName } from "./poses";

const FPS = 30;
/** long enough for the slowest cycle (breathing) to loop cleanly: 2π / 2.2 ≈ 2.86 s */
const LENGTH = (Math.PI * 2) / 2.2 * 2;

function jointsOf(rig: VibeyRig) {
  return [rig.hips, rig.torso, rig.head, rig.armL, rig.armR, rig.elbowL, rig.elbowR, rig.legL, rig.legR];
}

function bakeClip(rig: VibeyRig, pose: VibeyPoseName) {
  const anim = new VibeyAnimator(rig);
  anim.setPose(pose, -100);
  // one blink in the middle of the loop, instead of random ones
  (anim as unknown as { nextBlink: number }).nextBlink = 1e9;
  const joints = jointsOf(rig);
  const faces = [rig.eyesOpen, rig.eyesHappy, rig.mouthCat, rig.mouthOpen];
  const eyes = rig.eyesOpen.children;
  const frames = Math.round(LENGTH * FPS);
  const times: number[] = [];
  const quats = joints.map(() => [] as number[]);
  const hipsPos: number[] = [];
  const torsoScale: number[] = [];
  const legPos = [[], []] as number[][];
  const faceScale = faces.map(() => [] as number[]);
  const eyeScale = eyes.map(() => [] as number[]);
  for (let f = 0; f <= frames; f++) {
    const t = f / FPS;
    anim.update(t);
    const blink = Math.abs(t - LENGTH * 0.45) < 0.07 && POSES[pose].face === "cat";
    times.push(t);
    joints.forEach((j, i) => quats[i].push(...j.quaternion.toArray()));
    hipsPos.push(...rig.hips.position.toArray());
    torsoScale.push(...rig.torso.scale.toArray());
    legPos[0].push(...rig.legL.position.toArray());
    legPos[1].push(...rig.legR.position.toArray());
    faces.forEach((o, i) => faceScale[i].push(...(o.visible ? [1, 1, 1] : [0, 0, 0])));
    eyes.forEach((e, i) => eyeScale[i].push(1, blink ? 0.12 : 1, 1));
  }
  const tracks: THREE.KeyframeTrack[] = [
    ...joints.map((j, i) => new THREE.QuaternionKeyframeTrack(`${j.name}.quaternion`, times, quats[i])),
    new THREE.VectorKeyframeTrack(`${rig.hips.name}.position`, times, hipsPos),
    new THREE.VectorKeyframeTrack(`${rig.torso.name}.scale`, times, torsoScale),
    new THREE.VectorKeyframeTrack(`${rig.legL.name}.position`, times, legPos[0]),
    new THREE.VectorKeyframeTrack(`${rig.legR.name}.position`, times, legPos[1]),
    ...faces.map((o, i) => new THREE.VectorKeyframeTrack(`${o.name}.scale`, times, faceScale[i])),
    ...eyes.map((e, i) => new THREE.VectorKeyframeTrack(`${e.name}.scale`, times, eyeScale[i])),
  ];
  return new THREE.AnimationClip(pose, LENGTH, tracks);
}

export async function exportVibeyGlb(): Promise<ArrayBuffer> {
  const rig = buildVibey();
  const clips = (Object.keys(POSES) as VibeyPoseName[]).map((p) => bakeClip(rig, p));
  // back to the resting pose, with every face part visible so the exporter keeps it
  new VibeyAnimator(rig).update(0, true);
  for (const o of [rig.eyesOpen, rig.eyesHappy, rig.mouthCat, rig.mouthOpen]) {
    o.scale.setScalar(o.visible ? 1 : 0);
    o.visible = true;
  }
  const scene = new THREE.Scene();
  scene.add(rig.root);
  const out = await new GLTFExporter().parseAsync(scene, { binary: true, animations: clips });
  return out as ArrayBuffer;
}
