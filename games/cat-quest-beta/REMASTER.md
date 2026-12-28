# Cat Quest Beta: remaster notes
Produced by Jack Orville Rose Jr

Source: `games/cat-quest` in JORJ1989F09, the copy the library lists. The original is unchanged.

## State
Work branch only. **Not published and not in the library** (completeness level 1 to 2, the prompt needs 3 or 4).

Done: separate save names, graphics chooser, Beta label, offline-cache fix, Cat Jewels PLAY fix,
Kitty Pong 3D scenery and lighting rebuilt in all 10 worlds (50 levels). The original bleacher crowd is now plush friends who bounce when someone scores.

## Art direction
Stitched-toy cozy: a lived-in home at golden hour. Oak, woven cloth, brass, firelight and lamp pools.
Friends and crowds are stuffed animals with button eyes and seams. The play surface stays bright and clear.

## Light plan (maps done so far)
| Map | Time | Key | Fill | Local lights | Focus |
|---|---|---|---|---|---|
| Pong 3D, Living Room | Evening | Low warm sun from the window side | Warm hemisphere, cool rim | Fireplace (flickers), floor lamp, table spot, ball glow | The table |
| Backyard | Morning | High warm sun | Sky and grass hemisphere | None | The table, apple tree |
| Beach Club | Noon | High sun | Sand bounce | None | The table, sandcastle |
| Snow Lodge | Night | Blue moonlight | Cool hemisphere | Lodge windows, campfire | The table, lodge, fire |
| Candy Arena | Day | Soft warm sun | Pink bounce, violet rim | None | The table, cake |
| Desert Court | Dusk | Low orange sun, long shadows | Warm hemisphere | None | The table, pyramid and stone cat |
| Coral Dome | Underwater | Cyan from above | Deep blue, pink rim | Treasure, pearl; moving light ripples | The table, chest, clam |
| Neon Arcade | Indoors, night | Dim violet | Pink rim | Pink, cyan and violet neon | The table, claw machine |
| Haunted Hall | Night | Moonlight | Dim violet | Flickering candelabra, window shapes | The table, clock |
| Space Station | Orbit | Hard white | Cyan rim | Window and console glow | The table, planet windows |

Gameplay view: the camera in all ten worlds is tilted from about 70 to 61 degrees so the scenery can be seen. Table, ball, paddles and rules are unchanged.

## Characters
| Name | Description | Speed | Jump | Hearts | Move |
|---|---|---|---|---|---|
| Bobby | Fat tuxedo. Belly Slam: press ACT in the air! | 2.8600000000000003 | 12.39 | 9 | slam |
| Billy | Fat grey tabby. Tank: longer invincibility, no knockback! | 2.75 | 12.39 | 9 | tank |
| Bubby | Medium grey tabby. Double jump! | 3.4100000000000006 | 13.020000000000001 | 9 | double |
| Berry | Small tuxedo. Fastest, and floats: hold JUMP! | 4.07 | 13.86 | 9 | glide |
| Suzie | Cousin, tuxedo boy. Dash with ACT! | 3.4100000000000006 | 12.915000000000001 | 9 | dash |
| Jewels | Angel Jack Russell. Hold JUMP to fly through the level! | 3.63 | 13.020000000000001 | 9 | fly |

Humans: not yet audited.

## Bosses (21)
1. Sir Barksalot
2. Mega Roomba 9000
3. King Cucumber
4. Madame Spritz
5. Alley King Tom
6. Hairball Hydra
7. The Rat King
8. General Barkley
9. Vacuumzilla
10. Pickle Pharaoh
11. Captain Squirt
12. Shadow Cat Kuro
13. Furball Fury
14. Mouse Mogul
15. Duke Doberbark
16. Roomba Rex
17. Cucumber Kaiju
18. Wanda the Water Witch
19. Tabby Tyrant
20. Hairball Behemoth
21. Big Bad Barkzilla

## Story worlds (21)
1. Home Sweet Home
2. Cafe Town
3. Savanna Show
4. Neon Garden
5. Bubble Bay
6. Space & Sands
7. Seasons & Dojo
8. Party Pantry
9. Library Lofts
10. Back Alleys
11. Wild Kingdoms
12. Town & Trail
13. Creeks & Bridges
14. Main Street
15. Rails & Refinery
16. School Days
17. Legends & Lore
18. The Outdoors
19. Hills & Holler
20. Seasons & Sips
21. Home Country

## Story levels (171)
Numbered 1 to 171 in `game.js` (`LEVELS`), without names of their own.

The home screen says 125 levels; the running game holds 171. Present in the original, left as is.

## Other games
Cat Run, Temple Dash, Kitty Maze, Kitty Pong, Kitty Pac (flat); Kitty Tetris, Cat Jewels, Run 3D, Maze 3D,
Pong 3D (50 levels in 10 worlds), Pac 3D, Cross Road 3D, Cross Road 2D. Their maps still need numbering.

## Saves
Every key is stored as `cqb:<name>`. Old progress is copied once. Keys seen in the code: `catcousins_cfg`, `catcousins_run`, `catcousins_run2`, `catcousins_unlock`, `cf3-best`, `cj-best`, `cj-prog`, `cp3-best`, `cq_a2hs`, `cq_cr2`, `cq_desktop`, `cq_grp`, `cq_lastgame`, `cq_launch`, `cq_lv`, `cq_midi_last`, `cq_mob`, `cq_music_mute`, `cq_muted`, `cq_pong3d`, `cq_pong3d_diff`, `cq_pong3d_lv`, `cq_probe`, `cq_prog`, `cq_sel`, `cq_shot_`, `cq_unl`, `cr3-best`, `ct3-best`, `ct3-diff`, `ct3-prog`.

## Sound
Music: 10 tracks (fish-market.mid, kibble-maze.mid, midnight-alley.mid, nine-lives.mid, rooftop-chase.mid, snow-paws.mid, temple-paws.mid, warm-windowsill.mid, whisker-parade.mid, yarn-ball.mid). Effects and voice list: not yet written. No new audio yet.

## Settings
The shared pause menu offers 25 graphics, 24 sound and 10 control settings. They have not been tested one by one.

## Controls
Keyboard, mouse, controller and touch, as in the original. Full per-game action list: not yet written.

## Story world 1 in 3D (story3d.js, pets3d.js)
Physics, levels, hitboxes and controls are the original's; only the drawing changed. Cats are drawn 1.22 times the sprite size so they read as well as the flat ones did.

| Theme | Sky and main light | Accents |
|---|---|---|
| Sunny Backyard | Blue sky, high warm sun | Apples, flowers, red roofs |
| Sunset Rooftops | Orange sky, low sun | Water towers, balloon |
| Midnight Alley | Navy night, cool moonlight | Neon signs, street lamps |
| Kitchen Chaos | Warm indoor light | Tiles, windows, hanging pans |

## Story worlds 2 to 21 in 3D (theme3d.js)
Built from each theme's own settings: sky colors, ground style, platform color, sun or moon, clouds, weather, and its hill, mountain, city, water and object layers. Each layer sits at a true depth that keeps the original's size, spacing and scroll speed. Night themes get cool moonlight; day themes warm sun.
