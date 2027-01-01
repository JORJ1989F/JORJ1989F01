GKEY='bg_nim';
var GAME=(function(){var W=360,H=420;
var SETS={classic:[3,4,5],pyramid:[1,3,5,7],big:[5,7,9,11],single:[21],two:[8,13]};
function lim(s){return s.set==='single'?3:99}
function pos(s,h,i){var n=s.h.length,rw=Math.min(300/Math.max.apply(null,s.max.map(function(x){return Math.min(x,12)})),34);var cols=Math.min(s.max[h],12);var per=Math.min(s.max[h],12);var rowsN=Math.ceil(s.max[h]/12);var rh=Math.min(70,300/n);var x=W/2+(i%12-(Math.min(s.max[h],12)-1)/2)*Math.min(26,300/Math.min(s.max[h],12));var y=70+h*(rh+4)+(Math.floor(i/12))*22+rh/2-6;return[x,y]}
return{id:'nim',name:'Nim Stones',emoji:'🪨',tag:'A pure-logic duel: take stones, and don\'t be the one to take the last... or do!',sides:['Player 1','Player 2'],W:W,H:H,
how:'<p>Take turns removing stones from a <b>single row</b>. Tap a stone to take it and all the stones after it in that row.</p><p><b>Last stone wins</b> in Normal play; in <b>Misère</b> the player who takes the last stone loses. In the single-pile mode you may only take 1–3 at a time.</p><p>Hard computer plays perfectly — can you out-think it?</p>',
opts:[{k:'set',l:'Heaps',h:'',v:[['classic','3-4-5'],['pyramid','1-3-5-7'],['big','5-7-9-11'],['two','8-13'],['single','Pile of 21']],def:'classic'},{k:'mis',l:'Rule',h:'',v:[['n','Last stone wins'],['y','Misère']],def:'n'}],
init:function(o){var h=SETS[o.set||'classic'].slice();return{h:h,max:h.slice(),turn:0,mis:o.mis==='y',set:o.set||'classic',cnt:0,lastT:-1}},
moves:function(s){var R=[],L=lim(s);s.h.forEach(function(v,i){for(var n=1;n<=Math.min(v,L);n++)R.push({h:i,n:n})});return R},
play:function(s,m){var h=s.h.slice();h[m.h]-=m.n;return{h:h,max:s.max,turn:1-s.turn,mis:s.mis,set:s.set,cnt:s.cnt+1}},
over:function(s){if(s.h.some(function(v){return v>0}))return null;var last=1-s.turn;return{w:s.mis?s.turn:last,msg:s.mis?'The last stone was taken!':'Took the last stone!'}},
simple:function(s,lvl){var ms=this.moves(s);if(Math.random()<(lvl===1?.5:lvl===2?.18:0))return ms[Math.floor(Math.random()*ms.length)];var L=lim(s);
 if(L<99){var tot=s.h[0],t=s.mis?(tot-1)%(L+1):tot%(L+1);if(t===0)return{h:0,n:1};return{h:0,n:Math.min(t,L)}}
 var x=0,big=0;s.h.forEach(function(v){x^=v;if(v>1)big++});
 if(s.mis&&big===0){var ones=s.h.filter(function(v){return v===1}).length;var pick=s.h.findIndex(function(v){return v>0});return{h:pick,n:1}}
 if(s.mis&&big===1){var bi=s.h.findIndex(function(v){return v>1}),ones2=s.h.filter(function(v){return v===1}).length;return{h:bi,n:s.h[bi]-(ones2%2===0?1:0)}}
 if(x===0)return ms[Math.floor(Math.random()*ms.length)];for(var i=0;i<s.h.length;i++){var tg=s.h[i]^x;if(tg<s.h[i])return{h:i,n:s.h[i]-tg}}return ms[0]},
cells:function(s,m,hint){var r=[];for(var i=s.h[m.h];i<s.h[m.h]+m.n;i++){var p=pos(s,m.h,i);r.push([p[0],p[1],11])}return r},
legal:function(){return[]},
click:function(s,x,y){var best=null,bd=18;for(var h=0;h<s.h.length;h++)for(var i=0;i<s.h[h];i++){var p=pos(s,h,i),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best={h:h,i:i}}}if(!best)return null;var n=s.h[best.h]-best.i;if(n>lim(s))n=lim(s);return {h:best.h,n:n}},
draw:function(c,s,ui,B){U.felt(c,W,H,'#4a3a6a','#1a1030');s.h.forEach(function(v,h){var p0=pos(s,h,0);c.fillStyle='rgba(255,255,255,.06)';var rh=Math.min(70,300/s.h.length);U.rr(c,12,70+h*(rh+4),W-24,rh,14);c.fill();for(var i=0;i<s.max[h];i++){var p=pos(s,h,i);if(i<v){U.disc(c,p[0],p[1],11,['#ff7eb6','#6cf0c2','#ffd166','#8ab4ff','#c792ea'][(h+i)%5])}else{c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.arc(p[0],p[1],5,0,7);c.fill()}}U.txt(c,String(v),22,p0[1]+5,15,'#fff','left')});
 U.txt(c,s.mis?'MISÈRE — avoid taking the last stone':'Take the last stone to win',W/2,32,14,'#fff');U.txt(c,s.set==='single'?'Take 1–3 stones from the pile':'Tap a stone to take it and all after it in its row',W/2,H-12,11,'rgba(255,255,255,.7)')}}})();

B.init();
