const base = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const PlayIcon = () => (
  <svg {...base}><path d="M5.2 3.2v9.6l7.6-4.8z" fill="currentColor" /></svg>
);
export const PauseIcon = () => (
  <svg {...base}><path d="M5.5 3.5v9M10.5 3.5v9" strokeWidth={2.5} /></svg>
);
export const CopyIcon = () => (
  <svg {...base}><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 2.5h-6a2 2 0 0 0-2 2v6" /></svg>
);
export const CheckIcon = () => (
  <svg {...base}><path d="m3 8.5 3.3 3.3L13 4.8" /></svg>
);
