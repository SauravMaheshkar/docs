import { type FilePath, joinSegments } from "../../util/path";
import type { QuartzEmitterPlugin } from "../types";
import fs from "fs";
import { STATIC_DIR } from "../../root";
import { glob } from "../../util/glob";
import { dirname } from "path";

export const Static: QuartzEmitterPlugin = () => ({
  name: "Static",
  async *emit({ argv, cfg }) {
    const fps = await glob("**", STATIC_DIR, cfg.configuration.ignorePatterns);
    const outputStaticPath = joinSegments(argv.output, "static");
    await fs.promises.mkdir(outputStaticPath, { recursive: true });
    for (const fp of fps) {
      const src = joinSegments(STATIC_DIR, fp) as FilePath;
      const dest = joinSegments(outputStaticPath, fp) as FilePath;
      await fs.promises.mkdir(dirname(dest), { recursive: true });
      await fs.promises.copyFile(src, dest);
      yield dest;
    }
  },
  async *partialEmit() {},
});
