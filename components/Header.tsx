"use client";

import { usePathname } from "next/navigation";
import { Popover } from "radix-ui";
import { useState } from "react";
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
  return (
    <header className="wrap top">
      <ZipLink href="/" className="logo">MyLearning</ZipLink>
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
