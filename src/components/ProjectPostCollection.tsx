import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ProjectPostMeta, ProjectPostView } from "@/lib/content";
import { ContentNoteCard } from "@/components/ContentNoteCard";

type ProjectPostCollectionProps = {
  posts: ProjectPostMeta[];
  projectSlug: string;
  view: ProjectPostView;
};

export function ProjectPostCollection({ posts, projectSlug, view }: ProjectPostCollectionProps) {
  const sections = Array.from(new Set(posts.map(post => post.section)));
  const populatedSections = sections
    .map((section) => ({ section, posts: posts.filter((post) => post.section === section) }))
    .filter(({ posts: sectionPosts }) => sectionPosts.length > 0);

  if (view === "list") {
    return (
      <section className="project-posts" aria-label="Project posts">
        <h2 className="sr-only">Project posts</h2>
        <ul className="acid-notes-list minimal-note-list" role="list">
          {posts.map(post => <ContentNoteCard item={post} key={post.slug} />)}
        </ul>
      </section>
    );
  }

  return (
    <section className="project-posts mt-10 border-t border-line pt-10" aria-label="Project posts">
      <div className={`grid gap-8 ${populatedSections.length > 1 ? "md:grid-cols-2" : ""}`}>
        {populatedSections.map(({ section, posts: sectionPosts }) => (
          <section
            className="collection-column rounded-md border border-line bg-paper p-5 sm:p-6"
            key={section}
            aria-labelledby={`${section.toLowerCase().replace(/\s+/g, "-")}-title`}
          >
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <h3
                className="collection-section-title text-xl font-medium text-ink"
                id={`${section.toLowerCase().replace(/\s+/g, "-")}-title`}
              >
                {section}
              </h3>
              <span className="text-xs text-moss">{sectionPosts.length} posts</span>
            </div>
            <div className="mt-2">
              {sectionPosts.map((post) => (
                <Link
                  className="collection-post flex items-start justify-between gap-4 border-b border-line py-4 last:border-b-0"
                  href={`/projects/${projectSlug}/${post.slug}`}
                  key={post.slug}
                >
                  <ArrowRight aria-hidden="true" className="collection-post-push" size={20} />
                  <div className="collection-post-copy">
                    <p className="collection-post-title text-lg font-medium text-ink">{post.title}</p>
                    <p className="collection-post-summary mt-1.5 text-sm leading-5 text-moss">{post.summary}</p>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="collection-post-arrow mt-1 shrink-0 text-moss"
                    size={16}
                  />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
