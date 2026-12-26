// Small pixel pictures so every choice in a menu shows what it is.
import { mk, shade } from "./art.js";

const cache = new Map();
const TINT = { shell:"#f0e0d0", driftwood:"#b09070", reed:"#c0c060", glowseed:"#f0f080", fiber:"#a07050", plant_fiber:"#7a9a50", foxglove:"#c060c0", lily:"#f0a0d0",
  fruit:"#e04040", copperleaf:"#e08030", charcoal:"#4a4a50", pinewood:"#7a5a3a", wood:"#8a6a40", seed:"#c0a060", clay:"#a0a0a8", stone:"#8e9499", quartz:"#e8e3d9",
  mica:"#a9b4b0", icecrystal:"#a0e0ff", water:"#60a0e0", berry:"#d03060", tea:"#80b060", broth:"#d09040", remedy:"#90d0a0", kite:"#e05a6a", feather:"#b8c0d0" };
// First match wins: what kind of thing an item is decides its silhouette.
const SHAPES = [
  [/kite/,"kite"], [/feather/,"feather"], [/boat/,"boat"], [/pot$/,"pot"], [/letter/,"letter"], [/map|rubbing/,"map"], [/bell|chime|whistle/,"bell"], [/thread/,"thread"], [/fur/,"fur"], [/bead/,"bead"],
  [/tea|broth|remedy|water|soup|juice/,"cup"], [/bread|cake|cooked_fish/,"loaf"], [/fish/,"fish"], [/mushroom|morel|chanterelle|cap/,"mushroom"], [/berry|cherry|grape|plum/,"berries"], [/fruit|apple|pear/,"apple"],
  [/foxglove|lily|flower|clover|violet|rose|dandelion/,"flower"], [/reed|fiber|grass/,"reed"], [/wood|driftwood|log/,"log"], [/shell|snail/,"shell"], [/crystal|quartz|mica|ice/,"crystal"], [/stone|rock|flint|clay|charcoal/,"rock"], [/seed|acorn|nut/,"seed"], [/leaf|nettle|herb|mint|sorrel/,"leaf"],
];
const WEAPON = { staff:["staff","#a08060"], blade:["blade","#9aa6a8"], bow:["bow","#c0c060"], maul:["maul","#8e9499"], twins:["twins","#7ab060"], branch:["branch","#d8d0b0"] };
const CHARM = { rain_cloak:["cloak","#5a7a9a"], shell_charm:["shell","#f0e0d0"], wind_sandals:["sandals","#c0a070"], moss_satchel:["satchel","#5a8a4a"], lantern_bead:["bead","#ffd76a"], rootheart:["seed","#e07a6a"] };
const TOOL = { axe:["axe","#bac4c5"], shovel:["shovel","#b8b8aa"], fishing_pole:["rod","#8b653d"], forage_basket:["basket","#c09a60"], garden_trowel:["trowel","#c0c4c8"], watering_can:["can","#6a9ac0"] };

function draw(shape, col){
  const [c,x] = mk(16,16), dark = shade(col,-0.35), light = shade(col,0.35);
  const r = (a,b,w,h,k=col) => { x.fillStyle=k; x.fillRect(a,b,w,h); };
  const e = (cx,cy,rx,ry,k=col) => { for (let j=-ry;j<=ry;j++){ const w=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+0.4))**2))); r(cx-w,cy+j,w*2+1,1,k); } };
  switch (shape) {
    case "staff": for (let i=0;i<13;i++) r(2+i,13-i,2,2); r(13,1,2,3,light); break;
    case "branch": for (let i=0;i<12;i++) r(2+i,13-i,2,2); r(7,4,2,4); r(10,8,4,2); r(6,3,3,2,"#7ab060"); r(13,8,2,3,"#7ab060"); break;
    case "blade": for (let i=0;i<9;i++) r(6+i,9-i,3,2); r(4,9,5,2,dark); r(2,12,3,3,"#7a5a40"); break;
    case "twins": for (let i=0;i<10;i++){ r(2+i,12-i,2,2); r(12-i,12-i,2,2,light); } r(1,13,3,2,dark); r(12,13,3,2,dark); break;
    case "bow": r(4,1,2,3); r(6,3,2,2); r(8,5,2,6); r(6,11,2,2); r(4,13,2,2); r(4,3,1,11,"#e8dec0"); r(2,8,11,1,"#d0a060"); r(12,7,2,3,light); break;
    case "maul": for (let i=0;i<9;i++) r(2+i,13-i,2,2,"#7a5a40"); e(11,4,4,3); r(8,2,3,2,light); break;
    case "cloak": e(8,4,3,3); for (let j=5;j<15;j++) r(8-Math.min(7,j-2),j,Math.min(14,(j-2)*2),1); r(8,6,1,9,dark); break;
    case "sandals": e(4,9,2,5); e(11,7,2,5); r(2,7,5,1,dark); r(9,5,5,1,dark); break;
    case "satchel": r(3,7,10,8); r(3,7,10,2,dark); r(4,2,1,5,light); r(11,2,1,5,light); r(5,2,6,1,light); r(7,10,2,2,"#ffd76a"); break;
    case "axe": r(7,3,2,12,"#79533a"); r(8,1,6,6); r(8,1,3,2,light); break;
    case "shovel": r(7,1,2,9,"#79533a"); e(8,12,3,3); break;
    case "trowel": r(7,1,2,6,"#79533a"); r(6,7,4,4); r(7,11,2,4); break;
    case "rod": for (let i=0;i<13;i++) r(2+i,14-i,1,2); r(14,2,1,9,"#e8dec0"); r(13,11,2,2,"#d7e9ed"); break;
    case "basket": r(2,8,12,7); r(2,10,12,1,dark); r(2,13,12,1,dark); r(3,3,1,5); r(12,3,1,5); r(4,2,8,1); break;
    case "can": r(3,6,8,9); r(11,8,3,2); r(13,5,2,4); r(4,3,6,1,dark); r(3,4,1,2,dark); r(10,4,1,2,dark); break;
    case "kite": for (let j=0;j<6;j++) r(8-j,1+j,j*2+1,1); for (let j=0;j<5;j++) r(4+j,7+j,9-j*2,1); r(8,1,1,11,"#f0e060"); r(9,12,1,3,"#ffffff"); break;
    case "feather": for (let i=0;i<10;i++){ e(4+i,11-i,1,2); } r(2,13,3,1,dark); break;
    case "boat": r(2,9,12,3); r(4,12,8,2,dark); r(7,2,1,7,"#79533a"); r(8,3,4,4,light); break;
    case "pot": e(8,10,5,4); r(5,4,6,2,dark); r(6,6,4,2); break;
    case "letter": r(2,4,12,9,"#f2e6c4"); for (let i=0;i<6;i++){ r(2+i,4+i,1,1,"#8a6a40"); r(13-i,4+i,1,1,"#8a6a40"); } r(7,9,2,2,"#d04030"); break;
    case "map": r(2,3,12,10,"#d8c498"); r(4,5,3,1,dark); r(7,7,3,1,dark); r(9,9,3,1,dark); r(11,5,2,2,"#d04030"); break;
    case "bell": e(8,7,4,4); r(3,11,11,2); r(7,13,2,2,dark); r(7,1,2,2,dark); break;
    case "thread": e(8,8,5,5); r(3,6,11,1,light); r(3,10,11,1,light); r(12,12,3,1); break;
    case "fur": for (let i=0;i<6;i++) r(3+i*2,4+(i%3)*2,1,9,i%2?col:light); break;
    case "bead": r(8,0,1,5,"#c0b090"); e(8,9,4,4); r(6,7,2,2,"#ffffff"); break;
    case "cup": r(4,7,8,7); r(12,8,2,4); r(4,7,8,2,light); r(6,2,1,3,"#c8d0d8"); r(9,3,1,3,"#c8d0d8"); r(5,14,6,1,dark); break;
    case "loaf": e(8,10,6,4); r(5,7,1,3,dark); r(8,6,1,3,dark); r(11,7,1,3,dark); break;
    case "fish": e(7,8,5,3); r(12,5,2,7); r(4,7,1,1,"#14121c"); break;
    case "mushroom": r(6,8,4,7,"#e8dec0"); e(8,6,6,4); r(2,9,13,1,dark); r(5,4,2,2,light); r(10,6,2,1,light); break;
    case "berries": e(5,11,2,2); e(11,11,2,2); e(8,7,2,2); r(8,2,1,4,"#3a8a3a"); r(9,2,4,2,"#5ab05a"); r(4,10,1,1,light); r(10,10,1,1,light); r(7,6,1,1,light); break;
    case "apple": e(8,9,5,5); r(8,2,1,3,"#79533a"); r(9,2,3,2,"#5ab05a"); r(5,7,2,2,light); break;
    case "flower": r(7,7,2,8,"#3a8a3a"); e(8,5,4,3); r(5,8,2,3); r(10,9,2,3); r(7,4,2,2,"#f0e060"); break;
    case "reed": for (let i=0;i<4;i++){ r(3+i*3,3+(i%2)*2,1,12); r(3+i*3,2+(i%2)*2,2,3,light); } r(2,10,12,2,dark); break;
    case "log": r(2,6,12,6); r(2,11,12,1,dark); e(13,9,2,3,light); r(13,8,1,3,dark); r(5,7,4,1,dark); break;
    case "shell": e(8,9,6,5); r(3,13,11,1,dark); for (let i=0;i<4;i++) r(5+i*2,5,1,8,dark); break;
    case "crystal": r(6,3,4,11); r(7,1,2,2); r(3,8,3,6,dark); r(10,6,3,8,light); r(7,4,1,8,"#ffffff"); break;
    case "rock": e(8,10,6,4); e(6,8,3,3,light); r(10,11,3,2,dark); break;
    case "seed": e(8,9,3,5); r(8,2,1,3,"#5ab05a"); r(9,3,3,1,"#5ab05a"); r(7,6,1,4,light); break;
    case "leaf": for (let i=0;i<11;i++){ const w=Math.round(Math.sin(i/10*Math.PI)*4); r(8-w,2+i,w*2+1,1); } r(8,3,1,12,dark); break;
    default: e(8,9,5,4); r(6,7,2,2,light);
  }
  return c.toDataURL();
}

export function icon(kind, key){
  const id = kind+":"+key;
  if (!cache.has(id)) {
    const fixed = (kind==="weapon"?WEAPON:kind==="charm"?CHARM:TOOL)[key];
    const item = kind==="item" ? (TOOL[key] || [ (SHAPES.find(([re])=>re.test(key))||[0,"sack"])[1], TINT[key] || "#"+hashColor(key) ]) : null;
    const [shape,col] = item || fixed || ["sack","#c0a060"];
    cache.set(id, draw(shape, col));
  }
  return cache.get(id);
}
function hashColor(s){ let h=0; for (const ch of s) h=(h*31+ch.charCodeAt(0))>>>0; const p=["c06a4a","c0a050","6a9a5a","5a8aa0","8a6aa0","a0705a","b05a78","7a8a9a"]; return p[h%p.length]; }
