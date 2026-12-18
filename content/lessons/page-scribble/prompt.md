Build a page transition for my React site where one thick scribble covers the screen, the page changes underneath, and the scribble wipes itself away.

How it must work
1. Render one full-screen SVG with viewBox="0 0 1000 1000" and preserveAspectRatio="none". It is fixed, above everything, ignores the pointer and is hidden from screen readers.
2. Inside it put a single <path>: one continuous zigzag of diagonal curves that starts off the top-left corner and ends off the bottom-right corner. Space the passes so they overlap when the stroke is 330 units wide. Use round caps and joins and no fill.
3. Write one function, drawAt(path, ms), that sets the whole picture for a moment in time and depends on nothing else. Let length = path.getTotalLength() + 10.
   - strokeDasharray is always length.
   - 0 to 850 ms, cover: strokeDashoffset goes from length to 0 while strokeWidth grows from 40 to 330.
   - 850 to 1000 ms, hold: fully covered.
   - 1000 to 2050 ms, wipe: strokeDashoffset goes from 0 to -length while strokeWidth shrinks from 330 to 40.
   - Use a quadratic ease-in-out for both moves.
4. Write a hook, useScribble(), that returns { go, scribble }. I render {scribble} once in my layout. go(swap) plays the cover, calls swap() to change the page, stays covered until the promise it returns settles, then plays the hold and the wipe.

Rules
- Wait at most 2.5 seconds for swap(), then wipe anyway, so a slow page never traps anyone.
- If the visitor prefers reduced motion, call swap() straight away and draw nothing.
- Ignore a second go() while one is running.
- Before the first run the line must be invisible, also in server-rendered HTML.
- If swap() fails, still play the wipe, then pass the error on.
- Use requestAnimationFrame and no animation library. TypeScript, one file.

Check before you finish
- At 850 ms no part of the page shows, on a wide desktop window and on a 375 x 812 phone.
- At 2050 ms nothing of the line is left.

Then show me a small example with two pages and a link between them. Stroke colour: #f7c325.
