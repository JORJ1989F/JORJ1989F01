/* Gets the drawings ready for the page. Run it after adding or changing a file of drawings:   node build.js
   It reads every drawing file in this folder and writes the folder "built":
     built/pack-*.js    each file of drawings, wrapped so that its helper names cannot clash with another file's
     built/shelf.js     the picture tiles on the front of the gallery
     built/catalog.js   one short line for every drawing: name, botanical name, lines, difficulty, colour
     built/keywords.js  five more words for every drawing
     built/cover-*.svg  the pictures on the tiles
   A new file of drawings gets its own tile by itself. To name it or choose its cover, add a line to TILES. */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const HERE = __dirname, OUT = path.join(HERE, 'built'), read = f => fs.readFileSync(path.join(HERE, f), 'utf8'), put = (f, s) => fs.writeFileSync(path.join(OUT, f), s);

const SYSTEM = ['ui', 'lesson', 'lesson-notes', 'lesson-page', 'sketch', 'engine', 'harmony', 'build', 'app', 'counts', 'pic-kit', 'look-kit', 'scene', 'trace', 'decode', 'flipbook', 'quick-gallery', 'shelves', 'screen', 'hand', 'arrange', 'export', 'video', 'keywords'];
/* files that share helpers stay together, in this order */
const TOGETHER = { animals: ['rig-quad', 'mammals', 'mammals2', 'primates', 'rig-bird', 'birds', 'reptiles', 'sea', 'bugs', 'critters'], landscapes: ['scene-kit', 'scenes1', 'scenes2'] };
/* the landscapes borrow a few helpers from the first animal file */
const BORROWS = { landscapes: ['rig-quad'], cats: ['rig-quad'], dogs: ['rig-quad'], 'more-birds': ['rig-quad', 'rig-bird'], hearts: ['pic-kit'], stars: ['pic-kit'], trees: ['pic-kit'], 'more-houses': ['pic-kit'], vehicles: ['pic-kit'], 'at-home': ['pic-kit'], everyone: ['pic-kit'], cityscapes: ['pic-kit'], naturescapes: ['pic-kit'], 'food': ['pic-kit', 'look-kit'], 'fruit-and-veg': ['pic-kit', 'look-kit'], 'sweets': ['pic-kit', 'look-kit'], 'dinosaurs': ['pic-kit', 'look-kit'], 'dragons': ['pic-kit', 'look-kit'], 'fairy-tale': ['pic-kit', 'look-kit'], 'monsters': ['pic-kit', 'look-kit'], 'robots': ['pic-kit', 'look-kit'], 'space': ['pic-kit', 'look-kit'], 'instruments': ['pic-kit', 'look-kit'], 'sports-gear': ['pic-kit', 'look-kit'], 'tools': ['pic-kit', 'look-kit'], 'clothes': ['pic-kit', 'look-kit'], 'jewelry': ['pic-kit', 'look-kit'], 'toys': ['pic-kit', 'look-kit'], 'christmas': ['pic-kit', 'look-kit'], 'halloween': ['pic-kit', 'look-kit'], 'holidays': ['pic-kit', 'look-kit'], 'pirates': ['pic-kit', 'look-kit'], 'puzzles': ['pic-kit', 'look-kit'] };
/* order of the other files in the gallery; anything new goes at the end */
const ORDER = ['simple', 'flowers', 'showpiece-flowers', 'showpiece-animals', 'showpiece-food', 'showpiece-household-objects', 'showpiece-3D-shapes', 'more-drawings', 'wildflowers', 'leaves', 'fish', 'goofy-sea', 'plush', 'plush-toys', 'plush-fruit-and-veg', 'mandalas', 'star_mandalas', 'heart_mandalas', 'cat_mandalas', 'stained-glass', 'dogs', 'cats', 'more-birds', 'hearts', 'stars', 'trees', 'more-houses', 'vehicles', 'everyone', 'at-home', 'cityscapes', 'naturescapes', 'nature-lines', 'relaxing-drawings', 'hippy-drawings', 'nature-scenes-1', 'nature-scenes-2', 'nature-scenes-3', 'nature-scenes-4', 'river-scenes', 'ocean-drawings', 'sunrise-drawings', 'sunset-drawings', 'spring-drawings', 'summer-drawings', 'fall-drawings', 'winter-drawings', 'campfires', 'camping', 'cat-line-drawings', 'more-cat-line-drawings', 'christian-drawings', 'face-guide', 'geography-drawings', 'astronomy-drawings', 'physics-drawings', 'chemistry-drawings', 'biology-drawings', 'pipes-valves-fittings', 'forest-drawings', 'more-forest-drawings', 'fun-things', 'surreal-ink-1', 'surreal-ink-2', 'surreal-ink-3', 'surreal-ink-4', 'surreal-ink-5', 'surreal-ink-6', 'surreal-ink-7', 'surreal-ink-8', 'surreal-ink-9', 'surreal-ink-10', 'surreal-ink-11', 'surreal-ink-12', 'surreal-ink-13', 'surreal-ink-14', 'surreal-ink-15', 'surreal-ink-16', 'graffiti-1', 'graffiti-2', 'graffiti-3', 'graffiti-4', 'fun-drawings-a', 'fun-drawings-b-1', 'fun-drawings-b-2', 'psychedelic', 'tribal-symbols', 'educational-diagrams-1', 'educational-diagrams-2', 'visual-tools', 'us-states-1', 'us-states-2', 'us-states-3', 'country-maps-1', 'country-maps-2', 'country-maps-3', 'country-maps-4', 'country-flags-1', 'country-flags-2', 'where-is-it-1', 'where-is-it-2', 'where-is-it-3', 'where-is-it-4', 'cartoon-skulls', 'funny', 'funnier', 'card-fronts-1', 'card-fronts-2', 'card-fronts-3', 'card-fronts-4', 'card-fronts-5', 'card-fronts-6', 'card-fronts-7', 'card-fronts-8', 'card-fronts-9', 'card-fronts-10', 'food', 'fruit-and-veg', 'sweets', 'dinosaurs', 'dragons', 'fairy-tale', 'monsters', 'robots', 'space', 'instruments', 'sports-gear', 'tools', 'clothes', 'jewelry', 'toys', 'christmas', 'halloween', 'holidays', 'pirates', 'puzzles', 'portraits', 'buildings', 'sun-moon', 'weather', '3d-shapes', 'technique-drawings', 'hatching', 'cross-hatching', 'tick-hatching', 'woven-hatching', 'stippling', 'dashing', 'scribble-shading', 'scumbling', 'feathering', 'side-shading', 'gradation', 'layering', 'burnishing', 'smudging', 'stump-blending', 'powder-shading', 'lifting-out', 'reductive-drawing', 'mass-drawing', 'line-weight', 'cross-contour', 'modified-contour', 'tilted-contour', 'blind-contour', 'gesture', 'silverpoint', 'goldpoint', 'calligraphic-line', 'implied-line', 'indented-line', 'trois-crayons', 'underdrawing', 'envelope-method', 'grid-method', 'sighting', 'contour-hatching-drawings', 'circulism-drawings', 'chiaroscuro', 'heightening-with-white', 'lost-and-found-edges', 'tonal-ground-drawing', 'value-blocking', 'construction-drawing', 'foreshortening', 'frottage', 'ink-wash', 'line-and-wash', 'negative-space-drawing', 'notan-study', 'pen-flicking', 'technical-drawings', 'perspective-drawings', 'ancient-art-styles', 'empire-art-styles', 'renaissance-art-styles', 'nineteenth-century-styles', 'modern-art-styles', 'stick-house', 'stick-pets', 'stick-kitchen', 'stick-sports', 'stick-outdoors', 'art-styles', 'two-line-drawings', 'three-line-drawings', 'five-line-drawings', 'twenty-strokes', 'symbols', 'symbols2'];

/* tiles: name, cover drawing, the groups inside (names, or a test) */
const has = (...L) => g => L.includes(g), starts = s => g => g.startsWith(s);
const TILES = [
  ['Animals', 'lion-1', (g, k) => k === 'animal'],
  ['Flowers', 'sunflower', has('Simple flowers', 'Daisy family', 'Open blooms', 'Layered blooms', 'Bulbs and lilies', 'Spikes and clusters', 'Exotics', 'More flowers')],
  ['Showpiece flowers', 'show-passion-flower-1', has('Showy daisies', 'Roses and many petals', 'Cups and open faces', 'Lilies, orchids and rarities', 'Spikes and clusters in detail')],
  ['Showpiece animals', 'showpiece-animals', has('Showpiece hunters and bears', 'Showpiece grazers and giants', 'Showpiece birds', 'Showpiece fish', 'Showpiece butterflies and insects')],
  ['Showpiece food', 'showpiece-food', has('Showpiece food')],
  ['Showpiece household', 'showpiece-household-objects', has('Showpiece household objects')],
  ['Showpiece shapes', 'solid-gear-wheel-3', has('Showpiece solids')],
  ['Landscapes', 'scene-lighthouse-on-a-rock', (g, k) => k === 'scene'],
  ['Dogs', 'dogs', starts('Dogs: ')],
  ['Cats', 'cats', starts('Cats: ')],
  ['Birds', 'more-birds', starts('More birds: ')],
  ['People', 'everyone', starts('Everyone: ')],
  ['Hearts', 'hearts', starts('Hearts: ')],
  ['Stars', 'stars', starts('Stars: ')],
  ['Vehicles', 'vehicles', starts('Vehicles: ')],
  ['Cityscapes', 'cityscapes', starts('Cityscapes: ')],
  ['Naturescapes', 'naturescapes', starts('Naturescapes: ')],
  ['Nature line drawings', 'nature-line-palm-beach', has('Nature line drawings')],
  ['Relaxing drawings', 'calm-sleeping-cat', has('Relaxing drawings')],
  ['Hippy drawings', 'hippy-camper-van', has('Hippy drawings')],
  ['Nature scenes', 'nature-scene-canoe-a-waterfall', has('Nature scenes')],
  ['River scenes', 'nature-river-sailboat-a-winding-river', has('River scenes')],
  ['Ocean drawings', 'ocean-humpback-whale-breaching', has('Ocean drawings')],
  ['Sunrises', 'sunrise-rooster-on-a-fence-post', has('Sunrise drawings')],
  ['Sunsets', 'sunset-two-palms-on-the-beach', has('Sunset drawings')],
  ['Spring', 'spring-lambs-in-the-meadow', has('Spring drawings')],
  ['Summer', 'summer-beach-umbrella-and-chairs', has('Summer drawings')],
  ['Fall', 'fall-pumpkin-patch', has('Fall drawings')],
  ['Winter', 'winter-snowman-with-a-scarf', has('Winter drawings')],
  ['Camping', 'campfires', starts('Camping: ')],
  ['Cat line drawings', 'cat-line-drawings', has('Cat line drawings', 'More cat line drawings')],
  ['Christian', 'christian-drawings', has('Christian drawings')],
  ['Realistic face guide', 'face-guide', has('Realistic face guide')],
  ['Geography', 'geography-drawings', has('Geography')],
  ['US states', 'us-alabama', starts('US states: ')],
  ['Countries and flags', 'country-flag-of-brazil', starts('Countries: ')],
  ['Educational diagrams', 'educational-diagrams-1', has('Educational diagrams')],
  ['Visual tools', 'visual-tools', starts('Visual tools: ')],
  ['Cartoon skulls', 'cartoon-skulls', starts('Cartoon skulls: ')],
  ['Astronomy', 'astronomy-drawings', has('Astronomy')],
  ['Physics', 'physics-drawings', has('Physics')],
  ['Chemistry', 'chemistry-drawings', has('Chemistry')],
  ['Biology', 'biology-drawings', has('Biology')],
  ['Pipes and valves', 'pipes-valves-fittings', has('Pipes, valves and fittings')],
  ['Forest', 'forest-drawings', has('Forest drawings', 'More forest drawings')],
  ['Fun things to draw', 'fun-things', has('Fun things to draw')],
  ['Graffiti', 'graffiti-wildstyle-valley', starts('Graffiti: ')],
  ['Fun drawings', 'fun-drawing-monkey-face', starts('Fun drawings: ')],
  ['Surreal ink', 'surreal-ink-8', starts('Surreal ink: ')],
  ['Funny', 'funny', starts('Funny: ')],
  ['Funnier', 'funnier', starts('Funnier: ')],
  ['Greeting cards', 'card-fronts-1', starts('Cards: ')],
  ['Trees', 'trees', starts('Trees: ')],
  ['Houses', 'more-houses', starts('Houses: ')],
  ['Around the house', 'at-home', starts('At home: ')],
  ['Dinosaurs', 'dinosaurs', starts('Dinosaurs: ')],
  ['Dragons and unicorns', 'dragons', starts('Dragons and unicorns: ')],
  ['Food', 'food', starts('Food: ')],
  ['Sweets', 'sweets', starts('Sweets: ')],
  ['Fruit and veg', 'fruit-and-veg', starts('Fruit and veg: ')],
  ['Mermaids and fairies', 'fairy-tale', starts('Mermaids and fairies: ')],
  ['Monsters', 'monsters', starts('Monsters: ')],
  ['Robots', 'robots', starts('Robots: ')],
  ['Space', 'space-saturn', starts('Space: ')],
  ['Christmas', 'christmas', starts('Christmas: ')],
  ['Halloween', 'halloween', starts('Halloween: ')],
  ['Holidays', 'holidays', starts('Holidays: ')],
  ['Pirates', 'pirates', starts('Pirates: ')],
  ['Toys', 'toys', starts('Toys: ')],
  ['Clothes', 'clothes', starts('Clothes: ')],
  ['Jewelry', 'jewelry', starts('Jewelry: ')],
  ['Instruments', 'instruments', starts('Instruments: ')],
  ['Sports gear', 'sports-gear', starts('Sports gear: ')],
  ['Tools', 'tools', starts('Tools: ')],
  ['Illusions and mazes', 'maze-heart-maze-from-the-mouse-to-the-heart', starts('Puzzles: ')],
  ['Fish', 'fish', has('Cute cartoon fish', 'Fish with patterns', 'Kinds of fish', 'Unusual fish', 'Underwater scenes', 'Fish bowls and ponds')],
  ['Mandalas', 'mandalas', g => / mandalas$/.test(g)],
  ['Leaves', 'leaf-split-leaf-monstera-leaf', starts('Leaves: ')],
  ['Goofy sea friends', 'goofy-sea', starts('Goofy ')],
  ['Plush animals', 'plush-lion', starts('Plush: ')],
  ['Plush toys', 'toy-sit-red-panda', starts('Plush toys: ')],
  ['Plush fruit and veg', 'plushveg-sit-pineapple', starts('Plush produce: ')],
  ['Stained glass', 'glass-owl-arched-sunburst', starts('Stained glass: ')],
  ['Wildflowers', 'wf-red-kangaroo-paw', starts('Wildflowers: ')],
  ['Portraits', 'portraits', has('Women', 'Men', 'Older people', 'Children', 'Hats and head coverings')],
  ['Buildings', 'buildings', has('Houses', 'Shacks, cabins and barns', 'High rises', 'Places of worship', 'Town and landmarks')],
  ['Sun and moon', 'sun-moon', has('Suns with faces', 'Sun rays and patterns', 'Moons', 'Sun and moon together', 'Sunsets and sunrises', 'Moonlit nights')],
  ['Weather', 'weather', has('Clouds and weather', 'Clouds', 'Rain', 'Lightning', 'Cloud characters', 'Skies and storms')],
  ["Horses", 'horses-1-arabian', has("Horses")],
  ["Birds in flight", 'birds-in-flight-1-bald-eagle', has("Birds in flight")],
  ["Butterflies and moths", 'butterflies-and-moths-1-monarch', has("Butterflies and moths")],
  ["Bugs and spiders", 'bugs-and-spiders-3-stag-beetle', starts("Bugs and spiders: ")],
  ["Coral reef fish", 'coral-reef-fish-15-threadfin-butterflyfish', has("Coral reef fish")],
  ["Reptiles and frogs", 'reptiles-and-frogs-13-green-sea-turtle', has("Reptiles and frogs")],
  ["Farm animals", 'farm-animals-36-leghorn-rooster', has("Farm animals")],
  ["Baby animals", 'baby-animals-21-fox-kit', has("Baby animals")],
  ["Animal tracks", 'animal-tracks-2-gray-wolf', has("Animal tracks")],
  ["Animal skeletons", 'animal-skeletons-27-turtle-skeleton', has("Animal skeletons")],
  ["Hands", 'hands-25-heart-hands', has("Hands")],
  ["Feet and shoes", 'feet-and-shoes-11-basketball-shoe', has("Feet and shoes")],
  ["Human eyes", 'human-eyes-33-doll-lashes', has("Human eyes")],
  ["Noses, mouths and ears", 'noses-mouths-and-ears-31-vampire-fangs', has("Noses, mouths and ears")],
  ["Hairstyles", 'hairstyles-29-bantu-knots', has("Hairstyles")],
  ["Facial expressions", 'facial-expressions-27-terrified', has("Facial expressions")],
  ["Body poses", 'body-poses-13-star-jump', has("Body poses")],
  ["Dancers", 'dancers-35-flamenco-dancer', has("Dancers")],
  ["Athletes", 'athletes-in-action-45-archer', has("Athletes")],
  ["Mushrooms", 'mushrooms-1-fly-agaric', has("Mushrooms")],
  ["Cacti and succulents", 'cacti-and-succulents-47-spiral-aloe', has("Cacti and succulents")],
  ["Houseplants", 'houseplants-45-tropical-pitcher-plant', has("Houseplants")],
  ["Herbs and vegetables", 'herbs-and-vegetables-19-beet', has("Herbs and vegetables")],
  ["Mountains", 'mountains-29-flag-on-the-summit', starts("Mountains: ")],
  ["Deserts", 'deserts-3-camel-caravan', has("Deserts")],
  ["Waterfalls", 'waterfalls-3-twin-falls', has("Waterfalls")],
  ["Castles", 'castles-31-castle-on-a-rocky-crag', has("Castles")],
  ["Barns", 'barns-17-log-barn', has("Barns")],
  ["Lighthouses", 'lighthouses-3-diamond-pattern-lighthouse', has("Lighthouses")],
  ["Bridges", 'bridges-3-tower-drawbridge', has("Bridges")],
  ["City skylines", 'city-skylines-11-dallas', has("City skylines")],
  ["Doors and windows", 'doors-and-windows-21-door-with-lion-knocker', has("Doors and windows")],
  ["Famous landmarks", 'famous-landmarks-3-statue-of-liberty', has("Famous landmarks")],
  ['Animal eyes', 'eye-28-tiger', starts('Animal eyes: ')],
  ['2D shapes', 'shape2d-732-epitrochoid-13-6-7', starts('2D shapes: ')],
  ['3D', '3d-shapes', starts('3D: ')],
  ['Techniques', 'technique-drawings', has('Drawing techniques', 'Painting techniques', 'Printmaking techniques', 'Ceramics and glass', 'Embroidery and stitching', 'Fiber and textile arts', 'Sculpture and carving', 'Metalwork and jewelry', 'Wood, leather and surfaces', 'Paper and photography')],
  ['Hatching', 'line-hatch-pear-left-upright', starts('Hatching: ')],
  ['Cross-hatching', 'hatch-teapot-left-upright', starts('Cross-hatching: ')],
  ['Tick hatching', 'tick-hatch-cactus-left-upright', starts('Tick hatching: ')],
  ['Woven hatching', 'woven-hatch-ball-of-yarn-left-upright', starts('Woven hatching: ')],
  ['Stippling', 'stipple-mushroom-right-bold', starts('Stippling: ')],
  ['Dashing', 'dash-mountain-right-level', starts('Dashing: ')],
  ['Scribble shading', 'scribble-round-tree-right-level', starts('Scribble shading: ')],
  ['Scumbling', 'scumble-cloud-right-larger', starts('Scumbling: ')],
  ['Feathering', 'feather-acorn-right-curved', starts('Feathering: ')],
  ['Side shading', 'side-boot-right-level', starts('Side shading: ')],
  ['Gradation', 'gradation-vase-right-slanted', starts('Gradation: ')],
  ['Layering', 'layered-apple-right-firm-touch', starts('Layering: ')],
  ['Burnishing', 'burnish-bell-pepper-right-glossy', starts('Burnishing: ')],
  ['Smudging', 'smudge-moon-right-deep', starts('Smudging: ')],
  ['Stump blending', 'stump-egg-right-pale', starts('Stump blending: ')],
  ['Powder shading', 'powder-pumpkin-right-light-dusting', starts('Powder shading: ')],
  ['Lifting out', 'lift-drinking-glass-right-broad-lifts', starts('Lifting out: ')],
  ['Reductive drawing', 'reductive-lamp-right-deep-ground', starts('Reductive drawing: ')],
  ['Mass drawing', 'mass-hat-left-upright-blocks', starts('Mass drawing: ')],
  ['Line weight', 'weight-cherries-right-bold-weight', starts('Line weight: ')],
  ['Cross-contour', 'contour-shell-right-bands-around', starts('Cross-contour: ')],
  ['Modified contour', 'modified-potted-plant-1-few-glances', starts('Modified contour: ')],
  ['Tilted contour', 'contour-tilted-banana-left-bands-leaning-right', starts('Tilted contour: ')],
  ['Blind contour', 'blind-goblet-1-quick-eye', starts('Blind contour: ')],
  ['Gesture', 'gesture-jumping-for-joy-facing-one-way-30', starts('Gesture: ')],
  ['Silverpoint', 'silverpoint-teapot-left-cool-ground', starts('Silverpoint: ')],
  ['Goldpoint', 'goldpoint-pear-left-buff-ground', starts('Goldpoint: ')],
  ['Calligraphic line', 'calligraphic-vase-left-broad-chisel', starts('Calligraphic line: ')],
  ['Implied line', 'implied-mushroom-left-small-breaks', starts('Implied line: ')],
  ['Indented line', 'indented-shell-left-ringed-grooves', starts('Indented line: ')],
  ['Trois crayons', 'trois-apple-left-buff-paper', starts('Trois crayons: ')],
  ['Underdrawing', 'underdrawing-teapot-left-cross-hatched-finish', starts('Underdrawing: ')],
  ['Envelope method', 'envelope-boot-left-close-envelope', starts('Envelope method: ')],
  ['Grid method', 'grid-cactus-left-large-squares', starts('Grid method: ')],
  ['Sighting', 'sighting-lamp-left-unit-from-the-height', starts('Sighting: ')],
  ['Contour hatching', 'contour-303-owl', starts('Contour hatching: ')],
  ['Circulism', 'circulism-107-pug', starts('Circulism: ')],
  ['Chiaroscuro', 'chiaroscuro-pear-left-background-fading-to-light', starts('Chiaroscuro: ')],
  ['Heightening with white', 'heightening-vase-left-cool-grey-paper', starts('Heightening with white: ')],
  ['Lost and found edges', 'lost-apple-left-a-few-lost-edges', starts('Lost and found edges: ')],
  ['Tonal ground drawing', 'tonal-teapot-left-mid-grey-ground', starts('Tonal ground drawing: ')],
  ['Value blocking', 'value-mushroom-left-five-values', starts('Value blocking: ')],
  ['Construction drawing', 'construction-teapot-left-balls-and-cylinders-first', starts('Construction drawing: ')],
  ['Foreshortening', 'foreshortening-cooking-pot-left-tipped-away', starts('Foreshortening: ')],
  ['Frottage', 'frottage-hat-left-over-leaf-veins', starts('Frottage: ')],
  ['Ink wash', 'ink-teapot-left-sepia-ink', starts('Ink wash: ')],
  ['Line and wash', 'line-cherries-left-loose-wash', starts('Line and wash: ')],
  ['Negative space', 'negative-cactus-left-crossed-background', starts('Negative space drawing: ')],
  ['Notan study', 'notan-round-tree-left-counterchange', starts('Notan study: ')],
  ['Pen flicking', 'pen-lemon-left-long-flicks', starts('Pen flicking: ')],
  ['Technical drawings', 'draft-spur-gear-1', has('Power transmission', 'Bearings and bushes', 'Flanges and pipework', 'Fasteners and springs', 'Engine and rotating parts', 'Brackets and plates', 'Levers, cams and linkages')],
  ['Perspective', 'persp-castle-28--30-null-2-35', has('One-point perspective', 'Two-point perspective', 'Three-point perspective')],
  ['Ancient art', 'hist-16-vase', has('Paleolithic cave art', 'Neolithic art', 'Mesopotamian', 'Ancient Egyptian', 'Indus Valley', 'Cycladic', 'Minoan', 'Mycenaean', 'Shang bronze', 'Olmec', 'Nok', 'Assyrian', 'Greek Geometric', 'Scythian animal style', 'Etruscan', 'Archaic Greek', 'Achaemenid Persian', 'Classical Greek', 'La Tène Celtic', 'Hellenistic')],
  ['Medieval and world art', 'hist-29-crowned-head', has('Roman', 'Han dynasty', 'Nazca', 'Gandharan', 'Fayum portraiture', 'Early Christian', 'Classic Maya', 'Gupta', 'Byzantine', 'Migration Period', 'Coptic', 'Asuka Buddhist', 'Tang dynasty', 'Insular', 'Early Islamic', 'Carolingian', 'Viking', 'Khmer', 'Ottonian', 'Song landscape', 'Chola bronze', 'Romanesque', 'Ife', 'Gothic')],
  ['Renaissance to Rococo', 'hist-61-mountain', has('Persian miniature', 'Proto-Renaissance', 'International Gothic', 'Early Renaissance', 'Benin court art', 'Early Netherlandish', 'Aztec (Mexica)', 'Inca', 'High Renaissance', 'Northern Renaissance', 'Venetian School', 'Mannerism', 'Mughal miniature', 'Rajput painting', 'Baroque', 'Dutch Golden Age', 'Ukiyo-e', 'Rococo', 'Neoclassicism')],
  ['Nineteenth century art', 'hist-75-moon-and-stars', has('Romanticism', 'Hudson River School', 'Barbizon School', 'Realism', 'Pre-Raphaelites', 'Academic art', 'Arts and Crafts', 'Aestheticism', 'Impressionism', 'Symbolism', 'Neo-Impressionism', 'Post-Impressionism', 'Art Nouveau')],
  ['Modern art', 'hist-79-frontal-face', has('Fauvism', 'Expressionism', 'Cubism', 'Futurism', 'Abstract art', 'Suprematism', 'Constructivism', 'Dada', 'De Stijl', 'Bauhaus', 'Art Deco', 'Mexican Muralism', 'Surrealism', 'Social Realism', 'Abstract Expressionism', 'Pop Art', 'Op Art', 'Minimalism', 'Conceptual art', 'Land art', 'Photorealism', 'Street art', 'Neo-Expressionism', 'Digital and generative art')],
  ['Stick comics', 'stick-house', starts('Stick comics: ')],
  ['Art styles', 'art-styles', starts('Art: ')],
  ['Twenty strokes', 'tw-samurai-fox', starts('Twenty strokes: ')],
  ['Garden', 'watering-can', has('Garden friends', 'Garden things')],
  ['Two lines', 'two-line-drawings', starts('Two lines: ')],
  ['Three lines', 'three-line-drawings', starts('3-line ')],
  ['Five lines', 'five-line-drawings', starts('Five lines: ')],
  ['Ten strokes', 'ten-lighthouse-with-a-heart', starts('Ten strokes: ')],
  ['Five strokes', 'st5-fox-standing', starts('Five strokes: ')],
  ['Fifteen strokes', 'fs-clever-fox-at-sunrise-with-wildflowers', starts('Fifteen strokes: ')],
  ['Everyday signs', 'sym-0026', has('Keyboard symbols', 'Punctuation and marks', 'Money and letterlike', 'Signs and fun symbols', 'Music, weather and zodiac', 'Keys and technical')],
  ['Arrows and shapes', 'sym-2605', has('Arrows', 'Shapes', 'Stars, flowers and sparkles', 'Lines and boxes', 'More symbols')],
  ['Maths and numbers', 'sym-221a', has('Maths', 'Maths letters', 'Numbers and fractions')],
  ['Games and faces', 'sym-265e', has('Cards, chess and dice', 'Game pieces and cards', 'Faces and pictures')],
  ['Alphabets', 'sym-3042', has('Latin letters', 'Accents and marks', 'Greek letters', 'Greek', 'Cyrillic', 'Armenian', 'Georgian', 'Hebrew', 'Arabic', 'Braille', 'Japanese, Korean and Bopomofo', 'Other alphabets')],
  /* Game Dev Studio */
  ['Coloring book: animals', 'gdc-a-fox-in-the-falling-snow', has('Coloring book: Winter animals', 'Coloring book: Autumn animals', 'Coloring book: On the farm', 'Coloring book: In the forest', 'Coloring book: Savanna and jungle', 'Coloring book: Under the sea', 'Coloring book: Dinosaurs')],
  ['Coloring book: fairy tales', 'gdc-a-unicorn-in-an-enchanted-wood', has('Coloring book: Magic and fairy tales', 'Coloring book: Candy land', 'Coloring book: Halloween', 'Coloring book: Space')],
  ['Coloring book: food', 'gdc-a-smiling-cupcake', has('Coloring book: Smiling food', 'Coloring book: Sweet treats')],
  ['Coloring book: places', 'gdc-the-carousel', has('Coloring book: People', 'Coloring book: Places', 'Coloring book: Spring and garden', 'Coloring book: Beach and summer', 'Coloring book: Winter and Christmas', 'Coloring book: Under the stars', 'Coloring book: On the move', 'Coloring book: Toys')],
  ['Coloring book: letters', 'gdc-a-for-apple', has('Coloring book: Letters and numbers')],
  ['Seamrippers', 'gds-seam-biscuit', starts('Seamrippers: ')],
  ['Plush Hill', 'gds-hill-you', starts('Plush Hill: ')],
  ['Hollow Woods', 'gds-hollow-o-x-toad', starts('Hollow Woods: ')],
  ['Hollow Woods II', 'gds-hollow2-o-g-whale', starts('Hollow Woods II: ')],
  ['Post, the game', 'gds-post-posy-rudd', starts('Post, the game: ')],
  ['Farm, the game', 'gds-farm-a-pet-fox', starts('Farm, the game: ')],
  ['LockDown', 'gds-lockdown-p-anneliese', starts('LockDown: ')],
  ['Duskbell', 'gds-duskbell-c-bram', starts('Duskbell: ')],
  ['Kitefur', 'gds-kitefur-h-sorrel', starts('Kitefur: ')],
  ['Cardboard Hero', 'gds-cardboard-h-plain', starts('Cardboard Hero: ')],
  ['Tumblewick', 'gds-tumble-pim', starts('Tumblewick: ')],
  ['Tumblefell', 'gds-fell-shingle', starts('Tumblefell: ')],
  ['More creatures', 'gdm-glazewick-fox', starts('More creatures: ')],
  ['More plants and rocks', 'gdm-cat-quest-tree-3', starts('More plants and rocks: ')],
  ['More buildings', 'gdm-glazewick-lighthouse', starts('More buildings: ')],
  ['More vehicles', 'gdm-kart-kingdom-balloons', starts('More vehicles: ')],
  ['More things to find', 'gdm-merry-manor-gift-12', starts('More things to find: ')],
  ['Game things A to C', 'gdm-calculator-museum-globe', has('Game things: Acceptable Losses', 'Game things: Adventures', 'Game things: Alien Abduction Simulator', 'Game things: Amber Orchard', 'Game things: Amberdeep', 'Game things: Apex Rally', 'Game things: Apex Rally X', 'Game things: Aurora Hauler', 'Game things: Bedlam \'99', 'Game things: Bronze Hill Clans', 'Game things: Cafe Corner', 'Game things: Calculator Museum', 'Game things: Cat Quest', 'Game things: Cathedral of Light', 'Game things: Charlie West', 'Game things: Chess Coach', 'Game things: Chonk & Slim vs. the Baddies', 'Game things: Cinderglaze', 'Game things: Crumpet Squadron')],
  ['Game things D to H', 'gdm-glazewick-umbrella', has('Game things: Dab and the Colourless Book', 'Game things: Dead Mile', 'Game things: The Deep Archive', 'Game things: Deep Current', 'Game things: Deep Signal', 'Game things: Desert Drift', 'Game things: DoingTime', 'Game things: Domes of Coral', 'Game things: Drop Day', 'Game things: Elk River Bandit', 'Game things: Elk River Harvest', 'Game things: Ember Sky', 'Game things: Fernlight', 'Game things: First Loaf', 'Game things: First Warm Rain', 'Game things: Foundry Nine', 'Game things: Four Islands Flying Club', 'Game things: Frankenstein\'s Monster', 'Game things: FreePlay', 'Game things: Frizz and the Nine Sunshards', 'Game things: Frostbite Frenzy', 'Game things: Glasshouse Bloom', 'Game things: Glazewick', 'Game things: Glimmer Tide', 'Game things: Goose Gate', 'Game things: Gorge Nurse', 'Game things: Grapple Cat', 'Game things: Green Hill', 'Game things: The Grumble of Jollywobble Hollow', 'Game things: Harbor Battery', 'Game things: Haunted House X', 'Game things: Heron Knights', 'Game things: Hollow Paws', 'Game things: Hollowbrook Library', 'Game things: HomeFix 3D', 'Game things: Homerow Post')],
  ['Game things I to L', 'gdm-loose-threads-chair', has('Game things: Icebreaker Drift', 'Game things: Infall', 'Game things: Iron Perimeter', 'Game things: Ironbeam Rescue', 'Game things: Jingle Jungle Jam', 'Game things: Kart Kingdom', 'Game things: KEPT', 'Game things: Lantern Row', 'Game things: Lantern Run', 'Game things: Lantern Woods', 'Game things: Lanternwake', 'Game things: Larkpost', 'Game things: Last Ferry Signal', 'Game things: Last Frost North', 'Game things: The Last Warm Thing', 'Game things: Layer Shift', 'Game things: Left Standing', 'Game things: Liberty ’95: October', 'Game things: Lightning Rod', 'Game things: The Listening Dark', 'Game things: Living Rough', 'Game things: Lock and Barrel', 'Game things: Loose Threads')],
  ['Game things M to P', 'gdm-plush-bedlam-popcorn', has('Game things: Melody Steps', 'Game things: Merry Manor', 'Game things: Millrace', 'Game things: Monsoon Orchid', 'Game things: Mothglass', 'Game things: Neon Borough: After Dark', 'Game things: Night and Day', 'Game things: Night Keeper', 'Game things: OffCourseRally', 'Game things: Offcut Workshop', 'Game things: Olly Olly Oxen Free', 'Game things: Omni Race', 'Game things: One Headlight Pass', 'Game things: OneShotE', 'Game things: Opening Monday', 'Game things: Paint Runner', 'Game things: Patch and the Broken Moon', 'Game things: PawPrint', 'Game things: PetVerse', 'Game things: Pew!-Pew!', 'Game things: Platformer: 62 styles', 'Game things: PlaySomething!', 'Game things: Plush Bedlam \'99', 'Game things: Plush Hill: One Too Many', 'Game things: Plush Hill: Two Weeks', 'Game things: Plush Valley', 'Game things: Plush Voltage', 'Game things: Pocket Paws Island', 'Game things: PrintFarm', 'Game things: PrintLab')],
  ['Game things Q to S', 'gdm-ridgeline-roads-bench', has('Game things: The Quiet Crown', 'Game things: Racing World - The Big One', 'Game things: Rain Walk', 'Game things: Rally!!', 'Game things: Resident Not Nice', 'Game things: Ridge Runner Nine', 'Game things: Ridgeline Roads', 'Game things: Seamwreckers', 'Game things: Seedship Meridian', 'Game things: Seven Lanterns', 'Game things: Shadowskim', 'Game things: Shardfolk', 'Game things: SimPack', 'Game things: Six Lantern Towns', 'Game things: Soufflé Tower', 'Game things: Splitline Rally', 'Game things: Steeped · 500 Doors', 'Game things: Street Illegal Rally', 'Game things: Stuffing Showdown', 'Game things: Sunday Driver', 'Game things: Sunless Atlas')],
  ['Game things T to Z', 'gdm-wick-pickaxel', has('Game things: Tansy Hollow', 'Game things: Threadbare', 'Game things: Tidewright', 'Game things: Time Served', 'Game things: Tis the Season', 'Game things: TurfWarRally', 'Game things: Unidentified: Test Flight', 'Game things: The Unrung Bell', 'Game things: Updraft', 'Game things: Verdigris', 'Game things: Vesperine', 'Game things: Volcano Resort', 'Game things: Volcano Ring 1974', 'Game things: A Walk in the Woods', 'Game things: Walls That Move', 'Game things: Wanderkith', 'Game things: Wick and the Long Dusk', 'Game things: Wild', 'Game things: Wild & Wonderful!', 'Game things: Wildroot', 'Game things: Windhusk', 'Game things: Windmill Isles', 'Game things: Woodshop 500', 'Game things: Workbench War', 'Game things: Zoo Garden', 'Game things: Zuzu and the Wind-Up Isles')],
  ['Heroes: pixels and screens', 'gds-hero-voxel-rangerrafi', has('Heroes: Pixel art', 'Heroes: Retro handheld', 'Heroes: Voxel blocks', 'Heroes: Low poly', 'Heroes: Glitch', 'Heroes: Terminal text', 'Heroes: Hologram', 'Heroes: Heat camera')],
  ['Heroes: comics and street art', 'gds-hero-kawaii-strawberrychick', has('Heroes: Pop art', 'Heroes: Manga', 'Heroes: Noir', 'Heroes: Old cartoon', 'Heroes: Kawaii sticker', 'Heroes: Graffiti', 'Heroes: Street stencil', 'Heroes: Tattoo flash')],
  ['Heroes: drawing and painting', 'gds-hero-inkwash-inktiger', has('Heroes: Pencil sketch', 'Heroes: Crayon', 'Heroes: Chalkboard', 'Heroes: Watercolour', 'Heroes: Oil paint', 'Heroes: Pointillist', 'Heroes: Ink wash', 'Heroes: Scratch art')],
  ['Heroes: prints and paper', 'gds-hero-origami-origamifrog', has('Heroes: Woodcut', 'Heroes: Ukiyo-e print', 'Heroes: Banknote engraving', 'Heroes: Riso print', 'Heroes: Newsprint', 'Heroes: Paper cut-out', 'Heroes: Origami', 'Heroes: Quilling', 'Heroes: Cardboard')],
  ['Heroes: cloth and thread', 'gds-hero-denim-pocketkangaroo', has('Heroes: Cross-stitch', 'Heroes: Knitted', 'Heroes: Felt patchwork', 'Heroes: String art', 'Heroes: Sequin', 'Heroes: Fuzzy fur', 'Heroes: Denim', 'Heroes: Tartan', 'Heroes: Tie-dye')],
  ['Heroes: toys and sweets', 'gds-hero-ginger-cookiestar', has('Heroes: Clay', 'Heroes: Foil balloon', 'Heroes: Jelly', 'Heroes: Gingerbread', 'Heroes: Fuse beads', 'Heroes: Toy bricks', 'Heroes: Soap bubble')],
  ['Heroes: carved and built', 'gds-hero-wood-totembear', has('Heroes: Marble statue', 'Heroes: Carved wood', 'Heroes: Ice sculpture', 'Heroes: Sandcastle', 'Heroes: Porcelain', 'Heroes: Wicker', 'Heroes: Topiary')],
  ['Heroes: metal and machines', 'gds-hero-enamel-retrorobotron', has('Heroes: Liquid chrome', 'Heroes: Steampunk brass', 'Heroes: Scrap metal', 'Heroes: Bent wire', 'Heroes: Enamel pin', 'Heroes: Circuit board', 'Heroes: Blueprint')],
  ['Heroes: old world and modern art', 'gds-hero-folk-paintedowl', has('Heroes: Stained glass', 'Heroes: Mosaic', 'Heroes: Greek vase', 'Heroes: Illuminated page', 'Heroes: Cave painting', 'Heroes: Folk art', 'Heroes: Art deco', 'Heroes: Bauhaus', 'Heroes: Cubist', 'Heroes: Psychedelic')],
  ['Heroes: light and elements', 'gds-hero-flame-firebirdfia', has('Heroes: Neon sign', 'Heroes: Synthwave', 'Heroes: Galaxy', 'Heroes: Molten lava', 'Heroes: Living flame', 'Heroes: Shadow play', 'Heroes: Contour map')],
  ['Enemies: pixels and screens', 'gdn-en-voxel-stackedroyalslime', has('Enemies: Pixel art', 'Enemies: Retro handheld', 'Enemies: Voxel blocks', 'Enemies: Low poly', 'Enemies: Glitch', 'Enemies: Terminal text', 'Enemies: Hologram', 'Enemies: Heat camera')],
  ['Enemies: comics and street art', 'gdn-en-manga-speedlinegoblinarcher', has('Enemies: Pop art', 'Enemies: Manga', 'Enemies: Noir', 'Enemies: Old cartoon', 'Enemies: Kawaii sticker', 'Enemies: Graffiti', 'Enemies: Street stencil', 'Enemies: Tattoo flash')],
  ['Enemies: drawing and painting', 'gdn-en-sketch-smudgedsnapflower', has('Enemies: Pencil sketch', 'Enemies: Crayon', 'Enemies: Chalkboard', 'Enemies: Watercolour', 'Enemies: Oil paint', 'Enemies: Pointillist', 'Enemies: Ink wash', 'Enemies: Scratch art')],
  ['Enemies: prints and paper', 'gdn-en-woodcut-rusticcrowcrook', has('Enemies: Woodcut', 'Enemies: Ukiyo-e print', 'Enemies: Banknote engraving', 'Enemies: Riso print', 'Enemies: Newsprint', 'Enemies: Paper cut-out', 'Enemies: Origami', 'Enemies: Quilling', 'Enemies: Cardboard')],
  ['Enemies: cloth and thread', 'gdn-en-tartan-clanslime', has('Enemies: Cross-stitch', 'Enemies: Knitted', 'Enemies: Felt patchwork', 'Enemies: String art', 'Enemies: Sequin', 'Enemies: Fuzzy fur', 'Enemies: Denim', 'Enemies: Tartan', 'Enemies: Tie-dye')],
  ['Enemies: toys and sweets', 'gdn-en-clay-thumbedroyalslime', has('Enemies: Clay', 'Enemies: Foil balloon', 'Enemies: Jelly', 'Enemies: Gingerbread', 'Enemies: Fuse beads', 'Enemies: Toy bricks', 'Enemies: Soap bubble')],
  ['Enemies: carved and built', 'gdn-en-topiary-clippedcrystalgolem', has('Enemies: Marble statue', 'Enemies: Carved wood', 'Enemies: Ice sculpture', 'Enemies: Sandcastle', 'Enemies: Porcelain', 'Enemies: Wicker', 'Enemies: Topiary')],
  ['Enemies: metal and machines', 'gdn-en-circuit-siliconstridermech', has('Enemies: Liquid chrome', 'Enemies: Steampunk brass', 'Enemies: Scrap metal', 'Enemies: Bent wire', 'Enemies: Enamel pin', 'Enemies: Circuit board', 'Enemies: Blueprint')],
  ['Enemies: old world and modern art', 'gdn-en-bauhaus-workshopfiredrake', has('Enemies: Stained glass', 'Enemies: Mosaic', 'Enemies: Greek vase', 'Enemies: Illuminated page', 'Enemies: Cave painting', 'Enemies: Folk art', 'Enemies: Art deco', 'Enemies: Bauhaus', 'Enemies: Cubist', 'Enemies: Psychedelic')],
  ['Enemies: light and elements', 'gdn-en-flame-emberfloatingeye', has('Enemies: Neon sign', 'Enemies: Synthwave', 'Enemies: Galaxy', 'Enemies: Molten lava', 'Enemies: Living flame', 'Enemies: Shadow play', 'Enemies: Contour map')],
  ['Ground: pixels and screens', 'gdn-t-term-kerneltoyblocks', has('Ground: Pixel art', 'Ground: Retro handheld', 'Ground: Voxel blocks', 'Ground: Low poly', 'Ground: Glitch', 'Ground: Terminal text', 'Ground: Hologram', 'Ground: Heat camera')],
  ['Ground: comics and street art', 'gdn-t-stencil-brickwalltoadstoolgrove', has('Ground: Pop art', 'Ground: Manga', 'Ground: Noir', 'Ground: Old cartoon', 'Ground: Kawaii sticker', 'Ground: Graffiti', 'Ground: Street stencil', 'Ground: Tattoo flash')],
  ['Ground: drawing and painting', 'gdn-t-water-mistyflowerfield', has('Ground: Pencil sketch', 'Ground: Crayon', 'Ground: Chalkboard', 'Ground: Watercolour', 'Ground: Oil paint', 'Ground: Pointillist', 'Ground: Ink wash', 'Ground: Scratch art')],
  ['Ground: prints and paper', 'gdn-t-origami-tuckedblossomhill', has('Ground: Woodcut', 'Ground: Ukiyo-e print', 'Ground: Banknote engraving', 'Ground: Riso print', 'Ground: Newsprint', 'Ground: Paper cut-out', 'Ground: Origami', 'Ground: Quilling', 'Ground: Cardboard')],
  ['Ground: cloth and thread', 'gdn-t-denim-stonewashedcomfycushion', has('Ground: Cross-stitch', 'Ground: Knitted', 'Ground: Felt patchwork', 'Ground: String art', 'Ground: Sequin', 'Ground: Fuzzy fur', 'Ground: Denim', 'Ground: Tartan', 'Ground: Tie-dye')],
  ['Ground: toys and sweets', 'gdn-t-bricks-baseplatecakeslice', has('Ground: Clay', 'Ground: Foil balloon', 'Ground: Jelly', 'Ground: Gingerbread', 'Ground: Fuse beads', 'Ground: Toy bricks', 'Ground: Soap bubble')],
  ['Ground: carved and built', 'gdn-t-ice-frostycastlewall', has('Ground: Marble statue', 'Ground: Carved wood', 'Ground: Ice sculpture', 'Ground: Sandcastle', 'Ground: Porcelain', 'Ground: Wicker', 'Ground: Topiary')],
  ['Ground: metal and machines', 'gdn-t-blueprint-schematicclockworks', has('Ground: Liquid chrome', 'Ground: Steampunk brass', 'Ground: Scrap metal', 'Ground: Bent wire', 'Ground: Enamel pin', 'Ground: Circuit board', 'Ground: Blueprint')],
  ['Ground: old world and modern art', 'gdn-t-bauhaus-primarytemplefloor', has('Ground: Stained glass', 'Ground: Mosaic', 'Ground: Greek vase', 'Ground: Illuminated page', 'Ground: Cave painting', 'Ground: Folk art', 'Ground: Art deco', 'Ground: Bauhaus', 'Ground: Cubist', 'Ground: Psychedelic')],
  ['Ground: light and elements', 'gdn-t-galaxy-cosmiccrystalledge', has('Ground: Neon sign', 'Ground: Synthwave', 'Ground: Galaxy', 'Ground: Molten lava', 'Ground: Living flame', 'Ground: Shadow play', 'Ground: Contour map')],
  ['Game shapes', 'gds-m-stairs', has('Game pieces: Shapes')],
  ['Game platforms', 'gds-m-bridge', has('Game pieces: Platforms')],
  ['Game nature', 'gds-m-mushroom', has('Game pieces: Nature')],
  ['Game buildings', 'gds-m-windmill', has('Game pieces: Buildings')],
  ['Game racing', 'gds-m-trafficcone', has('Game pieces: Racing')],
  ['Game farm', 'gds-m-scarecrow', has('Game pieces: Farm')],
  ['Game arena', 'gds-m-chest', has('Game pieces: Arena')],
  ['Game pickups', 'gds-m-potion', has('Game pieces: Pickups')],
  ['Game characters', 'gds-m-robot', has('Game pieces: Characters')],
  ['Game vehicles', 'gds-m-tractor', has('Game pieces: Vehicles')],
  ['Game lights and effects', 'gds-m-lantern', has('Game pieces: Lights and effects')],
  ['Game city', 'gds-m-phonebox', has('Game pieces: City')],
  ['Game trees', 'gds-m-orangetree', has('Game pieces: Trees')],
  ['Game plants', 'gds-m-pricklypear', has('Game pieces: Plants')],
  ['Game crops', 'gds-m-cr-pineapple', has('Game pieces: Crops')],
  ['Game stones', 'gds-m-st-granite-cluster', has('Game pieces: Stones')],
  ['Game furniture', 'gds-m-fu-royal-desk', has('Game pieces: Furniture')],
  ['Game houses', 'gds-m-ho-candy-hut', has('Game pieces: Houses')],
  ['Game building parts', 'gds-m-bp-castle-walldoor', has('Game pieces: Building parts')],
  ['Game home', 'gds-m-hm-gramophone', has('Game pieces: Home')],
  ['Game food', 'gds-m-fd-pizzaslice', has('Game pieces: Food')],
  ['Game people', 'gds-m-pp-chef', has('Game pieces: People')],
  ['Game animals', 'gds-m-an-lion', has('Game pieces: Animals')],
  ['Game sea life', 'gds-m-rf-lobsterl', has('Game pieces: Sea life')],
  ['Game monsters', 'gds-m-mn-golembrick', has('Game pieces: Monsters')],
  ['Game cars and trucks', 'gds-m-tr-icecream', has('Game pieces: Cars and trucks')],
  ['Game trains', 'gds-m-tn-steam', has('Game pieces: Trains')],
  ['Game planes and spaceships', 'gds-m-pl-biplane', has('Game pieces: Planes and spaceships')],
  ['Game boats', 'gds-m-bt-pirateship', has('Game pieces: Boats')],
  ['Game rolling balls', 'gds-m-rb-beachball', has('Game pieces: Rolling balls')],
  ['Game letters', 'gds-m-lt-bl-r', has('Game pieces: Letters')],
  ['Game tools and weapons', 'gds-m-to-shieldround', has('Game pieces: Tools and weapons')],
  ['Game sports', 'gds-m-sp2-boxinggloves', has('Game pieces: Sports')],
  ['Game toys', 'gds-m-ty-rockinghorse', has('Game pieces: Toys')],
  ['Game music', 'gds-m-mu-guitar', has('Game pieces: Music')],
  ['Game town', 'gds-m-tw-hotdogcart', has('Game pieces: Town')],
  ['Game land pieces', 'gds-m-ld-candyland', has('Game pieces: Land pieces')],
  ['Game fighters', 'gds-m-fg-frostknight-3', has('Game pieces: Fighters')],
  ['Game karts', 'gds-m-kt-duck', has('Game pieces: Karts')],
  ['2D game heroes', 'gds-t-hero-fox', has('2D game: Heroes')],
  ['2D game enemies', 'gds-t-en-beetle', has('2D game: Enemies')],
  ['2D game ground', 'gds-t-t-cake', has('2D game: Ground')],
  ['2D game pick-ups', 'gds-t-it-cupcake', has('2D game: Pick-ups')],
  ['2D game level', 'gds-t-lv-door', has('2D game: Level')],
  ['2D game scenery', 'gds-t-sc-mushroomhouse', has('2D game: Scenery')],
  ['2D game shapes', 'gds-t-sh-burst', has('2D game: Shapes')],
  ['2D game power-ups', 'gds-t-pu-shield', has('2D game: Power-ups')],
  ['2D game machines', 'gds-t-mc-chest', has('2D game: Machines')],
  ['2D game sound', 'gds-t-so-gram', has('2D game: Sound')],
  ['2D game backdrops', 'gds-b-19', has('2D game: Backdrops')],
  ['Speech bubbles', 'gdb-shout', starts('Speech bubbles: ')],
  /* end of Game Dev Studio */
];
const cap = s => s[0].toUpperCase() + s.slice(1), slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const short = g => cap(g.replace(/^(?:Showpiece )(?=[a-z])|^(Twenty strokes|Cards|Graffiti|Fun drawings|Surreal ink|Countries|US states|Visual tools|Funnier|Funny|Camping|Plush produce|Plush toys|Construction drawing|Foreshortening|Frottage|Ink wash|Line and wash|Negative space drawing|Notan study|Pen flicking|Stick comics|Contour hatching|Circulism|Chiaroscuro|Heightening with white|Lost and found edges|Tonal ground drawing|Value blocking|Trois crayons|Underdrawing|Envelope method|Grid method|Sighting|Silverpoint|Goldpoint|Calligraphic line|Implied line|Indented line|Hatching|Cross-hatching|Tick hatching|Woven hatching|Stippling|Dashing|Scribble shading|Scumbling|Feathering|Side shading|Gradation|Layering|Burnishing|Smudging|Stump blending|Powder shading|Lifting out|Reductive drawing|Mass drawing|Line weight|Cross-contour|Modified contour|Tilted contour|Blind contour|Gesture|Dinosaurs|Dragons and unicorns|Food|Sweets|Fruit and veg|Mermaids and fairies|Monsters|Robots|Space|Christmas|Halloween|Holidays|Pirates|Toys|Clothes|Jewelry|Instruments|Sports gear|Tools|Puzzles|Dogs|Cats|More birds|Everyone|Hearts|Stars|Vehicles|Cityscapes|Naturescapes|Trees|Houses|At home|Leaves|Stained glass|Wildflowers|Plush|3D|Art|Two lines|Five lines|Ten strokes|Five strokes|Fifteen strokes|Coloring book|Speech bubbles|Seamrippers|Plush Hill|Hollow Woods|Hollow Woods II|Post, the game|Farm, the game|LockDown|Duskbell|Kitefur|Cardboard Hero|Tumblewick|Tumblefell|Heroes|Enemies|Ground|Game things|More creatures|More buildings|More plants and rocks|More vehicles|More things to find|Game pieces|2D game): |^3-line |^Goofy /, '').replace(/ mandalas$/, ''));

/* ---------- 1. wrap every file ---------- */
fs.mkdirSync(OUT, { recursive: true });
const files = fs.readdirSync(HERE).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).filter(f => !SYSTEM.includes(f)), grouped = Object.values(TOGETHER).flat();
const loose = files.filter(f => !grouped.includes(f)).sort((a, b) => (ORDER.indexOf(a) + 1 || 999) - (ORDER.indexOf(b) + 1 || 999) || (a < b ? -1 : 1));
const wrap = (name, src) => { const own = [...src.matchAll(/\bconst (FLOWERS|ANIMALS|SCENES|SYMBOLS) = \[/g)].pop(), list = own ? own[1] : 'FLOWERS'; return `/* made by build.js; change the original file instead */\nPACK(${JSON.stringify(name)}, () => {\n${own ? '' : 'const FLOWERS = [];\n'}${src}\n;return ${list}; });\n`; };
/* some files try out pictures until no two are alike. The search is done once here, and only its answer goes to the page */
const settle = (name, src) => {
  const a = src.indexOf('/* every picture and every name is different'), b = src.indexOf('\n});\nglobalThis.', a); if (a < 0 || b < 0) return src;
  const loop = src.slice(a, b), hook = 'OUT.push(f);'; if (loop.split(hook).length !== 2) return src;
  const c = vm.createContext({ console }); vm.runInContext(read('sketch.js') + '\nvar ANSWER = [];', c);
  vm.runInContext(`{ const FLOWERS = [];\n${src.slice(0, a)}${loop.replace(hook, "OUT.push(f); ANSWER.push([FAM.findIndex(q => q[0] === group), sd, PAL.indexOf(c), jj, name, f.id]);")}${src.slice(b)}\n}`, c);
  return `${src.slice(0, a)}/* the answer to the search for pictures that are all different: family, seed, colours, arrangement, name, id */\n${JSON.stringify(c.ANSWER)}.forEach(([g, sd, k, jj, name, id]) => { const [group, , fn, tip] = FAM[g], c = PAL[k]; OUT.push({ id, name, latin: '', group, tip, draw: S => { S.finish = () => make(fn, sd, c, jj).P.finish(); } });${src.slice(b)}`;
};
/* the symbol files are long tables, so they are cut up by group */
const cut = (name, src) => {
  const m = /for \(const \[cp, name, group[^\]]*\] of /.exec(src); if (!m) return null; const a = m.index + m[0].length, b = src.indexOf(') {\n', a), rows = JSON.parse(src.slice(a, b)), by = new Map();
  rows.forEach(r => (by.get(r[2]) || by.set(r[2], []).get(r[2])).push(r));
  return [...by].map(([g, R]) => [`${name}-${slug(g)}`, src.slice(0, a) + JSON.stringify(R) + src.slice(b).replace(/\nfor \(const f of SYMBOLS\).*/, '')]);
};
const packs = [...Object.entries(TOGETHER).map(([n, L]) => [n, [...(BORROWS[n] || []), ...L].filter(f => files.includes(f)).map(f => read(f + '.js')).join('\n')]), ...loose.flatMap(f => { const s = read(f + '.js'); return cut(f, s) || [[f, settle(f, [...(BORROWS[f] || []).map(b => read(b + '.js')), s].join('\n'))]]; })].map(([n, s]) => [slug(n), wrap(n === slug(n) ? n : slug(n), n.startsWith('symbols2') ? 'const SYMBOLS = [];\n' + s : s)]);
const keep = new Set(packs.map(([n]) => `pack-${n}.js`)); fs.readdirSync(OUT).filter(f => f.startsWith('pack-') && !keep.has(f)).forEach(f => fs.unlinkSync(path.join(OUT, f)));
packs.forEach(([n, s]) => put(`pack-${n}.js`, s));

/* ---------- 2. look at every drawing ---------- */
const box = vm.createContext({ console }), got = {}; box.PACK = (n, f) => { got[n] = f(); }; vm.runInContext(read('sketch.js') + '\nvar SK = Sketch;', box);
let old = {}; try { old = JSON.parse(read('built/cache.json')); } catch { }
const cache = {}, core = read('sketch.js'), LEVELS = { flower: [12, 18, 28], animal: [8, 12, 16], scene: [7, 11, 16], symbol: [3, 6, 12] }, level = (n, k) => { const i = LEVELS[k].findIndex(m => n <= m); return i < 0 ? 3 : i; };
const kindOf = (n, d) => n === 'animals' ? 'animal' : n === 'landscapes' ? 'scene' : n.startsWith('symbols') ? 'symbol' : 'flower';
const make = (f, k, v = 0) => { const s = new box.SK(k === 'animal' ? f.id + v : f.id); (k === 'animal' ? f.views[v] : f).draw(s); return { W: 400, H: 500, clips: [], ...(k === 'animal' || k === 'scene' ? s.finish(500, 400) : s.finish()) }; };
/* the main colour of a drawing, as one of 36 steps round the colour wheel; "x" when it is black and white */
const hueOf = c => { if (!/^#[0-9a-f]{6}/i.test(c)) return null; const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), l = Math.cbrt(.4122 * r + .5363 * g + .0815 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b), A = 1.978 * l - 2.4286 * m + .4506 * s, B = .026 * l + .7828 * m - .8087 * s; return [(Math.atan2(B, A) * 180 / Math.PI + 360) % 360, Math.hypot(A, B)]; };
const colour = d => {
  const W = new Array(36).fill(0); for (const f of d.fills) { const c = f.c[0] === '@' ? d.grads[+f.c.slice(1)].c.slice(-1)[0] : f.c, h = hueOf(c); if (!h || h[1] < .03) continue; const P = (f.d.match(/-?[\d.]+/g) || []).map(Number); let a = 0; for (let i = 0; i + 3 < P.length; i += 2) a += P[i] * P[i + 3] - P[i + 2] * P[i + 1]; W[Math.floor(h[0] / 10) % 36] += Math.min(60000, Math.abs(a / 2)) ** .8 * h[1]; }
  const S = W.map((w, i) => w + .6 * (W[(i + 1) % 36] + W[(i + 35) % 36])), m = Math.max(...S); return m ? S.indexOf(m).toString(36) : 'x';
};
const groups = [], ids = new Set(), at = {}, t0 = Date.now(); let fresh = 0;
for (const [n, src] of packs) {
  vm.runInContext(src, box); const kind = kindOf(n), key = crypto.createHash('sha1').update(core + src).digest('hex').slice(0, 16), was = old[key]; if (!was) fresh++;
  cache[key] = got[n].map((f, i) => {
    const w = was ? was[i] : kind === 'animal' ? (() => { const D = f.views.map((_, v) => make(f, kind, v)); return [D.map(d => d.steps.length).join(), [...new Set(D.map(d => level(d.steps.length, kind)))].join(''), colour(D[0])]; })() : (() => { const d = make(f, kind), s = d.steps.length; return [String(s), String(level(f.size || (/^(tech|contour)-/.test(f.id) ? Math.ceil(d.steps.reduce((a, x) => a + x.lines.length, 0) / 4) : s), kind)), colour(d)]; })();
    let id = f.id; if (ids.has(id)) id += '-drawing'; if (ids.has(id)) throw Error(`two drawings are called ${id}`); ids.add(id); at[id] = [f, kind, n]; at[n] = at[n] || [f, kind, n, id];
    let g = groups.find(q => q.g === f.group && q.kind === kind); if (!g) groups.push(g = { g: f.group, kind, rows: [] }); g.rows.push([f.name, kind === 'animal' ? '' : f.latin || '', ...w, id, n]); return w;
  });
  if (!was) put('cache.json', JSON.stringify({ ...old, ...cache })); /* saved as it goes, so a stopped run can carry on */
}
put('cache.json', JSON.stringify(cache));

/* ---------- 3. tiles and catalogue ---------- */
/* letters that look alike share one drawing. The list of them stands in symbols2.js. A drawing says which others it stands for, so that a search for one of those finds it */
const ALSO = JSON.parse((/LOOKALIKE = (\{[^}]*\})/.exec(files.includes('symbols2') ? read('symbols2.js') : '') || [, '{}'])[1]);
for (const q of groups) if (q.kind === 'symbol') for (const r of q.rows) { const more = [...(ALSO[parseInt(r[5].slice(4), 16)] || '')].filter(c => c.trim() && !at['sym-' + c.codePointAt(0).toString(16).padStart(4, '0')]).join(''); if (more) r[1] += `  also ${more}`; }
const tiles = TILES.map(([name, cover, test]) => ({ name, cover, groups: groups.filter(q => test(q.g, q.kind)) })).filter(t => t.groups.length), placed = new Set(tiles.flatMap(t => t.groups));
for (const q of groups) if (!placed.has(q)) { const file = q.rows[0][6], name = cap(file.replace(/[-_]/g, ' ').replace(/ drawings$/, '')); let t = tiles.find(t => t.name === name); if (!t) tiles.push(t = { name, cover: file, groups: [] }); t.groups.push(q); }
const COVER = JSON.parse(fs.existsSync(path.join(HERE, 'covers.json')) ? read('covers.json') : '{}');
/* the covers are drawn by the same hand as everything else (hand.js), with the strokes of a coloured pencil showing in the colours */
const HAND = require('./hand.js');
const small = (d0, name, pack) => { const d = HAND.draw(d0, name, pack), r = s => s.replace(/-?\d+\.\d+/g, v => String(Math.round(+v))).replace(/L(-?\d+ -?\d+)(?=L\1(?:[LZ]|$))/g, ''), G = i => `g${i}`, col = c => c[0] === '@' ? `url(#${G(c.slice(1))})` : c, mid = `${d.W / 2} ${d.H / 2}`; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.W} ${d.H}"><defs><filter id="t" x="-.05" y="-.05" width="1.1" height="1.1"><feTurbulence type="fractalNoise" baseFrequency=".012 .19" numOctaves="1" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.1 0 0 0 1.93"/><feComposite in="SourceGraphic" operator="in"/></filter>${d.grads.map((g, i) => `<radialGradient id="${G(i)}" gradientUnits="userSpaceOnUse" cx="${g.x}" cy="${g.y}" r="${g.r}">${g.c.map((c, k) => `<stop offset="${k / (g.c.length - 1)}" stop-color="${c}"/>`).join('')}</radialGradient>`).join('')}${d.clips.map((c, i) => `<clipPath id="c${i}"><path d="${r(c)}"/></clipPath>`).join('')}</defs><g transform="rotate(-34 ${mid})"><g filter="url(#t)"><g transform="rotate(34 ${mid})">${d.fills.map(f => `<path d="${r(f.d)}" fill="${col(f.c)}"${f.e ? ' fill-rule="evenodd"' : ''}${f.k >= 0 ? ` clip-path="url(#c${f.k})"` : ''}/>`).join('')}</g></g></g><g fill="none" stroke="#33363a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${d.steps.filter(s => !s.guide).flatMap(s => s.lines).map(l => l.w === 1 ? `<path d="${r(l.d)}"/>` : `<path d="${l.w < .4 ? l.d : r(l.d)}" stroke-width="${(3.6 * l.w).toFixed(1)}"/>`).join('')}</g></svg>`; };
fs.readdirSync(OUT).filter(f => f.startsWith('cover-')).forEach(f => fs.unlinkSync(path.join(OUT, f)));
const shelf = tiles.map(t => { const want = COVER[t.name] || t.cover, m = /^(.+)-([1-5])$/.exec(want), hit = at[want] || (m && at[m[1]]) || at[t.groups[0].rows[0][5]], v = m && !at[want] ? m[2] - 1 : 0, d = make(hit[0], hit[1], v), f = `cover-${slug(t.name)}.svg`; put(f, small(d, want, hit[2] || at[want]?.[2] || '')); const n = t.groups.reduce((a, q) => a + q.rows.length, 0); return { name: t.name, n: hit[1] === 'animal' ? n * 5 : n, cover: f, wide: d.W > d.H ? 1 : 0, full: d.fills.some(f => { const P = (f.d.match(/-?[\d.]+/g) || []).map(Number), X = P.filter((_, i) => i % 2 === 0), Y = P.filter((_, i) => i % 2); return Math.max(...X) - Math.min(...X) > d.W * .86 && Math.max(...Y) - Math.min(...Y) > d.H * .86; }) ? 1 : 0, hue: colour(d) }; });
const total = shelf.reduce((a, t) => a + t.n, 0);
/* the drawing a new visitor sees first */
const OPENER = COVER.first || 'wf-red-kangaroo-paw', om = /^(.+)-([1-5])$/.exec(OPENER), oid = at[OPENER] ? OPENER : om[1], orow = groups.flatMap(q => q.rows.filter(r => r[5] === oid).map(r => [...r, q.kind]))[0];
/* pictures in the folder my-pictures become drawings on the visitor's own device */
const PICS = fs.existsSync(path.join(HERE, 'my-pictures')) ? fs.readdirSync(path.join(HERE, 'my-pictures')).filter(f => /\.(jpe?g|jfif|png|webp|gif|bmp|svg|avif|ico|tiff?|tga|psd|p[pgb]m|qoi|pcx|hei[cf])$/i.test(f)).sort() : [];
put('shelf.js', `/* made by build.js */\nconst PICTURES = ${JSON.stringify(PICS)};\nconst SHELF = ${JSON.stringify(shelf)}, TOTAL = ${total}, FIRST = ${JSON.stringify({ n: orow[0], l: orow[1], s: orow[2], d: orow[3], c: orow[4], id: oid, p: orow[6], k: orow[7], v: at[OPENER] ? 0 : om[2] - 1 })};\n`);
const lines = tiles.flatMap((t, i) => t.groups.map(q => { const pre = q.rows[0][5].slice(0, q.rows[0][5].length - slug(q.rows[0][0]).length), many = new Set(q.rows.map(r => r[6])).size > 1; return { t: i, g: q.g, s: short(q.g), k: q.kind, p: q.rows[0][6], pre, r: q.rows.map(r => [r[0], r[1], r[2], r[3], r[4], r[5] === pre + slug(r[0]) ? '' : r[5], many ? r[6] : ''].join('\t').replace(/\t+$/, '')).join('\n') }; }));
put('catalog.js', `/* made by build.js: one line for every drawing */\nCATALOG(JSON.parse(${JSON.stringify(JSON.stringify(lines))}));\n`);
/* five more words for every drawing (keywords.js), in the order of the catalogue. Every word is two signs: its place in the list, counted in 91s */
{ const { five } = require('./keywords.js'), W = [], no = new Map(), sign = v => String.fromCharCode(v < 57 ? 35 + v : 36 + v); let code = ''; tiles.forEach(t => t.groups.forEach(q => q.rows.forEach(r => { const K = five({ n: r[0], l: r[1], s: short(q.g), t: t.name, c: r[4], d: r[3], id: r[5] }); if (new Set(K).size !== 5) throw Error(`${r[5]} needs five keywords: ${K}`); for (const w of K) { if (!no.has(w)) { no.set(w, W.length); W.push(w); } const i = no.get(w); code += sign(Math.floor(i / 91)) + sign(i % 91); } }))); if (W.length > 8281) throw Error('too many different keywords'); put('keywords.js', `/* made by build.js from keywords.js: five more words for every drawing */\nKEYWORDS(${JSON.stringify(W)}, "${code}");\n`); }
console.log(`${ids.size} drawings, ${total} with every version, ${tiles.length} tiles, ${packs.length} packs (${fresh} new) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(shelf.map(t => `${t.name} ${t.n} ${t.hue}`).join(' | '));

/* The page asks for its own scripts by a number worked out from what is in them, so nobody gets the new page with an old script the browser kept. */
for (const page of ['index.html', 'course/index.html', 'techniques/index.html']) { const F = require('fs'), D = require('path'), P = D.join(__dirname, page), was = F.readFileSync(P, 'utf8');
  const now = was.replace(/(src|href)="((?:\.\.\/)?(?:kit\/gamekit\.js|screen\.js|hand\.js|ui\.js|lesson-page\.js|shelves\.js|harmony\.js|reader\.js|course\.js|kit\.js|page\.js|studio\.css))(?:\?v=\w+)?"/g, (m, at, f) => `${at}="${f}?v=${require('crypto').createHash('md5').update(F.readFileSync(D.join(D.dirname(P), f))).digest('hex').slice(0, 8)}"`);
  if (now !== was) F.writeFileSync(P, now); }
