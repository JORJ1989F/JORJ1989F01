/* Five more words for every drawing, so that a search finds it by what it is about: "pet" finds the dogs, "breakfast" finds the toast.
   build.js reads this file and writes built/keywords.js; the page never loads this one.
   Each line of ABOUT: the words a name can contain, then what somebody might also look for. Add a line for a new kind of drawing.
   Produced by Jack Orville Rose Jr */
const ABOUT = `
dog dogs puppy hound terrier retriever spaniel poodle dachshund bulldog corgi collie husky pug kennel beagle: pet, loyal friend, bark, fetch, paws, walkies, fluffy, wagging tail
cat cats kitten tabby siamese calico tuxedo shorthair persian sphynx ginger: pet, meow, whiskers, purr, paws, curious, cozy, feline
horse horses pony foal stallion mare: ride, stable, mane, gallop, farm, hooves, saddle
unicorn unicorns: magic, fairytale, rainbow, horn, dream, princess, sparkle
dragon dragons: fairytale, fire, legend, wings, knight, scales, fantasy
dinosaur tyrannosaurus triceratops stegosaurus brachiosaurus velociraptor diplodocus ankylosaurus spinosaurus rex: prehistoric, jurassic, extinct, fossil, giant, museum, roar
pterodactyl pteranodon plesiosaur mosasaur ichthyosaur: prehistoric, extinct, fossil, ancient sea, museum
lion lioness: big cat, savanna, king, mane, roar, safari, africa
tiger: big cat, stripes, jungle, safari, roar, asia
leopard cheetah jaguar panther lynx: big cat, spots, fast, safari, hunter
elephant elephants: trunk, safari, tusks, africa, giant, big ears, zoo
giraffe: tall, safari, africa, long neck, spots, zoo
zebra: stripes, safari, africa, savanna, zoo
rhinoceros rhino hippo hippopotamus: safari, africa, big, zoo, river
monkey ape gorilla chimpanzee orangutan lemur baboon: jungle, climbing, banana, primate, zoo, cheeky
bear bears grizzly cub: forest, honey, furry, woods, big paws, cave
panda: bamboo, china, black and white, cuddly, zoo, rare
polar arctic northern: ice, snow, cold, north pole
koala kangaroo wallaby wombat platypus emu: australia, outback, pouch, wildlife, zoo
sloth: slow, jungle, sleepy, hanging, rainforest, lazy
fox foxes: forest, clever, woodland, bushy tail, wildlife
wolf wolves: howl, pack, forest, full moon, wild
deer stag doe fawn reindeer moose elk: antlers, forest, woodland, wildlife, christmas
rabbit bunny hare rabbits: easter, hop, long ears, carrot, burrow, fluffy
mouse rat hamster gerbil guinea: small, cheese, whiskers, pet, tiny, nibble
squirrel chipmunk: acorn, nuts, bushy tail, park, autumn
hedgehog porcupine: prickly, garden, spikes, woodland, night animal
raccoon skunk badger beaver otter: woodland, wildlife, night animal, river, furry
bat bats: night, halloween, cave, wings, vampire, upside down
cow bull calf ox bison buffalo highland: farm, milk, grass, meadow, horns, field
pig piglet hog boar: farm, mud, pink, oink, curly tail
sheep lamb ram ewe: farm, wool, meadow, spring, fluffy, field
goat goats: farm, horns, mountain, climbing, beard
llama alpaca camel: wool, desert, trek, hump, south america
donkey mule: farm, long ears, carry, stubborn
chicken hen rooster chick chicks cockerel: farm, eggs, barnyard, feathers, morning, cluck
duck duckling ducks goose geese swan: pond, water, feathers, quack, lake, paddle
bird birds robin sparrow finch wren tit warbler thrush starling: feathers, wings, song, garden, nest, sky, tweet
owl owls: night, wise, forest, big eyes, hoot, feathers
eagle hawk falcon kestrel vulture condor osprey: bird of prey, wings, soaring, sky, sharp beak
parrot macaw parakeet cockatoo budgie toucan: tropical, jungle, colorful, talking, feathers
penguin penguins: ice, antarctica, waddle, cold, winter, flightless
flamingo heron stork crane egret ibis: long legs, wading, water bird, feathers, elegant
peacock: feathers, royal, showing off, colorful, elegant
gull seagull puffin pelican albatross cormorant tern: seaside, coast, wings, fishing, waves
crow raven magpie jay: black feathers, clever, halloween, wings, forest
pigeon dove doves: peace, city, wings, love, feathers
hummingbird kingfisher woodpecker: tiny, forest, bright, wings, quick
turkey: thanksgiving, farm, feathers, gobble, autumn
ostrich: running, africa, long neck, feathers, desert
fish goldfish koi trout salmon tuna cod carp guppy tetra: water, swim, fins, scales, aquarium, ocean, bubbles
clownfish angelfish tang butterflyfish pufferfish lionfish wrasse grouper: coral reef, tropical, aquarium, fins, snorkel, ocean
shark sharks: ocean, teeth, fin, predator, deep sea, swim
whale whales dolphin orca narwhal porpoise: ocean, sea mammal, splash, deep sea, swim, giant
octopus squid cuttlefish kraken: tentacles, ocean, ink, deep sea, eight arms
jellyfish: ocean, tentacles, floating, glowing, deep sea, sting
seahorse starfish urchin anemone coral reef: ocean, tide pool, tropical, underwater, beach
crab lobster shrimp prawn: claws, beach, shell, seafood, rock pool
clam oyster scallop shell shells conch nautilus: beach, seaside, ocean, spiral, treasure, pearl
seal walrus manatee: ocean, tusks, ice, flippers, swim, whiskers
turtle tortoise turtles: shell, slow, ocean, old and wise, swim
snake serpent python cobra viper: slither, scales, jungle, hiss, desert
lizard gecko chameleon iguana: scales, desert, climbing, tropical, tail
crocodile alligator: teeth, swamp, river, scales, snap
frog frogs toad: pond, lily pad, hop, croak, green, rain
axolotl newt salamander: pond, gills, cute, water, rare pet
butterfly butterflies moth moths: wings, garden, summer, flutter, caterpillar, pretty
caterpillar worm: garden, leaf, crawl, butterfly, wriggle
bee bees bumblebee wasp hive: honey, garden, buzz, pollen, summer, stripes
ladybird ladybug beetle: garden, spots, lucky, leaf, tiny, insect
dragonfly damselfly: pond, wings, summer, water, insect
ant grasshopper cricket mantis fly: insect, garden, tiny, legs, summer
spider spiders web: eight legs, halloween, creepy, silk, corner
snail snails slug: slow, garden, spiral, rain, trail
flower flowers bloom blooms blossom blossoms petals floral bouquet posy: garden, spring, petals, gift, bouquet, pretty, summer
rose roses: love, romance, thorns, valentine, garden, bouquet
tulip tulips daffodil hyacinth crocus snowdrop bluebell: spring, bulb, garden, easter, holland, meadow
sunflower sunflowers: summer, yellow petals, sunny, seeds, field, tall
daisy daisies aster marigold zinnia dahlia chrysanthemum: garden, petals, summer, bouquet, cheerful, meadow
lily lotus waterlily: pond, elegant, calm, peace, petals, zen
orchid hibiscus protea passion bird-of-paradise plumeria: tropical, exotic, rare, elegant, petals
lavender lilac violet pansy iris: purple, fragrant, garden, calm, spring
poppy clover dandelion buttercup cornflower: meadow, wild, field, summer, grass
leaf leaves fern foliage frond: nature, autumn, forest, green, plant, veins
tree trees oak birch maple willow elm beech ash: forest, nature, branches, park, shade, leaves
pine pines fir spruce cedar conifer: evergreen, forest, christmas, needles, winter, mountain
palm palms coconut: tropical, beach, island, vacation, holiday
cactus cacti succulent aloe agave: desert, prickly, dry, houseplant, mexico, spikes
plant plants potted houseplant sprout seedling: growing, green, windowsill, home, garden, water
mushroom mushrooms toadstool fungus: forest, fairy ring, autumn, spots, woodland, wild
bush bushes hedge topiary shrub: garden, green, park, trimmed
grass reeds bamboo: green, nature, meadow, panda, wind
acorn chestnut pinecone nut nuts: autumn, squirrel, forest, oak, harvest
apple apples pear pears: fruit, orchard, healthy, snack, teacher, harvest
orange lemon lime grapefruit tangerine citrus: fruit, juicy, sour, vitamin c, fresh, summer drink
banana bananas pineapple mango papaya kiwi guava lychee avocado: tropical fruit, sweet, healthy, summer, smoothie
strawberry raspberry blueberry cherry cherries berry blackberry grapes grape: fruit, sweet, summer, juicy, jam, picnic
watermelon melon peach apricot plum fig: fruit, juicy, summer, sweet, picnic, slice
pumpkin gourd squash: autumn, halloween, harvest, carving, orange, pie
carrot potato onion turnip radish beet parsnip garlic: vegetable, soup, garden, healthy, harvest, cooking
tomato pepper eggplant cucumber courgette chilli chili: vegetable, salad, garden, fresh, cooking, healthy
broccoli cabbage lettuce cauliflower corn pea peas bean beans asparagus celery: vegetable, healthy, green, dinner, garden, salad
basil mint sage thyme rosemary parsley herb herbs: kitchen, fresh, garden, cooking, fragrant
cake cupcake gateau: birthday, dessert, frosting, sweet, party, bakery
cookie biscuit brownie gingerbread: baking, sweet, snack, christmas, chocolate chips, milk
doughnut donut pastry croissant bun muffin: bakery, breakfast, sweet, sprinkles, coffee
icecream sundae popsicle lolly gelato: summer, cold treat, dessert, cone, sweet, beach
candy lollipop sweets chocolate toffee marshmallow: treat, sugar, halloween, sweet shop, party, colorful
pie tart pudding pancake pancakes waffle: dessert, breakfast, baking, syrup, sweet
bread toast loaf sandwich bagel baguette: breakfast, lunch, bakery, snack, crusty
pizza burger hamburger taco burrito fries hotdog chips: fast food, lunch, cheese, tasty, takeaway, dinner
sushi noodles ramen dumpling rice curry: dinner, asian food, chopsticks, restaurant, tasty
soup stew bowl salad: dinner, healthy, warm, lunch, spoon
egg eggs fried bacon: breakfast, easter, farm, chicken, cooking
cheese butter milk yogurt: dairy, snack, breakfast, farm, mouse
popcorn pretzel: movie night, snack, cinema, salty, party
coffee tea teapot mug cup cocoa teacup saucer: hot drink, breakfast, cafe, cozy, steam, morning
milkshake juice smoothie cocktail soda lemonade drinking: cold drink, straw, summer, party, thirsty
wine goblet glass champagne: cheers, toast, celebration, elegant, dinner, crystal
bottle jar jug pitcher flask: container, glass, kitchen, still life, pour
pan pot saucepan kettle wok stove oven: cooking, kitchen, dinner, steam, recipe
fork spoon knife cutlery whisk spatula: kitchen, dinner table, cooking, silverware, baking
fridge toaster microwave blender washing machine: appliance, kitchen, electric, home, breakfast
house houses home cottage cabin hut bungalow villa mansion: home, front door, roof, cozy, family, windows, village
igloo tent teepee yurt treehouse: shelter, camping, adventure, hideout, sleep outside
castle castles fortress palace: knight, princess, medieval, tower, fairytale, drawbridge, king
tower towers skyscraper skyline highrise: city, tall building, downtown, windows, urban
barn silo farmhouse: farm, countryside, hay, red barn, animals
church cathedral chapel temple mosque synagogue pagoda shrine: worship, faith, architecture, peaceful, bells
lighthouse: sea, coast, beacon, ship, rocks, storm, seaside
bridge bridges viaduct aqueduct: river, crossing, engineering, arches, travel
windmill mill turbine: farm, wind, holland, countryside, energy
city town street village shop market store cafe: urban, buildings, people, downtown, busy, architecture
door doors gate archway window windows doorway: house, entrance, architecture, open, light
fountain statue monument stonehenge pyramid pyramids sphinx: landmark, travel, history, famous, sightseeing
car cars taxi convertible limousine: road, drive, wheels, traffic, engine, travel
truck lorry van digger excavator bulldozer tractor crane: construction, heavy machine, wheels, work, building site, farm
bus tram train locomotive carriage railway: travel, passengers, station, tracks, journey, commute
bicycle bike scooter motorcycle motorbike unicycle: wheels, ride, pedal, helmet, outdoors
boat ship sailboat yacht canoe kayak ferry submarine: sea, sailing, waves, harbor, captain, voyage
plane aeroplane airplane jet helicopter glider: flying, airport, pilot, travel, sky, vacation
rocket spaceship shuttle satellite: space, astronaut, launch, blast off, stars, moon
balloon balloons blimp: party, sky, floating, birthday, festival, colorful
anchor compass map wheel rudder: sailing, navigation, travel, adventure, treasure hunt
sun sunrise sunset sunny dawn dusk sunburst: warm, sky, morning, summer, golden light, horizon
moon moons crescent: night, sky, stars, bedtime, dream, space
star stars starry: night sky, wish, twinkle, space, magic, christmas
planet planets saturn jupiter mars earth globe: space, solar system, orbit, astronomy, rings, science
galaxy comet nebula asteroid meteor telescope: space, stars, night sky, astronomy, universe
astronaut alien aliens ufo: space, rocket, planet, science fiction, helmet, galaxy
cloud clouds: sky, weather, fluffy, rain, dream, floating
rain umbrella puddle raindrop drizzle: weather, wet, storm, boots, autumn, cloudy
storm lightning thunder tornado hurricane: weather, dark clouds, electric, wind, power
rainbow: colorful, sky, after rain, hope, pot of gold
snow snowflake snowman snowy frost ice icicle: winter, cold, christmas, frozen, scarf, cozy
wind kite breeze windsock: blowy, sky, park, flying, spring
mountain mountains hill hills peak volcano: hiking, nature, landscape, climbing, adventure, view
river stream lake pond waterfall falls: water, nature, reflection, peaceful, landscape, fishing
sea ocean wave waves beach island coast harbour bay: seaside, sand, summer, vacation, swim, sailing
desert dunes canyon mesa oasis: sand, dry, hot, landscape, cactus, camel
forest woods woodland jungle rainforest: trees, nature, hiking, wildlife, adventure, green
meadow field valley garden park: nature, grass, flowers, spring, picnic, peaceful
rock rocks stone stones pebble boulder: nature, heavy, solid, texture, river
campfire camp camping bonfire lantern: outdoors, night, marshmallows, tent, adventure, warm glow
fire flame flames: hot, warm, burn, campfire, glowing, danger
cave cavern: dark, explore, adventure, bats, hidden
person man woman boy girl people lady gentleman figure: human, character, portrait, clothes, everyday life, pose
baby child children toddler: family, little one, cute, playful, growing up
father mother grandma grandpa parent family: love, home, together, hug, family tree
face faces portrait profile head: features, expression, eyes and nose, likeness, person, proportions
eye eyes eyelashes: looking, pupil, lashes, sight, iris, expression
nose mouth lips ear ears teeth tooth tongue: face, features, senses, smile, anatomy
hand hands finger fingers fist: anatomy, gesture, palm, holding, pointing
foot feet shoe shoes boot boots sneaker sandal heel: walking, footwear, fashion, laces, steps
hair ponytail braid braided curly afro mohawk bob curls pigtails fringe: hairdresser, style, fashion, salon, look
beard moustache stubble: face, style, barber, gentleman, hairy
smile smiling laughing happy cheerful giggly cheers: joy, fun, friendly, good mood, feelings
sad crying grumpy angry cross proud shy surprised sleepy excited bashful lovestruck: feelings, mood, emotion, face, expression
dancer dancing ballet ballerina dance: music, movement, stage, graceful, performance, pose
singer drummer guitarist musician band conductor: music, concert, stage, performance, song
runner running jumping swimming swimmer skater skateboard surfer cyclist: sport, action, exercise, race, fitness
football soccer basketball tennis baseball golf hockey volleyball rugby cricket boxing: sport, game, team, ball, match, score
yoga gym fitness weightlifter: exercise, healthy, stretch, balance, strong
trophy medal podium winner winners: champion, first place, victory, award, sport
chef cook baker waiter: kitchen, cooking, restaurant, apron, job
doctor nurse dentist vet hospital: health, care, medicine, job, helping
teacher school pupil student classroom: learning, class, books, desk, homework
firefighter police officer farmer builder gardener painter postman sailor pilot captain: job, uniform, work, helping, hero
king queen prince princess crown royal crowned emperor: royalty, castle, throne, fairytale, jewels
knight warrior viking samurai archer gladiator soldier: armor, battle, history, sword, brave
pirate pirates treasure chest: adventure, ship, gold, parrot, island, treasure map
witch wizard potion cauldron wand broomstick spell: magic, halloween, spooky, hat, fantasy
fairy fairies elf gnome pixie genie: magic, garden, wings, fairytale, tiny, forest
mermaid mermaids merman: ocean, tail, fairytale, underwater, shell, magic
ghost ghosts spirit haunted: halloween, spooky, boo, night, floating
skeleton skull skulls bone bones: halloween, spooky, anatomy, pirate, day of the dead
monster monsters yeti ogre troll beast: spooky, silly, creature, halloween, under the bed, friendly
vampire zombie mummy werewolf frankenstein: halloween, spooky, night, costume, creepy
robot robots android cyborg: machine, future, metal, gears, beep, science fiction
superhero cape mask hero: comic, brave, costume, secret identity, strong
clown circus ringmaster juggler acrobat: big top, fun, show, funny, performance
angel angels halo cross nativity bible: faith, church, christmas, peace, prayer
santa sleigh elves: christmas, presents, winter, reindeer, chimney
christmas xmas bauble holly wreath stocking tinsel mistletoe: winter, holiday, presents, december, festive, decoration
halloween jack: october, spooky, costume, trick or treat, night
easter: spring, bunny, eggs, chocolate, basket
birthday party confetti bunting celebration: cake, presents, balloons, fun, friends, candles
valentine sweetheart love hearts heart: romance, february, card, affection, cute, wedding
wedding bride groom ring anniversary: love, marriage, celebration, flowers, together
box boxes crate carton parcel: container, lid, cardboard, storage, delivery
gift present presents surprise: birthday, christmas, ribbon, wrapping, giving
card cards envelope letter stamp post: message, mail, greeting, handmade, writing
candle candles: light, cozy, flame, birthday, wax, warm glow
lamp lightbulb chandelier torch: glow, bright, idea, electric, evening
chair armchair sofa stool bench throne: furniture, sit, living room, comfortable, relax
table desk shelf bookshelf wardrobe drawers cabinet bookcase: furniture, home, wood, storage, tidy
bed pillow blanket cushion bedroom: sleep, bedtime, cozy, soft, dream
bath shower toilet soap toothbrush towel: bathroom, clean, water, bubbles, morning
clock watch hourglass alarm timer: time, hours, tick tock, morning, numbers
book books library story: reading, study, pages, learning, bedtime
pencil pen crayon paint paintbrush brush easel palette ink: art supplies, creative, artist, studio, school
scissors glue tape stapler ruler eraser: school, craft, cut, stationery, desk
paper folded origami: craft, fold, creases, art class, handmade
computer laptop phone telephone tablet television radio camera headphones: technology, screen, electric, work, music, online
key keys lock padlock: secret, open, security, door, metal
bag backpack suitcase basket purse handbag: carry, travel, shopping, school, packing
hat cap beanie helmet hood crown headdress: headwear, fashion, costume, wear, style
shirt dress skirt jacket coat jumper sweater trousers jeans shorts suit: clothes, fashion, wardrobe, wear, outfit
sock socks mitten glove gloves scarf tie belt: clothes, warm, winter, pair, knitted
glasses sunglasses goggles spectacles: summer, see, fashion, cool, lenses
necklace bracelet earring jewel gem diamond ruby emerald pearl locket amulet brooch: jewelry, sparkle, precious, gift, treasure, elegant
guitar violin cello harp ukulele banjo lute: music, strings, song, concert, play, band
piano keyboard organ accordion: music, keys, song, concert, play
drum drums cymbal tambourine xylophone maracas bell bells: music, rhythm, percussion, beat, loud
trumpet flute saxophone clarinet trombone horn recorder bagpipes: music, brass band, blow, concert, melody
note notes music: song, melody, singing, sound, rhythm
toy toys doll puppet teddy: play, childhood, cuddly, nursery, fun, soft
block blocks brick bricks lego: building, stacking, play, cubes, construction
ball balls yarn marble: round, bounce, play, sphere, roll
dice chess pawn domino checkers bishop rook puzzle jigsaw: board game, strategy, play, family night, winner
yo yoyo spinning whirligig slinky: play, twirl, old toy, fun, motion
swing slide playground seesaw carousel rollercoaster: play, park, fun, children, ride
hammer saw screwdriver spanner wrench pliers drill axe: tool, workshop, fix, build, metal, repair
ladder bucket shovel spade rake wheelbarrow: garden, work, building, digging, chores
gear gears cog bolt screw nut bearing shaft flange piston valve sprocket pulley bushing: machine, engineering, metal, mechanical, workshop, parts
pipe pipes elbow tee reducer coupling: plumbing, water, engineering, metal, flow
chain rope knot hook: strong, link, tie, metal, hold
spring: season, april, new life, blossom, sunshine
coil spiral swirl helix curl: twist, curl, round and round, bounce, pattern
cube cubes cuboid: solid shape, square sides, geometry, volume, block, dice
sphere: solid shape, round, geometry, ball, volume, shading
cylinder: solid shape, tube, geometry, can, volume, shading
cone: solid shape, pointed, geometry, party hat, volume, ice cream cone
prism pyramid tetrahedron octahedron dodecahedron icosahedron: solid shape, geometry, faces, edges, volume, maths
triangle triangular: three sides, geometry, corners, maths, shape
square rectangle rhombus trapezium parallelogram: four sides, geometry, corners, maths, shape
circle circles disc oval ellipse round: curve, geometry, no corners, maths, wheel
hexagon octagon pentagon polygon heptagon: many sides, geometry, honeycomb, maths, corners
arrow arrows pointing: direction, sign, this way, target, pointer
mandala mandalas: meditation, symmetry, calm, circle pattern, zen, coloring
pattern patterned striped stripes dots spotty zigzag checked weave wavy: design, repeat, decoration, fabric, wallpaper
maze mazes labyrinth: puzzle, find the way, lost, game, path
illusion impossible: trick, brain teaser, mind bending, puzzle, look twice
peace hippy hippie groovy: sixties, love, flower power, freedom, retro
letter capital alphabet uppercase lowercase: writing, spelling, handwriting, lettering, reading
number digit numeral fraction: counting, maths, school, sums, figure
flag flags: country, nation, banner, travel, colors
map maps continent country state: geography, travel, borders, atlas, places
greek: athens, alpha, ancient greece, science letters, philosophy
latin: europe, accent, spelling, typography, language
arabic: middle east, calligraphy, right to left, script, writing
cyrillic: russia, slavic, script, writing, language
hebrew armenian georgian coptic lao thai: script, old writing, language, calligraphy, culture
canadian syllabics cree: first nations, script, canada, writing, language
hiragana katakana hangul bopomofo kanji: asia, script, brush writing, language, japan
braille: touch reading, dots, blind, raised dots, accessibility
mathematical integral equals plus minus: equation, school, sum, formula, calculate
taxi overhead street corridor staircase railway perspective: vanishing point, depth, architecture, horizon line, distance
shading hatched hatching: light and shadow, tone, pencil marks, texture, practice
funny silly goofy cheeky: humor, laugh, joke, cartoon, joke card
cave paleolithic neolithic: stone age, history, ancient, prehistoric, museum
egyptian pharaoh: pyramids, history, ancient, hieroglyphs, museum
roman: empire, history, ancient, rome, museum
aztec maya inca olmec mexica: ancient, history, temple, south america, museum
impressionism impressionist cubism surrealism bauhaus fauvism expressionism baroque renaissance rococo romanticism realism dada: art history, museum, famous style, painting, gallery
tattoo tribal: symbol, ink design, tradition, culture, bold lines
graffiti wildstyle handstyle spray tag: street art, urban, hip hop, wall, lettering
scarecrow harvest hay: farm, autumn, field, straw, crows
picnic lunch dinner breakfast: food, meal, eating, together, tasty
aquarium bubbles bubble underwater: water, fish tank, float, swim, ocean
bookmark hourglass sand: time, waiting, minutes, flowing
nest birdhouse: eggs, birds, spring, tree, baby birds
feather feathers: bird, light, soft, quill, float
globe atlas: world, travel, geography, spin, classroom
kitchen cooking: food, recipe, meal, home, pots
office worker meeting monday: work, desk, boss, paperwork, coffee break
beetle insect bug bugs: tiny, legs, crawl, garden, nature study
bracket plate gusset clevis hub liner: engineering, metal, machine, workshop, blueprint
dream sleeping sleeps asleep: night, bedtime, rest, pillow, quiet
grey gray black white: monochrome, simple, classic, contrast
gold golden silver bronze: shiny, precious, metal, treasure, prize
vase urn amphora: flowers, pottery, clay, still life, decoration
diver diving snorkel: ocean, underwater, bubbles, adventure, mask
`, SHELVES = `
Dogs: best friend, breed, animal lover
Cats: kitty, animal lover, cute
People|Portraits|Body poses|Gesture: life drawing, sketchbook, character
Hearts: card making, feelings, valentine
Stars: night, decoration, bright
Vehicles: transport, travel, machine
Cityscapes|City skylines|Buildings|Houses|Doors and windows|Famous landmarks: architecture, travel, buildings
Naturescapes|Landscapes|Nature scenes|Nature line drawings|River scenes|Mountains|Deserts|Waterfalls: outdoors, scenery, peaceful
Relaxing drawings: calm, unwind, quiet time
Hippy drawings|Psychedelic: retro, far out, colorful
Ocean drawings|Coral reef fish|Fish|Goofy sea friends: marine life, water, blue
Sunrises|Sunsets: golden hour, horizon, sky colors
Spring|Summer|Fall|Winter: season, outdoors, weather
Camping: outdoors, adventure, starry night
Christian: faith, sunday school, church
Realistic face guide|Human eyes|Noses, mouths and ears|Facial expressions|Hairstyles|Hands|Feet and shoes: anatomy, portrait practice, realistic
Geography|US states|Countries and flags: social studies, travel, classroom
Educational diagrams|Visual tools|Astronomy|Physics|Chemistry|Biology: science class, study, poster
Pipes and valves|Technical drawings: blueprint, engineer, machine parts
Forest|Trees|Leaves|Garden|Houseplants|Herbs and vegetables|Mushrooms|Cacti and succulents: nature, botanical, green
Flowers|Showpiece flowers|Wildflowers: botanical, garden, nature
Fun things to draw|Fun drawings: doodle, boredom buster, sketchbook
Graffiti: street art, urban, bold letters
Surreal ink: strange dream, ink art, imagination
Greeting cards: card making, handmade, message
Around the house|Showpiece household: everyday things, home, still life
Dinosaurs: prehistoric, museum, jurassic
Dragons and unicorns|Mermaids and fairies: fairytale, magic, fantasy
Food|Showpiece food|Sweets|Fruit and veg: tasty, kitchen, menu
Monsters|Halloween|Cartoon skulls: spooky, october, creepy cute
Robots|Space: science fiction, future, galaxy
Christmas|Holidays: festive, celebration, family
Pirates: high seas, adventure, treasure
Toys|Plush toys|Plush animals|Plush fruit and veg: cuddly, soft toy, playtime
Clothes: fashion, outfit, wardrobe
Jewelry: sparkle, fashion, precious
Instruments: music, band, concert
Sports gear|Athletes: sport, game, active
Tools: workshop, repair, handy
Illusions and mazes: puzzle, brain teaser, game
Mandalas: meditation, symmetry, coloring
Stained glass: window, colorful, mosaic
Sun and moon|Weather: sky, day and night, nature
Animals|Showpiece animals|Farm animals|Baby animals|Horses|Reptiles and frogs|Animal eyes|Animal tracks|Animal skeletons: wildlife, nature study, zoo
Birds|Birds in flight: feathers, wildlife, sky
Butterflies and moths|Bugs and spiders: insect, tiny, nature study
Dancers: movement, stage, graceful
Castles|Barns|Lighthouses|Bridges: architecture, history, landmark
2D shapes|3D|Showpiece shapes: geometry, maths, classroom
Techniques: art class, craft, studio
Ancient art|Medieval and world art|Renaissance to Rococo|Nineteenth century art|Modern art|Art styles: art history, museum, gallery
Stick comics: joke, cartoon, storyboard
Two lines|Three lines|Five lines|Five strokes|Ten strokes: minimalist, quick doodle, one minute sketch
Fifteen strokes|Twenty strokes: short lesson, step by step, storybook
Everyday signs|Arrows and shapes|Maths and numbers|Games and faces: icon, sign, stencil
Alphabets: lettering, script, typography
Tribal symbols: culture, tradition, heritage
Funny|Funnier: joke, cartoon, laugh out loud
Perspective: depth, vanishing point, horizon line
`, SHADING = ['light and shadow', 'pencil practice', 'texture', 'tone', 'still life', 'art class', 'sketchbook', 'shading exercise'], LEVEL = [['quick sketch', 'first drawing', 'for beginners', 'warm up', 'five minute drawing'], ['easy sketch', 'for beginners', 'short lesson', 'after school', 'weekend drawing'], ['take your time', 'step up', 'afternoon project', 'careful lines', 'keep practicing'], ['challenge', 'full of detail', 'rainy day project', 'patience', 'show it off']], HUES = [[16, 'pink'], [41, 'red'], [74, 'orange'], [112, 'yellow'], [166, 'green'], [218, 'teal'], [285, 'blue'], [325, 'purple'], [361, 'pink']], ANY = ['drawing idea', 'sketchbook', 'line art', 'art lesson', 'coloring page', 'practice'];
const plain = s => ` ${s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019]s?\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `, table = (t, cut) => { const M = new Map(); t.trim().split('\n').forEach(l => { const i = l.indexOf(': '), W = l.slice(i + 2).split(', '); l.slice(0, i).split(cut).forEach(k => M.set(k, [...new Set([...(M.get(k) || []), ...W])])); }); return M; };
const A = table(ABOUT, ' '), B = table(SHELVES, '|'), hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
/* words that mean something else in these categories, and categories where the part after the comma only says how it is drawn */
const STOP = { '2D shapes': ['ring', 'rose', 'wave', 'star', 'flower'], 'Technical drawings': ['spring', 'elbow', 'tee', 'ring'], Alphabets: ['spring', 'long', 'chi'], 'Butterflies and moths': ['sphinx', 'tiger', 'emperor', 'swallowtail', 'owl', 'white', 'peacock'] }, LOOKS = /^(orange|gold|golden|silver|bronze|black|white|gr[ae]y|bell|lime|lemon|peach|plum|ginger|mint|rose|cherry|olive|spring|coral|lavender|lilac|violet|berry|chocolate|coffee) /i, MARKS = /(hatching|contour|shading|line|drawing|method|Stippling|Dashing|Scumbling|Feathering|Gradation|Layering|Burnishing|Smudging|blending|Lifting out|Silverpoint|Goldpoint|Trois crayons|Sighting|Circulism|Chiaroscuro|white|edges|blocking|Foreshortening|Frottage|wash|space|study|flicking|Perspective|Technical drawings|art|Techniques|2D shapes|3D|Alphabets|Animal eyes)$/;
/* f: { n: name, l: latin, s: sub-category, t: category, c: colour, d: difficulty, id } */
const five = f => {
  const own = plain(`${f.n} ${f.l || ''} ${f.s} ${f.t}`), h = hash(f.id), out = [], same = w => w.replace(/s$/, ''), ok = w => w && !own.includes(plain(w)) && !own.includes(plain(w).trimEnd() + 's ') && !own.includes(` ${same(plain(w).trim())} `) && !out.some(o => same(o) === same(w)), take = (L, n, from) => { for (let i = 0, k = 0; i < L.length && k < n && out.length < 5; i++) { const w = L[(i + from) % L.length]; if (ok(w)) { out.push(w); k++; } } };
  const hit = t => STOP[f.t]?.includes(t) ? [] : A.get(t) || A.get(same(t)) || [], found = t => plain(t).trim().split(' ').map(hit).filter(L => L.length), body = f.n.replace(/\u2019/g, "'").split(/,| with | in | on | at | under | by | beside | over | near | from | of | who | behind | through | wearing | holding /i), N = found(body[0]), rest = MARKS.test(f.t) ? [] : found(body.slice(1).join(' '));
  /* the last word of the name's first part says what it is ("blue toy rabbit" is a rabbit); the rest only adds to it */
  if (N.length) take(N[N.length - 1], N.length > 1 || rest.length ? 2 : 3, h % 5); if (N.length > 1 && !LOOKS.test(body[0])) take(N[0], 1, h % 7); if (rest.length) take(rest[0], N.length ? 1 : 2, h % 6);
  if (!out.length && f.t !== 'Techniques') found(f.s).forEach(L => take(L, 2, h % 5)); const shelf = B.get(f.t) || SHADING; take(shelf, 1, h % 3);
  if (f.c !== 'x') { const deg = parseInt(f.c, 36) * 10 + 5; take([HUES.find(q => deg < q[0])[1]], 1, 0); } if (out.length < 4) for (const L of N) take(L, 1, h % 4); take(LEVEL[+f.d[0]] || ANY, 1, h % 5); take(shelf, 5, h % 3); take(ANY, 5, h % 6); return out.slice(0, 5);
};
if (typeof module !== 'undefined') module.exports = { five };
