var P=null;
var G={id:'wmulti',name:'Multi Guess',emoji:'🟦',tag:'Solve several hidden words at once — every guess counts on every board.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['seq','One at a time'],['timed','Timed 3:00']],def:'classic'},
 {g:'Board',k:'boards',l:'Boards',v:[[2,'2'],[3,'3'],[4,'4']],def:2},
 {g:'Board',k:'len',l:'Word length',v:[[4,'4'],[5,'5'],[6,'6']],def:5},
 {g:'Settings',k:'extra',l:'Extra guesses',v:[[3,'3'],[5,'5'],[7,'7']],def:5}],
 low:true,key:function(s){return s.mode+' '+s.boards+'b'+s.len+'+'+s.extra},fmt:function(v){return v+' guesses'},
 how:'<p>Every guess is played on all boards at the same time, so use each clue wisely. You get (boards + extra) guesses to solve every board.</p><p><b>One at a time</b> only shows the next board once the previous one is solved. <b>Timed</b> adds a 3-minute clock.</p>',start:start,act:act};
function ev(g,a){var r=[],c={},i;for(i=0;i<a.length;i++)c[a[i]]=(c[a[i]]||0)+1;for(i=0;i<g.length;i++)if(g[i]===a[i]){r[i]='g';c[g[i]]--}for(i=0;i<g.length;i++){if(r[i])continue;if(c[g[i]]>0){r[i]='y';c[g[i]]--}else r[i]='x'}return r}
function start(){var n=ST.len,pool=cl(n),as=[];while(as.length<ST.boards){var w=pick(pool);if(as.indexOf(w)<0)as.push(w)}
 P={n:n,max:ST.boards+ST.extra,as:as,sol:as.map(function(){return 0}),g:[],cur:'',over:0,t0:Date.now()};physKey(function(k){act({a:'k',v:k})});draw();if(ST.mode==='timed')loop(function(){hudu();if(Date.now()-P.t0>=180000&&!P.over){P.over=1;K_end('Time!','Solved '+P.sol.filter(Boolean).length+' of '+P.as.length+' boards',false,null,300)}})}
function active(b){return ST.mode!=='seq'||b===0||P.sol[b-1]}
function hudu(){if(ST.mode==='timed'){var s=Math.max(0,180-Math.floor((Date.now()-P.t0)/1000));K_hud([['Guess',P.g.length+'/'+P.max],['Solved',P.sol.filter(Boolean).length+'/'+P.as.length],['Time',K_fmt(s)]])}else K_hud([['Guess',P.g.length+'/'+P.max],['Solved',P.sol.filter(Boolean).length+'/'+P.as.length],['Boards',P.as.length]])}
function draw(){var T=$('table'),n=P.n,b=P.as.length,cols=b===2?2:b===3?3:2,bw=Math.floor((T.clientWidth-16-(cols-1)*10)/cols),sz=Math.max(14,Math.min(34,Math.floor((bw-(n-1)*3)/n))),st={},h='<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:4px 0">';
 for(var k=0;k<b;k++){var rows=P.sol[k]?P.sol[k]:P.max,hid=!active(k);h+='<div style="width:'+bw+'px;'+(hid?'opacity:.25':'')+'">';
  for(var r=0;r<rows;r++){h+='<div class="wrow" style="gap:3px;margin-bottom:3px">';var g=P.g[r];for(var i=0;i<n;i++){if(g){var c=ev(g,P.as[k])[i];h+=tl(g[i],sz,hid?'':c);if(!hid){var o=st[g[i]]||{};}}else if(r===P.g.length&&!P.sol[k]&&!hid)h+=tl(P.cur[i]||'',sz,P.cur[i]?'on':'');else h+=tl('',sz)}h+='</div>'}
  h+='</div>'}
 h+='</div>';K_set('<div style="display:flex;flex-direction:column;height:100%"><div id="wb" style="flex:1;overflow:auto">'+h+'</div>'+kbd({})+'</div>');hudu();var w=$('wb');if(w)w.scrollTop=w.scrollHeight}
function act(d){if(P.over||d.a!=='k')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){if(P.cur.length<P.n){toast('Not enough letters');return}if(!isW(P.cur)){toast('Not in word list');return}
  P.g.push(P.cur);var g=P.cur;P.cur='';
  P.as.forEach(function(a,k){if(!P.sol[k]&&active(k)&&g===a)P.sol[k]=P.g.length});draw();
  if(P.sol.every(Boolean)){P.over=1;K_end('All solved! 🎉',P.g.length+' guesses',true,P.g.length,700)}
  else if(P.g.length>=P.max){P.over=1;K_end('Out of guesses','Words: '+P.as.map(wup).join(', '),false,null,700)}}
 else if(P.cur.length<P.n){P.cur+=v;draw()}}
K_run(G);
