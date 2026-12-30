import type { OxlintConfig } from "oxlint";

/**
 * Lives here rather than at the repo root because `turbo run lint` runs with
 * the package as its working directory. Built-in categories keep their default
 * severity.
 */
const config = {} satisfies OxlintConfig;

export default config;
