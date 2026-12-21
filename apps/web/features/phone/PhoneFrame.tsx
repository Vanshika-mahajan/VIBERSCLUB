"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./frame.module.css";

const W = 390;
const H = 844;

/** a phone on the desk: the club at phone width, scaled down to fit the window if it must */
export function PhoneFrame({ src, children }: { src: string; children?: ReactNode }) {
  const [scale, setScale] = useState(1);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () => setScale(Math.min(1, (innerHeight - 48) / (H + 28)));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  return (
    <div className={s.desk}>
      <h1 className="sr-only">Vibers Club on a phone</h1>
      <div className={s.side}>
        <span className={s.logo}>
          <b>VIBERS</b> CLUB
        </span>
        <p>
          This is the club on a phone, at a real phone&apos;s size. Scroll, tap
          and hold inside it.
        </p>
        <Link href={src} className={s.link}>
          Open it full width
        </Link>
        {/* extra notes beside the phone, for experiments under /preview */}
        {children}
      </div>
      <div
        ref={box}
        className={s.holder}
        style={{ width: (W + 28) * scale, height: (H + 28) * scale }}
      >
        <div className={s.phone} style={{ transform: `scale(${scale})` }}>
          <div className={s.status} aria-hidden="true">
            <span>9:41</span>
            <i className={s.notch} />
            <span>5G</span>
          </div>
          <iframe
            className={s.screen}
            src={src}
            title="Vibers Club on a phone"
            width={W}
            height={H - 44}
          />
        </div>
      </div>
    </div>
  );
}
