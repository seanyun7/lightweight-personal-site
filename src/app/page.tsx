import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AcidActionContent } from "@/components/AcidActionContent";
import { ContentNoteCard } from "@/components/ContentNoteCard";
import { ContentIndexEntrance } from "@/components/ContentIndexEntrance";
import { Header } from "@/components/Header";
import { HomeIntro } from "@/components/HomeIntro";
import { getHomeContent } from "@/lib/content";

export default function Home() {
  const { updates, postCount, projectCount } = getHomeContent(5);
  const archiveLinks = [
    { href: "/posts", label: "All posts", count: postCount },
    { href: "/projects", label: "All projects", count: projectCount }
  ];

  return (
    <>
      <Header />
      <ContentIndexEntrance variant="home">
        <div className="site-shell">
          <HomeIntro />

          <section aria-labelledby="recent-updates-title">
            <h2 className="minimal-home-recent-heading" id="recent-updates-title">Recent updates</h2>
            <ul className="acid-notes-list minimal-note-list minimal-home-updates" role="list">
              {updates.map((item) => <ContentNoteCard item={item} key={`${item.type}:${item.slug}`} />)}
            </ul>
            <nav className="minimal-home-archive-links" aria-label="All posts and projects">
              {archiveLinks.map(({ href, label, count }) => (
                <Link href={href} key={href}>
                  <AcidActionContent
                    label={<>{label} <span className="minimal-home-archive-count">{count}</span></>}
                    icon={<ArrowRight size={18} />}
                  />
                </Link>
              ))}
            </nav>
          </section>
        </div>
      </ContentIndexEntrance>
    </>
  );
}
