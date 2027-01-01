"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";

const HistoryNavigationContext = createContext<RefObject<boolean> | null>(null);

/** Read navigation intent in effects without rerendering the page on popstate. */
export function useHistoryNavigation() {
  return useContext(HistoryNavigationContext);
}

/** Keyboard navigation is immediate; pointer interactions may use motion. */
export function InteractionMode({ children }: { children: ReactNode }) {
  const historyNavigation = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        historyNavigation.current = false;
        root.dataset.input = "keyboard";
      }
    };
    const onPointerDown = () => {
      historyNavigation.current = false;
      root.dataset.input = "pointer";
    };
    const onPopState = () => { historyNavigation.current = true; };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("popstate", onPopState);
      delete root.dataset.input;
    };
  }, []);

  return <HistoryNavigationContext value={historyNavigation}>{children}</HistoryNavigationContext>;
}
