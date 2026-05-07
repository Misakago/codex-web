#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateSW } from "workbox-build";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const webviewRoot = path.resolve(projectRoot, "scratch/asar/webview");
const swDest = path.join(webviewRoot, "sw.js");

const { count, size, warnings } = await generateSW({
  swDest,
  globDirectory: webviewRoot,
  globPatterns: [
    "index.html",
    "manifest.json",
    "favicon.svg",
    "assets/**/*.{js,css,png,svg,webp,avif,woff,woff2,wasm,json}",
  ],
  globIgnores: [
    "**/*.map",
    "**/.DS_Store",
    "**/*.tmp",
    "**/*.temp",
    "assets/**/*.{mp4,mov,webm}",
  ],
  maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
  navigateFallback: "/index.html",
  navigateFallbackDenylist: [/^\/__backend\//, /^\/@fs\//],
  runtimeCaching: [
    {
      urlPattern:
        /^https?:\/\/[^/]+\/assets\/.*\.(?:js|css|png|svg|webp|avif|woff2?|wasm|json)$/i,
      handler: "CacheFirst",
      options: {
        cacheName: "codex-web-runtime-assets",
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 30 * 24 * 60 * 60,
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },
  ],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: false,
  sourcemap: false,
  mode: "production",
});

for (const warning of warnings) {
  console.warn(`[pwa] ${warning}`);
}

console.log(
  `[pwa] generated ${path.relative(projectRoot, swDest)} with ${count} precached files (${size} bytes)`,
);
