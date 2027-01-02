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

/* ---------- arcade framework ---------- */
var A=(function(){
var A={level:1,score:0,lives:3,state:'menu',inp:{l:0,r:0,u:0,d:0,a:0,b:0},g:null,P:null,cv:null,ctx:null,scale:1,t:0};
var lastHud='',raf=0,last=0,swiped=false,down=null;

/* ---- audio ---- */
var AU={ctx:null,master:null,mus:null,muted:false};
function ac(){if(!AU.ctx){try{var C=window.AudioContext||window.webkitAudioContext;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=+ST.vol||.5;AU.master.connect(AU.ctx.destination)}catch(e){return null}}
  if(AU.ctx.state==='suspended')try{AU.ctx.resume()}catch(e){}return AU.ctx}
function hz(m){return 440*Math.pow(2,(m-69)/12)}
function tone(f,t0,dur,type,vol,slide,dest){var c=AU.ctx;if(!c)return;var o=c.createOscillator(),g=c.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||.15,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(dest||AU.master);o.start(t0);o.stop(t0+dur+.02)}
function noise(t0,dur,vol,hp){var c=AU.ctx;if(!c)return;var n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp||400;s.buffer=b;g.gain.value=vol||.2;s.connect(f);f.connect(g);g.connect(AU.master);s.start(t0)}
var SFX={hop:[[600,.06,'square',.12,1.6]],coin:[[988,.07,'square',.12],[1319,.12,'square',.12]],hit:[[200,.2,'sawtooth',.18,.4]],die:[[440,.5,'sawtooth',.18,.15]],shoot:[[880,.1,'square',.1,.3]],boom:['n',.3],win:[[523,.12],[659,.12],[784,.12],[1047,.3]],lose:[[392,.25],[330,.25],[262,.5]],pill:[[300,.05,'triangle',.18,1.3]],rot:[[500,.04,'triangle',.12]],drop:[[150,.08,'sine',.25,.5]],clear:[[523,.08],[659,.08],[784,.08],[1047,.16]],power:[[400,.08],[600,.08],[900,.14]],bump:[[180,.08,'square',.15,.5]],stomp:[[300,.1,'square',.15,2]],blip:[[700,.04,'square',.1]],eat:[[320,.04,'triangle',.12,1.4]],fright:[[260,.3,'sawtooth',.12,1.8]],laser:[[1200,.08,'sawtooth',.08,.4]],splash:['n',.2],ping:[[900,.05,'sine',.2]],pong:[[330,.05,'square',.14]],laugh:[[520,.08,'square',.13,.7],[470,.08,'square',.13,.7],[520,.08,'square',.13,.7],[470,.08,'square',.13,.7],[520,.08,'square',.13,.7],[440,.16,'square',.13,.6]],quack:[[320,.07,'sawtooth',.12,1.5],[270,.1,'sawtooth',.1,.8]],bark:[[220,.06,'square',.2,.5],[190,.1,'square',.18,.5]]};
A.sfx=function(n){if(ST.sfx===false||AU.muted)return;var c=ac();if(!c)return;var d=SFX[n];if(!d)return;var t=c.currentTime;
  if(d[0]==='n'){noise(t,d[1],.25,n==='splash'?800:200);return}
  var tt=t;d.forEach(function(x,i){var dur=x[1];tone(x[0],tt,dur,x[2]||'square',x[3]||.13,x[4]);tt+=(n==='win'||n==='lose'||n==='clear'||n==='coin'||n==='power'||n==='laugh'||n==='quack'||n==='bark')?dur*.9:0})};
A.musicOn=function(song){A.musicOff();if(window.__DECKMUS)return;if(ST.music===false||!song||AU.muted)return;var c=ac();if(!c)return;
  var tempo=song.tempo||140,step=60/tempo/4,len=song.lead.length,i=0,next=c.currentTime+.4,m={on:1};AU.mus=m;
  function sched(){if(!m.on||AU.muted)return;while(next<c.currentTime+.35){var L=song.lead[i%len],B=song.bass?song.bass[i%song.bass.length]:0,D=song.drum?song.drum[i%song.drum.length]:0;
    if(L)tone(hz(L),next,step*1.7,song.wave||'square',.06);if(B&&i%2===0)tone(hz(B),next,step*1.9,'triangle',.11);if(D===1)noise(next,.04,.05,6000);if(D===2)tone(110,next,.1,'sine',.2,.3);next+=step;i++}m.t=setTimeout(sched,100)}
  sched()};
A.musicOff=function(){if(AU.mus){AU.mus.on=0;clearTimeout(AU.mus.t);AU.mus=null}};
A.jingle=function(){if(ST.music===false||AU.muted)return;var c=ac();if(!c)return;var t=c.currentTime+.02;[0,4,7,12,7,12,16].forEach(function(n,i){tone(hz(72+n),t+i*.08,.12,'square',.09)})};
A.mute=function(m){AU.muted=m;if(m){A.musicOff();try{AU.ctx&&AU.ctx.suspend()}catch(e){}}else{try{AU.ctx&&AU.ctx.resume()}catch(e){}if(A.state==='play'&&!menuOpen)A.musicOn(A.g&&A.g.song)}};
/* ---- effects ---- */
A.parts=[];A.floats=[];A.shk=0;A.bn=null;
A.burst=function(x,y,col,n,sp){n=n||10;for(var i=0;i<n;i++){var a=Math.random()*6.28,v=(sp||60)*(.3+Math.random());A.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.55+Math.random()*.5,c:col||'#fff',s:1.6+Math.random()*2.4,g:1})}if(n>=12)A.parts.push({x:x,y:y,vx:0,vy:0,t:.35,c:col||'#fff',s:2,ring:1,r0:4})};
A.float=function(x,y,txt,col){A.floats.push({x:x,y:y,t:.9,s:txt,c:col||'#fff'})};
A.shake=function(m){if(ST.shk===false)return;A.shk=Math.max(A.shk,m||4);if((m||4)>=5)A.freeze=.05;try{navigator.vibrate&&navigator.vibrate(m>6?40:15)}catch(e){}};
A.applyST=function(){if(AU.master)AU.master.gain.value=+ST.vol||.5;var t=$('table');if(t)t.classList.toggle('crt',!!ST.crt);var c=$('ctl');if(c)c.classList.toggle('lefty',!!ST.lefty);var m=$('bMute');if(m)m.firstChild.textContent=ST.music===false?'🔇':'🎵';var mu=document.getElementById('musb');if(mu)mu.innerHTML=ST.music===false?'🔇':'🎵'};
A.banner=function(txt,ms){A.bn={t:(ms||1.6),s:txt}};
function drawFx(c,dt){if(window.__r3d)return;A.parts.forEach(function(p){p.t-=dt;if(p.ring){return}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt});A.parts=A.parts.filter(function(p){return p.t>0});
  var fx=ST.fx!==false;
  A.parts.forEach(function(p){if(p.ring){c.globalAlpha=Math.min(1,p.t*3);c.strokeStyle=p.c;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,Math.max(0,p.r0+(.35-p.t)*130),0,6.283);c.stroke();return}
    c.globalAlpha=Math.min(1,p.t*2);c.fillStyle=p.c;
    if(fx&&p.g){c.strokeStyle=p.c;c.lineWidth=p.s*.8;c.beginPath();c.moveTo(p.x-p.vx*.035,p.y-p.vy*.035);c.lineTo(p.x,p.y);c.stroke();c.globalCompositeOperation='lighter';c.fillRect(p.x-p.s*.8,p.y-p.s*.8,p.s*1.6,p.s*1.6);c.globalCompositeOperation='source-over'}
    else c.fillRect(p.x,p.y,p.s,p.s)});c.globalAlpha=1;
  A.floats.forEach(function(f){f.t-=dt;f.y-=24*dt});A.floats=A.floats.filter(function(f){return f.t>0});
  c.textAlign='center';A.floats.forEach(function(f){var k=1+Math.max(0,f.t-.65)*2.6;c.globalAlpha=Math.min(1,f.t*2);c.font='900 '+Math.round(12*k)+'px Rokkitt,Georgia,serif';c.lineWidth=3;c.strokeStyle='#000';c.lineJoin='round';c.strokeText(f.s,f.x,f.y);c.fillStyle=f.c;c.fillText(f.s,f.x,f.y)});c.globalAlpha=1;
  if(A.bn){A.bn.t-=dt;if(A.bn.t<=0)A.bn=null;else{var g=A.g,a=Math.min(1,A.bn.t*2,(1.6-A.bn.t)*5),by=g.H*.38,gr=c.createLinearGradient(0,0,g.W,0);gr.addColorStop(0,'rgba(10,20,60,0)');gr.addColorStop(.2,'rgba(10,20,60,.85)');gr.addColorStop(.8,'rgba(10,20,60,.85)');gr.addColorStop(1,'rgba(10,20,60,0)');c.globalAlpha=a;c.fillStyle=gr;c.fillRect(0,by,g.W,36);c.fillStyle='rgba(255,215,94,.8)';c.fillRect(g.W*.15,by,g.W*.7,1.5);c.fillRect(g.W*.15,by+34.5,g.W*.7,1.5);c.shadowColor='#ffb000';c.shadowBlur=fx?10:0;c.fillStyle='#ffe08a';c.font='900 17px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(A.bn.s,g.W/2,by+24);c.shadowBlur=0;c.globalAlpha=1}}}
/* ---- visual polish pass (shared by every arcade game) ---- */
var FXC=null,FXS=null,MOTE=null,swT=0;
function postFx(c,dt){if(ST.fx===false||window.__r3d)return;var cv=A.cv,w=cv.width,h=cv.height,g=A.g;if(!w)return;c.setTransform(1,0,0,1,0,0);
  if(!FXC){FXC=document.createElement('canvas');FXS=FXC.getContext('2d')}
  var bw=Math.max(24,Math.round(w/6)),bh=Math.max(24,Math.round(h/6));if(FXC.width!==bw){FXC.width=bw;FXC.height=bh}
  FXS.globalCompositeOperation='copy';FXS.drawImage(cv,0,0,bw,bh);
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.34;c.imageSmoothingEnabled=true;c.drawImage(FXC,0,0,bw,bh,0,0,w,h);c.restore();
  if(A.shk>3||A.flash>.15){var o=Math.max(2,A.shk*.6*A.dpr);c.save();c.globalCompositeOperation='screen';c.globalAlpha=.22;c.drawImage(cv,o,0);c.drawImage(cv,-o,0);c.restore()}
  c.save();var hue=(A.level*37+(GKEY.charCodeAt(0)||0)*11)%360;c.globalCompositeOperation='soft-light';c.fillStyle='hsla('+hue+',80%,55%,.16)';c.fillRect(0,0,w,h);c.restore();
  if(!MOTE){MOTE=[];for(var i=0;i<16;i++)MOTE.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.01+Math.random()*.03,p:Math.random()*6})}
  c.save();c.globalCompositeOperation='lighter';MOTE.forEach(function(m){m.y-=m.v*dt;m.p+=dt;if(m.y<-.05){m.y=1.05;m.x=Math.random()}var a=.07+.06*Math.sin(m.p*2);c.fillStyle='rgba(255,235,190,'+a+')';c.beginPath();c.arc((m.x+Math.sin(m.p)*.01)*w,m.y*h,m.r*A.dpr*A.scale,0,6.283);c.fill()});c.restore();
  swT+=dt;var sp=swT%9;if(sp<1.3){var u=sp/1.3,x0=-w*.3+u*w*1.6;c.save();c.globalCompositeOperation='lighter';var gr=c.createLinearGradient(x0,0,x0+w*.25,h*.6);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);c.restore()}
  c.save();var vg=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.38,w/2,h/2,Math.max(w,h)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=vg;c.fillRect(0,0,w,h);c.restore()}
var ACH={first:'First clear',tri:'Flawless level (3 stars)',flaw:'Flawless x3',l5:'Cleared level 5',l10:'Cleared level 10',l25:'Cleared level 25',l50:'Cleared level 50',s1k:'Score 1,000',s5k:'Score 5,000',s10k:'Score 10,000',xl:'Earned an extra life',grind:'Dedicated: 25 plays'};
function got(id,label){A.P.ach=A.P.ach||{};if(A.P.ach[id])return;A.P.ach[id]=1;saveP();A.banner('🏅 '+label,1.8);A.sfx('power')}
function statsHtml(){var P=A.P,tot=0;for(var k in (P.stars||{}))tot+=P.stars[k];var n=0,ah='';for(var id in ACH){var on=P.ach&&P.ach[id];if(on)n++;ah+='<span class="ach'+(on?' on':'')+'">'+(on?'🏅 ':'🔒 ')+ACH[id]+'</span>'}
  var m=Math.floor((P.time||0)/60);return '<div class="stats"><b>📊 Stats</b><span>Plays '+(P.plays||0)+'</span><span>Wins '+(P.wins||0)+'</span><span>Streak '+(P.streak||0)+'</span><span>Best '+(P.best||0)+'</span><span>★ '+tot+'/150</span><span>Time '+(m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m')+'</span></div><div class="achs"><b>🏅 Badges '+n+'/'+Object.keys(ACH).length+'</b>'+ah+'</div>'}
function overlayFx(c,dt){var g=A.g;if(A.flash>0){A.flash-=dt;var al=Math.max(0,A.flash)*1.1,gr=c.createRadialGradient(g.W/2,g.H/2,g.H*.25,g.W/2,g.H/2,g.H*.8);gr.addColorStop(0,'rgba(255,0,0,0)');gr.addColorStop(1,'rgba(255,30,30,'+Math.min(.7,al)+')');c.fillStyle=gr;c.fillRect(0,0,g.W,g.H)}
  if(A.state==='play'&&A.ready>0&&!menuOpen&&!modalOpen){var t=A.ready>1.4?'3':A.ready>.9?'2':A.ready>.4?'1':'GO!',ph=(A.ready%.5)/.5;c.save();c.globalAlpha=.9;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,g.H*.55-6,g.W,70);c.fillStyle=t==='GO!'?'#7bd88f':'#ffd75e';c.font='bold '+(36+ph*14)+'px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(t,g.W/2,g.H*.55+42);c.restore()}}
function P0(){return {unlocked:1,best:0,hi:{},stars:{}}}
function loadP(){try{A.P=Object.assign(P0(),JSON.parse(localStorage.getItem('arc.'+GKEY)||'null')||{})}catch(e){A.P=P0()}}
function saveP(){try{localStorage.setItem('arc.'+GKEY,JSON.stringify(A.P))}catch(e){}}
A.rnd=function(seed){var a=seed|0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
A.clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
A.setHud=function(arr){var s=JSON.stringify(arr);if(s===lastHud)return;lastHud=s;$('hud').innerHTML=arr.map(function(c){return '<div class="cell"><small>'+c[0]+'</small><b>'+c[1]+'</b></div>'}).join('')};
A.stdHud=function(extra){A.ds=A.ds||0;if(Math.abs(A.score-A.ds)<2)A.ds=A.score;else A.ds+=(A.score-A.ds)*.22;var a=[['Score',Math.round(A.ds)],['Level',A.level],['Lives',A.lives>0?'<span style="color:#ff5470">'+'♥'.repeat(Math.min(A.lives,9))+'</span>':'0']];if(extra)a=a.concat(extra);else a.push(['Best',Math.max(A.score,A.P.hi[A.level]||0)]);A.setHud(a)};
A.add=function(n){A.score+=n;if(A.score>(A.P.hi[GKEY]||0)){}};
A.fit=function(){var t=$('table'),W=t.clientWidth,H=t.clientHeight,g=A.g;if(!g||!W||!H)return;var s=Math.min(W/g.W,H/g.H),dpr=Math.min(2,window.devicePixelRatio||1);
  A.scale=s;A.cv.style.width=Math.floor(g.W*s)+'px';A.cv.style.height=Math.floor(g.H*s)+'px';A.cv.width=Math.floor(g.W*s*dpr);A.cv.height=Math.floor(g.H*s*dpr);A.dpr=dpr;A.ctx=A.cv.getContext('2d')};
A.lx=function(e){var r=A.cv.getBoundingClientRect();return (e.clientX-r.left)/r.width*A.g.W};
A.ly=function(e){var r=A.cv.getBoundingClientRect();return (e.clientY-r.top)/r.height*A.g.H};
function press(k){if(A.state!=='play'||menuOpen||modalOpen||A.ready>0)return;A.inp[k]=1;A.g.press&&A.g.press(k)}
function release(k){A.inp[k]=0;A.g.release&&A.g.release(k)}
A.start=function(lv){
  closeMenu();closeModal();A.level=A.clamp(lv||A.level,1,50);A.score=0;A.lives=(+ST.lives||3)+(ST.assist?3:0);A.state='play';A.t=0;A.ready=1.9;A.rc=4;A.nextLife=5000;A.flash=0;A.slow=0;A.freeze=0;A.P.plays=(A.P.plays||0)+1;A.P.ach=A.P.ach||{};if(A.P.plays>=25)got('grind','Dedicated: 25 plays');saveP();
  for(var k in A.inp)A.inp[k]=0;lastHud='';A.fit();A.parts=[];A.floats=[];A.ds=0;A.g.start(A.level);A.stdHud&&A.g.noHud||A.stdHud();last=performance.now();A.banner('Level '+A.level+(A.g.lvName?' · '+A.g.lvName(A.level):'')+(A.P.hi[A.level]?' · Best '+A.P.hi[A.level]:''),1.8);A.applyST();
};
A.win=function(){if(A.state!=='play')return;A.state='won';var L=A.level;A.P.unlocked=Math.max(A.P.unlocked,Math.min(50,L+1));var lost=(+ST.lives||3)-A.lives,stars=lost<=0?3:lost===1?2:1;A.P.stars=A.P.stars||{};A.P.stars[L]=Math.max(A.P.stars[L]||0,stars);A.musicOff();A.sfx('win');var g0=A.g;for(var q=0;q<7;q++)A.burst(Math.random()*g0.W,g0.H*.25+Math.random()*30,['#ff4d6d','#ffd23d','#3da5ff','#7bd88f','#fff'][q%5],16,130);if(ST.assist)stars=1;A.P.wins=(A.P.wins||0)+1;A.P.streak=(A.P.streak||0)+1;A.P.tot=(A.P.tot||0)+A.score;A.P.ach=A.P.ach||{};got('first','First clear');if(stars===3){got('tri','Flawless level (3 stars)');A.P.flaw=(A.P.flaw||0)+1;if(A.P.flaw>=3)got('flaw','Flawless x3')}[5,10,25,50].forEach(function(n){if(L>=n)got('l'+n,'Cleared level '+n)});A.P.hi[L]=Math.max(A.P.hi[L]||0,A.score);A.P.best=Math.max(A.P.best||0,A.score);saveP();
  try{window.__fxw&&window.__fxw({win:function(){}},'random')}catch(e){}
  var last=L>=50;if(ST.auto&&!last){A.banner('Level '+L+' clear! ★'.repeat(1)+' → next',1.4);setTimeout(function(){if(A.state==='won')A.start(L+1)},1500);return}setTimeout(function(){modal(last?'🏆 You beat all 50 levels!':'Level '+L+' complete! '+'★'.repeat(stars)+'☆'.repeat(3-stars),'Score '+A.score+(last?'':'. Level '+(L+1)+' is unlocked.'),(last?[]:[{l:'Next level ▶',p:1,f:function(){A.start(L+1)}}]).concat([{l:'Replay level',f:function(){A.start(L)}},{l:'Menu',f:openMenu}]))},500)};
A.lose=function(){if(A.state!=='play')return;A.state='over';A.P.streak=0;A.P.tot=(A.P.tot||0)+A.score;A.P.best=Math.max(A.P.best||0,A.score);saveP();A.musicOff();A.sfx('lose');
  setTimeout(function(){modal('Game over','Level '+A.level+' · Score '+A.score,[{l:'Retry level',p:1,f:function(){A.start(A.level)}},{l:'Menu',f:openMenu}])},600)};
A.hurt=function(){A.lives--;A.flash=.4;A.slow=.45;A.shake(6);A.sfx('die');A.stdHud();if(A.lives<=0){A.lose();return true}return false};
function loop(now){raf=requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000);last=now;if(!A.g||!A.ctx)return;
  var live=A.state==='play'&&!menuOpen&&!modalOpen,sdt=dt*(+ST.spd||1);if(A.slow>0){A.slow-=dt;sdt*=.4}if(A.freeze>0){A.freeze-=dt;sdt=0}
  if(live&&A.ready>0){A.ready-=dt;var rc=Math.ceil(A.ready/.5);if(rc!==A.rc){A.rc=rc;if(A.ready>0)A.sfx('blip');else{A.sfx('ping');A.musicOn(A.g.song)}}sdt=0}
  else if(live){A.P.time=(A.P.time||0)+dt}
  if(live&&sdt>0){A.t+=sdt;A.g.update(sdt);if(A.score>=A.nextLife){A.nextLife+=5000;A.lives++;A.sfx('power');A.banner('❤ EXTRA LIFE!',1.2);A.stdHud();got('xl','Earned an extra life')}if(A.score>=1000)got('s1k','Score 1,000');if(A.score>=5000)got('s5k','Score 5,000');if(A.score>=10000)got('s10k','Score 10,000')}
  var c=A.ctx,s=A.scale*A.dpr,sx=0,sy=0;if(A.shk>0){sx=(Math.random()-.5)*A.shk*s;sy=(Math.random()-.5)*A.shk*s;A.shk=Math.max(0,A.shk-dt*30)}c.setTransform(s,0,0,s,sx,sy);A.g.draw(c);c.setTransform(s,0,0,s,sx,sy);drawFx(c,menuOpen?0:dt);overlayFx(c,dt);postFx(c,menuOpen?0:dt);
  if(A.state==='play'&&!A.g.noHud)A.stdHud(A.g.hud&&A.g.hud())}
A.press=press;A.release=release;
A.btn=function(id){return $(id)};
function ctlHtml(){var dirs=[],acts=[],has={};A.g.ctl.forEach(function(b){if('lrud'.indexOf(b[0])>=0){dirs.push(b);has[b[0]]=1}else acts.push(b)});
  acts.sort(function(x,y){return x[0]<y[0]?-1:1});var h='';
  if(dirs.length)h+='<div class="dpad'+(has.u||has.d?'':' hz')+'" id="dpad"><i class="dh"></i>'+(has.u||has.d?'<i class="dv"></i>':'')+(has.l?'<b class="ar al">◀</b>':'')+(has.r?'<b class="ar arr">▶</b>':'')+(has.u?'<b class="ar au">▲</b>':'')+(has.d?'<b class="ar ad">▼</b>':'')+'</div>';
  h+='<div class="mid"><button id="bMute" title="Mute music"><span>🎵</span><em>Music</em></button><button id="bMenu"><span>☰</span>Menu</button></div>';
  if(acts.length)h+='<div class="acts n'+acts.length+'">'+acts.map(function(b){return '<button data-k="'+b[0]+'" class="act k'+b[0]+'" aria-label="'+(b[1]||b[0])+'"><span class="ab">'+b[0].toUpperCase()+'</span></button>'}).join('')+'</div>';
  return h}

/* ---- level save codes ---- */
function gchk(){var h=0,k=String(GKEY);for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%1021;return h}
A.encode=function(l){var v=(Math.min(50,Math.max(1,l))|(gchk()<<6)),w=(v*9973+12345)%1679616,t=w.toString(36).toUpperCase();while(t.length<4)t='0'+t;return t};
A.decode=function(c){c=String(c||'').trim().toUpperCase();if(!/^[0-9A-Z]{4}$/.test(c))return 0;var w=parseInt(c,36),v=Number((BigInt(((w-12345)%1679616+1679616)%1679616)*BigInt(286813))%BigInt(1679616));if(v>=65536)return 0;if((v>>6)!==gchk())return 0;var l=v&63;return l>=1&&l<=50?l:0};
function btnLegend(){var s=A.g.ctl.filter(function(b){return 'lrud'.indexOf(b[0])<0&&b[1]}).sort(function(x,y){return x[0]<y[0]?-1:1}).map(function(b){return '<b>'+b[0].toUpperCase()+'</b> '+b[1]}).join(' · ');return s?'<div class="btnleg">🎮 Buttons: '+s+'</div>':''}
function codeHtml(){var g=A.g;return '<div class="codebox"><b>💾 Level code</b><span class="code" id="mCodeV">'+A.encode(g.unlockAll?1:A.P.unlocked)+'</span><button id="mCopy">Copy</button></div><div class="codein"><input id="mCode" maxlength="4" placeholder="Enter code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="mLoad">Load</button></div>'+(g.unlockAll?'':'<button class="unl" id="mUnl">🔓 Unlock all levels</button>')}
function openMenu(){menuOpen=true;A.musicOff();var g=A.g,u=window.GK_ALL||parent.GK_ALL||g.unlockAll?50:A.P.unlocked,h='<div class="mscroll"><h1>'+g.emoji+' '+g.name+'</h1><p class="tag">'+g.tag+'</p>';
  if(A.state==='play')h+='<div class="seg" style="margin-bottom:8px"><button id="mResume" class="sel">▶ Resume</button></div>';
  h+='<h2>'+(g.unlockAll?'Choose difficulty level':'Levels · '+u+' of 50 unlocked')+'</h2><div class="lvg">';
  for(var i=1;i<=50;i++)h+='<button data-lv="'+i+'" class="lv'+(i>u?' lock':'')+(i===A.sel?' sel':'')+(i===u?' now':'')+'">'+(i>u?'🔒':i+'<i>'+(A.P.stars&&A.P.stars[i]?'★'.repeat(A.P.stars[i]):'')+'</i>')+'</button>';
  h+='</div><div class="lvi" id="lvi"></div>'+btnLegend()+codeHtml()+statsHtml()+seg('lives','Lives','Lives per attempt',[[5,'5'],[3,'3'],[1,'1']])+seg('spd','Game speed','Scales everything in the game',[[.85,'Relaxed'],[1,'Normal'],[1.15,'Fast']])+seg('sfx','Sound effects','Beeps and bloops',[[true,'On'],[false,'Off']])+seg('music','Music','Tune that plays while you play',[[true,'On'],[false,'Off']])+seg('vol','Volume','Master loudness',[[.25,'Low'],[.5,'Med'],[.9,'High']])+seg('assist','Assist mode','+3 lives, but only 1 star per level',[[false,'Off'],[true,'On']])+seg('auto','Auto-advance','Start the next level right after a win',[[false,'Off'],[true,'On']])+seg('fx','Visual effects','Glow, vignette, colour grade and sparks',[[true,'On'],[false,'Off']])+seg('crt','Retro CRT look','Scanlines over the screen',[[false,'Off'],[true,'On']])+seg('lefty','Left-handed pad','Swap the D-pad and buttons',[[false,'Off'],[true,'On']])+seg('shk','Screen shake','Shake and vibrate on hits',[[true,'On'],[false,'Off']])+(g.opts?g.opts():'')+'<div class="how">'+g.how+'</div><div style="height:12px"></div></div><div class="startbar"><button id="mStart">'+(A.state==='play'?'Restart level':'Play level')+' <span id="sl">'+A.sel+'</span></button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on');info()}
function info(){var e=$('lvi');if(e&&A.g.lvInfo)e.textContent='Level '+A.sel+': '+A.g.lvInfo(A.sel)+(A.P.hi[A.sel]?' · Best '+A.P.hi[A.sel]:'');var s=$('sl');if(s)s.textContent=A.sel}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
window.openMenu=openMenu;window.closeMenu=closeMenu;
window.startGame=function(){A.start(A.sel)};
A.init=function(g){
  A.g=g;loadP();loadST({lives:3,sfx:true,music:true,spd:1,vol:.5,assist:false,auto:false,crt:false,lefty:false,shk:true,fx:true});A.sel=g.unlockAll?1:A.P.unlocked;A.cv=$('cv');
  $('ctl').innerHTML=ctlHtml();
  $('menu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
    if(t.id==='mStart'){A.start(A.sel);return}if(t.id==='mResume'){closeMenu();A.musicOn(A.g.song);return}
    if(t.id==='mCopy'){var cv=$('mCodeV').textContent;try{navigator.clipboard.writeText(cv)}catch(er){}toast('Code '+cv+' copied');return}
    if(t.id==='mUnl'){A.P.unlocked=50;saveP();openMenu();toast('All 50 levels unlocked');return}
    if(t.id==='mLoad'){var l=A.decode($('mCode').value);if(!l){toast('That code is not valid for this game');return}A.P.unlocked=Math.max(A.P.unlocked,l);A.sel=Math.min(A.sel,A.P.unlocked);saveP();openMenu();toast('Levels unlocked up to '+l);return}
    if(t.dataset.lv){var n=+t.dataset.lv;if(n>(window.GK_ALL||parent.GK_ALL||A.g.unlockAll?50:A.P.unlocked))return;A.sel=n;[].forEach.call($('menu').querySelectorAll('.lv'),function(b){b.classList.toggle('sel',+b.dataset.lv===n)});info();return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));saveST();A.applyST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)});if(A.g.onOpt)A.g.onOpt(sg.dataset.k)}});
  var h0=window.__hide,s0=window.__show;window.__hide=function(){h0&&h0();A.mute(true)};window.__show=function(){s0&&s0();A.mute(false)};
  $('bMenu').onclick=function(){if(A.state==='play'||A.state==='menu')openMenu();else openMenu()};
  [].forEach.call($('ctl').querySelectorAll('[data-k]'),function(b){var k=b.dataset.k;
    b.addEventListener('pointerdown',function(e){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('on');press(k)});
    var cur=k;
    if(k==='l'||k==='r'){b.addEventListener('pointermove',function(e){var cb0=$('ctl').querySelector('[data-k="'+cur+'"]');if(!cb0||!cb0.classList.contains('on'))return;var o=document.elementFromPoint(e.clientX,e.clientY);var ok=o&&o.closest&&o.closest('[data-k]');var nk=ok&&ok.dataset.k;if((nk==='l'||nk==='r')&&nk!==cur){var cb=$('ctl').querySelector('[data-k="'+cur+'"]');release(cur);cb&&cb.classList.remove('on');cur=nk;ok.classList.add('on');press(nk)}})}
    var up=function(e){b.classList.remove('on');release(k);if(cur!==k){release(cur);var cb=$('ctl').querySelector('[data-k="'+cur+'"]');cb&&cb.classList.remove('on');cur=k}};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)});
  var dp=$('dpad');if(dp){var dH={},fourWay=false;A.g.ctl.forEach(function(b){if(b[0]==='u')fourWay=true});
    var dset=function(e){var r=dp.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),dz=r.width*.14,w={l:0,r:0,u:0,d:0};
      if(fourWay){if(Math.abs(dx)>=Math.abs(dy)){if(dx<-dz)w.l=1;else if(dx>dz)w.r=1}else{if(dy<-dz)w.u=1;else if(dy>dz)w.d=1}}
      else{if(dx<-dz)w.l=1;else if(dx>dz)w.r=1;if(dy>r.height*.2)w.d=1}
      ['l','r','u','d'].forEach(function(k){if(w[k]&&!dH[k]){dH[k]=1;press(k)}else if(!w[k]&&dH[k]){dH[k]=0;release(k)}dp.classList.toggle('p'+k,!!w[k])})};
    var dclr=function(){['l','r','u','d'].forEach(function(k){if(dH[k]){dH[k]=0;release(k)}dp.classList.remove('p'+k)})};
    dp.addEventListener('pointerdown',function(e){e.preventDefault();try{dp.setPointerCapture(e.pointerId)}catch(x){}dset(e)});
    dp.addEventListener('pointermove',function(e){if(e.buttons||e.pressure>0||dp.hasPointerCapture&&dp.hasPointerCapture(e.pointerId))dset(e)});
    dp.addEventListener('pointerup',dclr);dp.addEventListener('pointercancel',dclr);dp.addEventListener('lostpointercapture',dclr)}
  var bm=$('bMute');if(bm)bm.addEventListener('click',function(){ST.music=ST.music===false;saveST();A.applyST();if(ST.music===false)A.musicOff();else if(A.state==='play'&&A.ready<=0)A.musicOn(A.g.song)});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&A.state==='play'&&!menuOpen&&!modalOpen)openMenu()});
  var cv=A.cv;
  cv.addEventListener('pointerdown',function(e){if(A.state!=='play'||menuOpen||modalOpen)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}down={x:e.clientX,y:e.clientY,t:performance.now(),sw:false};A.g.drag&&A.g.drag(A.lx(e),A.ly(e),'down')});
  cv.addEventListener('pointermove',function(e0){if(!down)return;var CL=(e0.getCoalescedEvents&&e0.getCoalescedEvents())||[];if(!CL.length)CL=[e0];for(var ci=0;ci<CL.length;ci++){var e=CL[ci];if(!down)break;var dx=e.clientX-down.x,dy=e.clientY-down.y;A.g.drag&&A.g.drag(A.lx(e),A.ly(e),'move');
    if(!down.sw&&Math.hypot(dx,dy)>(A.g.swipeMin||28)){down.sw=true;var d=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u');A.g.swipe&&A.g.swipe(d);if(A.g.swipeRepeat){down.x=e.clientX;down.y=e.clientY;down.sw=false}}}});
  var cu=function(e){if(!down)return;var d=down;down=null;if(!d.sw&&performance.now()-d.t<350&&A.g.tap)A.g.tap(A.lx(e),A.ly(e));A.g.drag&&A.g.drag(0,0,'up')};
  cv.addEventListener('pointerup',cu);cv.addEventListener('pointercancel',cu);
  var KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d',' ':'a',z:'a',x:'b',Shift:'b',Enter:'a'};
  window.addEventListener('keydown',function(e){var k=KM[e.key];if(!k||e.repeat)return;if(A.state==='play'&&!menuOpen&&!modalOpen){e.preventDefault();press(k)}});
  window.addEventListener('keyup',function(e){var k=KM[e.key];if(k)release(k)});
  window.addEventListener('resize',function(){A.fit()});if(window.ResizeObserver)new ResizeObserver(function(){A.fit()}).observe($('table'));
  window.__next=function(){if(A.state==='won')A.start(Math.min(50,A.level+1));else if(A.state==='play'||A.state==='over')A.start(A.level);else A.start(A.sel)};
  A.fit();requestAnimationFrame(loop);
  if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();window.__rnd&&window.__rnd();A.start(A.sel)}else openMenu();
};
return A})();
