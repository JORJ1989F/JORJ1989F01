var P=null;
var G={id:'wjotto',name:'Letter Lock',emoji:'🔐',tag:'Crack the secret word — each guess only tells you how many letters match.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['free','Free play'],['limit','12 guesses'],['pos','Count + place']],def:'free'},
 {g:'Board',k:'len',l:'Word length',v:[[4,'4'],[5,'5'],[6,'6']],def:4},
 {g:'Settings',k:'rep',l:'Repeated letters',v:[[false,'None in secret'],[true,'Allowed']],def:false}],
 low:true,key:function(s){return s.mode+' '+s.len+(s.rep?' r':'')},fmt:function(v){return v+' guesses'},
 how:'<p>A secret word is hidden. Guess a real word; the clue is the number of <b>letters in common</b> with the secret (position ignored). Use the notes row: tap a letter to cycle ? → ✔ (in) → ✖ (out).</p><p><b>Count + place</b> also tells you how many are in the exact right spot. <b>12 guesses</b> is a challenge limit.</p>',start:start,act:act};
function start(){var n=ST.len,pool=cl(n).filter(function(w){return ST.rep||srt(w).replace(/(.)\1+/g,'$1').length===n});P={n:n,ans:pick(pool),g:[],cur:'',nt:{},over:0};physKey(function(k){act({a:'k',v:k})});draw()}
function common(a,b){var c={},k=0,i;for(i=0;i<b.length;i++)c[b[i]]=(c[b[i]]||0)+1;for(i=0;i<a.length;i++)if(c[a[i]]>0){c[a[i]]--;k++}return k}
function draw(){var n=P.n,sz=Math.min(40,Math.floor(($('table').clientWidth-24-(n-1)*4)/n)),h='<div id="kmsg" class="tc" style="margin:4px 0">Find the '+n+'-letter secret word'+(ST.mode==='limit'?' · '+(12-P.g.length)+' left':'')+'</div><div style="max-height:'+Math.max(80,$('table').clientHeight-235)+'px;overflow:auto">';
 P.g.forEach(function(g){h+='<div class="wrow" style="align-items:center">'+g.w.split('').map(function(c){return tl(c,sz,'f')}).join('')+'<div class="chip" style="font-size:'+Math.round(sz*.5)+'px">'+g.c+(ST.mode==='pos'?' · '+g.p+'📍':'')+'</div></div>'});
 h+='</div><div class="wrow" style="margin-top:6px">';for(var i=0;i<n;i++)h+=tl(P.cur[i]||'',sz,P.cur[i]?'on':'');h+='</div><div class="wlist" style="margin:6px 0;gap:2px">';
 'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function(c){var s=P.nt[c]||0;h+='<div class="wt b" data-a="nt" data-v="'+c+'" style="width:22px;height:26px;font-size:13px;border-radius:5px;'+(s===1?'background:#2e9e5b;border-color:#2e9e5b':s===2?'background:#3a3550;color:#777;text-decoration:line-through':'')+'">'+c+'</div>'});
 h+='</div>';K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({}) +'</div>');K_hud([['Guesses',P.g.length],['Length',n],['Mode',ST.mode==='pos'?'Place':ST.mode==='limit'?'12 max':'Free']])}
function act(d){if(P.over)return;
 if(d.a==='nt'){P.nt[d.v]=((P.nt[d.v]||0)+1)%3;draw();return}
 if(d.a!=='k')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){if(P.cur.length<P.n){toast('Not enough letters');return}if(!isW(P.cur)){toast('Not in word list');return}
  if(P.g.some(function(g){return g.w===P.cur})){toast('Already guessed');return}
  var c=common(P.cur,P.ans),p=0;for(var i=0;i<P.n;i++)if(P.cur[i]===P.ans[i])p++;P.g.push({w:P.cur,c:c,p:p});var w=P.cur;P.cur='';draw();
  if(w===P.ans){P.over=1;K_end('Cracked! 🔓','The word was '+P.ans.toUpperCase()+' · '+P.g.length+' guesses',true,P.g.length,600)}
  else if(ST.mode==='limit'&&P.g.length>=12){P.over=1;K_end('Locked out','The word was '+P.ans.toUpperCase(),false,null,600)}}
 else if(P.cur.length<P.n){P.cur+=v;draw()}}
K_run(G);
