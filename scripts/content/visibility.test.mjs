import assert from "node:assert/strict";
import test from "node:test";
import { comparePinnedFirst, getTableOfContents, isVisibleContentStatus, slugifyHeading } from "../../src/lib/content.ts";

test("only published content is public", () => {
  assert.equal(isVisibleContentStatus("published"), true);
  assert.equal(isVisibleContentStatus("draft"), false);
  assert.equal(isVisibleContentStatus("archived"), false);
});

test("heading slugs preserve Unicode text", () => {
  assert.equal(slugifyHeading("中文标题"), "中文标题");
  assert.deepEqual(
    getTableOfContents("# Repeated\n\n## Repeated\n\n### Repeated\n"),
    [
      { level: 2, title: "Repeated", id: "repeated-1" },
      { level: 3, title: "Repeated", id: "repeated-2" }
    ]
  );
});

test("pinned content sorts before recent unpinned content", () => {
  const items = [
    { pinned: false, updatedAt: "2026-08-25" },
    { pinned: true, updatedAt: "2026-08-12" },
    { pinned: true, updatedAt: "2026-08-24" },
    { pinned: false, updatedAt: "2026-08-20" }
  ];

  assert.deepEqual(
    items.sort(comparePinnedFirst),
    [
      { pinned: true, updatedAt: "2026-08-24" },
      { pinned: true, updatedAt: "2026-08-12" },
      { pinned: false, updatedAt: "2026-08-25" },
      { pinned: false, updatedAt: "2026-08-20" }
    ]
  );
});
