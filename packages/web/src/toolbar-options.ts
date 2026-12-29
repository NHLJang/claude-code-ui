import { ALL_CAPABILITIES, type Effort, type EngineCapabilities, type ModelInfo, type PermissionMode } from "@claude-ui/protocol";
import type { Key } from "./i18n.ts";

/** Claude Code's names for the modes (config is OpenCode's); `short` fits the toolbar on a phone. */
export const MODE_KEYS: Record<PermissionMode, { label: Key; short: Key }> = {
  config: { label: "app.toolbar.mode.config", short: "app.toolbar.modeShort.config" },
  default: { label: "app.toolbar.mode.default", short: "app.toolbar.modeShort.default" },
  acceptEdits: { label: "app.toolbar.mode.acceptEdits", short: "app.toolbar.modeShort.acceptEdits" },
  plan: { label: "app.toolbar.mode.plan", short: "app.toolbar.modeShort.plan" },
  bypassPermissions: { label: "app.toolbar.mode.bypassPermissions", short: "app.toolbar.modeShort.bypassPermissions" },
  auto: { label: "app.toolbar.mode.auto", short: "app.toolbar.modeShort.auto" },
  dontAsk: { label: "app.toolbar.mode.dontAsk", short: "app.toolbar.modeShort.dontAsk" },
};

export const EFFORT_LABEL: Record<Effort, Key> = {
  default: "app.toolbar.effort.default",
  low: "app.toolbar.effort.low",
  medium: "app.toolbar.effort.medium",
  high: "app.toolbar.effort.high",
  xhigh: "app.toolbar.effort.xhigh",
  max: "app.toolbar.effort.max",
};

/** An effort choice's text; "default" names the level it runs (`used`: ContextUsage.effort) when that is known. */
export const effortText = (e: Effort, current: Effort, used: string | undefined, t: (k: Key) => string) =>
  e === "default" && current === "default" && used && Object.hasOwn(EFFORT_LABEL, used) ? `${t(EFFORT_LABEL[e])} · ${t(EFFORT_LABEL[used as Effort])}` : t(EFFORT_LABEL[e]);

/** The model's effort levels plus "default"; none when the model does not support effort or the Engine has no effort (the chooser is hidden). */
export function effortOptions(models: ModelInfo[], model: string, caps: EngineCapabilities = ALL_CAPABILITIES): Effort[] {
  if (!caps.effort) return [];
  const m = models.find((x) => x.value === model);
  return m?.supportsEffort && m.supportedEffortLevels?.length ? ["default", ...m.supportedEffortLevels] : [];
}

/** The model list with the "default" row naming the model it runs (`used`: ContextUsage.model). Only while "default" is picked: after another pick, `used` says nothing about the default. */
export function nameDefaultModel(models: ModelInfo[], model: string, used?: string): ModelInfo[] {
  if (model !== "default" || !used) return models;
  const name = models.find((m) => m.value !== "default" && (m.value === used || m.resolvedModel === used))?.displayName ?? used;
  return models.map((m) => (m.value === "default" ? { ...m, displayName: `${m.displayName.replace(/\s*\(recommended\)\s*$/i, "")} · ${name}` } : m));
}

/** The shell line that resumes a Claude session in a terminal (POSIX quoting). */
export const resumeCommand = (cwd: string, sessionId: string) => `cd '${cwd.replaceAll("'", `'\\''`)}' && claude --resume ${sessionId}`;
