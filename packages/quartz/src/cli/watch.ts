/** The child process of `quartz dev`: builds, then rebuilds as the content changes. */
import type { Argv } from "../util/ctx";
import { loadAndBuild } from "./run";

const argv: Argv = JSON.parse(process.env["QUARTZ_ARGV"]!);
await loadAndBuild(argv, (state) => process.send?.(state));
