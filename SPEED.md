# What was done to make these games load faster

Produced by Jack Orville Rose Jr

Every page in this repo was loaded and timed. The slow ones were profiled, and the slowest start-up steps were rewritten. The numbered lists below say what was changed in each one. Levels, rules, sounds and pictures are meant to be the same as before.

**On a Windows PC with Intel graphics.** The first visit is mostly spent building shaders, and the table below does not show that, because it was timed without a graphics card. Measured on a Windows PC with Intel UHD 630 graphics: twenty ordinary shaders took about 10 seconds one after another and 4.7 seconds started together. The texture painters that were split up went from 9 to 2.4 seconds (Kitefur), from 7.8 to 1.2 seconds (Duskbell, Quiltwake, Tidelost) and from over 60 seconds to about 1 second for ten materials (Seamrippers). These are shader timings, not whole page loads. After the first visit Chrome keeps the finished shaders.

**How it was timed.** The original page and the patched page were opened one after the other in Chrome with an empty profile, over a stand-in for GitHub Pages held to 100 Mbit a second and 30 ms, on a slow two-core computer with no graphics card. "Ready" is when the first screen is up and answers. Each figure is one visit, and two visits to the same page can differ by a tenth, so a small change either way means nothing. That computer cannot show what is gained from more processor cores or from a graphics driver that builds shaders side by side.

**Later visits.** What a game has downloaded is kept on the computer, so it starts without asking the site for each file again, and it also starts without a connection. A new publish clears it.

**If you build a game again** from its source folder, run `node speed/repatch.mjs ../JORJ1989F01/games/the-game` from the JORJ1989F10 repo afterwards. It puts the three.js patches back.

| Game | Ready before | Ready now | Changes |
|---|---:|---:|---:|
| Calculator Museum | 2.3 s | 2.2 s | 14 |
| Cardboard Hero | 2.3 s | 1.8 s | 12 |
| Deep Current | 1.2 s | 1.0 s | 15 |
| Deep Signal | 0.6 s | 0.5 s | 14 |
| Grapple Cat | 0.7 s | 0.7 s | 14 |
| Hollowbrook Library | 3.3 s | 2.8 s | 10 |
| HomeFix 3D | 1.5 s | 1.3 s | 15 |
| LabSim | 1.4 s | 1.4 s | 5 |
| Lanternwake | 0.9 s | 0.9 s | 14 |
| Layer Shift | 0.8 s | 0.7 s | 14 |
| Melody Steps | 0.7 s | 0.6 s | 13 |
| Offcut Workshop | 1.9 s | 1.9 s | 14 |
| Paint Runner | 0.8 s | 0.7 s | 14 |
| Pelagic | 0.7 s | 0.7 s | 13 |
| PopFold Studio | 0.4 s | 0.3 s | 12 |
| PopStudio05 | 0.9 s | 0.9 s | 10 |
| PrintFarm | 0.2 s | 0.2 s | 14 |
| PrintLab | 0.8 s | 0.7 s | 16 |
| Quiet Corner | 5.7 s | 1.3 s | 10 |
| Steeped · 500 Doors | 5.3 s | 4.3 s | 16 |
| The Deep Archive | 0.8 s | 0.7 s | 15 |
| Tidewatch | 0.9 s | 0.8 s | 12 |
| Where the River Turns | 1.0 s | 0.9 s | 13 |

## Calculator Museum
`games/calculator-museum/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
6. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
7. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
8. 6 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
9. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
10. 3 typeface files are fetched with the page, so words do not appear late.
11. Its libraries were shipped with every comment and space. They are now squeezed, which saves 225 KB of download.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Cardboard Hero
`games/cardboard-hero/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 26 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 10 files the game waits for before anything else are marked as urgent, so they go ahead of the rest of the downloads.
8. 37 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
9. 2 typeface files are fetched with the page, so words do not appear late.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Deep Current
`games/deep-current/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 15 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
11. 15 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
12. 2 typeface files are fetched with the page, so words do not appear late.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
15. Pointing at Play in the library starts its downloads before you click.

## Deep Signal
`games/deep-signal/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 15 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 6 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
11. 2 typeface files are fetched with the page, so words do not appear late.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Grapple Cat
`games/grapple-cat/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 17 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 4 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
11. 2 typeface files are fetched with the page, so words do not appear late.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Hollowbrook Library
`games/hollowbrook-library/`

1. The library doors open by themselves straight away instead of after a third of a second.
2. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
3. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
4. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
5. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
6. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
7. 3 typeface files are fetched with the page, so words do not appear late.
8. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
9. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
10. Pointing at Play in the library starts its downloads before you click.

## HomeFix 3D
`games/3d-sims/homefix3d/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 18 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
11. 5 typeface files are fetched with the page, so words do not appear late.
12. Its libraries were shipped with every comment and space. They are now squeezed, which saves 7 KB of download.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
15. Pointing at Play in the library starts its downloads before you click.

## LabSim
`games/biosim-3d/`

1. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
2. 4 typeface files are fetched with the page, so words do not appear late.
3. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
4. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
5. Pointing at Play in the library starts its downloads before you click.

## Lanternwake
`games/lanternwake/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 15 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
11. 13 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
12. 2 typeface files are fetched with the page, so words do not appear late.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Pointing at Play in the library starts its downloads before you click.

## Layer Shift
`games/3d-sims/layershift/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
10. 4 typeface files are fetched with the page, so words do not appear late.
11. Its libraries were shipped with every comment and space. They are now squeezed, which saves 7 KB of download.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Melody Steps
`games/melody-steps/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 17 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 2 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
11. 2 typeface files are fetched with the page, so words do not appear late.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Pointing at Play in the library starts its downloads before you click.

## Offcut Workshop
`games/3d-sims/offcut-workshop/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
10. 4 typeface files are fetched with the page, so words do not appear late.
11. Its libraries were shipped with every comment and space. They are now squeezed, which saves 7 KB of download.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Paint Runner
`games/paint-runner/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 17 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 2 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
11. 2 typeface files are fetched with the page, so words do not appear late.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Pelagic
`games/pelagic/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 15 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 typeface file is fetched with the page, so words do not appear late.
11. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
12. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
13. Pointing at Play in the library starts its downloads before you click.

## PopFold Studio
`games/popfold-studio/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 2 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 42 files the game waits for before anything else are marked as urgent, so they go ahead of the rest of the downloads.
8. 42 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
9. 4 typeface files are fetched with the page, so words do not appear late.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## PopStudio05
`games/popstudio-5/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 2 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 50 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
8. 4 typeface files are fetched with the page, so words do not appear late.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Pointing at Play in the library starts its downloads before you click.

## PrintFarm
`games/3d-sims/printfarm/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 2 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
11. 3 typeface files are fetched with the page, so words do not appear late.
12. Its libraries were shipped with every comment and space. They are now squeezed, which saves 7 KB of download.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Pointing at Play in the library starts its downloads before you click.

## PrintLab
`games/3d-sims/printlab/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 14 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
11. 7 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
12. 3 typeface files are fetched with the page, so words do not appear late.
13. Its libraries were shipped with every comment and space. They are now squeezed, which saves 7 KB of download.
14. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
15. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
16. Pointing at Play in the library starts its downloads before you click.

## Quiet Corner
`games/quiet-corner/`

1. The blurred trees outside the window were blurred leaf by leaf, 180 times for one picture. Each row of trees is now drawn sharp and blurred once.
2. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
3. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
4. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
5. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
6. Laptops with two graphics chips are asked for the faster one.
7. 9 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
8. 3 typeface files are fetched with the page, so words do not appear late.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Pointing at Play in the library starts its downloads before you click.

## Steeped · 500 Doors
`games/steeped-500-doors/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shaders are built once, for the picture the game draws into. They used to be built a second time for a screen format that was never used.
4. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
5. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
6. Laptops with two graphics chips are asked for the faster one.
7. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
8. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
9. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
10. 14 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
11. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
12. 3 typeface files are fetched with the page, so words do not appear late.
13. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
14. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
15. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
16. Pointing at Play in the library starts its downloads before you click.

## The Deep Archive
`games/deep-archive/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 15 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
11. 13 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
12. 1 typeface file is fetched with the page, so words do not appear late.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
15. Pointing at Play in the library starts its downloads before you click.

## Tidewatch
`games/tidewatch/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 1 code file is asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 5 typeface files are fetched with the page, so words do not appear late.
8. The connection to the store of big files (game-data) is opened early.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Where the River Turns
`games/river-turns/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 32 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 3 typeface files are fetched with the page, so words do not appear late.
11. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
12. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
13. Pointing at Play in the library starts its downloads before you click.
