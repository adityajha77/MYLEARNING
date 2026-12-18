"use client";

import { usePathname } from "next/navigation";
import { Popover } from "radix-ui";
import { useEffect, useState } from "react";
import { BookMark } from "./BookMark";
import { CATEGORIES } from "@/content/categories";
import { onSide } from "@/content/shelves";
import { Search } from "./Search";
import { ThemeToggle } from "./Theme";
import { NavLink, ZipLink } from "./Zip";

const count = (side: (typeof CATEGORIES)[number]["side"]) => {
  const { posted, planned } = onSide(side);
  return posted.length ? `${posted.length} to try` : `${planned.length} coming`;
};

/** The top bar. Learn opens the categories. */
export function Header({ children }: { children?: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const inside = CATEGORIES.some((c) => path === c.href);
  // The menu goes away as soon as you do something else: scroll, resize, switch tabs or change page.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    addEventListener("scroll", close, { passive: true });
    addEventListener("wheel", close, { passive: true });
    addEventListener("touchmove", close, { passive: true });
    addEventListener("resize", close);
    addEventListener("blur", close);
    return () => {
      removeEventListener("scroll", close);
      removeEventListener("wheel", close);
      removeEventListener("touchmove", close);
      removeEventListener("resize", close);
      removeEventListener("blur", close);
    };
  }, [open]);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="wrap top">
      <ZipLink href="/" className="logo"><BookMark />MyLearning</ZipLink>
      <nav aria-label="Main">
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger className="learn" data-here={inside || undefined}>
            Learn
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content className="learn-menu" align="start" sideOffset={8} collisionPadding={12}>
              <ul>
                {CATEGORIES.map((c) => (
                  <li key={c.side}>
                    <ZipLink href={c.href} onClick={() => setOpen(false)} aria-current={path === c.href ? "page" : undefined} style={{ "--c": c.colour } as React.CSSProperties}>
                      <i aria-hidden="true" />
                      <span><b>{c.side}</b>{c.line}</span>
                      <small>{count(c.side)}</small>
                    </ZipLink>
                  </li>
                ))}
              </ul>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
        <NavLink href="/timeline">Timeline</NavLink>
        <NavLink href="/about">About</NavLink>
        {children}
        <span className="top-tools">
          <Search />
          <ThemeToggle />
        </span>
      </nav>
    </header>
  );
}
