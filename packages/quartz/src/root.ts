import path from "node:path";

/** Folders of this package. */
export const SOURCE_DIR = import.meta.dirname;
export const STATIC_DIR = path.join(SOURCE_DIR, "..", "static");

export const WORKER_SCRIPT = path.join(SOURCE_DIR, "worker.ts");

/** Fonts downloaded for social images, kept so a rebuild works offline. */
export const FONT_CACHE_DIR = path.join(SOURCE_DIR, "..", "node_modules", ".cache", "quartz-fonts");
