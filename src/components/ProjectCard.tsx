import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ContentStatus } from "@/components/ContentMeta";
import type { ProjectMeta } from "@/lib/content";
import { getContentFilterHref, type UpdatedSortOrder } from "@/lib/content-filters";

/** Keep the title’s natural word wrapping while its words roll inside their masks. */
function ProjectTitleText({ text }: { text: string }) {
  return text.split(/(\s+)/).map((word, index) => /\s/.test(word) ? word : (
    <span className="acid-project-roll-word" key={index}>
      <span className="acid-project-roll-reel">
        {word}
        {[1, 2, 3].map(copy => <span className="acid-project-roll-copy" aria-hidden="true" style={{ translate: `0 ${copy * 100}%` }} key={copy}>{word}</span>)}
      </span>
    </span>
  ));
}

export function ProjectCard({ project, sortOrder = "default" }: {
  project: ProjectMeta;
  sortOrder?: UpdatedSortOrder;
}) {
  const isCollection = project.layout === "collection";
  return (
    <div className="acid-project-slot">
      <div className="acid-project-reveal">
        <article className={`work-card acid-project-card ${isCollection ? "work-card-collection" : ""}`} aria-labelledby={`project-${project.slug}`}>
          {project.coverImage && (
            <Link className="work-card-art" href={`/projects/${project.slug}`} aria-label={`Explore ${project.title}`} tabIndex={-1}>
              <div className="acid-project-image-hover">
                <Image alt="" className={`content-cover ${isCollection ? "object-contain" : "object-cover"}`}
                  fill sizes="(max-width: 700px) 100vw, (max-width: 1080px) 50vw, 488px" src={project.coverImageLight ?? project.coverImage} />
              </div>
            </Link>
          )}
          <div className="work-card-copy">
            <div className="acid-project-meta" data-project-reveal-text>
              <Link className="acid-project-category minimal-meta-link" href={getContentFilterHref("/projects", { category: project.category, sort: sortOrder })}>{project.category}</Link>
              <span aria-hidden="true">/</span>
              <ContentStatus item={project} />
            </div>
            <Link className="acid-project-link" href={`/projects/${project.slug}`}>
              <h2 id={`project-${project.slug}`} aria-label={project.title}>
                <ArrowRight className="acid-project-title-arrow" size={24} aria-hidden="true" />
                <span className="acid-project-title-text" aria-hidden="true" data-project-reveal-text><ProjectTitleText text={project.title} /></span>
              </h2>
            </Link>
            <p data-project-reveal-text>{project.summary}</p>
            <div className="acid-project-tags" data-project-reveal-text>
              {project.tags.slice(0, 3).map(tag => <Link className="minimal-action-link minimal-tag-link" href={getContentFilterHref("/projects", { tag, sort: sortOrder })} key={tag}><span>{tag}</span></Link>)}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
