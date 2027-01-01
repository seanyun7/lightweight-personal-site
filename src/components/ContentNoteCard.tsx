import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ContentStatus } from "@/components/ContentMeta";
import { CONTENT_LABELS, getContentHref, type ContentMeta, type ProjectPostMeta } from "@/lib/content";

type ContentNoteCardProps = {
  item: ContentMeta | ProjectPostMeta;
  isPostsArchive?: boolean;
};

/** Metadata-first row shared by the homepage, post archive, collections and search. */
export function ContentNoteCard({ item, isPostsArchive = false }: ContentNoteCardProps) {
  const filterBasePath = isPostsArchive ? "/posts" : "/search";
  const coverImage = item.type !== "project-post" && item.coverImage && (item.coverImageLight ?? item.coverImage);
  const className = ["acid-post", coverImage && "acid-post-with-cover"].filter(Boolean).join(" ");
  return (
    <li className={className} data-notes-trigger="row">
      <span className="acid-post-rule" data-notes-reveal="rule" aria-hidden="true" />
      <article className="acid-post-body">
        <div className="acid-post-meta" data-notes-reveal="meta">
          {item.type === "project-post" ? (
            <>
              <Link className="minimal-meta-link" href={`/projects/${item.project}`}>Collection</Link>
              <span aria-hidden="true">/</span>
              <span className="acid-post-category">{item.section}</span>
            </>
          ) : (
            <>
              {!isPostsArchive && (
                <>
                  <Link className="minimal-meta-link" href={item.type === "post" ? "/posts" : "/projects"}>
                    {CONTENT_LABELS[item.type]}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <Link className="acid-post-category minimal-meta-link" href={`${filterBasePath}?category=${encodeURIComponent(item.category)}`}>{item.category}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <ContentStatus item={item} />
        </div>
        <h3 className="acid-post-title">
          <ArrowRight className="acid-post-push" size={24} aria-hidden="true" />
          <Link className="acid-post-link" href={getContentHref(item)}>
            <span className="acid-post-title-mask"><span className="acid-post-title-text" data-notes-reveal="heading">{item.title}</span></span>
          </Link>
        </h3>
        <p className="acid-post-summary" data-notes-reveal="summary">{item.summary}</p>
        <div className="acid-post-tags" data-notes-reveal="tags">
          {item.tags.map(tag => (
            <Link className="acid-post-tag minimal-action-link minimal-tag-link" href={`${filterBasePath}?tag=${encodeURIComponent(tag)}`} key={tag}>
              <span>{tag}</span>
            </Link>
          ))}
        </div>
      </article>
      {coverImage ? (
        <div className="acid-post-cover" aria-hidden="true">
          <div className="acid-post-cover-frame" data-notes-reveal="cover">
            <Image src={coverImage} alt="" fill sizes="(max-width: 700px) 120px, (max-width: 1080px) 24vw, 240px" />
          </div>
        </div>
      ) : null}
    </li>
  );
}
