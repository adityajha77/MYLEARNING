Restyle my UI in a neobrutalist style with plain CSS. Keep my markup and my content.

The recipe
1. One class, .brutal, for every raised surface (cards, inputs, chips, buttons):
   - a flat background colour, with no gradient and no transparency
   - a 2.4px solid #111 border
   - a 14px corner radius on cards and 10px on buttons, inputs and chips
   - box-shadow: 4px 4px 0 #111, which means an offset with zero blur
2. Make the fill, line width, corner and shadow offset CSS variables (--paint, --line, --corner, --drop), so one surface can change without new rules.
3. Headlines are weight 800, line-height 0.95, letter-spacing -0.035em. Body text stays normal weight at 16px or more. Button labels are 700.
4. Buttons look pushable. On :active, translate by exactly the shadow offset on both axes and set the shadow to 0 0 0, over 120ms. The button must look pushed onto its own shadow. While pressed, add an invisible ::after that still covers the spot the button left, so a click near the edge is not lost.
5. The focus ring is 3px solid #111, offset by the shadow size plus 3px, so the ring and the shadow stay apart.

Rules
- Use at most four fills on a page: #ffd23f yellow, #ff8fab pink, #7b9bff blue and #b6e35a green, on a #fffdf7 page. Text is always #111.
- Give yellow to one thing per screen. Everything else is white with the same border.
- No blurred shadows, no gradients, no glass, no grey text on colour.
- Every shadow falls the same way, down and to the right.
- Turn off the press transition when the visitor prefers reduced motion.

Check before you finish
- #111 on every fill has at least 4.5:1 contrast.
- While pressed, the button covers exactly the area its shadow covered.
- The page still reads correctly at 375px wide, and no shadow is cut off at the edge.

If I have not given you any markup, build one small example: an event card with a date, a title, one sentence and a "Save my seat" button.
