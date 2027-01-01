"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useHistoryNavigation } from "@/components/InteractionMode";
import { createPostReveal } from "@/lib/post-reveal";

const ENTRY_STAGES = [
  { selector: ".acid-index-headline", offset: 16, delay: 0, duration: 300 },
  { selector: ".page-intro-description", offset: 8, delay: 50, duration: 250 },
  { selector: ".content-filters-compact", offset: 6, delay: 100, duration: 250 },
];

const ABOUT_STAGES = [
  { selector: ".about-portrait", offset: 8, delay: 0, duration: 300 },
  { selector: ".about-copy h1", offset: 16, delay: 0, duration: 300 },
  { selector: ".about-profile-name", offset: 8, delay: 50, duration: 250 },
  { selector: ".about-profile-role", offset: 8, delay: 75, duration: 250 },
  { selector: ".about-copy > p", offset: 8, delay: 50, duration: 250 },
  { selector: ".about-contact", offset: 6, delay: 100, duration: 250 },
  { selector: ".about-stack h2", offset: 6, delay: 100, duration: 250 },
  { selector: ".about-stack-description", offset: 6, delay: 125, duration: 250 },
  { selector: ".stack-grid", offset: 6, delay: 150, duration: 250 },
];

const HOME_STAGES = [
  { selector: ".minimal-home-portrait", offset: 8, delay: 0, duration: 300 },
  { selector: "#site-title", offset: 16, delay: 0, duration: 300 },
  { selector: ".minimal-home-role", offset: 8, delay: 40, duration: 250 },
  { selector: ".minimal-home-bio", offset: 8, delay: 80, duration: 250 },
  { selector: ".profile-contact", offset: 6, delay: 120, duration: 250 },
  { selector: ".minimal-home-recent-heading", offset: 6, delay: 160, duration: 250 },
];

/** Page entry is independent of filter/pagination updates and history restoration. */
export function ContentIndexEntrance({ children, variant }: { children: ReactNode; variant: "post" | "project" | "home" | "about" }) {
  const pageRef = useRef<HTMLElement>(null);
  const historyNavigation = useHistoryNavigation();
  const isHome = variant === "home";

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || historyNavigation?.current || document.documentElement.dataset.input === "keyboard") return;

    const motion = createPostReveal(page);
    const stages = isHome ? HOME_STAGES : variant === "about" ? ABOUT_STAGES : ENTRY_STAGES;
    stages.forEach(stage => {
      const element = page.querySelector<HTMLElement>(stage.selector);
      if (!element) return;
      const from: Keyframe = { opacity: 0 };
      const to: Keyframe = { opacity: 1 };
      if (stage.offset) {
        from.transform = `translateY(${stage.offset}px)`;
        to.transform = "translateY(0)";
      }
      motion.reveal(element, from, to, stage.delay, stage.duration);
    });
    const list = page.querySelector<HTMLElement>(".acid-notes-list");
    if (list) {
      const nextDelay = motion.revealRows(list, 200);
      const links = page.querySelector<HTMLElement>(".minimal-home-archive-links");
      if (links) {
        motion.reveal(links, { opacity: 0 }, { opacity: 1 }, nextDelay, 250);
      }
    }
    return motion.dispose;
  }, [historyNavigation, isHome, variant]);

  const className = isHome ? "acid-home minimal-home"
    : variant === "about" ? "acid-page acid-about-page" : `acid-page acid-content-index acid-${variant}-index`;
  return <main ref={pageRef} className={`minimal-page ${className}`}>{children}</main>;
}
