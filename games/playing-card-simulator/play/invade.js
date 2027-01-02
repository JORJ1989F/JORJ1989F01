GKEY='invade';
/* Star Invaders */
var W0=360,H0=480,IS={ship:{x:180,tx:180,inv:0,cd:0},bul:[],ab:[],al:[],dir:1,sp:30,fx:0,shields:[],ufo:null,ufoT:10,boss:null,exp:[],stars:[],drag:false,fire:0,pu:[],div:[],buff:{},divT:6,combo:0,comboT:0};
function lvp(n){var boss=n%10===0;return {boss:boss,rows:Math.min(6,3+Math.floor((n-1)/9)),cols:n>=25?9:8,sp:22+n*1.5,shot:A.clamp(1.6-n*.025,.55,1.6),bspd:130+n*2.2,cd:A.clamp(.42-n*.004,.25,.42),bossHp:12+n*2,sh:n<40}}
var TYPES=[['#ff6b6b',[[0,1,1,0,0,1,1,0],[1,1,1,1,1,1,1,1],[1,0,1,1,1,1,0,1],[0,0,1,0,0,1,0,0]]],['#ffd166',[[0,1,0,0,0,0,1,0],[1,1,1,1,1,1,1,1],[1,1,0,1,1,0,1,1],[1,0,0,1,1,0,0,1]]],['#06d6a0',[[0,0,1,1,1,1,0,0],[0,1,1,1,1,1,1,0],[1,1,0,1,1,0,1,1],[0,1,0,0,0,0,1,0]]]];
function sprite(c,t,x,y,s,f){var T=TYPES[t%3];c.fillStyle=T[0];var rows=T[1];for(var r=0;r<4;r++){var row=rows[r];for(var k=0;k<8;k++)if(row[k]){var kx=(f&&r>=2&&(k<2||k>5))?(k<2?k-1:k+1):k;c.fillRect(x+kx*s,y+r*s,s,s)}}}
function build(n){var p=lvp(n);IS.al=[];IS.boss=null;if(p.boss){IS.boss={x:140,y:50,w:80,h:40,hp:p.bossHp,max:p.bossHp,dir:1,t:0}}else{for(var r=0;r<p.rows;r++)for(var k=0;k<p.cols;k++)IS.al.push({x:30+k*34,y:46+r*26,t:r,alive:1,hp:(n>=20&&r===0)?2:1})}
  IS.shields=[];if(p.sh)for(var b=0;b<4;b++)for(var i=0;i<6;i++)for(var j=0;j<4;j++)if(!((j===3&&(i===2||i===3))||(j===0&&(i===0||i===5))))IS.shields.push({x:36+b*84+i*8,y:380+j*8,hp:3})}
var SONG={tempo:130,wave:'sawtooth',lead:[69,0,0,69,0,72,0,0,71,0,0,71,0,74,0,0,69,0,0,69,0,72,0,76,74,0,72,0,71,0,69,0],bass:[45,0,45,0,45,0,45,0,47,0,47,0,47,0,47,0,45,0,45,0,45,0,45,0,43,0,43,0,43,0,43,0],drum:[2,0,1,1]};
var GAME={song:SONG,lvName:function(n){return ['Outer Rim','Nebula','Asteroid Belt','Mothership','Deep Space'][Math.floor((n-1)/10)%5]},name:'Star Invaders',emoji:'👾',tag:'Blast the alien fleet before it lands. 50 waves with boss fights.',W:W0,H:H0,
 ctl:[['l','','◀','big'],['a','FIRE','🔥','big'],['r','','▶','big']],
 how:'<p><b>Goal:</b> destroy every alien in the wave (or the boss on every 10th level).</p><p><b>Controls:</b> drag on the screen or use ◀ ▶ to move; tap the screen or hold FIRE to shoot. Hide behind the shields. Hit the mystery saucer for bonus points. If the fleet reaches the bottom you lose.</p>',
 lvInfo:function(n){var p=lvp(n);return p.boss?'BOSS fight ('+p.bossHp+' hits)':p.rows+' rows × '+p.cols+', faster every level'},
 start:function(n){IS.p=lvp(n);IS.ship={x:180,tx:180,inv:0,cd:0};IS.bul=[];IS.ab=[];IS.dir=1;IS.exp=[];IS.ufo=null;IS.ufoT=8+Math.random()*8;IS.fire=0;IS.pu=[];IS.buff={};IS.divT=6;IS.combo=0;IS.comboT=0;IS.div=[];IS.stars=[];for(var i=0;i<40;i++)IS.stars.push([Math.random()*W0,Math.random()*H0,Math.random()*1.5+.5]);build(n)},
 drag:function(x,y,ph){if(ph==='up'){IS.drag=false;return}IS.drag=true;IS.ship.tx=A.clamp(x,18,W0-18)},
 tap:function(){shoot()},press:function(k){if(k==='a')shoot()},
 update:function(dt){var p=IS.p,s=IS.ship;
  if(A.inp.l)s.tx=s.x-260*dt;if(A.inp.r)s.tx=s.x+260*dt;s.tx=A.clamp(s.tx,18,W0-18);
  var dx=s.tx-s.x;s.x+=A.clamp(dx,-420*dt,420*dt);if(s.inv>0)s.inv-=dt;if(s.cd>0)s.cd-=dt;if(A.inp.a)shoot();
  IS.bul.forEach(function(b){b.y-=420*dt});IS.bul=IS.bul.filter(function(b){return b.y>-10});
  IS.ab.forEach(function(b){b.x+=(b.vx||0)*dt;b.y+=p.bspd*dt});IS.ab=IS.ab.filter(function(b){return b.y<H0+10});
  var left=IS.al.filter(function(a){return a.alive});
  if(p.boss&&IS.boss){var B=IS.boss;B.t+=dt;B.x+=B.dir*(60+A.level*1.5)*dt;if(B.x<10){B.x=10;B.dir=1}if(B.x+B.w>W0-10){B.x=W0-10-B.w;B.dir=-1}
    IS.fire-=dt;if(IS.fire<=0){IS.fire=A.clamp(1.1-A.level*.01,.5,1);var n=A.level>=30?3:A.level>=20?2:1;for(var i=0;i<n;i++)IS.ab.push({x:B.x+B.w/2,y:B.y+B.h,vx:(i-(n-1)/2)*50+(Math.random()-.5)*30})}}
  else{var sp=p.sp*(1+ (1-left.length/(p.rows*p.cols))*2.2),minx=1e9,maxx=-1e9,maxy=0;left.forEach(function(a){minx=Math.min(minx,a.x);maxx=Math.max(maxx,a.x+24);maxy=Math.max(maxy,a.y)});
    left.forEach(function(a){a.x+=IS.dir*sp*dt});
    if((IS.dir>0&&maxx>W0-6)||(IS.dir<0&&minx<6)){IS.dir*=-1;left.forEach(function(a){a.y+=12})}
    if(maxy>350&&left.length)return A.lose();
    IS.fire-=dt;if(IS.fire<=0&&left.length){IS.fire=p.shot*(.5+Math.random());var cols={};left.forEach(function(a){var k=Math.round(a.x/34);if(!cols[k]||a.y>cols[k].y)cols[k]=a});var ks=Object.keys(cols),a=cols[ks[Math.floor(Math.random()*ks.length)]];IS.ab.push({x:a.x+12,y:a.y+16})}}
  IS.comboT-=dt;if(IS.comboT<=0)IS.combo=0;
  for(var bk in IS.buff){IS.buff[bk]-=dt;if(IS.buff[bk]<=0)delete IS.buff[bk]}
  IS.pu.forEach(function(u){u.y+=70*dt;if(!u.got&&u.y>H0-54&&u.y<H0-24&&Math.abs(u.x-s.x)<22){u.got=1;gotPU(u.k)}});IS.pu=IS.pu.filter(function(u){return !u.got&&u.y<H0+10});
  if(A.level>=12&&!p.boss){IS.divT-=dt;if(IS.divT<=0){IS.divT=Math.max(2.5,6-A.level*.06);var lv2=IS.al.filter(function(a){return a.alive});if(lv2.length){var a0=lv2[Math.floor(Math.random()*lv2.length)];a0.alive=0;IS.div.push({x:a0.x,y:a0.y,t:a0.t,ph:0,sx:s.x})}}}
  IS.div.forEach(function(d){d.ph+=dt;d.y+=110*dt;d.x+=(Math.sin(d.ph*5)*70+(s.x-d.x)*.9)*dt;if(d.y>H0-52&&d.y<H0-26&&Math.abs(d.x+12-s.x)<18&&s.inv<=0){d.dead=1;boom(s.x,H0-40,'#4cc9f0');s.inv=1.6;A.hurt()}if(d.y>H0)d.dead=1});IS.div=IS.div.filter(function(d){return !d.dead});
  IS.bul.forEach(function(b){IS.div.forEach(function(d){if(!b.dead&&!d.dead&&b.x>d.x&&b.x<d.x+26&&b.y>d.y&&b.y<d.y+18){d.dead=1;b.dead=1;A.score+=60;boom(d.x+12,d.y+8,'#ff0');A.sfx('boom')}})});
  // collisions
  IS.bul.forEach(function(b){
    left.forEach(function(a){if(b.dead||!a.alive)return;if(b.x>a.x&&b.x<a.x+26&&b.y>a.y&&b.y<a.y+18){b.dead=1;a.hp--;if(a.hp>0){A.sfx('bump');a.flash=.1;return}a.alive=0;IS.comboT=1.2;IS.combo++;var pts=(10+(3-a.t%3)*5)*Math.min(5,IS.combo);A.score+=pts;if(IS.combo>1)A.float(a.x+12,a.y,'×'+Math.min(5,IS.combo),'#ffd75e');boom(a.x+12,a.y+8,TYPES[a.t%3][0]);A.sfx('boom');if(Math.random()<.1)dropPU(a.x+12,a.y)}});
    if(IS.boss&&!b.dead&&b.x>IS.boss.x&&b.x<IS.boss.x+IS.boss.w&&b.y>IS.boss.y&&b.y<IS.boss.y+IS.boss.h){b.dead=1;IS.boss.hp--;A.score+=20;boom(b.x,b.y,'#fff');if(IS.boss.hp<=0){boom(IS.boss.x+40,IS.boss.y+20,'#ff0');A.burst(IS.boss.x+40,IS.boss.y+20,'#f0f',40,160);A.shake(10);A.score+=500;dropPU(IS.boss.x+40,IS.boss.y+30);IS.boss=null}}
    if(IS.ufo&&!b.dead&&b.x>IS.ufo.x&&b.x<IS.ufo.x+30&&b.y>14&&b.y<30){b.dead=1;A.score+=100+Math.floor(Math.random()*4)*50;boom(IS.ufo.x+15,22,'#f0f');dropPU(IS.ufo.x+15,24);IS.ufo=null}
    IS.shields.forEach(function(sh){if(!b.dead&&sh.hp>0&&b.x>sh.x&&b.x<sh.x+8&&b.y>sh.y&&b.y<sh.y+8){sh.hp--;b.dead=1}})});
  IS.bul=IS.bul.filter(function(b){return !b.dead});
  IS.ab.forEach(function(b){IS.shields.forEach(function(sh){if(!b.dead&&sh.hp>0&&b.x>sh.x&&b.x<sh.x+8&&b.y>sh.y&&b.y<sh.y+8){sh.hp--;b.dead=1}});
    if(!b.dead&&s.inv<=0&&b.y>H0-52&&b.y<H0-28&&Math.abs(b.x-s.x)<16){b.dead=1;if(IS.buff.shield){IS.buff.shield=.01;A.sfx('bump');return}boom(s.x,H0-40,'#4cc9f0');A.burst(s.x,H0-40,'#4cc9f0',24,120);s.inv=1.6;if(A.hurt())b.dead=1}});
  IS.ab=IS.ab.filter(function(b){return !b.dead});
  IS.shields=IS.shields.filter(function(sh){return sh.hp>0});
  IS.ufoT-=dt;if(IS.ufoT<=0&&!IS.ufo&&!p.boss){IS.ufo={x:-30,v:70+Math.random()*40};IS.ufoT=14+Math.random()*10}
  if(IS.ufo){IS.ufo.x+=IS.ufo.v*dt;if(IS.ufo.x>W0)IS.ufo=null}
  IS.exp.forEach(function(e){e.t-=dt});IS.exp=IS.exp.filter(function(e){return e.t>0});
  if(A.state==='play'&&!IS.boss&&!IS.al.some(function(a){return a.alive})&&!IS.div.length&&A.state==='play'){A.score+=100;A.win()}
 },
 draw:function(c){c.fillStyle='#05060f';c.fillRect(0,0,W0,H0);c.fillStyle='#fff';IS.stars.forEach(function(s){c.globalAlpha=.4+.3*Math.sin(A.t*s[2]+s[0]);c.fillRect(s[0],s[1],1.5,1.5)});c.globalAlpha=1;
  var f=Math.floor(A.t*2)%2;IS.al.forEach(function(a){if(a.alive)sprite(c,a.t,a.x,a.y,3,f);if(a.hp>1){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(a.x,a.y,26,3)}});
  if(IS.boss){var B=IS.boss;c.fillStyle='#9b5de5';c.fillRect(B.x,B.y,B.w,B.h);c.fillStyle='#f15bb5';c.fillRect(B.x+8,B.y+8,B.w-16,B.h-16);c.fillStyle='#fff';c.fillRect(B.x+16,B.y+14,10,10);c.fillRect(B.x+B.w-26,B.y+14,10,10);c.fillStyle='#222';c.fillRect(B.x,B.y-8,B.w,5);c.fillStyle='#ff4d4d';c.fillRect(B.x,B.y-8,B.w*B.hp/B.max,5)}
  if(IS.ufo){c.fillStyle='#f72585';c.beginPath();c.ellipse(IS.ufo.x+15,22,15,7,0,0,7);c.fill();c.fillStyle='#b5f';c.fillRect(IS.ufo.x+9,13,12,6)}
  c.fillStyle='#5ef38c';IS.shields.forEach(function(sh){c.globalAlpha=sh.hp/3*.8+.2;c.fillRect(sh.x,sh.y,8,8)});c.globalAlpha=1;
  c.fillStyle='#fff';IS.bul.forEach(function(b){c.fillRect(b.x-1.5,b.y,3,10)});c.fillStyle='#ff7b7b';IS.ab.forEach(function(b){c.fillRect(b.x-2,b.y,4,10)});
  var s=IS.ship;if(!(s.inv>0&&Math.floor(A.t*14)%2)){c.fillStyle='#4cc9f0';c.beginPath();c.moveTo(s.x,H0-52);c.lineTo(s.x+17,H0-28);c.lineTo(s.x-17,H0-28);c.fill();c.fillStyle='#fff';c.fillRect(s.x-3,H0-40,6,8)}
  IS.div.forEach(function(d){sprite(c,d.t,d.x,d.y,3,Math.floor(A.t*8)%2)});
  IS.pu.forEach(function(u){c.fillStyle=PUC[u.k];c.beginPath();c.arc(u.x,u.y,8,0,7);c.fill();c.fillStyle='#000';c.font='bold 10px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(PUL[u.k],u.x,u.y+4)});
  if(IS.buff.shield){c.strokeStyle='rgba(120,255,200,.7)';c.lineWidth=2;c.beginPath();c.arc(IS.ship.x,H0-38,22,0,7);c.stroke();c.lineWidth=1}
  IS.exp.forEach(function(e){c.fillStyle=e.c;c.globalAlpha=e.t*2.5;for(var i=0;i<8;i++){var a=i*.785;c.fillRect(e.x+Math.cos(a)*(.4-e.t)*60-2,e.y+Math.sin(a)*(.4-e.t)*60-2,4,4)}});c.globalAlpha=1;
  c.fillStyle='rgba(94,243,140,.4)';c.fillRect(0,H0-26,W0,2)}};
function boom(x,y,col){IS.exp.push({x:x,y:y,c:col,t:.4});A.burst(x,y,col,12,90)}
function shoot(){var s=IS.ship;if(A.state!=='play'||s.cd>0)return;var max=(A.level>=15?2:1)+(A.level>=30?1:0)+(IS.buff.rapid?3:0)+(IS.buff.spread?3:0);if(IS.bul.length>=max)return;s.cd=IS.buff.rapid?.1:IS.p.cd;A.sfx('shoot');IS.bul.push({x:s.x,y:H0-54});if(IS.buff.spread){IS.bul.push({x:s.x-12,y:H0-50});IS.bul.push({x:s.x+12,y:H0-50})}}
var PUC={rapid:'#ffd166',spread:'#4cc9f0',shield:'#7dffb0',life:'#ff7b9c'},PUL={rapid:'R',spread:'S',shield:'◎',life:'♥'};
function dropPU(x,y){var ks=['rapid','spread','shield','life'];IS.pu.push({x:x,y:y,k:Math.random()<.08?'life':ks[Math.floor(Math.random()*3)]})}
function gotPU(k){A.sfx('power');if(k==='life'){A.lives++;A.stdHud();A.float(IS.ship.x,H0-60,'+1 LIFE','#ff7b9c')}else{IS.buff[k]=8;A.float(IS.ship.x,H0-60,k.toUpperCase(),PUC[k])}}

A.init(GAME);
