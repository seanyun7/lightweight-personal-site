import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { createRequire } from "node:module";
import { syncContent } from "./content/pipeline.mjs";

const require = createRequire(import.meta.url);
await syncContent();

// Coalesce atomic saves from Obsidian and serialize writes to the manifest.
let timer;
let pending = Promise.resolve();
const watcher = watch("obsidian", { recursive: true }, (_, file) => {
  if (file && !/^(posts|projects|project-posts|assets)(\/|\\|$)/.test(file)) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    pending = pending.then(async () => {
      const { notes } = await syncContent();
      console.log(`Synced ${notes.length} notes. Refresh the page to preview your changes.`);
    }).catch(error => console.error(error.message));
  }, 200);
});

const dev = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", ...process.argv.slice(2)], {
  stdio: "inherit"
});
dev.once("exit", code => {
  watcher.close();
  clearTimeout(timer);
  process.exitCode = code ?? 0;
});
