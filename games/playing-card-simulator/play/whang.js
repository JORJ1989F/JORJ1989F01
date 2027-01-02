var P=null;
var CATS=['all','Animals','Food','Countries','Sports','Jobs','Space','Nature','Music','Body','Ocean','Science'];
var G={id:'whang',name:'Hangman',emoji:'🪢',tag:'Guess the word one letter at a time before the drawing is complete.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Single word'],['streak','Survival streak'],['race','Race 5 words']],def:'classic'},
 {g:'Variant',k:'cat',l:'Category',v:CATS.map(function(c){return [c,c==='all'?'Mixed':c]}),def:'all'},
 {g:'Settings',k:'lives',l:'Lives',v:[[3,'3'],[6,'6'],[8,'8'],[10,'10']],def:6},
 {g:'Settings',k:'len',l:'Word length',v:[['any','Any'],['short','Short'],['long','Long']],def:'any'},
 {g:'Settings',k:'hint',l:'Hint button',v:[[true,'On (costs a life)'],[false,'Off']],def:true}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.cat+' '+s.lives+' '+s.len},fmt:function(v){return ST.mode==='race'?v+' misses':ST.mode==='streak'?v+' words':v+' lives left'},
 how:'<p>Tap letters to guess the hidden word. Every wrong guess adds to the drawing and costs a life.</p><p><b>Single word</b> scores the lives you have left. <b>Survival</b> keeps feeding new words — lives carry over and you earn one back every 3 words. <b>Race</b> is 5 words in a row; fewest total misses wins.</p>',start:start,act:act};
function pool(){var a=ST.cat==='all'?cr(5,10):TH0[ST.cat].slice(),f=a.filter(function(w){return ST.len==='any'||(ST.len==='short'&&w.length<=5)||(ST.len==='long'&&w.length>=7)});return f.length>=3?f:a}
function start(){P={lives:ST.lives,miss:0,solved:0,seen:{},over:0,tot:0};physKey(function(k){if(k.length===1)act({a:'k',v:k})});nw()}
function nw(){var p=pool().filter(function(w){return !P.seen[w]});if(!p.length){P.seen={};p=pool()}P.w=pick(p);P.seen[P.w]=1;P.g={};P.wm=0;P.maxl=P.lives;draw()}
function svg(n,tot){var st=Math.round(n*10/Math.max(1,tot)),p=[];
 var parts=['<line x1="10" y1="118" x2="70" y2="118"/>','<line x1="30" y1="118" x2="30" y2="10"/>','<line x1="30" y1="10" x2="80" y2="10"/>','<line x1="80" y1="10" x2="80" y2="24"/>','<circle cx="80" cy="34" r="10"/>','<line x1="80" y1="44" x2="80" y2="80"/>','<line x1="80" y1="52" x2="64" y2="68"/>','<line x1="80" y1="52" x2="96" y2="68"/>','<line x1="80" y1="80" x2="66" y2="102"/>','<line x1="80" y1="80" x2="94" y2="102"/>'];
 return '<svg viewBox="0 0 120 125" style="height:min(34vh,170px);width:auto" fill="none" stroke="#ffd75e" stroke-width="4" stroke-linecap="round">'+parts.slice(0,st).join('')+(st>=10?'<circle cx="76" cy="32" r="1" fill="#ffd75e"/><circle cx="84" cy="32" r="1" fill="#ffd75e"/>':'')+'</svg>'}
function draw(){var w=P.w,sz=Math.min(38,Math.floor(($('table').clientWidth-20)/w.length)-4),h='<div id="kmsg" class="tc" style="margin:2px 0">'+(ST.cat==='all'?'Mystery word':'Category: '+ST.cat)+' · '+w.length+' letters</div><div class="tc">'+svg(P.wm,P.maxl)+'</div><div class="wrow" style="margin:6px 0">',st={};
 for(var i=0;i<w.length;i++)h+=tl(P.g[w[i]]?w[i]:'',sz,P.g[w[i]]?'f':'');
 h+='</div>';for(var c in P.g)st[c]=w.indexOf(c)>=0?'g':'x';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd(st,{noEnter:1,noBack:1})+'</div>');
 K_hud([['Lives',P.lives],[ST.mode==='race'?'Word':'Solved',ST.mode==='race'?(P.solved+1)+'/5':P.solved],[ST.mode==='race'?'Misses':'Misses',ST.mode==='race'?P.tot+P.wm:P.miss+P.wm]]);K_ctl([['hint','💡','Hint',!ST.hint]])}
function act(d){if(P.over||K.busy)return;
 if(d.a==='hint'){var un=P.w.split('').filter(function(c){return !P.g[c]});if(!un.length||P.lives<=1){toast('No hint available');return}P.g[pick(un)]=1;P.lives--;P.wm++;if(P.w.split('').every(function(c){return P.g[c]}))won();else draw();return}
 if(d.a!=='k'||d.v.length!==1||P.g[d.v])return;P.g[d.v]=1;
 if(P.w.indexOf(d.v)<0){P.lives--;P.wm++;draw();if(P.lives<=0){P.over=1;P.miss+=P.wm;K_end('Hanged 💀','The word was '+P.w.toUpperCase()+(ST.mode==='streak'?'<br>'+P.solved+' words solved':''),ST.mode==='streak'&&P.solved>0,ST.mode==='streak'?P.solved:null,700,ST.mode==='streak')}}
 else{draw();if(P.w.split('').every(function(c){return P.g[c]}))won()}}
function won(){P.solved++;P.miss+=P.wm;P.tot+=P.wm;draw();
 if(ST.mode==='classic'){P.over=1;K_end('Saved! 🎉','The word was '+P.w.toUpperCase(),true,P.lives,600)}
 else if(ST.mode==='race'){if(P.solved>=5){P.over=1;K_end('Done! 🎉','5 words · '+P.tot+' misses',true,P.tot,600)}else lock(700,nw)}
 else{if(P.solved%3===0)P.lives++;lock(700,nw)}}
K_run(G);
