"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildVibey } from "../buildVibey";
import { VibeyAnimator, type VibeyPoseName } from "../poses";
import { buildProps, buildWardrobe, type VibeyOutfitName } from "../wardrobe";

/**
 * Vibey at home in his den: one scene kept alive while the den is open, so a new mood or outfit
 * eases in instead of reloading. Drag to turn him; a tap (no drag) calls `onTap`.
 */
export default function VibeyStage({ pose, outfit, onTap, label }: { pose: VibeyPoseName; outfit: VibeyOutfitName; onTap: () => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<{ pose: (p: VibeyPoseName) => void; dress: (o: VibeyOutfitName) => void } | null>(null);
  const tapRef = useRef(onTap);
  useEffect(() => {
    tapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    camera.position.set(0, 2.5, 12.5);
    camera.lookAt(0, 1.55, 0);
    scene.add(new THREE.AmbientLight("#ffffff", 1.5));
    const key = new THREE.DirectionalLight("#fff6e8", 1.7);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#ffd9a0", 0.9);
    rim.position.set(3, 4, -5);
    scene.add(rim);

    const rig = buildVibey();
    scene.add(rig.root);
    const dress = buildWardrobe(rig);
    const anim = new VibeyAnimator(rig, buildProps(rig));
    const clock = new THREE.Clock();
    api.current = {
      pose: (p) => anim.setPose(p, clock.getElapsedTime()),
      dress,
    };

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

    // drag to turn him; he settles back to facing you, slowly
    let yaw = 0;
    let spin = 0;
    let drag: { x: number; moved: number } | null = null;
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, moved: 0 };
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.moved += Math.abs(dx);
      yaw += dx * 0.012;
      spin = dx * 0.012;
    };
    const up = () => {
      if (drag && drag.moved < 6) tapRef.current();
      drag = null;
      renderer.domElement.style.cursor = "grab";
    };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.addEventListener("pointercancel", up);

    let raf = 0;
    const tick = () => {
      if (!drag) {
        yaw += spin;
        spin *= 0.9;
        if (Math.abs(spin) < 0.001) yaw *= 0.97;
      }
      rig.root.rotation.y = yaw;
      anim.update(clock.getElapsedTime(), still);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      api.current = null;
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
  }, []);

  useEffect(() => {
    api.current?.pose(pose);
  }, [pose]);
  useEffect(() => {
    api.current?.dress(outfit);
  }, [outfit]);

  return <div ref={ref} role="img" aria-label={label} style={{ width: "100%", height: "100%" }} />;
}
