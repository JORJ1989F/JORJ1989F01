/* The Quick Gallery: every drawing in small groups that are easy to skim.
   harmony.js fetches this file the first time the Quick Gallery is opened. It needs no list of its own: the groups are worked out from the
   names of the drawings, so a new set, or a whole new category, is sorted into small groups by itself.
   Two things may be added by hand, and neither has to be: a category can be given a place in TOPICS, and a kind of thing can be added to KINDS. */
const QUICK = (() => {
/* the front page: categories that belong together, ten at most in a row. One that is not named here is listed under "More drawings" */
const TOPICS = [
  ['Coloring book', 'Coloring book: animals|Coloring book: fairy tales|Coloring book: food|Coloring book: places|Coloring book: letters'],
  ['Pets and farm', 'Dogs|Cats|Cat line drawings|Horses|Farm animals|Baby animals'],
  ['Wild animals', 'Animals|Showpiece animals|Reptiles and frogs|Dinosaurs|Animal eyes|Animal tracks|Animal skeletons'],
  ['Birds, bugs and fish', 'Birds|Birds in flight|Butterflies and moths|Bugs and spiders|Fish|Coral reef fish|Goofy sea friends'],
  ['Soft and plush', 'Plush animals|Plush toys|Plush fruit and veg|Toys'],
  ['Just for fun', 'Funny|Funnier|Fun drawings|Fun things to draw|Surreal ink|Cartoon skulls|Stick comics|Illusions and mazes'],
  ['Storybook', 'Dragons and unicorns|Mermaids and fairies|Monsters|Robots|Pirates|Christian'],
  ['People', 'People|Portraits|Body poses|Gesture|Dancers|Athletes'],
  ['Worlds from my games', 'Seamrippers|Plush Hill|Hollow Woods|Hollow Woods II|Post, the game|Farm, the game|LockDown|Duskbell|Kitefur|Cardboard Hero|Tumblewick|Tumblefell'],
  ['More from my games', 'More creatures|More plants and rocks|More buildings|More vehicles|More things to find|Game things A to C|Game things D to H|Game things I to L|Game things M to P|Game things Q to S|Game things T to Z'],
  ['Heroes in 80 art styles', 'Heroes: pixels and screens|Heroes: comics and street art|Heroes: drawing and painting|Heroes: prints and paper|Heroes: cloth and thread|Heroes: toys and sweets|Heroes: carved and built|Heroes: metal and machines|Heroes: old world and modern art|Heroes: light and elements'],
  ['Enemies in 80 art styles', 'Enemies: pixels and screens|Enemies: comics and street art|Enemies: drawing and painting|Enemies: prints and paper|Enemies: cloth and thread|Enemies: toys and sweets|Enemies: carved and built|Enemies: metal and machines|Enemies: old world and modern art|Enemies: light and elements'],
  ['Ground and platforms in 80 art styles', 'Ground: pixels and screens|Ground: comics and street art|Ground: drawing and painting|Ground: prints and paper|Ground: cloth and thread|Ground: toys and sweets|Ground: carved and built|Ground: metal and machines|Ground: old world and modern art|Ground: light and elements'],
  ['Game pieces in 3D', 'Game shapes|Game platforms|Game nature|Game buildings|Game racing|Game farm|Game arena|Game pickups|Game characters|Game vehicles|Game lights and effects|Game city|Game trees|Game plants|Game crops|Game stones|Game furniture|Game houses|Game building parts|Game home|Game food|Game people|Game animals|Game sea life|Game monsters|Game cars and trucks|Game trains|Game planes and spaceships|Game boats|Game rolling balls|Game letters|Game tools and weapons|Game sports|Game toys|Game music|Game town|Game land pieces|Game fighters|Game karts'],
  ['Game pieces in 2D', '2D game heroes|2D game enemies|2D game ground|2D game pick-ups|2D game level|2D game scenery|2D game shapes|2D game power-ups|2D game machines|2D game sound|2D game backdrops|Speech bubbles'],
  ['Faces and hands', 'Realistic face guide|Facial expressions|Human eyes|Noses, mouths and ears|Hairstyles|Hands|Feet and shoes'],
  ['Flowers and plants', 'Flowers|Showpiece flowers|Wildflowers|Garden|Houseplants|Cacti and succulents|Herbs and vegetables|Mushrooms'],
  ['Trees and leaves', 'Trees|Forest|Leaves'],
  ['Scenery', 'Landscapes|Mountains|Waterfalls|Deserts|Naturescapes|Nature scenes|Nature line drawings|River scenes|Ocean drawings|Camping'],
  ['Sky and seasons', 'Sunrises|Sunsets|Sun and moon|Weather|Space|Spring|Summer|Fall|Winter'],
  ['Buildings and cities', 'Cityscapes|City skylines|Famous landmarks|Houses|Buildings|Castles|Barns|Lighthouses|Bridges|Doors and windows'],
  ['Machines', 'Vehicles|Tools|Technical drawings|Pipes and valves'],
  ['Food', 'Food|Showpiece food|Sweets|Fruit and veg'],
  ['Things you own', 'Around the house|Showpiece household|Clothes|Jewelry|Instruments|Sports gear'],
  ['Holidays and hearts', 'Christmas|Halloween|Holidays|Greeting cards|Hearts|Stars'],
  ['Only a few lines', 'Two lines|Three lines|Five lines|Five strokes|Ten strokes|Fifteen strokes|Twenty strokes'],
  ['Slow and relaxing', 'Relaxing drawings|Hippy drawings|Psychedelic|Mandalas|Stained glass|Graffiti'],
  ['The world', 'Countries and flags|US states|Geography'],
  ['Science and school', 'Biology|Chemistry|Physics|Astronomy|Educational diagrams|Visual tools'],
  ['Art through history', 'Ancient art|Medieval and world art|Renaissance to Rococo|Nineteenth century art|Modern art|Tribal symbols|Art styles'],
  ['Letters and signs', 'Alphabets|Everyday signs|Arrows and shapes|Maths and numbers|Games and faces'],
  ['Shapes and space', '2D shapes|3D|Showpiece shapes|Perspective|Foreshortening|Negative space'],
  ['Plan a drawing', 'Construction drawing|Underdrawing|Envelope method|Grid method|Sighting|Techniques'],
  ['Kinds of line', 'Line weight|Cross-contour|Modified contour|Tilted contour|Blind contour|Calligraphic line|Implied line|Indented line'],
  ['Shade with lines', 'Hatching|Cross-hatching|Tick hatching|Woven hatching|Contour hatching|Pen flicking|Dashing|Feathering'],
  ['Shade with marks', 'Stippling|Circulism|Scribble shading|Scumbling|Frottage'],
  ['Shade softly', 'Side shading|Gradation|Layering|Burnishing|Smudging|Stump blending|Powder shading|Lifting out|Reductive drawing'],
  ['Light and dark', 'Chiaroscuro|Value blocking|Notan study|Tonal ground drawing|Heightening with white|Lost and found edges|Mass drawing'],
  ['Special materials', 'Silverpoint|Goldpoint|Trois crayons|Ink wash|Line and wash']
];
/* things of one kind. Only used where the names themselves have nothing in common */
const KINDS = [
  ['Big cats', 'lion|tiger|leopard|cheetah|jaguar|puma|cougar|lynx|bobcat|ocelot|serval|caracal|panther|lioness'], ['Cats', 'cat|kitten|cats|kittens|sphynx|persian|siamese|maine coon|ragdoll|tabby'],
  ['Dogs', 'dog|puppy|pug|dachshund|poodle|corgi|husky|retriever|chihuahua|bulldog|terrier|beagle|labrador|dalmatian|collie|shepherd|greyhound|spaniel|dogs'], ['Foxes and wolves', 'fox|wolf|coyote|jackal|dingo|hyena|hyenas|wolves|foxes'],
  ['Bears and pandas', 'bear|panda|bears|grizzly'], ['Weasels, badgers and friends', 'badger|weasel|otter|skunk|stoat|ferret|mink|wolverine|raccoon|coati|mongoose|meerkat|civet|marten|polecat'],
  ['Farm animals', 'cow|pig|sheep|goat|horse|donkey|lamb|bull|ox|calf|foal|piglet|pony|hen|rooster|cockerel|chick|chicken|turkey|mule|alpaca|llama|ram'], ['Deer and antelope', 'deer|moose|elk|reindeer|antelope|gazelle|impala|kudu|oryx|wildebeest|stag|okapi|caribou|fawn|ibex|chamois'],
  ['Giants of the grassland', 'elephant|rhino|rhinoceros|hippo|hippopotamus|giraffe|zebra|bison|buffalo|yak|camel|warthog|musk'], ['Rabbits, mice and squirrels', 'rabbit|hare|mouse|rat|squirrel|chipmunk|hamster|guinea pig|gerbil|hedgehog|beaver|porcupine|chinchilla|capybara|marmot|prairie dog|lemming|vole|dormouse|shrew|mole|mole-rat|jerboa|groundhog|bunny|pika|mole-rats'],
  ['Monkeys and apes', 'monkey|gorilla|chimpanzee|orangutan|lemur|baboon|gibbon|macaque|marmoset|tamarin|ape|mandrill|bonobo|loris|tarsier|aye-aye|sloth'], ['Pouched and odd ones', 'kangaroo|wallaby|koala|wombat|possum|opossum|platypus|echidna|tasmanian devil|quokka|sugar glider|armadillo|anteater|aardvark|pangolin|tapir|bat|bilby|numbat'],
  ['Whales, seals and dolphins', 'whale|dolphin|seal|walrus|orca|porpoise|narwhal|manatee|dugong|sea lion|beluga'], ['Sharks and rays', 'shark|ray|stingray|manta|skate|sawfish|hammerhead'],
  ['Sea creatures', 'octopus|squid|crab|lobster|shrimp|jellyfish|starfish|seahorse|urchin|clam|oyster|cuttlefish|nautilus|anemone|coral|prawn|sea star|krill|barnacle|mussel|scallop|sea slug|crayfish|shellfish|sea cucumber|seashell|shell|conch'], ['Fish', 'fish|salmon|trout|cod|tuna|goldfish|koi|eel|pike|perch|carp|bass|herring|mackerel|halibut|swordfish|marlin|piranha|pufferfish|clownfish|angelfish|catfish|flounder|barracuda|sturgeon|anchovy|sardine|tetra|guppy|coelacanth|blobfish|lionfish|betta|sunfish|gar|haddock|tang'],
  ['Owls, eagles and hawks', 'owl|eagle|hawk|falcon|vulture|kite|condor|osprey|buzzard|kestrel|harrier|secretary bird'], ['Ducks, geese and swans', 'duck|goose|swan|mallard|teal|eider|duckling|gosling'], ['Penguins and seabirds', 'penguin|gull|puffin|pelican|albatross|tern|cormorant|booby|auk|gannet|frigatebird|seagull'],
  ['Long-legged birds', 'flamingo|heron|stork|crane|egret|ibis|spoonbill|ostrich|emu|cassowary|rhea|shoebill'], ['Parrots and bright birds', 'parrot|macaw|toucan|cockatoo|budgie|hornbill|peacock|lorikeet|kingfisher|hummingbird|bird of paradise|quetzal|bee-eater|kakapo|cockatiel|kookaburra|lovebird'],
  ['Small birds', 'robin|sparrow|finch|swallow|wren|tit|warbler|thrush|cardinal|jay|starling|blackbird|canary|chickadee|nightingale|lark|wagtail|nuthatch|woodpecker|goldfinch|bluebird|magpie|crow|raven|pigeon|dove|rook|cuckoo|swift|bird|oriole|mockingbird|birds'],
  ['Snakes', 'snake|python|cobra|viper|rattlesnake|boa|anaconda|mamba|adder'], ['Lizards and crocodiles', 'lizard|gecko|iguana|chameleon|crocodile|alligator|caiman|komodo|skink|gharial|tuatara|bearded dragon|monitor|thorny devil'], ['Turtles and tortoises', 'turtle|tortoise|terrapin'], ['Frogs and salamanders', 'frog|toad|newt|salamander|axolotl|tadpole|olm|caecilian'],
  ['Butterflies and moths', 'butterfly|moth|caterpillar|chrysalis|cocoon|swallowtail|monarch'], ['Bees and beetles', 'bee|beetle|ladybird|ladybug|wasp|hornet|firefly|bumblebee|weevil|scarab'], ['Spiders and crawlers', 'spider|scorpion|centipede|millipede|tarantula|ant|worm|snail|slug|earwig|woodlouse|tick|mite|termite|leech|silverfish'], ['Flies and hoppers', 'fly|grasshopper|cricket|mantis|dragonfly|mosquito|locust|cicada|stick insect|cockroach|aphid|flea|katydid|damselfly|earwig|leaf insect|stonefly|mayfly|lacewing|bug'],
  ['Meat eaters', 'tyrannosaurus|velociraptor|spinosaurus|allosaurus|raptor|carnotaurus|dilophosaurus|deinonychus|giganotosaurus|t. rex'], ['Other dinosaurs', '\\w+saurus|\\w+ceratops|triceratops|diplodocus|iguanodon|\\w+tops|\\w+docus'], ['Mammoths and early beasts', 'mammoth|sabre|smilodon|mastodon|dire wolf|megalodon|dodo|thylacine|trilobite|ammonite|pteranodon|pterodactyl|quagga|sloth|glyptodon'],
  ['Unicorns, dragons and magic', 'unicorn|dragon|phoenix|griffin|mermaid|fairy|wizard|witch|elf|gnome|troll|genie|pegasus|centaur|kraken|yeti|bigfoot|goblin|merman|vampire|zombie|ghost|ogre|monster|alien|robot'],
  ['Roses and tulips', 'rose|tulip|lily|peony|iris|orchid|daffodil|lotus'], ['Flowers', 'flower|daisy|sunflower|poppy|blossom|pansy|violet|marigold|aster|bluebell|buttercup|dandelion|lavender|primrose|hibiscus|bouquet|foxglove|snowdrop|crocus|gentian|clover|bellflower|campion|speedwell|orchid|heather'], ['Trees and leaves', 'tree|oak|maple|pine|palm|willow|birch|leaf|leaves|fir|beech|cedar|spruce|ash|elm|bonsai|acorn|branch|forest|pinecone|conifer'], ['Plants', 'plant|cactus|fern|grass|bamboo|herb|seedling|mushroom|toadstool|moss|ivy|reed|succulent|aloe|vine|bush|shrub|wheat|cattail'],
  ['Fruit', 'apple|pear|banana|orange|lemon|lime|grape|grapes|strawberry|cherry|cherries|peach|pineapple|mango|melon|watermelon|kiwi|plum|raspberry|blueberry|blackberry|fig|coconut|avocado|papaya|pomegranate|apricot|berry|berries|tangerine|grapefruit|currant|gooseberry|lychee|fruit|olive'], ['Vegetables', 'carrot|potato|tomato|onion|garlic|pepper|broccoli|cabbage|lettuce|corn|pea|peas|bean|beans|pumpkin|squash|cucumber|aubergine|eggplant|radish|beetroot|turnip|cauliflower|celery|asparagus|spinach|leek|chilli|courgette|artichoke|kale|parsnip|sweetcorn|ginger|salad'],
  ['Cakes and sweets', 'cake|cupcake|doughnut|donut|cookie|biscuit|ice cream|chocolate|candy|sweet|sweets|lollipop|pie|pudding|muffin|macaron|pastry|tart|waffle|pancake|pancakes|brownie|honey|jelly|custard|gelato|sundae|popsicle|ice lolly|candyfloss|marshmallow|croissant|dango|gingerbread'], ['Meals', 'pizza|burger|hamburger|sandwich|hot dog|taco|burrito|noodles|soup|rice|pasta|spaghetti|sushi|curry|bread|egg|cheese|bacon|sausage|steak|chicken leg|fries|chips|ramen|stew|salad|kebab|dumpling|toast|bagel|baguette|omelette|ham|meat|falafel|paella|fondue|pretzel|popcorn|butter|bento|shrimp'], ['Drinks', 'coffee|tea|juice|milk|cocktail|wine|beer|cup|mug|glass|bottle|smoothie|lemonade|milkshake|drink|beverage|champagne|teapot|sake'],
  ['Kitchen things', 'pan|pot|kettle|spoon|fork|knife|plate|bowl|jug|whisk|ladle|spatula|toaster|oven|fridge|saucepan|colander|grater|jar|chopping board|rolling pin|blender|wok|chopsticks|cutlery|mortar and pestle|cooker|microwave'], ['Furniture', 'chair|table|sofa|bed|lamp|desk|shelf|bookshelf|wardrobe|stool|bench|cupboard|drawer|mirror|clock|armchair|couch|cabinet|rug|curtain|candle|vase|cushion|door|window'], ['Bathroom and cleaning', 'bath|bathtub|shower|toilet|sink|soap|toothbrush|towel|broom|mop|bucket|sponge|brush|comb|hairdryer|hair dryer|razor|tap|plunger|iron|vacuum|basket|laundry|washing'],
  ['Phones, screens and machines', 'phone|telephone|computer|laptop|television|tv|radio|camera|printer|keyboard|headphones|headphone|microphone|speaker|battery|joystick|controller|robot|pager|fax|videocassette|floppy|disc|disk|projector|trackball|mouse|satellite antenna|plug|bulb|torch|flashlight'], ['Books, pens and paper', 'book|books|pen|pencil|paper|notebook|envelope|letter|scissors|ruler|crayon|paintbrush|newspaper|calendar|clipboard|folder|memo|pin|paperclip|notepad|scroll|page|bookmark|mail|mailbox|postbox|stamp|chart|package'], ['Tools', 'hammer|saw|spanner|wrench|screwdriver|axe|drill|nail|screw|shovel|spade|rake|pliers|toolbox|ladder|chisel|pick|pickaxe|bolt|gear|clamp|nut|chain|hook|magnet|wheelbarrow|watering can|level'],
  ['Clothes', 'shirt|t-shirt|dress|trousers|jeans|skirt|coat|jacket|hat|cap|scarf|glove|gloves|sock|socks|jumper|shorts|tie|sari|kimono|bikini|swimsuit|vest|hoodie|crown|helmet|suit|robe|sweater|uniform'], ['Shoes and bags', 'shoe|shoes|boot|boots|sandal|trainer|trainers|slipper|heel|bag|handbag|backpack|purse|suitcase|wallet|umbrella|glasses|sunglasses|ring|necklace|watch|lipstick|briefcase|luggage|goggles'],
  ['Music', 'guitar|piano|violin|drum|trumpet|flute|saxophone|harp|cello|accordion|banjo|xylophone|maracas|tambourine|musical note|music|clarinet|bell|harmonica|trombone|ukulele'], ['Balls and sport', 'ball|football|basketball|tennis|golf|baseball|bat|racket|skateboard|bicycle kick|goal|surfboard|ski|skis|trophy|medal|boxing|bowling|hockey|cricket bat|dart|darts|skates|sled|frisbee|kite|swimming|running|rugby|volleyball|badminton|bow and arrow|fishing'], ['Toys and games', 'toy|doll|teddy|teddy bear|puzzle|dice|die|yo-yo|balloon|balloons|kite|top|blocks|chess|jigsaw|rattle|slide|swing|seesaw|carousel|video game|game'],
  ['Cars and trucks', 'car|truck|lorry|van|bus|taxi|tractor|ambulance|fire engine|jeep|pickup|minibus|police car|racing car|automobile|digger|bulldozer|crane'], ['Bikes and trains', 'bicycle|motorcycle|scooter|train|tram|locomotive|bike|railway|monorail|metro|skateboard|wheelchair|rickshaw|cable car'], ['Boats and planes', 'boat|ship|sailboat|yacht|canoe|ferry|submarine|anchor|plane|aeroplane|airplane|helicopter|rocket|balloon|glider|kayak|raft|parachute|hot air balloon|jet|gondola|paddle|speedboat'],
  ['Houses and towns', 'house|castle|church|tower|bridge|barn|hut|cottage|tent|school|shop|hotel|hospital|factory|temple|mosque|windmill|lighthouse|skyscraper|building|palace|office|bank|store|post office|synagogue|shrine|station|stadium|museum|cabin|igloo|villa|chapel|cathedral|monument|statue|fountain'], ['Mountains and sea', 'mountain|volcano|island|beach|waterfall|river|lake|cave|cliff|desert|hill|ocean|sea|valley|canyon|glacier|pond|wave|waves|forest|coast|dune|dunes|iceberg|field|meadow'], ['Sky and weather', 'sun|moon|star|stars|cloud|rainbow|snowflake|lightning|rain|storm|snow|snowman|wind|tornado|sunset|sunrise|comet|planet|galaxy|earth|saturn|night|crescent|sky|umbrella with rain|fog|droplet'],
  ['Faces', 'face|smile|smiling|eyes|mouth|nose|ear|lips|tongue|grinning'], ['Hands and body', 'hand|hands|foot|feet|finger|arm|leg|heart|brain|bone|tooth|skull|muscle|thumb|thumbs|fist|lungs|skeleton|eye|ribs|spine|knee|palm|palms'], ['People at work', 'doctor|nurse|teacher|farmer|chef|cook|builder|police officer|firefighter|pilot|artist|scientist|mechanic|judge|singer|dancer|sailor|soldier|knight|king|queen|prince|princess|astronaut|detective|guard|waiter|worker|technologist|student|postman|baker|plumber|carpenter'], ['People', 'man|woman|boy|girl|baby|person|people|family|child|couple|old man|old woman|children|men|women'],
  ['Hearts and love', 'heart|hearts|love|kiss|valentine|cupid'], ['Parties and holidays', 'birthday|party|gift|present|christmas|santa|wreath|firework|fireworks|cracker|confetti|easter|halloween|jack-o-lantern|lantern|bunting|stocking|bauble|ribbon|bow|mistletoe'], ['Shapes', 'circle|square|triangle|star|diamond|hexagon|pentagon|oval|rectangle|cube|sphere|cone|cylinder|pyramid|spiral|cross|polygon|octagon|heart']
].map(([n, w]) => [n, new RegExp(`(^|[^a-z])(${w})(s|es)?$`, 'i')]);
/* words that say what a thing is like, not what it is */
const PLAIN = new Set(`a an the of and with in on at to from for by as or its his her out up down over under near no not into off two three four five six one common great happy merry you your you're my we we're i so soon day days year years best more most much hello just let let's get all is red pink orange golden green teal blue purple violet peach yellow white black brown grey gray silver gold lilac cream crimson turquoise lime navy scarlet pale dark light bright big small little tiny large long short tall wide thin happy sad silly shy cool smiling winking laughing sleeping sleepy surprised grumpy angry cheeky lovestruck sparkling shining starry striped spotty checked flowery zigzag banded two-tone starry-eyed old young new good simple plain part sitting standing walking running flying lying perched front side view looking left right upper lower top`.split(' '));
const LINK = /^(a|an|the|of|and|with|in|on|at|to|from|for|by|as|or|under|over|out|against|who|when|that|wearing|made|having|holding|riding|is|are)$/, NUM = /^[\d.]+$/;
/* every run of words in a name that could be what the drawing is of. head: the thing itself comes at the end of it */
const pieces = n => {
  const out = []; n.split(/[,:;()]|\s[–—]\s/).forEach((c, ci) => {
    const W = c.match(/[\p{L}\p{N}#][\p{L}\p{N}.'’\-/&]*/gu) || [], lo = W.map(x => x.toLowerCase().replace(/’/g, "'")), end = i => i === W.length || LINK.test(lo[i]) || (NUM.test(lo[i]) && i === W.length - 1);
    for (let a = 0; a < W.length; a++) for (let b = a + 1; b <= Math.min(W.length, a + 6); b++) { if (LINK.test(lo[a]) || LINK.test(lo[b - 1]) || (NUM.test(lo[b - 1]) && b - a > 1) || (NUM.test(lo[b - 1]) && b < W.length)) continue; out.push({ k: lo.slice(a, b).join(' '), s: W.slice(a, b).join(' '), n: b - a, plain: lo.slice(a, b).every(x => PLAIN.has(x) || LINK.test(x) || NUM.test(x)), first: ci === 0, head: end(b) }); }
  }); return out;
};
/* the thing itself: "Red fox, standing" is a fox and "Rhinoceros beetle" is a beetle */
const thing = n => { const c = n.split(/[,:;()]|\s[–—]\s/)[0].replace(/^(portrait|close-up|picture) of (a|an|the)? ?/i, '').replace(/\s+\d+$/, ''), W = c.split(/\s+/), i = W.findIndex((w, j) => j && LINK.test(w.toLowerCase())); return (i > 0 ? W.slice(0, i) : W).join(' '); };
const upper = s => s ? s[0].toUpperCase() + s.slice(1) : s;
/* the longest word wins: a sea lion is a seal, not a lion, and a prairie dog is not a dog */
const kindOf = n => { let best = null, len = 0; for (const t of KINDS) { const m = t[1].exec(n); if (m && m[2].length > len) { best = t; len = m[2].length; } } return best; };
/* what every name in a set repeats says nothing: "classic plush" at the end of 500 names, or the pet names in "Sir Blowout the lion" */
const plainly = items => {
  const first = f => f.n.split(/, /)[0].trim(), named = items.filter(f => /\S the \S/.test(first(f))).length > items.length * .7; let L = items.map(f => { const h = first(f); return named ? h.replace(/^.*?\S the (?=\S)/, '') + f.n.trim().slice(h.length) : f.n.trim(); });
  for (let i = 0; i < 3; i++) { const c = new Map(); L.forEach(n => { const m = /\S (\S+)$/.exec(n.split(/, /)[0]); if (m) c.set(m[1], (c.get(m[1]) || 0) + 1); }); const w = [...c].find(([w, n]) => n > L.length * .85 && !NUM.test(w)); if (!w || L.some(n => new RegExp('\\d ' + w[0].replace(/[^\w]/g, '\\$&') + '$').test(n.split(/, /)[0]))) break; L = L.map(n => { const h = n.split(/, /)[0]; return h.endsWith(' ' + w[0]) ? h.slice(0, -w[0].length - 1) + n.slice(h.length) : n; }); }
  return new Map(items.map((f, i) => [f, L[i]]));
};
function split(items, deep = 0, said = plainly(items)) {
  const N = items.length; if (N <= 12) return null; const name = f => said.get(f);
  const P = items.map(f => { const m = new Map(); pieces(name(f)).forEach(x => { const o = m.get(x.k); if (!o) m.set(x.k, x); }); return m; }), many = new Map(); P.forEach(m => m.forEach((_, k) => many.set(k, (many.get(k) || 0) + 1)));
  const top = N * .5, use = (x, min = 3) => !x.plain && many.get(x.k) >= min && many.get(x.k) <= top;
  /* 1. neighbours that share a subject: the drawings were made subject by subject */
  const cost = new Float64Array(N + 1).fill(1e9), back = Array(N + 1); cost[N] = 0;
  const run = Array(N); for (let i = N - 1; i >= 0; i--) { run[i] = new Map(); P[i].forEach((x, k) => { if (use(x)) run[i].set(k, 1 + (i + 1 < N && run[i + 1].get(k) || 0)); }); }
  for (let i = N - 1; i >= 0; i--) { cost[i] = cost[i + 1] + .42; back[i] = null; run[i].forEach((L, k) => { if (L < 3) return; const x = P[i].get(k), c = cost[i + L] + 1 - .02 * x.n - (x.first ? .05 : 0) - (x.head ? .04 : 0); if (c < cost[i] - 1e-9) { cost[i] = c; back[i] = [L, k]; } }); }
  let out = [], rest = []; for (let i = 0; i < N;) { if (back[i]) { const [L, k] = back[i]; out.push({ at: i, n: P[i].get(k).s, k, L: items.slice(i, i + L) }); i += L; } else { rest.push(i); i++; } }
  { const seen = new Map(); out = out.filter(g => { const o = seen.get(g.k); if (o) { o.L.push(...g.L); return false; } seen.set(g.k, g); return true; }); rest = rest.filter(i => { for (const g of out) if (P[i].has(g.k) && g.L.length < 40) { g.L.push(items[i]); return false; } return true; }); }
  /* 2. things of one kind, where most of them are of a kind that is known here */
  const kinds = (share, least) => { if (rest.length > 12) { const by = new Map(), was = rest.length; rest.forEach(i => { const t = kindOf(thing(name(items[i]))); if (t) (by.get(t[0]) || by.set(t[0], []).get(t[0])).push(i); }); const good = [...by].filter(([, L]) => L.length > 2), sum = good.reduce((n, [, L]) => n + L.length, 0); if (good.length >= least && sum >= was * share) good.forEach(([n, L]) => { out.push({ at: L[0], n, k: n, L: L.map(i => items[i]), theme: 1 }); rest = rest.filter(i => !L.includes(i)); }); } }; kinds(.6, 3);
  /* 3. the same subject here and there */
  for (;;) { if (rest.length < 6) break; const c = new Map(); rest.forEach(i => P[i].forEach((x, k) => { if (use(x)) { const o = c.get(k) || c.set(k, { n: 0, h: 0, x, i }).get(k); o.n++; if (x.head) o.h++; } })); let best = null, bs = 0; c.forEach((o, k) => { if (o.n < 3 || o.h < o.n * .6) return; const s = Math.min(o.n, 16) + o.x.n * .3 + (o.x.first ? .4 : 0); if (s > bs) { bs = s; best = [k, o]; } }); if (!best || bs < 4) break; const [k, o] = best, L = rest.filter(i => P[i].has(k)); out.push({ at: L[0], n: o.x.s, k, L: L.map(i => items[i]) }); rest = rest.filter(i => !P[i].has(k)); }
  kinds(.5, 2);
  /* 4. whatever is left, a dozen at a time */
  if (rest.length && new Set(rest.map(i => thing(name(items[i])))).size < 3 && rest.length > 5) { out.push({ at: rest[0], n: thing(name(items[rest[0]])), k: '~', L: rest.map(i => items[i]) }); rest = []; }
  if (rest.length) { const each = Math.ceil(rest.length / Math.max(1, Math.ceil(rest.length / 12))); for (let a = 0; a < rest.length; a += each) { const L = rest.slice(a, a + each).map(i => items[i]); out.push({ at: rest[a], n: null, L }); } }
  /* 5. a very big group is split once more */
  if (deep < 2) out = out.flatMap(g => { if (g.L.length <= 40) return [g]; const S = split(g.L, deep + 1, said); if (!S || S.length < 2 || S.length > g.L.length / 3 || S.filter(s => !s.n).length > S.length * .4) return [g]; return S.map((s, j) => ({ ...s, at: g.at + j / 1000, n: s.n && (s.n.toLowerCase().includes(g.k || '~') ? s.n : `${g.n}: ${s.n.toLowerCase()}`), of: g.n })); });
  const list = L => { const T = [...new Set(L.map(f => upper(thing(name(f)))))], N = T.length > 2 ? T : [...new Set(L.map(f => upper((name(f).split(/, /)[1] || name(f)).replace(/\s+\d+$/, ''))))]; let s = N[0], i = 1; while (i < N.length && i < 3 && (s + N[i]).length < 40) s += ', ' + N[i++]; return i < N.length ? s + ' and more' : s.replace(/, ([^,]*)$/, ' and $1'); };
  if (!deep) out.forEach(g => { g.n = g.n ? upper(g.n) : list(g.L); });
  return out.sort((a, b) => a.at - b.at);
}

/* ---------- what is on the page. kit is what harmony.js lends: its helpers, its lists and the way into a lesson ---------- */
function start(kit) {
  const { $, crew, SHELF, MINE, esc } = kit, box = $('quick'), kept = new Map(), made = new Map(), few = Math.min(screen.width, screen.height) < 700; let rows = [], now = null, wide = 6, two = true, spot = null, last = null;
  const num = n => n.toLocaleString('en-US'), count = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`, label = g => { const t = SHELF[g.t].name, s = g.s || g.g; return upper(s.startsWith(t + ': ') ? s.slice(t.length + 2) : s); };
  const topics = () => { const at = new Map(SHELF.map((t, i) => [t.name, i])), T = TOPICS.map(([n, L]) => [n, L.split('|').filter(x => at.has(x)).map(x => { const i = at.get(x); at.delete(x); return i; })]).filter(([, L]) => L.length); SHELF.forEach(t => t.cover || at.delete(t.name)); /* the visitor's own pictures and favorites are under Make your own */ if (at.size) T.push(['More drawings', [...at.values()]]); return T; };
  const order = () => topics().flatMap(([, L]) => L);

  /* ---- pictures: only for the rows on the screen and just around it ---- */
  const see = new IntersectionObserver(E => E.forEach(e => { const r = e.target; r.y = BIG.len(e.boundingClientRect.top + scrollY); e.isIntersecting ? fill(r) : drain(r); }), { rootMargin: '500px 0px' });
  const rank = r => () => Math.abs(r.y - BIG.len(scrollY) - BIG.h / 2) / 100;
  const keep = (id, c) => { kept.delete(id); kept.set(id, c); if (kept.size > (few ? 150 : 420)) kept.delete(kept.keys().next().value); };
  function fill(r) {
    r.on = true; r.querySelectorAll('[data-i]').forEach(b => { if (b.job || b.querySelector('canvas')) return; const f = b.f = r.L[b.dataset.i], had = kept.get(f.id); if (had && !had.isConnected) { keep(f.id, had); b.append(had); return; }
      const was = kit.tone(), w = Math.max(60, Math.round((b.clientWidth || 100) * BIG.small())), job = b.job = kit.thumb(f, w, w, rank(r)); job.then(p => { b.job = null; if (was !== kit.tone()) return; const c = kit.canvas(p); if (!f.own) keep(f.id, c); if (r.on && b.isConnected) b.append(c); }, () => { b.job = null; }); });
  }
  const drain = r => { r.on = false; r.querySelectorAll('[data-i]').forEach(b => { b.job?.drop?.(); b.job = null; b.querySelectorAll('canvas').forEach(c => c.remove()); }); };
  const wipe = () => { rows.forEach(r => { see.unobserve(r); drain(r); }); rows = []; };

  /* ---- one small group: its name, how many there are, and one line of pictures. The rest of a big group folds out ---- */
  const cell = (f, i) => `<button data-i="${i}" class="qc${kit.keysOf(f).every(k => kit.done.has(k)) ? ' ok' : ''}${kit.item()?.id === f.id ? ' here' : ''}${kit.favs?.has(f.id) ? ' fav' : ''}${kit.chosen?.has(f.id) ? ' pick' : ''}" aria-label="${esc(f.n)}" title="${esc(f.n)}"></button>`;
  function deal(r) {
    const n = r.L.length, show = r.out ? Math.min(n, r.out) : n <= wide ? n : wide - 1, left = n - show, s = r.lastChild; r.classList.toggle('out', !!r.out); P = Array.from({ length: show }, (_, i) => left && r.wide ? Math.floor(i * n / show) : i); /* the line of a closed group shows some from all through it, not only its first few */ s.innerHTML = P.map(i => cell(r.L[i], i)).join('') + (left ? `<button class="qmore" aria-label="Show ${num(left)} more: ${esc(r.name)}">${num(left)}<small>more</small></button>` : ''); s.querySelectorAll('.qc').forEach((b, i) => { b.f = r.L[P[i]]; }); r.querySelector('.qless').hidden = !r.out || n <= wide;
  }
  function row(name, L, sub = '', out = 0, wide = false) {
    const r = document.createElement('section'); r.className = 'qg'; r.L = L; r.name = name; r.out = out; r.wide = wide && !out; r.setAttribute('aria-label', name); r.innerHTML = `<h4><span>${esc(name)}</span> <small>${num(L.length)}${sub ? ` in ${esc(sub)}` : ''}</small><button class="btn qless" hidden>Show fewer</button><i aria-hidden="true"></i></h4><div class="qs"></div>`; deal(r); rows.push(r); return r;
  }
  const heading = (n, c) => { const h = document.createElement('h3'); h.className = 'qpart'; h.tabIndex = -1; h.innerHTML = `${esc(n)} <small>${num(c)}</small>`; return h; };

  /* ---- the front page: all categories, a line for each topic ---- */
  function front() {
    const own = [...$('tiles').querySelectorAll('button[data-t]')].filter(b => !/^\d+$/.test(b.dataset.t)), tile = (img, n, c, k) => `<button ${k}><img src="${img}" alt="" loading="lazy" decoding="async"><span><b>${n}</b>${c ? ` <small>${c}</small>` : ''}</span></button>`;
    box.innerHTML = '<div class="qindex">' + topics().map(([n, L]) => `<section><h3>${n}</h3><div>${L.map(i => tile('built/' + SHELF[i].cover, SHELF[i].name, num(SHELF[i].n), `data-c="${i}"`)).join('')}</div></section>`).join('') + (own.length ? `<section><h3>Make your own</h3><div>${own.map((b, i) => tile(b.querySelector('img')?.getAttribute('src') || '', esc(b.querySelector('b')?.textContent || ''), '', `data-own="${i}"`)).join('')}</div></section>` : '') + '</div>'; box.own = own;
    $('pick').textContent = 'Quick Gallery'; $('prog').textContent = `${SHELF.filter(t => t.cover).length} categories. Inside, the drawings come in small groups.`;
  }
  /* ---- one category in small groups ---- */
  const groupsOf = (L, whole) => { const key = whole && L.length ? `${L[0].t}:${L.length}:${L[0].id}` : ''; if (key && made.has(key)) return made.get(key); const by = new Map(); L.forEach(f => (by.get(f.g) || by.set(f.g, []).get(f.g)).push(f)); const P = [...by].map(([g, L]) => { const name = label(kit.G()[g]); let S = split(L); if (!S || S.length < 2) S = [{ n: name, L }]; return { name, L, S }; }); if (key) { made.set(key, P); if (made.size > 12) made.delete(made.keys().next().value); } return P; };
  function category({ L, pack, q, lv }) {
    const P = q ? groupsOf(L).map(p => ({ ...p, S: [{ n: p.name, L: p.L }] })) : groupsOf(L, !lv), n = P.reduce((a, p) => a + p.S.length, 0), parts = P.length > 1 && n >= P.length * 2, out = document.createDocumentFragment(); let grid, jump;
    const fresh = () => { grid = document.createElement('div'); grid.className = 'qgrid'; out.append(grid); };
    if (P.length > 1 && !q && n > 12 && parts) { jump = document.createElement('nav'); jump.className = 'qjump'; jump.setAttribute('aria-label', 'Jump to a part'); jump.innerHTML = P.map((p, i) => `<button data-j="${i}"><span data-i="${i}"></span><b>${esc(p.name)}</b></button>`).join(''); jump.L = P.map(p => p.L[0]); rows.push(jump); out.append(jump); }
    if (!parts) fresh(); P.forEach((p, i) => { if (parts) { const h = heading(p.name, p.L.length); h.dataset.at = i; out.append(h); fresh(); } p.S.forEach(s => grid.append(row(s.n, s.L, !parts && p.S.length > 1 ? p.name : '', n === 1 ? 60 : 0, !q))); });
    if (!q && !lv && pack !== MINE) { const O = order(), at = O.indexOf(pack), next = O[(at + 1) % O.length], b = document.createElement('div'); b.className = 'qend'; b.innerHTML = `<button data-c="${next}"><img src="built/${SHELF[next].cover}" alt="" loading="lazy"><span><small>Next category</small><b>${SHELF[next].name}</b></span></button>`; out.append(b); }
    box.replaceChildren(out); return n;
  }
  /* ---- a search or a difficulty over everything: one small group for each category, the best match first ---- */
  function everywhere({ L }) { const by = new Map(); L.forEach(f => (by.get(f.t) || by.set(f.t, []).get(f.t)).push(f)); const g = document.createElement('div'); g.className = 'qgrid'; by.forEach((L, t) => g.append(row(SHELF[t].name, L, '', by.size === 1 ? 60 : 0))); box.replaceChildren(g); return by.size; }

  const measure = () => { const W = box.clientWidth || $('gallery').clientWidth; two = W >= 980; const w = two ? (W - 48) / 2 : W, v = Math.max(4, Math.min(8, Math.floor((w + 8) / (W < 560 ? 71 : 104)))), was = wide; wide = v; box.style.setProperty('--n', v); box.classList.toggle('two', two); return v !== was; };
  function show(v) {
    now = v; wipe(); last = null; measure(); if (v.front) { front(); return; }
    if (!v.L.length) { box.replaceChildren(); return; }
    const one = v.pack >= 0 && v.L[0].t === v.pack, n = one ? category(v) : everywhere(v); /* favorites come from everywhere */ if (!v.near) $('prog').textContent += ` in ${count(n, one ? 'small group' : 'category').replace('categorys', 'categories')}`; rows.forEach(r => see.observe(r));
  }
  addEventListener('resize', () => { if (now && !box.hidden && measure() && !now.front) rows.forEach(r => { if (r.L && r.className !== 'qjump') { drain(r); deal(r); see.unobserve(r); see.observe(r); } }); });

  /* ---- what the buttons do ---- */
  const say = b => { const r = b?.closest('.qg'); if (last && last !== r) last.querySelector('i').textContent = ''; last = r; if (r) r.querySelector('i').textContent = b.dataset.i ? r.L[b.dataset.i].n : ''; };
  box.addEventListener('pointerover', e => say(e.target.closest?.('.qc'))); box.addEventListener('focusin', e => say(e.target.closest?.('.qc'))); box.addEventListener('pointerleave', () => say(null));
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const r = b.closest('.qg'), d = b.dataset;
    if (d.c) return kit.enter(+d.c); if (d.own) return box.own[d.own]?.click();
    if (d.j) { const h = box.querySelector(`[data-at="${d.j}"]`); h.scrollIntoView(); h.focus({ preventScroll: true }); return; }
    if (b.classList.contains('qmore')) { const at = r.querySelectorAll('.qc').length; r.wide = false; r.out = (r.out || 0) + 60; drain(r); deal(r); fill(r); r.querySelectorAll('.qc')[at]?.focus({ preventScroll: true }); return; }
    if (b.classList.contains('qless')) { r.wide = !now.q && now.pack >= 0; r.out = 0; drain(r); deal(r); fill(r); if (BIG.len(r.getBoundingClientRect().top) < 80) r.scrollIntoView(); r.querySelector('.qmore')?.focus({ preventScroll: true }); return; }
    if (d.i && kit.choosing?.()) { kit.take(r.L[d.i]); marks(); return; }
    if (d.i) { spot = r; box.querySelector('.here')?.classList.remove('here'); b.classList.add('here'); kit.take(r.L[d.i]); }
  };
  /* finished, favorite, chosen for a picture, and the one that is open */
  function marks() { rows.forEach(r => r.classList.contains('qg') && r.querySelectorAll('.qc').forEach(b => { const f = b.f, on = (c, v) => b.classList.toggle(c, !!v); on('ok', kit.keysOf(f).every(k => kit.done.has(k))); on('here', kit.item()?.id === f.id); on('fav', kit.favs?.has(f.id)); on('pick', kit.chosen?.has(f.id)); })); }
  let busy = false; new MutationObserver(() => { const c = document.body.classList.contains('choosing'); if (c !== busy) { busy = c; marks(); } }).observe(document.body, { attributeFilter: ['class'] }); box.addEventListener('keydown', e => { if (e.key === 'f') setTimeout(marks); });
  /* back from a lesson to the same small group */
  return { forget() { kept.clear(); }, show, hide() { now = null; wipe(); box.replaceChildren(); spot = null; }, back() { if (!spot?.isConnected) return false; marks(); spot.scrollIntoView({ block: 'center' }); spot.querySelector('.here')?.focus({ preventScroll: true }); return true; }, marks };
}
return { split, TOPICS, start };
})();
if (typeof module === 'object') module.exports = QUICK;
