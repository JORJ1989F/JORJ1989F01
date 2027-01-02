var P=null;
var G={id:'maze',name:'Maze Runner',emoji:'🌀',tag:'Find your way from the start to the exit. Fog and loops optional.',
 opts:[{g:'Variant',k:'size',l:'Size',v:[[8,'Small 8×8'],[12,'Medium 12×12'],[16,'Large 16×16'],[20,'Huge 20×20']],def:12},{g:'Variant',k:'fog',l:'Vision',v:[['none','Full view'],['near','Fog (3 squares)'],['dark','Dark (1 square)']],def:'none'},{g:'Variant',k:'loops',l:'Layout',v:[[0,'Perfect (one path)'],[.15,'Some loops'],[.4,'Many loops']],def:0},{g:'Settings',k:'trail',l:'Show trail',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+' '+s.fog+(s.loops?' loops'+s.loops:'')},unit:'time',low:true,
 how:'<p>Guide the glowing ball from the top-left corner to the 🏁 exit. Use the arrow pad, swipe, or arrow keys. A swipe runs until the next junction.</p><p>In <b>Fog</b> and <b>Dark</b> variants you only see squares near you; seen squares stay visible. Loops make several routes possible. <b>Hint</b> highlights the next few steps (+10 s).</p>',start:start,act:act};
// walls bit: 1 up,2 right,4 down,8 left (1 = open passage)
function start(){var n=ST.size,o=[];for(var i=0;i<n*n;i++)o.push(0);var seen={0:1},st=[0];
  while(st.length){var x=st[st.length-1],r=Math.floor(x/n),c=x%n,nb=[];[[r-1,c,1,4],[r,c+1,2,8],[r+1,c,4,1],[r,c-1,8,2]].forEach(function(d){if(d[0]>=0&&d[1]>=0&&d[0]<n&&d[1]<n&&!seen[d[0]*n+d[1]])nb.push(d)});
    if(!nb.length){st.pop();continue}var d=nb[R(nb.length)],y=d[0]*n+d[1];o[x]|=d[2];o[y]|=d[3];seen[y]=1;st.push(y)}
  var ex=Math.round(n*n*n*ST.loops/ (n)) ;for(var k=0;k<n*n*ST.loops;k++){var rr=R(n),cc=R(n),x2=rr*n+cc,dd=R(4);var t=[[rr-1,cc,1,4],[rr,cc+1,2,8],[rr+1,cc,4,1],[rr,cc-1,8,2]][dd];if(t[0]<0||t[1]<0||t[0]>=n||t[1]>=n)continue;o[x2]|=t[2];o[t[0]*n+t[1]]|=t[3]}
  P={n:n,o:o,p:0,goal:n*n-1,moves:0,vis:{0:1},trail:{0:1},hint:{},pen:0};reveal();render()}
function reveal(){var n=P.n,r=Math.floor(P.p/n),c=P.p%n,R_=ST.fog==='dark'?1:ST.fog==='near'?3:0;if(!R_)return;for(var a=-R_;a<=R_;a++)for(var b=-R_;b<=R_;b++){if(Math.abs(a)+Math.abs(b)>R_)continue;var rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<n&&cc<n)P.vis[rr*n+cc]=1}}
function render(){var n=P.n,s=K_fit(n,12,120),h='<div style="display:grid;grid-template-columns:repeat('+n+','+s+'px);background:#14122b;border:2px solid #8d8bb5;border-radius:4px">';
  for(var i=0;i<n*n;i++){var o=P.o[i],hid=ST.fog!=='none'&&!P.vis[i],bd='#cfcfee';
    h+='<div style="width:'+s+'px;height:'+s+'px;box-sizing:border-box;position:relative;'+(hid?'background:#0a0918;':'')+(hid?'':'border-top:'+(o&1?'0':'2px solid '+bd)+';border-right:'+(o&2?'0':'2px solid '+bd)+';border-bottom:'+(o&4?'0':'2px solid '+bd)+';border-left:'+(o&8?'0':'2px solid '+bd)+';')+(!hid&&ST.trail&&P.trail[i]?'background:rgba(255,215,94,.14);':'')+(!hid&&P.hint[i]?'background:rgba(125,255,176,.35);':'')+'font-size:'+Math.round(s*.65)+'px;line-height:'+s+'px;text-align:center">'+(i===P.goal&&!hid?'🏁':'')+(i===P.p?'<span style="position:absolute;left:18%;top:18%;width:64%;height:64%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffd75e 60%,#e0953a);box-shadow:0 0 10px #ffd75e"></span>':'')+'</div>'}
  h+='</div><div style="display:grid;grid-template-columns:repeat(3,48px);gap:4px;margin-top:8px;justify-content:center">';
  [['','',0],['u','▲'],['','',0],['l','◀'],['d','▼'],['r','▶']].forEach(function(b){h+=b[2]===0?'<div></div>':'<button data-a="mv" data-d="'+b[0]+'" style="height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.18);color:#fff;font-size:20px;cursor:pointer">'+b[1]+'</button>'});
  K_set(h+'</div>');K_hud([['Moves',P.moves],['Time','0:00','tm'],['Size',n+'×'+n]]);K_ctl([['hint','💡','Hint']])}
function step(d){var n=P.n,bit={u:1,r:2,d:4,l:8}[d],dl={u:-n,r:1,d:n,l:-1}[d];if(!(P.o[P.p]&bit))return false;P.p+=dl;P.moves++;P.trail[P.p]=1;P.hint={};reveal();return true}
function go(d,run){if(K.over||menuOpen||modalOpen)return;var moved=false;if(step(d)){moved=true;if(run){var guard=0;while(guard++<60&&P.p!==P.goal){var open=[1,2,4,8].filter(function(b){return P.o[P.p]&b}),back={u:4,d:1,l:2,r:8}[d];var fwd={u:1,d:4,l:8,r:2}[d];var others=open.filter(function(b){return b!==back});if(others.length!==1||others[0]!==fwd)break;if(!step(d))break}}}
  if(moved){render();if(P.p===P.goal){var t=Math.round(K_time()+P.pen);K_end('You escaped! 🏁','Moves '+P.moves+' · Time '+K_fmt(t),true,t)}}}
function bfs(){var n=P.n,prev={},q=[P.p];prev[P.p]=-1;for(var i=0;i<q.length;i++){var x=q[i];if(x===P.goal)break;[[1,-n],[2,1],[4,n],[8,-1]].forEach(function(d){if(P.o[x]&d[0]){var y=x+d[1];if(!(y in prev)){prev[y]=x;q.push(y)}}})}var path=[],c=P.goal;while(c!==-1&&c in prev){path.push(c);c=prev[c]}return path.reverse()}
function act(d){if(d.a==='mv')go(d.d,false);else if(d.a==='hint'){var p=bfs().slice(1,6);P.hint={};p.forEach(function(x){P.hint[x]=1;P.vis[x]=1});P.pen+=10;render()}}
var sx=0,sy=0,sd=false;
$('table').addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;sd=true});
window.addEventListener('pointerup',function(e){if(!sd)return;sd=false;var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)<30)return;if(Math.abs(dx)>Math.abs(dy))go(dx<0?'l':'r',true);else go(dy<0?'u':'d',true)});
document.addEventListener('keydown',function(e){var m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();go(m,false)}});
K_run(G);
