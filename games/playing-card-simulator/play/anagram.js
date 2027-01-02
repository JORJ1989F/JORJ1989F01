var TH={animals:'lion tiger zebra horse sheep mouse rabbit monkey giraffe dolphin penguin parrot turtle spider donkey camel eagle panda koala otter walrus gorilla leopard hamster',
food:'bread apple grape lemon mango pizza pasta salad cheese butter cookie banana carrot potato tomato cherry orange noodle burger candy muffin pretzel avocado pancake',
nature:'river ocean cloud storm forest desert island valley meadow flower mountain waterfall sunrise rainbow thunder breeze canyon glacier volcano pebble blossom horizon',
home:'chair table couch window carpet kitchen blanket pillow mirror shelf closet garden doorbell curtain lamp pantry balcony fridge toaster blender hallway cushion'};
var WL=[];Object.keys(TH).forEach(function(k){TH[k]=TH[k].split(' ');TH[k].forEach(function(w){WL.push(w)})});
var G={id:'anagram',name:'Anagram Rush',emoji:'🔤',tag:'Unscramble the letters into a word before the clock runs out.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 90 s'],['race','Race 10 words'],['zen','Relaxed']],def:'timed'},
 {g:'Variant',k:'theme',l:'Theme',v:[['all','Mixed'],['animals','Animals'],['food','Food'],['nature','Nature'],['home','Home']],def:'all'},
 {g:'Settings',k:'len',l:'Word length',v:[['any','Any'],['short','Short (≤5)'],['mid','Medium (6-7)'],['long','Long (8+)']],def:'any'},
 {g:'Settings',k:'hints',l:'Hints',h:'A hint places the next correct letter',v:[[true,'Allowed (+5 s)'],[false,'Off']],def:true}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.theme+' '+s.len+(s.hints?' h':'')},fmt:function(v){return ST.mode==='race'?tsec(v):v+' words'},
 how:'<p>Tap the scrambled letters in the right order to spell a word. Tap a placed letter to take it back. 🔀 reshuffles the tiles, 💡 places the next correct letter (+5 seconds), and ⏭ skips the word.</p><p><b>Timed</b> gives 90 seconds: score is how many words you solve. <b>Race</b> measures your time to solve 10 words, skips and hints add time. <b>Relaxed</b> has no clock. Pick a theme to narrow the word list.</p>',start:start,act:act};
function pool(){var a=ST.theme==='all'?WL:TH[ST.theme],f=a.filter(function(w){return ST.len==='any'||(ST.len==='short'&&w.length<=5)||(ST.len==='mid'&&w.length>=6&&w.length<=7)||(ST.len==='long'&&w.length>=8)});return f.length>=4?f:a}
function scr(w){var a=w.split(''),s=w;for(var i=0;i<20&&s===w;i++){shuf(a);s=a.join('')}return a}
function start(){P={s:0,sk:0,hn:0,el:0,left:90000,used:[],w:'',tiles:[],ans:[],pen:0,seen:{}};nextW();loop(function(dt){P.el+=dt;if(ST.mode==='timed'){P.left-=dt;if(P.left<=0){P.left=0;hud();fin();return}}hud()})}
function nextW(){var p=pool().filter(function(w){return !P.seen[w]});if(!p.length){P.seen={};p=pool()}P.w=pick(p);P.seen[P.w]=1;P.tiles=scr(P.w).map(function(c,i){return {c:c,u:false,i:i}});P.ans=[];draw()}
function hud(){var a=ST.mode==='timed'?['Time',Math.ceil(P.left/1000)+'s']:['Time',tsec(P.el+P.pen)];K_hud([['Solved',P.s+(ST.mode==='race'?'/10':'')],a,['Skips',P.sk]])}
function draw(){var w=P.w,sz=Math.min(46,Math.floor(($('table').clientWidth-24)/w.length)-6),h='<div id="kmsg">'+(ST.theme==='all'?'Unscramble the word':'Theme: '+ST.theme)+' · '+w.length+' letters</div><div style="display:flex;gap:5px;margin:16px 0 14px;justify-content:center">';
  for(var i=0;i<w.length;i++){var t=P.ans[i];h+='<div data-a="u" data-i="'+i+'" class="big" style="width:'+sz+'px;height:'+(sz+6)+'px;border-radius:9px;font-size:'+Math.round(sz*.6)+'px;text-transform:uppercase;background:'+(t?'#ffd75e':'rgba(255,255,255,.1)')+';color:#2a1d00;border-bottom:4px solid '+(t?'#b07a00':'#fff5')+'">'+(t?t.c:'')+'</div>'}
  h+='</div><div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center;max-width:'+($('table').clientWidth-12)+'px">';
  P.tiles.forEach(function(t){h+='<div data-a="t" data-i="'+t.i+'" class="big" style="width:'+sz+'px;height:'+(sz+6)+'px;border-radius:9px;font-size:'+Math.round(sz*.6)+'px;text-transform:uppercase;background:'+(t.u?'rgba(255,255,255,.06)':'#f4efe2')+';color:'+(t.u?'#fff2':'#14171c')+';box-shadow:inset 0 -4px 0 #0003;cursor:pointer">'+t.c+'</div>'});
  h+='</div>';K_set(h);hud();K_ctl([['shuf','🔀','Shuffle'],['hint','💡','Hint',!ST.hints],['skip','⏭','Skip']])}
function chk(){if(P.ans.length<P.w.length)return;var g=P.ans.map(function(t){return t.c}).join(''),ok=g===P.w||(WL.indexOf(g)>=0&&g.split('').sort().join('')===P.w.split('').sort().join(''));
  if(ok){P.s++;toast('✔ '+P.w);if(ST.mode==='race'&&P.s>=10){P.over=1;fin();return}later(350,nextW)}else{toast('Not a word — try again');var d=document.querySelectorAll('[data-a="u"]');d.forEach(function(e){e.classList.add('shk')})}}
function act(d){if(P.over)return;
  if(d.a==='t'){var t=P.tiles[+d.i];if(t.u||P.ans.length>=P.w.length)return;t.u=true;P.ans.push(t);draw();chk()}
  else if(d.a==='u'){var k=+d.i;if(!P.ans[k])return;var rm=P.ans.splice(k,P.ans.length-k);rm.forEach(function(t){t.u=false});draw()}
  else if(d.a==='shuf'){var rest=P.tiles.filter(function(t){return !t.u});var cs=shuf(rest.slice()),pos=P.tiles.map(function(t,i){return t.u?null:i}).filter(function(x){return x!==null});pos.forEach(function(p,j){P.tiles[p]=cs[j]});draw()}
  else if(d.a==='hint'){if(!ST.hints)return;var pre=0;while(pre<P.ans.length&&P.ans[pre].c===P.w[pre])pre++;P.tiles.forEach(function(t){t.u=false});P.ans=[];var n=Math.min(P.w.length-1,pre+1);
    for(var j=0;j<n;j++){var tt=P.tiles.find(function(t){return !t.u&&t.c===P.w[j]});tt.u=true;P.ans.push(tt)}
    P.hn++;if(ST.mode==='timed')P.left-=5000;else if(ST.mode==='race')P.pen+=5000;draw()}
  else if(d.a==='skip'){P.sk++;if(ST.mode==='timed')P.left-=3000;else if(ST.mode==='race')P.pen+=5000;toast('Skipped: '+P.w);nextW()}}
function fin(){P.over=1;if(ST.mode==='race'){var t=Math.round(P.el+P.pen);K_end('Done!','10 words in '+tsec(t),true,t,300,true)}else K_end(ST.mode==='timed'?'Time!':'Done','Solved '+P.s+' · skipped '+P.sk+' · hints '+P.hn,true,P.s,300,true)}
K_run(G);
