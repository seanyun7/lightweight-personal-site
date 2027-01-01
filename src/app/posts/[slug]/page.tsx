import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ArticleLayout";
import { RelatedContent } from "@/components/ContentMeta";
import { getAllPosts, getAllContent, getPostBySlug } from "@/lib/content";

type PostDetailProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function PostDetail({ params }: PostDetailProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const allContent = getAllContent();
  const related = allContent.filter((item) =>
    item.type === "post" ? post.relatedPosts.includes(item.slug) : post.relatedProjects.includes(item.slug)
  );

  return (
    <ArticleLayout
      item={post}
      afterContent={<RelatedContent items={related} title="Related projects and posts" />}
    />
  );
}
