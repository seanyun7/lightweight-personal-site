"use client";

import { useEffect, useRef, useState } from "react";
import type { TableOfContentsItem } from "@/lib/content";

export function TableOfContents({ items }: { items: TableOfContentsItem[] }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState({ id: "", top: 0 });

  useEffect(() => {
    const panel = panelRef.current;
    const nav = navRef.current;
    const article = nav?.closest("article");
    if (!panel || !nav || !article) return;

    const articleHeadings = new Map(Array.from(article.querySelectorAll<HTMLElement>("h2[id], h3[id]"))
      .map((heading) => [heading.id, heading]));
    const headings = items.map((item) => articleHeadings.get(item.id));
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a"));
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    let previousId = "";

    const update = () => {
      frame = 0;
      if (!desktop.matches) return;
      const headingTops = headings.map((heading) => heading?.getBoundingClientRect().top);
      let index = -1;
      headingTops.forEach((top, i) => {
        if (top !== undefined && top <= 128) index = i;
      });
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        index = headings.length - 1;
        // Short articles may run out of scroll room before the selected heading reaches the top.
        const selectedIndex = items.findIndex((item) => `#${encodeURIComponent(item.id)}` === window.location.hash);
        const selectedTop = headingTops[selectedIndex];
        if (selectedTop !== undefined && selectedTop >= 0 && selectedTop < window.innerHeight) {
          index = selectedIndex;
        }
      }

      const link = links[index];
      const id = items[index]?.id ?? "";
      const top = link ? link.offsetTop + 7 : 0;
      setActive((current) => current.id === id && current.top === top ? current : { id, top });

      // Keep long outlines usable without moving the document or stealing focus.
      if (id !== previousId && link && !panel.matches(":hover") && !panel.contains(document.activeElement)) {
        const linkTop = nav.offsetTop + link.offsetTop;
        if (linkTop < panel.scrollTop) panel.scrollTop = Math.max(0, linkTop - 12);
        else if (linkTop + link.offsetHeight > panel.scrollTop + panel.clientHeight) {
          panel.scrollTop = linkTop + link.offsetHeight - panel.clientHeight + 12;
        }
      }
      previousId = id;
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(article);
    resize.observe(nav);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    schedule();
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [items]);

  return (
    <div className="article-toc sticky top-24" ref={panelRef}>
      <p className="pb-2 pl-5 text-xs font-normal uppercase text-moss">On this page</p>
      <nav aria-label="On this page" className="article-toc-links relative mt-3 border-l border-line pl-5" ref={navRef}>
        <span aria-hidden="true" className="article-toc-indicator" style={{ opacity: active.id ? 1 : 0, transform: `translateY(${active.top}px)` }} />
        {items.map((item) => (
          <a aria-current={active.id === item.id ? "location" : undefined}
            className={`toc-link-simple ${item.level === 3 ? "toc-link-simple-nested" : ""}`}
            href={`#${item.id}`} key={item.id}>{item.title}</a>
        ))}
      </nav>
    </div>
  );
}
