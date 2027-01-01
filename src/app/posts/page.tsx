import { site } from "@/data/site";
import { ContentArchive, type ArchivePageProps } from "@/components/ContentArchive";
import { ContentNoteCard } from "@/components/ContentNoteCard";
import { PostResultsList } from "@/components/PostResultsList";
import { getAllPosts } from "@/lib/content";

export const metadata = {
  title: "Posts",
  description: site.posts
};

export default async function PostsPage({ searchParams }: ArchivePageProps) {
  return (
    <ContentArchive
      variant="post"
      description={site.posts}
      items={getAllPosts()} perPage={5} filters={await searchParams}
    >
      {({ items, start, filterKey }) => (
        <>
          <h2 className="sr-only">Posts</h2>
          <PostResultsList filterKey={filterKey} start={start}>
            {items.map(post => <ContentNoteCard key={post.slug} item={post} isPostsArchive />)}
          </PostResultsList>
        </>
      )}
    </ContentArchive>
  );
}
