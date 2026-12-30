import { afterAll, beforeAll, expect, test } from "bun:test";
import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const appDir = path.join(import.meta.dirname, "..");
const url = "http://localhost:18080/";

let root: string;
let vault: string;
let socket: { stop(): void };
let server: Bun.Subprocess;

beforeAll(async () => {
  root = await mkdtemp(path.join(tmpdir(), "docs-dev-"));
  vault = path.join(root, "vault");
  await cp(path.join(import.meta.dirname, "fixtures/vault"), vault, { recursive: true });
  // the real vault is a git clone, where fsmonitor keeps a socket no watcher can open
  await mkdir(path.join(vault, ".git"));
  socket = Bun.listen({ unix: path.join(vault, ".git", "ipc"), socket: { data() {} } });

  const options = ["--directory", vault, "--output", path.join(root, "public")];
  const ports = ["--port", "18080", "--wsPort", "13001"];
  server = Bun.spawn(["bun", "run", "quartz", "dev", ...options, ...ports], {
    cwd: appDir,
    stdio: ["ignore", "ignore", "inherit"],
  });
});

afterAll(async () => {
  server.kill();
  await server.exited;
  socket.stop();
  await rm(root, { recursive: true, force: true });
});

/** Polls the home page until it has the text, or the server dies. */
async function homeShows(text: string): Promise<boolean> {
  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    const html = await fetch(url).then(
      (res) => res.text(),
      () => "",
    );
    if (html.includes(text)) return true;
    await Bun.sleep(100);
  }
  return false;
}

test("serves the site, follows edits and survives a broken note", async () => {
  const home = path.join(vault, "index.md");
  expect(await homeShows("linked note")).toBe(true);

  await Bun.write(home, "---\ntitle: Home\n---\n\nEdited once.\n");
  expect(await homeShows("Edited once.")).toBe(true);

  await Bun.write(home, "---\ntitle: [unclosed\n---\n");
  await Bun.sleep(1500);
  await Bun.write(home, "---\ntitle: Home\n---\n\nEdited twice.\n");
  expect(await homeShows("Edited twice.")).toBe(true);
}, 40_000);
