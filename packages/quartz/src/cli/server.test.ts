import { describe, expect, test } from "vitest";
import { redirectTarget } from "./server";

describe("redirectTarget", () => {
  const files = new Set(["/index.html", "/note.html", "/folder/index.html", "/image.png"]);
  const isFile = (fp: string) => files.has(fp);

  test.each([
    ["/", undefined],
    ["/note", undefined],
    ["/folder/", undefined],
    ["/image.png", undefined],
    ["/note/", "/note"],
    ["/folder", "/folder/"],
    ["/missing", undefined],
    ["/missing/", undefined],
  ])("%s -> %s", (pathname, expected) => {
    expect(redirectTarget(pathname, isFile)).toBe(expected);
  });
});
