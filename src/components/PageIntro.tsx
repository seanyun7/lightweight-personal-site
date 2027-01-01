import type { ReactNode } from "react";

export function PageIntro({ title, description }: { title: ReactNode; description?: string }) {
  return (
    <header className="page-intro">
      <h1>{title}</h1>
      {description ? <p className="page-intro-description">{description}</p> : null}
    </header>
  );
}
