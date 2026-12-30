import "./loader";
import workerpool from "workerpool";
import type { QuartzConfig } from "./cfg";
import type { MarkdownContent } from "./plugins/vfile";
import {
  createFileParser,
  createHtmlProcessor,
  createMarkdownParser,
  createMdProcessor,
} from "./processors/parse";
import type { BuildCtx, WorkerSerializableBuildCtx } from "./util/ctx";
import type { FilePath } from "./util/path";

/** Plugins are functions and can't cross threads, so each worker loads the config itself. */
async function restoreCtx(partialCtx: WorkerSerializableBuildCtx): Promise<BuildCtx> {
  const site: { default: QuartzConfig } = await import(partialCtx.argv.config);
  return { ...partialCtx, cfg: site.default };
}

// This thread's half of the parsing pool that processors/parse.ts runs.
workerpool.worker({
  async parseMarkdown(partialCtx: WorkerSerializableBuildCtx, fps: FilePath[]) {
    const ctx = await restoreCtx(partialCtx);
    return createFileParser(ctx, fps)(createMdProcessor(ctx));
  },
  async processHtml(partialCtx: WorkerSerializableBuildCtx, mds: MarkdownContent[]) {
    const ctx = await restoreCtx(partialCtx);
    return createMarkdownParser(ctx, mds)(createHtmlProcessor(ctx));
  },
});
