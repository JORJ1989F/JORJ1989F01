var P=null,sel=-1;
var G={id:'futo',name:'Futoshiki',emoji:'🔣',tag:'Latin-square puzzle with greater-than and less-than clues.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[4,'4×4'],[5,'5×5'],[6,'6×6'],[7,'7×7']],def:5},{g:'Variant',k:'giv',l:'Given numbers',v:[[.3,'Many'],[.18,'Some'],[.06,'Almost none']],def:.18},{g:'Settings',k:'err',l:'Show conflicts',v:[[true,'On'],[false,'Off']],def:true},{g:'Settings',k:'note',l:'Pencil notes',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+(s.giv>.25?' easy':s.giv<.1?' hard':'')},unit:'time',low:true,
 how:'<p>Put the numbers 1 to N in every row and every column exactly once. The <b>&lt;</b> and <b>&gt;</b> signs between squares tell you which neighbour is larger.</p><p>Tap a square, then a number. With <b>Pencil</b> on, numbers become small notes. Each puzzle has exactly one solution.</p>',start:start,act:act};
var pen=false;
function solve(n,gv,ineq,lim){var g=gv.map(function(r){return r.slice()}),cnt=0,sol=null,steps=0;function ok(r,c,v){for(var i=0;i<n;i++){if(i!==c&&g[r][i]===v)return false;if(i!==r&&g[i][c]===v)return false}
  var a=ineq[r*n+c];/* [right,down] */var L=c>0?ineq[r*n+c-1][0]:0,U=r>0?ineq[(r-1)*n+c][1]:0;
  if(a[0]){var o=g[r][c+1];if(o>0&&(a[0]===1?!(v<o):!(v>o)))return false}if(a[1]){o=g[r+1][c];if(o>0&&(a[1]===1?!(v<o):!(v>o)))return false}
  if(L){o=g[r][c-1];if(o>0&&(L===1?!(o<v):!(o>v)))return false}if(U){o=g[r-1][c];if(o>0&&(U===1?!(o<v):!(o>v)))return false}return true}
  function rec(k){if(cnt>=lim||steps>40000)return;while(k<n*n&&gv[Math.floor(k/n)][k%n])k++;if(k===n*n){cnt++;if(!sol)sol=g.map(function(r){return r.slice()});return}var r=Math.floor(k/n),c=k%n;for(var v=1;v<=n;v++){steps++;if(ok(r,c,v)){g[r][c]=v;rec(k+1);g[r][c]=0}}}
  // givens must satisfy; start
  rec(0);return {n:cnt,sol:sol,steps:steps}}
function latin(n){var g=[];for(var r=0;r<n;r++){g.push([]);for(var c=0;c<n;c++)g[r].push((r+c)%n+1)}var p=shuf(cellsOf(n).map(function(x){return x[0]+1}).slice(0,n));var pm=shuf(Array.from({length:n},function(_,i){return i+1})),rp=shuf(Array.from({length:n},function(_,i){return i})),cp=shuf(Array.from({length:n},function(_,i){return i}));return rp.map(function(r){return cp.map(function(c){return pm[g[r][c]-1]})})}
function start(){var n=ST.size,sol=latin(n),ineq=[];for(var i=0;i<n*n;i++)ineq.push([0,0]);
  var pairs=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++){if(c<n-1)pairs.push([r,c,0]);if(r<n-1)pairs.push([r,c,1])}shuf(pairs);
  var gv=sol.map(function(r){return r.map(function(){return 0})});
  // add inequalities until unique with no givens (or enough)
  var empty=gv.map(function(r){return r.slice()});var added=0;pairs.forEach(function(p){var o=p[2]?sol[p[0]+1][p[1]]:sol[p[0]][p[1]+1],v=sol[p[0]][p[1]];ineq[p[0]*n+p[1]][p[2]]=v<o?1:2;added++});
  // all pairs present => very likely unique; now prune inequalities then reveal givens
  var all=pairs.slice();shuf(all);
  all.forEach(function(p){var sv=ineq[p[0]*n+p[1]][p[2]];ineq[p[0]*n+p[1]][p[2]]=0;if(solve(n,empty,ineq,2).n!==1)ineq[p[0]*n+p[1]][p[2]]=sv});
  var keep=Math.round(n*n*ST.giv),cells=shuf(cellsOf(n));var gvv=empty;
  if(solve(n,gvv,ineq,2).n!==1){cells.forEach(function(x){if(solve(n,gvv,ineq,2).n===1)return;gvv[x[0]][x[1]]=sol[x[0]][x[1]]})}
  var cnt=gvv.flat().filter(function(v){return v}).length;cells.forEach(function(x){if(cnt>=keep)return;if(!gvv[x[0]][x[1]]){gvv[x[0]][x[1]]=sol[x[0]][x[1]];cnt++}});
  P={n:n,sol:sol,ineq:ineq,gv:gvv.map(function(r){return r.map(function(v){return !!v})}),g:gvv.map(function(r){return r.slice()}),nt:sol.map(function(r){return r.map(function(){return 0})}),hint:-1};sel=-1;pen=false;render()}
function conf(){var n=P.n,b={},g=P.g;for(var r=0;r<n;r++)for(var c=0;c<n;c++){var v=g[r][c];if(!v)continue;for(var i=0;i<n;i++){if(i!==c&&g[r][i]===v)b[r*n+c]=1;if(i!==r&&g[i][c]===v)b[r*n+c]=1}
  var a=P.ineq[r*n+c];if(a[0]&&g[r][c+1]&&(a[0]===1?!(v<g[r][c+1]):!(v>g[r][c+1]))){b[r*n+c]=1;b[r*n+c+1]=1}if(a[1]&&g[r+1][c]&&(a[1]===1?!(v<g[r+1][c]):!(v>g[r+1][c]))){b[r*n+c]=1;b[(r+1)*n+c]=1}}return b}
function render(){var n=P.n,t=$('table'),s=Math.max(26,Math.min(60,Math.floor((Math.min(t.clientWidth-16,t.clientHeight-110)-0)/(n*1.35)))),gap=Math.round(s*.35),bad=ST.err?conf():{};
  var h='<div style="display:grid;grid-template-columns:repeat('+n+','+s+'px);grid-auto-rows:'+s+'px;gap:'+gap+'px;position:relative">';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var i=r*n+c,v=P.g[r][c],a=P.ineq[i],note=P.nt[r][c];
    h+='<div class="tl'+(sel===i?' sel':'')+(bad[i]?' bad':'')+(P.hint===i?' hint':'')+'" data-a="c" data-i="'+i+'" style="position:relative;overflow:visible;font-size:'+Math.round(s*.55)+'px;'+(P.gv[r][c]?'background:rgba(255,255,255,.28);':'')+'">'+(v||(note?'<span style="font-size:'+Math.round(s*.24)+'px;line-height:1;opacity:.8;word-break:break-all;padding:2px">'+noteTxt(note)+'</span>':''))
      +(a[0]?'<b style="position:absolute;right:'+(-gap-1)+'px;top:50%;width:'+gap+'px;margin-top:-10px;font-size:'+Math.round(gap*1.1)+'px;line-height:20px;text-align:center;color:#ffd75e">'+(a[0]===1?'‹':'›')+'</b>':'')
      +(a[1]?'<b style="position:absolute;bottom:'+(-gap-2)+'px;left:50%;height:'+gap+'px;margin-left:-10px;width:20px;font-size:'+Math.round(gap*1.1)+'px;line-height:'+gap+'px;text-align:center;color:#ffd75e;transform:rotate(90deg)">'+(a[1]===1?'‹':'›')+'</b>':'')+'</div>'}
  h+='</div>'+digitPad(n,0,'');K_set(h);K_hud([['Filled',P.g.flat().filter(function(v){return v}).length+'/'+n*n],['Time','0:00','tm'],['Pencil',pen?'On':'Off']]);
  K_ctl([['pen','✏️','Pencil '+(pen?'on':'off'),!ST.note,pen],['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function noteTxt(m){var s='';for(var i=1;i<=9;i++)if(m&(1<<i))s+=i;return s}
function chk(){var n=P.n;for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(!P.g[r][c])return;if(Object.keys(conf()).length)return;K_end('Solved! 🎉','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){sel=+d.i;render()}
  else if(d.a==='d'&&sel>=0){var r=Math.floor(sel/P.n),c=sel%P.n,v=+d.v;if(P.gv[r][c])return;K_push(P);P.hint=-1;
    if(pen&&v){if(P.g[r][c])return;P.nt[r][c]^=(1<<v)}else{P.g[r][c]=v;if(v)P.nt[r][c]=0;if(v)for(var i=0;i<P.n;i++){P.nt[r][i]&=~(1<<v);P.nt[i][c]&=~(1<<v)}}render();chk()}
  else if(d.a==='pen'){pen=!pen;render()}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var w=[];for(var r2=0;r2<P.n;r2++)for(var c2=0;c2<P.n;c2++)if(P.g[r2][c2]!==P.sol[r2][c2])w.push([r2,c2]);if(w.length){K_push(P);var p=w[R(w.length)];P.g[p[0]][p[1]]=P.sol[p[0]][p[1]];P.gv[p[0]][p[1]]=true;P.hint=sel=p[0]*P.n+p[1];render();chk()}}}
K_run(G);
