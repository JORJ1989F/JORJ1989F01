var P=null;
var G={id:'wgap',name:'Fill the Gaps',emoji:'🕳️',tag:'Letters have dropped out of the word — fill the blanks to make a real word.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','Survival (3 lives)'],['race','Race 10 words']],def:'timed'},
 {g:'Variant',k:'kind',l:'Blanks are',v:[['any','Any letters'],['vow','Vowels only'],['con','Consonants only']],def:'any'},
 {g:'Board',k:'blanks',l:'Blanks',v:[[1,'1'],[2,'2'],[3,'3']],def:2},
 {g:'Board',k:'len',l:'Word length',v:[['s','Short (4-5)'],['m','Medium (6-7)'],['l','Long (8-10)']],def:'m'}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.kind+' '+s.blanks+s.len},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' words'},
 how:'<p>Some letters are missing. Type letters to fill the blanks in order. Any real word that fits the pattern is accepted, not just the original. Backspace undoes the last letter.</p><p><b>Timed</b>: as many words as you can in 60 s. <b>Survival</b>: three mistakes ends the game. <b>Race</b>: finish 10 words as fast as possible (mistakes add 5 s).</p>',start:start,act:act};
function start(){P={s:0,miss:0,over:0,seen:{},t0:Date.now(),pen:0};physKey(function(k){act({a:'k',v:k})});nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000&&!P.over){P.over=1;K_end('Time!',P.s+' words · '+P.miss+' missed',true,P.s,300,true)}})}
function nw(){var r=ST.len==='s'?[4,5]:ST.len==='m'?[6,7]:[8,10],p=cr(r[0],r[1]).filter(function(w){return !P.seen[w]});if(!p.length){P.seen={};p=cr(r[0],r[1])}
 for(var t=0;t<40;t++){var w=pick(p),pos=[];for(var i=0;i<w.length;i++){var v='aeiou'.indexOf(w[i])>=0;if(ST.kind==='any'||(ST.kind==='vow'&&v)||(ST.kind==='con'&&!v))pos.push(i)}if(pos.length>=ST.blanks){shuf(pos);P.pos=pos.slice(0,ST.blanks).sort(function(a,b){return a-b});P.w=w;break}}
 P.seen[P.w]=1;P.fill='';P.draw=1;draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Word',(P.s+1)+'/10']:['Solved',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:['Time',K_fmt(t)],['Missed',P.miss]])}
function build(){var a=[],j=0;for(var i=0;i<P.w.length;i++){if(P.pos.indexOf(i)>=0){a.push(P.fill[j++]||null)}else a.push(P.w[i])}return a}
function draw(){var T=$('table'),sz=Math.min(46,Math.floor((T.clientWidth-20)/P.w.length)-5),b=build(),nb=P.fill.length,h='<div class="tc" style="margin:14px 0 6px;opacity:.8">Fill the '+(ST.blanks>1?ST.blanks+' blanks':'blank')+'</div><div class="wrow" style="margin:10px 0">';
 var j=0;for(var i=0;i<P.w.length;i++){if(P.pos.indexOf(i)>=0){h+=tl(b[i]||'',sz,b[i]?'s':'on','',b[i]?'':'border-style:dashed');j++}else h+=tl(P.w[i],sz,'f')}
 h+='</div><div class="tc" id="kmsg" style="min-height:22px;color:#ffd75e;font-weight:800">'+(P.msg||'')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({})+'</div>');hudu();K_ctl([['skip','⏭','Skip']])}
function ok(w){P.s++;toast('✔ '+w.toUpperCase());if(ST.mode==='race'&&P.s>=10){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🕳️','10 words in '+K_fmt(t),true,t,300);return}lock(350,nw)}
function bad(){P.miss++;if(ST.mode==='race')P.pen+=5;if(ST.mode==='lives'&&P.miss>=3){P.over=1;K_end('Game over','Words: '+P.s,P.s>0,P.s,300,true);return false}return true}
function act(d){if(P.over||K.busy)return;
 if(d.a==='skip'){toast('It was '+P.w.toUpperCase());if(bad())nw();return}
 if(d.a!=='k')return;var v=d.v;
 if(v==='back'){P.fill=P.fill.slice(0,-1);draw()}
 else if(v==='enter'){if(P.fill.length<P.pos.length){toast('Fill every blank');return}var w=build().join('');if(isW(w)){ok(w)}else{toast(w.toUpperCase()+' is not a word');P.fill='';if(bad())draw()}}
 else if(P.fill.length<P.pos.length){P.fill+=v;P.msg='';draw();if(P.fill.length===P.pos.length){var w2=build().join('');if(isW(w2))ok(w2)}}}
K_run(G);
