import path from "node:path";
import { styleText } from "node:util";
import chokidar from "chokidar";
import type { BuildState } from "../build";
import { SOURCE_DIR, STATIC_DIR } from "../root";
import type { Argv } from "../util/ctx";
import { watchContent } from "../util/watch";
import { startServer } from "./server";

/**
 * Serves the site and keeps it fresh. A module can't be unloaded, so builds run
 * in a child process and a source change replaces it:
 *
 *   dev (server, source watcher) ── spawns ──> watch.ts (builds, content watcher)
 *            ^────────────── "busy" / "idle" ──────────────┘
 */
export function devSite(argv: Argv, baseDir: string) {
  let idle = Promise.withResolvers<void>();
  const refreshClients = startServer(argv, baseDir, () => idle.promise);

  const setState = (state: BuildState) => {
    if (state === "busy") {
      idle.resolve(); // whoever waits on the old promise re-checks, see server.ts
      idle = Promise.withResolvers();
    } else {
      idle.resolve();
      refreshClients();
    }
  };

  const spawnBuild = () => {
    const child = Bun.spawn([process.execPath, path.join(SOURCE_DIR, "cli", "watch.ts")], {
      env: { ...process.env, QUARTZ_ARGV: JSON.stringify(argv) },
      stdio: ["ignore", "inherit", "inherit"],
      ipc: (state: BuildState) => {
        if (child === builder) setState(state);
      },
      onExit: () => {
        if (child !== builder) return;
        // failed on its own: serve what there is, and try again on the next change
        idle.resolve();
        console.error(styleText("red", "Build failed, waiting for a change..."));
      },
    });
    return child;
  };

  let builder: Bun.Subprocess = spawnBuild();
  const restart = () => {
    const old = builder;
    setState("busy");
    builder = spawnBuild();
    old.kill();
  };

  const onSourceChange = (file: string) => {
    if (!file.startsWith(STATIC_DIR) && !/\.(tsx?|scss)$/.test(file)) return;
    console.log(styleText("yellow", "Detected a source code change, restarting the build..."));
    restart();
  };
  // the builder watches the content while it lives
  const onContentChange = () => {
    if (builder.exitCode !== null) restart();
  };

  const watch = (paths: string | string[], onChange: (file: string) => void, depth?: number) =>
    chokidar
      .watch(paths, { ignoreInitial: true, ...(depth !== undefined && { depth }) })
      .on("add", onChange)
      .on("change", onChange)
      .on("unlink", onChange);
  watch([SOURCE_DIR, STATIC_DIR], onSourceChange);
  watch(path.dirname(argv.config), onSourceChange, 0); // the config and its neighbours
  watchContent(argv.directory).on("all", onContentChange);

  process.on("exit", () => builder.kill());
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => process.exit());
  console.log(styleText("gray", "hint: exit with ctrl+c"));
}
