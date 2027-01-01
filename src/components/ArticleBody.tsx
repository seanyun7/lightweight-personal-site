import type { ReactNode } from "react";
import { MdxContent } from "@/components/MdxContent";
import { getTableOfContents } from "@/lib/content";
import { TableOfContents } from "@/components/TableOfContents";

type ArticleBodyProps = {
  afterContent?: ReactNode;
  source: string;
};

export function ArticleBody({ afterContent, source }: ArticleBodyProps) {
  const tableOfContents = getTableOfContents(source);

  return (
    <div className={tableOfContents.length > 0 ? "article-body grid gap-8 border-t border-line lg:grid-cols-[minmax(0,1fr)_12rem]" : "article-body border-t border-line"}>
      <div className="article-layout-content min-w-0 pt-10">
        <MdxContent source={source} />
        {afterContent}
      </div>

      {tableOfContents.length > 0 ? (
        <aside className="hidden pt-10 lg:block" aria-label="Table of contents">
          <TableOfContents items={tableOfContents} />
        </aside>
      ) : null}
    </div>
  );
}
