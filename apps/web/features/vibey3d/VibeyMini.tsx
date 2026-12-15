"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildVibey } from "./buildVibey";
import { VibeyAnimator, type VibeyPoseName } from "./poses";
import { buildProps, buildWardrobe, type VibeyOutfitName } from "./wardrobe";

/**
 * A small, calm 3D Vibey for the site's moments (loading, empty, success). No controls, no spin:
 * he holds one pose and only breathes and blinks. Draws only while on screen, and once with
 * reduced motion. Decorative: the words beside him carry the meaning.
 */
export function VibeyMini({ pose, outfit = "hoodie", size = 120, sitting = false }: { pose: VibeyPoseName; outfit?: VibeyOutfitName; size?: number; sitting?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(size, size, false);
    renderer.domElement.style.width = renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    // a little from above and to one side, so he reads as a figure, not a flat sticker
    const y = sitting ? 1.15 : 1.5;
    camera.position.set(2.2, y + 0.9, 9.6);
    camera.lookAt(0, y, 0);
    scene.add(new THREE.AmbientLight("#ffffff", 1.6));
    const sun = new THREE.DirectionalLight("#ffffff", 1.6);
    sun.position.set(-3, 5, 6);
    scene.add(sun);

    const rig = buildVibey();
    scene.add(rig.root);
    buildWardrobe(rig)(outfit);
    const anim = new VibeyAnimator(rig, buildProps(rig));
    // jump straight to the pose, no blend from Hello
    anim.setPose(pose, -10);
    const clock = new THREE.Clock();

    let raf = 0;
    let visible = false;
    const draw = () => {
      anim.update(clock.getElapsedTime(), still);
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
  }, [pose, outfit, size, sitting]);

  return <div ref={ref} style={{ width: size, height: size }} className="shrink-0" />;
}
