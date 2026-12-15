"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { pauseMusic, startMusic, useMusic } from "@/lib/music";

/** pages that play their own sound, where the site's music steps aside */
const OWN_SOUND = ["/intro", "/film-experiment", "/film-demo", "/intro-demo"];

/** starts the site's music on the first tap, click or key, and pauses it where it should not play */
export function BackgroundMusic() {
  const pathname = usePathname();
  const quiet = OWN_SOUND.some((p) => pathname.startsWith(p));
  useEffect(() => {
    if (quiet) {
      pauseMusic();
      return;
    }
    const go = () => startMusic();
    const vis = () => (document.hidden ? pauseMusic() : startMusic());
    window.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [quiet]);
  return null;
}

/** the speaker in the top line: music on or off */
export function MusicButton() {
  const { on, toggle } = useMusic();
  return (
    <button type="button" className="vc-bell" onClick={toggle} aria-pressed={on} aria-label="Background music" data-sound="none" title={on ? "Turn music off" : "Turn music on"}>
      <HugeiconsIcon icon={on ? VolumeHighIcon : VolumeOffIcon} size={20} strokeWidth={1.6} />
    </button>
  );
}
