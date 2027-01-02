var P=null;
var G={id:'wguess',name:'Word Guess',emoji:'🟩',tag:'Find the hidden word — green, yellow and grey clues guide every guess.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['hard','Hard'],['daily','Daily'],['blind','Blind']],def:'classic'},
 {g:'Board',k:'len',l:'Word length',v:[[4,'4'],[5,'5'],[6,'6'],[7,'7']],def:5},
 {g:'Board',k:'tries',l:'Guesses',v:[[4,'4'],[5,'5'],[6,'6'],[8,'8']],def:6}],
 low:true,key:function(s){return s.mode+' '+s.len+'x'+s.tries},fmt:function(v){return v+' guesses'},
 how:'<p>Type a real word of the chosen length and press ⏎. <b>Green</b> = right letter, right place. <b>Yellow</b> = in the word, wrong place. <b>Grey</b> = not in the word.</p><p><b>Hard</b> forces you to reuse every clue you have found. <b>Daily</b> gives everyone the same word today. <b>Blind</b> only tells you how many greens and yellows, not which tiles.</p>',start:start,act:act};
function ev(g,a){var r=[],c={},i;for(i=0;i<a.length;i++)c[a[i]]=(c[a[i]]||0)+1;for(i=0;i<g.length;i++)if(g[i]===a[i]){r[i]='g';c[g[i]]--}for(i=0;i<g.length;i++){if(r[i])continue;if(c[g[i]]>0){r[i]='y';c[g[i]]--}else r[i]='x'}return r}
function start(){var n=ST.len,pool=cl(n);P={n:n,max:ST.tries,ans:ST.mode==='daily'?dpick(pool,n):pick(pool),g:[],r:[],cur:'',over:0};physKey(function(k){act({a:'k',v:k})});draw()}
function hardErr(g){for(var j=0;j<P.g.length;j++){var p=P.g[j],r=P.r[j];for(var i=0;i<P.n;i++){if(r[i]==='g'&&g[i]!==p[i])return 'Letter '+(i+1)+' must be '+p[i].toUpperCase();if(r[i]==='y'&&g.indexOf(p[i])<0)return 'Guess must contain '+p[i].toUpperCase()}}return null}
function draw(){var T=$('table'),n=P.n,sz=Math.max(24,Math.min(54,Math.floor((T.clientWidth-24-(n-1)*4)/n),Math.floor((T.clientHeight-175-P.max*4)/P.max))),h='<div id="kmsg" class="tc" style="min-height:20px;margin:4px 0">'+(ST.mode==='blind'?'Blind: only counts are shown':ST.mode==='hard'?'Hard mode':ST.mode==='daily'?'Daily word':'Guess the '+n+'-letter word')+'</div>',st={};
 for(var r=0;r<P.max;r++){h+='<div class="wrow">';var g=P.g[r],rs=P.r[r];for(var i=0;i<n;i++){if(g){var c=rs[i];if(ST.mode==='blind')h+=tl(g[i],sz,'s');else{h+=tl(g[i],sz,c);var o=st[g[i]];if(!o||c==='g'||(c==='y'&&o==='x'))st[g[i]]=c}}else if(r===P.g.length)h+=tl(P.cur[i]||'',sz,P.cur[i]?'on':'');else h+=tl('',sz)}
  if(g&&ST.mode==='blind'){var gg=rs.filter(function(x){return x==='g'}).length,yy=rs.filter(function(x){return x==='y'}).length;h+='<div class="chip" style="align-self:center">🟩'+gg+' 🟨'+yy+'</div>'}h+='</div>'}
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd(ST.mode==='blind'?{}:st)+'</div>');K_hud([['Guess',Math.min(P.g.length+1,P.max)+'/'+P.max],['Length',n],['Mode',ST.mode]])}
function act(d){if(P.over||K.busy||d.a!=='k')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){if(P.cur.length<P.n){toast('Not enough letters');shk('.wrow:nth-of-type('+(P.g.length+2)+')');return}
  if(!isW(P.cur)){toast('Not in word list');shk('.wrow:nth-of-type('+(P.g.length+2)+')');return}
  if(ST.mode==='hard'){var e=hardErr(P.cur);if(e){toast(e);return}}
  var r=ev(P.cur,P.ans);P.g.push(P.cur);P.r.push(r);var g=P.cur;P.cur='';draw();
  if(g===P.ans){P.over=1;K_end('Solved! 🎉','The word was '+P.ans.toUpperCase()+'<br>'+P.g.length+' guess'+(P.g.length>1?'es':''),true,P.g.length,700)}
  else if(P.g.length>=P.max){P.over=1;K_end('Out of guesses','The word was '+P.ans.toUpperCase(),false,null,700)}}
 else if(P.cur.length<P.n){P.cur+=v;draw()}}
K_run(G);
