<script lang="ts">
  // Plugged (green): the app holds the session's CLI, and a click ends it and copies the terminal resume command.
  // Unplugged: a click starts the CLI here again.
  import PlugIcon from "@lucide/svelte/icons/plug";
  import UnplugIcon from "@lucide/svelte/icons/unplug";
  import { copyFailText } from "@web/copy-text.ts";
  import { GHOST } from "@web/toolbar-logic.ts";
  import { resumeCommand } from "@web/toolbar-options.ts";
  import { t } from "@/lib/runes/i18n.svelte";

  interface Props {
    sessionId: string;
    cwd: string;
    /** The daemon has a CLI process for the session. */
    attached: boolean;
    /** session.detach; rejects with the daemon's error. */
    onDetach: () => Promise<unknown>;
    /** session.attach; rejects with the daemon's error. */
    onAttach: () => Promise<unknown>;
    onNotice?: (message: string) => void;
  }

  let { sessionId, cwd, attached, onDetach, onAttach, onNotice }: Props = $props();
  let busy = $state(false);
  const label = $derived(t(attached ? "app.terminal.detach" : "app.terminal.attach"));

  async function toggle() {
    busy = true;
    const command = resumeCommand(cwd, sessionId);
    try {
      if (!attached) return void (await onAttach());
      await onDetach();
      // Over plain HTTP there is no clipboard: the notice shows the command to copy by hand.
      const copied = await (navigator.clipboard?.writeText(command) ?? Promise.reject()).then(() => true, () => false);
      onNotice?.(copied ? t("app.terminal.detached") : copyFailText(command));
    } catch (e) {
      onNotice?.((e as Error).message);
    } finally {
      busy = false;
    }
  }
</script>

<button type="button" aria-label={label} title={label} data-testid="terminal-detach" data-attached={attached} disabled={busy} class="{GHOST} flex w-7 shrink-0 items-center justify-center px-0! max-md:h-11! max-md:w-11 pointer-coarse:w-11" onclick={toggle}>
  {#if attached}<PlugIcon aria-hidden="true" class="size-4 text-success" />{:else}<UnplugIcon aria-hidden="true" class="size-4" />{/if}
</button>
