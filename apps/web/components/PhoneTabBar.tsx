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
  { id: "chats", label: "Chats", href: "/inbox" },
  { id: "you", label: "You", href: "/profile" },
];

/**
 * Phones only (2026-12-19): one bar along the foot of every screen with the five places a Viber goes
 * most, each a thumb-sized target. It takes the place of the strip of eight chapters, and brings
 * Chats and your profile down from the top line into reach.
 */
export function PhoneTabBar() {
  const pathname = usePathname();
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
            <span className="vc-tabbar__icon" aria-hidden="true">
              {it.id === "you" ? (
                <Avatar name={me.name} size={26} />
              ) : (
                <HugeiconsIcon
                  icon={it.id === "home" ? Home01Icon : it.id === "plans" ? CampfireIcon : it.id === "vibers" ? UserGroupIcon : BubbleChatIcon}
                  size={24}
                  strokeWidth={on ? 2.2 : 1.7}
                />
              )}
              {it.id === "chats" && count > 0 && <span className="vc-tabbar__badge" aria-hidden="true">{count > 9 ? "9+" : count}</span>}
            </span>
            <span className="vc-tabbar__label">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
