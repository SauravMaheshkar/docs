import type { ContentDetails } from "../src/plugins/emitters/contentIndex";
import type { FullSlug } from "../src/util/path";

declare global {
  interface CustomEventMap {
    prenav: CustomEvent<object>;
    nav: CustomEvent<{ url: FullSlug }>;
    themechange: CustomEvent<{ theme: "light" | "dark" }>;
    readermodechange: CustomEvent<{ mode: "on" | "off" }>;
  }

  interface Document {
    addEventListener<K extends keyof CustomEventMap>(
      type: K,
      listener: (this: Document, ev: CustomEventMap[K]) => void,
    ): void;
    removeEventListener<K extends keyof CustomEventMap>(
      type: K,
      listener: (this: Document, ev: CustomEventMap[K]) => void,
    ): void;
    dispatchEvent<K extends keyof CustomEventMap>(ev: CustomEventMap[K] | UIEvent): void;
  }

  interface Window {
    spaNavigate(url: URL, isBack?: boolean): void;
    addCleanup(fn: () => void): void;
  }

  type ContentIndex = Record<FullSlug, ContentDetails>;
  /** Declared by the script renderPage.tsx puts on every page. */
  const fetchData: Promise<ContentIndex>;
}
