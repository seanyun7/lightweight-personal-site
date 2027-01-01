import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ArticleLayout";
import { getAllProjectPosts, getProjectBySlug, getProjectPostBySlug } from "@/lib/content";

type ProjectPostPageProps = { params: Promise<{ slug: string; postSlug: string }> };

export function generateStaticParams() {
  return getAllProjectPosts().map((post) => ({ slug: post.project, postSlug: post.slug }));
}

export async function generateMetadata({ params }: ProjectPostPageProps): Promise<Metadata> {
  const { slug, postSlug } = await params;
  const project = getProjectBySlug(slug);
  const post = getProjectPostBySlug(slug, postSlug);
  return project && post ? { title: `${post.title} | ${project.title}`, description: post.summary } : {};
}

export default async function ProjectPostPage({ params }: ProjectPostPageProps) {
  const { slug, postSlug } = await params;
  const project = getProjectBySlug(slug);
  const post = getProjectPostBySlug(slug, postSlug);
  if (!project || project.layout !== "collection" || !post) notFound();

  return <ArticleLayout item={post} parentTitle={project.title} />;
}
