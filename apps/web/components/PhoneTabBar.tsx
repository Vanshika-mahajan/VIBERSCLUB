"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon, CampfireIcon, Home01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/ui";
import { OPEN_TAB, TAB_CHANGED } from "@/features/home/tabs/sections";
import { useDemo } from "@/lib/demo/store";
import { useBellCount } from "@/components/TopBar";

type Item = { id: string; label: string; href: string; tab?: string };

const items: Item[] = [
  { id: "home", label: "Home", href: "/home" },
  { id: "plans", label: "Plans", href: "/home#plans", tab: "plans" },
  { id: "vibers", label: "Vibers", href: "/home#vibers-like-you", tab: "vibers-like-you" },
  // Chats opens Home's bottom bar on Chats too, where the trip group chat has its tab (ARPIT, 2026-12-22)
  { id: "chats", label: "Chats", href: "/home#chats" },
  { id: "you", label: "You", href: "/profile" },
];

/**
 * Phones only (2026-12-19): one bar along the foot of every screen with the five places a Viber goes
 * most, each a thumb-sized target. It takes the place of the strip of eight chapters, and brings
 * Chats and your profile down from the top line into reach.
 */
const previewItems = (base: string): Item[] => [
  { id: "home", label: "Home", href: base },
  { id: "plans", label: "Plans", href: `${base}#plans`, tab: "plans" },
  { id: "vibers", label: "Vibers", href: `${base}#vibers-like-you`, tab: "vibers-like-you" },
  { id: "chats", label: "Chats", href: "/inbox" },
  { id: "you", label: "You", href: base === "/home" ? "/profile" : "/preview/profile" },
];

export function PhoneTabBar() {
  const pathname = usePathname();
  // on /preview (Club now as Home, 2026-12-19) the bar opens the preview screens
  if (pathname === "/preview") return <PreviewBar base={pathname} />;
  // the phone preview keeps Home, Plans and Vibers on its own page, not the old /home (2026-12-20)
  if (pathname === "/preview/phone/app" || pathname === "/home" || pathname === "/preview/home") return <PreviewBar base={pathname} phone />;
  return <HomeBar pathname={pathname} />;
}

/** on Club now, Plans and Vibers jump to their chapter on the same page */
function PreviewBar({ base, phone = false }: { base: string; phone?: boolean }) {
  const me = useDemo((s) => s.me);
  const count = useBellCount();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    addEventListener(TAB_CHANGED, read);
    return () => {
      removeEventListener("hashchange", read);
      removeEventListener(TAB_CHANGED, read);
    };
  }, []);
  return (
    <nav className="vc-tabbar" aria-label="Shortcuts">
      {previewItems(base).map((it) => {
        const on = it.tab ? hash === it.tab : it.id === "home" && hash !== "plans" && hash !== "vibers-like-you";
        return (
          <Link
            key={it.id}
            href={it.href}
            onClick={(e) => {
              if (!it.tab && it.id !== "home") return;
              e.preventDefault();
              if (it.tab) window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: it.tab }));
              // the phone preview has no opening to go back to: Home is chapter I, Your vibe
              else if (phone) window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "your-vibe" }));
              else scrollTo({ top: 0, behavior: "smooth" });
              setHash(it.tab ?? "");
            }}
            aria-current={on ? "page" : undefined}
            aria-label={it.id === "chats" && count > 0 ? `Chats, ${count} new` : undefined}
            className="vc-tabbar__item"
          >
            <BarIcon id={it.id} name={me.name} count={count} on={on} />
            <span className="vc-tabbar__label">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function HomeBar({ pathname }: { pathname: string }) {
  const me = useDemo((s) => s.me);
  const count = useBellCount();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    // Home's tabs keep the open one in the address with replaceState, which fires no hashchange
    addEventListener(TAB_CHANGED, read);
    return () => {
      removeEventListener("hashchange", read);
      removeEventListener(TAB_CHANGED, read);
    };
  }, [pathname]);

  const current = (it: Item) => {
    if (it.id === "chats") return pathname === "/inbox" || pathname === "/chats";
    if (it.id === "you") return pathname === "/profile" || pathname.startsWith("/profile/");
    if (it.id === "plans") return pathname === "/plans" || (pathname === "/home" && hash === "plans");
    if (it.id === "vibers") return pathname === "/discover" || (pathname === "/home" && hash === "vibers-like-you");
    return pathname === "/home" && hash !== "plans" && hash !== "vibers-like-you";
  };

  // on Home a tab opens in place (a link to the same page with a new hash fires no hashchange)
  const onClick = (it: Item) => (e: MouseEvent) => {
    if (pathname !== "/home") return;
    if (it.tab) {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: it.tab }));
      setHash(it.tab);
    } else if (it.id === "home") {
      e.preventDefault();
      history.replaceState(null, "", "/home");
      setHash("");
      scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  };

  return (
    <nav className="vc-tabbar" aria-label="Shortcuts">
      {items.map((it) => {
        const on = current(it);
        return (
          <Link
            key={it.id}
            href={it.href}
            onClick={onClick(it)}
            aria-current={on ? "page" : undefined}
            aria-label={it.id === "chats" && count > 0 ? `Chats, ${count} new` : undefined}
            className="vc-tabbar__item"
          >
            <BarIcon id={it.id} name={me.name} count={count} on={on} />
            <span className="vc-tabbar__label">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function BarIcon({ id, name, count, on }: { id: string; name: string; count: number; on: boolean }) {
  return (
    <span className="vc-tabbar__icon" aria-hidden="true">
      {id === "you" ? (
        <Avatar name={name} size={26} />
      ) : (
        <HugeiconsIcon
          icon={id === "home" ? Home01Icon : id === "plans" ? CampfireIcon : id === "vibers" ? UserGroupIcon : BubbleChatIcon}
          size={24}
          strokeWidth={on ? 2.2 : 1.7}
        />
      )}
      {id === "chats" && count > 0 && <span className="vc-tabbar__badge" aria-hidden="true">{count > 9 ? "9+" : count}</span>}
    </span>
  );
}
