import { createContext } from "react";

/**
 * ARPIT (2026-12-24): "chats should be the tab". On a phone's Home the trip's group chat lives in the
 * Chats tab; Home shows a door to it. True inside Home's own tabs, where the door stands in for the chat.
 */
export const ChatDoor = createContext(false);

/** opens the trip's group chat: the Chats tab on a phone, the chat further down Home on a laptop */
export function openGroupChat() {
  // already on this page (a laptop's Home): scroll to it; on a phone the Chats tab opens at its top
  const here = document.getElementById("ph-chats");
  dispatchEvent(new CustomEvent("vc:open-tab", { detail: "group-chat" }));
  here?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/*
 * ARPIT (2026-12-24, demo first): "whenever a person sends a message in the chat preview showing in group chat
 * in home then it automatically closes the preview and opens into chats, just like a whatsapp group chat".
 * A message typed in Home's preview waits here until the chat in Chats picks it up.
 */
let waiting: string[] = [];
export function sayInGroupChat(text: string) {
  waiting = [...waiting, text];
  dispatchEvent(new Event("vc:group-say"));
  openGroupChat();
}
/** the chat in Chats takes every waiting message, once */
export function takeGroupMessages(): string[] {
  const out = waiting;
  waiting = [];
  return out;
}
