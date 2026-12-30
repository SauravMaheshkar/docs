#!/usr/bin/env bun
import path from "node:path";
import { parseArgs, styleText } from "node:util";
import { version } from "../../package.json";
import type { Argv } from "../util/ctx";
import { devSite } from "./dev";
import { loadAndBuild } from "./run";

const USAGE = `Usage: quartz <build|dev> [options]

  --config         site config, default quartz.config.ts
  --directory, -d  content folder, default content
  --output, -o     output folder, default public
  --verbose, -v    log every file
  --concurrency    parser threads, default picked from the number of notes

dev only:
  --baseDir        path to serve the site under, such as /docs
  --port           default 8080
  --wsPort         live reload socket, default 3001
  --remoteDevHost  host for that socket when not developing on localhost`;

function parse() {
  return parseArgs({
    allowPositionals: true,
    options: {
      config: { type: "string", default: "quartz.config.ts" },
      directory: { type: "string", short: "d", default: "content" },
      output: { type: "string", short: "o", default: "public" },
      verbose: { type: "boolean", short: "v", default: false },
      concurrency: { type: "string" },
      baseDir: { type: "string", default: "" },
      port: { type: "string", default: "8080" },
      wsPort: { type: "string", default: "3001" },
      remoteDevHost: { type: "string" },
    },
  });
}

function toInteger(name: string, value: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`--${name} must be a positive integer, got "${value}"`);
  }
  return parsed;
}

async function main() {
  const { positionals, values } = parse();
  const [command] = positionals;
  if (positionals.length !== 1 || (command !== "build" && command !== "dev")) {
    throw new Error(USAGE);
  }

  const argv: Argv = {
    config: path.resolve(values.config),
    directory: values.directory,
    output: values.output,
    verbose: values.verbose,
    serve: command === "dev",
    port: toInteger("port", values.port),
    wsPort: toInteger("wsPort", values.wsPort),
    ...(values.remoteDevHost && { remoteDevHost: values.remoteDevHost }),
    ...(values.concurrency && { concurrency: toInteger("concurrency", values.concurrency) }),
  };

  console.log(`\n${styleText(["bgGreen", "black"], ` Quartz v${version} `)}\n`);
  if (command === "build") return loadAndBuild(argv);

  const baseDir = values.baseDir.replace(/^\/*(?=.)/, "/").replace(/\/+$/, "");
  return devSite(argv, baseDir);
}

try {
  await main();
} catch (err) {
  console.error(styleText("red", err instanceof Error ? err.message : String(err)));
  process.exit(1);
}
