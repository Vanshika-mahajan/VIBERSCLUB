"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, type ReactNode } from "react";

/** A modal sheet in the site's `vc-sheet` style. It closes when the page is left (pages stay mounted). */
export function Sheet({ label, onClose, children, width = 560 }: { label: string; onClose: () => void; children: ReactNode; width?: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal?.();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="vc-sheet"
      style={{ width: `min(${width}px, calc(100vw - 24px))` }}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="vc-sheet__body">
        <button type="button" className="vc-sheet__close" aria-label="Close" onClick={() => ref.current?.close()}>
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
