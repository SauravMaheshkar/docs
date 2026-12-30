import { plugin } from "bun";
import path from "node:path";
import esbuild from "esbuild";
import { compileAsync } from "sass-embedded";

/**
 * Teaches Bun the two imports components rely on: a `.scss` file is its compiled
 * CSS, and an `*.inline.ts` file is its source bundled for the browser. Import
 * this before anything that reaches a component.
 */
plugin({
  name: "quartz-assets",
  setup(build) {
    build.onLoad({ filter: /\.scss$/ }, async (args) => {
      const { css } = await compileAsync(args.path, { style: "compressed" });
      return { loader: "object", exports: { default: css } };
    });

    build.onLoad({ filter: /\.inline\.ts$/ }, async (args) => {
      const { outputFiles } = await esbuild.build({
        entryPoints: [args.path],
        absWorkingDir: path.dirname(args.path),
        write: false,
        bundle: true,
        minify: true,
        platform: "browser",
        format: "esm",
      });
      return { loader: "object", exports: { default: outputFiles[0]?.text ?? "" } };
    });
  },
});
