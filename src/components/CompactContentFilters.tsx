"use client";

import Link from "next/link";
import { Popover } from "@base-ui/react/popover";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Check, ChevronDown, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useIsPresent, useReducedMotion, type Transition } from "motion/react";
import { forwardRef, useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { getContentFilterHref, getLinkedFilterChoices, type FilterItem, type UpdatedSortOrder } from "@/lib/content-filters";

type FilterKey = "category" | "tags" | "sort";
type FilterOption = { label: string; href: string; selected: boolean; disabled?: boolean };
const SORT_LABELS: Record<UpdatedSortOrder, string> = { default: "Default", latest: "Latest", oldest: "Oldest" };
const MotionLink = motion.create(Link);

const AnimatedClearAll = forwardRef<HTMLAnchorElement, {
  href: string;
  onClear: (event: MouseEvent<HTMLAnchorElement>) => void;
  skipMovement: boolean;
  transition: Transition;
}>(function AnimatedClearAll({ href, onClear, skipMovement, transition }, ref) {
  const isPresent = useIsPresent();
  const hiddenTransform = skipMovement ? "translateX(0px)" : "translateX(16px)";
  return (
    <MotionLink
      ref={ref}
      className="filter-clear"
      href={href}
      onClick={onClear}
      initial={{ opacity: 0, transform: hiddenTransform }}
      animate={{ opacity: 1, transform: "translateX(0px)" }}
      exit={{ opacity: 0, transform: hiddenTransform }}
      transition={transition}
      aria-hidden={!isPresent || undefined}
      tabIndex={isPresent ? undefined : -1}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
    >
      <X size={14} aria-hidden="true" /><span className="filter-clear-label">Clear all</span>
    </MotionLink>
  );
});

type CompactContentFiltersProps = {
  basePath: string;
  categories: string[];
  tags: string[];
  filterItems?: readonly FilterItem[];
  activeCategory?: string;
  activeTag?: string;
  sortOrder: UpdatedSortOrder;
};

export function CompactContentFilters({ basePath, categories, tags, filterItems, activeCategory, activeTag, sortOrder }: CompactContentFiltersProps) {
  const filterHref = (category?: string, tag?: string, nextSortOrder: UpdatedSortOrder = sortOrder) =>
    getContentFilterHref(basePath, { category, tag, sort: nextSortOrder });
  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);
  const [keyboardInteraction, setKeyboardInteraction] = useState(false);
  const [layoutEase, setLayoutEase] = useState<[number, number, number, number]>([.23, 1, .32, 1]);
  const reduceMotion = useReducedMotion();
  const portalContainer = useRef<HTMLElement>(null);
  const pointerOwner = useRef<FilterKey | null>(null);

  const trackPointerEntry = (key: FilterKey, event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    pointerOwner.current = key;
    setKeyboardInteraction(false);
  };

  useEffect(() => {
    if (!openFilter) return;
    // Close only on real pointer movement, not when selecting a term moves the layout beneath it.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const owner = event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-filter-owner]")?.dataset.filterOwner : undefined;
      pointerOwner.current = owner === "category" || owner === "tags" || owner === "sort" ? owner : null;
      setKeyboardInteraction(false);
      if (owner !== openFilter) setOpenFilter(null);
    };
    const onPointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.relatedTarget !== null) return;
      if (event.clientX > 0 && event.clientX < window.innerWidth && event.clientY > 0 && event.clientY < window.innerHeight) return;
      pointerOwner.current = null;
      setOpenFilter(null);
    };
    const onKeyDown = () => {
      pointerOwner.current = null;
      setKeyboardInteraction(true);
    };
    document.addEventListener("pointermove", onPointerMove, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [openFilter]);

  useEffect(() => {
    // Motion receives the same easing curve as the site's CSS transitions.
    const frame = requestAnimationFrame(() => {
      const section = portalContainer.current;
      if (!section) return;
      const match = getComputedStyle(section).getPropertyValue("--ease-out").match(/cubic-bezier\(([^)]+)\)/);
      const values = match?.[1].split(",").map(Number);
      if (values?.length === 4 && values.every(Number.isFinite)) {
        setLayoutEase(values as [number, number, number, number]);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const choices = getLinkedFilterChoices({ categories, tags, items: filterItems, activeCategory, activeTag });
  const filters: { key: FilterKey; label: string; current: string; clearHref?: string; options: FilterOption[] }[] = [
    {
      key: "category", label: "Category", current: activeCategory ?? "All categories",
      clearHref: activeCategory ? filterHref(undefined, activeTag) : undefined,
      options: choices.categories.map(choice => ({ label: choice.value, href: filterHref(choice.selected ? undefined : choice.value, activeTag), selected: choice.selected, disabled: choice.disabled })),
    },
    {
      key: "tags", label: "Tags", current: activeTag ?? "All tags",
      clearHref: activeTag ? filterHref(activeCategory) : undefined,
      options: choices.tags.map(choice => ({ label: choice.value, href: filterHref(activeCategory, choice.selected ? undefined : choice.value), selected: choice.selected, disabled: choice.disabled })),
    },
    {
      key: "sort", label: "Sort", current: SORT_LABELS[sortOrder],
      clearHref: sortOrder !== "default" ? filterHref(activeCategory, activeTag, "default") : undefined,
      options: (["default", "latest", "oldest"] as const).map(value => ({
        label: SORT_LABELS[value],
        href: filterHref(activeCategory, activeTag, sortOrder === value ? "default" : value), selected: sortOrder === value,
      })),
    },
  ];
  const hasActiveToken = filters.some(filter => Boolean(filter.clearHref));
  const skipMovement = Boolean(reduceMotion || keyboardInteraction);
  const layoutTransition: Transition = { duration: skipMovement ? 0 : .24, ease: layoutEase };
  const clearTransition: Transition = { duration: keyboardInteraction ? 0 : reduceMotion ? .1 : .24, ease: layoutEase };

  return (
    <MotionConfig reducedMotion="user" transition={layoutTransition}>
      <section className="content-filters content-filters-acid content-filters-compact" aria-label="Content filters" ref={portalContainer}>
        <div className="content-filter-groups" data-has-filters={hasActiveToken || undefined}>
          {filters.map(filter => (
            <Popover.Root
              key={filter.key}
              open={openFilter === filter.key}
              onOpenChange={(open, details) => {
                if (!open && details.reason === "focus-out" && pointerOwner.current === filter.key && !keyboardInteraction) {
                  details.cancel();
                  return;
                }
                const keyboard = details.event.type.startsWith("key") || (details.event.type === "click" && "detail" in details.event && details.event.detail === 0);
                setKeyboardInteraction(keyboard);
                setOpenFilter(current => open ? filter.key : current === filter.key ? null : current);
              }}
            >
              <motion.div layout={!skipMovement} layoutDependency={hasActiveToken} className={`content-filter-row content-filter-label filter-${filter.key}`} data-popup-open={openFilter === filter.key || undefined} data-keyboard-interaction={keyboardInteraction || undefined} data-filter-owner={filter.key} onPointerEnter={event => trackPointerEntry(filter.key, event)}>
                <Popover.Trigger className="compact-filter-trigger" aria-label={`${filter.label} ${filter.current}`} />
                <motion.span layout="position" layoutDependency={hasActiveToken} className="filter-field-name" aria-hidden="true">{filter.label}</motion.span>
                <motion.span layout="position" layoutDependency={hasActiveToken} className="filter-current">
                  {filter.clearHref ? (
                    <span className="filter-value-token">
                      <span className="filter-value-text" aria-hidden="true">{filter.current}</span>
                      <Link
                        className="filter-token-remove"
                        href={filter.clearHref}
                        aria-label={`Clear ${filter.label.toLowerCase()} ${filter.current}`}
                        onClick={event => {
                          event.stopPropagation();
                          setKeyboardInteraction(event.detail === 0);
                          setOpenFilter(null);
                          event.currentTarget.closest(".content-filter-row")?.querySelector<HTMLButtonElement>(".compact-filter-trigger")?.focus({ preventScroll: true });
                        }}
                      >
                        <X size={11} strokeWidth={1.8} aria-hidden="true" />
                      </Link>
                    </span>
                  ) : <span className="filter-value-placeholder" aria-hidden="true">{filter.current}</span>}
                </motion.span>
                <motion.span layout="position" layoutDependency={hasActiveToken} className="filter-chevron"><ChevronDown size={13} aria-hidden="true" /></motion.span>
              </motion.div>
              <Popover.Portal container={portalContainer}>
                <Popover.Positioner className={`compact-filter-positioner compact-filter-positioner-${filter.key}`} sideOffset={-1} align="start" collisionPadding={16} data-filter-owner={filter.key} onPointerEnter={event => trackPointerEntry(filter.key, event)}>
                  <Popover.Popup
                    className={`compact-filter-popup compact-filter-popup-${filter.key}`}
                    aria-label={`${filter.label} options`}
                    initialFocus={interaction => interaction === "keyboard"}
                    data-keyboard-interaction={keyboardInteraction || undefined}
                  >
                    <ScrollArea.Root className="compact-filter-scroll-area">
                      <ScrollArea.Viewport className="compact-filter-viewport" aria-label={`${filter.label} options`}>
                        <ScrollArea.Content className={`compact-filter-options compact-filter-options-${filter.key}`}>
                          {filter.options.map(option => option.disabled ? (
                            <button key={option.label} className="compact-filter-option" type="button" disabled>
                              <span>{option.label}</span>
                            </button>
                          ) : (
                            <Link
                              key={option.label}
                              className="compact-filter-option"
                              href={option.href}
                              scroll={false}
                              aria-current={option.selected ? "true" : undefined}
                              onClick={event => setKeyboardInteraction(event.detail === 0)}
                            >
                              {filter.key === "tags" ? (
                                <span className="minimal-action-link minimal-tag-link"><span>{option.label}</span></span>
                              ) : <span>{option.label}</span>}
                              {option.selected ? <Check size={12} strokeWidth={2.5} aria-hidden="true" /> : null}
                            </Link>
                          ))}
                        </ScrollArea.Content>
                      </ScrollArea.Viewport>
                      <ScrollArea.Scrollbar className="compact-filter-scrollbar">
                        <ScrollArea.Thumb className="compact-filter-scroll-thumb" />
                      </ScrollArea.Scrollbar>
                    </ScrollArea.Root>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
          ))}
          <AnimatePresence initial={false} mode="popLayout">
            {hasActiveToken ? (
              <AnimatedClearAll
                key="clear-all"
                href={filterHref(undefined, undefined, "default")}
                skipMovement={skipMovement}
                transition={clearTransition}
                onClear={event => {
                  setKeyboardInteraction(event.detail === 0);
                  setOpenFilter(null);
                  portalContainer.current?.querySelector<HTMLButtonElement>(".compact-filter-trigger")?.focus({ preventScroll: true });
                }}
              />
            ) : null}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}
