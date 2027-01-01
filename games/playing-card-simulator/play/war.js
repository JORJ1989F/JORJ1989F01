var SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function $(i){return document.getElementById(i)}
function shuf(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function mkDeck(){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s,id:'c'+s+'_'+r});return d}
function cardEl(c,down){var e=document.createElement('div');e.className='card'+(down?' down':'');e.innerHTML='<div class="face s'+c.s+'"><b>'+RK[c.r]+'</b><u>'+SU[c.s]+'</u><i>'+SU[c.s]+'</i></div><div class="back"></div>';e.dataset.id=c.id;return e}
function mv(e,x,y,z){e.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';if(z!=null)e.style.zIndex=z}
function tdim(){var t=$('table');return {W:t.clientWidth,H:t.clientHeight}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1700)}
function modal(title,sub,btns){if(window.__ADV&&window.__advWin&&/^You win/.test(String(title)))setTimeout(window.__advWin,300);var m=$('modal');m.innerHTML='<div class="mb"><h2>'+title+'</h2><p>'+sub+'</p><div class="bt"></div></div>';var bt=m.querySelector('.bt');
  btns.forEach(function(b){var x=document.createElement('button');x.textContent=b.l;if(b.p)x.className='pri';x.onclick=function(){closeModal();b.f&&b.f()};bt.appendChild(x)});m.classList.add('on');modalOpen=true}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
var modalOpen=false,menuOpen=true,ST={},GKEY='x';
function loadST(def){ST=Object.assign({},def);try{var a=JSON.parse(localStorage.getItem(GKEY+'.st')||'null');if(a)for(var k in a)if(k in ST)ST[k]=a[k]}catch(e){}if(window.__ADV&&window.__ADV.g===GKEY){var o=window.__ADV.st;for(var k2 in o)if(k2 in ST)ST[k2]=o[k2]}}
function saveST(){if(window.__ADV&&window.__ADV.g===GKEY)return;try{localStorage.setItem(GKEY+'.st',JSON.stringify(ST))}catch(e){}}
function seg(k,label,hint,opts){return '<div class="row"><div class="lab2">'+label+'</div><small>'+hint+'</small><div class="seg" data-k="'+k+'">'+opts.map(function(o){return '<button data-v="'+o[0]+'"'+(String(ST[k])===String(o[0])?' class="sel"':'')+'>'+o[1]+'</button>'}).join('')+'</div></div>'}
function handPos(n,W,H,cw){var ch=cw*1.4,per=Math.max(1,Math.floor((W-8)/(cw*.9))),rows=Math.max(1,Math.ceil(n/per)),ys=ch*.6,out=[];
  if(rows>1)per=Math.ceil(n/rows);
  for(var i=0;i<n;i++){var r=Math.floor(i/per),inRow=Math.min(per,n-r*per),k=i-r*per,step=inRow>1?Math.min(cw*1.04,(W-cw-8)/(inRow-1)):0,x0=(W-(cw+step*(inRow-1)))/2;out.push({x:x0+k*step,y:H-ch-12-(rows-1-r)*ys})}return out}
function fitRow(n,W,cw,maxStep){if(n<=1)return 0;return Math.min(maxStep,(W-cw-6)/(n-1))}
function modeList(L){return '<h2>Game mode</h2>'+L.map(function(m){return '<button class="opt'+(String(ST.mode)===m[0]?' sel':'')+'" data-mode="'+m[0]+'"><b>'+m[1]+'</b><small>'+m[2]+'</small></button>'}).join('')}
/* two-device play over the live room (needs the page shared with the other player) */
var NET={on:false,side:0,g:null,id:Math.random().toString(36).slice(2),ok:false,cb:null};
async function netJoin(code,side,cb){
  NET.cb=cb;NET.side=side;
  try{
    if(!window.claude||!window.claude.use)throw 0;
    var r=await window.claude.use('room');if(!r)throw 0;
    var g=r.join?await Promise.resolve(r.join('cgm-'+GKEY+'-'+code)):r;if(!g||!g.emit)g=r;
    NET.g=g;g.on('move',function(m){var d=m&&m.data!=null?m.data:m;if(!d||d.id===NET.id)return;NET.cb&&NET.cb(d.mv)});
    g.on('hello',function(m){var d=m&&m.data!=null?m.data:m;if(d&&d.id!==NET.id){NET.peer=true;NET.cb&&NET.cb(null,'peer');if(side===0)g.emit('hello',{id:NET.id})}});
    g.emit('hello',{id:NET.id});NET.on=true;return true;
  }catch(e){NET.on=false;return false}
}
function netSend(mv){try{NET.g&&NET.g.emit('move',{id:NET.id,mv:mv})}catch(e){}}
function menuBind(){
  $('menu').addEventListener('click',function(e){
    var t=e.target.closest('button');if(!t)return;
    if(t.id==='mStart'){startGame();return}
    if(t.dataset.mode!=null){ST.mode=t.dataset.mode;saveST();[].forEach.call($('menu').querySelectorAll('[data-mode]'),function(b){b.classList.toggle('sel',b===t)});return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));saveST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
  });
  $('bMenu').onclick=function(){openMenu()};
}

GKEY='war';
var G=null,cw=60,busy=false,auto=false,autoT=0,pileEls={};
loadST({speed:'normal'});
function layout(){var d=tdim();cw=Math.floor(Math.min(Math.max(70,(d.H-76)/2.9),d.W/4.9));$('table').style.setProperty('--cw',cw+'px')}
function cnt(){return {p:G.P.length,c:G.C.length}}
function hud(){$('hud').innerHTML='<div class="cell"><small>You</small><b>'+G.P.length+'</b></div><div class="cell"><small>Robo</small><b>'+G.C.length+'</b></div><div class="cell"><small>Flips</small><b>'+G.flips+'</b></div><div class="cell"><small>Wars</small><b>'+G.wars+'</b></div>'}
function pileX(){var d=tdim();return Math.max(6,Math.round(d.W/2-cw*(d.W>d.H?2.5:2.05)))}
function pileY(me){var d=tdim();return Math.round(d.H/2+(me?4:-cw*1.4-4))}
function drawPiles(){
  var t=$('table');t.querySelectorAll('.card.pl,.lab').forEach(function(e){e.remove()});pileEls={};
  var d=tdim(),ch=cw*1.4;
  [['C',pileY(0)],['P',pileY(1)]].forEach(function(q){
    var n=G[q[0]].length;if(n){var e=cardEl({r:1,s:0,id:'pile'+q[0]},true);e.classList.add('pl');e.dataset.n=n;t.appendChild(e);mv(e,pileX(),q[1],1);pileEls[q[0]]=e}
    var l=document.createElement('div');l.className='lab';l.style.left=pileX()+'px';l.style.width=cw+'px';l.style.top=(q[0]==='C'?q[1]-27:q[1]+ch+7)+'px';l.innerHTML=(q[0]==='P'?'You':'Robo')+' <b>'+n+'</b>';t.appendChild(l)});
}
function newGame(){
  clearInterval(autoT);auto=false;busy=false;modalOpen=false;
  var d=shuf(mkDeck());G={P:d.slice(0,26),C:d.slice(26),flips:0,wars:0,over:false};
  layout();drawPiles();hud();if(window.__warInit)window.__warInit();$('msg').textContent='Tap Flip to play a card!';$('msg').style.top='45%';$('bAuto').classList.remove('pri');
}
function val(c){return c.r===1?14:c.r}
function put(c,x,y,down,z){var e=cardEl(c,down);$('table').appendChild(e);e.style.transition='none';mv(e,pileX(),y<tdim().H/2-4?pileY(0):pileY(1),z);void e.offsetWidth;e.style.transition='';mv(e,x,y,z);return e}
async function flip(){
  if(busy||G.over||menuOpen||modalOpen)return;busy=true;
  var d=tdim(),ch=cw*1.4,cx=d.W/2,fast=ST.speed==='fast',w1=fast?120:650,w2=fast?60:350;
  var shown=[],pot=[];
  var a=G.P.pop(),b=G.C.pop();G.flips++;pot.push(a,b);
  var ay=d.H/2+4,by=d.H/2-ch-4,ox=0,winner=0;
  shown.push(put(b,cx-cw/2,by,false,5),put(a,cx-cw/2,ay,false,5));$('msg').textContent='';
  [['Computer',by],['You',ay]].forEach(function(q){var l=document.createElement('div');l.className='vs';l.textContent=q[0];l.style.left=Math.max(2,cx-cw/2-62)+'px';l.style.top=(q[1]+ch/2-9)+'px';$('table').appendChild(l);shown.push(l)});
  if(window.__sfx&&window.__sfx.flick)window.__sfx.flick();
  drawPilesCount();hud();
  await sleep(w1);
  while(val(a)===val(b)){
    G.wars++;toast('⚔️ WAR!');$('msg').textContent='WAR!';
    if(G.P.length===0||G.C.length===0){break}
    var n=Math.min(3,G.P.length-1,G.C.length-1);
    ox+=cw*.45;
    for(var i=0;i<n;i++){var pa=G.P.pop(),pb=G.C.pop();pot.push(pa,pb);shown.push(put(pb,cx-cw/2-ox+(i+1)*cw*.12,by,true,2+i),put(pa,cx-cw/2-ox+(i+1)*cw*.12,ay,true,2+i))}
    a=G.P.pop();b=G.C.pop();pot.push(a,b);
    shown.push(put(b,cx-cw/2+ox,by,false,8),put(a,cx-cw/2+ox,ay,false,8));
    drawPilesCount();hud();await sleep(w1+200);
  }
  var res=val(a)-val(b);
  if(G.P.length===0&&res===0){winner=-1}else if(G.C.length===0&&res===0){winner=1}else winner=res>0?1:-1;
  $('msg').textContent=winner>0?'You take the cards!':'Robo takes the cards';
  if(window.__warFire)await window.__warFire(winner,cx,ay,by,ch,fast);
  await sleep(w2);
  var ty=pileY(winner>0);shown.forEach(function(e){mv(e,pileX(),ty,1);e.style.opacity='.0'});
  await sleep(w2);shown.forEach(function(e){e.remove()});
  shuf(pot);var tgt=winner>0?G.P:G.C;Array.prototype.unshift.apply(tgt,pot);
  drawPiles();hud();$('msg').textContent='';busy=false;
  if(G.P.length===0||G.C.length===0||G.flips>=500){endGame();return}
  if(auto)autoT=setTimeout(flip,fast?60:250);
}
function drawPilesCount(){drawPiles()}
function endGame(){
  G.over=true;auto=false;clearTimeout(autoT);var win=G.P.length>G.C.length;
  var _m=function(){modal(win?'You win! 🎉':'You lose','After '+G.flips+' flips and '+G.wars+' wars, '+(G.P.length===0||G.C.length===0?(win?'you collected every card.':'Robo collected every card.'):'the card count decided it ('+G.P.length+' to '+G.C.length+').'),[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])};
  (window.__warBoom?window.__warBoom(win):Promise.resolve()).then(_m);
}
function buildOpts(){$('opts').innerHTML='<h2>Options</h2>'+seg('speed','Speed','Pace of flips',[['normal','Normal'],['fast','Fast']])}
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!G.over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!G.over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
$('bFlip').onclick=function(){flip()};
$('bAuto').onclick=function(){auto=!auto;this.classList.toggle('pri',auto);if(auto&&!busy)flip();else if(!auto)clearTimeout(autoT)};
menuBind();new ResizeObserver(function(){if(G&&!busy){layout();drawPiles()}}).observe($('table'));
buildOpts();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
if(location.hash==='#test')window.__T={get G(){return G},flip:flip,newGame:newGame,setFast:function(){ST.speed='fast'}};


(function(){
var cvs=null,cx=null,W=0,H=0,P=[],S=[],SM=[],shake=0,tank=[{r:0,rec:0,fl:0},{r:0,rec:0,fl:0}],boomCard=null,running=false;
function init(){var t=document.getElementById('table');if(!t||cvs)return;if(getComputedStyle(t).position==='static')t.style.position='relative';cvs=document.createElement('canvas');cvs.id='warfx';cvs.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40';t.appendChild(cvs);size();window.addEventListener('resize',size);loop()}
function size(){var t=document.getElementById('table'),d=window.devicePixelRatio||1;W=t.clientWidth;H=t.clientHeight;cvs.width=W*d;cvs.height=H*d;cx=cvs.getContext('2d');cx.setTransform(d,0,0,d,0,0)}
function pos(side){return side===1?{x:W-44,y:H-36,dir:-1}:{x:W-44,y:36,dir:1}}
function drawTank(side){var p=pos(side),k=tank[side===1?1:0];var ex=p.x,ey=p.y+k.rec*p.dir*-1;cx.save();cx.translate(ex,ey);if(p.dir>0)cx.rotate(Math.PI);
 /* tracks + hull (drawn facing up; flipped for the computer) */
 var body=side===1?'#4f8f3a':'#a63a3a',dark=side===1?'#2e5a21':'#6b1f1f',lt=side===1?'#7cc45e':'#e06666';
 cx.fillStyle='#1b1b1b';U(-34,-10,10,38,4);U(24,-10,10,38,4);cx.fillStyle='#3a3a3a';for(var i=0;i<5;i++){cx.fillRect(-33,-6+i*7,8,3);cx.fillRect(25,-6+i*7,8,3)}
 cx.fillStyle=body;U(-26,-8,52,34,7);cx.fillStyle=dark;cx.fillRect(-26,16,52,5);cx.fillStyle=lt;U(-22,-4,44,6,3);
 /* turret rotates toward aim */
 cx.save();cx.translate(0,6);cx.rotate(k.r);cx.fillStyle='#2a2a2a';cx.fillRect(-4,-44+(k.rec?6:0),8,38);cx.fillStyle='#444';cx.fillRect(-6,-46+(k.rec?6:0),12,7);cx.fillStyle=body;cx.beginPath();cx.arc(0,0,15,0,7);cx.fill();cx.strokeStyle=dark;cx.lineWidth=3;cx.stroke();cx.fillStyle=lt;cx.beginPath();cx.arc(-4,-4,5,0,7);cx.fill();
 if(k.fl>0){cx.fillStyle='rgba(255,230,120,'+Math.min(1,k.fl*2)+')';cx.beginPath();cx.moveTo(0,-72);cx.lineTo(-13,-46);cx.lineTo(13,-46);cx.fill();cx.fillStyle='rgba(255,140,40,'+Math.min(1,k.fl*2)+')';cx.beginPath();cx.moveTo(0,-62);cx.lineTo(-7,-46);cx.lineTo(7,-46);cx.fill()}
 cx.restore();cx.restore()}
function U(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else cx.rect(x,y,w,h);cx.fill()}
function barrelTip(side){var p=pos(side),k=tank[side===1?1:0],a=k.r,len=62,lx=Math.sin(a)*len,ly=-Math.cos(a)*len;if(p.dir>0){lx=-lx;ly=-ly}return {x:p.x+(p.dir>0?-6*Math.cos(a)*0:0)+lx,y:p.y+(p.dir>0?-6:6)+ly}}
function burst(x,y,big,cols){var n=big?60:22;for(var i=0;i<n;i++){var a=Math.random()*6.28,s=(big?7:4)*Math.random()+1;P.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,l:.7+Math.random()*.8,m:.7+Math.random()*.8,c:cols?cols[i%cols.length]:['#ffd166','#ff7a3d','#ff4d2e','#fff3b0'][i%4],s:2+Math.random()*(big?5:3)})}
 for(var j=0;j<(big?14:5);j++)SM.push({x:x+(Math.random()-.5)*20,y:y+(Math.random()-.5)*20,r:6+Math.random()*10,l:1+Math.random(),vy:-.4-Math.random()*.6});shake=Math.max(shake,big?16:7)}
function loop(){requestAnimationFrame(loop);if(!cx)return;var dt=1/60;cx.clearRect(0,0,W,H);cx.save();if(shake>0){cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.88;if(shake<.4)shake=0}
 tank.forEach(function(k){if(k.rec>0)k.rec=Math.max(0,k.rec-.8);if(k.fl>0)k.fl-=dt});drawTank(0);drawTank(1);
 if(boomCard)drawBoomCard();
 SM=SM.filter(function(s){s.l-=dt;s.y+=s.vy;s.r+=.25;if(s.l<=0)return false;cx.fillStyle='rgba(90,90,90,'+Math.min(.5,s.l*.4)+')';cx.beginPath();cx.arc(s.x,s.y,s.r,0,7);cx.fill();return true});
 S=S.filter(function(s){s.t+=dt;var u=Math.min(1,s.t/s.d);s.x=s.x0+(s.x1-s.x0)*u;s.y=s.y0+(s.y1-s.y0)*u-Math.sin(u*Math.PI)*s.arc;if(Math.random()<.6)SM.push({x:s.x,y:s.y,r:3,l:.5,vy:0});cx.save();cx.translate(s.x,s.y);cx.rotate(Math.atan2(s.y1-s.y0,s.x1-s.x0)+Math.PI/2);cx.fillStyle='#ffcf5a';cx.beginPath();cx.ellipse(0,0,4,8,0,0,7);cx.fill();cx.fillStyle='#fff';cx.fillRect(-1,-6,2,5);cx.restore();if(u>=1){burst(s.x1,s.y1,s.big,s.cols);s.cb&&s.cb();return false}return true});
 P=P.filter(function(p){p.l-=dt;if(p.l<=0)return false;p.x+=p.vx;p.y+=p.vy;p.vy+=.12;cx.globalAlpha=Math.min(1,p.l/p.m*1.4);cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s);cx.globalAlpha=1;return true});
 cx.restore()}
function drawBoomCard(){var c=boomCard;cx.save();cx.translate(c.x,c.y);cx.rotate(c.rot);cx.scale(c.sc,c.sc);cx.globalAlpha=c.al;cx.fillStyle='#fff';cx.beginPath();cx.roundRect?cx.roundRect(-c.w/2,-c.h/2,c.w,c.h,8):cx.rect(-c.w/2,-c.h/2,c.w,c.h);cx.fill();cx.strokeStyle='#333';cx.lineWidth=2;cx.stroke();cx.fillStyle=c.col;cx.font='bold '+Math.round(c.w*.5)+'px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(c.txt,0,-4);
 for(var i=0;i<c.dmg;i++){cx.strokeStyle='#222';cx.lineWidth=2;cx.beginPath();cx.moveTo(-c.w/2+i*10,-c.h/2+i*18);cx.lineTo(0,i*6);cx.lineTo(c.w/2-i*8,c.h/2-i*14);cx.stroke()}cx.restore()}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* shoot from side(1=player,-1=computer) to x,y */
function fire(side,tx,ty,big,cols){init();var k=tank[side===1?1:0],p=pos(side);var dx=tx-p.x,dy=ty-p.y;var ang=Math.atan2(dx,-dy*(p.dir>0?-1:1)*(p.dir>0?1:1));k.r=Math.max(-1.2,Math.min(1.2,Math.atan2(p.dir>0?-dx:dx,Math.abs(dy))));
 return new Promise(function(res){setTimeout(function(){k.rec=8;k.fl=.18;var tip=barrelTip(side);burst(tip.x,tip.y,false,['#ffe08a','#fff']);shake=Math.max(shake,3);S.push({x0:tip.x,y0:tip.y,x1:tx,y1:ty,t:0,d:big?.5:.38,arc:30,big:big,cols:cols,cb:res})},180)})}
window.__warFire=function(winner,cxm,ay,by,ch,fast){init();var side=winner>0?1:-1,ty=(winner>0?by:ay)+ch/2;return fire(side,cxm,ty,false).then(function(){return sleep(fast?60:260)})};
window.__warBoom=function(win){init();var side=win?1:-1,col=win?'#c0392b':'#1c4fa8';return new Promise(function(done){
  boomCard={x:W/2-30,y:H/2,w:96,h:134,rot:0,sc:0.1,al:1,dmg:0,col:win?'#1c4fa8':'#c0392b',txt:win?'🂠':'🂠'};
  var t0=performance.now();(function grow(){var u=Math.min(1,(performance.now()-t0)/350);boomCard.sc=u;if(u<1)requestAnimationFrame(grow);else go()})();
  async function go(){await sleep(250);for(var i=0;i<2;i++){await fire(side,boomCard.x,boomCard.y,false);boomCard.dmg++;boomCard.rot=(i?-1:1)*.06;await sleep(300)}
   await fire(side,boomCard.x,boomCard.y,true,['#ffffff','#e8e8e8','#c0392b','#1c4fa8','#ffd166','#ff7a3d']);boomCard=null;for(var k=0;k<4;k++){burst(W/2-30+(Math.random()-.5)*60,H/2+(Math.random()-.5)*90,true)}await sleep(1100);done()}})};
window.__warInit=init;
})();
