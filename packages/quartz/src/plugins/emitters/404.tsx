import type { QuartzEmitterPluginInstance } from "../types";
import type { QuartzComponentProps } from "../../components/types";
import BodyConstructor from "../../components/Body";
import { pageResources, renderPage } from "../../components/renderPage";
import type { FullPageLayout, SharedLayout } from "../../cfg";
import type { FullSlug } from "../../util/path";
import { NotFound } from "../../components";
import { defaultProcessedContent } from "../vfile";
import { write } from "./helpers";
import { i18n } from "../../i18n";

export const NotFoundPage = (shared: SharedLayout): QuartzEmitterPluginInstance => {
  const opts: FullPageLayout = {
    ...shared,
    pageBody: NotFound(),
    beforeBody: [],
    left: [],
    right: [],
  };

  const { head: Head, pageBody, footer: Footer } = opts;
  const Body = BodyConstructor();

  return {
    name: "404Page",
    getQuartzComponents() {
      return [Head, Body, pageBody, Footer];
    },
    async *emit(ctx, _content, resources) {
      const cfg = ctx.cfg.configuration;
      const slug = "404" as FullSlug;

      const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`);
      const path = url.pathname as FullSlug;
      const notFound = i18n(cfg.locale).pages.error.title;
      const [tree, vfile] = defaultProcessedContent({
        slug,
        text: notFound,
        description: notFound,
        frontmatter: { title: notFound, tags: [] },
      });
      const externalResources = pageResources(path, resources);
      const componentData: QuartzComponentProps = {
        ctx,
        fileData: vfile.data,
        externalResources,
        cfg,
        children: [],
        tree,
        allFiles: [],
      };

      yield write({
        ctx,
        content: renderPage(cfg, slug, componentData, opts, externalResources),
        slug,
        ext: ".html",
      });
    },
    async *partialEmit() {},
  };
};
