var P=null,sel=-1,pen=false;
var G={id:'sky',name:'Skyscrapers',emoji:'🏙️',tag:'Place buildings so every edge clue counts the right number you can see.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[4,'4×4'],[5,'5×5'],[6,'6×6']],def:5},{g:'Variant',k:'clues',l:'Edge clues',v:[['all','All sides'],['two','Two sides only']],def:'all'},{g:'Settings',k:'giv',l:'Given buildings',v:[[.25,'Several'],[.1,'A few'],[0,'None']],def:.1},{g:'Settings',k:'err',l:'Show conflicts',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+(s.clues==='two'?' 2side':'')+(s.giv===0?' nogiv':'')},unit:'time',low:true,
 how:'<p>Fill the grid with building heights 1 to N, once in each row and column. A clue outside the grid says how many buildings you can see looking along that row or column: taller buildings hide shorter ones behind them.</p><p>Tap a square, then a height. A clue turns green when it is satisfied.</p>',start:start,act:act};
function latin(n){var pm=shuf(Array.from({length:n},function(_,i){return i+1})),rp=shuf(Array.from({length:n},function(_,i){return i})),cp=shuf(Array.from({length:n},function(_,i){return i}));return rp.map(function(r){return cp.map(function(c){return pm[(r+c)%n]})})}
function vis(a){var m=0,c=0;a.forEach(function(v){if(v>m){m=v;c++}});return c}
function cl(g,n){var t=[],b=[],l=[],r=[];for(var i=0;i<n;i++){var col=g.map(function(x){return x[i]});t.push(vis(col));b.push(vis(col.slice().reverse()));l.push(vis(g[i]));r.push(vis(g[i].slice().reverse()))}return {t:t,b:b,l:l,r:r}}
function solve(n,gv,C,lim){var g=gv.map(function(r){return r.slice()}),cnt=0,steps=0;function ok(r,c){var v=g[r][c];for(var i=0;i<n;i++){if(i!==c&&g[r][i]===v)return false;if(i!==r&&g[i][c]===v)return false}
  var row=g[r];if(row.indexOf(0)<0){if(C.l[r]&&vis(row)!==C.l[r])return false;if(C.r[r]&&vis(row.slice().reverse())!==C.r[r])return false}
  var col=g.map(function(x){return x[c]});if(col.indexOf(0)<0){if(C.t[c]&&vis(col)!==C.t[c])return false;if(C.b[c]&&vis(col.slice().reverse())!==C.b[c])return false}return true}
  function rec(k){if(cnt>=lim||steps>80000)return;while(k<n*n&&gv[Math.floor(k/n)][k%n])k++;if(k===n*n){cnt++;return}var r=Math.floor(k/n),c=k%n;for(var v=1;v<=n;v++){steps++;g[r][c]=v;if(ok(r,c))rec(k+1);g[r][c]=0}}
  rec(0);return cnt}
function start(){var n=ST.size,sol=latin(n),C=cl(sol,n),gv=sol.map(function(r){return r.map(function(){return 0})});
  if(ST.clues==='two'){C.b=C.b.map(function(){return 0});C.r=C.r.map(function(){return 0})}
  // thin clues
  var all=[];['t','b','l','r'].forEach(function(s){for(var i=0;i<n;i++)if(C[s][i])all.push([s,i])});shuf(all);
  if(solve(n,gv,C,2)!==1){shuf(cellsOf(n)).some(function(x){gv[x[0]][x[1]]=sol[x[0]][x[1]];return solve(n,gv,C,2)===1})}
  all.forEach(function(a){var sv=C[a[0]][a[1]];C[a[0]][a[1]]=0;if(solve(n,gv,C,2)!==1)C[a[0]][a[1]]=sv});
  var keep=Math.round(n*n*ST.giv),cnt=gv.flat().filter(Boolean).length;shuf(cellsOf(n)).forEach(function(x){if(cnt>=keep)return;if(!gv[x[0]][x[1]]){gv[x[0]][x[1]]=sol[x[0]][x[1]];cnt++}});
  P={n:n,sol:sol,C:C,gv:gv.map(function(r){return r.map(Boolean)}),g:gv.map(function(r){return r.slice()}),nt:gv.map(function(r){return r.map(function(){return 0})}),hint:-1};sel=-1;pen=false;render()}
function conf(){var n=P.n,b={},g=P.g;for(var r=0;r<n;r++)for(var c=0;c<n;c++){var v=g[r][c];if(!v)continue;for(var i=0;i<n;i++){if(i!==c&&g[r][i]===v)b[r*n+c]=1;if(i!==r&&g[i][c]===v)b[r*n+c]=1}}return b}
function clueState(s,i){var n=P.n,C=P.C,line;if(s==='t')line=P.g.map(function(x){return x[i]});else if(s==='b')line=P.g.map(function(x){return x[i]}).reverse();else if(s==='l')line=P.g[i].slice();else line=P.g[i].slice().reverse();if(line.indexOf(0)>=0)return 0;return vis(line)===C[s][i]?1:2}
function render(){var n=P.n,t=$('table'),s=Math.max(28,Math.min(58,Math.floor(Math.min(t.clientWidth-20-3*(n+1),t.clientHeight-150-3*(n+1))/(n+2)))),bad=ST.err?conf():{};
  var h='<div style="display:grid;grid-template-columns:repeat('+(n+2)+','+s+'px);grid-auto-rows:'+s+'px;gap:3px">';
  function clue(sd,i){var v=P.C[sd][i];if(!v)return '<div></div>';var st=clueState(sd,i);return '<div style="display:flex;align-items:center;justify-content:center;font-weight:900;font-size:'+Math.round(s*.5)+'px;color:'+(st===1?'#7dffb0':st===2?'#ff8a8a':'#ffd75e')+'">'+v+'</div>'}
  h+='<div></div>';for(var c=0;c<n;c++)h+=clue('t',c);h+='<div></div>';
  for(var r=0;r<n;r++){h+=clue('l',r);for(c=0;c<n;c++){var i=r*n+c,v=P.g[r][c],nt=P.nt[r][c];h+='<div class="tl'+(sel===i?' sel':'')+(bad[i]?' bad':'')+(P.hint===i?' hint':'')+'" data-a="c" data-i="'+i+'" style="font-size:'+Math.round(s*.55)+'px;'+(P.gv[r][c]?'background:rgba(255,255,255,.28);':'')+'">'+(v||(nt?'<span style="font-size:'+Math.round(s*.24)+'px;line-height:1;opacity:.8">'+nTxt(nt)+'</span>':''))+'</div>'}h+=clue('r',r)}
  h+='<div></div>';for(c=0;c<n;c++)h+=clue('b',c);h+='<div></div></div>'+digitPad(n,0,'');
  K_set(h);K_hud([['Filled',P.g.flat().filter(Boolean).length+'/'+n*n],['Time','0:00','tm'],['Pencil',pen?'On':'Off']]);K_ctl([['pen','✏️','Pencil '+(pen?'on':'off'),0,pen],['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function nTxt(m){var s='';for(var i=1;i<=9;i++)if(m&(1<<i))s+=i;return s}
function chk(){var n=P.n;for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(!P.g[r][c])return;if(Object.keys(conf()).length)return;for(var s in P.C)for(var i=0;i<n;i++)if(P.C[s][i]&&clueState(s,i)!==1)return;K_end('Skyline complete! 🏙️','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){sel=+d.i;render()}
  else if(d.a==='d'&&sel>=0){var r=Math.floor(sel/P.n),c=sel%P.n,v=+d.v;if(P.gv[r][c])return;K_push(P);P.hint=-1;if(pen&&v){if(P.g[r][c])return;P.nt[r][c]^=(1<<v)}else{P.g[r][c]=v;if(v)P.nt[r][c]=0}render();chk()}
  else if(d.a==='pen'){pen=!pen;render()}else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var w=[];for(var r2=0;r2<P.n;r2++)for(var c2=0;c2<P.n;c2++)if(P.g[r2][c2]!==P.sol[r2][c2])w.push([r2,c2]);if(w.length){K_push(P);var p=w[R(w.length)];P.g[p[0]][p[1]]=P.sol[p[0]][p[1]];P.gv[p[0]][p[1]]=true;P.hint=sel=p[0]*P.n+p[1];render();chk()}}}
K_run(G);
