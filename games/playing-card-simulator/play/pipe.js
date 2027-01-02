var P=null;
// dirs: 0 up,1 right,2 down,3 left ; mask bits 1,2,4,8
var DX=[[-1,0],[0,1],[1,0],[0,-1]];
var G={id:'pipe',name:'Pipe Connect',emoji:'🚰',tag:'Rotate the pipes so water flows from the source to every tile.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[4,'4×4'],[5,'5×5'],[6,'6×6'],[7,'7×7'],[8,'8×8']],def:5},{g:'Variant',k:'wrap',l:'Edges',v:[[false,'Walls'],[true,'Wrap around']],def:false},{g:'Settings',k:'rot',l:'Tap rotates',v:[['cw','Clockwise'],['ccw','Counter-clockwise']],def:'cw'},{g:'Settings',k:'lock',l:'Long-press locks tile',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+(s.wrap?' wrap':'')},unit:'moves',low:true,
 how:'<p>The glowing tile is the water source. Tap a tile to rotate it. Connect pipes so that water reaches <b>every</b> tile with no open ends left over. Connected pipes turn blue.</p><p>With <b>Wrap around</b>, pipes on one edge connect to the opposite edge. Press and hold a tile to lock it so you do not rotate it by accident.</p>',start:start,act:act};
function rot(m,k){k=((k%4)+4)%4;for(var i=0;i<k;i++)m=((m<<1)&15)|(m>>3);return m}
function nbr(r,c,d){var n=P.n,rr=r+DX[d][0],cc=c+DX[d][1];if(ST.wrap){return [(rr+n)%n,(cc+n)%n]}if(rr<0||cc<0||rr>=n||cc>=n)return null;return [rr,cc]}
function start(){var n=ST.size,m=[];for(var i=0;i<n*n;i++)m.push(0);P={n:n,m:m,lk:m.map(function(){return 0}),moves:0,src:Math.floor(n/2)*n+Math.floor(n/2)};
  var inT={},fr=[];inT[P.src]=1;
  function addE(r,c){for(var d=0;d<4;d++){var q=nbr(r,c,d);if(q&&!inT[q[0]*n+q[1]])fr.push([r,c,d,q[0],q[1]])}}
  addE(Math.floor(P.src/n),P.src%n);var cnt=1;
  while(cnt<n*n&&fr.length){var k=R(fr.length),e=fr.splice(k,1)[0],t=e[3]*n+e[4];if(inT[t])continue;P.m[e[0]*n+e[1]]|=1<<e[2];P.m[t]|=1<<((e[2]+2)%4);inT[t]=1;cnt++;addE(e[3],e[4])}
  P.sol=P.m.slice();for(i=0;i<n*n;i++)P.m[i]=rot(P.m[i],R(4));if(flow().n===n*n&&n>2)start();else render()}
function flow(){var n=P.n,seen={},st=[P.src],c=0;seen[P.src]=1;while(st.length){var x=st.pop(),r=Math.floor(x/n),cc=x%n;c++;for(var d=0;d<4;d++){if(!(P.m[x]&(1<<d)))continue;var q=nbr(r,cc,d);if(!q)continue;var y=q[0]*n+q[1];if(!seen[y]&&(P.m[y]&(1<<((d+2)%4)))){seen[y]=1;st.push(y)}}}return {s:seen,n:c}}
function paths(m,w,col){var h='';[[0,'M50 50V0'],[1,'M50 50H100'],[2,'M50 50V100'],[3,'M50 50H0']].forEach(function(p){if(m&(1<<p[0]))h+='<path d="'+p[1]+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>'});return h+'<circle cx="50" cy="50" r="'+(w*.7)+'" fill="'+col+'"/>'}
function render(){var n=P.n,s=K_fit(n,16,70),f=flow(),h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:2px">';
  for(var i=0;i<n*n;i++){var on=f.s[i];h+='<div class="tl" data-a="t" data-i="'+i+'" style="width:'+s+'px;height:'+s+'px;padding:0;'+(i===P.src?'box-shadow:0 0 0 3px #ffd75e;':'')+(P.lk[i]?'background:rgba(255,215,94,.18);':'')+'"><svg viewBox="0 0 100 100" width="100%" height="100%" style="pointer-events:none">'+paths(P.m[i],22,on?'#4aa3ff':'#8d8bb5')+(i===P.src?'<circle cx="50" cy="50" r="17" fill="#ffd75e"/>':'')+'</svg></div>'}
  K_set(h+'</div>');K_hud([['Connected',f.n+'/'+n*n],['Moves',P.moves],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length]]);
  if(f.n===n*n&&!K.over){var ok=true;for(i=0;i<n*n;i++){for(var d=0;d<4;d++){if(P.m[i]&(1<<d)){var q=nbr(Math.floor(i/n),i%n,d);if(!q||!(P.m[q[0]*n+q[1]]&(1<<((d+2)%4))))ok=false}}}if(ok)K_end('Water flows everywhere! 🚰','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}}
var lp=null,lpf=false;
$('table').addEventListener('pointerdown',function(e){var t=e.target.closest('[data-a=t]');lpf=false;if(!t||!ST.lock||K.over)return;var i=+t.dataset.i;clearTimeout(lp);lp=setTimeout(function(){lpf=true;P.lk[i]^=1;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}render()},450)});
window.addEventListener('pointerup',function(){clearTimeout(lp)});
function act(d){if(d.a==='t'){if(lpf){lpf=false;return}var i=+d.i;if(P.lk[i]){toast('Locked — hold to unlock');return}K_push(P);P.m[i]=rot(P.m[i],ST.rot==='cw'?1:-1);P.moves++;render()}else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}}
K_run(G);
