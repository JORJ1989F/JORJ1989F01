var P=null;
var G={id:'whid',name:'Hidden Words',emoji:'🔎',tag:'A real word is hiding in a string of random letters — tap its first and last letter.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 90 s'],['lives','Survival (3 lives)'],['race','Race 8 puzzles']],def:'timed'},
 {g:'Variant',k:'dir',l:'Direction',v:[['f','Forwards'],['b','Backwards'],['fb','Either way']],def:'f'},
 {g:'Board',k:'n',l:'Strip length',v:[[12,'12'],[18,'18'],[27,'27']],def:18},
 {g:'Board',k:'words',l:'Words hidden',v:[[1,'1'],[2,'2']],def:1},
 {g:'Settings',k:'len',l:'Word length',v:[['s','Short (4-5)'],['m','Medium (6-7)'],['l','Long (8+)']],def:'s'}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.dir+' '+s.n+' '+s.words+s.len},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' found'},
 how:'<p>Each puzzle is a jumble of letters hiding one or two real words. Tap the <b>first</b> letter and then the <b>last</b> letter of a word you spot. Any real word of 4+ letters counts.</p><p><b>Backwards</b> words are written in reverse. <b>Timed</b>: find as many as you can in 90 s. <b>Survival</b>: 3 misses end the run. <b>Race</b>: clear 8 puzzles quickly (misses add 5 s).</p>',start:start,act:act};
var FILL='bcdfghjklmnpqrstvwxzbcdfgmnprstwyj';
function start(){P={s:0,miss:0,over:0,seen:{},t0:Date.now(),pen:0};physKey(function(){});nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=90000&&!P.over){P.over=1;K_end('Time!',P.s+' puzzles · '+P.miss+' misses',true,P.s,300,true)}})}
function nw(){var r=ST.len==='s'?[4,5]:ST.len==='m'?[6,7]:[8,10],n=ST.n,ws=[],a=[],tot=0;
 for(var t=0;t<80;t++){ws=[];tot=0;for(var i=0;i<ST.words;i++){var w=pick(cr(r[0],r[1]).filter(function(x){return ws.indexOf(x)<0}));ws.push(w);tot+=w.length}if(tot+ST.words<=n)break}
 var gaps=n-tot,cuts=[];for(i=0;i<=ST.words;i++)cuts.push(0);for(i=0;i<gaps;i++)cuts[R(cuts.length)]++;var s='',pos=[];
 ws.forEach(function(w,i){var fl=''.split('');for(var k=0;k<cuts[i];k++)fl+=pick(FILL.split(''));s+=fl;var bw=(ST.dir==='b'||(ST.dir==='fb'&&Math.random()<.5))?w.split('').reverse().join(''):w;pos.push([s.length,s.length+w.length-1]);s+=bw});
 for(k=0;k<cuts[ws.length];k++)s+=pick(FILL.split(''));P.s0=s;P.ws=ws;P.pos=pos;P.found=[];P.a=null;P.msg='';draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Puzzle',(P.s+1)+'/8']:['Found',P.s],ST.mode==='timed'?['Left',Math.max(0,90-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:['Time',K_fmt(t)],['Misses',P.miss]])}
function draw(){var T=$('table'),n=P.s0.length,per=Math.min(9,Math.ceil(n/Math.ceil(n/9))),rows=Math.ceil(n/per),sz=Math.min(40,Math.floor((T.clientWidth-20)/per)-4),h='<div class="tc" id="kmsg" style="margin:8px 0;min-height:20px;color:#ffd75e;font-weight:800">'+(P.msg||('Find '+(ST.words>1?ST.words+' hidden words':'the hidden word')+(ST.dir!=='f'?' (could be backwards)':'')))+'</div>';
 for(var r=0;r<rows;r++){h+='<div class="wrow" style="margin-bottom:6px">';for(var c=0;c<per;c++){var i=r*per+c;if(i>=n)break;var inF=P.found.some(function(f){return i>=f[0]&&i<=f[1]}),sel=P.a===i;h+=tl(P.s0[i],sz,inF?'g':sel?'s':'f b','data-a="c" data-v="'+i+'"')}h+='</div>'}
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div class="tc" style="opacity:.7;margin-top:10px;font-size:13px">Found '+P.found.length+' of '+P.ws.length+' in this puzzle</div></div>');hudu();K_ctl([['skip','⏭','Skip']])}
function bad(){P.miss++;if(ST.mode==='race')P.pen+=5;if(ST.mode==='lives'&&P.miss>=3){P.over=1;K_end('Game over','Puzzles: '+P.s,P.s>0,P.s,300,true);return false}return true}
function act(d){if(P.over||K.busy)return;
 if(d.a==='skip'){P.msg='';if(bad()){toast('Hidden: '+P.ws.map(wup).join(', '));nw()}return}
 if(d.a!=='c')return;var i=+d.v;
 if(P.a==null){P.a=i;draw();return}
 var a=Math.min(P.a,i),b=Math.max(P.a,i);P.a=null;var s=P.s0.slice(a,b+1),rv=s.split('').reverse().join(''),w=null;
 if(s.length>=4&&isW(s)&&ST.dir!=='b')w=s;else if(rv.length>=4&&isW(rv)&&ST.dir!=='f')w=rv;
 if(w&&!P.found.some(function(f){return f[0]===a&&f[1]===b})){P.found.push([a,b]);P.msg='✔ '+w.toUpperCase();draw();if(P.found.length>=P.ws.length){P.s++;if(ST.mode==='race'&&P.s>=8){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🔎','8 puzzles in '+K_fmt(t),true,t,300);return}lock(500,nw)}}
 else{P.msg='Not a word';if(bad())draw()}}
K_run(G);
