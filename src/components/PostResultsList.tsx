"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useHistoryNavigation } from "@/components/InteractionMode";
import { createPostReveal } from "@/lib/post-reveal";

/** Update article rows without replaying the page entry or remounting its filters. */
export function PostResultsList({ children, filterKey, start }: { children: ReactNode; filterKey: string; start: number }) {
  const listRef = useRef<HTMLOListElement>(null);
  const previousResults = useRef({ filterKey, start });
  const historyNavigation = useHistoryNavigation();

  useLayoutEffect(() => {
    const changed = previousResults.current.filterKey !== filterKey || previousResults.current.start !== start;
    previousResults.current = { filterKey, start };
    const list = listRef.current;
    // The page owns initial entry; history restores readable content immediately.
    if (!changed || !list || historyNavigation?.current || document.documentElement.dataset.input === "keyboard") return;
    const motion = createPostReveal(list);
    motion.revealRows(list);
    return motion.dispose;
  }, [filterKey, start, historyNavigation]);

  return <ol ref={listRef} className="acid-notes-list minimal-note-list" aria-label="Posts" start={start}>{children}</ol>;
}
