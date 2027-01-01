"use client";

import { site } from "@/data/site";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AcidActionContent } from "@/components/AcidActionContent";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/posts", label: "Posts" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About Me" }
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedQuery = query.trim();
    router.push(normalizedQuery ? `/search?q=${encodeURIComponent(normalizedQuery)}` : "/search");
    setIsSearchOpen(false);
  }

  return (
    <header className="site-header site-header-acid">
      <nav className="site-shell header-nav" aria-label="Main navigation">
        <Link aria-label={`${site.name} home`} className="header-brand" href="/" title={site.name}>
          <span className="brand-mark">
            {/* The same mark is used in app/icon.svg. */}
            <svg aria-hidden="true" className="acid-brand-glyph" viewBox="0 0 40 40">
              <path fill="currentColor" d="M3 6h22L14 34H3zM37 34H18l8-20h11z" />
              <path fill="#2856dc" d="M29 6h9l-9 6z" />
            </svg>
          </span>
          <span className="brand-wordmark">{site.name}</span>
        </Link>
        <div className="header-links">
          {navItems.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`nav-link ${isActive ? "nav-link-active" : ""}`}
                href={item.href}
                key={item.href}
              >
                <AcidActionContent label={item.label} />
              </Link>
            );
          })}
        </div>

        <button
          aria-expanded={isSearchOpen}
          aria-controls={isSearchOpen ? "site-search" : undefined}
          aria-label={isSearchOpen ? "Close search" : "Search site"}
          className="header-search"
          onClick={() => setIsSearchOpen((open) => !open)}
          ref={searchTriggerRef}
          title={isSearchOpen ? "Close search" : "Search site"}
          type="button"
        >
          <AcidActionContent
            label={isSearchOpen ? "Close" : "Search"}
            icon={isSearchOpen ? <X size={16} /> : <Search size={16} />}
          />
        </button>
      </nav>

      {isSearchOpen ? (
        <form className="search-bar border-t" id="site-search" onSubmit={submitSearch} onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setIsSearchOpen(false);
            searchTriggerRef.current?.focus();
          }
        }}>
          <div className="site-shell flex items-center gap-3">
            <button aria-label="Submit search" className="icon-button shrink-0" title="Search" type="submit">
              <Search aria-hidden="true" size={18} />
            </button>
            <input
              aria-label="Search posts and projects"
              className="w-full bg-transparent text-sm outline-none"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search posts, projects, tags..."
              ref={searchInputRef}
              type="search"
              value={query}
            />
          </div>
        </form>
      ) : null}
    </header>
  );
}
