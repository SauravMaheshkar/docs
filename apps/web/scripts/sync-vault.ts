/**
 * Replaces apps/web/vault with a fresh clone of the Obsidian vault. CI passes
 * VAULT_TOKEN to read the private repo; locally git's own credentials do.
 */
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { $ } from "bun";

const VAULT_REPO = "github.com/SauravMaheshkar/vault.git";
const vaultDir = path.join(import.meta.dirname, "..", "vault");

if (existsSync(path.join(vaultDir, ".git"))) {
  const uncommitted = await $`git -C ${vaultDir} status --porcelain`.text();
  const unpushed = await $`git -C ${vaultDir} log --branches --not --remotes --oneline`.text();
  if (uncommitted || unpushed) {
    console.error(`${vaultDir} has work that isn't pushed, and syncing would delete it:`);
    console.error(uncommitted + unpushed);
    process.exit(1);
  }
}

const token = process.env["VAULT_TOKEN"];
const credentials = token ? `x-access-token:${token}@` : "";

await rm(vaultDir, { recursive: true, force: true });
await $`git clone ${`https://${credentials}${VAULT_REPO}`} ${vaultDir}`;
