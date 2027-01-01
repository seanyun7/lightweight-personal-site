import assert from "node:assert/strict";
import test from "node:test";
import { getContentFilterHref, getLinkedFilterChoices, getPageSlots, queryValue } from "../../src/lib/content-filters.ts";

const categories = ["Engineering", "Design", "Data", "Empty"];
const tags = ["Cache", "Indexes", "Java", "Layout", "Shared", "Unused"];
const items = [
  { category: "Engineering", tags: ["Cache", "Java", "Shared"] },
  { category: "Engineering", tags: ["Indexes"] },
  { category: "Data", tags: ["Indexes", "Shared"] },
  { category: "Design", tags: ["Layout"] },
];
const available = choices => choices.filter(choice => !choice.disabled).map(choice => choice.value);

test("repeated search and archive parameters resolve to a single trimmed value", () => {
  assert.equal(queryValue(["  Spring Boot ", "Java"]), "Spring Boot");
  assert.equal(queryValue("  "), undefined);
  assert.equal(queryValue(undefined), undefined);
  assert.equal(queryValue(["2", "3"]), "2");
});

test("pagination always exposes the current page and both ends without duplicate numbers", () => {
  for (let total = 1; total <= 30; total++) {
    for (let page = 1; page <= total; page++) {
      const slots = getPageSlots(page, total);
      const numbers = slots.filter(slot => slot !== "ellipsis");
      assert.equal(slots.length, Math.min(7, total));
      assert.equal(slots[0], 1);
      assert.equal(slots.at(-1), total);
      assert.ok(numbers.includes(page));
      assert.ok(numbers.every((n, i) => i === 0 || n > numbers[i - 1]));
    }
  }
});

test("filter changes preserve update ordering and omit the default page and sort", () => {
  assert.equal(getContentFilterHref("/posts"), "/posts");
  assert.equal(getContentFilterHref("/posts", { sort: "default", page: 1 }), "/posts");
  const changed = new URL(getContentFilterHref("/posts", { category: "Engineering", sort: "latest" }), "https://example.test");
  assert.deepEqual(Object.fromEntries(changed.searchParams), { category: "Engineering", sort: "latest" });
  assert.equal(getContentFilterHref("/projects", { tag: "Cache" }), "/projects?tag=Cache");
});

test("pagination links retain both facets and encode special characters", () => {
  const href = getContentFilterHref("/posts", { category: "Algorithms & Data", tag: "C++", sort: "oldest", page: 2 });
  const page = new URL(href, "https://example.test");
  assert.equal(page.pathname, "/posts");
  assert.deepEqual(Object.fromEntries(page.searchParams), { category: "Algorithms & Data", tag: "C++", sort: "oldest", page: "2" });
});

test("each facet preserves compatible alternatives beyond the current result intersection", () => {
  const result = getLinkedFilterChoices({ categories, tags, items, activeCategory: "Engineering", activeTag: "Shared" });
  assert.deepEqual(available(result.categories), ["Engineering", "Data"]);
  // Indexes exists on a different Engineering article; it must remain selectable.
  assert.deepEqual(available(result.tags), ["Shared", "Cache", "Indexes", "Java"]);
});

test("selected values come first, followed by available and unavailable values in stable order", () => {
  const result = getLinkedFilterChoices({ categories, tags, items, activeCategory: "Data", activeTag: "Shared" });
  assert.deepEqual(result.categories.map(choice => choice.value), ["Data", "Engineering", "Design", "Empty"]);
  assert.deepEqual(result.tags.map(choice => choice.value), ["Shared", "Indexes", "Cache", "Java", "Layout", "Unused"]);
});

test("clearing a facet restores choices from the complete article set", () => {
  const categoryCleared = getLinkedFilterChoices({ categories, tags, items, activeTag: "Shared" });
  assert.deepEqual(available(categoryCleared.tags), ["Shared", "Cache", "Indexes", "Java", "Layout"]);
  const tagCleared = getLinkedFilterChoices({ categories, tags, items, activeCategory: "Engineering" });
  assert.deepEqual(available(tagCleared.categories), ["Engineering", "Design", "Data"]);
  assert.equal(tagCleared.categories.find(choice => choice.value === "Empty").disabled, true);
});

test("incompatible and stale selected values stay removable", () => {
  const result = getLinkedFilterChoices({ categories, tags, items, activeCategory: "Design", activeTag: "Cache" });
  assert.deepEqual(result.categories[0], { value: "Design", selected: true, disabled: false });
  assert.deepEqual(result.tags[0], { value: "Cache", selected: true, disabled: false });
  const stale = getLinkedFilterChoices({ categories, tags, items, activeTag: "Retired" });
  assert.deepEqual(stale.tags[0], { value: "Retired", selected: true, disabled: false });
});

test("an empty collection has no selectable terms, while callers without linkage data retain existing behavior", () => {
  const empty = getLinkedFilterChoices({ categories, tags, items: [] });
  assert.equal(available(empty.categories).length, 0);
  assert.equal(available(empty.tags).length, 0);
  const unlinked = getLinkedFilterChoices({ categories, tags });
  assert.deepEqual(available(unlinked.categories), categories);
  assert.deepEqual(available(unlinked.tags), tags);
});
