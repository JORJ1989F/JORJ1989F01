/* node build.js   puts the lessons together for the browser. Run it after changing a level-xx.txt file.
     level-01.txt to level-10.txt   ->  lessons.js    all the words and shapes, as one text
     ../fifteen-strokes.js          ->  projects.js   the drawings that end every unit (lines that begin with @)
   It stops with a message when a lesson has a mistake in it. How a lesson is written is at the top of reader.js.
   Produced by Jack Orville Rose Jr */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const HERE = f => path.join(__dirname, f), read = f => fs.readFileSync(HERE(f), 'utf8');
const files = fs.readdirSync(__dirname).filter(f => /^level-\d+\.txt$/.test(f)).sort(), text = files.map(read).join('\n');
const box = vm.createContext({ module: {}, console }); vm.runInContext(read('../sketch.js') + '\n' + read('reader.js') + '\nglobalThis.COURSE = COURSE;', box);
const bad = [], { levels, all } = box.COURSE.parse(text), names = new Set();
for (const l of all) {
  const say = m => bad.push(`${l.n}: ${m}`); if (names.has(l.n)) say('there are two lessons with this name'); names.add(l.n); if (!l.goal || !(l.look || l.project)) say('words are missing in the first line'); if (!l.project && !l.steps.length) say('it has no steps');
  for (const s of l.steps) { if (!s.say || !(s.how || s.fix)) say('words are missing: ' + s.say); for (const t of [s.sh, s.bad]) if (t != null) try { if (!box.COURSE.shapes(t, l.n).length) say('nothing is drawn: ' + s.say); } catch (e) { say(e.message); } }
}

/* the ten strokes of a project (its setting is left out), on a sheet of 500 x 400. Of a line that runs behind something only the part you can see is kept */
const src = read('../fifteen-strokes.js').replace(/\nadd15\('Fifteen strokes/g, "\nROW('Fifteen strokes").replace('const add15 =', "globalThis.API = { read, INK }; const ROW = (g, t) => t.trim().split('\\n').forEach(r => ROWS.push(r)); const add15 =");
const kit = vm.createContext({ console, ROWS: [] }); vm.runInContext(read('../sketch.js') + '\nvar FLOWERS = [];', kit); vm.runInContext(src, kit);
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const thin = (P, e) => { if (P.length < 3) return P; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); let k = 0, far = 0; for (let i = 1; i < P.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs(dy * (P[i][0] - a[0]) - dx * (P[i][1] - a[1])) / L; if (d > far) { far = d; k = i; } } return far > e ? [...thin(P.slice(0, k + 1), e).slice(0, -1), ...thin(P.slice(k), e)] : [a, b]; };
const small = P => thin(P, .3).map(p => p.map(v => Math.round(v * 10) / 10));
const out = {}; for (const l of all.filter(l => l.project)) {
  const row = kit.ROWS.find(r => r.split('|')[0] === l.project); if (!row) { bad.push(`${l.project}: there is no such drawing in fifteen-strokes.js`); continue; }
  const [, , tip, cols, ...S] = row.split('|'), pair = cols.trim().split(/\s+/)[0], own = S.map(kit.API.read), pts = own.flatMap(s => s.P), X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(420 / (x1 - x0), 344 / (y1 - y0));
  const put = P => { const o = []; P.forEach((b, i) => { const a = P[i - 1] || b, m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * k / 4)); for (let j = i ? 1 : m; j <= m; j++) o.push([250 + (a[0] + (b[0] - a[0]) * j / m - (x0 + x1) / 2) * k, 200 + (a[1] + (b[1] - a[1]) * j / m - (y0 + y1) / 2) * k]); }); return o; };
  own.forEach((s, i) => { s.P = put(s.P); s.z = s.top ? 100 + i : s.c ? 50 - i : 90; });
  out[l.project] = { tip, steps: own.map(s => { const over = own.filter(o => o !== s && o.c && o.z > s.z); let best = [], cur = null; for (const p of s.P) { if (over.some(o => inside(o.P, p[0], p[1]))) { cur = null; continue; } if (!cur) cur = []; cur.push(p); if (cur.length > best.length) best = cur; } const c = s.c === 'A' ? pair[0] : s.c === 'B' ? pair[1] : s.c; return { say: s.say, z: s.z, P: small(best.length > 1 ? best : s.P), ...(c ? { c: kit.API.INK[c], F: small(s.P) } : {}) }; }) };
}
if (bad.length) { console.error(bad.join('\n') + `\n${bad.length} mistakes. Nothing was written.`); process.exit(1); }
const note = '/* made by "node build.js" in this folder. Do not change it by hand */\n';
fs.writeFileSync(HERE('lessons.js'), note + 'const LESSONS = ' + JSON.stringify(text.replace(/\n+/g, '\n').trim()) + ';\n');
fs.writeFileSync(HERE('projects.js'), note + 'const PROJECTS = ' + JSON.stringify(out) + ';\n');
console.log(`${levels.length} levels, ${all.length} lessons, ${Object.keys(out).length} projects, ${all.reduce((a, l) => a + (l.project ? out[l.project].steps.length + out[l.project].steps.some(s => s.F) : l.steps.length), 0)} steps`);
