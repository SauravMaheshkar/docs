import "../loader";
import type { BuildState } from "../build";
import type { QuartzConfig } from "../cfg";
import type { Argv } from "../util/ctx";

/** Builds the site, and when serving keeps rebuilding it as the content changes. */
export async function loadAndBuild(argv: Argv, report: (state: BuildState) => void = () => {}) {
  // imported here because the loader has to be in place first
  const { default: build } = await import("../build");
  const site: { default: QuartzConfig } = await import(argv.config);
  await build(site.default, argv, report);
}
