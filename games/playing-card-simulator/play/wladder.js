var P=null,IDX={};
var G={id:'wladder',name:'Word Ladder',emoji:'🪜',tag:'Turn one word into another, changing a single letter at a time.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['limit','Par + 2 moves'],['timed','Timed 2:00']],def:'classic'},
 {g:'Board',k:'len',l:'Word length',v:[[4,'4'],[5,'5'],[6,'6']],def:4},
 {g:'Board',k:'steps',l:'Ladder size',v:[['s','Short (3-4)'],['m','Medium (5-6)'],['l','Long (7-9)']],def:'m'},
 {g:'Settings',k:'hints',l:'Hints',v:[[true,'On'],[false,'Off']],def:true}],
 low:true,key:function(s){return s.mode+' '+s.len+' '+s.steps},fmt:function(v){return v+' moves'},
 how:'<p>Start at the top word and reach the target word. Each step changes <b>exactly one letter</b> and must be a real word. Tap a letter tile of your current word, then press a letter to change it.</p><p>Par is the shortest possible ladder. <b>Par + 2</b> ends if you run out of moves; <b>Timed</b> gives 2 minutes. 💡 shows the next word on a shortest ladder.</p>',start:start,act:act};
function pat(w,i){return w.slice(0,i)+'_'+w.slice(i+1)}
function idx(n){if(IDX[n])return IDX[n];var m={};wl(n).concat(n===3?ANSL.filter(function(w){return w.length===3}):[]).forEach(function(w){for(var i=0;i<n;i++){var p=pat(w,i);(m[p]=m[p]||[]).push(w)}});return IDX[n]=m}
function nb(w){var m=idx(w.length),r=[];for(var i=0;i<w.length;i++)(m[pat(w,i)]||[]).forEach(function(x){if(x!==w&&r.indexOf(x)<0)r.push(x)});return r}
function bfs(a,b){var prev={},q=[a],seen={};seen[a]=1;while(q.length){var w=q.shift();if(w===b){var p=[w];while(prev[p[0]])p.unshift(prev[p[0]]);return p}nb(w).forEach(function(x){if(!seen[x]){seen[x]=1;prev[x]=w;q.push(x)}})}return null}
function mk(){var n=ST.len,want=ST.steps==='s'?[3,4]:ST.steps==='l'?[7,9]:[5,6],pool=cl(n).filter(function(w){return nb(w).length>=2});if(n===3)pool=wl(3,ANSL).concat(ALLW.filter(function(w){return w.length===3}));
 var best=null;for(var t=0;t<80;t++){var s=pick(pool),w=s,k=want[0]+R(want[1]-want[0]+1),seen={},pw=[s];seen[s]=1;for(var i=0;i<k;i++){var c=nb(w).filter(function(x){return !seen[x]});if(!c.length)break;w=pick(c);seen[w]=1;pw.push(w)}var fw=null;for(var j=pw.length-1;j>=Math.max(2,want[0]-1);j--)if(ANSS[pw[j]]){fw=pw[j];break}if(!fw)continue;w=fw;
  var p=bfs(s,w);if(p&&p.length-1>=want[0]-1){if(!best||Math.abs(p.length-1-want[0])<Math.abs(best.length-1-want[0]))best=p;if(p.length-1>=want[0]&&p.length-1<=want[1]+1){best=p;break}}}
 return best}
function start(){var p=mk();if(!p||p.length<3){p=bfs('cold','warm')||['cold','cord','card','ward','warm']}P={n:p[0].length,s:p[0],e:p[p.length-1],par:p.length-1,ch:[p[0]],cur:p[0],sel:null,over:0,t0:Date.now(),hn:0};physKey(function(k){if(k.length===1)act({a:'k',v:k})});draw();
 if(ST.mode==='timed')loop(function(){hudu();if(Date.now()-P.t0>=120000&&!P.over){P.over=1;K_end('Time!','Not at the target in time',false,null,300)}})}
function hudu(){var m=P.ch.length-1;K_hud([['Moves',m+(ST.mode==='limit'?'/'+(P.par+2):'')],['Par',P.par],ST.mode==='timed'?['Time',K_fmt(Math.max(0,120-Math.floor((Date.now()-P.t0)/1000)))]:['Target',P.e.toUpperCase()]])}
function draw(){var T=$('table'),n=P.n,sz=Math.min(44,Math.floor((T.clientWidth-30-(n-1)*5)/n)),h='<div id="kmsg" class="tc" style="margin:4px 0">Reach <b style="color:#ffd75e">'+P.e.toUpperCase()+'</b> — tap a tile, then a letter</div><div id="lad" style="max-height:'+Math.max(90,T.clientHeight-235)+'px;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:4px">';
 P.ch.forEach(function(w,j){var last=j===P.ch.length-1;h+='<div class="wrow" style="margin:0">';for(var i=0;i<n;i++){var diff=j>0&&P.ch[j-1][i]!==w[i];h+=last&&j>0&&false?'':tl(w[i],sz,(last&&P.cur!==w?'':(diff?'s':'f')))}h+='</div>'});
 h+='<div class="wrow" style="margin:2px 0;padding-top:4px;border-top:2px dashed rgba(255,255,255,.2)">';for(var i=0;i<n;i++)h+=tl(P.cur[i],sz,'b'+(P.sel===i?' on':''),'data-a="p" data-v="'+i+'"');h+='</div></div>';
 h+='<div class="tc" style="margin:4px 0;opacity:.8;font-size:13px">Target: '+P.e.toUpperCase()+'</div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({},{noEnter:1,noBack:1})+'</div>');hudu();K_ctl([['hint','💡','Hint',!ST.hints],['undo','↩️','Undo',P.ch.length<2]]);var l=$('lad');if(l)l.scrollTop=l.scrollHeight}
function mv(w){P.ch.push(w);P.cur=w;P.sel=null;draw();if(w===P.e){P.over=1;var m=P.ch.length-1;K_end('Reached '+P.e.toUpperCase()+'! 🪜',m+' moves (par '+P.par+')'+(P.hn?' · '+P.hn+' hints':''),true,m+P.hn,600)}
 else if(ST.mode==='limit'&&P.ch.length-1>=P.par+2){P.over=1;K_end('Out of moves','Par was '+P.par,false,null,500)}}
function act(d){if(P.over)return;
 if(d.a==='p'){P.sel=+d.v;draw();return}
 if(d.a==='undo'){if(P.ch.length>1){P.ch.pop();P.cur=P.ch[P.ch.length-1];P.sel=null;draw()}return}
 if(d.a==='hint'){var p=bfs(P.cur,P.e);if(p&&p.length>1){P.hn++;P.sel=null;toast('Try: '+p[1].toUpperCase());}return}
 if(d.a!=='k'||d.v.length!==1)return;if(P.sel==null){toast('Tap a tile first');return}
 var w=P.cur.slice(0,P.sel)+d.v+P.cur.slice(P.sel+1);if(w===P.cur)return;
 if(!isW(w)&&!(w.length===3&&idx(3)[pat(w,0)])){toast(w.toUpperCase()+' is not a word');return}
 if(P.ch.indexOf(w)>=0){toast('Already used');return}mv(w)}
K_run(G);
