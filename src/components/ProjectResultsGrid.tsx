"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useHistoryNavigation } from "@/components/InteractionMode";

/** Like the reference gallery, re-arm only after a whole card has left either edge. */
export function ProjectResultsGrid({ children, filterKey }: { children: ReactNode; filterKey: string }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const historyNavigation = useHistoryNavigation();

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const easing = getComputedStyle(grid).getPropertyValue("--ease-out").trim();
    const slots = Array.from(grid.querySelectorAll<HTMLElement>(".acid-project-slot"));
    const textGroups = Array.from(grid.querySelectorAll<HTMLElement>("[data-project-reveal-text]"));
    const textSlots = new Map(textGroups.map(group => [group, group.closest<HTMLElement>(".acid-project-slot")!]));
    const animations = new Map<HTMLElement, Set<Animation>>();
    const visible = new Set<HTMLElement>();
    const revealedText = new Set<HTMLElement>();
    let keyboard = document.documentElement.dataset.input === "keyboard";
    let initialEntries = true;

    const finish = (slot: HTMLElement) => {
      animations.get(slot)?.forEach(animation => animation.cancel());
      animations.delete(slot);
    };
    const finishAll = () => slots.forEach(finish);
    const animate = (slot: HTMLElement, element: HTMLElement, frames: Keyframe[], duration: number, delay = 0) => {
      const running = animations.get(slot) ?? new Set<Animation>();
      animations.set(slot, running);
      const animation = element.animate(frames, { duration, delay, easing, fill: "both" });
      running.add(animation);
      animation.onfinish = () => {
        animation.cancel();
        running.delete(animation);
        if (!running.size && animations.get(slot) === running) animations.delete(slot);
      };
    };
    const skipMotion = (slot: HTMLElement) => reduce.matches || keyboard || slot.contains(document.activeElement);
    const revealCard = (slot: HTMLElement) => {
      finish(slot);
      if (skipMotion(slot)) return;
      const layer = slot.querySelector<HTMLElement>(".acid-project-reveal");
      if (!layer) return;

      const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
      const side = columns === 1 ? 0 : slots.indexOf(slot) % 2 === 0 ? -1 : 1;
      const origin = side < 0 ? "100% 50%" : side > 0 ? "0% 50%" : "50% 50%";
      // The border, cover and copy unfold as one surface; the observed hit area stays still.
      animate(slot, layer, [
        { opacity: 0, transform: `perspective(1200px) translateY(6%) rotateX(10deg) rotateY(${side * 18}deg) rotateZ(${side * 1.4}deg) scale(.9)`, transformOrigin: origin },
        { opacity: 1, transform: "perspective(1200px) translateY(0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)", transformOrigin: origin },
      ], 850);
    };

    const revealText = (group: HTMLElement, slot: HTMLElement) => {
      revealedText.add(group);
      if (skipMotion(slot)) return;
      const section = textGroups.filter(text => textSlots.get(text) === slot).indexOf(group);
      if (!group.classList.contains("acid-project-title-text")) {
        animate(slot, group, [{ opacity: 0 }, { opacity: 1 }], 300, section * 40);
        return;
      }
      group.querySelectorAll<HTMLElement>(".acid-project-roll-reel").forEach((word, index) => {
        animate(slot, word, [
          { opacity: 0, transform: "translateY(-400%)" },
          { opacity: 1, transform: "translateY(0)" },
        ], 850, section * 40 + Math.min(index, 4) * 40);
      });
    };

    const observer = new IntersectionObserver(entries => {
      const restoreHistory = initialEntries && historyNavigation?.current;
      // Process stable card slots before their independently observed text sections.
      entries.forEach(entry => {
        const slot = entry.target as HTMLElement;
        if (textSlots.has(slot)) return;
        if (entry.isIntersecting) {
          if (!visible.has(slot) && !restoreHistory) revealCard(slot);
          visible.add(slot);
        } else {
          visible.delete(slot);
          finish(slot);
          textGroups.forEach(group => { if (textSlots.get(group) === slot) revealedText.delete(group); });
        }
      });
      entries.forEach(entry => {
        const group = entry.target as HTMLElement;
        const slot = textSlots.get(group);
        if (!slot || !entry.isIntersecting || !visible.has(slot) || revealedText.has(group)) return;
        if (restoreHistory) revealedText.add(group);
        else revealText(group, slot);
      });
      initialEntries = false;
    }, { threshold: 0 });
    slots.forEach(slot => observer.observe(slot));
    textGroups.forEach(group => observer.observe(group));

    const onKeyDown = () => { keyboard = true; finishAll(); };
    const onWheel = () => { keyboard = false; };
    const onPointer = (event: PointerEvent) => {
      keyboard = false;
      const slot = event.target instanceof Element ? event.target.closest<HTMLElement>(".acid-project-slot") : null;
      if (slot) finish(slot);
    };
    const onFocus = (event: FocusEvent) => {
      const slot = event.target instanceof Element ? event.target.closest<HTMLElement>(".acid-project-slot") : null;
      if (slot) finish(slot);
    };
    const onVisibility = () => { if (document.hidden) finishAll(); };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("wheel", onWheel, { passive: true });
    grid.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", finishAll);

    return () => {
      observer.disconnect();
      finishAll();
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("wheel", onWheel);
      grid.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", finishAll);
    };
  }, [filterKey, historyNavigation]);

  return <div ref={gridRef} className="work-grid acid-project-grid" aria-label="Project list">{children}</div>;
}
