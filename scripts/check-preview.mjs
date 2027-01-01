import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { buildContent } from "./content/pipeline.mjs";

const require = createRequire(import.meta.url);
const { notes } = await buildContent();
const live = notes.filter(note => note.data.status === "published");
const server = spawn(process.execPath, [
  require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "0"
], { stdio: ["ignore", "pipe", "inherit"] });

try {
  const base = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Preview did not start")), 30000);
    server.once("exit", code => {
      clearTimeout(timeout);
      reject(new Error(`Preview stopped with code ${code}`));
    });
    let output = "";
    server.stdout.on("data", chunk => {
      output += chunk;
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url && output.includes("Ready")) {
        clearTimeout(timeout);
        resolve(url);
      }
    });
  });

  async function get(path) {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `Failed to load ${path}`);
    return response.text();
  }

  await get("/");
  await get("/about");
  const sitemap = await get("/sitemap.xml");
  for (const type of ["post", "project"]) {
    const path = `/${type}s`;
    const archive = await get(path);
    const entries = live.filter(note => note.type === type);
    if (!entries.length) continue;
    // Any published entry can be first when the archive is sorted or paginated.
    const entry = entries.find(note => archive.includes(`href="${path}/${note.slug}"`));
    assert.ok(entry, `${path} has no links to the ${entries.length} published entries`);
    await get(`${path}/${entry.slug}`);
    for (const note of entries) {
      assert.ok(sitemap.includes(`${path}/${note.slug}</loc>`), `Missing sitemap entry for ${note.slug}`);
    }
    console.log(`${path} passed (${entries.length} published)`);
  }
} finally {
  if (server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill("SIGTERM");
    await exited;
  }
}
