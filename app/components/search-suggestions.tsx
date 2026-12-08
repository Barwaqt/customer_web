"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCatalog, type CatalogProduct } from "./catalog-context";
import s from "../page.module.css";
import ss from "./search-suggestions.module.css";

const money = (n: number) => n.toLocaleString("en-AE");

function trackSearch(term: string) {
  if (term.length < 2 || term.length > 100) return;
  void fetch("/api/commerce/catalog/searches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ term }),
    signal: AbortSignal.timeout(2000),
  }).catch(() => {});
}

/**
 * Header search with Google-style suggestions. Suggestions are ranked against the
 * catalogue the page already loaded, so typing never costs a request; the query is
 * only logged once a search is actually submitted.
 */
export function HeaderSearch({ value, onValueChange, onSearch }: {
  value?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (term: string) => void;
}) {
  const router = useRouter();
  const { products, categories } = useCatalog();
  const [draft, setDraft] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [panelTop, setPanelTop] = useState(0);
  const [active, setActive] = useState(-1);
  const formRef = useRef<HTMLFormElement>(null);
  const listId = useId();
  const term = value ?? draft;

  const matches = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (query.length < 2) return [];
    const words = query.split(/\s+/);
    return products
      .filter((p: CatalogProduct) => {
        const haystack = `${p.name} ${p.brandName || ""} ${p.section}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      })
      .slice(0, 7);
  }, [products, term]);

  // The category panel spans the whole screen, so its top edge is measured from
  // the search field instead of inheriting the form's box.
  useEffect(() => {
    if (!catOpen) return;
    function measure() {
      const rect = formRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Start below the department bar when it is on screen so it stays visible.
      const departments = document.querySelector('nav[aria-label="Shop departments"]');
      const bar = departments?.getBoundingClientRect().bottom ?? 0;
      setPanelTop(Math.max(rect.bottom, bar) + 8);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [catOpen]);

  useEffect(() => {
    function close(event: PointerEvent) {
      if (!formRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setCatOpen(false);
      }
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  function update(next: string) {
    setDraft(next);
    onValueChange?.(next);
    setActive(-1);
    setOpen(true);
    setCatOpen(false);
  }

  function submit(next: string) {
    const value = next.trim();
    if (!value) return;
    trackSearch(value);
    setOpen(false);
    setCatOpen(false);
    setActive(-1);
    if (onSearch) onSearch(value);
    else router.push("/?q=" + encodeURIComponent(value));
  }

  function choose(product: CatalogProduct) {
    setOpen(false);
    setActive(-1);
    router.push(`/product/${product.slug || product.id}`);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!matches.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(matches[active]);
    }
  }

  const showList = open && term.trim().length >= 2;

  return (
    <form
      ref={formRef}
      className={`${s.search} ${ss.form}`}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        submit(term);
      }}
    >
      <div className={ss.category}>
        <button
          type="button"
          className={ss.categoryTrigger}
          aria-haspopup="listbox"
          aria-expanded={catOpen}
          onClick={() => {
            setCatOpen((current) => !current);
            setOpen(false);
          }}
        >
          All Categories
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={catOpen ? ss.chevronOpen : ""}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {catOpen && (
          <div className={ss.categoryPanel} role="listbox" aria-label="Shop by category" style={{ top: panelTop }}>
            <button
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => setCatOpen(false)}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  setCatOpen(false);
                  router.push(`/category/${category.slug}`);
                }}
              >
                {category.title}
              </button>
            ))}
          </div>
        )}
      </div>
      <input
        type="search"
        role="combobox"
        aria-label="Search products"
        placeholder="What are you looking for?"
        value={term}
        onChange={(event) => update(event.target.value)}
        onFocus={() => {
          setOpen(true);
          setCatOpen(false);
        }}
        onKeyDown={onKeyDown}
        autoComplete="off"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={showList}
        aria-activedescendant={active >= 0 && showList ? `${listId}-${active}` : undefined}
      />
      <button type="submit" aria-label="Search">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
      </button>
      {showList && (
        <div className={ss.panel} id={listId} role="listbox" aria-label="Search suggestions">
          {matches.map((product, index) => (
            <button
              key={product.id}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              aria-selected={index === active}
              className={`${ss.option} ${index === active ? ss.active : ""}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(product)}
            >
              <Image src={product.image} alt="" width={72} height={72} className={ss.thumb} unoptimized />
              <span className={ss.text}>
                <b>{product.name}</b>
                <small>{[product.brandName, product.section].filter(Boolean).join(" · ")}</small>
              </span>
              <span className={ss.price}>PKR {money(product.price)}</span>
            </button>
          ))}
          <button type="button" className={ss.all} onMouseEnter={() => setActive(-1)} onClick={() => submit(term)}>
            {matches.length ? <>See all results for “{term.trim()}”</> : <>No products match “{term.trim()}” — search anyway</>}
          </button>
        </div>
      )}
    </form>
  );
}
