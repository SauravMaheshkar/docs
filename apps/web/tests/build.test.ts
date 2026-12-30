import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { $ } from "bun";

const appDir = path.join(import.meta.dirname, "..");

// The real config over a tiny vault, once per parsing path: a vault only gets
// worker threads by itself past 192 notes.
describe.each([1, 2])("quartz build with %d parser thread(s)", (concurrency) => {
  let output: string;
  const page = (file: string) => Bun.file(path.join(output, file)).text();

  beforeAll(async () => {
    output = await mkdtemp(path.join(tmpdir(), "docs-build-"));
    await $`bun run quartz build --directory tests/fixtures/vault --output ${output} --concurrency ${concurrency}`
      .cwd(appDir)
      .quiet();
  }, 60_000);

  afterAll(() => rm(output, { recursive: true, force: true }));

  test("emits notes, listings and site-wide files", () => {
    const files = [
      "index.html",
      "404.html",
      "notes/linked-note.html",
      "notes/linked-note-og-image.webp",
      "notes/index.html",
      "tags/maths.html",
      "index.css",
      "prescript.js",
      "postscript.js",
      "sitemap.xml",
      "index.xml",
      "favicon.ico",
      "static/contentIndex.json",
      "static/icon.png",
    ];
    expect(files.filter((file) => !existsSync(path.join(output, file)))).toEqual([]);
  });

  test("leaves drafts out", async () => {
    expect(existsSync(path.join(output, "notes/draft.html"))).toBe(false);
    expect(await page("static/contentIndex.json")).not.toContain("Secret");
  });

  test("resolves wikilinks and flags the broken ones", async () => {
    const html = await page("index.html");
    expect(html).toContain('href="./notes/linked-note"');
    expect(html).toContain("Broken Links");
  });

  test("renders the layout, callouts and maths", async () => {
    const html = await page("notes/linked-note.html");
    expect(html).toContain('class="breadcrumb-container"');
    expect(html).toContain('data-callout="tip"');
    expect(html).toContain("mjx-container");
  });

  test("names the note that failed to parse", async () => {
    const build =
      await $`bun run quartz build --directory tests/fixtures/broken-vault --output ${output}-broken --concurrency ${concurrency}`
        .cwd(appDir)
        .nothrow()
        .quiet();
    expect(build.exitCode).toBe(1);
    expect(build.stderr.toString()).toContain("Failed to process markdown");
    expect(build.stderr.toString()).toContain("broken-vault/index.md");
  }, 30_000);

  test("bundles browser scripts and styles", async () => {
    expect(await page("postscript.js")).toContain("spaNavigate");
    expect(await page("index.css")).toContain(".callout");
  });
});
