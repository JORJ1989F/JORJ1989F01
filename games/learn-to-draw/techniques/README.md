# Lessons: 100 drawing techniques

The left sketchbook on the opening screen. Ten stages of ten lessons, `stage-01.js` to `stage-10.js`, each loaded when it is needed. Every lesson has at least 20 drawn steps; after the last one the page adds "Your turn" with the practice exercise by itself.

- `index.html` the page. `data-ready` on `<html>` is how many lessons exist
- `page.js` the list, the player, the thumbnails, the ticks (stored under `flowers-tech`)
- `kit.js` everything a lesson can draw with. It draws on canvases that have as many dots as the screen, up to 4K and beyond
- The look comes from `../studio.css`, the 4K scaling from `../screen.js`

## Writing a lesson

```js
add(5, 'Point to point', 'One sentence about it.', 'The practice exercise.', s => {
  s('What happens', 'Why, in one or two short sentences.', n(L(60, 200, 440, 200)));
});
```

The sheet is 500 wide and 400 high. One `s(...)` is one push of Continue. Keep everything on the sheet, and words short.

- **Shapes** are lists of points: `L` line, `G` closed line, `C` curve, `CC` closed curve, `R` box, `A` arc, `E` ellipse, `P2`/`PG` from points. Move them with `mv` `sc` `ro` `fl`
- **Pencil**: `n` normal, `f` faint, `b` bold, `k` thin. **Teacher**: `h` blue, `hd` dashed, `r` red, `rd` red dashed, `dot` `rdot`, `t` `rt` words, `lab` a word with a line, `ar` `a2` arrows, `yes` `no`
- **Tone**: `hat` hatching, `sh(shape, value, {a: angle, g: gap, c: color})`. The value can be a function; `lin` `ball` `tube` make them
- **Eraser**: `rub` a stroke, `lift` a shape. `drop('tag')` takes away what has that tag, `drop()` everything of the teacher, `wipe()` starts a new sheet, `paper(color)` colors it
- **Space**: `cam` `box` `ring` for perspective
- `s.cover = 12` chooses the step for the small picture

Studies after other artists: only works old enough to be free, in our own simple lines, with the name of the artist on the sheet.

Produced by Jack Orville Rose Jr
