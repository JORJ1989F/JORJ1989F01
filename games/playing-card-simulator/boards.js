/* One hundred tables. Each surface is a formula evaluated by the graphics
   card: colour, height and roughness for every point, in centimetres, baked
   once into large textures. A row is
   [name, group, family, 'four colours', [four numbers], frame].
   Frames: p = padded rail (leather colour, trim), w = raised wood rim,
   m = metal rim, b = the surface's own rounded edge. */
const P_BLACK = 'p #17181a #4a2a17', P_BROWN = 'p #4a2716 #2c170c', P_OX = 'p #4d1219 #6b4222', P_TAN = 'p #8a5a30 #3a1f10', P_NAVY = 'p #141d33 #8a6a3a', P_GREY = 'p #33363b #8d9096', P_CREAM = 'p #cfc3a8 #5a3820';
const W_WALNUT = 'w #5c3a22 #2f1a0d', W_OAK = 'w #b98a52 #7d5428', W_CHERRY = 'w #8c4322 #4e1f0e', W_EBONY = 'w #2c2420 #0f0b09', W_ASH = 'w #d8c19a #a8865a', M_BRASS = 'm #b8924e #6b4f22', M_STEEL = 'm #a9adb3 #5b5f66', M_BLACK = 'm #2a2b2e #0e0f10', EDGE = 'b';
const BOARDS = [
  ['Casino green', 'Felt', 'felt', '#0b5a3c #d8c27a #083f2b #ffffff', [3, 0, 0, 0], P_BROWN],
  ['Card room blue', 'Felt', 'felt', '#12427e #c9d6ea #0c2c57 #ffffff', [3, 0, 0, 0], P_BLACK],
  ['Burgundy lounge', 'Felt', 'felt', '#6c1328 #e0b978 #480a19 #ffffff', [3, 0, 0, 0], P_OX],
  ['Charcoal', 'Felt', 'felt', '#33363b #9aa0a8 #1f2124 #ffffff', [3, 0, 0, 0], P_GREY],
  ['Royal purple', 'Felt', 'felt', '#40206e #d6b96a #2a134b #ffffff', [3, 0, 0, 0], P_BLACK],
  ['Ivory baize', 'Felt', 'felt', '#cfc4a6 #7a5a30 #b5a884 #ffffff', [3, 0, 0, 0], P_BROWN],
  ['Speed cloth', 'Felt', 'felt', '#0d4b86 #0a3a69 #07284b #ffffff', [2, 0, 0, 0], P_BLACK],
  ['Red speed cloth', 'Felt', 'felt', '#8d1420 #6f0e18 #4d0810 #ffffff', [2, 0, 0, 0], P_BLACK],
  ['Green damask', 'Felt', 'felt', '#0d5138 #176a4b #07301f #ffffff', [1, 0, 0, 0], P_BROWN],
  ['Gold damask', 'Felt', 'felt', '#8a6420 #b28a3c #5e4212 #ffffff', [1, 0, 0, 0], P_OX],
  ['Club stripe', 'Felt', 'felt', '#16392f #1f4b3e #0c231c #ffffff', [4, 0, 0, 0], P_TAN],
  ['Teal tournament', 'Felt', 'felt', '#0a5d66 #e8c877 #063c42 #ffffff', [3, 0, 0, 0], P_CREAM],
  ['Black velvet', 'Felt', 'felt', '#17171b #b89a5a #08080a #ffffff', [0, 1, 0, 0], P_BLACK],
  ['Crimson velvet', 'Felt', 'felt', '#7d0c1c #d8b46a #43050e #ffffff', [0, 1, 0, 0], M_BRASS],
  ['Emerald velvet', 'Felt', 'felt', '#07563c #d8b46a #03291c #ffffff', [0, 1, 0, 0], M_BRASS],
  ['Midnight velvet', 'Felt', 'felt', '#141c4e #b9c2e8 #090d2a #ffffff', [0, 1, 0, 0], P_NAVY],

  ['Walnut slab', 'Wood', 'wood', '#3a2013 #7a5034 #000000 #000000', [0, .34, .5, 1], EDGE, 'veneer'],
  ['Black walnut planks', 'Wood', 'wood', '#2a190e #664329 #000000 #000000', [13, .42, .4, 2], W_WALNUT, 'veneer'],
  ['Golden oak', 'Wood', 'wood', '#8d5c2a #cf9a58 #000000 #000000', [0, .5, .45, 3], W_OAK, 'oak'],
  ['Smoked oak', 'Wood', 'wood', '#3a2a1b #7b6041 #000000 #000000', [14, .5, .2, 4], W_WALNUT, 'oak'],
  ['Mahogany', 'Wood', 'wood', '#3b150d #85402a #000000 #000000', [0, .28, .8, 5], W_CHERRY, 'veneer'],
  ['American cherry', 'Wood', 'wood', '#7c3c1c #bb7441 #000000 #000000', [16, .3, .6, 6], W_CHERRY, 'ash'],
  ['Birdseye maple', 'Wood', 'wood', '#c99c62 #ecd0a0 #8c6434 #000000', [0, .22, .7, 7], W_ASH, 'ash'],
  ['Macassar ebony', 'Wood', 'wood', '#17100c #6b4a32 #000000 #000000', [0, .95, .9, 8], W_EBONY],
  ['Zebrawood', 'Wood', 'wood', '#5a3718 #cfa066 #000000 #000000', [0, 1.25, .5, 9], W_WALNUT, 'ash'],
  ['Teak deck', 'Wood', 'wood', '#85512a #c18a52 #17120d #000000', [7, .5, .1, 10], M_BRASS, 'veneer'],
  ['Rosewood', 'Wood', 'wood', '#260d09 #74352a #000000 #000000', [0, .6, .9, 11], W_EBONY, 'veneer'],
  ['Reclaimed barn wood', 'Wood', 'wood', '#1a1511 #a89a88 #3b332b #000000', [0, .6, 0, 21], W_ASH, 'barn'],
  ['Whitewashed pine', 'Wood', 'wood', '#c0b39d #efe8dc #a08a6a #000000', [14, .3, 0, 13], W_ASH, 'pale'],
  ['Cedar', 'Wood', 'wood', '#8a4324 #cc8757 #000000 #000000', [12, .36, .25, 14], W_CHERRY, 'oak'],
  ['Ash grey boards', 'Wood', 'wood', '#767269 #bdb9af #000000 #000000', [18, .55, .25, 15], M_STEEL, 'pale'],
  ['Charred timber', 'Wood', 'wood', '#0d0c0c #2f2c2b #000000 #000000', [13, .7, .2, 16], M_BLACK],

  ['Oak herringbone', 'Parquet', 'parquet', '#8a5c2b #cf9f64 #6b4520 #000000', [0, 5, .5, 1], W_OAK, 'ash'],
  ['Walnut herringbone', 'Parquet', 'parquet', '#301b0e #70472a #1d1008 #000000', [0, 5, .7, 2], W_WALNUT, 'veneer'],
  ['Basket weave', 'Parquet', 'parquet', '#7c4922 #bd864d #4a2a12 #000000', [1, 12, .5, 3], W_CHERRY, 'ash'],
  ['Butcher block', 'Parquet', 'parquet', '#a8753d #dcb37a #6b4520 #000000', [2, 4.4, .35, 4], EDGE, 'oak'],
  ['End grain', 'Parquet', 'parquet', '#8d5a2c #cb9a5e #4a2c14 #000000', [5, 5.5, .35, 5], EDGE],
  ['Chessboard', 'Parquet', 'parquet', '#341b0f #6a3f22 #d4ac72 #f0d4a4', [3, 7, .9, 6], W_WALNUT, 'ash'],
  ['Inlaid diamonds', 'Parquet', 'parquet', '#5f2c15 #a2572e #2a160c #d8b070', [4, 12, .9, 7], W_EBONY, 'veneer'],

  ['Carrara', 'Marble', 'marble', '#f1f1ef #dcdfe1 #8b9196 #8b9196', [.045, 5, .75, 1], EDGE],
  ['Calacatta gold', 'Marble', 'marble', '#f5f2ec #e6e0d4 #8a8c8e #b98a3c', [.04, 4, .7, 2], M_BRASS],
  ['Nero Marquina', 'Marble', 'marble', '#0e0f11 #1a1b1e #e9e9e6 #c9c9c4', [.05, 9, .95, 3], M_STEEL],
  ['Verde Guatemala', 'Marble', 'marble', '#0e3a2b #1d5b45 #a8cdb8 #07211a', [.07, 6, .7, 4], M_BRASS],
  ['Rosso Levanto', 'Marble', 'marble', '#5a1a1c #7d2c2b #e0cfc4 #2a0c0f', [.06, 6, .85, 5], M_BRASS],
  ['Emperador', 'Marble', 'marble', '#4a2f20 #6a4630 #d9bf9c #2c1a10', [.07, 8, .8, 6], W_WALNUT],
  ['Blue sodalite', 'Marble', 'marble', '#142a66 #2b4b96 #d6dcea #0b1637', [.08, 5, .65, 7], M_STEEL],
  ['Rose quartzite', 'Marble', 'marble', '#e2bdb4 #efd6cd #a8665e #f8ece6', [.05, 4, .6, 8], M_BRASS],
  ['Portoro', 'Marble', 'marble', '#100e0c #1e1a15 #c49a45 #ece4d2', [.045, 7, .95, 9], M_BRASS],
  ['Green onyx', 'Marble', 'marble', '#6f9c6a #b9d29a #e8ecd0 #3e6b46', [.035, 3, .6, 10], M_BRASS],
  ['Honey onyx', 'Marble', 'marble', '#c98a3a #ecc47c #f8e6c0 #8a5218', [.035, 3, .65, 11], M_BRASS],
  ['Grey Pietra', 'Marble', 'marble', '#43464a #565a5f #d4d6d8 #2c2e31', [.045, 9, .8, 12], M_BLACK],

  ['Black galaxy granite', 'Stone', 'granite', '#0c0d0f #1b1d20 #c79a5a #e8e2d4', [7, .2, 0, 1], M_STEEL],
  ['Baltic brown granite', 'Stone', 'granite', '#4a342a #8a5f46 #17120f #b99a86', [1.3, 1, 0, 2], W_WALNUT],
  ['White granite', 'Stone', 'granite', '#d9d7d2 #b6b3ad #3a3a3c #f4f3f0', [3, 1, 0, 3], M_STEEL],
  ['Blue pearl', 'Stone', 'granite', '#1e2a3a #3f5a7c #0d1218 #a9c4e4', [1.8, 1, 0, 4], M_STEEL],
  ['Venetian terrazzo', 'Stone', 'terrazzo', '#e9e2d6 #b5533c #3f5d55 #d8a24a', [.62, 0, 0, 1], EDGE],
  ['Midnight terrazzo', 'Stone', 'terrazzo', '#23262b #d9d4c8 #b98a4a #6f8a96', [.7, 0, 0, 2], M_BRASS],
  ['Slate', 'Stone', 'stone', '#2b3136 #454d53 #5d666c #1b2023', [0, 0, 0, 1], W_WALNUT],
  ['Poured concrete', 'Stone', 'stone', '#7c7c78 #b1b1ab #6d6d69 #c4c4bf', [1, 0, 0, 2], M_STEEL, 'concrete'],
  ['Sandstone', 'Stone', 'stone', '#c29a66 #dcbc8c #9a6f42 #ecd6ae', [2, 0, 0, 3], W_OAK],
  ['Travertine', 'Stone', 'stone', '#d3c2a2 #e6dac0 #a8926c #f2ead8', [3, 0, 0, 4], M_BRASS],
  ['Zen sand garden', 'Stone', 'sand', '#d9cdb4 #efe6d2 #55524c #b8aa8c', [0, 0, 0, 5], W_ASH],

  ['Cognac leather', 'Leather', 'leather', '#5f3820 #94603a #3a2012 #d8b48a', [5, 0, 0, 1], M_BRASS],
  ['Black leather', 'Leather', 'leather', '#17171a #2a2a2e #08080a #6a6a70', [5, 0, 0, 2], M_STEEL],
  ['Oxblood tufted', 'Leather', 'leather', '#561018 #7c1e28 #2c070c #c99a5a', [5, 1, 0, 3], W_WALNUT],
  ['Green writing desk', 'Leather', 'leather', '#15402f #205640 #0a241a #d6b25a', [6, 2, 0, 4], W_CHERRY],
  ['Saddle stitch', 'Leather', 'leather', '#7f5230 #b0794a #543018 #f0e0c0', [4, 3, 0, 5], W_WALNUT],
  ['Navy tufted', 'Leather', 'leather', '#16213f #26355c #0a1022 #b9c2d8', [5, 1, 0, 6], M_BRASS],
  ['Distressed hide', 'Leather', 'leather', '#6a4a32 #94704e #3a2517 #c0a080', [3, 0, 1, 7], W_WALNUT],
  ['Alligator', 'Leather', 'leather', '#20301f #3c5236 #0e160d #8aa070', [.9, 4, 0, 8], M_BRASS],

  ['Natural linen', 'Fabric', 'weave', '#a89a7c #d9cdb2 #e6dcc4 #8a7a58', [0, 11, 0, 1], W_OAK, 'wool'],
  ['Indigo denim', 'Fabric', 'weave', '#27406b #b9c6d8 #16263f #3d5c8c', [1, 12, 0, 2], W_ASH],
  ['Red tartan', 'Fabric', 'weave', '#9c1822 #10312a #f0c848 #14204a', [2, 9, 13, 3], W_WALNUT],
  ['Blue tartan', 'Fabric', 'weave', '#1c3566 #0f4a3c #e8e4d4 #a01c28', [2, 9, 15, 4], W_OAK],
  ['Picnic gingham', 'Fabric', 'weave', '#c41e2c #f6f2ea #c41e2c #f6f2ea', [3, 9, 4.4, 5], W_ASH],
  ['Houndstooth tweed', 'Fabric', 'weave', '#1d1d1f #e6e0d2 #1d1d1f #e6e0d2', [4, 3.2, 0, 6], W_EBONY],
  ['Herringbone wool', 'Fabric', 'weave', '#4b5058 #9aa0a6 #30343a #c0c4c8', [5, 5, 0, 7], W_WALNUT],
  ['Persian rug', 'Fabric', 'rug', '#7a1620 #16244a #c9a45a #efe2c4', [0, 0, 0, 1], W_CHERRY],
  ['Kilim', 'Fabric', 'rug', '#a63a22 #1f4f5c #e0a83c #efe2c8', [2, 0, 0, 3], W_OAK],

  ['Brushed steel', 'Metal', 'metal', '#a3a8ae #c6cacf #7c8087 #ffffff', [0, 0, .32, 1], M_BLACK],
  ['Hammered copper', 'Metal', 'metal', '#b4653a #e0996a #6a3018 #ffffff', [2, 0, .3, 2], W_WALNUT],
  ['Aged brass', 'Metal', 'metal', '#a8843c #d4b064 #5a4418 #6a8a70', [3, .35, .38, 3], W_EBONY],
  ['Verdigris', 'Metal', 'metal', '#8a5a34 #b98656 #3f9482 #7cc4b0', [3, .8, .5, 4], W_WALNUT],
  ['Damascus steel', 'Metal', 'metal', '#6a7078 #b4bac0 #3c4046 #ffffff', [5, 0, .3, 5], M_BLACK],
  ['Gunmetal plate', 'Metal', 'metal', '#3a3e44 #565b62 #24272b #ffffff', [4, 0, .4, 6], M_STEEL],
  ['Carbon fibre', 'Metal', 'carbon', '#0f1012 #33363a #000000 #ffffff', [3.2, 0, 0, 7], M_BLACK],

  ['Delft tile', 'Tile', 'tile', '#f2f1ea #2c56a0 #c9c6ba #1b3a78', [0, 10, 0, 1], W_OAK],
  ['Moroccan zellige', 'Tile', 'tile', '#12617a #1f8a94 #e9dfc6 #0b4354', [1, 5, 0, 2], W_WALNUT],
  ['Hex marble', 'Tile', 'tile', '#ecebe7 #cfd1d3 #85888c #f8f8f6', [2, 4.4, 0, 3], M_BRASS],
  ['Roman mosaic', 'Tile', 'tile', '#e4d6b8 #8a3324 #6e6350 #2a5f73', [3, 1.3, 0, 4], W_OAK],
  ['Emerald subway', 'Tile', 'tile', '#0f5a41 #17795a #d8d2c2 #083626', [4, 5, 0, 5], M_BRASS],
  ['Penny rounds', 'Tile', 'tile', '#1b2a4a #32507e #d9d6cc #0e1830', [5, 2.2, 0, 6], M_STEEL],

  ['Blue river table', 'Resin', 'river', '#4c2a14 #a56d3c #0c4f8c #4fc3e8', [0, 0, 0, 1], EDGE, 'oak'],
  ['Emerald river table', 'Resin', 'river', '#342011 #7e502d #05513c #4fd6a0', [0, 0, 0, 2], EDGE, 'veneer'],
  ['Mother of pearl', 'Resin', 'resin', '#e9e4ea #c8e4e4 #f0cfdc #d4d0f0', [0, 0, 0, 3], M_BRASS],
  ['Deep space', 'Resin', 'resin', '#07060f #3a1c6c #1b5a9c #f2a8d8', [1, 0, 0, 4], M_BLACK],
  ['Blue agate', 'Resin', 'resin', '#0f3e7c #7fb6de #f3f6f8 #0a1f46', [2, 0, 0, 5], M_BRASS],
  ['Bamboo', 'Natural', 'organic', '#c0a052 #e2cc88 #8a6c2c #f2e4b4', [1, 3.2, 0, 1], W_ASH],
  ['Cork', 'Natural', 'organic', '#a87446 #cc9c68 #5e3a1e #e4c296', [0, 0, 0, 2], W_OAK],
  ['Tatami', 'Natural', 'organic', '#b3ae6a #cfca8c #1f3b34 #e6e2b4', [2, 0, 0, 3], W_EBONY],
  /* the table looks from PlaySomething! Beta */
  ['House green', 'PlaySomething', 'felt', '#1f7a4a #e6c877 #0e4d2e #ffffff', [3, 0, 0, 0], W_WALNUT],
  ['House oxblood', 'PlaySomething', 'felt', '#651420 #d8b46a #3a0a12 #ffffff', [3, 0, 0, 0], P_BROWN],
  ['Royal Blue', 'PlaySomething', 'felt', '#2450a8 #2b5cbd #10285c #ffffff', [4, 0, 0, 0], P_NAVY],
  ['Crimson Velvet look', 'PlaySomething', 'felt', '#a02535 #d8b46a #5a0f1c #ffffff', [0, 1, 0, 0], P_OX],
  ['Midnight', 'PlaySomething', 'felt', '#1d212c #3a4152 #0c0e15 #ffffff', [2, 0, 0, 0], P_BLACK],
  ['Vegas Gold', 'PlaySomething', 'felt', '#9a7020 #c4963a #5c3f0a #ffffff', [1, 0, 0, 0], M_BRASS],
  ['Purple Haze', 'PlaySomething', 'felt', '#6a35ac #b48ae0 #3a1873 #ffffff', [0, 1, 0, 0], P_BLACK],
  ['Ocean Teal', 'PlaySomething', 'felt', '#15868c #1d9aa0 #0b5560 #ffffff', [2, 0, 0, 0], P_CREAM],
  ['Wood Grain', 'PlaySomething', 'wood', '#5f3a17 #a87440 #000000 #000000', [12, .5, .55, 17], W_WALNUT, 'oak'],
  ['Neon Grid', 'PlaySomething', 'felt', '#0c1338 #25d8f0 #060a22 #ffffff', [5, 0, 0, 0], M_BLACK],
  ['Sunset Lounge', 'PlaySomething', 'felt', '#e8733c #a83358 #34143f #ffffff', [6, 0, 0, 0], P_BLACK]
].map(([n, g, f, c, a, fr, ph], id) => ({ id, n, g, f, c: c.split(' '), a, fr: fr.split(' '), ph: ph || (f === 'leather' && a[1] < 4 ? 'leather' : null) }));

/* how each family takes light: coat = lacquer, refl = mirror strength, sheen = cloth nap, metal */
const FINISH = {
  felt: { sheen: .35, nap: 1 }, weave: { sheen: .15, nap: .25 }, rug: { sheen: .2, nap: .5 }, leather: { coat: .12, refl: .1 }, sand: {}, stone: { refl: .05 }, organic: { coat: .08, refl: .08 }, carbon: { coat: 1, refl: .8 },
  wood: b => ({ coat: b.a[2] * .6, refl: b.a[2] * .75 }), parquet: b => ({ coat: b.a[2] * .6, refl: b.a[2] * .75 }), marble: { coat: .7, refl: 1 }, granite: { coat: .7, refl: .9 }, terrazzo: { coat: .45, refl: .6 }, metal: { metal: 1, refl: .55 }, tile: { coat: .6, refl: .6 }, river: { coat: .8, refl: .9 }, resin: { coat: 1, refl: 1 }
};
const finishOf = b => { const f = FINISH[b.f]; return Object.assign({ coat: 0, refl: 0, sheen: 0, nap: 0, metal: 0 }, typeof f === 'function' ? f(b) : f); };

const GLSL_BASE = `precision highp float;
uniform vec3 c1,c2,c3,c4;uniform vec4 a,tb;uniform float px;uniform vec4 reg;varying vec2 vU;
uniform sampler2D tC,tN;uniform vec4 pm,pa;uniform float gw;vec2 gN=vec2(0.);
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
mat2 rt(float t){float c=cos(t),s=sin(t);return mat2(c,-s,s,c);}
float fb(vec2 p){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*ns(p);p=rt(.62)*p*2.03+17.1;w*=.5;}return v;}
vec4 vo(vec2 p){vec2 n=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=n+g;}else if(d<d2)d2=d;}return vec4(d1,d2,h1(id+.5),h1(id+7.3));}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float ln(float d,float w){return 1.-smoothstep(w,w+px*1.6,abs(d));}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
/* a photographed surface. pm: used at all, centimetres and pixels of a tile, strength of its slopes; pa: its mean colour and contrast */
float lodP(){return max(0.,log2(px*pm.z/pm.y)-.4);}
vec3 tx(vec2 u){return textureLod(tC,u,lodP()).rgb;}
vec2 tn(vec2 u){return textureLod(tN,u,lodP()).rg*2.-1.;}
/* two pieces of it blend slowly into each other, so that no repeat shows. Gives the colour over its mean */
vec3 pho(vec2 p,float s){vec2 o=vec2(h1(vec2(s*7.1,3.7)),h1(vec2(s*5.3,9.1)))*9.,u=p/pm.y+o,v=vec2(.37-u.x*.93,u.y*.93+.31);float m=ss(.4,.6,fb(p*vec2(.04,.07)+s*3.+5.));if(pm.w>0.)gN+=mix(tn(u),tn(v)*vec2(-1.,1.),m)*pm.w;return mix(tx(u),tx(v),m)/pa.rgb;}
/* timber: growth rings bent by slow noise, fine fibres, open pores; grain runs along x */
vec3 timber(vec2 p,float s,vec3 A,vec3 C,float k,out float h){
 if(pm.x>.5){vec3 q=pho(p,s);float l=dot(q,vec3(.3,.5,.2)),fi=ns(p*vec2(1.1,38.)+s)*.5+ns(p*vec2(2.6,97.))*.5,po=ss(.68,.93,ns(p*vec2(1.3,46.)+7.))*ss(.35,.75,ns(p*vec2(.5,9.)+s));
  float x=(l-1.)*pa.a+(fi-.5)*.42+(fb(p*vec2(.03,.17)+s*11.)-.5)*.75;vec3 c=mix(A,C,clamp(.5+.5*x,0.,1.))*mix(vec3(1.),q/max(l,.05),.5);c*=1.-.13*po;h=-.0012*po+.0012*fi;return c;}
 p+=vec2(s*37.3,s*91.7);float w=fb(p*vec2(.03,.11))*7.+fb(p*vec2(.1,.7))*.8,q=(p.y*.55+w)*k*1.7,f=fract(q),rg=ss(0.,.74,f)*(1.-ss(.88,1.,f));
 float fi=ns(p*vec2(.9,31.))*.5+ns(p*vec2(2.1,83.))*.5,po=ss(.66,.92,ns(p*vec2(1.2,42.)+7.))*ss(.35,.75,ns(p*vec2(.45,8.)));
 vec3 c=mix(C,A,rg*.72+.28*fb(p*vec2(.05,.6)));c*=.82+.34*fi;c*=1.-.5*po;c*=.84+.32*fb(p*vec2(.06,.14)+3.);h=-.012*po+.004*fi;return c;}
`;
const GLSL_SURF = {
  felt: `float fi=0.;for(int i=0;i<5;i++){vec2 q=rt(float(i)*1.27+.4)*p;fi+=ns(q*vec2(4.,46.)+float(i)*19.);}fi/=5.;float pil=fb(p*9.);
   c=c1*(.66+.68*fi)*(.93+.14*pil);c=mix(c,c3,.22*ss(.45,.8,fb(p*.12)));c*=.96+.08*fb(p*.35);h=.016*fi+.006*pil;r=.96;
   if(a.y>.5){float nap=fb(p*vec2(.07,.12)+fb(p*.09)*2.);c*=mix(.84,1.2,ss(.3,.7,nap));h+=.012*nap;r=.9;}
   if(a.x>.5&&a.x<1.5){vec2 g=p/vec2(9.,12.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;f.y*=1.33;float t=atan(f.x,f.y),l=length(f);float m=ss(.02,-.01,l-(.2+.11*cos(4.*t)+.05*cos(8.*t)));m*=1.-ss(.012,-.006,abs(l-.14-.05*cos(4.*t))-.012);m+=ss(.02,-.01,abs(l-.47-.03*cos(6.*t))-.014);m+=ss(.01,-.01,l-.055);c=mix(c,c2*(.6+.8*fi),clamp(m,0.,1.)*.75);}
   if(a.x>1.5&&a.x<2.5){vec2 g=rt(.7854)*p/3.1;vec2 f=abs(fract(g)-.5);float e=min(.5-f.x,.5-f.y);c=mix(c,c2*(.6+.8*fi),.55*ss(.05,.02,e));vec2 q=(fract(g)-.5)*rt(-.7854)*4.4;float pk=mod(floor(g.x)+floor(g.y),2.);float d=pk<.5?abs(q.x)*1.35+abs(q.y)-.9:length(vec2(q.x,q.y+.12)-vec2(0.,sqrt(abs(q.x))*.62))-.66;c=mix(c,c2*(.6+.8*fi),.6*ss(.06,-.04,d));}
   if(a.x>2.5&&a.x<3.5){float d=rr(p-tb.xy,tb.zw-(a.z>0.?a.z:2.3),a.w>0.?a.w:10.);float m=max(ln(d,.13),ln(d+.75,.045));c=mix(c,c2*(.55+.75*fi),m*.8);}
   if(a.x>4.5&&a.x<5.5){vec2 f=fract(p/3.6);f=min(f,1.-f)*3.6;float d=min(f.x,f.y),e=exp(-d*d*130.);c=mix(c,c2*1.15,clamp(e,0.,1.));c+=c2*(.22*exp(-d*3.2));}
   if(a.x>5.5){vec2 q=(p-tb.xy)/tb.zw;float d=length((q-vec2(0.,-.35))*vec2(.8,1.));vec3 k=mix(mix(c1,c2,ss(.05,.8,d)),c3,ss(.55,1.45,d));c=k*(.62+.72*fi)*(.95+.1*pil);}
   if(a.x>3.5&&a.x<4.5){float q=abs(fract(p.x/5.2)-.5);c=mix(c,c2*(.5+1.*fi),ss(.24,.25,q));c=mix(c,c2*1.35*(.6+.8*fi),ln((q-.25)*5.2,.05)*.6);}`,
  wood: `float pw=a.x,id=0.,gap=0.,bw=0.;if(pw>.5){id=floor(p.y/pw);float o=h1(vec2(id,a.w))*80.;float seg=floor((p.x+o)/(62.+20.*h1(vec2(id,3.))));float fy=abs(fract(p.y/pw)-.5)*pw;gap=ss(pw*.5-.09,pw*.5-.03,fy);bw=ss(pw*.5-.34,pw*.5,fy);float fx=fract((p.x+o)/(62.+20.*h1(vec2(id,3.))));gap=max(gap,ss(.0016,.0004,min(fx,1.-fx)));id=id*3.+seg*7.;}
   c=timber(p,h1(vec2(id,a.w+.5))*9.+a.w,c1,c2,a.y,h);if(pw>.5)c*=.8+.4*h1(vec2(id,11.));
   if(a.w>6.5&&a.w<7.5){vec4 v=vo(p*vec2(.55,.9));float e=ss(.2,.02,v.x)*step(.45,v.z);c=mix(c,c3,e*.65);c*=1.+.12*ss(.34,.2,v.x)*step(.45,v.z);}
   if(a.w>11.5&&a.w<12.5){c=mix(c,c3,ss(.52,.75,fb(p*vec2(.12,1.9)))*.7);h-=.05*ss(.55,.8,fb(p*vec2(.1,2.4)));vec4 v=vo(p*.045+3.);float k=v.x/.045;c=mix(c,c3*.4,ss(1.5,.6,k)*step(.6,v.z));}
   if(a.w>12.5&&a.w<13.5)c=mix(c,c3*c,ss(.55,.8,fb(p*vec2(.08,1.6)))*.5);
   if(a.w>15.5&&a.w<16.5){vec2 q=p*vec2(.42,.55);vec4 v=vo(q);float k=ss(0.,.07,v.y-v.x);c*=.35+.65*k;c+=vec3(.05)*ns(p*3.)*k;h-=.1*(1.-k);}
   vec3 gc=a.w>9.5&&a.w<10.5?c3:c*.16;c=mix(c,gc,gap);h-=.12*gap+.03*bw;r=mix(.62,.3,a.z)+.1*ns(p*3.);r=mix(r,.95,gap);`,
  parquet: `float w=a.y,g=0.;vec2 q=p;float id=0.,t=0.;
   if(a.x<.5){float L=5.;vec2 u=rt(.7854)*p/w;vec2 i=floor(u);float k=mod(i.x-i.y,L*2.);if(k<0.)k+=L*2.;vec2 st;if(k<L){st=vec2(i.x-k,i.y);q=vec2(u.x-st.x,u.y-st.y);t=0.;}else{float m=k-L;st=vec2(i.x,i.y-(L-1.-m));q=vec2(u.y-st.y,u.x-st.x);t=1.;}id=h1(st+t*31.);vec2 e=min(q,vec2(L,1.)-q)*w;g=ss(.07,.02,min(e.x,e.y));q*=w;}
   else if(a.x<1.5){vec2 i=floor(p/w),f=fract(p/w)*w;if(mod(i.x+i.y,2.)<.5)f=f.yx;float n=floor(f.y/(w/4.));id=h1(i*7.+n);vec2 e=vec2(min(f.x,w-f.x),min(mod(f.y,w/4.),w/4.-mod(f.y,w/4.)));g=ss(.07,.02,min(e.x,e.y));q=f;}
   else if(a.x<2.5){float n=floor(p.y/w);float o=h1(vec2(n,2.))*60.;float s=floor((p.x+o)/38.);id=h1(vec2(n,s));float e=min(mod(p.y,w),w-mod(p.y,w));float e2=min(mod(p.x+o,38.),38.-mod(p.x+o,38.));g=.6*ss(.05,.01,min(e,e2));q=vec2(p.x+o,p.y);}
   else if(a.x<3.5){vec2 i=floor(p/w),f=fract(p/w);id=h1(i);t=mod(i.x+i.y,2.);vec2 e=min(f,1.-f)*w;g=.5*ss(.04,.01,min(e.x,e.y));q=t<.5?p:p.yx;}
   else if(a.x<4.5){vec2 u=rt(.7854)*p/w;vec2 i=floor(u),f=fract(u)-.5;float m=max(abs(f.x),abs(f.y));id=h1(i);vec2 e=.5-abs(f);g=.5*ss(.05,.01,min(e.x,e.y)*w);float ho;c=timber(mod(i.x+i.y,2.)<.5?u*w:u.yx*w,id*8.,c1,c2,.4,ho);vec3 l=timber(u*w,id*5.+3.,c4*.8,c4,.4,ho);c=mix(c,l,ln((m-.4)*w,.16));c=mix(c,c3*1.2,ln((m-.34)*w,.1));c=mix(c,l,ss(.11,.1,m));c*=.85+.3*id;c=mix(c,c3*.5,g);h=ho-.05*g;r=.3;return;}
   else{vec2 i=floor(p/w),f=fract(p/w);vec2 o=h2(i)*3.-1.;float rr2=length(f-o)*w;id=h1(i);float rg=ss(.1,.8,fract(rr2*1.9+fb(p*.8)*.8));c=mix(c2,c1,rg*.7+.2*ns(p*9.));c*=.8+.4*id;c*=.9+.2*ns(p*22.);vec2 e=min(f,1.-f)*w;g=.7*ss(.05,.01,min(e.x,e.y));c=mix(c,c3*.6,g);h=.006*ns(p*18.)-.05*g;r=.5;return;}
   vec3 A=c1,C=c2;if(a.x>2.5&&t>.5){A=c3;C=c4;}c=timber(q,id*9.+a.w,A,C,.5,h);c*=.82+.36*id;c=mix(c,(a.x>2.5?c1:c3)*.4,g);h-=.06*g;r=mix(.6,.28,a.z)+.08*ns(p*3.);r=mix(r,.9,g);`,
  marble: `vec2 q=p*a.x+a.w*13.;vec2 w=vec2(fb(q+1.7),fb(q+9.2)),w2=vec2(fb(q*1.3+3.*w+4.),fb(q*1.3+3.*w+8.));float cl=fb(q+3.2*w2);c=mix(c1,c2,ss(.3,.75,cl));
   float v1=abs(fb(q*1.15+2.7*w)-.5)*2.,v2=abs(fb(q*2.3+2.2*w2+5.)-.5)*2.,v3=abs(fb(q*5.+3.*w2+11.)-.5)*2.;float n=ss(.25,.7,fb(q*.9+21.));
   float e=pow(1.-min(1.,v1*a.y*.8),2.6)*(.35+.65*n)+.6*pow(1.-min(1.,v2*a.y*1.3),3.)*n+.35*pow(1.-min(1.,v3*a.y*1.5),3.)*n;c=mix(c,mix(c3,c2,.25+.5*fb(q*3.+7.)),clamp(e*a.z*.8*ss(.28,.62,fb(q*1.7+52.)),0.,.86));
   float g=pow(1.-min(1.,abs(fb(q*1.5+2.4*w+31.)-.5)*a.y*2.4),3.);c=mix(c,c4,g*.75*ss(.4,.6,fb(q+40.)));c*=.97+.05*ns(p*9.);h=0.;r=.13+.05*cl;`,
  granite: `float k=a.x;vec4 v=vo(p*k*.55),u=vo(p*k*1.7+3.),z=vo(p*k*4.+9.);c=mix(c1,c2,v.z*.8+.2*fb(p*.4));
   if(a.y>.5){c=mix(c,c4,step(.72,v.w)*.8*ss(.02,.2,v.y-v.x));c=mix(c,c3,step(.62,u.z)*ss(.0,.14,u.y-u.x)*.9);c=mix(c,c4,step(.84,z.z)*.7);c=mix(c,c3,step(.86,z.w)*.7);c*=.8+.35*ns(p*k*6.);}
   else{c*=.7+.6*ns(p*26.);float s=ss(.34,.06,u.x)*step(.8,u.z);c=mix(c,c3*(.7+.9*u.w),s);float t=ss(.3,.05,z.x)*step(.93,z.z);c=mix(c,c4,t);}h=0.;r=.14+.06*u.z;`,
  terrazzo: `c=c1*(.93+.1*ns(p*14.)+.05*fb(p*.3));for(int i=0;i<3;i++){float s=a.x*(1.+float(i)*1.25);vec2 q=p*s+float(i)*19.;q+=.25*vec2(ns(q*2.),ns(q*2.+5.));vec4 v=vo(q);float d=v.y-v.x-(.16+.1*v.w);if(v.z>.38&&d>0.){vec3 k=v.w<.3?c2:v.w<.55?c3:v.w<.78?c4:mix(c1,vec3(1.),.5)*.9;c=mix(c,k*(.8+.3*fb(p*2.+v.z*9.)),ss(0.,.03,d));}}h=0.;r=.24;`,
  stone: `float f=fb(p*.14),g=fb(p*1.1);h=0.;
   if(a.x<.5){float l=fb(p*vec2(.07,.05)+fb(p*.1)*2.5)*9.,s=fract(l);h=.18*(floor(l)+ss(.0,.14,s))+.05*g+.02*ns(p*9.);c=mix(c1,c2,fract(floor(l)*.37));c=mix(c,c3,ss(.5,.9,g)*.5);c*=.75+.45*ns(p*vec2(3.,11.))*ns(p*17.)+.2*ss(0.,.1,s);c=mix(c,c4,ss(.1,.0,s)*.6);r=.78;}
   else if(a.x<1.5&&pm.x>.5){vec3 q=pho(p,a.w);float l=dot(q,vec3(.3,.5,.2));c=mix(c1,c2,clamp(.5+.5*(l-1.)*pa.a+.6*(f-.5),0.,1.));c=mix(c,c3,ss(.5,.75,fb(p*.06+5.))*.35);c*=.95+.1*ns(p*24.);r=.7-.12*f;}
   else if(a.x<1.5){c=mix(c1,c2,f*1.1);c=mix(c,c3,ss(.5,.75,fb(p*.06+5.))*.6);c*=.93+.13*ns(p*20.)*g*2.;vec4 v=vo(p*1.3);float pit=ss(.13,.05,v.x)*step(.86,v.z);c*=1.-.55*pit;h=.02*g-.1*pit;float cr=ln(p.y-7.+fb(vec2(p.x*.3,1.))*1.2,.02);c*=1.-.35*cr;h-=.05*cr;r=.72-.15*f;}
   else if(a.x<2.5){float b=p.y*.35+fb(p*vec2(.03,.1))*6.;c=mix(c1,c2,ss(.2,.8,fb(vec2(b,p.x*.01)*2.)));c=mix(c,c3,ss(.55,.9,ns(vec2(b*3.,1.)))*.6);c*=.78+.4*ns(p*24.);h=.03*ns(p*16.)+.03*ns(vec2(b*3.,1.));r=.9;}
   else{float b=p.y*.4+fb(p*vec2(.02,.12))*5.;c=mix(c1,c2,ns(vec2(b*1.4,0.)));c=mix(c,c4,ss(.6,.9,ns(vec2(b*3.1,4.)))*.7);float pit=ss(.6,.75,fb(vec2(p.x*.5,b*5.)))*ss(.5,.8,ns(vec2(b*2.,9.)));c=mix(c,c3*.75,pit);h=-.1*pit;c*=.94+.1*ns(p*15.);r=mix(.28,.9,pit);}`,
  sand: `vec2 s1=vec2(-19.,-9.),s2=vec2(18.,10.5);float d1=length((p-s1)*vec2(.8,1.))-3.2+fb(p*.5)*.8,d2=length((p-s2)*vec2(1.,.85))-2.4+fb(p*.6+4.)*.7;float d=min(d1,d2);float u=d<7.?d:p.y+2.*sin(p.x*.05);h=.11*sin(u*5.2)*ss(-.1,.3,d);float gr=ns(p*26.)*.6+ns(p*52.)*.4;c=mix(c1,c2,.5+.5*sin(u*5.2+.9))*(.72+.5*gr);c=mix(c,c4,ss(.8,1.,h1(floor(p*38.)))*.5);if(d<0.){c=mix(c3,c3*1.7,fb(p*1.6))*(.8+.4*ns(p*9.));h=.6*sqrt(-d)+.06*fb(p*2.);}c*=.45+.55*ss(0.,.7,abs(d));r=.95;`,
  leather: `float al=step(3.5,a.y);if(pm.x>.5&&al<.5){vec3 q=pho(p,a.w);float l=dot(q,vec3(.3,.5,.2));c=mix(c1,c2,clamp(.42+.5*(l-1.)*pa.a+.5*(fb(p*.3)-.5),0.,1.))*mix(vec3(1.),clamp(q/max(l,.05),.7,1.4),.35);float cr=ss(.03,.0,abs(fb(p*.2)-.5))*.4*a.z;c*=1.-.3*cr;h=-.02*cr;r=.5-.1*clamp(l-1.,-.6,.6);}else{
   vec2 q=p*a.x+.35*vec2(ns(p*a.x),ns(p*a.x+9.));vec4 v=vo(q);float e=ss(.0,al>.5?.16:.3,v.y-v.x);h=(al>.5?.09:.014)*e+.004*ns(p*22.);c=mix(c3,mix(c1,c2,.2*v.z+.5*fb(p*.35)),(al>.5?.35:.62)+(al>.5?.65:.38)*e);c*=.86+.26*fb(p*.9);float cr=ss(.03,.0,abs(fb(p*.22)-.5))*.5;c*=1.-.3*cr;h-=.03*cr;r=.42+.18*(1.-e);}
   if(al>.5){vec4 z=vo(p*5.);c*=.85+.3*ss(0.,.3,z.y-z.x);}
   if(a.y>.5&&a.y<1.5){vec2 u=rt(.7854)*(p/vec2(7.,9.));vec2 f=abs(fract(u)-.5);float b=length(.5-f),dm=clamp(cos(f.x*3.1416)*cos(f.y*3.1416),0.,1.);float pf=pow(dm,.36),an=atan(.5-f.y,.5-f.x);float pl=sin(an*22.+fb(p*.7)*5.)*ss(.42,.1,b)*ss(.06,.14,b);h+=1.35*pf+.035*pl;c*=.42+.66*pf;c*=1.+.07*pl;float bt=ss(.1,.085,b);h+=.5*bt*(1.-b*6.);c=mix(c,mix(c1,c2,.6),bt);}
   if(a.y>1.5&&a.y<2.5){float d=rr(p-tb.xy,tb.zw-3.4,7.);vec2 k=vec2(atan(p.y-tb.y,p.x-tb.x)*40.,d);float o=ss(.32,.2,abs(abs(fract(k.x*.5)-.5)*1.6+abs(d+1.1)*.9-.45)-.1)*step(-2.,d)*step(d,-.2);float m=max(max(ln(d,.09),ln(d+2.2,.09)),o);c=mix(c,c4,m*.9);r=mix(r,.3,m);}
   if(a.y>2.5&&al<.5){vec2 g=p/vec2(22.,30.);vec2 f=abs(fract(g+.5)-.5)*vec2(22.,30.);float d=min(f.x,f.y);h-=.25*ss(.16,.0,d);c*=.55+.45*ss(0.,.22,d);float al2=f.x<f.y?p.y:p.x;float st=ln(d-.55,.05)*ss(.34,.3,abs(fract(al2*1.9)-.5));c=mix(c,c4,st);h+=.07*st;}
   if(a.z>.5){c=mix(c,c4,ss(.52,.8,fb(p*.5+7.))*.4);c=mix(c,c3,ss(.55,.8,fb(p*.17+2.))*.55);float s=ss(.02,.0,abs(fb(p*vec2(.15,.6)+11.)-.47));c=mix(c,c4,s*.3);}`,
  weave: `if(pm.x>.5){vec3 q=pho(p,a.w);float l=dot(q,vec3(.3,.5,.2));c=mix(c1,c2,clamp(.56+.5*(l-1.)*pa.a+.35*(fb(p*.25)-.5),0.,1.))*(.9+.2*ns(p*vec2(24.,26.)));h=.004*ns(p*30.);r=.95;return;}
   float k=a.y;vec2 u=p*k;vec2 i=floor(u),f=fract(u)-.5;float over;if(a.x<.5)over=mod(i.x+i.y,2.);else if(a.x<1.5)over=step(mod(i.x+i.y,4.),2.5);else if(a.x<4.5)over=step(mod(i.x+i.y,4.),1.5);else{float z=mod(floor(i.x/8.),2.);over=step(mod(z<.5?i.x+i.y:-i.x+i.y+1.,4.),1.5);}
   float tw=sqrt(max(0.,1.-3.2*f.x*f.x)),th=sqrt(max(0.,1.-3.2*f.y*f.y));float H=over>.5?tw*(.75+.25*cos(f.y*3.1)):th*(.75+.25*cos(f.x*3.1));
   vec3 A=c1,C=c2;if(a.x<.5){A=mix(c1,c2,h1(vec2(i.x,1.))*.7);C=mix(c1,c3,h1(vec2(i.y,2.))*.7);}
   else if(a.x<1.5){A=mix(c1,c4,h1(vec2(i.x,3.))*.8);A=mix(A,c3,ss(.5,.8,fb(p*.2))*.35);C=c2;}
   else if(a.x<2.5){float T=a.z;vec2 s=abs(fract(p/T+.5)-.5)*2.;
#define TT(x) ((x)<.3?c1:(x)<.34?c4:(x)<.62?c2:(x)<.66?c3:(x)<.8?c1:(x)<.84?c3:c4)
   A=TT(s.x);C=TT(s.y);}
   else if(a.x<3.5){A=fract(p.x/a.z)<.5?c1:c2;C=fract(p.y/a.z)<.5?c1:c2;}
   else if(a.x<4.5){A=mod(i.x,8.)<4.?c1:c2;C=mod(i.y,8.)<4.?c1:c2;}else{A=mix(c1,c3,h1(vec2(i.x,1.)));C=mix(c2,c4,h1(vec2(i.y,1.)));}
   c=over>.5?A:C;float fz=ns(u*vec2(7.,2.5))*.5+ns(u*vec2(2.5,7.))*.5;c*=(.5+.6*H)*(.78+.44*fz);c*=.93+.14*fb(p*.3);h=.03*H+.006*fz;r=.93;`,
  rug: `float kn=6.;vec2 q=(floor(p*kn)+.5)/kn;vec2 o=q-tb.xy;vec2 s=abs(o);float e=max(s.x-tb.z,s.y-tb.w);vec3 k=c1;float t,l;
   if(a.x<1.5){vec2 g=fract(o/5.)-.5;t=atan(g.x,g.y);l=length(g);if(l<.2+.1*cos(4.*t))k=c3;if(l<.11)k=c2;if(abs(l-.42)<.03)k=mix(c1,c3,.45);vec2 m=o/vec2(14.,9.5);t=atan(m.y,m.x);l=length(m);float R=1.+.09*cos(16.*t);if(l<R){k=c2;if(l>R-.07)k=c3;vec2 g2=fract(o/2.6)-.5;if(length(g2)<.22)k=c3;if(length(g2)<.1)k=c1;if(l<.62+.06*cos(12.*t)){k=c4;if(l>.55+.06*cos(12.*t))k=c1;if(abs(l-.36-.07*cos(8.*t))<.05)k=c1;if(l<.2+.05*cos(8.*t))k=c2;if(l<.1)k=c3;}}
    if(e>-9.){k=c2;float al=s.x-tb.z>s.y-tb.w?o.y:o.x;vec2 b=vec2(fract(al/5.5)-.5,(e+5.2)/5.5);t=atan(b.x,b.y);l=length(b);if(l<.34+.1*cos(6.*t))k=c1;if(l<.22+.06*cos(6.*t))k=c3;if(l<.09)k=c4;if(abs(b.y-.2*sin(al*2.28))<.045&&l>.4)k=c3;if(e>-9.&&e<-8.)k=mod(floor(al*1.2),2.)<.5?c3:c1;if(e>-2.4)k=mod(floor(al*1.2),2.)<.5?c3:c1;if(e>-1.3)k=c1;}}
   else{float z=floor(o.y/6.5);float y=fract(o.y/6.5)-.5,m=mod(z+40.,4.),x=abs(fract(o.x/(m<1.5?8.:5.))-.5)*2.;float d=abs(y)*2.;k=m<.5?c1:m<1.5?c2:m<2.5?c4:c1;float st=floor((x+d*.9)*5.);if(m<1.5){if(st<4.)k=c3;if(st<3.)k=c4;if(st<2.)k=c2;if(st<1.)k=c1;}else{if(x>d)k=m<2.5?c1:c3;if(x>d+.35)k=m<2.5?c2:c4;}if(d>.9)k=c4;if(d>.95)k=c2;}
   vec2 f=fract(p*kn)-.5;float H=sqrt(max(0.,1.-2.6*dot(f,f)));float fz=ns(p*30.);c=k*(.58+.42*H)*(.72+.5*fz)*(.88+.22*ns(vec2(1.,q.y*3.)));h=.045*H+.02*fz;r=.96;`,
  metal: `float s1=ns(p*vec2(.35,55.))*.5+ns(p*vec2(.9,140.))*.5;h=0.;c=mix(c1,c2,s1);r=a.z+.12*s1;
   if(a.x>1.5&&a.x<2.5){vec4 v=vo(p*.62+.3*fb(p*.3));float d=v.x;h=.2*d*d;c=mix(c2,c1,ss(.0,.6,d));c=mix(c,c3,ss(.42,.75,d)*.55);c*=.9+.16*fb(p*1.5);r=a.z+.1*ns(p*6.);}
   if(a.x>2.5&&a.x<3.5){float f=fb(p*.13+fb(p*.3)),g=fb(p*1.4);c=mix(c1,c2,g);c=mix(c,c3,ss(.62-a.y*.5,.8-a.y*.4,f+.25*g));c=mix(c,c4,ss(.7-a.y*.42,.95-a.y*.4,f+.3*ns(p*3.)));h=.03*g;r=mix(a.z,.85,ss(.6-a.y*.5,.8-a.y*.4,f+.25*g));}
   if(a.x>3.5&&a.x<4.5){vec2 u=rt(.7854)*p/2.9;vec2 i=floor(u),f=fract(u)-.5;if(mod(i.x+i.y,2.)<.5)f=f.yx;float d=length(vec2(max(abs(f.x)-.2,0.),f.y*1.6))-.13;float b=ss(.05,-.07,d);h=.2*b;c=mix(c1,c2,.4*b+.5*s1);c*=.85+.2*fb(p*.8);r=a.z-.1*b+.15*fb(p*2.);}
   if(a.x>4.5){vec2 w=vec2(fb(p*.16),fb(p*.16+7.));float b=fract(fb(p*vec2(.1,.16)+w*2.2)*9.+.5*ns(p*1.3));float k=ss(.3,.42,b)*ss(.95,.8,b);c=mix(c3,c2,k);c*=.9+.15*ns(p*vec2(40.,2.));h=.012*k;r=mix(.48,.26,k);}`,
  carbon: `vec2 u=p*a.x;vec2 i=floor(u),f=fract(u);float ov=step(mod(i.x+i.y,4.),1.5);float d=ov>.5?f.x:f.y;float s=sin(d*3.1416);float fi=ns(ov>.5?p*vec2(90.,2.):p*vec2(2.,90.));c=mix(c1,c2,pow(s,1.5)*(ov>.5?.95:.5))*(.7+.6*fi);h=.02*s;r=.3;`,
  tile: `float w=a.y,g=0.,e=0.,id=0.;vec2 f;c=c1;
   if(a.x<.5){vec2 i=floor(p/w);f=(fract(p/w)-.5)*w;id=h1(i);e=w*.5-max(abs(f.x),abs(f.y));c=c1*(.94+.08*id+.05*fb(p*.6));vec2 q=f/w*2.;float t=atan(q.x,q.y),l=length(q);float bl=.7+.5*fb(p*1.3);vec3 b=mix(c2,c4,fb(p*.9));float cn=length(1.-abs(q));c=mix(c,b*bl,ln((cn-.3)*w*.5,.16)*.9);c=mix(c,b*bl,ss(.16,.14,cn));float k=floor(id*3.);float m=k<1.?ss(.02,-.02,l-.34-.14*cos(6.*t)):k<2.?max(ss(.02,-.02,abs(l-.42-.06*cos(8.*t))-.05),ss(.02,-.02,l-.2-.06*cos(8.*t))):max(ss(.02,-.02,abs(abs(q.x)+abs(q.y)-.55)-.05),ss(.02,-.02,l-.2-.12*cos(4.*t)));c=mix(c,b*bl,m*.92);}
   else if(a.x<1.5){vec2 i=floor(p/w);f=(fract(p/w)-.5)*w;id=h1(i);e=w*.5-max(abs(f.x),abs(f.y))+.05*fb(p*1.5)-.03;c=mix(c1,c2,id);c=mix(c,c4,step(.82,h1(i+5.)));c*=.72+.5*fb(p*.5+id*9.);}
   else if(a.x<2.5){vec2 R=vec2(1.,1.732),H=R*.5,u=p/w,A=mod(u,R)-H,B=mod(u-H,R)-H;f=dot(A,A)<dot(B,B)?A:B;vec2 i=u-f;id=h1(floor(i*4.+.5));f=abs(f);e=(.5-max(dot(f,vec2(.5,.866)),f.x))*w;vec2 q=p*.16+id*40.;float v=pow(1.-min(1.,abs(fb(q+2.*fb(q))-.5)*9.),3.);c=mix(mix(c1,c4,id),c2,fb(q*1.5));c=mix(c,c3,v*.6);if(id>.86)c=mix(c3*.45,c3,v);}
   else if(a.x<3.5){vec2 o=p-tb.xy;float l=length(o*vec2(.8,1.));vec2 i;if(l<15.){float rg=floor(l/w);float n=max(5.,floor(6.283*(rg+.5)));float t=atan(o.y,o.x*.8)/6.2832*n;i=vec2(floor(t),rg);f=vec2((fract(t)-.5)*6.283*(rg+.5)*w/n,(fract(l/w)-.5)*w);}else{i=floor(p/w);f=(fract(p/w)-.5)*w;}id=h1(i);e=w*.5-max(abs(f.x),abs(f.y))-.06*id;float t2=atan(o.y,o.x*.8);vec3 k=c1;if(l<15.){float s=sin(t2*8.+l*.42);k=s>.3?c2:s<-.3?c4:c1;if(l>13.)k=c2;if(l<2.)k=c2;}else{float d=max(abs(o.x)-tb.z,abs(o.y)-tb.w);if(d>-5.)k=mod(floor((o.x+o.y)/3.),2.)<.5?c2:c1;if(d>-2.5)k=c4;if(d>-1.2)k=c2;}c=k*(.7+.5*id);}
   else if(a.x<4.5){float y=floor(p.y/w);vec2 q=vec2(p.x+mod(y,2.)*w,p.y);vec2 W=vec2(w*2.,w);vec2 i=floor(q/W);f=(fract(q/W)-.5)*W;id=h1(i);e=min(W.x*.5-abs(f.x),W.y*.5-abs(f.y));c=mix(c1,c2,.35*id+.6*fb(p*.3+id*7.));c=mix(c,c4,.4*ss(.3,.05,e));}
   else{vec2 R=vec2(1.,1.732),H=R*.5,u=p/w,A=mod(u,R)-H,B=mod(u-H,R)-H;f=dot(A,A)<dot(B,B)?A:B;vec2 i=u-f;id=h1(floor(i*4.+.5));e=(.46-length(f))*w;c=mix(c1,c2,id*.8);c*=.85+.25*fb(p);if(id>.9)c=c3;}
   float gw=a.x>2.5&&a.x<3.5?.07:.16;g=ss(gw,gw*.4,e);float bv=ss(0.,gw*3.2,e);vec3 gr=(a.x>1.5&&a.x<2.5?c4:c3)*(.75+.3*ns(p*18.));c=mix(c,gr,g);h=.12*bv+(a.x>.5&&a.x<1.5?.1:.02)*fb(p*.45+id*5.);r=mix(a.x>1.5&&a.x<2.5?.22:.14,.92,g);`,
  river: `float sh=5.2*sin(p.x*.07+a.w)+2.6*sin(p.x*.19+1.7*a.w)+1.5*fb(vec2(p.x*.5,a.w))+.5*fb(vec2(p.x*2.,3.));float hw=6.4+1.7*sin(p.x*.11+2.)+1.3*fb(vec2(p.x*.4,9.));float d=abs(p.y-sh)-hw+.7*(fb(p*.9)-.5);
   if(d>0.){float y=p.y+(p.y>sh?3.:-3.);c=timber(vec2(p.x,p.y-sh*.55),p.y>sh?2.3:5.1,c1,c2,.34,h);c=mix(c,c1*.28,ss(1.6,0.,d)*.9);c=mix(c,c2*1.1,ss(.5,.9,ss(1.5,3.4,d)*ss(5.5,3.,d))*.35);r=.34;}
   else{vec2 q=p*.1;vec2 w=vec2(fb(q+a.w),fb(q+5.));float s=fb(q*1.6+3.5*w);float dp=ss(0.,-5.,d);c=mix(c4*.75,c3,dp*.85);c=mix(c,c4,ss(.5,.75,s)*.55);c=mix(c,vec3(1.),pow(ss(.6,.82,s),2.)*.35);c+=.25*c4*step(.985,h1(floor(p*9.)))*ns(p*4.);h=0.;r=.08;}`,
  resin: `vec2 q=p*.045;vec2 w=vec2(fb(q+1.),fb(q+7.)),w2=vec2(fb(q*1.6+4.*w),fb(q*1.6+4.*w+9.));h=0.;r=.08;
   if(a.x<.5){float s=fb(q*2.+4.*w2);float t=fract(s*1.7+ns(p*.12)*.15);c=mix(c1,c2,ss(0.,.3,t));c=mix(c,c3,ss(.3,.6,t));c=mix(c,c4,ss(.6,1.,t));vec2 i=floor(p/vec2(7.,4.5)+.35*vec2(ns(p*.4),ns(p*.4+3.)));c=mix(c,c1,.35);c*=.95+.08*h1(i);c*=.97+.06*ns(p*vec2(.6,4.)+w*9.);}
   else if(a.x<1.5){float s=fb(q*1.5+3.*w2);c=mix(c1,c2,pow(ss(.35,.8,s),1.4));c=mix(c,c3,pow(ss(.5,.9,fb(q*2.+2.*w+5.)),1.5)*.9);c=mix(c,c4,pow(ss(.58,.85,fb(q*2.6+3.*w2+2.)),2.)*.75);for(int i=0;i<3;i++){float k=1.1+float(i)*1.7;vec4 v=vo(p*k+float(i)*9.);c+=vec3(1.,.95,.9)*ss(.06+.05*v.w,.0,v.x)*step(.72,v.z)*(.5+v.w);}}
   else{vec2 o=p-vec2(-7.,3.);float d=length(o*vec2(.75,1.))+5.*fb(p*.09)+1.2*fb(p*.35);float k=d*.62;float b=ns(vec2(k*1.1,2.))*.6+ns(vec2(k*3.7,5.))*.4;c=mix(c1,c2,ss(.25,.75,b));c=mix(c,c3,ss(.68,.8,ns(vec2(k*1.9,11.))));c=mix(c,c4,ss(.7,.85,ns(vec2(k*.8,21.)))*.8);if(d<8.5){vec4 v=vo(p*1.5);c=mix(c,mix(c3,c2,v.z*.8)*(.7+.5*ss(0.,.3,v.y-v.x)),ss(8.5,7.7,d));h=.35*(1.-v.x)*ss(8.5,7.,d);}r=.1;}`,
  organic: `if(a.x<.5){c=mix(c1,c2,fb(p*.9));for(int i=0;i<3;i++){vec4 v=vo(p*(1.4+float(i)*1.9)+float(i)*7.);c=mix(c,v.w<.5?c2:c4,.45*ss(.0,.12,v.y-v.x)*step(.5,v.z));c=mix(c,c3,ss(.22,.1,v.x)*step(.78,v.z)*.8);}h=.03*fb(p*5.);c*=.88+.2*ns(p*18.);r=.86;}
   else if(a.x<1.5){float w=a.y;float i=floor(p.y/w);float o=h1(vec2(i,2.))*40.;float f=fract(p.y/w)-.5;float s=mod(p.x+o,24.+8.*h1(vec2(i,5.)));float fi=ns(vec2(p.x*.5,p.y*34.))*.6+ns(vec2(p.x*1.4,p.y*80.))*.4;c=mix(c1,c2,.35*h1(vec2(i,1.))+.65*fi);float nd=ss(.55,.0,abs(s-3.));c=mix(c,c3,nd*.6);c=mix(c,c4,ss(.16,.0,abs(s-3.7))*.6);float e=ss(.5,.47,abs(f));c*=.35+.65*e;h=.05*sqrt(max(0.,1.-3.6*f*f))+.05*nd*e;r=.42;}
   else{float mw=36.;float mx=mod(p.x+18.,mw);float b=ss(1.9,1.85,min(mx,mw-mx));float y=p.y*4.6;float f=fract(y)-.5;float st=ns(vec2(p.x*1.1+floor(y)*3.7,floor(y)));float tk=ss(.1,.0,abs(fract(p.x*.55+.25*mod(floor(y),2.))-.5))*.5;c=mix(c1,c2,st)*(.62+.45*sqrt(max(0.,1.-3.4*f*f)))*(.85+.25*ns(p*vec2(3.,40.)));c*=1.-.3*tk;h=.03*sqrt(max(0.,1.-3.4*f*f));if(b>.5){vec2 u=p*9.;float k=mod(floor(u.x)+floor(u.y),2.);c=c3*(.7+.45*k);vec2 g=fract(vec2(mx<5.?mx:mx-mw,p.y)/vec2(3.8,3.8)+.5)-.5;float dd=abs(abs(g.x)+abs(g.y)-.3);c=mix(c,c4*.7,ss(.05,.03,dd)*.8);h=.06+.01*k;}r=.85;}`
};

/* every game has a table that suits it; the player can choose another one for each game */
const HOUSE = (() => {
  const T = {
    klondike: 'Casino green', golf: 'Golden oak', freecell: 'Card room blue', acesup: 'Mahogany', spider: 'Burgundy lounge', yukon: 'Reclaimed barn wood', thieves: 'Charcoal', scorpion: 'Black leather', bakers: 'Butcher block', canfield: 'Green damask', eightoff: 'Teal tournament', castle: 'Poured concrete', calc: 'Green writing desk', simon: 'Natural linen',
    gin: 'Walnut slab', oldmaid: 'Golden oak', gofish: 'Whitewashed pine', war: 'Charcoal', colorrush: 'Ash grey boards', crazy8: 'Card room blue', snap: 'Golden oak', memory: 'Natural linen', hilo: 'Burgundy lounge', accordion: 'American cherry', pyramid: 'Smoked oak', tripeaks: 'Walnut herringbone', clock: 'Mahogany', hearts: 'Casino green', cheat: 'Cognac leather', thirty1: 'Speed cloth', beggar: 'Reclaimed barn wood', slapjack: 'Red speed cloth', sevens: 'Royal purple',
    blackjack: 'Casino green', slots: 'Crimson velvet', holdem: 'Casino green', omaha: 'Card room blue', draw: 'Burgundy lounge', stud: 'Charcoal', vpoker: 'Black velvet', baccarat: 'Casino green', tcpoker: 'Burgundy lounge', caribbean: 'Teal tournament', letitride: 'Royal purple', casinowar: 'Red speed cloth', reddog: 'Burgundy lounge', deuces: 'Midnight velvet', roulette: 'Casino green', bigsix: 'Card room blue', keno: 'Charcoal', bingo: 'Golden oak', scratch: 'Poured concrete', mcard: 'Natural linen', mhilo: 'Burgundy lounge',
    yacht: 'Golden oak', farkle: 'Casino green', pig: 'Butcher block', shutbox: 'Smoked oak', liars: 'Reclaimed barn wood', scc: 'Card room blue', pokerd: 'Casino green', bunco: 'Casino green', beetle: 'Golden oak', mexico: 'Burgundy lounge', lcr: 'Card room blue', skunk: 'Burgundy lounge', golfd: 'Smoked oak', qwixx: 'Golden oak', ludo: 'Smoked oak', threes: 'Charcoal', chicago: 'Charcoal', dwar: 'Smoked oak', ceelo: 'Burgundy lounge', dmerge: 'Golden oak', tenzi: 'Golden oak', knuckle: 'Smoked oak', dbingo: 'Casino green', dice21: 'Card room blue', fifteens: 'Casino green', craps: 'Casino green', sicbo: 'Burgundy lounge',
    snakes: 'Golden oak', tycoon: 'Golden oak', ttt: 'Golden oak', uttt: 'Ash grey boards', c4: 'Golden oak', reversi: 'Golden oak', gomoku: 'Smoked oak', dots: 'Natural linen', mancala: 'Natural linen', morris: 'Natural linen', hex: 'Natural linen', break: 'Smoked oak', fox: 'Smoked oak', nim: 'Natural linen', konane: 'Reclaimed barn wood', pentago: 'Golden oak', chess: 'Walnut herringbone', checkers: 'Golden oak', chinese: 'Mahogany',
    bakersgame: 'Card room blue', penguin: 'Teal tournament', forecell: 'Casino green', dblfreecell: 'Charcoal', kingalbert: 'Burgundy lounge', raglan: 'Mahogany', flowergarden: 'Green damask', stalactites: 'Poured concrete', bisley: 'Green writing desk', fortress: 'Reclaimed barn wood', labellelucie: 'Casino green', trefoil: 'Speed cloth', shamrocks: 'Green damask', bristol: 'Golden oak', cruel: 'Black leather', woodhouse: 'Smoked oak', easthaven: 'Walnut slab', westcliff: 'Ash grey boards', whitehead: 'Natural linen', thumbpouch: 'American cherry', agnes: 'Burgundy lounge', gargantua: 'Casino green', batsford: 'Card room blue', usk: 'Charcoal', missmilligan: 'Cognac leather',
    duchess: 'Royal purple', eaglewing: 'Smoked oak', americantoad: 'Casino green', willowisp: 'Midnight velvet', mrsmop: 'Ash grey boards', curdswhey: 'Whitewashed pine', aussie: 'Golden oak', rushdike: 'Red speed cloth', tenacross: 'Teal tournament', blindmice: 'Charcoal', nestor: 'Mahogany', giza: 'Natural linen', triangle: 'Burgundy lounge', montecarlo: 'Casino green', elevens: 'Card room blue', fourteenout: 'Walnut slab', thewish: 'Crimson velvet', blackhole: 'Black velvet', allinarow: 'Walnut herringbone', gaps: 'Speed cloth', pokersquares: 'Casino green', cribbagesquares: 'Smoked oak', osmosis: 'Teal tournament', grandfathersclock: 'Mahogany', windmill: 'Golden oak',
    mahjong: 'Casino green', jewel: 'Black velvet', peg: 'Natural linen', g2048: 'Teal tournament', slide: 'Natural linen', hanoi: 'Golden oak', water: 'Natural linen', code: 'Casino green', lights: 'Card room blue', echo: 'Burgundy lounge', flood: 'Charcoal', mines: 'Green damask', nono: 'Teal tournament', fillpix: 'Card room blue', hitori: 'Burgundy lounge', takuzu: 'Natural linen', futo: 'Casino green', sky: 'Ash grey boards', calcu: 'Teal tournament', shik: 'Card room blue', m24: 'Casino green', ten: 'Green writing desk', maze: 'Charcoal', soko: 'Smoked oak', twist: 'Charcoal', pipe: 'Golden oak', queens: 'Smoked oak', sudoku: 'Casino green', sudoku2: 'Card room blue', wordsearch: 'Burgundy lounge',
    wguess: 'Casino green', wmulti: 'Card room blue', wjotto: 'Charcoal', whang: 'Mahogany', wwheel: 'Burgundy lounge', wcrypt: 'Midnight velvet', wladder: 'Teal tournament', wpyr: 'Royal purple', wboggle: 'Casino green', wbee: 'Green damask', wbuild: 'Card room blue', wcount: 'Black velvet', wbomb: 'Charcoal', wchain: 'Teal tournament', wvowel: 'Burgundy lounge', wgap: 'Mahogany', whid: 'Casino green', wspell: 'Royal purple', wodd: 'Card room blue', wsort: 'Smoked oak', wrecall: 'Midnight velvet', wrain: 'Mahogany', watoz: 'Cognac leather', walpha: 'Speed cloth', whalv: 'Crimson velvet',
    xadd: 'Card room blue', xsub: 'Teal tournament', xmul: 'Casino green', xdiv: 'Burgundy lounge', xsq: 'Charcoal', xpow: 'Midnight velvet', xneg: 'Mahogany', xord: 'Smoked oak', xround: 'Royal purple', xplace: 'Casino green', xcmp: 'Burgundy lounge', xavg: 'Charcoal', xratio: 'Card room blue', xalg: 'Teal tournament', xarea: 'Walnut slab', xangle: 'Mahogany', xspeed: 'Golden oak', xfact: 'Black velvet', xgcd: 'Black leather', xdivis: 'Casino green', xop: 'Midnight velvet', xodd: 'Casino green', xtarget: 'Reclaimed barn wood', xdec: 'Card room blue', xfrac: 'Butcher block',
    znote: 'Walnut herringbone', zchange: 'Casino green', zcomp: 'Reclaimed barn wood', zshape: 'Natural linen', zanim: 'Green damask', znato: 'Charcoal', zmorse: 'Mahogany', zemoji: 'Royal purple', zcolor: 'Whitewashed pine', zest: 'Golden oak', zseq: 'Teal tournament', zprime: 'Burgundy lounge', zfrac: 'Butcher block', zpct: 'Card room blue', zunit: 'Ash grey boards', zcal: 'Walnut slab', ztime: 'Cognac leather', zclock: 'Burgundy lounge', zbase: 'Charcoal', zroman: 'Poured concrete', zelem: 'Midnight velvet', zstate: 'American cherry', zcont: 'Golden oak', zflag: 'Smoked oak', zcap: 'Mahogany',
    mmatch: 'Casino green', mnback: 'Charcoal', mshape: 'Natural linen', marrow: 'Card room blue', mshade: 'Whitewashed pine', mcode: 'Mahogany', mname: 'Walnut slab', mpair: 'Natural linen', mstream: 'Golden oak', mtotal: 'Teal tournament', mcount: 'Smoked oak', mwhere: 'Burgundy lounge', mpos: 'Casino green', mshop: 'Butcher block', memoji: 'Royal purple', mchange: 'Cognac leather', mmiss: 'American cherry', mpath: 'Golden oak', mmirror: 'Midnight velvet', mflash: 'Charcoal', msimon: 'Black velvet', mletter: 'Walnut herringbone', mdigit: 'Green damask',
    dodge: 'Golden oak', bigger: 'Burgundy lounge', anagram: 'Card room blue', qcount: 'Casino green', nback: 'Charcoal', mirror: 'Smoked oak', stopline: 'Poured concrete', stack: 'Golden oak', rhythm: 'Royal purple', schulte: 'Teal tournament', mathsp: 'Mahogany', tapspd: 'Charcoal', typing: 'Walnut slab', chimp: 'Golden oak', nummem: 'Midnight velvet', oddc: 'Black velvet', stroop: 'Charcoal', aim: 'Reclaimed barn wood', whack: 'Mahogany', react: 'Poured concrete',
    '*Word Games': 'Casino green', '*Math': 'Green writing desk', '*Quiz': 'Burgundy lounge', '*Memory Lab': 'Natural linen', '*Reflexes': 'Charcoal', '*Arcade': 'Black leather'
  }, o = {}; for (const k in T) { const b = BOARDS.find(b => b.n === T[k]); if (b) o[k] = b.id; else console.warn('no table', T[k]); } return o;
})();
