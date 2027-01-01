import { Github, Linkedin, Link2 } from "lucide-react";
import { EmailContactDialog } from "@/components/EmailContactDialog";
import { AcidActionContent } from "@/components/AcidActionContent";
import { socialLinks } from "@/data/site";

export function SocialLinks({ footer = false }: { footer?: boolean }) {
  const className = footer ? "footer-link" : "social-link";
  const size = footer ? 14 : 17;
  const links = socialLinks.map(({ name, href }) => {
    const Icon = name === "GitHub" ? Github : name === "LinkedIn" ? Linkedin : Link2;
    const content = <AcidActionContent label={name} icon={<Icon size={size} />} />;
    if (!href) {
      return (
        <button className={className} key={name} type="button" disabled
          title={`${name} is not configured in this demo`}>{content}</button>
      );
    }
    return (
      <a className={className} key={name} href={href} target="_blank"
        rel="noopener noreferrer" aria-label={`${name} (opens in a new tab)`}>{content}</a>
    );
  });

  if (footer) return <>{links}<EmailContactDialog className="footer-email footer-link" iconSize={size} /></>;
  return <div className="social-links"><EmailContactDialog className={className} />{links}</div>;
}
