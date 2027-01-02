GKEY='chomp';
/* Chomper Maze */
var T=18,MC=19,MR=21,W0=MC*T,H0=MR*T+24,DX=[0,1,0,-1],DY=[-1,0,1,0];
var CM={m:[],dots:0,pl:null,gh:[],pw:0,mode:0,mt:0,fruit:null,fruitDone:0,rel:0,eaten:0,pop:[],ready:0,combo:0};
function lvp(n){return {ps:4.6+Math.min(n,40)*.012,gs:3.3+Math.min(n,45)*.036,fs:2.3,fr:Math.max(1.6,7.5-n*.12),ng:A.clamp(2+Math.floor((n-1)/6),2,4),scat:Math.max(2,7-n*.1),chase:Math.min(26,12+n*.4),hue:(n*47)%360,rel:Math.max(1.5,4-n*.05)}}
function genMaze(n){var r=A.rnd(n*104729+7),m=[];for(var y=0;y<MR;y++){m.push(new Array(MC).fill(1))}
  var st=[[1,1]];m[1][1]=0;while(st.length){var c=st[st.length-1],opts=[];for(var d=0;d<4;d++){var nx=c[0]+DX[d]*2,ny=c[1]+DY[d]*2;if(nx>0&&nx<MC-1&&ny>0&&ny<MR-1&&m[ny][nx])opts.push(d)}
    if(!opts.length){st.pop();continue}var d2=opts[Math.floor(r()*opts.length)];m[c[1]+DY[d2]][c[0]+DX[d2]]=0;m[c[1]+DY[d2]*2][c[0]+DX[d2]*2]=0;st.push([c[0]+DX[d2]*2,c[1]+DY[d2]*2])}
  for(var y2=1;y2<MR-1;y2++)for(var x2=1;x2<MC-1;x2++)if(m[y2][x2]&&r()<.30){if((x2%2===0&&y2%2===1&&!m[y2][x2-1]&&!m[y2][x2+1])||(y2%2===0&&x2%2===1&&!m[y2-1][x2]&&!m[y2+1][x2]))m[y2][x2]=0}
  for(var y3=1;y3<MR-1;y3++)for(var x3=1;x3<MC-1;x3++)if(!m[y3][x3]){var o=[];for(var d3=0;d3<4;d3++){if(!m[y3+DY[d3]][x3+DX[d3]])o.push(d3)}
    if(o.length===1){var cand=[];for(var d4=0;d4<4;d4++){var wx=x3+DX[d4],wy=y3+DY[d4],bx=x3+DX[d4]*2,by=y3+DY[d4]*2;if(m[wy][wx]&&wx>0&&wx<MC-1&&wy>0&&wy<MR-1&&by>=0&&by<MR&&bx>=0&&bx<MC&&!m[by][bx])cand.push(d4)}if(cand.length){var q=cand[Math.floor(r()*cand.length)];m[y3+DY[q]][x3+DX[q]]=0}}}
  for(var y4=9;y4<=11;y4++)for(var x4=8;x4<=10;x4++)m[y4][x4]=0;
  m[10][0]=0;m[10][1]=0;m[10][MC-1]=0;m[10][MC-2]=0;return m}
function openT(c,r){if(r<0||r>=MR)return false;if(c<0)c=MC-1;if(c>=MC)c=0;return !CM.m[r][c]}
function mkEnt(c,r,sp){return {c:c,r:r,dx:0,dy:0,p:0,d:-1,sp:sp}}
function stepE(e,dt,pick){var left=e.sp*dt;while(left>0){if(e.d<0){pick(e);if(e.d<0)return}var need=1-e.p;if(left<need){e.p+=left;return}left-=need;e.c+=DX[e.d];e.r+=DY[e.d];if(e.c<0)e.c=MC-1;if(e.c>=MC)e.c=0;e.p=0;if(e.arrive)e.arrive(e);pick(e)}}
function posOf(e){var x=e.c+(e.d>=0?DX[e.d]*e.p:0),y=e.r+(e.d>=0?DY[e.d]*e.p:0);return [x,y]}
var SONG_C={tempo:136,wave:'square',lead:[71,0,83,0,78,0,75,0,83,78,0,75,0,0,0,0,72,0,84,0,79,0,76,0,84,79,0,76,0,0,0,0],bass:[47,0,47,0,47,0,47,0,48,0,48,0,48,0,48,0,47,0,47,0,47,0,47,0,52,0,52,0,50,0,50,0],drum:[2,1,1,1]};
var GAME={song:SONG_C,name:'Chomper Maze',emoji:'🟡',tag:'Gobble every dot in a new maze each level while ghosts hunt you.',W:W0,H:H0,swipeMin:9,
 ctl:[['l','','◀'],['u','','▲'],['d','','▼'],['r','','▶']],
 how:'<p><b>Goal:</b> eat every dot to clear the maze. Each level has a different maze.</p><p><b>View:</b> the camera follows Chomper up close. Double-tap the maze to show the whole maze instead.</p><p><b>Controls:</b> swipe or use the arrows (you can queue quick moves like up-down-up or left-right and Chomper runs them in order); Chomper keeps going until you turn. Big pellets let you eat the ghosts for a few seconds. The side tunnel wraps around. Fruit appears for bonus points.</p>',
 lvInfo:function(n){var p=lvp(n);return p.ng+' ghosts, scare time '+p.fr.toFixed(1)+'s, maze #'+n},
 start:function(n){var p=lvp(n);CM.p=p;CM.m=genMaze(n);CM.dots=0;CM.d={};CM.pw=0;CM.mode=0;CM.mt=0;CM.fruit=null;CM.fruitDone=0;CM.eaten=0;CM.pop=[];CM.combo=0;
  for(var y=0;y<MR;y++)for(var x=0;x<MC;x++)if(!CM.m[y][x]&&!(x>=8&&x<=10&&y>=9&&y<=11)&&!(y===10&&(x<2||x>MC-3))&&!(x===9&&y===15)){CM.d[x+','+y]=1;CM.dots++}
  [[1,1],[MC-2,1],[1,MR-2],[MC-2,MR-2]].forEach(function(c){var best=null,bd=1e9;for(var y=0;y<MR;y++)for(var x=0;x<MC;x++)if(CM.d[x+','+y]===1){var dd=Math.abs(x-c[0])+Math.abs(y-c[1]);if(dd<bd){bd=dd;best=[x,y]}}if(best)CM.d[best[0]+','+best[1]]=2});
  resetPos(true)},
 tap:function(){var n=performance.now();if(CM.tt&&n-CM.tt<420){CM.zoomOff=!CM.zoomOff;try{toast(CM.zoomOff?'Whole maze view':'Close-up view')}catch(e){}CM.tt=0}else CM.tt=n},
 press:function(k){qd({l:3,r:1,u:0,d:2}[k])},swipe:function(d){qd({l:3,r:1,u:0,d:2}[d])},swipeRepeat:true,
 hud:function(){return [['Dots',CM.dots]]},
 update:function(dt){var p=CM.p,P=CM.pl;
  if(CM.ready>0){CM.ready-=dt;return}
  CM.mt+=dt;if(!CM.pw){var cyc=p.scat+p.chase;CM.mode=(CM.mt%cyc)<p.scat?0:1}else{CM.pw-=dt;if(CM.pw<=0){CM.pw=0;CM.combo=0}}
  qstep(dt);
  if(P.d>=0&&CM.want>=0&&CM.want===(P.d+2)%4){rev(P);qdone()}
  stepE(P,dt,pickP);qdone();
  CM.gh.forEach(function(g,i){if(g.wait>0){g.wait-=dt;return}g.sp=g.dead?7:(CM.pw&&!g.dead?p.fs:p.gs);stepE(g,dt,function(e){pickG(e,i)});
    var gp=posOf(g),pp=posOf(P);if(Math.hypot(gp[0]-pp[0],gp[1]-pp[1])<.6){if(g.dead)return;if(CM.pw){A.sfx('boom');g.dead=1;CM.combo++;var pts=200*Math.pow(2,CM.combo-1);A.score+=pts;CM.pop.push({x:gp[0],y:gp[1],t:.9,s:pts})}else{hit();return}}});
  CM.pop.forEach(function(q){q.t-=dt});CM.pop=CM.pop.filter(function(q){return q.t>0});
  if(CM.fruit){CM.fruit.t-=dt;if(CM.fruit.t<=0)CM.fruit=null}
  CM.pl.mouth=(CM.pl.mouth||0)+dt*10},
 draw:function(c){c.fillStyle='#02030a';c.fillRect(0,0,W0,H0);var hue=CM.p?CM.p.hue:210;var Z=CM.zoomOff?1:1.55;c.save();if(Z>1&&CM.pl){var pp0=posOf(CM.pl),cx0=pp0[0]*T+T/2,cy0=pp0[1]*T+T/2,vh=MR*T;c.beginPath();c.rect(0,0,W0,vh);c.clip();var tx=Math.min(0,Math.max(W0-W0*Z,W0/2-cx0*Z)),ty=Math.min(0,Math.max(vh-vh*Z,vh/2-cy0*Z));c.translate(tx,ty);c.scale(Z,Z)}
  c.fillStyle='hsl('+hue+',70%,38%)';for(var y=0;y<MR;y++)for(var x=0;x<MC;x++)if(CM.m[y]&&CM.m[y][x]){c.fillRect(x*T+1,y*T+1,T-2,T-2)}
  c.fillStyle='hsl('+hue+',60%,18%)';for(var y2=0;y2<MR;y2++)for(var x2=0;x2<MC;x2++)if(CM.m[y2]&&CM.m[y2][x2])c.fillRect(x2*T+4,y2*T+4,T-8,T-8);
  c.shadowColor='hsl('+hue+',100%,60%)';c.shadowBlur=7;c.fillStyle='hsl('+hue+',85%,62%)';for(var y3=0;y3<MR;y3++)for(var x3=0;x3<MC;x3++)if(CM.m[y3]&&CM.m[y3][x3]){if(x3<MC-1&&CM.m[y3][x3+1])c.fillRect(x3*T+T/2,y3*T+T/2-1.5,T,3);if(y3<MR-1&&CM.m[y3+1][x3])c.fillRect(x3*T+T/2-1.5,y3*T+T/2,3,T)}
  c.shadowBlur=0;
  c.fillStyle='#ffe9b0';for(var k in (CM.d||{})){var v=CM.d[k],xy=k.split(',');if(v===1){c.beginPath();c.arc(+xy[0]*T+T/2,+xy[1]*T+T/2,2.4,0,7);c.fill()}else if(Math.floor(A.t*4)%2){c.beginPath();c.arc(+xy[0]*T+T/2,+xy[1]*T+T/2,5,0,7);c.fill()}}
  if(CM.fruit){c.font='16px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(CM.fruit.e,9*T+T/2,15*T+T/2+6)}
  (CM.gh||[]).forEach(function(g){var q=posOf(g),x=q[0]*T+T/2,y=q[1]*T+T/2,fr=CM.pw&&!g.dead,flash=fr&&CM.pw<2&&Math.floor(A.t*6)%2;
    if(!g.dead){c.fillStyle=fr?(flash?'#fff':'#2a4bff'):g.col;c.beginPath();c.arc(x,y-1,7,Math.PI,0);c.lineTo(x+7,y+7);for(var i=0;i<3;i++){c.lineTo(x+7-(i+.5)*14/3,y+4);c.lineTo(x+7-(i+1)*14/3,y+7)}c.fill()}
    c.fillStyle='#fff';c.fillRect(x-5,y-4,4,4);c.fillRect(x+1,y-4,4,4);c.fillStyle=fr?'#fff':'#12163a';c.fillRect(x-4+(g.d===1?1:g.d===3?-1:0),y-3,2,2);c.fillRect(x+2+(g.d===1?1:g.d===3?-1:0),y-3,2,2)});
  if(CM.pl){var P=CM.pl,q2=posOf(P),px=q2[0]*T+T/2,py=q2[1]*T+T/2,m=(Math.sin(P.mouth||0)+1)/2*.8+.05,ang=(P.face||1)*Math.PI/2-Math.PI/2;
    c.fillStyle='#ffd60a';c.beginPath();c.moveTo(px,py);c.arc(px,py,8,ang+m,ang+Math.PI*2-m);c.closePath();c.fill()}
  CM.pop.forEach(function(q){c.fillStyle='#7df';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(q.s,q.x*T+T/2,q.y*T)});
  if(CM.ready>0){c.fillStyle='#ffd60a';c.font='bold 16px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('READY!',W0/2,11*T+T)}
  c.restore();
  c.fillStyle='#ffd60a';for(var l=0;l<Math.max(0,A.lives-1);l++){c.beginPath();c.arc(14+l*18,MR*T+13,6,.3,Math.PI*2-.3);c.lineTo(14+l*18,MR*T+13);c.fill()}}};
function resetPos(first){var p=CM.p;CM.pl=mkEnt(9,15,p.ps);CM.pl.face=1;CM.want=-1;CM.q=[];CM.pl.arrive=eat;CM.gh=[];var cols=['#ff4d4d','#ff9ad5','#3ddcff','#ffb347'];
  for(var i=0;i<p.ng;i++){var g=mkEnt(9,10,p.gs);g.col=cols[i];g.k=i;g.wait=i*p.rel*.6+.8;g.dead=0;g.d=-1;CM.gh.push(g)}CM.ready=first?1.6:1.2;CM.pw=0}
function rev(e){var nc=(e.c+DX[e.d]+MC)%MC,nr=e.r+DY[e.d];e.c=nc;e.r=nr;e.p=1-e.p;e.d=(e.d+2)%4;e.face=e.d}
function qd(d){if(d==null)return;var P0=CM.pl;if(P0&&CM.ready<=0&&P0.d>=0&&d===(P0.d+2)%4){rev(P0);CM.want=d;CM.q=[d];CM.qt=0;return}CM.q=CM.q||[];var l=CM.q.length?CM.q[CM.q.length-1]:CM.want;if(l===d&&CM.q.length)return;CM.q.push(d);if(CM.q.length>6)CM.q.shift();CM.qt=0}
function qstep(dt){var q=CM.q;if(!q)q=CM.q=[];CM.gap=Math.max(0,(CM.gap||0)-dt);var P=CM.pl;while(q.length&&P.d===q[0]&&q.length>1)q.shift();if(q.length){CM.qt=(CM.qt||0)+dt;if(CM.qt>2.4&&q.length>1){q.shift();CM.qt=0}CM.want=CM.gap>0?-1:q[0];if(P.d===q[0]){CM.qt=0}}}
function qdone(){var q=CM.q,P=CM.pl;if(q&&q.length&&P.d===q[0]){if(q.length>1){q.shift();CM.gap=.02;CM.qt=0}}}
function pickP(e){var w=CM.want,q0=CM.q||[];for(var qi=0;qi<q0.length;qi++){var dq=q0[qi];if(openT(e.c+DX[dq],e.r+DY[dq])){w=dq;q0.splice(0,qi);CM.want=dq;break}}
  if(w>=0&&openT(e.c+DX[w],e.r+DY[w])){e.d=w;e.face=w;return}
  if(e.d>=0&&openT(e.c+DX[e.d],e.r+DY[e.d]))return;e.d=-1}
function eat(e){A.sfx('eat');var k=e.c+','+e.r,v=CM.d[k];if(v){delete CM.d[k];CM.dots--;A.score+=v===2?50:10;if(v===2){CM.pw=CM.p.fr;CM.combo=0;}
  CM.eaten++;if(!CM.fruitDone&&CM.dots<(CM.eaten+CM.dots)/2){CM.fruitDone=1;CM.fruit={t:9,e:['🍒','🍓','🍊','🍎','🍇','🔔'][Math.floor(Math.random()*6)]}}
  if(CM.dots<=0){A.score+=100;A.win()}}
  if(CM.fruit&&e.c===9&&e.r===15){A.sfx('coin');A.score+=200;CM.pop.push({x:9,y:15,t:.9,s:200});CM.fruit=null}}
function pickG(e,i){if(e.dead&&e.c===9&&e.r===10){e.dead=0}
  var opts=[];for(var d=0;d<4;d++)if(openT(e.c+DX[d],e.r+DY[d]))opts.push(d);
  var back=e.d>=0?(e.d+2)%4:-1,o2=opts.filter(function(d){return d!==back});if(o2.length)opts=o2;if(!opts.length){e.d=-1;return}
  var P=CM.pl,tx,ty,fr=CM.pw&&!e.dead;
  if(e.dead){tx=9;ty=10}else if(fr)return void(e.d=opts[Math.floor(Math.random()*opts.length)]);
  else if(CM.mode===0){tx=[MC-1,0,MC-1,0][i%4];ty=[0,0,MR-1,MR-1][i%4]}
  else if(i===0){tx=P.c;ty=P.r}else if(i===1){tx=P.c+DX[P.face]*4;ty=P.r+DY[P.face]*4}else if(i===2){if(Math.random()<.4){e.d=opts[Math.floor(Math.random()*opts.length)];return}tx=P.c;ty=P.r}else{var dd=Math.hypot(P.c-e.c,P.r-e.r);if(dd>7){tx=P.c;ty=P.r}else{tx=0;ty=MR-1}}
  var best=opts[0],bd=1e9;opts.forEach(function(d){var dd2=Math.pow(e.c+DX[d]-tx,2)+Math.pow(e.r+DY[d]-ty,2);if(dd2<bd){bd=dd2;best=d}});e.d=best}
function hit(){if(A.hurt())return;resetPos(false)}

/* Chomper Maze extras: ghosts speed up as dots run out, progress bar, flawless bonus, power timer ring */
(function(){var U=GAME.update,D=GAME.draw,S=GAME.start,w0=A.win;var X=window.__X={tot:1,gs0:0,l0:0};
GAME.start=function(n){S(n);X.tot=Math.max(1,CM.dots);X.gs0=CM.p.gs;X.l0=A.lives};
A.win=function(){if(A.lives>=X.l0&&A.state==='play'){A.score+=500;A.float(W0/2,H0/2,'FLAWLESS +500','#ffd166')}w0()};
GAME.update=function(dt){if(CM.p&&X.gs0){CM.p.gs=X.gs0*(1+(1-CM.dots/X.tot)*.22)}U(dt)};
GAME.draw=function(c){D(c);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(0,H0-4,W0,3);c.fillStyle='#ffd23d';c.fillRect(0,H0-4,W0*(1-CM.dots/X.tot),3);
  if(CM.pw>0&&CM.pl){var pp=CM.pl;try{var x=(pp.x!==undefined?pp.x:0);}catch(e){}}};
})();

A.init(GAME);
