// A Claude Code background job keeps its session: the CLI refuses to resume it elsewhere until the job is stopped.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { claudeBin } from "./claude-bin.ts";

const run = promisify(execFile);

/**
 * `claude stop <job>`: ends the job's process, the conversation is kept. The `claude` of PATH first: it is the version that
 * started the job; the SDK's bundled one when there is none (a daemon started from a launcher).
 */
export async function stopJob(job: string, env: NodeJS.ProcessEnv) {
  const stop = (bin: string) => run(bin, ["stop", job], { env, timeout: 20_000 });
  try {
    await stop("claude");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    await stop(claudeBin());
  }
}
