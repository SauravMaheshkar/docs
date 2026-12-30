import { existsSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { styleText } from "node:util";
import serveHandler from "serve-handler";
import { WebSocketServer } from "ws";
import type { Argv } from "../util/ctx";

const HEADERS = [
  { source: "**/*.*", headers: [{ key: "Content-Disposition", value: "inline" }] },
  { source: "**/*.webp", headers: [{ key: "Content-Type", value: "image/webp" }] },
  // avif would otherwise be displayed as text
  { source: "**/*.avif", headers: [{ key: "Content-Type", value: "image/avif" }] },
];

/** Starts the preview server and returns a function that reloads every open page. */
export function startServer(
  argv: Argv,
  baseDir: string,
  whenIdle: () => Promise<void>,
): () => void {
  const isFile = (fp: string) => existsSync(path.posix.join(argv.output, fp));

  const server = http.createServer(async (req, res) => {
    // never read a page halfway through a build, nor through the one that followed it
    for (let idle; idle !== whenIdle();) await (idle = whenIdle());
    const requested = req.url ?? "/";
    if (!requested.startsWith(baseDir)) {
      const hint = "(warning: link outside of site, this is likely a Quartz bug)";
      console.log(styleText("red", `[404] ${requested} ${hint}`));
      res.writeHead(404).end();
      return;
    }

    const url = requested.slice(baseDir.length) || "/";
    const pathname = url.split("?")[0] ?? "/";
    const target = redirectTarget(pathname, isFile);
    if (target !== undefined) {
      const location = baseDir + target;
      res.writeHead(302, { Location: location }).end();
      console.log(styleText("yellow", "[302]") + styleText("gray", ` ${requested} -> ${location}`));
      return;
    }

    req.url = isFile(resolvePage(pathname)) ? pathname : url;
    await serveHandler(req, res, {
      public: argv.output,
      directoryListing: false,
      headers: HEADERS,
    });
    const ok = res.statusCode >= 200 && res.statusCode < 300;
    console.log(
      styleText(ok ? "green" : "red", `[${res.statusCode}]`) + styleText("gray", ` ${requested}`),
    );
  });

  server.listen(argv.port);
  const sockets = new WebSocketServer({ port: argv.wsPort });
  console.log(
    styleText(
      "cyan",
      `Started a Quartz server listening at http://localhost:${argv.port}${baseDir}`,
    ),
  );

  return () => {
    for (const client of sockets.clients) client.send("rebuild");
  };
}

/** The file that serves a path: /a/ is a/index.html, /a is a.html, /a.png is itself. */
function resolvePage(pathname: string): string {
  if (pathname.endsWith("/")) return path.posix.join(pathname, "index.html");
  return path.extname(pathname) === "" ? `${pathname}.html` : pathname;
}

/** Where to send a path that only exists with, or only without, its trailing slash. */
export function redirectTarget(
  pathname: string,
  isFile: (fp: string) => boolean,
): string | undefined {
  if (isFile(resolvePage(pathname))) return undefined;
  const other = pathname.endsWith("/") ? pathname.slice(0, -1) : `${pathname}/`;
  return other !== "" && isFile(resolvePage(other)) ? other : undefined;
}
