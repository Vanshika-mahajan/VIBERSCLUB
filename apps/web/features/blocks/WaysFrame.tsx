import Link from "next/link";
import { PhoneFrame } from "@/features/phone/PhoneFrame";
import { WAYS, type Way } from "./wayList";

/** Beside the phone: the four ways, the open one marked, and where to look */
export function WaysFrame({ way }: { way: string }) {
  const chosen = (way in WAYS ? way : "row") as Way;
  return (
    <PhoneFrame src={`/preview/blocks/${chosen}/app`}>
      <nav aria-label="Ways to move between blocks" style={{ marginTop: 28 }}>
        <p className="kicker" style={{ marginBottom: 10 }}>
          Blocks as chapters: 4 ways
        </p>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10, maxWidth: 360 }}>
          {(Object.keys(WAYS) as Way[]).map((k, n) => (
            <li key={k}>
              <Link
                href={`/preview/blocks/${k}`}
                aria-current={k === chosen ? "page" : undefined}
                style={{
                  display: "block",
                  padding: "10px 12px",
                  border: "1.5px solid var(--color-ink)",
                  background: k === chosen ? "var(--color-amber)" : "transparent",
                  color: k === chosen ? "var(--color-espresso)" : "var(--color-ink)",
                  textDecoration: "none",
                }}
              >
                <b style={{ fontFamily: "var(--font-display)" }}>
                  {String.fromCharCode(65 + n)}. {WAYS[k].name}
                </b>
                <span style={{ display: "block", fontSize: 13, marginTop: 4, opacity: 0.85 }}>{WAYS[k].line}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p style={{ fontSize: 13, marginTop: 12, maxWidth: 360 }}>
          Try it in Plans (Quick plans, Explore), Home (Stay safe) and Vibers (On your dates).
        </p>
      </nav>
    </PhoneFrame>
  );
}
