GKEY='duck';
/* Quack Shot: tap to shoot the ducks. A funny dog fetches them or laughs at you. 50 levels. */
var W0=300,H0=440,GY=348;
var SONG_DK={tempo:132,wave:'square',lead:[72,0,76,0,79,0,76,72,0,74,0,77,0,81,77,0,79,0,76,0,72,0,67,0,72,0,0,0,76,0,0,0],bass:[48,0,55,0,48,0,55,0,50,0,57,0,50,0,57,0,52,0,59,0,52,0,59,0,48,0,55,0,48,0,0,0],drum:[2,0,1,0,2,1,1,0]};
var DK={ducks:[],wave:0,waves:[],base:0,hits:0,res:[],shots:0,phase:'intro',pt:0,dog:{x:-30,st:'walk',t:0,n:0,r:0},p:null,t:0,wt:0,noshot:0,aim:null,cl:[],tf:0,done:0,sw:0,shotsMax:3};
var SKY=[['#6ec6ff','#d6f1ff','#3aa14a','#1f6f33'],['#ff8a5c','#ffd9a0','#4a8f3a','#27602a'],['#0b1237','#2b3b7a','#1d5a45','#0c3524'],['#f4a6c8','#ffe3ef','#58a85a','#2f7040'],['#9fb8d8','#eef4fb','#b9d4c0','#6a9a7c'],['#ffcf7a','#fff0c8','#e3b866','#b98a3e'],['#f7b267','#ffe6b8','#a0642a','#5e3a17'],['#2b0a0a','#7a2210','#5a2a1a','#2a1008'],['#ffb3e6','#d9f6ff','#ff9ed1','#c466a3'],['#05031a','#2a1055','#3b3a6b','#1a1840']];
var WN=['Sunny Pond','Sunset Marsh','Moonlit Lake','Pink Dawn','Frosty Fen','Desert Oasis','Autumn Forest','Volcano Valley','Candy Lagoon','Starlight Dock'];
var HILL=['#7fb59a','#6fa58a','#16264d','#86b99a','#bdd0e6','#d9a85a','#b5651d','#3a1510','#f7a8d8','#2a2060'],LEAF=['#3aa14a','#4a8f2a','#124a30','#d6559a','#e8f0f8','#2f8f3f','#d9731f','#4a1a10','#ff7ac0','#7fe0ff'],KIND=['tree','tree','tree','tree','tree','cactus','tree','spike','lolli','crystal'],NIGHT=[0,0,1,0,0,0,0,1,0,1];
var LAUGH=['HA HA HA!','Nice try, buddy!','Did you even aim?','Hee hee hee!','Quack, quack, you lack!','Missed again!','Pfft... amateur!','Ducks 1, You 0!','Try using the gun!','Need glasses, pal?'];
var CHEER=['YIPPEE!','Good shot, boss!','Got \'em!','Fetch-tastic!','Woof! Nice one!','Dinner is served!','You\'re a pro!','Tail-wagging aim!','Bark-tacular!','That\'s my human!'];
var SNIFF=['sniff sniff','smells like duck','moon smells cheesy','ooh, pink ducks!','brrr, cold nose','ooh, sand! ducks?','crunchy leaves!','hot paws! hot paws!','candy ducks?','sniff... space duck'];
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function lvp(n){var tot=10+2*Math.floor((n-1)/10),sk=Math.floor((n-1)/5)%10;return {tot:tot,q:Math.min(tot-1,Math.ceil(tot*(.5+Math.min(.35,(n-1)*.007)))),spd:60+n*2.9,per:n<12?2:n<20?2:n<30?(n%3===0?3:2):n<40?3:n<46?(n%3===0?4:3):(n%2?4:5),time:9-Math.min(3,Math.floor(n/15)),sky:sk,black:n>=10?Math.min(.7,.2+(n-10)*.012):0,red:n>=25?Math.min(.6,.15+(n-25)*.015):0,gold:.06,ghost:n>=35,zig:n>=15}}
function mkWaves(p){var w=[],s=0;while(s<p.tot){var c=Math.min(p.per,p.tot-s);w.push(c);s+=c}return w}
function tp(p){var r=Math.random();if(r<p.gold)return 3;r=Math.random();if(r<p.red)return 2;if(r<p.red+p.black)return 1;return 0}
function spawn(i){var p=DK.p,t=tp(p);return {x:50+Math.random()*200,y:GY-24,vx:(Math.random()-.5)*60,vy:-p.spd,tx:0,ty:-p.spd,nt:0,type:t,m:t===1?1.2:t===2?1.45:t===3?1.3:1,st:'fly',ht:0,fr:0,ph:Math.random()*6,idx:DK.base+i,ghost:p.ghost&&Math.random()<.4}}
function nextWave(){if(DK.wave>=DK.waves.length)return endLevel();var cnt=DK.waves[DK.wave];DK.ducks=[];for(var i=0;i<cnt;i++)DK.ducks.push(spawn(i));DK.shots=cnt>=3?cnt+1:3;DK.combo=0;DK.shotsMax=DK.shots;DK.wt=DK.p.time;DK.noshot=0;DK.xn=0;DK.xt=2.2;DK.xmax=2+Math.floor(A.level/12);DK.phase='fly';DK.pt=0;A.sfx('quack')}
function spawnExtra(why){var al=0;DK.ducks.forEach(function(q){if(q.st==='fly')al++});if(DK.phase!=='fly'||DK.xn>=DK.xmax||al>=DK.p.per+3||DK.wt<1.2)return;var d=spawn(0);d.x2=1;d.xd=true;d.idx=-1;d.y=GY-30;DK.ducks.push(d);DK.xn++;DK.shots++;DK.shotsMax=Math.max(DK.shotsMax,DK.shots);DK.noshot=0;A.sfx('quack');A.float(150,GY-70,why==='miss'?'MISSED! MORE DUCKS!':'MORE DUCKS!','#ffd23d')}
function endLevel(){DK.phase='end';DK.pt=0;var ok=DK.hits>=DK.p.q;DK.ok=ok;DK.dog.st=ok?'dance':'laugh';DK.dog.say=ok?pick(CHEER):pick(LAUGH);DK.dog.n=DK.hits;DK.dog.x=150;DK.dog.t=0;DK.dog.r=0;if(ok){A.sfx('win');if(DK.hits===DK.p.tot){A.score+=2000;A.float(150,200,'PERFECT +2000','#ffd23d')}}else A.sfx('laugh')}
function shoot(x,y){if(DK.phase!=='fly'||DK.shots<=0)return;DK.shots--;DK.noshot=0;DK.aim={x:x,y:y,t:.35,hit:false};A.sfx('shoot');
  var best=null,bd=1e9;DK.ducks.forEach(function(d){if(d.st!=='fly')return;var dd=Math.hypot(d.x-x,d.y-y);if(dd<bd){bd=dd;best=d}});
  if(best&&bd<(best.type===1?24:20)){best.st='stun';best.ht=.32;best.vx=0;best.vy=0;DK.aim.hit=true;var pts=Math.round([500,800,1000,2000][best.type]*(1+.5*DK.combo));if(DK.combo>=1)A.float(best.x,best.y-30,'COMBO x'+(DK.combo+1),'#ff9d3d');DK.combo++;for(var fi=0;fi<7;fi++)A.burst(best.x,best.y,'#fff6d8',1,70);A.score+=pts;A.float(best.x,best.y-14,'+'+pts,best.type===3?'#ffd23d':'#fff');A.burst(best.x,best.y,'#fff',12,90);A.burst(best.x,best.y,'#caa070',8,70);A.shake(2);A.sfx('hit');if(best.type===3)A.sfx('coin')}
  else{A.sfx('bump');spawnExtra('miss')}}
function dogSet(st,x,n){var d=DK.dog;d.say=st==='laugh'?pick(LAUGH):st==='hold'||st==='dance'?pick(CHEER):'';d.st=st;d.x=x;d.n=n;d.t=0;d.r=0}
function upDuck(d,dt){var p=DK.p;
  if(d.st==='fly'){d.nt-=dt;if(d.nt<=0){d.nt=.45+Math.random()*(p.zig?.6:1.3);var a=d.y>GY-120?-Math.PI/2+(Math.random()-.5)*1.7:Math.random()*6.283,s=p.spd*d.m;d.tx=Math.cos(a)*s*(p.zig&&Math.random()<.4?1.4:1);d.ty=Math.sin(a)*s*.8}
    var k=Math.min(1,dt*4);d.vx+=(d.tx-d.vx)*k;d.vy+=(d.ty-d.vy)*k;d.x+=d.vx*dt;d.y+=d.vy*dt;
    if(d.x<16){d.x=16;d.tx=Math.abs(d.tx);d.vx=Math.abs(d.vx)}if(d.x>W0-16){d.x=W0-16;d.tx=-Math.abs(d.tx);d.vx=-Math.abs(d.vx)}if(d.y<26){d.y=26;d.ty=Math.abs(d.ty);d.vy=Math.abs(d.vy)}if(d.y>GY-62){d.y=GY-62;d.ty=-Math.abs(d.ty);d.vy=-Math.abs(d.vy)}}
  else if(d.st==='stun'){d.ht-=dt;if(d.ht<=0){d.st='fall';d.vy=0;d.fr=0}}
  else if(d.st==='fall'){d.vy+=760*dt;d.y+=d.vy*dt;d.fr+=dt*7;if(d.y>GY-6){d.st='got';A.sfx('pill')}}
  else if(d.st==='flee'){d.vy=-230;d.y+=d.vy*dt;d.x+=d.vx*dt;if(d.y<-30)d.st='gone'}}
var GAME={name:'Quack Shot',emoji:'🦆',tag:'Tap to shoot the ducks before they escape. A goofy dog fetches your catch… or laughs at you. 50 levels.',W:W0,H:H0,song:SONG_DK,
 ctl:[],
 how:'<p><b>Goal:</b> every level has 10 to 18 ducks that appear in bigger and bigger flocks (up to 5 at once). Hit enough of them to meet the quota shown in the HUD.</p><p><b>Extra ducks:</b> every level sends at least two ducks at a time, and more join the flock as time passes or when you miss (bonus ducks score points but do not count toward the quota). <b>Controls:</b> tap (or click) a duck to shoot it. You get 3 shots per wave (one more than the flock when 3+ ducks fly). Chain hits in a wave for combo points, so aim carefully.</p><p><b>The dog:</b> hit a duck and the dog proudly holds it up. Miss them all and he laughs at you. Fall short of the quota and you lose a life.</p><p><b>Duck types:</b> brown are slow, black are quicker, red are speedy zig-zaggers, and golden ducks are worth 2,000. Late levels have ghost ducks that flicker.</p>',
 lvName:function(n){return WN[Math.floor((n-1)/5)%10]},
 lvInfo:function(n){var p=lvp(n);return 'Hit '+p.q+' of '+p.tot+' ducks · '+p.per+(p.per>1?'-duck waves':' duck at a time')+(p.black?' · black ducks':'')+(p.red?' · red zig-zag ducks':'')+(p.ghost?' · ghosts':'')},
 start:function(n){DK.p=lvp(n);DK.waves=mkWaves(DK.p);DK.wave=0;DK.base=0;DK.hits=0;DK.res=[];for(var i=0;i<DK.p.tot;i++)DK.res.push(0);DK.sn=SNIFF[DK.p.sky];DK.combo=0;DK.ducks=[];DK.phase='intro';DK.pt=0;DK.t=0;DK.aim=null;DK.dog={x:-30,st:'walk',t:0,n:0,r:0};DK.cl=[];for(var k=0;k<5;k++)DK.cl.push({x:Math.random()*W0,y:30+Math.random()*120,s:.6+Math.random()*.8,v:4+Math.random()*8})},
 hud:function(){return [['Hit',DK.hits+'/'+(DK.p?DK.p.q:0)]]},
 drag:function(x,y,m){if(m==='down')shoot(x,y)},
 press:function(){},release:function(){},
 update:function(dt){DK.t+=dt;DK.tf+=dt;DK.pt+=dt;var d=DK.dog;d.t+=dt;if(DK.aim){DK.aim.t-=dt;if(DK.aim.t<=0)DK.aim=null}DK.cl.forEach(function(c){c.x+=c.v*dt;if(c.x>W0+50)c.x=-60});
  if(DK.phase==='intro'){if(DK.pt>2.9){d.st='gone';DK.phase='pause';DK.pt=0}else if(DK.pt>2.1)d.st='jump'}
  else if(DK.phase==='pause'){if(DK.pt>.5)nextWave()}
  else if(DK.phase==='fly'){DK.wt-=dt;var alive=0;DK.ducks.forEach(function(q){upDuck(q,dt);if(q.st==='fly')alive++});
    if(alive>0&&DK.shots<=0)DK.noshot+=dt;if(alive>0&&(DK.wt<=0||DK.noshot>.9))DK.ducks.forEach(function(q){if(q.st==='fly')q.st='flee'});
    DK.xt-=dt;if(alive>0&&DK.xt<=0){DK.xt=Math.max(1.4,2.6-A.level*.02);spawnExtra('time')}
    if(DK.ducks.every(function(q){return q.st==='got'||q.st==='gone'})){var h=0,hx=0,core=DK.ducks.filter(function(q){return !q.xd});DK.ducks.forEach(function(q){if(q.xd){if(q.st==='got')hx++;return}if(q.st==='got'){h++;DK.res[q.idx]=1}else DK.res[q.idx]=2});DK.hits+=h;DK.base+=core.length;
      if(h===core.length&&h>0){A.score+=200*h;A.float(150,150,'PERFECT! +'+(200*h),'#ffd23d')}
      var ax=0,c=0;DK.ducks.forEach(function(q){if(q.st==='got'){ax+=q.x;c++}});if(c>0){dogSet('hold',ax/c,c);A.sfx('bark')}else{dogSet('laugh',150,0);A.sfx('laugh')}DK.phase='dog';DK.pt=0}}
  else if(DK.phase==='dog'){var r=DK.pt<.35?DK.pt/.35:DK.pt>1.7?Math.max(0,1-(DK.pt-1.7)/.3):1;d.r=r;if(DK.pt>2){DK.wave++;nextWave()}}
  else if(DK.phase==='end'){var r2=DK.pt<.4?DK.pt/.4:1;d.r=r2;if(DK.pt>2.6){DK.phase='done';if(DK.ok)A.win();else{if(A.hurt()){DK.phase='over';return}GAME.start(A.level)}}}},
 draw:function(c){var p=DK.p||lvp(1),sk=SKY[p.sky],night=!!NIGHT[p.sky],t=performance.now()/1000;
  var g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,sk[0]);g.addColorStop(1,sk[1]);c.fillStyle=g;c.fillRect(0,0,W0,H0);
  if(night){c.fillStyle='#fff';for(var i=0;i<40;i++){c.globalAlpha=.4+.5*Math.abs(Math.sin(t*1.5+i));c.fillRect((i*73)%W0,(i*41)%200,1.6,1.6)}c.globalAlpha=1;c.fillStyle='#f2f0d0';c.beginPath();c.arc(236,70,20,0,7);c.fill();c.fillStyle='#0b1237';c.beginPath();c.arc(244,66,18,0,7);c.fill()}
  else{c.fillStyle=p.sky===1?'#ffe08a':'#fff7b0';c.beginPath();c.arc(60,70,24,0,7);c.fill();c.globalAlpha=.25;c.beginPath();c.arc(60,70,40,0,7);c.fill();c.globalAlpha=1}
  c.fillStyle=night?'rgba(255,255,255,.18)':'rgba(255,255,255,.85)';DK.cl.forEach(function(q){c.beginPath();c.ellipse(q.x,q.y,26*q.s,10*q.s,0,0,7);c.ellipse(q.x+16*q.s,q.y+3,18*q.s,8*q.s,0,0,7);c.ellipse(q.x-14*q.s,q.y+4,16*q.s,7*q.s,0,0,7);c.fill()});
  c.fillStyle=HILL[p.sky];c.beginPath();c.moveTo(0,GY-70);c.quadraticCurveTo(70,GY-140,150,GY-80);c.quadraticCurveTo(230,GY-130,W0,GY-60);c.lineTo(W0,GY);c.lineTo(0,GY);c.fill();
  if(p.sky===7){var lg2=c.createRadialGradient(150,GY-60,10,150,GY-60,140);lg2.addColorStop(0,'rgba(255,120,30,.55)');lg2.addColorStop(1,'rgba(255,60,0,0)');c.fillStyle=lg2;c.fillRect(0,GY-200,W0,200)}
  if(p.sky===9){c.fillStyle='#b78cff';c.beginPath();c.arc(70,80,22,0,7);c.fill();c.strokeStyle='#e6d2ff';c.lineWidth=3;c.beginPath();c.ellipse(70,80,36,9,-.4,0,7);c.stroke()}
  [[28,GY-30],[270,GY-34],[246,GY-26]].forEach(function(q,i){var k=KIND[p.sky],x=q[0],y=q[1];
   if(k==='cactus'){c.fillStyle='#2f8f4f';c.fillRect(x-5,y-14,10,48);c.fillRect(x-17,y,12,6);c.fillRect(x-17,y-12,6,18);c.fillRect(x+5,y+4,12,6);c.fillRect(x+11,y-8,6,16)}
   else if(k==='spike'){c.fillStyle='#2a0f0a';c.beginPath();c.moveTo(x-22,y+34);c.lineTo(x-4,y-30);c.lineTo(x+4,y-6);c.lineTo(x+14,y-24);c.lineTo(x+24,y+34);c.fill();c.fillStyle='#ff7a2a';c.fillRect(x-1,y-28,3,10)}
   else if(k==='lolli'){c.fillStyle='#fff';c.fillRect(x-3,y,6,34);c.fillStyle=i?'#ff7ac0':'#7fe0ff';c.beginPath();c.arc(x,y-4,i?16:21,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y-4,i?9:12,0,5);c.stroke()}
   else if(k==='crystal'){c.fillStyle=LEAF[p.sky];c.globalAlpha=.85;c.beginPath();c.moveTo(x-14,y+34);c.lineTo(x-6,y-24);c.lineTo(x+2,y+34);c.moveTo(x-2,y+34);c.lineTo(x+8,y-34);c.lineTo(x+18,y+34);c.fill();c.globalAlpha=1}
   else{c.fillStyle='#5a3a1c';c.fillRect(x-4,y,8,34);c.fillStyle=p.sky===2?'#124a30':p.sky===4?'#e8f0f8':p.sky===0||p.sky===1?(i?'#2f8f3f':'#3aa14a'):LEAF[p.sky];c.beginPath();c.arc(x,y-6,i?20:26,0,7);c.arc(x-12,y+4,14,0,7);c.arc(x+12,y+4,14,0,7);c.fill()}});
  /* ground back */
  var gg=c.createLinearGradient(0,GY-8,0,H0);gg.addColorStop(0,sk[2]);gg.addColorStop(1,sk[3]);c.fillStyle=gg;c.fillRect(0,GY-8,W0,H0-GY+8);
  /* ducks */
  DK.ducks.forEach(function(q){if(q.st!=='got'&&q.st!=='gone')drawDuck(c,q.x,q.y,q,1,t,night)});
  /* dog */
  drawDog(c,t);
  /* front grass */
  c.fillStyle=sk[3];c.beginPath();c.moveTo(0,H0);c.lineTo(0,GY+22);for(var x=0;x<=W0;x+=10){c.lineTo(x+3,GY+10+((x/10)%2?-4:4));c.lineTo(x+7,GY+22)}c.lineTo(W0,H0);c.fill();
  c.fillStyle=sk[2];c.beginPath();c.moveTo(0,H0);c.lineTo(0,GY+34);for(var x2=0;x2<=W0;x2+=14){c.lineTo(x2+4,GY+22+((x2/14)%2?-5:3));c.lineTo(x2+10,GY+34)}c.lineTo(W0,H0);c.fill();
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,H0-46,W0,46);
  /* shots */
  c.fillStyle='#fff';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='left';c.fillText('SHOT',10,H0-32);
  for(var s=0;s<Math.max(4,DK.shotsMax||4);s++){var on=s<DK.shots&&DK.phase==='fly',sx=10+s*Math.min(13,78/Math.max(4,DK.shotsMax||4));c.fillStyle=on?'#ffb347':'rgba(255,255,255,.18)';c.fillRect(sx,H0-26,8,16);c.beginPath();c.arc(sx+4,H0-26,4,Math.PI,0);c.fill();c.fillStyle=on?'#d4872a':'rgba(255,255,255,.1)';c.fillRect(sx,H0-14,8,4)}
  c.fillStyle='#fff';c.fillText('HIT',92,H0-32);
  var stp=Math.min(19,148/p.tot),zs=Math.min(1,stp/19+.15);for(var k=0;k<p.tot;k++){var rs=DK.res[k],cx=98+k*stp;c.save();c.translate(cx,H0-18);c.scale(zs,zs);c.translate(-cx,-(H0-18));c.fillStyle=rs===1?'#ff4d4d':rs===2?'#9aa3ad':(k===DK.base&&DK.phase==='fly'?'#fff':'rgba(255,255,255,.3)');c.beginPath();c.ellipse(cx,H0-18,6,4.5,0,0,7);c.arc(cx+5,H0-22,3,0,7);c.fill();c.restore()}
  c.fillStyle='#ffd75e';c.textAlign='right';c.fillText('Need '+p.q,W0-8,H0-32);
  if(DK.phase==='fly'&&DK.p){var tr=Math.max(0,DK.wt/DK.p.time);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W0,5);c.fillStyle=tr<.3?'#ff5c5c':'#ffd75e';c.fillRect(0,0,W0*tr,5)}
  /* aim flash */
  if(DK.aim){var a=DK.aim,al=a.t/.35;c.globalAlpha=al;c.strokeStyle=a.hit?'#ff5c5c':'#fff';c.lineWidth=2;c.beginPath();c.arc(a.x,a.y,8+(1-al)*14,0,7);c.moveTo(a.x-14,a.y);c.lineTo(a.x+14,a.y);c.moveTo(a.x,a.y-14);c.lineTo(a.x,a.y+14);c.stroke();c.globalAlpha=1}
  if(DK.phase==='fly'&&DK.shots<=0&&DK.ducks.some(function(q){return q.st==='fly'})){c.fillStyle='#fff';c.font='bold 14px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('OUT OF SHOTS!',W0/2,60)}
  if(DK.phase==='intro'&&DK.pt>.2&&DK.pt<2){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,H0*.2,W0,42);c.fillStyle='#ffd75e';c.font='bold 12px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('📍 '+WN[p.sky],W0/2,H0*.2+16);c.fillStyle='#fff';c.font='bold 13px Rokkitt,Georgia,serif';c.fillText('Round '+A.level+' · hit '+p.q+' of '+p.tot,W0/2,H0*.2+34)}}};
function drawDuck(c,x,y,d,sc,t,night){var f=d.vx<0?-1:1,fl=Math.sin(t*(d.st==='fly'||d.st==='flee'?22:0)+d.ph),bc=['#8b5a2b','#2d2d38','#d1342b','#f2c21b'][d.type],hc=['#1f8a45','#555a66','#8f1a1a','#fff3a0'][d.type];
  c.save();c.translate(x,y);if(d.ghost){c.globalAlpha=.35+.6*Math.abs(Math.sin(t*5+d.ph))}if(d.st==='fall'){c.rotate(Math.sin(d.fr)*.7+d.fr*.3)}c.scale(f*sc,sc);
  if(night||d.type===3){c.shadowColor=d.type===3?'#ffd23d':'#9fd0ff';c.shadowBlur=d.type===3?12:4}
  c.fillStyle=bc;c.beginPath();c.ellipse(0,0,13,8.5,-.05,0,7);c.fill();c.beginPath();c.moveTo(-11,-3);c.lineTo(-20,-6-(d.st==='fall'?0:2));c.lineTo(-11,3);c.fill();
  c.fillStyle=hc;c.beginPath();c.arc(11,-7,6.5,0,7);c.fill();c.fillStyle='#ffa631';c.beginPath();c.moveTo(16,-8);c.lineTo(24,-5.5);c.lineTo(16,-4);c.fill();
  c.shadowBlur=0;
  if(d.st==='stun'||d.st==='fall'){c.strokeStyle='#111';c.lineWidth=1.4;c.beginPath();c.moveTo(10,-10);c.lineTo(14,-6);c.moveTo(14,-10);c.lineTo(10,-6);c.stroke()}
  else{c.fillStyle='#fff';c.beginPath();c.arc(12.5,-8.5,2.2,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(13,-8.5,1.1,0,7);c.fill()}
  c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.moveTo(-3,-3);c.quadraticCurveTo(-10,-14*(d.st==='stun'?.3:1)-fl*10,-14,-6-fl*13);c.quadraticCurveTo(-4,-6,4,-2);c.fill();
  c.restore()}
function drawDog(c,t){var d=DK.dog,sk=SKY[(DK.p||lvp(1)).sky];if(d.st==='gone')return;
  var brown='#b9722b',dark='#7a4415',tan='#f0c58a';
  if(d.st==='walk'||d.st==='jump'){
    var x,y,sn=0;if(d.st==='walk'){var u=Math.min(1,DK.pt/2.1);x=-30+u*170;sn=(Math.sin(DK.pt*5)>.2&&u<.85)?1:0;y=GY+4-Math.abs(Math.sin(DK.pt*9))*3}else{var j=(DK.pt-2.1)/.8;x=140+j*40;y=GY+4-Math.sin(Math.min(1,j)*Math.PI)*70+Math.max(0,j-.55)*60}
    c.save();c.translate(x,y);
    c.fillStyle=dark;var lg=Math.sin(DK.pt*14)*4;[[-12,lg],[-6,-lg],[10,lg],[16,-lg]].forEach(function(q){c.fillRect(q[0]-2,-9,4,10+(q[1]>0?-1:0))});
    c.fillStyle=brown;c.beginPath();c.ellipse(0,-15,23,11,0,0,7);c.fill();
    c.strokeStyle=brown;c.lineWidth=4;c.beginPath();c.moveTo(-22,-18);c.quadraticCurveTo(-32,-28,-28,-34+Math.sin(DK.pt*12)*3);c.stroke();
    var hy=sn?-8:-22;c.fillStyle=brown;c.beginPath();c.arc(24,hy,11,0,7);c.fill();c.fillStyle=tan;c.beginPath();c.ellipse(33,hy+3,8,6,0,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(39,hy+1,3,0,7);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(25,hy-4,3.4,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(26,hy-4,1.6,0,7);c.fill();
    c.fillStyle=dark;c.beginPath();c.ellipse(17,hy+1,5,10,.2+(sn?.4:0),0,7);c.fill();
    if(sn){c.fillStyle='#fff';c.font='bold 9px Rokkitt,Georgia,serif';c.fillText(DK.sn||'sniff sniff',10,hy-18)}
    c.restore();return}
  /* upright dog rising from the grass */
  var base=GY+46-d.r*64,bob=d.st==='dance'?Math.abs(Math.sin(t*9))*9:0,shake=d.st==='laugh'?Math.sin(t*34)*.13:(d.st==='dance'?Math.sin(t*9)*.1:0);
  c.save();c.translate(d.x,base-bob);
  c.fillStyle=brown;c.beginPath();c.arc(0,-14,17,0,7);c.fill();
  var up=d.st==='laugh'?-26:-60;
  c.strokeStyle=brown;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-13,-16);c.lineTo(-22,d.st==='laugh'?-10:up);c.moveTo(13,-16);c.lineTo(22,d.st==='laugh'?-10:up);c.stroke();
  if(d.st==='laugh'){c.strokeStyle=brown;c.beginPath();c.moveTo(-17,-8);c.lineTo(-6,-4);c.moveTo(17,-8);c.lineTo(6,-4);c.stroke()}
  if(d.st!=='laugh'){var n=d.st==='dance'?Math.min(2,Math.max(1,d.n)):Math.min(2,d.n);if(n>=1)drawDuck(c,-24,up-12,{vx:1,st:'fall',type:0,fr:0,ph:0,ghost:false},.85,t);if(n>=2)drawDuck(c,24,up-12,{vx:-1,st:'fall',type:0,fr:0,ph:0,ghost:false},.85,t)}
  c.save();c.translate(0,-44);c.rotate(shake);
  c.fillStyle=brown;c.beginPath();c.arc(0,0,15,0,7);c.fill();
  c.fillStyle=dark;c.beginPath();c.ellipse(-16,2,6,12,.15,0,7);c.ellipse(16,2,6,12,-.15,0,7);c.fill();
  c.fillStyle=tan;c.beginPath();c.ellipse(0,6,9,7,0,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(0,1,3.6,2.8,0,0,7);c.fill();
  if(d.st==='laugh'){c.strokeStyle='#111';c.lineWidth=2;c.beginPath();c.arc(-6,-5,3.5,Math.PI*1.1,Math.PI*1.9);c.arc(6,-5,3.5,Math.PI*1.1,Math.PI*1.9);c.stroke();
    c.fillStyle='#7a0f1f';c.beginPath();c.moveTo(-7,7);c.quadraticCurveTo(0,22,7,7);c.closePath();c.fill();c.fillStyle='#ff6a86';c.beginPath();c.ellipse(0,13,4,3,0,0,7);c.fill();
    c.fillStyle='#59b8ff';c.beginPath();c.arc(-13,-2+((t*40)%8),1.8,0,7);c.fill()}
  else{c.fillStyle='#fff';c.beginPath();c.arc(-6,-5,3.8,0,7);c.arc(6,-5,3.8,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(-5,-5,1.8,0,7);c.arc(7,-5,1.8,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=1.8;c.beginPath();c.arc(0,6,6,.2,Math.PI-.2);c.stroke()}
  c.restore();
  if(d.st==='laugh'){var by=-72-Math.abs(Math.sin(t*12))*5;c.font='900 15px Rokkitt,Georgia,serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000';c.lineJoin='round';c.font='900 13px Rokkitt,Georgia,serif';c.strokeText(d.say||'HA HA HA!',0,by);c.fillStyle='#fff7a0';c.fillText(d.say||'HA HA HA!',0,by)}
  else if(d.st==='dance'){c.font='900 13px Rokkitt,Georgia,serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000';c.strokeText(d.say||'YIPPEE!',0,-76);c.fillStyle='#8cff9a';c.fillText(d.say||'YIPPEE!',0,-76)}
  if(d.st==='hold'&&d.say&&d.r>.6){c.font='900 12px Rokkitt,Georgia,serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000';c.lineJoin='round';c.strokeText(d.say,0,-82);c.fillStyle='#8cff9a';c.fillText(d.say,0,-82)}
  c.restore()}

A.init(GAME);
