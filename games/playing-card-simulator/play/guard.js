GKEY='guard';
/* Sky Guard: missile-command style defence, 50 waves */
var W0=320,H0=440,GY=H0-26;
var GD={cities:[],miss:[],ex:[],sh:[],ammo:0,tot:0,spawned:0,left:0,t:0,st:0,p:null,cd:0,planes:[],tx:0};
var SONG_GD={tempo:140,wave:'square',lead:[69,0,0,72,0,0,76,0,74,0,0,72,0,0,69,0,67,0,0,71,0,0,74,0,72,0,71,0,69,0,0,0],bass:[45,0,45,0,45,0,45,0,43,0,43,0,43,0,43,0,41,0,41,0,41,0,41,0,43,0,43,0,45,0,0,0],drum:[2,1,1,1,2,1,1,1]};
function lvp(n){var m=8+Math.floor(n*1.3);return {n:Math.min(70,m),sp:26+n*1.5,gap:Math.max(.35,1.5-n*.022),mirv:n>=8,plane:n>=18,smart:n>=30,ammo:Math.round(m*1.5)+5,rad:Math.max(26,40-n*.2)}}
function target(){var al=GD.cities.filter(function(c){return c.a});if(!al.length)return null;var c=al[Math.floor(Math.random()*al.length)];return {x:c.x,y:GY}}
function spawnM(x,y,mirv,smart){var t=target();if(!t)return;var sx=x!==undefined?x:Math.random()*W0,sy=y!==undefined?y:-4,a=Math.atan2(t.y-sy,t.x-sx),sp=GD.p.sp*(.85+Math.random()*.3);GD.miss.push({x:sx,y:sy,sx:sx,sy:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,mirv:mirv&&!smart&&sy<120&&Math.random()<.45,smart:smart,hp:smart?2:1,tr:[]});GD.spawned++}
function boom(x,y,r,col){GD.ex.push({x:x,y:y,r:0,R:r||GD.p.rad,t:0,col:col||'#ffd166'});A.sfx('boom')}
function fire(x,y){if(GD.cd>0||GD.ammo<=0||A.ready>0)return;if(y>GY-30)y=GY-30;GD.cd=.18;GD.ammo--;GD.sh.push({x:W0/2,y:GY,tx:x,ty:y,sx:W0/2,sy:GY,d:0,len:Math.hypot(x-W0/2,y-GY)});A.sfx('shoot')}
var GAME={name:'Sky Guard',emoji:'🛡️',tag:'Tap to launch interceptors and protect your six cities across 50 waves.',W:W0,H:H0,noHud:true,song:SONG_GD,
 ctl:[['a','Nearest','🎯']],
 how:'<p><b>Goal:</b> stop every incoming missile before it hits one of your 6 cities.</p><p><b>Controls:</b> tap anywhere to launch an interceptor to that spot; it explodes there and the blast destroys missiles inside it (chain reactions count!). 🎯 fires at the closest threat automatically. Ammo is limited each wave.</p><p><b>Later waves:</b> splitting warheads (8+), bomber planes (18+) and armoured smart bombs that need two hits (30+). Surviving cities and spare ammo earn bonus points.</p>',
 lvInfo:function(n){var p=lvp(n);return p.n+' missiles, '+p.ammo+' interceptors'+(p.mirv?', splitters':'')+(p.plane?', bombers':'')+(p.smart?', armoured':'')},
 start:function(n){var p=lvp(n);GD.p=p;GD.cities=[];[30,70,110,210,250,290].forEach(function(x){GD.cities.push({x:x,a:true})});GD.miss=[];GD.ex=[];GD.sh=[];GD.planes=[];GD.ammo=p.ammo;GD.tot=p.n;GD.spawned=0;GD.t=-1;GD.st=0;GD.cd=0;A.lives=3},
 tap:function(x,y){fire(x,y)},press:function(k){if(k==='a'){var m=GD.miss.slice().sort(function(a,b){return (b.y)-(a.y)})[0];if(m)fire(m.x+m.vx*.4,m.y+m.vy*.4)}},release:function(){},
 hud:function(){return null},
 update:function(dt){var p=GD.p;GD.t+=dt;GD.cd-=dt;
  var alive=GD.cities.filter(function(c){return c.a}).length;
  A.setHud([['Cities',alive+'/6'],['Wave',A.level],['Ammo',GD.ammo],['Score',A.score]]);
  GD.st-=dt;if(GD.spawned<GD.tot&&GD.st<=0&&GD.t>0){GD.st=p.gap*(.6+Math.random()*.8);var burst=Math.random()<.2?2:1;for(var i=0;i<burst&&GD.spawned<GD.tot;i++)spawnM(undefined,undefined,p.mirv,p.smart&&Math.random()<.18)}
  if(p.plane&&!GD.planes.length&&GD.t>5&&GD.spawned<GD.tot&&Math.random()<dt*.12){var l=Math.random()<.5;GD.planes.push({x:l?-20:W0+20,y:50+Math.random()*80,vx:(l?1:-1)*58,d:0,cd:1})}
  GD.planes.forEach(function(pl){pl.x+=pl.vx*dt;pl.cd-=dt;if(pl.cd<=0&&GD.spawned<GD.tot){pl.cd=1.2;spawnM(pl.x,pl.y,false,false)}if(pl.x<-30||pl.x>W0+30)pl.d=1});
  GD.planes=GD.planes.filter(function(q){return !q.d});
  GD.sh.forEach(function(s){var sp=360*dt;s.d+=sp;var f=Math.min(1,s.d/s.len);s.x=s.sx+(s.tx-s.sx)*f;s.y=s.sy+(s.ty-s.sy)*f;if(f>=1){s.dead=1;boom(s.tx,s.ty,p.rad)}});GD.sh=GD.sh.filter(function(s){return !s.dead});
  GD.ex.forEach(function(e){e.t+=dt;var k=e.t/1.0;e.r=k<.4?e.R*(k/.4):e.R*Math.max(0,1-(k-.4)/.6);
    GD.miss.forEach(function(m){if(!m.dead&&Math.hypot(m.x-e.x,m.y-e.y)<e.r){m.hp--;if(m.hp<=0){m.dead=1;A.score+=25;A.burst(m.x,m.y,'#ffd166',6,60);boom(m.x,m.y,p.rad*.6,'#ffb36b');GD.left++}}});
    GD.planes.forEach(function(pl){if(Math.hypot(pl.x-e.x,pl.y-e.y)<e.r){pl.d=1;A.score+=100;boom(pl.x,pl.y,p.rad*.7,'#ffb36b')}})});
  GD.ex=GD.ex.filter(function(e){return e.t<1});
  GD.miss.forEach(function(m){m.x+=m.vx*dt;m.y+=m.vy*dt;m.tr.push([m.x,m.y]);if(m.tr.length>14)m.tr.shift();
    if(m.mirv&&m.y>110){m.mirv=false;m.dead=1;for(var i=0;i<3;i++){var t=target();if(!t)break;var a=Math.atan2(t.y-m.y,t.x-m.x);GD.miss.push({x:m.x,y:m.y,vx:Math.cos(a)*p.sp,vy:Math.sin(a)*p.sp,mirv:false,hp:1,tr:[]});GD.spawned++}A.sfx('rot')}
    if(m.y>=GY){m.dead=1;boom(m.x,GY,30,'#ff6b6b');A.shake(5);GD.cities.forEach(function(c){if(c.a&&Math.abs(c.x-m.x)<20){c.a=false;A.burst(c.x,GY,'#ff6b6b',16,90);A.float(c.x,GY-20,'CITY LOST','#ff7b7b')}})}});
  GD.miss=GD.miss.filter(function(m){return !m.dead});
  alive=GD.cities.filter(function(c){return c.a}).length;
  if(!alive){A.lives=0;A.lose();return}
  if(GD.spawned>=GD.tot&&!GD.miss.length&&!GD.ex.length&&!GD.planes.length){A.score+=alive*100+GD.ammo*10;A.float(W0/2,H0/2,'+'+(alive*100+GD.ammo*10)+' bonus','#ffd166');A.win()}},
 draw:function(c){var g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#05061a');g.addColorStop(1,'#2b1740');c.fillStyle=g;c.fillRect(0,0,W0,H0);for(var i=0;i<30;i++){c.fillStyle='rgba(255,255,255,.4)';c.fillRect((i*83)%W0,(i*47)%(H0-80),1.2,1.2)}
  c.fillStyle='#1d3a2a';c.fillRect(0,GY,W0,H0-GY);c.fillStyle='#3a8a5c';c.fillRect(0,GY,W0,3);
  GD.cities.forEach(function(ct){if(ct.a){c.fillStyle='#4cc9f0';c.fillRect(ct.x-12,GY-10,6,10);c.fillRect(ct.x-5,GY-16,7,16);c.fillRect(ct.x+3,GY-8,9,8);c.fillStyle='#ffd166';c.fillRect(ct.x-4,GY-13,2,2);c.fillRect(ct.x-4,GY-8,2,2)}else{c.fillStyle='#3a2b3a';c.fillRect(ct.x-10,GY-3,20,3)}});
  c.fillStyle='#8a93a5';c.beginPath();c.moveTo(W0/2-18,GY);c.lineTo(W0/2-8,GY-14);c.lineTo(W0/2+8,GY-14);c.lineTo(W0/2+18,GY);c.fill();c.fillStyle='#ffd166';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(GD.ammo,W0/2,GY-3);
  GD.miss.forEach(function(m){c.strokeStyle=m.smart?'rgba(255,159,28,.8)':'rgba(255,90,90,.7)';c.lineWidth=1.3;c.beginPath();if(m.tr.length){c.moveTo(m.tr[0][0],m.tr[0][1]);m.tr.forEach(function(q){c.lineTo(q[0],q[1])})}c.stroke();c.fillStyle=m.smart?'#ff9f1c':'#fff';c.beginPath();c.arc(m.x,m.y,m.smart?3.5:2.2,0,7);c.fill()});
  GD.planes.forEach(function(pl){c.fillStyle='#ff6b6b';c.fillRect(pl.x-10,pl.y-2,20,4);c.fillRect(pl.x-3,pl.y-6,6,12)});
  GD.sh.forEach(function(s){c.strokeStyle='rgba(120,220,255,.7)';c.lineWidth=1;c.beginPath();c.moveTo(s.sx,s.sy);c.lineTo(s.x,s.y);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,2.5,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(s.tx,s.ty,4,0,7);c.stroke()});
  GD.ex.forEach(function(e){var gr=c.createRadialGradient(e.x,e.y,0,e.x,e.y,Math.max(1,e.r));gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.5,e.col);gr.addColorStop(1,'rgba(255,100,0,0)');c.fillStyle=gr;c.beginPath();c.arc(e.x,e.y,e.r,0,7);c.fill()});
  if(GD.ammo<=0&&GD.miss.length){c.fillStyle='#ff7b7b';c.font='bold 12px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('OUT OF AMMO!',W0/2,H0/2)}}};

A.init(GAME);
