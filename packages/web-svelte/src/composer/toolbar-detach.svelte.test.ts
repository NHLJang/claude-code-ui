// @module-tag user-visible
// The plug button: attached, it releases the session and copies the resume command; detached, it attaches again. A refusal shows the daemon's reason.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, it, vi } from "vitest";
import Detach from "./toolbar-detach.svelte";

let app: ReturnType<typeof mount> | undefined;
afterEach(() => (app && unmount(app), (app = undefined), (document.body.innerHTML = ""), vi.unstubAllGlobals()));

const click = (onDetach: () => Promise<unknown>, attached = true, onAttach = vi.fn(async () => {})) => {
  const onNotice = vi.fn();
  const writeText = vi.fn(async (_text: string) => {});
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  app = mount(Detach, { target: document.body, props: { sessionId: "s1", cwd: "/a/it's", attached, onDetach, onAttach, onNotice } });
  flushSync();
  document.querySelector<HTMLButtonElement>('[data-testid="terminal-detach"]')!.click();
  return { onNotice, writeText, onAttach };
};

it("copies the command that resumes the session in a terminal", async () => {
  const { onNotice, writeText } = click(async () => {});
  await vi.waitFor(() => expect(onNotice).toHaveBeenCalled());
  expect(writeText).toHaveBeenCalledWith(`cd '/a/it'\\''s' && claude --resume s1`);
});

it("a refused detach shows why and copies nothing", async () => {
  const { onNotice, writeText } = click(async () => Promise.reject(new Error("session is busy")));
  await vi.waitFor(() => expect(onNotice).toHaveBeenCalledWith("session is busy"));
  expect(writeText).not.toHaveBeenCalled();
});

it("detached, a click attaches and copies nothing", async () => {
  const onDetach = vi.fn(async () => {});
  const { onAttach, writeText } = click(onDetach, false);
  await vi.waitFor(() => expect(onAttach).toHaveBeenCalled());
  expect(onDetach).not.toHaveBeenCalled();
  expect(writeText).not.toHaveBeenCalled();
});

it.each([[true, "text-success"], [false, ""]])("attached %s: a green plug only while the app holds the session", (attached, green) => {
  click(async () => {}, attached);
  const icon = document.querySelector('[data-testid="terminal-detach"] svg')!;
  expect(icon.classList.contains(attached ? "lucide-plug" : "lucide-unplug")).toBe(true);
  expect(icon.classList.contains("text-success")).toBe(!!green);
});
