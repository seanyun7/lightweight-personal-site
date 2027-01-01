import { Pin } from "lucide-react";
import Link from "next/link";
import { CONTENT_LABELS, formatContentDate, getContentHref, type ContentMeta as ContentMetaType } from "@/lib/content";

export function ContentStatus({ item }: { item: { updatedAt: string; pinned?: boolean } }) {
  if (item.pinned) {
    return <span className="content-pinned"><Pin size={11} aria-hidden="true" />Pinned</span>;
  }
  const date = formatContentDate(item.updatedAt);
  return <time dateTime={item.updatedAt} aria-label={`Updated ${date}`}>{date}</time>;
}

export function TagList({ item, limit }: { item: { tags: string[] }; limit?: number }) {
  return (
    <div className="article-intro-tags flex flex-wrap gap-x-5 gap-y-2">
      {item.tags.slice(0, limit).map(tag => (
        <Link className="minimal-action-link minimal-tag-link" href={`/search?tag=${encodeURIComponent(tag)}`} key={tag}>
          <span>{tag}</span>
        </Link>
      ))}
    </div>
  );
}

export function RelatedContent({ items, title }: { items: ContentMetaType[]; title: string }) {
  if (items.length === 0) return null;

  return (
    <section className="related-content mt-14 border-t border-line pt-8" aria-labelledby={`${title.toLowerCase().replace(/\s+/g, "-")}-title`}>
      <h2 className="related-heading text-xs font-medium uppercase text-moss" id={`${title.toLowerCase().replace(/\s+/g, "-")}-title`}>{title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <Link className="related-link" href={getContentHref(item)} key={`${item.type}-${item.slug}`}>
            <span className="content-type">{CONTENT_LABELS[item.type]} / {item.category}</span>
            <strong>{item.title}</strong>
            <span>{item.summary}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
