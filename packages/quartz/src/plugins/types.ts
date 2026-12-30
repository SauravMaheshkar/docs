import type { PluggableList } from "unified";
import type { StaticResources } from "../util/resources";
import type { ProcessedContent } from "./vfile";
import type { QuartzComponent } from "../components/types";
import type { FilePath } from "../util/path";
import type { BuildCtx } from "../util/ctx";
import type { FullPageLayout, PageLayout, SharedLayout } from "../cfg";
import { VFile } from "vfile";

export interface PluginTypes {
  transformers: QuartzTransformerPluginInstance[];
  filters: QuartzFilterPluginInstance[];
  emitters: QuartzEmitterPluginInstance[];
}

type OptionType = object | undefined;
type ExternalResourcesFn = (ctx: BuildCtx) => Partial<StaticResources> | undefined;
export type QuartzTransformerPlugin<Options extends OptionType = undefined> = (
  opts?: Options,
) => QuartzTransformerPluginInstance;
export type QuartzTransformerPluginInstance = {
  name: string;
  textTransform?: (ctx: BuildCtx, src: string) => string;
  markdownPlugins?: (ctx: BuildCtx) => PluggableList;
  htmlPlugins?: (ctx: BuildCtx) => PluggableList;
  externalResources?: ExternalResourcesFn;
};

export type QuartzFilterPlugin<Options extends OptionType = undefined> = (
  opts?: Options,
) => QuartzFilterPluginInstance;
export type QuartzFilterPluginInstance = {
  name: string;
  shouldPublish(ctx: BuildCtx, content: ProcessedContent): boolean;
};

export type ChangeEvent = {
  type: "add" | "change" | "delete";
  path: FilePath;
  file?: VFile;
};

export type QuartzEmitterPlugin<Options extends OptionType = undefined> = (
  opts?: Options,
) => QuartzEmitterPluginInstance;
/** Emits pages, so unlike other emitters it can't do without a layout. */
export type PageEmitterPlugin<Options extends object = object> = (
  opts: SharedLayout & PageLayout & Partial<Pick<FullPageLayout, "pageBody">> & Options,
) => QuartzEmitterPluginInstance;
export type QuartzEmitterPluginInstance = {
  name: string;
  emit: (
    ctx: BuildCtx,
    content: ProcessedContent[],
    resources: StaticResources,
  ) => Promise<FilePath[]> | AsyncGenerator<FilePath>;
  partialEmit?: (
    ctx: BuildCtx,
    content: ProcessedContent[],
    resources: StaticResources,
    changeEvents: ChangeEvent[],
  ) => Promise<FilePath[]> | AsyncGenerator<FilePath> | null;
  /**
   * Returns the components (if any) that are used in rendering the page.
   * This helps Quartz optimize the page by only including necessary resources
   * for components that are actually used.
   */
  getQuartzComponents?: (ctx: BuildCtx) => QuartzComponent[];
  externalResources?: ExternalResourcesFn;
};
