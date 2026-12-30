# Learn to Fold

Origami you can fold along with, step by step, on realistic paper. The start page is a bookcase of finished models. Pick one and it opens on an oak table: a dashed line shows where to fold, an arrow shows which way, and then the paper folds itself. Creases from earlier folds stay in the paper.

- Origami models that each fold in their own way: animals, flowers, boxes, hats, letters, ornaments and more
- 108 folding techniques, each with its own lesson
- 500 paper airplanes, at the bottom of the bookcase
- Play, back, next, repeat a fold, slow it down, turn the table, full screen, and 2K or 4K drawing

## What is what

- `fold.js`: paper geometry. Every fold is worked out from the shape of the sheet
- `paper.js`: turns folds into moving 3D paper
- `stage.js`: light, shadows, paper and table (WebGL 2)
- `prints.js`: paper colours, patterns and pens
- `models.js`, `origami.js`, `sheets.js`, `planes.js`, `techs.js`: the models, airplanes and techniques. `dsl.js` is the short notation most of them are written in
- `sims.js` and `sims/`: worked-out shapes for folds that move in 3D
- `lifts.js`: for models that stand up, which part is drawn in front where two parts touch
- `data/`: the words for every step
- `img/`: the bookcase and the cut-out pictures on it, fifty to a sheet. `cuts.js` says which models have one
- `app.js`, `index.html`: the bookcase and the lesson player

The same app without the site's pause menu is in [JackRoseJr/fold](https://github.com/JackRoseJr/fold). Finished models are remembered in this browser.

Fonts: Caprasimo and Figtree, under the SIL Open Font License (`fonts/`). The oak table picture is public domain (CC0).

Produced by Jack Orville Rose Jr
