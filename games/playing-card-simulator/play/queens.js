var P=null;
var CO=['#ff5d6c','#4aa3ff','#4cd07a','#ffd75e','#b58cff','#ff9f43','#40d8d0','#ff7ac8','#9be15d','#c0845a','#8d8bb5','#e6e6e6'];
var G={id:'queens',name:'Queens',emoji:'♛',tag:'Place one queen per row and column — classic or colour-region rules.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[5,'5×5'],[6,'6×6'],[7,'7×7'],[8,'8×8'],[9,'9×9'],[10,'10×10']],def:8},{g:'Variant',k:'rule',l:'Rules',v:[['classic','Classic (no attacks)'],['region','Colour regions']],def:'region'},{g:'Settings',k:'pre',l:'Given queens',v:[[0,'None'],[1,'1'],[2,'2']],def:0},{g:'Settings',k:'show',l:'Show attacks',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+s.rule+(s.pre?' +'+s.pre:'')},unit:'time',low:true,
 how:'<p><b>Classic:</b> place N queens so none attack another — no two share a row, column or diagonal.</p><p><b>Colour regions:</b> place exactly one queen in every row, column and coloured region, and no two queens may touch, even diagonally.</p><p>Tap once to mark ✕, tap twice for a queen, three times to clear. Conflicts show in red. <b>Hint</b> places a correct queen.</p>',start:start,act:act};
function sol(n,adj){var res=null,cols=[];function rec(r){if(res)return;if(r===n){res=cols.slice();return}var o=shuf(Array.from({length:n},function(_,i){return i}));for(var i=0;i<o.length;i++){var c=o[i],ok=true;for(var k=0;k<r;k++){if(cols[k]===c||Math.abs(cols[k]-c)===r-k)ok=false;if(adj&&k===r-1&&Math.abs(cols[k]-c)<=1)ok=false}if(ok){cols.push(c);rec(r+1);cols.pop()}}}rec(0);return res}
function start(){var n=ST.size,s=sol(n,ST.rule==='region'),reg=null;
  if(ST.rule==='region'){reg=[];for(var i=0;i<n*n;i++)reg.push(-1);var fr=[];s.forEach(function(c,r){reg[r*n+c]=r;fr.push(r*n+c)});while(fr.length){var k=R(fr.length),x=fr[k],r=Math.floor(x/n),c=x%n,nb=[];[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function(p){if(p[0]>=0&&p[1]>=0&&p[0]<n&&p[1]<n&&reg[p[0]*n+p[1]]<0)nb.push(p[0]*n+p[1])});if(!nb.length){fr.splice(k,1);continue}var y=nb[R(nb.length)];reg[y]=reg[x];fr.push(y)}}
  P={n:n,s:s,reg:reg,g:[],hint:-1};for(i=0;i<n*n;i++)P.g.push(0);shuf(Array.from({length:n},function(_,i){return i})).slice(0,ST.pre).forEach(function(r){P.g[r*n+s[r]]=3});render()}
function qs(){var o=[];P.g.forEach(function(v,i){if(v===2||v===3)o.push(i)});return o}
function conf(){var n=P.n,q=qs(),bad={};for(var a=0;a<q.length;a++)for(var b=a+1;b<q.length;b++){var r1=Math.floor(q[a]/n),c1=q[a]%n,r2=Math.floor(q[b]/n),c2=q[b]%n,x=false;
  if(ST.rule==='classic')x=r1===r2||c1===c2||Math.abs(r1-r2)===Math.abs(c1-c2);else x=r1===r2||c1===c2||P.reg[q[a]]===P.reg[q[b]]||(Math.abs(r1-r2)<=1&&Math.abs(c1-c2)<=1);
  if(x){bad[q[a]]=1;bad[q[b]]=1}}return bad}
function attacked(i){var n=P.n,r=Math.floor(i/n),c=i%n;return qs().some(function(q){if(q===i)return false;var r2=Math.floor(q/n),c2=q%n;return ST.rule==='classic'?(r===r2||c===c2||Math.abs(r-r2)===Math.abs(c-c2)):(r===r2||c===c2||P.reg[q]===P.reg[i]||(Math.abs(r-r2)<=1&&Math.abs(c-c2)<=1))})}
function render(){var n=P.n,s=K_fit(n,14,70),bad=conf(),h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:'+(ST.rule==='region'?2:0)+'px">';
  for(var i=0;i<n*n;i++){var v=P.g[i],r=Math.floor(i/n),c=i%n,bg=ST.rule==='region'?CO[P.reg[i]%CO.length]+'cc':((r+c)%2?'rgba(255,255,255,.1)':'rgba(255,255,255,.22)'),at=ST.show&&!v&&attacked(i);
    h+='<div data-a="c" data-i="'+i+'" style="width:'+s+'px;height:'+s+'px;display:flex;align-items:center;justify-content:center;font-size:'+Math.round(s*.62)+'px;background:'+(bad[i]?'#b3262d':bg)+';cursor:pointer;position:relative;'+(P.hint===i?'outline:3px solid #fff;outline-offset:-3px;':'')+'">'+(v===2||v===3?'<span style="color:'+(v===3?'#fff':'#1a1030')+';text-shadow:0 1px 3px rgba(0,0,0,.5)">♛</span>':v===1?'<span style="opacity:.5;font-size:.7em">✕</span>':at?'<span style="opacity:.28;font-size:.5em">•</span>':'')+'</div>'}
  K_set(h+'</div>');K_hud([['Queens',qs().length+'/'+n],['Conflicts',Object.keys(bad).length],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function chk(){var n=P.n;if(qs().length===n&&!Object.keys(conf()).length)K_end('Board solved! ♛','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){var i=+d.i;if(P.g[i]===3)return;K_push(P);P.hint=-1;P.g[i]=(P.g[i]+1)%3;render();chk()}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var n=P.n,w=[];for(var r=0;r<n;r++){var c=P.s[r];if(P.g[r*n+c]!==2&&P.g[r*n+c]!==3)w.push(r*n+c)}if(w.length){K_push(P);var x=w[R(w.length)];P.g.forEach(function(v,j){if(v===2){var rr=Math.floor(j/n);if(P.s[rr]!==j%n)P.g[j]=0}});P.g[x]=3;P.hint=x;render();chk()}}}
K_run(G);
