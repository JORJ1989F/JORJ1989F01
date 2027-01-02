var P=null;
var G={id:'takuzu',name:'Takuzu',emoji:'⚫',tag:'Fill the grid with 0s and 1s using three simple rules.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[4,'4×4'],[6,'6×6'],[8,'8×8'],[10,'10×10']],def:6},{g:'Variant',k:'uniq',l:'Unique rows',v:[[true,'Rows & columns unique'],[false,'Repeats allowed']],def:true},{g:'Settings',k:'hard',l:'Clues',v:[[.45,'Many'],[.32,'Normal'],[.22,'Few']],def:.32},{g:'Settings',k:'err',l:'Show conflicts',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+(s.uniq?'':' rep')+(s.hard>.4?' easy':s.hard<.25?' hard':'')},unit:'time',low:true,
 how:'<p>Fill every square with a 0 or a 1. Rules: <b>no more than two</b> of the same digit side by side in any row or column; each row and column holds <b>equally many</b> 0s and 1s; and (in the unique variant) no two rows or two columns are identical.</p><p>Tap a square to cycle empty → 0 → 1. Given squares are locked. Each puzzle has exactly one solution.</p>',start:start,act:act};
function okPartial(g,n,uniq){for(var r=0;r<n;r++){var a=g[r],c0=0,c1=0;for(var i=0;i<n;i++){if(a[i]===0)c0++;if(a[i]===1)c1++;if(i>1&&a[i]>=0&&a[i]===a[i-1]&&a[i]===a[i-2])return false}if(c0>n/2||c1>n/2)return false}
  for(var c=0;c<n;c++){var z=0,o=0;for(r=0;r<n;r++){var v=g[r][c];if(v===0)z++;if(v===1)o++;if(r>1&&v>=0&&v===g[r-1][c]&&v===g[r-2][c])return false}if(z>n/2||o>n/2)return false}
  if(uniq){for(r=0;r<n;r++)if(g[r].indexOf(-1)<0)for(var q=r+1;q<n;q++)if(g[q].indexOf(-1)<0&&g[q].join()===g[r].join())return false;
    for(c=0;c<n;c++){var cc=g.map(function(x){return x[c]});if(cc.indexOf(-1)>=0)continue;for(q=c+1;q<n;q++){var d=g.map(function(x){return x[q]});if(d.indexOf(-1)<0&&d.join()===cc.join())return false}}}return true}
function okAt(g,n,r,c,uniq){var half=n/2,i,v,z,o,run,last,q;
  z=0;o=0;run=0;last=-1;for(i=0;i<n;i++){v=g[r][i];if(v===0)z++;else if(v===1)o++;run=v>=0&&v===last?run+1:1;last=v;if(v>=0&&run>2)return false}if(z>half||o>half)return false;
  var rowFull=z+o===n;z=0;o=0;run=0;last=-1;for(i=0;i<n;i++){v=g[i][c];if(v===0)z++;else if(v===1)o++;run=v>=0&&v===last?run+1:1;last=v;if(v>=0&&run>2)return false}if(z>half||o>half)return false;
  if(uniq){if(rowFull)for(q=0;q<n;q++){if(q===r)continue;for(i=0;i<n&&g[q][i]===g[r][i];i++);if(i===n)return false}
    if(z+o===n)for(q=0;q<n;q++){if(q===c)continue;for(i=0;i<n&&g[i][q]===g[i][c];i++);if(i===n)return false}}return true}
function solve(g,n,uniq,lim,rand){var cnt=0,sol=null,steps=0;function rec(k){if(cnt>=lim||steps>60000)return;while(k<n*n&&g[Math.floor(k/n)][k%n]>=0)k++;if(k===n*n){cnt++;if(!sol)sol=g.map(function(r){return r.slice()});return}var r=Math.floor(k/n),c=k%n,vs=rand&&Math.random()<.5?[1,0]:[0,1];for(var i=0;i<2;i++){steps++;g[r][c]=vs[i];if(okAt(g,n,r,c,uniq))rec(k+1);g[r][c]=-1}}rec(0);return {n:cnt,sol:sol,steps:steps}}
function start(){var n=ST.size,g;for(var t=0;t<300;t++){g=[];for(var i=0;i<n;i++){g.push([]);for(var j=0;j<n;j++)g[i].push(-1)}var s=solve(g,n,ST.uniq,1,true);if(s.sol){g=s.sol;break}}
  var sol=g.map(function(r){return r.slice()}),cl=sol.map(function(r){return r.slice()}),cells=shuf(cellsOf(n)),keep=Math.round(n*n*ST.hard);
  var began=Date.now();for(var k=0;k<cells.length&&cells.length-k>0&&Date.now()-began<1200;k++){var r=cells[k][0],c=cells[k][1];if(cl.flat().filter(function(v){return v>=0}).length<=keep)break;var v=cl[r][c];cl[r][c]=-1;var t2=cl.map(function(x){return x.slice()}),res=solve(t2,n,ST.uniq,2,false);if(res.n!==1||res.steps>=60000)cl[r][c]=v}
  P={n:n,sol:sol,g:cl.map(function(r){return r.slice()}),gv:cl.map(function(r){return r.map(function(v){return v>=0})}),hint:null};render()}
function conf(){var n=P.n,bad={},g=P.g;for(var r=0;r<n;r++)for(var c=0;c<n;c++){var v=g[r][c];if(v<0)continue;
  if(c>1&&g[r][c-1]===v&&g[r][c-2]===v){bad[r*n+c]=bad[r*n+c-1]=bad[r*n+c-2]=1}if(r>1&&g[r-1][c]===v&&g[r-2][c]===v){bad[r*n+c]=bad[(r-1)*n+c]=bad[(r-2)*n+c]=1}}
  for(r=0;r<n;r++){var a=g[r],z=a.filter(function(x){return x===0}).length,o=a.filter(function(x){return x===1}).length;if(z>n/2||o>n/2)for(c=0;c<n;c++)if(a[c]>=0)bad[r*n+c]=1}
  for(c=0;c<n;c++){var cc=g.map(function(x){return x[c]});z=cc.filter(function(x){return x===0}).length;o=cc.filter(function(x){return x===1}).length;if(z>n/2||o>n/2)for(r=0;r<n;r++)if(cc[r]>=0)bad[r*n+c]=1}
  if(ST.uniq){for(r=0;r<n;r++)if(g[r].indexOf(-1)<0)for(var q=r+1;q<n;q++)if(g[q].indexOf(-1)<0&&g[q].join()===g[r].join())for(c=0;c<n;c++)bad[r*n+c]=bad[q*n+c]=1;
    for(c=0;c<n;c++){var c1=g.map(function(x){return x[c]});if(c1.indexOf(-1)>=0)continue;for(q=c+1;q<n;q++){var c2=g.map(function(x){return x[q]});if(c2.indexOf(-1)<0&&c2.join()===c1.join())for(r=0;r<n;r++)bad[r*n+c]=bad[r*n+q]=1}}}return bad}
function render(){var n=P.n,s=K_fit(n,16,70),bad=ST.err?conf():{},h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px">';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var v=P.g[r][c],gv=P.gv[r][c],i=r*n+c;h+='<div class="tl'+(bad[i]?' bad':'')+(P.hint===i?' hint':'')+'" data-a="c" data-i="'+i+'" style="font-size:calc(var(--s)*.55);'+(gv?'background:rgba(255,255,255,.28);':'')+(v===1&&!bad[i]?'color:#ffd75e':'')+'">'+(v>=0?v:'')+'</div>'}
  K_set(h+'</div>');var filled=P.g.flat().filter(function(v){return v>=0}).length;K_hud([['Filled',filled+'/'+n*n],['Time','0:00','tm'],['Size',n+'×'+n]]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function chk(){var n=P.n;for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(P.g[r][c]<0)return;if(Object.keys(conf()).length||!okPartial(P.g,n,ST.uniq)){toast('Something is not right…');return}K_end('Solved! 🎉','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){var i=+d.i,r=Math.floor(i/P.n),c=i%P.n;if(P.gv[r][c])return;K_push(P);P.hint=null;var v=P.g[r][c];P.g[r][c]=v<0?0:v===0?1:-1;render();chk()}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var c2=[];for(var r2=0;r2<P.n;r2++)for(var k=0;k<P.n;k++)if(P.g[r2][k]!==P.sol[r2][k])c2.push([r2,k]);if(c2.length){K_push(P);var p=c2[R(c2.length)];P.g[p[0]][p[1]]=P.sol[p[0]][p[1]];P.gv[p[0]][p[1]]=true;P.hint=p[0]*P.n+p[1];render();chk()}}}
K_run(G);
