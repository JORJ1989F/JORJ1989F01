var P=null,sel=-1,pen=false;
var CO=['rgba(255,93,108,.28)','rgba(74,163,255,.28)','rgba(76,208,122,.28)','rgba(255,215,94,.28)','rgba(181,140,255,.28)','rgba(255,159,67,.28)'];
var G={id:'calcu',name:'Calcudoku',emoji:'➗',tag:'Latin-square maths puzzle: every boxed group must reach its target.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[4,'4×4'],[5,'5×5'],[6,'6×6']],def:5},{g:'Variant',k:'ops',l:'Operations',v:[['add','+ only'],['mul','+ and ×'],['all','+ − × ÷']],def:'all'},{g:'Variant',k:'cage',l:'Largest box',v:[[2,'2 squares'],[3,'3 squares'],[4,'4 squares']],def:3},{g:'Settings',k:'err',l:'Show conflicts',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+s.ops+' c'+s.cage},unit:'time',low:true,
 how:'<p>Fill the grid with 1 to N, once in each row and column. Each outlined box shows a <b>target</b> and an operation: the numbers inside must combine to give that target (for − and ÷, take the larger number first).</p><p>Tap a square, then a number. Use <b>Pencil</b> for notes. <b>Hint</b> fills a correct square.</p>',start:start,act:act};
function latin(n){var pm=shuf(Array.from({length:n},function(_,i){return i+1})),rp=shuf(Array.from({length:n},function(_,i){return i})),cp=shuf(Array.from({length:n},function(_,i){return i}));return rp.map(function(r){return cp.map(function(c){return pm[(r+c)%n]})})}
function start(){var n=ST.size,sol=latin(n),cg=[];for(var i=0;i<n*n;i++)cg.push(-1);var cages=[];
  shuf(cellsOf(n)).forEach(function(p){if(cg[p[0]*n+p[1]]>=0)return;var id=cages.length,cells=[p[0]*n+p[1]];cg[cells[0]]=id;var tgt=1+R(ST.cage);
    while(cells.length<tgt){var cand=[];cells.forEach(function(x){var r=Math.floor(x/n),c=x%n;[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function(q){if(q[0]>=0&&q[1]>=0&&q[0]<n&&q[1]<n&&cg[q[0]*n+q[1]]<0)cand.push(q[0]*n+q[1])})});if(!cand.length)break;var y=cand[R(cand.length)];cg[y]=id;cells.push(y)}
    cages.push({cells:cells})});
  cages.forEach(function(c){var v=c.cells.map(function(x){return sol[Math.floor(x/n)][x%n]}),o=[];
    if(v.length===1){c.op='';c.t=v[0];return}
    var sum=v.reduce(function(a,b){return a+b},0),prod=v.reduce(function(a,b){return a*b},1);o=['+'];if(ST.ops!=='add')o.push('×');
    if(v.length===2&&ST.ops==='all'){var a=Math.max(v[0],v[1]),b=Math.min(v[0],v[1]);o.push('−');if(a%b===0)o.push('÷')}
    c.op=o[R(o.length)];c.t=c.op==='+'?sum:c.op==='×'?prod:c.op==='−'?Math.max(v[0],v[1])-Math.min(v[0],v[1]):Math.max(v[0],v[1])/Math.min(v[0],v[1])});
  P={n:n,sol:sol,cg:cg,cages:cages,g:sol.map(function(r){return r.map(function(){return 0})}),nt:sol.map(function(r){return r.map(function(){return 0})}),hint:-1};sel=-1;pen=false;render()}
function cageOk(c){var n=P.n,v=c.cells.map(function(x){return P.g[Math.floor(x/n)][x%n]});if(v.indexOf(0)>=0)return null;
  if(c.op==='')return v[0]===c.t;if(c.op==='+')return v.reduce(function(a,b){return a+b},0)===c.t;if(c.op==='×')return v.reduce(function(a,b){return a*b},1)===c.t;
  var a=Math.max(v[0],v[1]),b=Math.min(v[0],v[1]);return c.op==='−'?a-b===c.t:a/b===c.t}
function conf(){var n=P.n,b={},g=P.g;for(var r=0;r<n;r++)for(var c=0;c<n;c++){var v=g[r][c];if(!v)continue;for(var i=0;i<n;i++){if(i!==c&&g[r][i]===v)b[r*n+c]=1;if(i!==r&&g[i][c]===v)b[r*n+c]=1}}
  P.cages.forEach(function(c){if(cageOk(c)===false)c.cells.forEach(function(x){b[x]=1})});return b}
function render(){var n=P.n,t=$('table'),s=Math.max(30,Math.min(62,Math.floor(Math.min(t.clientWidth-16,t.clientHeight-100)/n)-2)),bad=ST.err?conf():{};
  var h='<div style="display:grid;grid-template-columns:repeat('+n+','+s+'px);grid-auto-rows:'+s+'px;gap:0;background:#fff3;border:2px solid #fff">';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var i=r*n+c,id=P.cg[i],cg=P.cages[id],first=cg.cells.slice().sort(function(a,b){return a-b})[0]===i,v=P.g[r][c],nt=P.nt[r][c];
    function edge(rr,cc){return rr<0||cc<0||rr>=n||cc>=n||P.cg[rr*n+cc]!==id}
    var bd='border-top:'+(edge(r-1,c)?'2px solid #fff':'1px solid rgba(255,255,255,.12)')+';border-left:'+(edge(r,c-1)?'2px solid #fff':'1px solid rgba(255,255,255,.12)')+';border-bottom:'+(edge(r+1,c)?'2px solid #fff':'1px solid rgba(255,255,255,.12)')+';border-right:'+(edge(r,c+1)?'2px solid #fff':'1px solid rgba(255,255,255,.12)')+';';
    h+='<div data-a="c" data-i="'+i+'" style="position:relative;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:'+Math.round(s*.5)+'px;cursor:pointer;background:'+(bad[i]?'rgba(179,38,45,.8)':CO[id%CO.length])+';'+bd+(sel===i?'outline:3px solid #ffd75e;outline-offset:-3px;':'')+(P.hint===i?'box-shadow:inset 0 0 0 3px #7dffb0;':'')+'">'+(first?'<span style="position:absolute;left:2px;top:1px;font-size:'+Math.round(s*.27)+'px;font-weight:700">'+cg.t+cg.op+'</span>':'')+(v||(nt?'<span style="font-size:'+Math.round(s*.22)+'px;opacity:.8;word-break:break-all;line-height:1">'+nTxt(nt)+'</span>':''))+'</div>'}
  h+='</div>'+digitPad(n,0,'');K_set(h);K_hud([['Filled',P.g.flat().filter(Boolean).length+'/'+n*n],['Time','0:00','tm'],['Pencil',pen?'On':'Off']]);K_ctl([['pen','✏️','Pencil '+(pen?'on':'off'),0,pen],['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function nTxt(m){var s='';for(var i=1;i<=9;i++)if(m&(1<<i))s+=i;return s}
function chk(){var n=P.n;for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(!P.g[r][c])return;if(Object.keys(conf()).length)return;if(P.cages.every(function(c){return cageOk(c)}))K_end('Solved! 🎉','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){sel=+d.i;render()}
  else if(d.a==='d'&&sel>=0){var r=Math.floor(sel/P.n),c=sel%P.n,v=+d.v;K_push(P);P.hint=-1;if(pen&&v){if(P.g[r][c])return;P.nt[r][c]^=(1<<v)}else{P.g[r][c]=v;if(v)P.nt[r][c]=0}render();chk()}
  else if(d.a==='pen'){pen=!pen;render()}else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var w=[];for(var r2=0;r2<P.n;r2++)for(var c2=0;c2<P.n;c2++)if(P.g[r2][c2]!==P.sol[r2][c2])w.push([r2,c2]);if(w.length){K_push(P);var p=w[R(w.length)];P.g[p[0]][p[1]]=P.sol[p[0]][p[1]];P.hint=sel=p[0]*P.n+p[1];render();chk()}}}
K_run(G);
