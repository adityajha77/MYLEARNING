import { SHELVES, onShelf } from "@/content/shelves";
import { CATEGORIES } from "@/content/categories";
import { Seen } from "./Seen";
import { ZipLink } from "./Zip";

// One small drawing per shelf. Each one plays its own short loop while it is on screen.

const line = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const art: Record<string, React.ReactNode> = {
  styles: (
    <>
      <rect x="36" y="26" width="84" height="60" rx="8" fill="#111" className="a-drop" />
      <rect x="36" y="26" width="84" height="60" rx="8" fill="#ffd23f" stroke="#111" strokeWidth="3" />
      <rect x="112" y="44" width="92" height="62" rx="14" fill="#8fd3e6" fillOpacity="0.62" stroke="#fff" strokeWidth="3" className="a-pane" />
    </>
  ),
  motion: <path d="M18 34C50 14 74 10 92 16 66 44 36 62 24 92 70 66 120 24 158 14 124 52 88 78 78 108 128 84 176 44 222 24" {...line} stroke="#f7c325" strokeWidth={13} pathLength={1} className="a-scribble" />,
  heroes: (
    <>
      <rect x="24" y="14" width="192" height="94" rx="10" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M42 38h92" {...line} strokeWidth={8} pathLength={1} className="a-title" />
      <path d="M42 54h66" {...line} strokeWidth={8} pathLength={1} className="a-title a-title-2" />
      <rect x="42" y="74" width="48" height="18" rx="6" fill="currentColor" className="a-cta" />
      <rect x="148" y="32" width="50" height="60" rx="8" fill="#f7c325" className="a-product" />
    </>
  ),
  navbars: (
    <>
      <g className="a-page">
        {[56, 74, 92, 110, 128, 146].map((y) => <path key={y} d={`M44 ${y}h${y % 36 ? 152 : 110}`} {...line} strokeWidth={6} opacity="0.22" />)}
      </g>
      <g className="a-bar">
        <rect x="20" y="16" width="200" height="34" rx="10" fill="#fff" stroke="currentColor" strokeWidth="3" />
        <path d="M36 33h24" {...line} strokeWidth={7} />
        <path d="M134 33h14M160 33h14M186 33h14" {...line} strokeWidth={5} />
      </g>
    </>
  ),
  footers: (
    <>
      <path d="M24 14h192v94H24z" fill="#fff" />
      <g className="a-foot">
        <path d="M24 60h192v40a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" fill="currentColor" />
        <path d="M44 78h34" {...line} stroke="#f7c325" strokeWidth={5} />
        {[[104, 78, 22], [104, 90, 16], [152, 78, 22], [152, 90, 28]].map(([x, y, w], i) => (
          <path key={i} d={`M${x} ${y}h${w}`} {...line} stroke="#fff" strokeWidth={4} className="a-link" style={{ animationDelay: `${i * 90}ms` }} />
        ))}
      </g>
      <rect x="24" y="14" width="192" height="94" rx="10" {...line} />
    </>
  ),
  data: (
    <>
      {[26, 52, 78].map((y, i) => (
        <g key={y} className={`a-disk a-disk-${i}`}>
          <path d={`M72 ${y}v16c0 7 22 12 48 12s48-5 48-12V${y}`} fill={["#f7c325", "#fff", "#fff"][i]} stroke="currentColor" strokeWidth="3" />
          <ellipse cx="120" cy={y} rx="48" ry="11" fill="#fff" stroke="currentColor" strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  apis: (
    <>
      <path d="M76 52h88M164 72H76" {...line} strokeDasharray="2 9" />
      <rect x="24" y="36" width="50" height="52" rx="10" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <rect x="166" y="36" width="50" height="52" rx="10" fill="currentColor" />
      <circle cx="84" cy="52" r="8" fill="#f7c325" stroke="currentColor" strokeWidth="3" className="a-packet" />
      <circle cx="156" cy="72" r="8" fill="#fff" stroke="currentColor" strokeWidth="3" className="a-reply" />
    </>
  ),
  learning: (
    <>
      <path d="M40 16v86h168" {...line} />
      <path d="M50 26C70 76 96 86 124 92s50 4 76 5" {...line} stroke="#0F5E63" strokeWidth={4} pathLength={1} className="a-loss" />
      <circle r="7" fill="#f7c325" stroke="currentColor" strokeWidth="2.5" className="a-ball" />
    </>
  ),
  "llm-apps": (
    <>
      <rect x="30" y="20" width="110" height="34" rx="12" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M44 37h60" {...line} strokeWidth={5} />
      <g className="a-answer">
        <rect x="96" y="64" width="116" height="40" rx="12" fill="#0F5E63" />
        <path d="M110 80h70M110 92h44" {...line} stroke="#fff" strokeWidth={4} pathLength={1} className="a-typed" />
      </g>
    </>
  ),
  patterns: (
    <>
      {[3, 1, 4, 1, 5, 9, 2].map((n, i) => (
        <g key={i}>
          <rect x={22 + i * 28} y="44" width="24" height="34" rx="5" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
          <text x={34 + i * 28} y="67" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">{n}</text>
        </g>
      ))}
      <rect x="17" y="37" width="90" height="48" rx="8" fill="none" stroke="#f7c325" strokeWidth="5" className="a-window" />
    </>
  ),
  graphs: (
    <>
      <path d="M120 20L70 54M120 20l50 34M70 54l-30 44M70 54l30 44M170 54l30 44M170 54l-30 44" {...line} />
      {[[120, 20], [70, 54], [170, 54], [40, 98], [100, 98], [140, 98], [200, 98]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="11" fill="#fff" stroke="currentColor" strokeWidth="3" className="a-node" style={{ animationDelay: `${[0, 1, 1, 2, 2, 2, 2][i] * 420}ms` }} />
      ))}
    </>
  ),
  wallets: (
    <>
      <rect x="40" y="30" width="120" height="74" rx="12" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <path d="M40 46h120" {...line} />
      <rect x="120" y="58" width="40" height="22" rx="7" fill="#f7c325" stroke="currentColor" strokeWidth="3" />
      <g className="a-key">
        <circle cx="196" cy="69" r="12" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M184 69h-26M166 69v8M174 69v6" {...line} strokeWidth={4} />
      </g>
      <path d="M58 82l8 8 16-18" {...line} strokeWidth={5} stroke="#2c8158" pathLength={1} className="a-tick" />
    </>
  ),
  contracts: (
    <>
      {[30, 96, 162].map((x, i) => (
        <g key={x} className="a-block" style={{ animationDelay: `${i * 380}ms` }}>
          <rect x={x} y="40" width="48" height="44" rx="8" fill={i === 1 ? "#f7c325" : "#fff"} stroke="currentColor" strokeWidth="3" />
          <path d={`M${x + 12} ${54}h24M${x + 12} ${66}h16`} {...line} strokeWidth={3} />
        </g>
      ))}
      <path d="M78 62h18M144 62h18" {...line} strokeWidth={4} className="a-link2" />
    </>
  ),
  containers: (
    <>
      <path d="M30 108h180" {...line} />
      <rect x="66" y="78" width="52" height="30" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <rect x="122" y="78" width="52" height="30" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <rect x="94" y="44" width="52" height="30" rx="4" fill="#f7c325" stroke="currentColor" strokeWidth="3" className="a-crate" />
      <path d="M106 52v14M116 52v14M126 52v14M136 52v14" {...line} strokeWidth={2} className="a-crate" />
    </>
  ),
  pipelines: (
    <>
      <path d="M20 61h200" {...line} strokeWidth={10} opacity="0.18" />
      {[50, 120, 190].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="61" r="16" fill="#fff" stroke="currentColor" strokeWidth="3" />
          <path d={`M${x - 6} 61l4 5 9-10`} {...line} stroke="#2c8158" strokeWidth={4} pathLength={1} className="a-pass" style={{ animationDelay: `${500 + i * 950}ms` }} />
        </g>
      ))}
      <circle cx="20" cy="61" r="6" fill="#f7c325" stroke="currentColor" strokeWidth="2.5" className="a-run" />
    </>
  ),
};

export function ShelfTiles() {
  return (
    <Seen className="groups">
      {CATEGORIES.map((c) => {
        const shelves = SHELVES.filter((s) => s.side === c.side && s.id in art);
        const id = `g-${c.href.slice(1)}`;
        return (
          <section key={c.side} className="group" aria-labelledby={id} style={{ "--c": c.colour } as React.CSSProperties}>
            <div className="group-head">
              <h3 id={id}>{c.side}</h3>
              <p>{c.line}</p>
              <ZipLink href={c.href} className="quiet">All {c.side}</ZipLink>
            </div>
            <ul className="tiles">
              {shelves.map((s) => {
                const { posted, planned } = onShelf(s.id);
                return (
                  <li key={s.id} data-tile={s.id} data-side={s.side}>
                    <ZipLink href={`${c.href}#${s.id}`} className="tile">
                      <svg viewBox="0 0 240 122" aria-hidden="true">{art[s.id]}</svg>
                      <span className="tile-name">{s.title}</span>
                      <span className="tile-count">{posted.length ? `${posted.length} to try` : `${planned.length} coming`}</span>
                    </ZipLink>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Seen>
  );
}
