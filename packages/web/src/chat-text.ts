// Text size of the chat (transcript and prompt box). Per browser; tokens.css reads --chat-scale.
import { t } from "./i18n.ts";

export type ChatText = "small" | "default" | "large" | "xlarge";
const SCALE: Record<ChatText, number> = { small: 0.9, default: 1, large: 1.15, xlarge: 1.3 };
export const CHAT_TEXT: { value: ChatText; label: string }[] = [
  { value: "small", get label() { return t("settings.chatText.small"); } },
  { value: "default", get label() { return t("settings.chatText.default"); } },
  { value: "large", get label() { return t("settings.chatText.large"); } },
  { value: "xlarge", get label() { return t("settings.chatText.xlarge"); } },
];

const KEY = "claude-ui.chatText";
export const loadChatText = (): ChatText => {
  try {
    const v = localStorage.getItem(KEY);
    return v && v in SCALE ? (v as ChatText) : "default";
  } catch {
    return "default";
  }
};
const apply = (v: ChatText) => document.documentElement.style.setProperty("--chat-scale", String(SCALE[v]));
export function saveChatText(v: ChatText) {
  apply(v);
  try {
    if (v === "default") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, v);
  } catch {
    // Storage blocked: the size still applies to this page.
  }
}
/** At start: apply the stored size, and follow a change made in another tab. */
export function initChatText() {
  apply(loadChatText());
  window.addEventListener("storage", (e) => (e.key === KEY || e.key === null) && apply(loadChatText()));
}
