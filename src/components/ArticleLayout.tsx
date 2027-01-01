import Link from "next/link";
import type { ReactNode } from "react";
import { BackLink } from "@/components/BackLink";
import { ArticleBody } from "@/components/ArticleBody";
import { ContentStatus, TagList } from "@/components/ContentMeta";
import { ProjectPresentation } from "@/components/ProjectPresentation";
import { Header } from "@/components/Header";
import type { Post, Project, ProjectPost } from "@/lib/content";

type ArticleLayoutProps = {
  item: Post | Project | ProjectPost;
  parentTitle?: string;
  details?: ReactNode;
  cover?: ReactNode;
  collection?: ReactNode;
  afterContent?: ReactNode;
};

/** All published notes use the same metadata, title, summary and tag order. */
export function ArticleLayout({ item, parentTitle, details, cover, collection, afterContent }: ArticleLayoutProps) {
  const back = item.type === "post" ? { href: "/posts", label: "Back to Posts" }
    : item.type === "project" ? { href: "/projects", label: "Back to Projects" }
    : { href: `/projects/${item.project}`, label: "Back to Collection" };
  const intro = (
    <header className="article-intro" data-project-enter="">
      <div className="article-meta">
        {item.type === "project-post" ? (
          <>
            <Link className="minimal-meta-link" href={back.href}>{parentTitle ?? item.project}</Link>
            <span aria-hidden="true">/</span>
            <span>{item.section}</span>
          </>
        ) : (
          <Link className="minimal-meta-link" href={`/search?category=${encodeURIComponent(item.category)}`}>{item.category}</Link>
        )}
        <span aria-hidden="true">/</span>
        <ContentStatus item={item} />
      </div>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>
      {item.tags.length > 0 && <TagList item={item} />}
    </header>
  );

  const content = (
    <>
      <BackLink {...back} />
      <article>
        {details ? <div className="project-overview">{intro}{details}</div> : intro}
        {cover}
        {collection ?? <ArticleBody source={item.content} afterContent={afterContent} />}
      </article>
      <div className="article-back-bottom mt-14 flex justify-end">
        <BackLink {...back} />
      </div>
    </>
  );

  const className = "minimal-page article-page acid-page acid-article-page";
  return (
    <>
      <Header />
      {item.type === "post" ? <main className={className}>{content}</main> : (
        <ProjectPresentation contentKey={`${back.href}/${item.slug}`} className={className}>
          {content}
        </ProjectPresentation>
      )}
    </>
  );
}
