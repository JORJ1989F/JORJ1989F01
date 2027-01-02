GKEY='capsule';
/* Capsule Drop: two-ended pills dropped onto viruses. Difficulty = number of viruses. */
window.__NOACE=true;
var W0=320,H0=372,CS=22,BX=8,BY=10,COLS=8,ROWS=16,PAL=['#ff4d6d','#ffd23d','#3da5ff'],DK=['#b01e3c','#b8900a','#1d6fc2'];
var TUNES=[
 {n:'Pill Pop',s:{tempo:150,wave:'square',lead:[72,0,76,0,79,76,72,0,74,0,77,0,81,77,74,0,76,0,79,0,83,79,76,0,74,77,81,0,79,0,72,0],bass:[48,0,48,0,55,0,55,0,50,0,50,0,57,0,57,0,52,0,52,0,59,0,59,0,53,0,55,0,48,0,48,0],drum:[2,0,1,0,2,0,1,1]}},
 {n:'Lab Jam',s:{tempo:118,wave:'triangle',lead:[69,0,72,0,76,0,72,69,0,0,67,0,71,0,74,0,72,0,76,0,79,0,76,72,0,0,71,0,67,0,0,0],bass:[45,0,0,45,52,0,0,52,43,0,0,43,50,0,0,50,41,0,0,41,48,0,0,48,43,0,50,0,45,0,0,0],drum:[2,0,1,0,1,0,2,1]}},
 {n:'Contagious Funk',s:{tempo:128,wave:'square',lead:[67,0,0,70,0,67,0,65,67,0,0,72,0,70,0,0,67,0,0,70,0,74,0,72,70,0,67,0,65,0,0,0],bass:[43,0,43,46,0,43,0,41,43,0,43,46,0,48,0,46,43,0,43,46,0,43,0,41,38,0,41,0,43,0,0,0],drum:[2,1,1,0,2,1,1,2]}},
 {n:'Night Shift',s:{tempo:96,wave:'sine',lead:[64,0,0,0,67,0,0,0,71,0,0,0,69,0,67,0,64,0,0,0,62,0,0,0,60,0,0,0,62,0,64,0],bass:[40,0,0,0,40,0,0,0,43,0,0,0,43,0,0,0,45,0,0,0,45,0,0,0,47,0,0,0,40,0,0,0],drum:[2,0,0,0,1,0,0,0]}},
 {n:'Cure Rush',s:{tempo:168,wave:'square',lead:[76,79,83,79,76,79,83,88,86,83,79,83,86,83,79,76,77,81,84,81,77,81,84,89,88,84,81,84,88,84,81,77],bass:[52,0,52,0,59,0,59,0,50,0,50,0,57,0,57,0,53,0,53,0,60,0,60,0,55,0,55,0,52,0,52,0],drum:[2,1,1,1,2,1,2,1]}}];
var JOKES=["I'm a doctor of cards. The ace is my specialist!","Don't worry, these viruses are only 12-sided.","Take two pills and call me in the morning!","Why did the virus quit? No one liked its attitude.","This is my favourite flavour: ♣ cherry.","I wanted to be a pilot but I get airsick. Sick, get it?","Patient says he's invisible. I said: 'Sorry, I can't see you now.'","Apples a day? Try pills three times a day!","Doctor's orders: stack in colours of 4!","I have a lot of patients. They're all patient.","Match four and the virus will floss itself away.","That one's definitely contagious.","I told the virus a joke. It didn't catch on.","Blue, red, yellow... a rainbow of side effects!","My stethoscope hears you thinking.","Take your time. Actually, don't. Gravity is faster.","Stay calm, I've done 9,000 of these. Probably.","What's a pill's favourite music? Rock & roll-over!","Sorry for the bad jokes. Laughter is the best medicine.","Remember to wash your cards!","Fun fact: viruses hate straight lines.","Ouch! That was a tablet of truth.","No pain no gain. Mostly no pain.","I'm not saying you're slow, but the virus is getting comfy.","Eat your veggies! Not these pills though.","Nurse! More pills! ...Nurse? Hello?","This isn't a gamble. It's a 'pill-ar' of health.","Perfect prescription!","I'm feeling a lot of 'cure-iosity' today.","Pills fall. Viruses fall for it."];
var CHEERS=['Nice clear!','Textbook technique!','Doctor approves!','That virus is feeling worse!','Chain reaction! Beautiful!','You have a gift for healing.','Prescription filled!'];
var CP={say:null,sayT:0,dg:0,g:[],cur:null,next:null,mode:'play',t:0,pid:1,left:0,joke:0,jt:0,combo:0,clearT:0,flash:[],soft:0};
function lvp(n){return {v:Math.min(66,4+Math.floor((n-1)*1.35)),rows:Math.min(11,3+Math.ceil((4+(n-1)*1.35)/6))}}
function gen(n){CP.g=[];for(var x=0;x<COLS;x++)CP.g.push(new Array(ROWS).fill(null));var p=lvp(n),r=A.rnd(n*977+13),cnt=0,tries=0;
  while(cnt<p.v&&tries<4000){tries++;var x=Math.floor(r()*COLS),y=ROWS-1-Math.floor(r()*p.rows);if(CP.g[x][y])continue;var c=Math.floor(r()*3);
    if(sameRun(x,y,c)>=2)continue;CP.g[x][y]={c:c,v:1,pid:0};cnt++}
  CP.left=cnt}
function sameRun(x,y,c){var best=0,dirs=[[1,0],[0,1]];dirs.forEach(function(d){var k=1;for(var s=-1;s<=1;s+=2){var i=1;while(true){var xx=x+d[0]*s*i,yy=y+d[1]*s*i;if(xx<0||yy<0||xx>=COLS||yy>=ROWS)break;var q=CP.g[xx][yy];if(q&&q.c===c)k++;else break;i++}}if(k-1>best)best=k-1;});return best}
function rndPill(){return {a:Math.floor(Math.random()*3),b:Math.floor(Math.random()*3)}}
function cellsP(p){var d=[[1,0],[0,-1],[-1,0],[0,1]][p.o];return [[p.x,p.y],[p.x+d[0],p.y+d[1]]]}
function free(x,y){return x>=0&&x<COLS&&y<ROWS&&(y<0||!CP.g[x][y])}
function fits(p){return cellsP(p).every(function(c){return free(c[0],c[1])})}
function spawn(){var n=CP.next||rndPill();CP.next=rndPill();CP.cur={x:3,y:0,o:0,a:n.a,b:n.b,t:0};CP.mode='play';
  if(!fits(CP.cur)){A.sfx('lose');if(A.hurt())return;gen(A.level);CP.next=null;spawn()}}
function move(dx){var p=CP.cur;if(!p||CP.mode!=='play')return;var q={x:p.x+dx,y:p.y,o:p.o,a:p.a,b:p.b};if(fits(q)){p.x+=dx;A.sfx('blip')}}
function rot(){var p=CP.cur;if(!p||CP.mode!=='play')return;var q={x:p.x,y:p.y,o:(p.o+1)%4,a:p.a,b:p.b};
  var ks=[0,-1,1,-2,2];for(var i=0;i<ks.length;i++){var t={x:q.x+ks[i],y:q.y,o:q.o,a:q.a,b:q.b};if(fits(t)){p.x=t.x;p.o=t.o;A.sfx('rot');return}
    t.y=q.y-1;if(fits(t)){p.x=t.x;p.y=t.y;p.o=t.o;A.sfx('rot');return}}}
function step1(){var p=CP.cur;var q={x:p.x,y:p.y+1,o:p.o,a:p.a,b:p.b};if(fits(q)){p.y++;return true}return false}
function lock(){var p=CP.cur,id=CP.pid++,cs=cellsP(p);cs.forEach(function(c,i){if(c[1]>=0)CP.g[c[0]][c[1]]={c:i?p.b:p.a,v:0,pid:id}});CP.cur=null;A.sfx('drop');settle()}
function hard(){var p=CP.cur;if(!p||CP.mode!=='play')return;var n=0;while(step1())n++;A.score+=n;lock()}
function settle(){CP.mode='fall';CP.t=0}
function fallStep(){var moved=false,done={};
  for(var y=ROWS-2;y>=0;y--)for(var x=0;x<COLS;x++){var c=CP.g[x][y];if(!c||c.v||done[x+','+y])continue;
    var pr=c.pid?partner(x,y):null;
    if(!pr){if(!CP.g[x][y+1]){CP.g[x][y+1]=c;CP.g[x][y]=null;done[x+','+(y+1)]=1;moved=true}}
    else if(pr.y===y){ if(x<pr.x&&!CP.g[x][y+1]&&!CP.g[pr.x][y+1]){CP.g[x][y+1]=c;CP.g[pr.x][y+1]=CP.g[pr.x][y];CP.g[x][y]=null;CP.g[pr.x][y]=null;done[x+','+(y+1)]=1;done[pr.x+','+(y+1)]=1;moved=true}}
    else if(pr.y===y-1){} /* partner above handled when we reach it? bottom piece moves, pull partner */
    else if(pr.y===y+1){}
  }
  /* vertical pairs: process bottom piece (partner above) */
  for(var y2=ROWS-2;y2>=1;y2--)for(var x2=0;x2<COLS;x2++){var c2=CP.g[x2][y2];if(!c2||c2.v||!c2.pid||done[x2+','+y2])continue;var pa=CP.g[x2][y2-1];if(pa&&pa.pid===c2.pid&&!pa.v&&!CP.g[x2][y2+1]){CP.g[x2][y2+1]=c2;CP.g[x2][y2]=pa;CP.g[x2][y2-1]=null;done[x2+','+(y2+1)]=1;done[x2+','+y2]=1;moved=true}}
  return moved}
function partner(x,y){var c=CP.g[x][y],d=[[1,0],[-1,0],[0,1],[0,-1]];for(var i=0;i<4;i++){var xx=x+d[i][0],yy=y+d[i][1];if(xx<0||yy<0||xx>=COLS||yy>=ROWS)continue;var q=CP.g[xx][yy];if(q&&q.pid===c.pid&&!q.v&&q!==c)return {x:xx,y:yy}}return null}
function findClears(){var mark={},n=0;
  for(var y=0;y<ROWS;y++){var x=0;while(x<COLS){var c=CP.g[x][y];if(!c){x++;continue}var e=x;while(e+1<COLS&&CP.g[e+1][y]&&CP.g[e+1][y].c===c.c)e++;if(e-x>=3){for(var i=x;i<=e;i++)mark[i+','+y]=1}x=e+1}}
  for(var x2=0;x2<COLS;x2++){var y2=0;while(y2<ROWS){var c2=CP.g[x2][y2];if(!c2){y2++;continue}var e2=y2;while(e2+1<ROWS&&CP.g[x2][e2+1]&&CP.g[x2][e2+1].c===c2.c)e2++;if(e2-y2>=3){for(var j=y2;j<=e2;j++)mark[x2+','+j]=1}y2=e2+1}}
  return Object.keys(mark)}
function doClear(keys){var vir=0;keys.forEach(function(k){var s=k.split(','),x=+s[0],y=+s[1],c=CP.g[x][y];if(!c)return;if(c.v){vir++;CP.left--}A.burst(BX+x*CS+CS/2,BY+y*CS+CS/2,PAL[c.c],c.v?10:6,c.v?90:60);
    CP.g[x][y]=null});
  /* detach orphan halves */
  for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){var q=CP.g[x][y];if(q&&q.pid&&!partner(x,y))q.pid=0}
  CP.combo++;var pts=keys.length*10*CP.combo+vir*100*CP.combo;A.score+=pts;
  A.sfx(vir?'boom':'clear');if(CP.left>0&&CP.left<=3)cheer('Only '+CP.left+' left... I can almost smell the cure!');else cheer(CP.combo>=2?'Combo x'+CP.combo+'! Chain reaction!':CHEERS[Math.floor(Math.random()*CHEERS.length)]);if(vir)A.shake(3);A.float(BX+COLS*CS/2,BY+ROWS*CS/3,(CP.combo>1?'x'+CP.combo+' ':'')+'+'+pts,'#fff');
  if(CP.combo>=3&&!CP.big){A.banner('COMBO x'+CP.combo+'!',1)}}
function cheer(t){CP.say=t;CP.sayT=3;CP.jt=0}
function say(){CP.joke=(CP.joke+1+Math.floor(Math.random()*7))%JOKES.length;CP.jt=0}
function wrap(c,t,w){var ws=t.split(' '),l='',o=[];ws.forEach(function(x){var tt=l?l+' '+x:x;if(c.measureText(tt).width>w&&l){o.push(l);l=x}else l=tt});if(l)o.push(l);return o}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r[0],y);c.lineTo(x+w-r[1],y);c.quadraticCurveTo(x+w,y,x+w,y+r[1]);c.lineTo(x+w,y+h-r[2]);c.quadraticCurveTo(x+w,y+h,x+w-r[2],y+h);c.lineTo(x+r[3],y+h);c.quadraticCurveTo(x,y+h,x,y+h-r[3]);c.lineTo(x,y+r[0]);c.quadraticCurveTo(x,y,x+r[0],y);c.closePath()}
function drawHalf(c,px,py,col,side){var R=9,z=0.3;var r=[R,R,R,R];if(side==='l'){r=[R,z,z,R]}else if(side==='r'){r=[z,R,R,z]}else if(side==='u'){r=[R,R,z,z]}else if(side==='d'){r=[z,z,R,R]}
  rr(c,px+1,py+1,CS-2,CS-2,r);c.fillStyle=PAL[col];c.fill();c.strokeStyle=DK[col];c.lineWidth=1.5;c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(px+5,py+4,5,3)}
function drawVirus(c,px,py,col,t){c.fillStyle=PAL[col];c.beginPath();c.arc(px+CS/2,py+CS/2+1,CS/2-2,0,7);c.fill();c.strokeStyle=DK[col];c.lineWidth=1.5;c.stroke();
  c.fillStyle=PAL[col];for(var i=0;i<6;i++){var a=i/6*6.28+t*.6;c.beginPath();c.arc(px+CS/2+Math.cos(a)*(CS/2-1),py+CS/2+1+Math.sin(a)*(CS/2-1),2,0,7);c.fill()}
  c.fillStyle='#fff';c.fillRect(px+6,py+8,4,5);c.fillRect(px+12,py+8,4,5);c.fillStyle='#111';c.fillRect(px+8,py+10,2,3);c.fillRect(px+13,py+10,2,3)}
function sideOf(x,y){var c=CP.g[x][y];if(!c||!c.pid)return 'n';var pr=partner(x,y);if(!pr)return 'n';return pr.x>x?'l':pr.x<x?'r':pr.y>y?'u':'d'}
gen(1);
var GAME={name:'Capsule Drop',emoji:'💊',tag:'Drop two-ended pills onto viruses. More viruses = harder. Pick any of 50 levels and 5 tunes.',W:W0,H:H0,swipeMin:18,swipeRepeat:true,unlockAll:true,
 ctl:[['l','','◀'],['r','','▶'],['d','Soft','▼'],['a','Turn','⟳'],['b','Drop','⏬']],
 how:'<p><b>Goal:</b> wipe out every virus in the bottle. Each pill has two ends and each end can be any colour.</p><p><b>Clear:</b> line up <b>4 or more</b> of the same colour (pill ends or viruses) across or down. Half-pills left behind fall and can chain into combos.</p><p><b>Level</b> = number of viruses (4 at level 1, up to 66 at level 50). Choose any level. Pick the pill speed and one of 5 tunes in this menu.</p><p><b>Controls:</b> ◀ ▶ move, ⟳ or tap to turn, ▼ soft drop, ⏬ or swipe up to drop.</p>',
 lvInfo:function(n){return lvp(n).v+' viruses'},lvName:function(n){return lvp(n).v+' viruses'},
 opts:function(){return seg('cspd','Pill speed','How fast pills fall',[[1.25,'Low'],[1,'Med'],[.7,'Hi']])+seg('tune','Tune','5 catchy tunes (tap one to preview)',TUNES.map(function(t,i){return [i,t.n]}))+seg('cb','Colour symbols','Dot, square, triangle marks for colour-blind play',[[false,'Off'],[true,'On']])},
 onOpt:function(k){if(k==='tune'){A.musicOn(TUNES[(ST.tune|0)%5].s)}},
 get song(){return TUNES[(ST.tune|0)%5].s},
 start:function(n){if(ST.cspd===undefined)ST.cspd=1;if(ST.tune===undefined)ST.tune=0;gen(n);CP.next=null;CP.combo=0;CP.joke=Math.floor(Math.random()*JOKES.length);CP.jt=0;spawn()},
 hud:function(){return [['Virus',CP.left]]},
 update:function(dt){CP.jt+=dt;if(CP.sayT>0){CP.sayT-=dt;if(CP.sayT<=0)CP.say=null}if(CP.jt>9&&!CP.say)say();var tp=ROWS;for(var yy=0;yy<ROWS&&tp===ROWS;yy++)for(var xx=0;xx<COLS;xx++)if(CP.g[xx][yy]){tp=yy;break}CP.top=tp;if(tp<=3){CP.dg+=dt;if(CP.dg>1.3){CP.dg=0;A.sfx('hit');if(!CP.say)cheer('Careful! The bottle is almost full!')}}else CP.dg=0;CP.t+=dt;
  if(CP.mode==='play'&&CP.cur){var p=CP.cur,base=(.75-Math.min(.45,A.level*.006))*(+ST.cspd||1);var gi=A.inp.d?.05:base;p.t+=dt;if(p.t>=gi){p.t=0;if(!step1()){lock();return}if(A.inp.d)A.score+=1}}
  else if(CP.mode==='fall'){if(CP.t>.09){CP.t=0;if(!fallStep()){var k=findClears();if(k.length){CP.mode='clear';CP.flash=k;CP.clearT=.3}else{CP.combo=0;if(CP.left<=0){A.score+=500+A.level*20;A.win();return}spawn()}}}}
  else if(CP.mode==='clear'){CP.clearT-=dt;if(CP.clearT<=0){doClear(CP.flash);CP.flash=[];CP.mode='fall';CP.t=0;if(CP.left<=0){A.score+=500+A.level*20;A.win()}}}},
 press:function(k){if(k==='a')rot();else if(k==='l')move(-1);else if(k==='r')move(1);else if(k==='b')hard()},release:function(){},
 swipe:function(d){if(d==='l')move(-1);else if(d==='r')move(1);else if(d==='u')hard()},
 tap:function(x,y){rot()},
 draw:function(c){c.fillStyle='#0d1624';c.fillRect(0,0,W0,H0);
  /* bottle */
  c.fillStyle='#16233a';c.fillRect(BX-3,BY-3,COLS*CS+6,ROWS*CS+6);c.fillStyle='#0a1220';c.fillRect(BX,BY,COLS*CS,ROWS*CS);c.strokeStyle='rgba(255,255,255,.05)';for(var i=1;i<COLS;i++){c.beginPath();c.moveTo(BX+i*CS,BY);c.lineTo(BX+i*CS,BY+ROWS*CS);c.stroke()}
  var fl={};CP.flash.forEach(function(k){fl[k]=1});
  for(var x=0;x<COLS;x++)for(var y=0;y<ROWS;y++){var q=CP.g[x][y];if(!q)continue;var px=BX+x*CS,py=BY+y*CS;if(fl[x+','+y]&&Math.floor(A.t*20)%2){continue}
    if(q.v)drawVirus(c,px,py,q.c,A.t+x);else drawHalf(c,px,py,q.c,sideOf(x,y))}
  if(CP.cur){var p=CP.cur,cs=cellsP(p);cs.forEach(function(cc,i){if(cc[1]<0)return;var side=(p.o===0)?(i?'r':'l'):(p.o===2)?(i?'l':'r'):(p.o===1)?(i?'d':'u'):(i?'u':'d');drawHalf(c,BX+cc[0]*CS,BY+cc[1]*CS,i?p.b:p.a,side)})
    /* ghost */var g={x:p.x,y:p.y,o:p.o,a:p.a,b:p.b};while(true){var q2={x:g.x,y:g.y+1,o:g.o};if(fits(q2))g.y++;else break}if(g.y>p.y){c.globalAlpha=.18;cellsP(g).forEach(function(cc,i){c.fillStyle=PAL[i?p.b:p.a];c.fillRect(BX+cc[0]*CS+3,BY+cc[1]*CS+3,CS-6,CS-6)});c.globalAlpha=1}}
  /* side panel: doctor */
  var DX=BX+COLS*CS+14;c.fillStyle='#e8f1ff';rr(c,DX+36,8,62,68,[10,10,10,10]);c.fill();c.strokeStyle='#8aa7d6';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffd9b3';c.beginPath();c.arc(DX+67,40,17,0,7);c.fill();c.fillStyle='#4b3621';c.beginPath();c.arc(DX+67,34,17,Math.PI,0);c.fill();
  c.fillStyle='#d9e6f2';c.beginPath();c.arc(DX+67,22,9,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(DX+67,19,4,0,7);c.fill();c.strokeStyle='#8aa7d6';c.lineWidth=1;c.stroke();
  var bl=(A.t%3.2)<.12;c.fillStyle='#111';if(!bl){c.fillRect(DX+60,39,3,4);c.fillRect(DX+71,39,3,4)}else{c.fillRect(DX+60,41,4,1);c.fillRect(DX+70,41,4,1)}
  c.strokeStyle='#c0392b';c.lineWidth=1.5;c.beginPath();c.arc(DX+67,46,5,.2,Math.PI-.2);c.stroke();
  c.strokeStyle='#2e86de';c.lineWidth=2;c.beginPath();c.arc(DX+67,62,11,0,Math.PI);c.stroke();c.fillStyle='#fff';c.fillRect(DX+46,60,42,14);c.fillStyle='#2e86de';c.fillRect(DX+64,58,6,6);
  c.fillStyle='#e63946';c.fillRect(DX+75,64,8,2);c.fillRect(DX+78,61,2,8);
  c.fillStyle='#9fb6d8';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('DR. ACE',DX+67,87);
  /* speech bubble */
  c.font='10px Rokkitt,Georgia,serif';var lines=wrap(c,CP.say||JOKES[CP.joke],104),bh=lines.length*12+10,by=96;c.fillStyle='#fff';rr(c,DX,by,106,bh,[8,8,8,8]);c.fill();c.beginPath();c.moveTo(DX+50,by);c.lineTo(DX+62,by-8);c.lineTo(DX+70,by);c.fill();
  c.fillStyle='#14171c';c.textAlign='left';lines.forEach(function(l,i){c.fillText(l,DX+5,by+14+i*12)});
  /* next pill */
  var ny=by+bh+12;c.fillStyle='#9fb6d8';c.font='bold 10px Rokkitt,Georgia,serif';c.fillText('NEXT',DX,ny);if(CP.next){drawHalf(c,DX+34,ny-12,CP.next.a,'l');drawHalf(c,DX+34+CS,ny-12,CP.next.b,'r')}
  c.fillStyle='#9fb6d8';c.fillText('Level '+A.level,DX,ny+22);c.fillText(lvp(A.level).v+' viruses',DX,ny+36);c.fillText('Tune: '+TUNES[(ST.tune|0)%5].n,DX,ny+50);
  if(ST.cb){var sym=function(px,py,col){c.fillStyle='#fff';c.globalAlpha=.9;if(col===0){c.beginPath();c.arc(px+CS/2,py+CS/2,3,0,7);c.fill()}else if(col===1){c.fillRect(px+CS/2-3,py+CS/2-3,6,6)}else{c.beginPath();c.moveTo(px+CS/2,py+CS/2-4);c.lineTo(px+CS/2+4,py+CS/2+3);c.lineTo(px+CS/2-4,py+CS/2+3);c.fill()}c.globalAlpha=1};
    for(var x2=0;x2<COLS;x2++)for(var y2=0;y2<ROWS;y2++){var q3=CP.g[x2][y2];if(q3)sym(BX+x2*CS,BY+y2*CS,q3.c)}if(CP.cur){var pc=cellsP(CP.cur);pc.forEach(function(cc,i){if(cc[1]>=0)sym(BX+cc[0]*CS,BY+cc[1]*CS,i?CP.cur.b:CP.cur.a)})}}
  if(CP.top<=3){c.strokeStyle='rgba(255,60,60,'+(.35+.35*Math.sin(A.t*10))+')';c.lineWidth=3;c.strokeRect(BX-1,BY-1,COLS*CS+2,ROWS*CS+2);c.lineWidth=1}}};

A.init(GAME);
