import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function AcidActionContent({ label, icon }: { label: ReactNode; icon?: ReactNode }) {
  return (
    <span className={`acid-action-content${icon ? "" : " acid-action-text-only"}`}>
      <ArrowRight className="acid-action-arrow" size={14} aria-hidden="true" />
      <span className="acid-action-label">{label}</span>
      {icon ? <span className="acid-action-icon" aria-hidden="true">{icon}</span> : null}
    </span>
  );
}
