var P=null;
var G={id:'wpyr',name:'Word Shrink',emoji:'🔻',tag:'Drop a letter, rearrange, and keep forming words all the way down.',
 opts:[{g:'Variant',k:'dir',l:'Direction',v:[['shrink','Shrink (remove)'],['grow','Grow (add)']],def:'shrink'},
 {g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['timed','Timed 2:00']],def:'classic'},
 {g:'Board',k:'len',l:'Big word length',v:[[6,'6'],[7,'7'],[8,'8']],def:6},
 {g:'Settings',k:'hints',l:'Hints',v:[[true,'On (+10 s)'],[false,'Off']],def:true}],
 low:true,key:function(s){return s.dir+' '+s.mode+' '+s.len},fmt:function(v){return K_fmt(v)},
 how:'<p><b>Shrink:</b> start with a long word, remove <b>one letter</b>, rearrange the rest and type a new word. Repeat until you reach 4 letters. <b>Grow:</b> start at 4 letters and add one letter each step, rearranging as you like.</p><p>Example: PLANET → PLANE → PANEL → PLAN → …. Each new word must use the letters of the previous one. 💡 reveals the first letter of the next word (+10 s).</p>',start:start,act:act};
function chain(n){for(var t=0;t<60;t++){var w=pick(cl(n)),c=[w];while(c[c.length-1].length>4){var L=c[c.length-1],nx=wl(L.length-1).filter(function(x){return subset(x,L)&&c.indexOf(x)<0});if(!nx.length)break;c.push(pick(nx))}if(c[c.length-1].length===4)return c}return null}
function start(){var c=chain(ST.len)||['planet','plane','plan','pan'.length?'lane':'lane'];c=c.slice();if(ST.dir==='grow')c.reverse();P={c:c,i:0,cur:'',over:0,t0:Date.now(),hn:0,pen:0};physKey(function(k){act({a:'k',v:k})});draw();if(ST.mode==='timed')loop(function(){hudu();if(Date.now()-P.t0>=120000&&!P.over){P.over=1;K_end('Time!','Reached '+P.c[P.i].toUpperCase(),false,null,300)}})}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([['Step',(P.i+1)+'/'+P.c.length],[ST.mode==='timed'?'Left':'Time',K_fmt(ST.mode==='timed'?Math.max(0,120-t):t)],['Hints',P.hn]])}
function draw(){var T=$('table'),tl0=ST.dir==='shrink'?P.c[P.i].length-1:P.c[P.i].length+1,sz=Math.min(40,Math.floor((T.clientWidth-30)/Math.max(P.c[0].length,P.c[P.c.length-1].length))-4),h='<div id="kmsg" class="tc" style="margin:4px 0">'+(ST.dir==='shrink'?'Remove one letter, rearrange → ':'Add one letter, rearrange → ')+tl0+' letters</div><div id="pl" style="max-height:'+Math.max(90,T.clientHeight-235)+'px;overflow:auto">';
 for(var j=0;j<=P.i;j++){h+='<div class="wrow">'+P.c[j].split('').map(function(c){return tl(c,sz,j===P.i?'s':'f')}).join('')+'</div>'}
 h+='<div class="wrow" style="margin-top:6px">';for(var i=0;i<tl0;i++)h+=tl(P.cur[i]||'',sz,P.cur[i]?'on':'');h+='</div></div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({})+'</div>');hudu();K_ctl([['hint','💡','Hint',!ST.hints]]);var l=$('pl');if(l)l.scrollTop=l.scrollHeight}
function act(d){if(P.over||K.busy)return;
 if(d.a==='hint'){var pv=P.c[P.i],Ln=pv.length+(ST.dir==='shrink'?-1:1),cs=wl(Ln).filter(function(x){return ST.dir==='shrink'?subset(x,pv):subset(pv,x)});var nx=cs.indexOf(P.c[P.i+1])>=0?P.c[P.i+1]:cs[0];if(nx){P.hn++;P.pen+=10;toast('Starts with '+nx[0].toUpperCase());hudu()}return}
 if(d.a!=='k')return;var v=d.v,L=ST.dir==='shrink'?P.c[P.i].length-1:P.c[P.i].length+1;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){if(P.cur.length<L){toast('Need '+L+' letters');return}var w=P.cur,pv=P.c[P.i],ok=ST.dir==='shrink'?subset(w,pv):subset(pv,w);
  if(!ok){toast('Must use the letters of '+pv.toUpperCase());return}if(!isW(w)){toast('Not in word list');return}
  P.cur='';P.i++;if(P.c[P.i]!==w)P.c[P.i]=w;
  if(P.i>=P.c.length-1&&(ST.dir==='shrink'?w.length<=4:w.length>=P.c[0].length+P.c.length-1)){P.i=P.c.length-1;P.over=1;draw();var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🔻','Finished in '+K_fmt(t),true,t,600);return}draw()}
 else if(P.cur.length<L){P.cur+=v;draw()}}
K_run(G);
