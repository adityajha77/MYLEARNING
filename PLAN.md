# Plan (all six phases built, 18 Dec 2026): MyLearnings, step 3

Nothing here is built yet. Read it, answer the questions, then I build it phase by phase and show you after each one.

## Phase 1. New name and new categories
- Rename the site from Groundwork to **MyLearnings** (header, tab titles, footer, metadata, design notes).
- Five categories: **Frontend, Backend, DSA, Web3, DevOps**. Each gets its own page, colour and little drawn emblem.
- The menu has too many links for five categories, so: **Learn** (opens the five categories), Timeline, About, plus search and the light/dark switch.
- Lesson pages get **Previous lesson** and **Next lesson** links at the bottom.

## Phase 2. A page change with no waiting (you asked to plan this one first)
What it does now: he rides across and zips the page **shut**, the new page loads behind the cloth, then he rides back to open it. That's two rides and a pause in between, which is the waiting you feel.

New version, **one ride**:
1. You click. The new page loads at once (lesson pages are fetched ahead of time).
2. The browser freezes a picture of the old page on top (the View Transitions feature in Chrome, Edge, Safari and recent Firefox).
3. He rides his pencil left to right across the middle. **Behind him the zip is open and the new page shows through, live. Ahead of him the old page is still zipped shut.** The open zip mouth follows him, with teeth on both edges.
4. When he leaves the right edge, the old page is gone.

- One ride, about 2.2 s, eased in and out like the ladybird, so you can watch him. The new page is visible the whole time behind him, so there's nothing to wait for.
- Clicking again during a ride finishes it at once and goes to the new place.
- Browsers without View Transitions: the page changes instantly and he still rides across once.
- Reduced motion: instant change, no ride.

## Phase 3. The first screen
- **Headline with two changing words**, marked with a pencil-yellow highlight:
  "See how **frontend** works, then **build** it yourself." Every few seconds the pair changes:
  frontend/build → backend/build → DSA/solve → Web3/deploy → DevOps/ship. The highlight is drawn in like a marker each time. Screen readers hear one fixed sentence.
- **Category deck instead of the two packets:** five category cards are dealt onto the table one after another (fast, about 0.6 s in total, once on load), slightly tilted and overlapping like a hand of cards. Each has its colour, emblem, name and "3 lessons, 6 coming". Hovering lifts a card out of the deck.
- **Remove the Neobrutalism / Glass / Page scribble labels** above the flowers. The flowers stay as links to their lessons.
- **New flowers:** a sunflower plus two other nicer, more natural flowers (tulip and cornflower or daisy) with layered petals and shading, still in the same flat outline style so they match him. They sway as now.
- **He gets a mind of his own (random behaviour):** when you aren't pointing at him he picks something to do every 6 to 12 seconds:
  - sits on his pencil and swings his legs
  - walks off the edge of the screen, then comes back from the other side
  - **writes something on the ground with the pencil** (like "hi", "O(n)", "git push"), looks at it, then **flips the pencil and rubs it out with the eraser**, with little rubber crumbs
  - waves, stretches or yawns
  Pointing at him or clicking still takes priority (he walks to you, jumps when clicked).

## Phase 4. Category pages
- **List / Card / Pack switcher**, like your video. The same lesson cards morph smoothly between the three views:
  - **List:** small drawing, title, category, and a number pill like "No. 003 · 17 Dec"
  - **Card:** big drawing tiles in a grid (as now)
  - **Pack:** a tilted stack you can flip through
  The choice is remembered.
- **He lives in the empty space at the bottom right of every category page**, near the grass, doing something that fits the page:
  - DSA: drawing a little tree diagram
  - DevOps: stacking boxes like containers
  - Web3: linking blocks into a chain
  - Frontend: painting a button
  - Backend: digging, with roots below
- **"What are you building?" tiles:** each gets its own animation that runs by itself instead of similar pictures. Navbar folds into a menu button and back, hero headline writes itself and the button pops in, footer columns rise into place, styles swaps colours, motion scribbles.

## Phase 5. Timeline and footer
- **Homepage timeline:** when it comes on screen he walks along it and **draws the line with his pencil** from the first lesson to the Recent one. The line looks like real graphite: slightly grainy and uneven, lighter where it trails off. Past "Recent" the line stays dotted (not drawn yet).
- **Footer on every page:** a big "MyLearnings" wordmark with him standing beside it, saying hi with his hand.

## Phase 6. Dark mode (if you say yes)
- Follows your computer's setting, with a sun/moon switch in the header that remembers your choice.
- Night look: dark soil-and-ink colours, darker grass, a few fireflies, and the **flowers close up for the night**.
- **He sleeps on his pencil** with small "z"s. Pointing at him wakes him for a moment.
- Every colour moves to tokens so both modes keep text contrast of 4.5:1 or better.

## Search (if you say yes)
- A search button in the header (and Ctrl K) opens a box that searches lessons and coming topics as you type, by title, category and tag. It works entirely in the browser.

## How I'll keep it smooth
- Everything that loops stops off screen. He only redraws joints that changed.
- The deck deal and card morphs use transforms only.
- I'll measure each phase on a production build before showing you.

## Notes
- Your design rules say no hover zoom on cards and no fade-in-on-scroll sections. I'll lift cards instead of zooming them, and the deck deals once and quickly, so nothing makes you wait.
- I read "the ash of the pencil" as the drawn line looking like real graphite rather than clean dots. Tell me if you meant something else.
