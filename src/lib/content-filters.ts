export type UpdatedSortOrder = "default" | "latest" | "oldest";
export type FilterItem = { category: string; tags: readonly string[] };
export type FilterChoice = { value: string; selected: boolean; disabled: boolean };

/** Next.js returns an array for repeated query keys. These controls select one value. */
export function queryValue(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
}

/** Build canonical filter and pagination links; a new selection starts at page one. */
export function getContentFilterHref(basePath: string, { category, tag, sort = "default", page = 1 }: {
  category?: string;
  tag?: string;
  sort?: UpdatedSortOrder;
  page?: number;
} = {}): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  if (sort !== "default") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** Each facet looks only at the other facet, so compatible alternatives remain selectable. */
export function getLinkedFilterChoices({ categories, tags, items, activeCategory, activeTag }: {
  categories: readonly string[];
  tags: readonly string[];
  items?: readonly FilterItem[];
  activeCategory?: string;
  activeTag?: string;
}): { categories: FilterChoice[]; tags: FilterChoice[] } {
  const availableCategories = new Set(items
    ? items.filter(item => !activeTag || item.tags.includes(activeTag)).map(item => item.category)
    : categories);
  const availableTags = new Set(items
    ? items.filter(item => !activeCategory || item.category === activeCategory).flatMap(item => [...item.tags])
    : tags);

  const choices = (values: readonly string[], active: string | undefined, available: Set<string>): FilterChoice[] => {
    // A stale or incompatible selection must still be listed and removable.
    const candidates = active && !values.includes(active) ? [active, ...values] : values;
    return candidates.map(value => ({ value, selected: value === active, disabled: value !== active && !available.has(value) }))
      .sort((left, right) => Number(right.selected) - Number(left.selected) || Number(left.disabled) - Number(right.disabled));
  };

  return {
    categories: choices(categories, activeCategory, availableCategories),
    tags: choices(tags, activeTag, availableTags),
  };
}

/** Keep the first, last and nearby pages visible in a bounded seven-slot strip. */
export function getPageSlots(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis", total];
  if (current >= total - 3) return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}
