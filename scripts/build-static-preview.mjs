#!/usr/bin/env node
/**
 * Builds a static, no-index copy of the public site for a private design
 * preview (for example a sign-in-protected Vercel deployment).
 *
 * It builds the app with Nitro's node-server preset instead of the Cloudflare
 * one, starts it locally, crawls the public pages and writes their HTML plus
 * the built assets to ./preview-static. Server routes (forms, payments, AI)
 * do not exist in the copy, so build it with VITE_INQUIRY_DEMO=true to make
 * the homepage inquiry form say it is a demo.
 *
 * Production builds and deploys never use this script.
 *
 *   VITE_INQUIRY_DEMO=true node scripts/build-static-preview.mjs
 */
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "preview-static");
const tmpConfig = path.join(root, "vite.static-preview.tmp.config.ts");
const port = 4317;
const origin = `http://127.0.0.1:${port}`;
const SKIP =
  /^\/(api|admin|account|briefs|projects|proposals|portal(?!\/login)|checkout|mcp|_serverFn)/;
const MAX_PAGES = 60;

function run(cmd, args, env = {}) {
  const result = spawnSync(cmd, args, { stdio: "inherit", env: { ...process.env, ...env } });
  if (result.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed`);
}

// 1. Build with the node-server preset (vite.config.ts itself is untouched).
const config = readFileSync(path.join(root, "vite.config.ts"), "utf8");
if (!config.includes('preset: "cloudflare-module"')) throw new Error("Unexpected vite.config.ts");
writeFileSync(tmpConfig, config.replace('preset: "cloudflare-module"', 'preset: "node-server"'));
try {
  rmSync(path.join(root, ".output"), { recursive: true, force: true });
  run("npx", ["vite", "build", "-c", tmpConfig]);
} finally {
  rmSync(tmpConfig, { force: true });
}

// The app aliases tslib to its ESM file; give the server bundle the whole package.
const serverTslib = path.join(root, ".output/server/node_modules/tslib");
rmSync(serverTslib, { recursive: true, force: true });
cpSync(path.join(root, "node_modules/tslib"), serverTslib, { recursive: true });

// 2. Serve it and crawl the public pages.
const server = spawn("node", [".output/server/index.mjs"], {
  env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
  stdio: "ignore",
});

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(origin + "/");
      if (res.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Preview server did not start");
}

function linksIn(html) {
  const found = new Set();
  for (const match of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = match[1];
    if (/\.[a-z0-9]{2,5}$/i.test(href)) continue; // files, not pages
    if (SKIP.test(href)) continue;
    found.add(href.replace(/\/$/, "") || "/");
  }
  return found;
}

try {
  await waitForServer();
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(path.join(root, ".output/public"), outDir, {
    recursive: true,
    filter: (src) => !src.endsWith(".map"),
  });

  const queue = ["/"];
  const seen = new Set(queue);
  let saved = 0;
  while (queue.length && saved < MAX_PAGES) {
    const page = queue.shift();
    const res = await fetch(origin + page, { redirect: "manual" });
    if (res.status !== 200) {
      console.log(`skip ${page} (${res.status})`);
      continue;
    }
    let html = await res.text();
    html = html.replace("<head>", '<head><meta name="robots" content="noindex, nofollow" />');
    const file = page === "/" ? "index.html" : path.join(page.slice(1), "index.html");
    mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
    writeFileSync(path.join(outDir, file), html);
    saved++;
    console.log(`saved ${page}`);
    for (const link of linksIn(html)) {
      if (!seen.has(link)) {
        seen.add(link);
        queue.push(link);
      }
    }
  }
  writeFileSync(path.join(outDir, "robots.txt"), "User-agent: *\nDisallow: /\n");
  if (!existsSync(path.join(outDir, "index.html"))) throw new Error("Homepage was not saved");
  console.log(`Static preview: ${saved} pages in ${path.relative(root, outDir)}/`);
} finally {
  server.kill();
}
