# Harmony Draws Everything

Draws a picture one line at a time and shows you how. Press Play and watch the pencil, or use Back and Next. "Draw on top" lets you trace on the page. (It used to be called Learn to Draw, and the folder and the id keep that name so that nothing saved is lost.)

- **The opening screen** has two sketchbooks: Lessons (100 techniques, folder `techniques`, with a README of its own) and Draw (every drawing). `data-mode` on `<html>` says which screen is showing: home, view or gallery, and list or view on the lessons page
- **The pencil** lies on a sheet of its own (`#hands`) above the paper and larger than it. Do not let anything in `#stage` hang over the edge: Safari then leaves a scrap of it in the corner of the window
- **The drawing view never scrolls**: `fit()` in `harmony.js` takes away the least important things, step by step (`data-fit` on `#panel`), until everything fits
- **Push to continue**: the barrel of the pencil, a tap on the paper or the space bar draws the next line; the point plays the rest. `PACE` in `harmony.js` has the ten speeds
- **Previous and Next drawing** and the drop-down with pictures of every category (`shelves.js`) go through the gallery without leaving the drawing
- **4K** (`screen.js`): on a screen larger than 1920 by 1080 the whole page grows with it, up to 3840 by 2160 and beyond, and nothing changes on smaller ones. Ask `BIG` for sizes: `BIG.small()` and `BIG.dots()` for how sharp a canvas has to be, `BIG.h` instead of innerHeight, `BIG.len()` for lengths from getBoundingClientRect. `HAND.paper(kind, make, 2 or 4)` makes the grain of the paper finer. The store pictures in `art/` are 3840 by 2160 (cover 2400 by 3600) and were taken from the running app on 2026-12-30. **Print or save** has 4K pictures, 4K wallpapers and a 4K video in which the pencil draws the picture (`video.js`)
- **Quick Gallery**: the same drawings in small groups that are easy to skim. Its front page is an index of every category, one line for each topic. Inside a category every subject is a small group with its name and one line of pictures, and a big group unfolds with one press. The search and the difficulty work in it too. The link at the top opens it, so does the address `index.html#quick-gallery`, and the switch beside the title goes between it and the big pictures. The groups are worked out from the names of the drawings in `quick-gallery.js`, so a new set or category is sorted by itself; a new category can be given a place in `TOPICS` there, and is listed under "More drawings" until it has one.
- 129,305 drawings: 22,508 made from Game Dev Studio (see the next line), 2,000 pictures of exactly five strokes (`five-strokes-1.js` to `five-strokes-7.js`: animals, birds, sea life, insects, flowers, trees, faces, people, places, monsters, robots, houses, cars, food and things), 2,000 pictures of exactly fifteen strokes (`fifteen-strokes.js`: 100 subjects, each in 20 settings), 2,000 pictures of exactly ten strokes (`ten-strokes.js`: 200 subjects, each in ten moods or with ten emblems), 326 animals in five versions each, 500 landscapes, 5,953 symbols and letters, 2,500 line drawings in 41 subjects (dogs, horses, hands, castles, waterfalls, animal eyes), 2,500 2D shapes (polygons, stars, spirals, spirographs, block shapes, fractals), and 85,714 plush toys, perspective drawings, art-history studies in 100 styles, stick figure comics, technique studies (hatching, stippling, blending and 47 more), dinosaurs, dragons, unicorns, mermaids, monsters, robots, planets, food, sweets, toys, tools, clothes, jewels, instruments, holidays, pirates, mazes, hearts, stars, cats, dogs, birds, trees, houses, vehicles, household objects, cityscapes, naturescapes, flowers, leaves, plush animals, fish, mandalas, people, buildings, stained glass windows and more
- **From Game Dev Studio** (22,508 drawings, 109 categories): the owner's own models and pictures, turned into lessons with named steps.
  - `coloring-book-*.js`: 412 coloring pages. Each one is a small scene set up with those models: animals in every season, the sea, Halloween, fairy tales, smiling food, places, and A to Z
  - `game-world-*.js`, `game-more-*.js`, `game-things-*.js`: 10,418 pieces from 172 games, sorted by what they are and then by game
  - `game-heroes-*.js`, `game-enemies-*.js`, `game-ground-*.js`: 6,750 heroes, enemies and level pieces in 80 art styles
  - `game-3d-*.js`, `game-2d-*.js`: 4,928 pieces that come with the game maker itself
  - Taken from version 9.0. The ids start with `gds-`, `gdm-`, `gdn-`, `gdb-` or `gdc-`. The lines are packed as text, and every file carries the few lines that unpack them
- **Twenty strokes**: 2,000 drawings of exactly twenty strokes each (`twenty-strokes.js`): hero animals, portraits, animals on rides, small worlds, and worlds inside things. They are put together from parts, and the file counts the strokes itself
- **Every drawing is a whole lesson** in seven parts: look, warm up, plan, draw, check, color, your turn. See "The lessons" below
- The page is a spiral pad on a sheet of coloured paper. The sheet takes its colour from the drawing: the opposite colour while you draw, then the drawing's own colour when it is finished
- The wire of the pad is the timeline: one loop for every step. Drag along it to move through the drawing
- The categories stand under headings, like the index of a book. The headings are the list `INDEX` in `harmony.js`; a new category that is not in it goes under Learn a technique
- Every line plays a note, and every colour has its own key. "Notes on" turns it off
- **The flipbook** stands above the gallery with a still picture of itself (`flipbook.jpg`). "Flip through every one" turns it into a live book with every drawing as a page (`flipbook.js`), and the two menus choose a category and a sub-category. `flipbook.gif` and `flipbook-small.gif` (9 and 5 MB) are kept for sharing; the page does not load them
- **Flower scene, Make a scene, Comic strip and Card maker** are one maker (`arrange.js`): choose drawings, put them where you want, change their size, turn, flip and stack them, add speech bubbles and words, and "Show me how to draw it" turns the picture into a lesson, one line at a time. "Bring it to life" makes fish swim, birds fly and flowers sway; the list `WAY` in `arrange.js` says who moves how. Finished pictures are kept in this browser under **My pictures** and can be changed later
- **Favorites**: a heart on every drawing and every card, and a gallery of the favorites by category. **Choose several** in the gallery collects drawings for one picture
- **Graphite or color**: finished pictures are shaded with graphite unless somebody chooses Color. `lead` in `hand.js` gives every color a graphite of its own: as light or dark as the color, a red a little darker and a green a little lighter so that they stay apart, with a breath of the color left in it. Drawing files need nothing for this. The color part of a lesson, the coloring steps of the course and "Print it in color" always have the true colors. Ask the engine for `lead: false` where a small picture has to be in color
- **Color inside graphite mode**: a drawing that has just been finished is in color for five seconds (`bloom` in `harmony.js`, `BLOOM` is the time), and pointing at a picture brings out its colors. On a phone, hold a finger on the drawing. For a new list of pictures one line is enough: `hueOn(list, 'button', (b, c) => [key, inColor(drawing, version, c)])`
- **Print or save** (`export.js`): a coloring page, a step-by-step sheet, the picture in color and a folding card on paper; and 25 kinds of file: PNG, JPG, WebP, GIF, BMP, TIFF, ICO, PSD in layers, TGA, QOI, PCX, PPM, PGM, PBM, a GIF, an APNG and an SVG that draw themselves, and the vector files SVG, PDF, EPS, PostScript, DXF, PLT and G-code
- **Keywords**: every drawing has five more words, made by `keywords.js` when `build.js` runs. The search uses them, and they stand under the lesson as "More like this". To teach it a new subject, add a line to `ABOUT`
- **Random scene** puts three to seven things that belong together on a background that suits them, a new one every time, and shows how to draw each part. There are 23 themes. To add one, add a row to `T` in `scene.js`
- **Import image** turns a picture into a drawing with steps, on the visitor's own device; nothing is uploaded. It opens JPG, PNG, WebP, GIF, BMP, SVG, AVIF, ICO, TIFF, PSD, TGA, QOI, PCX and PPM/PGM/PBM, and HEIC where the browser can (Safari). Dragging a file onto the page and pasting work too. `trace.js` finds the lines, `decode.js` opens the rarer files

## Your own pictures

Put a picture in the folder `my-pictures`. On GitHub Pages it shows up in the gallery under **My pictures** by itself, named after its file. Anywhere else, run `node build.js` once so that the list is updated.

There are 53 test pictures there now, in 16 kinds of file. 47 are this app's own drawings, painted in colour. The photos are free to use (public domain or CC0), from the scikit-image collection: coffee cup by Rachel Michetti, cat by Stefan van der Walt, horse by Andreas Preuss, rocket by SpaceX, astronaut by NASA, and coins from the Brooklyn Museum. Delete any you do not want.

## How to add drawings

1. Put your file in this folder, for example `boats.js`. It adds to the list `FLOWERS` with the tools in `sketch.js`, like `fish.js` does. Every drawing needs its own `id`.
2. Run `node build.js`. The first run looks at every drawing (about three minutes); after that only new or changed files are looked at.
3. Commit your file and the folder `built`.

That is all. **Do not add script tags to `index.html`, and do not add counts anywhere.** The new file gets its own tile in the gallery by itself. To give it a nicer name, a place in the order or another cover picture, add a line to `TILES` and `ORDER` at the top of `build.js`.

## Several chats adding drawings at once

Any chat may add its own set, 2,000 drawings or any other number, while others are adding theirs. Nobody has to wait.

1. Pick a name for your set that nobody has (`making` in `review.json` lists the ones being made), add it there and push that.
2. Put your drawings in files of your own, and start every `id` with your set's name, so that no two chats use the same id. Do not write in another chat's files.
3. To put them in: get the newest version from GitHub first, add your files to it, run `node build.js` on it, and push at once. If the push is refused because somebody was faster, do this step again. Never merge the files in `built` by hand, and never push a `built` folder that was made before the newest version: `build.js` makes it from everybody's files.
4. Take your name out of `making` when your set is in.

## More than one chat

Several chats may add sets of drawings at the same time.

1. Give your files names that nobody else uses, for example `five-strokes-1.js`, and start every `id` with letters of your own, for example `st5-`.
2. Before you push, get the newest version of the repo. Never copy your own `built` folder over it: run `node build.js` again on the newest version, so that everybody's drawings are in the list.
3. If `built/catalog.js`, `built/shelf.js` or `built/cache.json` clash, take either one and run `node build.js`. They are made again from the drawing files.
4. Change only your own drawing files. `TILES` in `build.js` and `INDEX` in `harmony.js` are shared: add your line and leave the others.

## The lessons

`lesson.js` looks at the lines and colors of a drawing and works the lesson out from them, so **nobody has to write a lesson**: a new drawing has one as soon as it is in.

- What it says about places and sizes is measured: where a line starts, which way it goes, where it stops, how big a part is next to another one. The page is 400 by 500, which is 8 by 10 inches on printer paper
- Give your steps real names, for example "Long beard" and not "Shape 5". The lesson uses them: "Start at the bottom of the long beard"
- `lesson-notes.js` has a teacher's advice for each category: the idea, the slip most people make, something to try next. A new category without a line there borrows the advice for the subject it is most like. Add a line if you can say something better
- `lesson-page.js` shows it on the page. Which parts are done is remembered in this browser

## Checking drawings

`review.json` lists the files of drawings that have been sent for review, who took them and when. Get the newest version first, leave alone what somebody else has already sent, then mark the ones you take and push that before you look at a single picture.

## How it looks, and why

The page is a professional drawing studio. Please keep to this when you add something.

- **Colors** are at the top of `studio.css`, which every screen uses, and each has one job: `--desk` (a neutral gray, because gray does not change how you see the colors of a drawing) to work on, `--paper` to draw on and read from, `--graphite` for lines and letters, `--cedar` only for the next thing to press, `--mark` (the red of a grease pencil) only for what you have picked, `--helper` (blue) only for what the teacher draws. A finished drawing gives the desk a quiet tint, one of the ten in `PACK` in `harmony.js`
- **White paper and gray desk** have words of their own: `--ink`, `--soft`, `--rule`, `--line`, `--field`. Use those and never a fixed color, then a control is right in both places
- **The pencil you steer with** (`#ctl`) is the one special thing: the dipped end goes back, the barrel does the next thing, the point goes to the next line
- **Controls**: words in the top bar go somewhere, a framed word does something, a box with a tick is on or off, framed words side by side are a choice, and cedar (`.btn.main`) is the next thing to do, one to a screen
- **The lesson** is laid out like a drawing program: the drawing in the middle of the desk with its steps under it, and everything about it in one column at the side
- **Lettering**: Libre Franklin, from `--t-small` to `--t-say`. Andika stands in for the few signs it does not have. Spacing: `--s1` to `--s6`
- **Words** say what happens, the way a person would say it: "Show me again", "Print a coloring page"
- Things to press are at least 44 high to the finger (their frames are drawn 36 high), the keyboard mark is always visible, and nothing moves when the device asks for less motion

## What is what

- `index.html`, `harmony.js`: the page, the player, the colours, the notes and the gallery
- `lesson.js`, `lesson-notes.js`, `lesson-page.js`: the lessons, see above
- `ui.js`: the controls the page draws itself: a list of choices in a row, the four hatched difficulty boxes, the pencil stubs, and the menus that fold out
- `engine.js`: works out drawings and paints the small pictures, in the background. A file of drawings is fetched only when somebody opens something from it
- `build.js`: makes the folder `built` from the drawing files. Each file is wrapped on its own, so a helper with the same name in two files cannot break anything
- `hand.js`: the hand that draws. Every drawing passes through it on its way to the page, so no file of drawings has to do anything for it: pencil lines that press harder and softer, wander a little and do not quite close, and coloured pencil that misses the line here and there. `STEADY` lists the files that are drawn with a ruler. `WASH` and `BRUSH` list the ones coloured with water or a paint brush instead of coloured pencil, and `STUDY` the ones that are made smaller when they would run off the page. Change the look here, once, not in the drawings
- `scene.js`: puts several drawings on one page and works out the steps. It also has the backgrounds, the boxes of the comic strips, the borders of the cards and the pencil letters
- `arrange.js`, `export.js`: the maker, and printing and saving. The page fetches them when they are first needed
- `keywords.js`: the word map behind the keywords. Only `build.js` reads it
- `sketch.js`: the drawing engine. It hides the lines that pass behind something in front
- Every other `.js` file here holds drawings. The animals are `rig-quad.js` to `critters.js`, and the landscapes are `scene-kit.js`, `scenes1.js` and `scenes2.js`
- Finished drawings are remembered in this browser
- Lettering: Libre Franklin and Andika, both under the SIL Open Font License (`fonts/`). Symbol shapes come from DejaVu Sans and Noto Sans CJK

Produced by Jack Orville Rose Jr

## How to Draw, the course

`course/` holds How to Draw: 500 animated lessons in order, 10 levels of 5 units of 10. A pencil draws a step, then the page waits while you draw it on your own paper. The tenth lesson of every unit is a whole drawing from `fifteen-strokes.js`.

- `level-01.txt` to `level-10.txt`: the lessons, as plain text. The top of `reader.js` says how a line is written.
- `node build.js` inside `course/`: puts them together as `lessons.js` and `projects.js`. It names every mistake it finds and writes nothing until they are gone. Do not change those two files by hand.
- `index.html`, `course.js`: the page and the player. The look of the pencil comes from `hand.js`, so a change there changes the lessons too.
- Progress is kept by the name of a lesson. Lessons can be added and moved without anybody losing theirs; a new name starts a lesson again.

It is separate from the lessons that go with every drawing.

## Art credits

- `fun-drawings-a.js`: art from [OpenMoji](https://openmoji.org), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changed here: split into drawing steps. That file is shared under the same license.
- `fun-drawings-b-1.js` and `fun-drawings-b-2.js`: art from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and others, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Changed here: turned into outlines and split into drawing steps.

`kit/` holds this app's own copies of the shared pause menu and controller code. They have square buttons and rest when no controller is connected.
