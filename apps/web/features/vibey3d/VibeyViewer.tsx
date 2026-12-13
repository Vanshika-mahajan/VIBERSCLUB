"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildVibey } from "./buildVibey";
import { exportVibeyGlb } from "./exportGlb";
import { POSES, VibeyAnimator, type VibeyPoseName } from "./poses";
import { buildProps, buildWardrobe, OUTFITS, type VibeyOutfitName } from "./wardrobe";
import s from "./vibey3d.module.css";

const POSE_NAMES = Object.keys(POSES) as VibeyPoseName[];
const OUTFIT_NAMES = Object.keys(OUTFITS) as VibeyOutfitName[];

/** The 3D Vibey on a turntable: drag to turn, pick a pose, download the .glb. */
export function VibeyViewer() {
  const stageRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<VibeyAnimator | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);
  const dressRef = useRef<((o: VibeyOutfitName) => void) | null>(null);
  const [outfit, setOutfit] = useState<VibeyOutfitName>("hoodie");
  const [pose, setPose] = useState<VibeyPoseName>("hello");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-label", "Vibey in 3D. Drag to turn.");
    renderer.domElement.setAttribute("role", "img");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 1.95, 10);
    scene.add(new THREE.AmbientLight("#ffffff", 1.6));
    const sun = new THREE.DirectionalLight("#ffffff", 1.6);
    sun.position.set(-3, 5, 6);
    scene.add(sun);

    const rig = buildVibey();
    scene.add(rig.root);
    dressRef.current = buildWardrobe(rig);
    dressRef.current("hoodie");
    const anim = new VibeyAnimator(rig, buildProps(rig));
    animRef.current = anim;
    const clock = new THREE.Clock();
    clockRef.current = clock;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.55, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 5;
    controls.maxDistance = 14;
    controls.minPolarAngle = 0.5;
    controls.maxPolarAngle = 1.75;
    controls.autoRotate = !still;
    controls.autoRotateSpeed = 0.8;
    // a touch stops the turntable; it stays where they left it
    const stopSpin = () => (controls.autoRotate = false);
    controls.addEventListener("start", stopSpin);
    controls.update();

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole of Vibey in view on narrow phones
      camera.fov = w / h < 0.8 ? 40 : 28;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      anim.update(clock.getElapsedTime(), still);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.removeEventListener("start", stopSpin);
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) {
            (m as THREE.MeshToonMaterial).map?.dispose();
            m.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      animRef.current = null;
      dressRef.current = null;
    };
  }, []);

  const choose = (name: VibeyPoseName) => {
    setPose(name);
    const clock = clockRef.current;
    if (clock) animRef.current?.setPose(name, clock.getElapsedTime());
  };

  const dress = (name: VibeyOutfitName) => {
    setOutfit(name);
    dressRef.current?.(name);
  };

  const download = async () => {
    setBusy(true);
    try {
      const buf = await exportVibeyGlb(outfit);
      const url = URL.createObjectURL(new Blob([buf], { type: "model/gltf-binary" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `vibey-${outfit}.glb`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>Vibey in 3D</h1>
        <p className={s.note}>
          Built from the sticker sheets. Drag to turn Vibey, change the outfit, pick a pose, or
          download the model with every pose as an animation.
        </p>
      </header>
      <div ref={stageRef} className={s.stage}>
        <p className={s.hint}>Drag to turn · scroll or pinch to zoom</p>
      </div>
      <div className={s.bar} role="group" aria-label="Outfits">
        <span className={s.label}>Outfit</span>
        {OUTFIT_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={outfit === name}
            onClick={() => dress(name)}
          >
            {OUTFITS[name].label}
          </button>
        ))}
      </div>
      <div className={s.bar} role="group" aria-label="Poses">
        <span className={s.label}>Pose</span>
        {POSE_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={pose === name}
            onClick={() => choose(name)}
          >
            {POSES[name].label}
          </button>
        ))}
        <span className={s.spacer} />
        <button type="button" className="btn" onClick={download} disabled={busy}>
          {busy ? "Preparing…" : "Download .glb"}
        </button>
      </div>
    </main>
  );
}
