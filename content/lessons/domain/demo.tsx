"use client";

import { RadioGroup } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import type { MiniProps } from "@/components/demos";
import "./demo.css";

type Part = { part: "scheme" | "host" | "port" | "path"; text: string };

/** Where the app is after each stage, and who can open it. */
const STAGES = [
  { label: "Laptop", url: [["scheme", "http://"], ["host", "localhost"], ["port", ":8080"]], who: <>Only <strong>you</strong> can open it. localhost means this computer.</> },
  { label: "Server", url: [["scheme", "http://"], ["host", "203.0.113.10"], ["port", ":8080"]], who: <><strong>Anyone</strong> can open it, while your terminal stays open. Numbers and a port.</> },
  { label: "pm2", url: [["scheme", "http://"], ["host", "203.0.113.10"], ["port", ":8080"]], who: <>Same address, but it <strong>stays up</strong>: crashes and reboots are handled.</> },
  { label: "nginx", url: [["scheme", "http://"], ["host", "203.0.113.10"]], who: <><strong>No port.</strong> nginx answers on 80 and picks the app by path.</> },
  { label: "DNS", url: [["scheme", "http://"], ["host", "example.com"]], who: <>A <strong>name</strong>. DNS turns it into 203.0.113.10.</> },
  { label: "certbot", url: [["scheme", "https://"], ["host", "example.com"]], who: <><strong>The lock.</strong> Traffic is encrypted on port 443.</> },
].map((s) => ({ ...s, url: s.url.map(([part, text]) => ({ part, text })) as Part[] }));

function Lock({ on }: { on: boolean }) {
  return on ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="#2f8a4e" strokeWidth="2.2" strokeLinecap="round" aria-label="Secure"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="#a23a22" strokeWidth="2.2" strokeLinecap="round" aria-label="Not secure"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
  );
}

function Url({ parts, path }: { parts: Part[]; path: string }) {
  return (
    <span className="dj-url">
      {[...parts, { part: "path" as const, text: path }].map((p) => <span key={p.part + p.text} data-part={p.part}>{p.text}</span>)}
    </span>
  );
}

export function DomainDemo() {
  const [at, setAt] = useState(0);
  const [path, setPath] = useState("/");
  const [down, setDown] = useState(false);
  const [restarts, setRestarts] = useState(0);
  const timer = useRef(0);
  const s = STAGES[at];
  const guarded = at >= 2;
  const proxied = at >= 3;
  const api = path.startsWith("/api");

  useEffect(() => () => clearTimeout(timer.current), []);
  const crash = () => {
    clearTimeout(timer.current);
    setDown(true);
    if (guarded) timer.current = window.setTimeout(() => { setDown(false); setRestarts((r) => r + 1); }, 1200);
  };
  const pick = (v: string) => {
    clearTimeout(timer.current);
    setDown(false);
    setAt(Number(v));
  };

  // Without nginx the port picks the app, so an /api path still lands on the frontend.
  const parts = !proxied && api ? s.url.map((p) => (p.part === "port" ? { ...p, text: ":3000" } : p)) : s.url;

  return (
    <>
      <div className="stage dj">
        <div className="dj-bar" aria-live="polite">
          <Lock on={at === 5} />
          <Url key={`${at}${path}`} parts={parts} path={path === "/" ? "" : path} />
        </div>
        <p className="dj-who">{s.who}</p>
        <div className="dj-map">
          <div className="dj-node">
            <b>Browser</b>
            <small>{at >= 4 ? "asks DNS" : at === 0 ? "same laptop" : "types the IP"}</small>
          </div>
          <div className="dj-node" data-off={at < 4 || undefined} data-hot={at === 4 || undefined}>
            <b>DNS</b>
            <small>example.com → 203.0.113.10</small>
          </div>
          <div className="dj-vm">
            <small>{at === 0 ? "your laptop" : "VM 203.0.113.10"}{guarded ? ` · pm2 restarts: ${restarts}` : ""}</small>
            <div className="dj-node" data-off={!proxied || undefined} data-hot={at === 3 || at === 5 || undefined}>
              <b>nginx {at === 5 ? ":443" : ":80"}</b>
              <small>/api/ → 3000 · / → 8080</small>
            </div>
            <div className="dj-apps">
              <div className="dj-node dj-app" data-hot={!api || undefined} data-down={(down && !api) || undefined}>
                <b><span className="dj-dot" />web</b>
                <small>:8080 {down && !api ? "stopped" : "online"}</small>
              </div>
              <div className="dj-node dj-app" data-hot={api || undefined} data-down={(down && api) || undefined}>
                <b><span className="dj-dot" />api</b>
                <small>:3000 {down && api ? "stopped" : "online"}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dials">
        <RadioGroup.Root className="dj-steps" value={String(at)} onValueChange={pick} aria-label="Stage of the journey">
          {STAGES.map((x, i) => <RadioGroup.Item key={x.label} value={String(i)} className="dj-chip">{i + 1}. {x.label}</RadioGroup.Item>)}
        </RadioGroup.Root>
        <div className="dj-acts">
          <RadioGroup.Root className="dj-steps" value={path} onValueChange={setPath} aria-label="Path to open">
            <RadioGroup.Item value="/" className="dj-chip">Open /</RadioGroup.Item>
            <RadioGroup.Item value="/api/users" className="dj-chip">Open /api/users</RadioGroup.Item>
          </RadioGroup.Root>
          <button type="button" className="dj-act" onClick={crash}>Crash the {api ? "api" : "web"} app</button>
          <p aria-live="polite">{down ? (guarded ? "pm2 is restarting it…" : "It stays down until you start it by hand.") : ""}</p>
        </div>
      </div>
    </>
  );
}

const MINI: { url: Part[]; note: string; lock?: boolean }[] = [
  { url: [{ part: "host", text: "ssh root@203.0.113.10" }], note: "log in to a computer that never sleeps" },
  { url: [{ part: "scheme", text: "http://" }, { part: "host", text: "localhost" }, { part: "port", text: ":8080" }], note: "the same two apps, now on the server" },
  { url: [{ part: "scheme", text: "http://" }, { part: "host", text: "203.0.113.10" }, { part: "port", text: ":8080" }], note: "pm2 keeps it up for everyone" },
  { url: [{ part: "scheme", text: "http://" }, { part: "host", text: "203.0.113.10" }], note: "nginx hides the port" },
  { url: [{ part: "scheme", text: "http://" }, { part: "host", text: "example.com" }], note: "DNS gives it a name" },
  { url: [{ part: "scheme", text: "https://" }, { part: "host", text: "example.com" }], note: "certbot adds the lock", lock: true },
];

/** The address bar after each step. */
export function DomainMini({ step, run }: MiniProps) {
  const s = MINI[Math.max(0, step)];
  return (
    <div className="stage stage-mini dj-mini" aria-hidden="true">
      <div className="dj-bar">
        {step > 0 && <Lock on={!!s.lock} />}
        <Url key={`${step}-${run}`} parts={s.url} path="" />
      </div>
      <p>{s.note}</p>
    </div>
  );
}
