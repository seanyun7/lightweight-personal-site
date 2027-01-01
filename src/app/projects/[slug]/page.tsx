import type { Metadata } from "next";
import { ExternalLink, Github } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ArticleLayout";
import { ProjectPostCollection } from "@/components/ProjectPostCollection";
import { RelatedContent } from "@/components/ContentMeta";
import Image from "next/image";
import { getAllContent, getAllProjects, getAllProjectPosts, getProjectBySlug } from "@/lib/content";

type ProjectDetailProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectDetail({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  if (project.layout === "collection") {
    return (
      <ArticleLayout
        item={project}
        collection={<ProjectPostCollection posts={getAllProjectPosts(project.slug)} projectSlug={project.slug} view={project.postView} />}
      />
    );
  }

  const related = getAllContent().filter((item) =>
    item.type === "post" ? project.relatedPosts.includes(item.slug) : project.relatedProjects.includes(item.slug)
  );

  return (
    <ArticleLayout
      item={project}
      details={(project.techStack.length > 0 || project.demoUrl || project.repositoryUrl) && (
        <aside data-project-enter aria-label="Project details" className="project-facts h-fit">
          {project.techStack.length > 0 && (
            <dl className="text-sm">
              <div><dt>Tools</dt><dd>{project.techStack.join(", ")}</dd></div>
            </dl>
          )}
          {project.repositoryUrl || project.demoUrl ? (
            <div className="mt-6 flex flex-col gap-2 border-t border-line pt-5">
              {project.repositoryUrl && (
                <a className="article-action minimal-action-link" href={project.repositoryUrl} rel="noreferrer" target="_blank">
                  <span><Github aria-hidden="true" size={16} />Repository</span>
                </a>
              )}
              {project.demoUrl && (
                <a className="article-action minimal-action-link" href={project.demoUrl} rel="noreferrer" target="_blank">
                  <span><ExternalLink aria-hidden="true" size={15} />Live Demo</span>
                </a>
              )}
            </div>
          ) : null}
        </aside>
      )}
      cover={project.coverImage && (
        <div data-project-enter className="project-hero-image">
          <Image alt="" className="object-cover" fill priority sizes="(max-width: 1080px) 100vw, 1000px" src={project.coverImageLight ?? project.coverImage} />
        </div>
      )}
      afterContent={<RelatedContent items={related} title="Related projects and posts" />}
    />
  );
}
