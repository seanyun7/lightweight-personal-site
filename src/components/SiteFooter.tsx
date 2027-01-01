import Link from "next/link";
import { UserRound } from "lucide-react";
import { SocialLinks } from "@/components/SocialLinks";
import { AcidActionContent } from "@/components/AcidActionContent";
import { profile, site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell footer-bottom">
        <div className="footer-identity">
          <Link className="footer-brand" href="/">{site.name}</Link>
          <span>© {new Date().getFullYear()} {profile.name}</span>
        </div>
        <nav aria-label="Footer links">
          <Link className="footer-link" href="/about"><AcidActionContent label="About Me" icon={<UserRound size={14} />} /></Link>
          <SocialLinks footer />
        </nav>
      </div>
    </footer>
  );
}
