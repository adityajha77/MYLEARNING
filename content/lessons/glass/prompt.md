Add a glass panel to my page with plain CSS. It sits on top of a photo, and its white text must stay easy to read.

The recipe
1. One class, .glass, with two CSS variables: --blur (default 14px) and --tint (default 0.6).
2. Blur what is behind it: backdrop-filter: blur(var(--blur)) saturate(150%), plus the -webkit- version for Safari.
3. Tint it: a dark background taken from the photo's own shadows, at the opacity in --tint. For a green forest use rgb(14 32 18 / var(--tint)).
4. Light the edge: a 1px border of rgb(255 255 255 / 0.28), an inset highlight of 0 1px 0 rgb(255 255 255 / 0.35), and one soft shadow underneath, 0 12px 32px -12px rgb(0 0 0 / 0.45). Corner radius 24px.

Rules
- Use glass only where there is a real picture behind it. On a plain background use a normal card.
- Never put glass on top of glass.
- Do not set opacity below 1 on the panel or any of its parents. It breaks the blur and fades the text.
- Text on the glass is solid white, 15px or larger, with no text shadow.

Fallbacks
- If backdrop-filter is not supported, raise the tint to 0.88.
- If the visitor prefers reduced transparency, remove the blur and use the tint colour at full opacity.

Check before you finish
- Find the brightest pixel of the unblurred photo that can sit behind text. White text over that spot, after the tint, must reach 4.5:1. If it does not, raise --tint. More blur does not fix it.
- Check at 375px wide, where a different part of the photo is behind the panel.

If I have not given you a page, build one small example: a full-screen forest photo with a weather panel showing a place, a temperature and one sentence.
