# Instructions for any AI working on this project

This file is for every AI assistant: Claude, ChatGPT and Codex, Gemini and Antigravity, Copilot, Cursor, or a plain chat model given this file. Read all of it before you change anything. If a request conflicts with this file, the owner's request in chat wins. Ask when something is unclear instead of guessing.

## The owner
Aditya Kumar Jha (GitHub `adityajha77`, portfolio https://adityakrjha.vercel.app/). Full stack developer and competitive programmer (Codeforces Specialist). Writes short messages, often in capitals; read them for intent, not tone.

What the owner wants every time:
- **Finish the whole request.** Messages often list several things. Do every one, then say what you did for each, in the same order.
- **Show, don't claim.** Run the site, look at it on a phone (390 px) and a desktop (1440 px), in light and dark mode, and only then say it works.
- **Never break what already works.** Re-check the pages you did not mean to touch.
- **Plain answers.** Say what changed and where, in short sentences. No hype.
- **Git:** commit and push only when asked. Never add an AI co-author or "Generated with" line to commits. The author is the owner's own git identity.
- **Privacy:** never put the owner's email or other private details in code, commits or requests to outside services.

## The project
MyLearning (https://github.com/adityajha77/MYLEARNING, deployed on Vercel). A learning site where each lesson shares one technique: a live demo, code you can copy, an AI prompt, how it works in steps, and takeaways. Subjects: Frontend, Backend, Web3, AI/ML, DSA, DevOps. A drawn pencil man lives on the site and animates.

Stack: Next.js 16 (App Router, Turbopack, all pages static), React 19, TypeScript, plain CSS (`app/globals.css`, `app/pages.css`, one CSS file per lesson), `radix-ui` for every control, `motion`, `shiki` for code colours, `@vercel/analytics`. Fonts are local files in `app/fonts`.

Commands:
- `npm run dev -- -p 3210` to run it at http://localhost:3210
- `npm run typecheck`, then `npm run build`, before saying anything is done
- Do not run `next build` while the dev server is running in the same folder; it can crash the dev server.

## Where things are
- `DESIGN.md`: the design system and every past design decision. **Read it before any UI, copy or lesson change**, and add a line to it when you make a new decision.
- `content/lessons/<slug>/`: one folder per lesson: the technique file (`.css`, `.tsx`, `.mjs`, `.cpp` or `.sh`), `demo.tsx` (a big `XDemo` and a small `XMini` that follows the steps), `demo.css`, `lesson.ts` and `prompt.md`.
- `content/lessons/index.ts`: published lessons, newest first, and planned lessons with dates. `content/shelves.ts`: shelves per subject. `content/categories.ts`: the six subjects.
- `components/demos.tsx`: register each lesson's demo here. `components/Covers.tsx`: each lesson's card picture.
- `lib/source.ts`: reads and colours the lesson's code. Add a language there when a lesson uses a new file type.
- `lib/man.ts`: the pencil man's poses. Animate him by blending poses, never by swapping pictures.
- `components/Zip.tsx`: the page change. Use `ZipLink` for every internal link.

## Adding a lesson
1. Make `content/lessons/<slug>/` with the four files above. `slug` in `lesson.ts` must equal the folder name.
2. Each step in `lesson.ts` finds its lines by text (`from`, `to`, `key`). The text must appear in the technique file, or the build fails on purpose.
3. Import the lesson in `content/lessons/index.ts`, the demo in `components/demos.tsx`, and add a cover in `components/Covers.tsx`.
4. The card, shelf, timeline stop and meadow plant follow automatically.
5. For a topic that needs explaining more than code, fill `theory` in `lesson.ts`: titled parts with short paragraphs an optional table, and an optional simulation (`show`, registered in `SHOWS` in `components/demos.tsx`). Keep the code file small.
6. Code must be correct and runnable. State limits (time cost, overflow, which inputs break it). `prompt.md` must work when pasted into a fresh AI chat.

## Design rules (from the owner's design taste notes)
These are strict. The exceptions the owner asked for are listed in `DESIGN.md`.
- Layout, type, colour, spacing and components first. One or two font families. Mostly neutral colour with **one accent** (pencil yellow `#F7C325` here). Spacing on a scale: 4 8 12 16 24 32 48 64 96.
- Headlines weight 600, tight tracking, line height 1.0 to 1.15. Body line height 1.45 to 1.5. Weight never changes on hover or selection.
- One primary action per view, and it is the strongest-looking control.
- Cards: a 1 px ring and one soft shadow. Radii 14 to 16 on cards, 10 on controls; inner radius = outer minus padding.
- Motion explains what changed. Critically damped springs, no bounce on controls, no hover scale (a small lift is fine), no parallax or scroll hijacking. Respect `prefers-reduced-motion` everywhere.
- Hover may reveal, but it never moves neighbours.
- Every control comes from a primitive library (Radix here). Never hand-write ARIA roles like `role="switch"` on a `div`.
- Changing numbers use `tabular-nums`. Copy buttons show "Copied" then reset. Pressed buttons move 1 px.
- Never: gradient headlines, glows, icons in tiles, eyebrow pills, emoji in UI, "Get started", "Learn more", "Book a demo", or a coloured left border for emphasis.
- Every page works on a 375 px phone with no sideways scroll, and in dark mode.

## Copy rules
- Sentence case. Outcome first, specific and checkable.
- No em dashes, no exclamation marks, no emoji.
- Buttons name the action ("Copy code", "Open /api/users"), never "Click here" or "Learn more".
- No hype words: seamless, supercharge, unlock, blazing, cutting-edge, effortless, revolutionize.
- Errors say what broke and how to fix it.

## Accessibility floor
Keyboard works everywhere, visible focus rings, 4.5:1 text contrast in both themes, every control has a name, touch targets at least 44 px.

## Before you say "done"
- [ ] Typecheck and build pass.
- [ ] Each changed page checked at 390 px and 1440 px, in light and dark mode, with no console errors and no sideways scroll.
- [ ] Reduced motion still makes sense.
- [ ] Copy follows the rules above.
- [ ] `DESIGN.md` updated if a design decision changed.
- [ ] Every item in the owner's message is done, or you said clearly why not.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
