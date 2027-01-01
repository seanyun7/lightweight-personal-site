import type { Metadata } from "next";
import Image from "next/image";
import { SocialLinks } from "@/components/SocialLinks";
import { ContentIndexEntrance } from "@/components/ContentIndexEntrance";
import { Header } from "@/components/Header";
import { PageIntro } from "@/components/PageIntro";
import { about, profile } from "@/data/site";

export const metadata: Metadata = { title: about.title, description: about.intro };

export default function AboutPage() {
  return (
    <>
      <Header />
      <ContentIndexEntrance variant="about">
        <div className="site-shell index-page">
          <div className="about-layout">
            <aside className="about-profile" aria-label={`${profile.name} profile`}>
              <div className="about-portrait">
                <Image
                  alt={profile.name}
                  className="object-cover"
                  fill
                  priority
                  sizes="(max-width: 700px) 96px, (max-width: 1023px) 240px, 272px"
                  src={profile.avatar}
                  unoptimized
                />
              </div>
              <p className="about-profile-name">{profile.name}</p>
              <p className="about-profile-role">{profile.role}</p>
              <nav className="about-contact profile-contact" aria-label={`Contact ${profile.name}`}><SocialLinks /></nav>
            </aside>

            <div className="about-copy min-w-0">
              <PageIntro title={<>{about.title}<span className="about-title-dot">.</span></>} />
              <p>{about.intro}</p>
              {about.sections.map(({ title, text, items }) => (
                <section className="about-stack" key={title}>
                  <h2>{title}</h2>
                  {text && <p className="about-stack-description">{text}</p>}
                  {items && items.length > 0 && (
                    <dl className="stack-grid">
                      {items.map(({ label, value }) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </ContentIndexEntrance>
    </>
  );
}
