import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { CompactContentFilters } from "@/components/CompactContentFilters";
import { ContentIndexEntrance } from "@/components/ContentIndexEntrance";
import { PageIntro } from "@/components/PageIntro";
import { comparePinnedFirst, type ContentMeta } from "@/lib/content";
import { getContentFilterHref, getPageSlots, queryValue, type UpdatedSortOrder } from "@/lib/content-filters";

type ArchiveFilters = Partial<Record<"category" | "page" | "tag" | "sort", string | string[]>>;
export type ArchivePageProps = { searchParams?: Promise<ArchiveFilters> };

type ContentArchiveProps<T extends ContentMeta> = {
  variant: "post" | "project";
  description: string;
  items: T[];
  perPage: number;
  filters?: ArchiveFilters;
  children: (page: { items: T[]; start: number; filterKey: string; sortOrder: UpdatedSortOrder }) => ReactNode;
};

export function ContentArchive<T extends ContentMeta>({
  variant, description, items, perPage, filters, children,
}: ContentArchiveProps<T>) {
  const isPost = variant === "post";
  const basePath = isPost ? "/posts" : "/projects";
  const category = queryValue(filters?.category);
  const tag = queryValue(filters?.tag);
  const sort = queryValue(filters?.sort);
  const sortOrder: UpdatedSortOrder = sort === "oldest" || sort === "earliest"
    ? "oldest" : sort === "latest" ? "latest" : "default";
  const categories = Array.from(new Set(items.map(item => item.category))).sort();
  const tags = Array.from(new Set(items.flatMap(item => item.tags))).sort();
  const results = items
    .filter(item => (!category || item.category === category) && (!tag || item.tags.includes(tag)))
    .sort((left, right) => {
      if (sortOrder === "default") return comparePinnedFirst(left, right);
      const difference = new Date(left.updatedAt).getTime() - new Date(right.updatedAt).getTime();
      return sortOrder === "oldest" ? difference : -difference;
    });
  const requestedPage = Number(queryValue(filters?.page));
  const totalPages = Math.max(1, Math.ceil(results.length / perPage));
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const pageStart = (currentPage - 1) * perPage;
  const pageHref = (page: number) => getContentFilterHref(basePath, { category, tag, sort: sortOrder, page });

  return (
    <>
      <Header />
      <ContentIndexEntrance variant={variant}>
        <div className="site-shell index-page">
          <div className="archive-intro-filters">
            <div className="acid-index-intro">
              <PageIntro
                title={<span className="acid-index-headline">{isPost ? "Posts" : "Projects"}<span className="acid-index-title-dot">.</span></span>}
                description={description}
              />
            </div>
            <CompactContentFilters
              activeCategory={category} activeTag={tag} basePath={basePath} categories={categories}
              tags={tags} filterItems={items.map(({ category, tags }) => ({ category, tags }))} sortOrder={sortOrder}
            />
          </div>

          {children({
            items: results.slice(pageStart, pageStart + perPage),
            start: pageStart + 1,
            filterKey: JSON.stringify([category, tag, sortOrder, currentPage]),
            sortOrder,
          })}
          {results.length === 0 && (
            <p className="archive-empty" role="status">
              {isPost ? "No posts match this filter." : "No projects match this filter. Try another category or tag."}
            </p>
          )}

          <div className="archive-bottom">
            {totalPages > 1 ? (
              <nav className="archive-pagination" aria-label={isPost ? "Post pagination" : "Project pagination"}>
                {currentPage > 1 ? (
                  <Link className="archive-page-arrow" href={pageHref(currentPage - 1)} rel="prev" aria-label="Previous page"><ChevronLeft size={18} aria-hidden="true" /></Link>
                ) : <span className="archive-page-arrow" aria-disabled="true" aria-label="Previous page"><ChevronLeft size={18} aria-hidden="true" /></span>}
                {getPageSlots(currentPage, totalPages).map((page, index) =>
                  page === "ellipsis" ? (
                    <span key={`gap-${index}`} aria-hidden="true">…</span>
                  ) : page === currentPage ? (
                    <span aria-current="page" className="archive-page-number" key={page}>{page}</span>
                  ) : (
                    <Link className="archive-page-number" href={pageHref(page)} key={page} aria-label={`Page ${page}`}>{page}</Link>
                  )
                )}
                {currentPage < totalPages ? (
                  <Link className="archive-page-arrow" href={pageHref(currentPage + 1)} rel="next" aria-label="Next page"><ChevronRight size={18} aria-hidden="true" /></Link>
                ) : <span className="archive-page-arrow" aria-disabled="true" aria-label="Next page"><ChevronRight size={18} aria-hidden="true" /></span>}
              </nav>
            ) : null}
            {results.length > 0 && (
              <p className="archive-count" role="status">
                {totalPages > 1 && `Page ${currentPage} of ${totalPages} · `}
                {results.length} {variant}{results.length !== 1 && "s"}
              </p>
            )}
            {totalPages > 7 && (
              <form className="archive-page-jump" action={basePath} method="get">
                {category && <input type="hidden" name="category" value={category} />}
                {tag && <input type="hidden" name="tag" value={tag} />}
                {sortOrder !== "default" && <input type="hidden" name="sort" value={sortOrder} />}
                <label htmlFor="archive-page">Go to page</label>
                <input id="archive-page" name="page" type="number" inputMode="numeric" min={1} max={totalPages} required />
                <button type="submit">Go</button>
              </form>
            )}
          </div>
        </div>
      </ContentIndexEntrance>
    </>
  );
}
