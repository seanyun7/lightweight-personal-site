"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Shared project entrance. Content is visible without JavaScript. */
export function ProjectPresentation({ children, className, contentKey }: {
  children: ReactNode;
  className: string;
  contentKey: string;
}) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || reducedMotion.matches || window.scrollY > 0 || window.location.hash ||
      document.documentElement.dataset.input === "keyboard") return;

    // Only the opening overview animates; restored scroll positions and body text stay still.
    const easing = getComputedStyle(root).getPropertyValue("--ease-out").trim();
    const animations = Array.from(root.querySelectorAll<HTMLElement>("[data-project-enter]"))
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 64;
      })
      .map((element, index) => element.animate([
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], {
        duration: 400,
        delay: Math.min(index * 50, 150),
        easing,
        fill: "backwards"
      }));

    const cancel = () => animations.forEach((animation) => animation.cancel());
    document.addEventListener("keydown", cancel, { once: true, capture: true });
    reducedMotion.addEventListener("change", cancel);
    return () => {
      cancel();
      document.removeEventListener("keydown", cancel, true);
      reducedMotion.removeEventListener("change", cancel);
    };
  }, [contentKey]);

  return <main className={`project-detail ${className}`} ref={rootRef}>{children}</main>;
}
