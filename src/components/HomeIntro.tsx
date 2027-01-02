import Image from "next/image";
import Link from "next/link";
import { Rss } from "lucide-react";
import { SocialLinks } from "@/components/SocialLinks";
import { AcidActionContent } from "@/components/AcidActionContent";
import { profile, site } from "@/data/site";

export function HomeIntro() {
  const aboutLink = <Link href="/about" className="minimal-action-link"><span>More about me</span></Link>;
  return (
    <section className="minimal-home-intro" aria-labelledby="site-title">
      <Link className="minimal-home-portrait" href="/about" aria-label={`About ${profile.name}`}>
        <Image src={profile.avatar} alt="" fill sizes="(max-width: 700px) 108px, 166px" unoptimized priority />
      </Link>
      <div className="minimal-home-heading">
        <h1 id="site-title" className="minimal-home-identity">
          <Link href="/about">{profile.name}</Link>
        </h1>
        <p className="minimal-home-role">{profile.role}</p>
      </div>
      <p className="minimal-home-bio">
        {profile.bio}{" "}
        <span className="intro-about-inline">{aboutLink}</span>
        <span className="minimal-home-site-intro">
          {profile.intro}
          <span className="intro-about-end"> {aboutLink}</span>
        </span>
      </p>
      <div className="profile-contact" role="group" aria-label="Contact and subscribe">
        <SocialLinks />
        <a className="subscribe-button" href={site.newsletter || "/rss"}>
          <AcidActionContent label={site.newsletter ? "Subscribe" : "RSS feed"} icon={<Rss size={17} />} />
        </a>
      </div>
    </section>
  );
}
