GKEY='bubble';
/* Bubble Pop: aim, shoot and match bubbles, 50 levels */
var R=15,CW=9,W0=300,H0=440,RH=R*1.74,TOP=R,SX=W0/2,SY=H0-34,LIM=H0-80;
var BB={g:[],par:0,cur:null,nxt:null,sh:null,ang:-Math.PI/2,miss:0,fall:[],pop:[],p:null,t:0,key:0,aim:null};
var PAL6=['#ff4d6d','#ffd23d','#3da5ff','#7bd88f','#b388eb','#ff9f1c'];
var SONG_BB={tempo:124,wave:'triangle',lead:[76,0,79,0,84,0,79,76,77,0,81,0,84,0,81,77,79,0,83,0,86,0,83,79,76,0,72,0,76,0,0,0],bass:[48,0,0,55,48,0,0,55,53,0,0,60,53,0,0,60,55,0,0,62,55,0,0,62,48,0,55,0,48,0,0,0],drum:[2,0,0,1,2,0,0,1]};
function lvp(n){return {cols:Math.min(6,3+Math.floor(n/10)),rows:Math.min(10,4+Math.floor(n/6)),drop:Math.max(4,9-Math.floor(n/8)),bomb:n>=10?.07:0,stone:n>=20?Math.min(.1,.02+(n-20)*.003):0}}
function pos(r,c){return {x:(W0-CW*2*R-R)/2+R+c*2*R+((r+BB.par)%2?R:0),y:TOP+r*RH}}
function rndCol(){var cols={};BB.g.forEach(function(row){row.forEach(function(b){if(b&&b.t==='n')cols[b.c]=1})});var ks=Object.keys(cols);if(!ks.length)ks=[0];return +ks[Math.floor(Math.random()*ks.length)]}
function mkBall(){var r=Math.random(),p=BB.p;if(p.bomb&&r<p.bomb)return {t:'b',c:0};return {t:'n',c:rndCol()}}
function neighbors(r,c){var o=((r+BB.par)%2)?1:0,d=[[0,-1],[0,1],[-1,o?0:-1],[-1,o?1:0],[1,o?0:-1],[1,o?1:0]],out=[];d.forEach(function(x){var rr=r+x[0],cc=c+x[1];if(rr>=0&&rr<BB.g.length&&cc>=0&&cc<CW)out.push([rr,cc])});return out}
function newRow(){var row=[];for(var i=0;i<CW;i++){var b={t:'n',c:Math.floor(Math.random()*BB.p.cols)};if(BB.p.stone&&Math.random()<BB.p.stone)b={t:'s',c:7};row.push(b)}return row}
function layout(n){var p=lvp(n),r=A.rnd(n*271+3);BB.g=[];for(var j=0;j<p.rows;j++){var row=[];for(var i=0;i<CW;i++){var on=r()>.06+(n%5===4&&(i+j)%3===0?.9:0);var b=null;if(on){b={t:'n',c:Math.floor(r()*p.cols)};if(p.stone&&r()<p.stone)b={t:'s',c:7}}row.push(b)}BB.g.push(row)}
  /* smooth colour clumps */for(var j2=1;j2<p.rows;j2++)for(var i2=0;i2<CW;i2++){var b2=BB.g[j2][i2],up=BB.g[j2-1][i2];if(b2&&up&&b2.t==='n'&&up.t==='n'&&r()<.45)b2.c=up.c}}
function snap(x,y){var best=null,bd=1e9;for(var r=0;r<=Math.floor((LIM+R-TOP)/RH)+1;r++)for(var c=0;c<CW;c++){while(BB.g.length<=r)BB.g.push(new Array(CW).fill(null));if(BB.g[r][c])continue;var q=pos(r,c),d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;best=[r,c]}}return best}
function popGroup(r,c){var col=BB.g[r][c].c,seen={},st=[[r,c]],grp=[];seen[r+','+c]=1;while(st.length){var q=st.pop();grp.push(q);neighbors(q[0],q[1]).forEach(function(n){var k=n[0]+','+n[1],b=BB.g[n[0]][n[1]];if(!seen[k]&&b&&b.t==='n'&&b.c===col){seen[k]=1;st.push(n)}})}return grp}
function removeCells(cells,pts){cells.forEach(function(q){var b=BB.g[q[0]][q[1]];if(!b)return;var p=pos(q[0],q[1]);BB.g[q[0]][q[1]]=null;BB.pop.push({x:p.x,y:p.y,c:b.c,t:.25});A.burst(p.x,p.y,b.t==='b'?'#ffd166':PAL6[b.c]||'#aaa',5,60)});A.score+=pts}
function orphans(){var seen={},st=[];for(var c=0;c<CW;c++)if(BB.g[0][c]){st.push([0,c]);seen['0,'+c]=1}while(st.length){var q=st.pop();neighbors(q[0],q[1]).forEach(function(n){var k=n[0]+','+n[1];if(!seen[k]&&BB.g[n[0]][n[1]]){seen[k]=1;st.push(n)}})}
  var out=[];BB.g.forEach(function(row,r){row.forEach(function(b,c){if(b&&!seen[r+','+c])out.push([r,c])})});return out}
function cleanup(){while(BB.g.length>1&&BB.g[BB.g.length-1].every(function(b){return !b}))BB.g.pop()}
function count(){var n=0;BB.g.forEach(function(r){r.forEach(function(b){if(b&&b.t!=='s')n++})});return n}
function settle(r,c){var b=BB.g[r][c];A.sfx('blip');
  if(b.t==='b'){var cs=[[r,c]].concat(neighbors(r,c).filter(function(n){return BB.g[n[0]][n[1]]}));removeCells(cs,cs.length*20);A.sfx('boom');A.shake(4)}
  else{var grp=popGroup(r,c);if(grp.length>=3){removeCells(grp,grp.length*10+(grp.length-3)*10);A.sfx(grp.length>=5?'clear':'pill');BB.miss=0}else BB.miss++}
  var o=orphans();if(o.length){o.forEach(function(q){var b2=BB.g[q[0]][q[1]],p=pos(q[0],q[1]);BB.fall.push({x:p.x,y:p.y,vy:0,c:b2.c,t:b2.t});BB.g[q[0]][q[1]]=null});A.score+=o.length*20;A.float(W0/2,H0/2,'+'+o.length*20+' drop!','#fff');A.sfx('coin')}
  cleanup();
  if(BB.miss>=BB.p.drop){BB.miss=0;BB.g.unshift(newRow());BB.par^=1;A.sfx('hit');A.shake(3)}
  if(count()<=0){A.score+=300;A.win();return}
  var low=0;BB.g.forEach(function(row,r){if(row.some(function(b){return b}))low=Math.max(low,r)});if(pos(low,0).y>=LIM){if(A.hurt())return;for(var k=0;k<3;k++){var rr=BB.g.length-1;if(rr>=0)removeCells(BB.g[rr].map(function(b,i){return b?[rr,i]:null}).filter(Boolean),0);cleanup()}}}
function shootAt(x,y){if(BB.sh||A.ready>0)return;var a=Math.atan2(y-SY,x-SX);if(a>-.12)a=-.12;if(a<-Math.PI+.12)a=-Math.PI+.12;BB.ang=a;fire()}
function fire(){if(BB.sh||A.ready>0)return;var sp=560;BB.sh={x:SX,y:SY,vx:Math.cos(BB.ang)*sp,vy:Math.sin(BB.ang)*sp,b:BB.cur};BB.cur=BB.nxt;BB.nxt=mkBall();A.sfx('shoot')}
var GAME={name:'Bubble Pop',emoji:'🫧',tag:'Aim and match 3+ bubbles to clear the ceiling across 50 levels.',W:W0,H:H0,song:SONG_BB,
 ctl:[['l','','◀'],['r','','▶'],['a','Fire','🫧']],
 how:'<p><b>Goal:</b> clear every bubble. Match 3 or more of a colour; bubbles left hanging fall for bonus points.</p><p><b>Controls:</b> drag to aim and release to fire, or tap a spot. ◀ ▶ nudge the aim and 🫧 fires. Bubbles bounce off the side walls.</p><p><b>Watch out:</b> after a few misses the ceiling drops a new row. Level 10+ gives 💣 bombs that blast neighbours; level 20+ adds grey stones that only fall when unsupported. More colours appear every 10 levels.</p>',
 lvInfo:function(n){var p=lvp(n);return p.cols+' colours, ceiling drops every '+p.drop+' misses'+(p.bomb?', bombs':'')+(p.stone?', stones':'')},
 start:function(n){BB.p=lvp(n);BB.par=0;layout(n);BB.miss=0;BB.fall=[];BB.pop=[];BB.sh=null;BB.ang=-Math.PI/2;BB.cur=mkBall();BB.nxt=mkBall();BB.aim=null},
 hud:function(){return [['Bubbles',count()]]},
 drag:function(x,y,m){if(m==='up'){if(BB.aim){var a=BB.aim;BB.aim=null;if(a.moved)shootAt(a.x,a.y)}return}var an=Math.atan2(y-SY,x-SX);if(an>-.12)an=-.12;if(an<-Math.PI+.12)an=-Math.PI+.12;BB.ang=an;if(m==='down')BB.aim={x:x,y:y,moved:false};else if(BB.aim){BB.aim.x=x;BB.aim.y=y;BB.aim.moved=true}},
 tap:function(x,y){shootAt(x,y)},
 press:function(k){if(k==='a')fire()},release:function(){},
 update:function(dt){BB.t+=dt;if(A.inp.l)BB.ang=Math.max(-Math.PI+.12,BB.ang-1.5*dt);if(A.inp.r)BB.ang=Math.min(-.12,BB.ang+1.5*dt);
  BB.pop.forEach(function(q){q.t-=dt});BB.pop=BB.pop.filter(function(q){return q.t>0});BB.fall.forEach(function(f){f.vy+=900*dt;f.y+=f.vy*dt});BB.fall=BB.fall.filter(function(f){return f.y<H0+20});
  var s=BB.sh;if(s){for(var k=0;k<3;k++){s.x+=s.vx*dt/3;s.y+=s.vy*dt/3;if(s.x<R){s.x=R;s.vx=Math.abs(s.vx)}if(s.x>W0-R){s.x=W0-R;s.vx=-Math.abs(s.vx)}
      var hit=s.y<=TOP;if(!hit)for(var r=0;r<BB.g.length&&!hit;r++)for(var c=0;c<CW;c++){var b=BB.g[r][c];if(!b)continue;var q=pos(r,c);if(Math.hypot(q.x-s.x,q.y-s.y)<2*R-4){hit=true;break}}
      if(hit){var cell=snap(s.x,s.y);BB.sh=null;if(cell){BB.g[cell[0]][cell[1]]=s.b;settle(cell[0],cell[1])}return}}}},
 draw:function(c){var g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#14204a');g.addColorStop(1,'#080d22');c.fillStyle=g;c.fillRect(0,0,W0,H0);
  c.strokeStyle='rgba(255,90,90,.35)';c.setLineDash([6,6]);c.beginPath();c.moveTo(0,LIM);c.lineTo(W0,LIM);c.stroke();c.setLineDash([]);
  function bub(x,y,b,a){c.globalAlpha=a===undefined?1:a;if(b.t==='s'){c.fillStyle='#7a8194'}else if(b.t==='b'){c.fillStyle='#222'}else c.fillStyle=PAL6[b.c];c.beginPath();c.arc(x,y,R-1,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(x-4,y-4,4,0,7);c.fill();if(b.t==='b'){c.font='13px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('💣',x,y+5)}c.globalAlpha=1}
  BB.g.forEach(function(row,r){row.forEach(function(b,cc){if(b){var q=pos(r,cc);bub(q.x,q.y,b)}})});
  BB.fall.forEach(function(f){bub(f.x,f.y,{t:f.t,c:f.c})});BB.pop.forEach(function(q){c.globalAlpha=q.t*3;c.strokeStyle='#fff';c.beginPath();c.arc(q.x,q.y,Math.max(0,R+(.25-q.t)*30),0,7);c.stroke();c.globalAlpha=1});
  if(!BB.sh){var x=SX,y=SY,a=BB.ang,vx=Math.cos(a),vy=Math.sin(a);c.fillStyle='rgba(255,255,255,.5)';for(var i=0;i<26;i++){x+=vx*14;y+=vy*14;if(x<R){x=R;vx=Math.abs(vx)}if(x>W0-R){x=W0-R;vx=-Math.abs(vx)}if(y<TOP)break;var hitb=false;for(var r=0;r<BB.g.length&&!hitb;r++)for(var cc=0;cc<CW;cc++){if(BB.g[r][cc]){var q=pos(r,cc);if(Math.hypot(q.x-x,q.y-y)<2*R-4){hitb=true;break}}}if(hitb)break;c.beginPath();c.arc(x,y,2,0,7);c.fill()}}
  if(BB.sh)bub(BB.sh.x,BB.sh.y,BB.sh.b);
  c.fillStyle='#2a3566';c.beginPath();c.arc(SX,SY+6,26,Math.PI,0);c.fill();c.save();c.translate(SX,SY);c.rotate(BB.ang+Math.PI/2);c.fillStyle='#8aa7d6';c.fillRect(-4,-30,8,24);c.restore();
  if(BB.cur)bub(SX,SY,BB.cur);if(BB.nxt){bub(SX-70,SY+10,BB.nxt,.85);c.fillStyle='#9fb6d8';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('NEXT',SX-70,SY+34)}
  var left=BB.p?BB.p.drop-BB.miss:0;c.fillStyle='#9fb6d8';c.font='bold 10px Rokkitt,Georgia,serif';c.textAlign='right';c.fillText('Drop in '+left,W0-8,H0-10)}};

A.init(GAME);
