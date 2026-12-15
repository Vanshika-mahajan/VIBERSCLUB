"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildVibey } from "./buildVibey";
import { VibeyAnimator, type VibeyPoseName } from "./poses";
import { buildProps, buildWardrobe, type VibeyOutfitName } from "./wardrobe";

/** how the camera frames him: whole and standing, whole and sitting, or head and shoulders */
export type VibeyFrame = "full" | "sit" | "bust";

const FRAMES: Record<VibeyFrame, { y: number; dist: number }> = {
  full: { y: 1.5, dist: 9.6 },
  sit: { y: 1.15, dist: 9.6 },
  bust: { y: 2.05, dist: 5.6 },
};

const GOLD_DARK = new THREE.Color("#5a3d0e");
const GOLD_LIGHT = new THREE.Color("#f0d38a");

/** every colour becomes a shade of gold by its lightness, like a foil stamp */
function gild(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mats = [o.material].flat() as THREE.Material[];
    const next = mats.map((m) => {
      const src = (m as THREE.MeshBasicMaterial).color as THREE.Color | undefined;
      const hsl = { h: 0, s: 0, l: 0.5 };
      src?.getHSL(hsl);
      const c = GOLD_DARK.clone().lerp(GOLD_LIGHT, Math.pow(hsl.l, 0.8));
      const basic = m instanceof THREE.MeshBasicMaterial;
      const g = basic ? new THREE.MeshBasicMaterial({ color: c, side: m.side }) : new THREE.MeshToonMaterial({ color: c, side: m.side });
      g.transparent = m.transparent;
      g.opacity = m.opacity;
      g.depthWrite = m.depthWrite;
      m.dispose();
      return g;
    });
    o.material = Array.isArray(o.material) ? next : next[0];
  });
}

/**
 * A small, calm 3D Vibey for the site. No controls: he holds one pose and only breathes and
 * blinks. `drift` turns him a little as his block scrolls past (a slow camera move); `tilt` turns
 * him toward the pointer over his parent; `gold` renders him as a foil seal. Draws only while on
 * screen, and once with reduced motion. Decorative: the words beside him carry the meaning.
 */
export function VibeyMini({
  pose,
  outfit = "hoodie",
  size = 120,
  frame = "full",
  drift = false,
  tilt = false,
  gold = false,
  far = 1,
  look = 0,
  className,
}: {
  pose: VibeyPoseName;
  outfit?: VibeyOutfitName;
  size?: number | string;
  frame?: VibeyFrame;
  drift?: boolean;
  tilt?: boolean;
  gold?: boolean;
  /** steps the camera back (above 1) or in (below 1) from the frame's distance */
  far?: number;
  /** aims the camera higher (above 0), which sets him lower in the frame */
  look?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    const f = FRAMES[frame];
    // a little from above, so he reads as a figure, not a flat sticker
    camera.position.set(0, f.y + 0.9 * far, f.dist * far);
    camera.lookAt(0, f.y + look, 0);
    scene.add(new THREE.AmbientLight("#ffffff", 1.5));
    const key = new THREE.DirectionalLight("#fff6e8", 1.7);
    key.position.set(-3, 5, 6);
    scene.add(key);
    // a warm light from behind, like a studio portrait
    const rim = new THREE.DirectionalLight("#ffd9a0", 0.9);
    rim.position.set(3, 4, -5);
    scene.add(rim);

    const rig = buildVibey();
    scene.add(rig.root);
    buildWardrobe(rig)(outfit);
    const anim = new VibeyAnimator(rig, buildProps(rig));
    // straight to the pose, no blend from Hello
    anim.setPose(pose, -10);
    if (gold) gild(rig.root);
    const clock = new THREE.Clock();

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // where he is turned to, and where he is heading (eased each frame)
    let yaw = 0;
    let pitch = 0;
    let aimYaw = 0;
    let aimPitch = 0;
    const host = el.parentElement;
    const onMove = (e: PointerEvent) => {
      if (!host) return;
      const r = host.getBoundingClientRect();
      aimYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
      aimPitch = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
    };
    const onLeave = () => (aimYaw = aimPitch = 0);
    if (tilt && host && !still) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    let raf = 0;
    let visible = false;
    const draw = () => {
      if (drift && !still) {
        const r = el.getBoundingClientRect();
        const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        aimYaw = Math.max(-1, Math.min(1, t)) * 0.45;
      }
      yaw += (aimYaw - yaw) * 0.08;
      pitch += (aimPitch - pitch) * 0.08;
      anim.update(clock.getElapsedTime(), still);
      rig.root.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    };
    const tick = () => {
      draw();
      if (visible && !still) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) {
        cancelAnimationFrame(raf);
        tick();
      }
    });
    io.observe(el);

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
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
    };
  }, [pose, outfit, frame, drift, tilt, gold, far, look]);

  return <div ref={ref} style={{ width: size, height: size }} className={`shrink-0 ${className ?? ""}`} />;
}
