# MyLearning design system

Own system, built on the owner's `myresources` rules. It must not look like wrap26 or heyitsforyou.vercel.app (no cream pages, red accents, stickers, tape, stamps or script type).

## The idea
Frontend grows above the ground, backend and explanations live below it. Every published lesson is one plant in the meadow. Nothing else may be drawn as a plant, or the meaning is lost. Planned lessons are sprouts. The garden has three flowers: a sunflower, a tulip and a morning glory.

Six categories, in this order everywhere (`content/categories.ts`): Frontend, Backend, Web3, AI/ML, DSA, DevOps. Each has one colour, used only for its deck card, its square in menus and its tile tint. The hero shows them as a dealt deck of cards, and the headline swaps a highlighted word pair per category.

## Exceptions to myresources, asked for by the owner
- Interactive grass at the foot of the first screen and at the ground line of a lesson.
- A drawn character with a pencil (the pencil man). Flat colour and one dark line, drawn in SVG in `components/Gardener.tsx` with real joints. Poses live in `lib/man.ts`; animate him by blending poses, never by swapping pictures.
- A sharp forest canopy behind a glass panel, on the About page and in the glass lesson only. It is a 3D scene in `tools/render/forest.js`, shipped as one sharp still (`canopy.webp`, 2560 px). It does not move. Only the pane blurs it.
- Steps play through once by themselves when they come on screen. Any click stops that.
- Switching between code and prompt is a plain fade. No spinning words.
- He has things to do when left alone (sit, wave, stretch, walk off and back, write a word in the air and rub it out). The pointer always wins. At night he sleeps on his pencil.
- On each category page he does that subject in the bottom right corner (`components/ManScene.tsx`).
- Shelf tiles each run their own short loop while on screen.
- Lesson cards are flat drawings in the pencil man's style (`components/Covers.tsx`). Each plays once when it comes on screen and loops while the card is hovered or focused, always finishing its loop.

## Colour
Sky `#F3F6F5` page, ink `#15201B`, muted `#53605A`, soil `#1B1613`, pencil yellow `#F7C325` (the only accent). Greens belong to plants and to the gardener's cloth (`#1E6B49`), never to buttons. Category colours: Frontend `#1E6B49`, Backend `#4A3426`, Web3 `#5B2C6F`, AI/ML `#0F5E63`, DSA `#25467D`, DevOps `#9A3F1B`; white text on each passes 4.5:1.

Night (`data-theme="dark"`, system setting or the sun/moon button): true black `#000`, ink `#F4F4F2`, muted `#A3A3A0`, paper `#121212`, soil `#0B0908`, neutral greys only. Objects in the scene (the notebook, demo screens, cards' covers) keep daytime paper. Grass darkens, flowers close, fireflies come out, and he lies down on his back to sleep, hugging his pencil.

## Type
Host Grotesk for everything, JetBrains Mono for code. Both are stored in `app/fonts` so the site never falls back to a wider font. Headlines 600, tracking -0.035em, leading 1.0 to 1.1. Body 17px / 1.5.

## Space and shape
4 8 12 16 24 32 48 64 96. Panels 16px radius, controls 10px, inner radius = outer minus padding.

## Motion
- Critically damped springs on controls. Grass may swing, because it is grass.
- Changing page: one ride, left to right, about 2.2 s (`components/Zip.tsx`). The new page is live behind him while the old one is still zipped ahead of him (View Transitions). A click during a ride finishes it. Use `ZipLink` for every internal link.
- Timeline: he draws the line in graphite (`components/Graphite.tsx`) from the first lesson to the newest; after that it is dots.
- Category pages: List, Card or Pack; cards morph between them and the choice is remembered.
- He flies in on the first screen, lands, then walks to the pointer. Clicks pass through him while he is in the air.
- Planner months turn like paper. On phones they just change.
- Reduced motion: still grass, no zip, no flight, no walking, no autoplay, still cards, demos jump to the end state.

## A lesson
`content/lessons/<slug>/` holds the technique file, `demo.tsx`, `lesson.ts` and `prompt.md`. Register the demo in `components/demos.tsx` and the lesson in `content/lessons/index.ts`. The card, shelf, timeline stop and plant follow from that. Planned lessons and their dates are in the same file, shelves in `content/shelves.ts`. The code panel shows the same file the demo imports. Steps find their lines by text, so a renamed line fails the build instead of pointing at the wrong place. Test `prompt.md` in a fresh AI session before publishing.

## Copy
Sentence case, outcome first, no em dashes, exclamation marks or emoji. Buttons name the action.

Search: header button, Ctrl K or `/`. It lists lessons, planned topics, shelves and categories.

## Staying smooth
- Grass is one WebGL draw call per layer (`lib/grass.ts`). Never redraw blades on the CPU.
- In animation loops, write only `transform` and `opacity`, and never read sizes. Measure on resize.
- Anything that loops stops when it leaves the screen.
- Start a spring from rest with `jump()`, not `set()`, or the jump counts as speed.
- Scope CSS that targets `svg` or `path` to its own drawing (`.zip > svg`), or it will restyle the pencil man inside it.

## 18 Dec 2026 changes
- Name: MyLearning everywhere.
- Page change: the whole screen is green zip cloth (black at night), with yellow teeth and stitching. He rides the zip left to right and the new page shows through the opening behind him.
- Size: on screens 1024px and wider the base text is 18px, the column is 1340px and the header is 76px. The first screen always fits under the header, because the headline and the meadow shrink on short screens.
- Deck: cards are dealt up from below and settle with a long ease-out. On a mouse, a card leans toward the pointer and then eases home with the pointer's speed, without bouncing.
- Meadow acts: sit, write and erase, wave, stretch, walk off and back, and visit. In visit he walks to a plant, points at it, and a yellow note offers that lesson.
- Footer man: random acts on every page. He shows "Say hi" only while he waves.
- Trail: each milestone dot pops and a small pencil doodle draws itself above it when his line reaches it. On the timeline, the stops pop in one after another.
- Backend scene: he pumps his pencil into the ground and data disks stack up beside him.

## 19 Dec 2026 changes
- Home "What are you building?" is a list of subjects, words only: number, name, one line, shelves, counts and an Explore pill. The whole row is the link.
- Meadow plants are decoration only and link nowhere. In "visit" he just walks over and points.
- The headline keeps the height of its tallest word pair, so nothing below it moves when the words change.
- Side padding is `--gutter` (24px to 64px). The header is taller, and on phones the header, hero, deck and meadow all fit on the first screen.
- Mark: an open green book with a yellow ribbon (`components/BookMark.tsx`, same drawing in `app/icon.svg`), shown beside the wordmark.
- The Learn menu closes on scroll, wheel, touch-move, resize, window blur and page change.
- Home middle (`.field`): slow, blurred haze in green, yellow, blue and peach behind a faint dot grid. The subject rows sit on a light glass panel.
- Subject pages have no man scene at the foot any more.
- First DSA lesson: Catalan numbers (`content/lessons/catalan`), with C++ code. The code panel highlights `.cpp` files.
- Home: each of the newest lesson cards carries tags: Newest (solid yellow) or New (within a week of the newest), its subject with its colour dot, and its date.
- DSA lesson: memset for DP tables (`content/lessons/memset`). DevOps lesson: from localhost to a domain name (`content/lessons/domain`), in the order you do it: VM, apps, nginx, DNS, certbot, pm2 last, on a new Hosting shelf. The code panel highlights `.sh` files.
- `AGENTS.md` is the rules file for any AI. `CLAUDE.md`, `GEMINI.md`, `.cursorrules` and `.github/copilot-instructions.md` point to it.
- Timeline: the right page always matches the left page in size. Each stop shows its date, its subject as a coloured button to that subject page, and its title. A busy month scrolls inside the page and opens at the newest post.
- Lessons can have a reading section (`theory` in `lesson.ts`), between the demo and the steps: heading left, short paragraphs right, optional table that stacks on phones. First used by the DevOps lesson on threads and Node clusters (`content/lessons/scaling`, Scaling shelf). Its demo is a stated model, not a benchmark.
- A reading part can end with a simulation the reader steps through. The first is the event loop in the scaling lesson: it never plays by itself, and its boxes keep their size so the buttons do not move.
