"use client";

import { Dialog } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, category } from "@/content/categories";
import { LESSONS, NEXT } from "@/content/lessons";
import { SHELVES } from "@/content/shelves";
import { shortDate } from "@/lib/dates";
import { useZip } from "./Zip";

// Everything on the site in one list, filtered as you type. Ctrl K or / opens it.

type Hit = { title: string; sub: string; href?: string; words: string };

const ALL: Hit[] = [
  ...LESSONS.map((l) => ({ title: l.title, sub: `${l.side} · lesson · ${shortDate(l.date)}`, href: `/lessons/${l.slug}`, words: `${l.title} ${l.tag} ${l.summary} ${l.side}` })),
  ...NEXT.map((n) => ({ title: n.title, sub: `${n.side} · coming ${shortDate(n.date)}`, href: "/timeline", words: `${n.title} ${n.side}` })),
  ...SHELVES.map((s) => ({ title: s.title, sub: `${s.side} shelf`, href: `${category(s.side).href}#${s.id}`, words: `${s.title} ${s.text} ${s.side}` })),
  ...CATEGORIES.map((c) => ({ title: c.side, sub: c.line, href: c.href, words: `${c.side} ${c.line} ${c.text}` })),
];

export function Search() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const zip = useZip();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const hits = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return ALL.slice(0, LESSONS.length + 3);
    return ALL.filter((h) => terms.every((t) => h.words.toLowerCase().includes(t))).slice(0, 12);
  }, [q]);

  const go = (h: Hit) => {
    setOpen(false);
    setQ("");
    if (h.href) zip(h.href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }}>
      <Dialog.Trigger className="icon-btn search-btn" aria-label="Search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></svg>
        <kbd>Ctrl K</kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="search-veil" />
        <Dialog.Content className="search" aria-describedby={undefined}>
          <Dialog.Title className="sr">Search lessons</Dialog.Title>
          <div className="search-field">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></svg>
            <input
              autoFocus
              value={q}
              placeholder="Search lessons, shelves and topics"
              aria-label="Search"
              aria-controls="search-hits"
              aria-activedescendant={hits[at] ? `hit-${at}` : undefined}
              onChange={(e) => { setQ(e.target.value); setAt(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const n = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length);
                  setAt(n);
                  list.current?.children[n]?.scrollIntoView({ block: "nearest" });
                }
                if (e.key === "Enter" && hits[at]) go(hits[at]);
              }}
            />
            <Dialog.Close className="search-esc">Esc</Dialog.Close>
          </div>
          {hits.length ? (
            <ul ref={list} id="search-hits" role="listbox" className="search-hits">
              {hits.map((h, i) => (
                <li key={h.title + h.sub} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(h)}>
                  <b>{h.title}</b>
                  <small>{h.sub}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="search-none">Nothing matches “{q}” yet. Try a topic like glass or graphs.</p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
