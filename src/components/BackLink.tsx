import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="back-link article-action" href={href}>
      <span><ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />{label}</span>
    </Link>
  );
}
