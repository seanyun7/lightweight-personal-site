import { Search } from "lucide-react";
import { Header } from "@/components/Header";
import { ContentNoteCard } from "@/components/ContentNoteCard";
import { PageIntro } from "@/components/PageIntro";
import { getContentHref, searchContent } from "@/lib/content";
import { queryValue } from "@/lib/content-filters";

type SearchPageProps = {
  searchParams?: Promise<Partial<Record<"q" | "category" | "tag", string | string[]>>>;
};

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const filters = await searchParams;
  const query = queryValue(filters?.q) ?? "";
  const category = queryValue(filters?.category);
  const tag = queryValue(filters?.tag);
  const hasSearch = Boolean(query || category || tag);
  const results = searchContent(query, { category, tag });
  const searchDescription = [
    query ? `text “${query}”` : null,
    category ? `category “${category}”` : null,
    tag ? `tag “${tag}”` : null
  ].filter(Boolean).join(" and ");

  return (
    <>
      <Header />
      <main className="site-shell index-page minimal-page acid-page search-page">
        <PageIntro title="Search" description="Find projects and posts by title, topic, or tag." />
        <form className="search-page-form mt-8 flex items-center gap-3 rounded-md border border-line px-4" action="/search">
          <Search aria-hidden="true" className="text-moss" size={20} />
          <input aria-label="Search all content" autoFocus className="h-14 w-full bg-transparent outline-none" defaultValue={query} name="q" placeholder="Search posts, projects, and tags..." type="search" />
        </form>
        {hasSearch ? <p className="mt-6 text-sm text-moss">{results.length} result{results.length === 1 ? "" : "s"} for {searchDescription}</p> : null}

        <div className="mt-4">
          {results.length > 0 && (
            <>
              <h2 className="sr-only">Search results</h2>
              <ul className="acid-notes-list minimal-note-list" role="list">
                {results.map(item => <ContentNoteCard key={getContentHref(item)} item={item} />)}
              </ul>
            </>
          )}
          {hasSearch && results.length === 0 ? <p className="border-b border-line py-12 text-sm text-moss">No content matched your search.</p> : null}
        </div>
      </main>
    </>
  );
}
