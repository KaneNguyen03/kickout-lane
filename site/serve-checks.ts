import { createServer } from "vite";

export const serveChecks = async () => {
  const server = await createServer({
    root: "site/line-check",
    configFile: false,
    logLevel: "silent",
    cacheDir: "../../node_modules/.vite-line-check",
    optimizeDeps: { noDiscovery: true },
    server: {
      host: "127.0.0.1",
      port: 0,
      hmr: false,
      headers: {
        "Cross-Origin-Opener-Policy": "same-origin",
        "Cross-Origin-Embedder-Policy": "require-corp",
      },
    },
  });
  await server.listen();
  const [address = ""] = server.resolvedUrls?.local ?? [];
  return { server, address };
};
