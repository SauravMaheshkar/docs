import chokidar from "chokidar";

/** Watches a content folder, reporting paths relative to it. */
export function watchContent(directory: string) {
  return chokidar.watch(".", {
    awaitWriteFinish: { stabilityThreshold: 250 },
    persistent: true,
    cwd: directory,
    ignoreInitial: true,
    // a vault is a git clone, and watching the fsmonitor socket in there throws
    ignored: /(^|[/\\])\.git([/\\]|$)/,
  });
}
