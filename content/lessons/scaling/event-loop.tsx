"use client";

import { useEffect, useState } from "react";
import "./event-loop.css";

const CODE = ['console.log("start");', 'setTimeout(() => console.log("timer"), 0);', 'fetch("/user").then(() => console.log("user"));', 'console.log("end");'];

type Frame = { line?: number; stack: string[]; away: string[]; queue: string[]; out: string[]; loop: string; say: string };

/** What sits where after each step. The stack is listed bottom first. */
const FRAMES: Frame[] = [
  { stack: [], away: [], queue: [], out: [], loop: "Nothing to do yet", say: "Four lines of JavaScript and one thread to run them. Guess the order they print in, then step through it." },
  { line: 0, stack: ["main()", 'log("start")'], away: [], queue: [], out: ["start"], loop: "Stack is busy", say: "Sync work runs right here, on the call stack. The next line waits until this one is finished." },
  { line: 1, stack: ["main()", "setTimeout()"], away: ["timer, 0 ms"], queue: [], out: ["start"], loop: "Stack is busy", say: "JavaScript does not count the time itself. It hands the timer over and moves on at once." },
  { line: 2, stack: ["main()", "fetch()"], away: ["timer, 0 ms", "GET /user"], queue: [], out: ["start"], loop: "Stack is busy", say: "The same for the network. The request is on its way, and the one thread is already free for the next line." },
  { line: 3, stack: ["main()", 'log("end")'], away: ["GET /user"], queue: ["timer callback"], out: ["start", "end"], loop: "Stack is busy", say: "The timer is up, but its callback cannot interrupt. It waits in line while “end” prints first." },
  { stack: [], away: ["GET /user"], queue: ["timer callback"], out: ["start", "end"], loop: "Stack empty, take one", say: "All four lines have run and the stack is empty. This is the moment the event loop has been waiting for." },
  { line: 1, stack: ["timer callback", 'log("timer")'], away: ["GET /user"], queue: [], out: ["start", "end", "timer"], loop: "Stack is busy", say: "The event loop moves the callback onto the stack. So even a 0 ms timer prints after “end”." },
  { stack: [], away: [], queue: ["fetch callback"], out: ["start", "end", "timer"], loop: "Stack empty, take one", say: "The server has answered. Now the fetch callback has something to work with, so it joins the line." },
  { line: 2, stack: ["fetch callback", 'log("user")'], away: [], queue: [], out: ["start", "end", "timer", "user"], loop: "Stack is busy", say: "It runs on the same single thread. At no point did two pieces of your JavaScript run at once." },
  { stack: [], away: [], queue: [], out: ["start", "end", "timer", "user"], loop: "Waiting", say: "Done. One thread ran all the code, and the waiting happened somewhere else." },
];
const LAST = FRAMES.length - 1;

function Box({ title, note, items, kind }: { title: string; note: string; items: string[]; kind: string }) {
  return (
    <div className="ev-box" data-kind={kind}>
      <h3>{title}</h3>
      <small>{note}</small>
      <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}

/** One thread, the background, the line of callbacks and the loop between them, one step at a time. */
export function EventLoop() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const f = FRAMES[at];

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      setAt(at + 1);
      if (at + 1 >= LAST) setPlaying(false);
    }, at === 0 ? 300 : 3200);
    return () => clearTimeout(id);
  }, [playing, at]);

  const go = (to: number) => { setPlaying(false); setAt(to); };

  return (
    <div className="ev-wrap">
      <div className="stage ev">
        <div className="ev-side">
          <ol className="ev-code" aria-label="The code">
            {CODE.map((c, i) => <li key={c} data-on={f.line === i || undefined} aria-current={f.line === i ? "step" : undefined}><code>{c}</code></li>)}
          </ol>
          <div className="ev-out">
            <h3>Console</h3>
            <ul>{f.out.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
        <div className="ev-map">
          <Box title="Call stack" note="your JavaScript, one at a time" items={f.stack} kind="stack" />
          <Box title="Background" note="the browser or Node waits here" items={f.away} kind="away" />
          <p className="ev-loop" data-go={f.loop.includes("take") || undefined}><b>Event loop</b>{f.loop}</p>
          <Box title="Callback queue" note="finished waiting, ready to run" items={f.queue} kind="queue" />
        </div>
      </div>
      <p className="ev-say" aria-live={playing ? "off" : "polite"}>{f.say}</p>
      <div className="ev-row">
        <button type="button" className="ev-next" onClick={() => go(at === LAST ? 0 : at + 1)}>{at === LAST ? "Start over" : "Next step"}</button>
        <button type="button" className="ev-quiet" onClick={() => go(at - 1)} disabled={at === 0}>Step back</button>
        <button type="button" className="ev-quiet" onClick={() => { if (playing) return setPlaying(false); if (at === LAST) setAt(0); setPlaying(true); }}>{playing ? "Pause" : "Play all steps"}</button>
        <span className="ev-count">{at} of {LAST}</span>
      </div>
    </div>
  );
}
