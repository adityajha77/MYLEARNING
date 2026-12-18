"use client";

import { useEffect, useState } from "react";

// List, Card or Pack. The cards morph from one layout to the next, and the
// choice is remembered for every category page.

const VIEWS = ["list", "card", "pack"] as const;
type View = (typeof VIEWS)[number];
const KEY = "mylearnings-view";

/** Runs before the page paints, so a remembered view never flashes the default first. */
export const restoreView = `try{var v=localStorage.getItem("${KEY}");if(v==="list"||v==="pack")document.documentElement.dataset.view=v}catch(e){}`;

const ICON: Record<View, React.ReactNode> = {
  list: <path d="M4 5h12M4 10h12M4 15h12" />,
  card: <path d="M3.5 3.5h5.5v5.5H3.5zM11 3.5h5.5v5.5H11zM3.5 11h5.5v5.5H3.5zM11 11h5.5v5.5H11z" />,
  pack: <path d="M6 4.5h9.5v11H6zM3.5 7v10.5h9.5" />,
};

export function ViewSwitch() {
  const [view, setView] = useState<View>("card");
  useEffect(() => {
    const v = document.documentElement.dataset.view;
    if (v === "list" || v === "pack") setView(v);
  }, []);

  const pick = (next: View) => {
    if (next === view) return;
    const html = document.documentElement;
    const apply = () => {
      setView(next);
      if (next === "card") delete html.dataset.view;
      else html.dataset.view = next;
    };
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    html.classList.add("morphing");
    doc.startViewTransition(apply).finished.finally(() => html.classList.remove("morphing"));
  };

  return (
    <div className="views" role="radiogroup" aria-label="Show lessons as">
      {VIEWS.map((v) => (
        <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => pick(v)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">{ICON[v]}</svg>
          {v[0].toUpperCase() + v.slice(1)}
        </button>
      ))}
    </div>
  );
}
