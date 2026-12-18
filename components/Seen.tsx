"use client";

import { useEffect, useRef } from "react";

/** Marks its child list with data-run while it is on screen, so loops only play when seen. */
export function Seen({ children, className }: { children: React.ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const n = el.current!;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) n.dataset.run = "";
      else delete n.dataset.run;
    });
    io.observe(n);
    return () => io.disconnect();
  }, []);
  return <div ref={el} className={className}>{children}</div>;
}
