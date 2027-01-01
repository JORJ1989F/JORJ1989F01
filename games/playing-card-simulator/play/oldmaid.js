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

GKEY='oldmaid';
var G=null,els={},cw=46,busy=false;
loadST({});
function layout(){var d=tdim();cw=Math.min(Math.max(58,d.H*.2),Math.floor((d.W-12)/6.4));$('table').style.setProperty('--cw',cw+'px')}
function hud(){$('hud').innerHTML='<div class="cell"><small>Your cards</small><b>'+G.P.length+'</b></div><div class="cell"><small>Computer</small><b>'+G.C.length+'</b></div><div class="cell"><small>Pairs out</small><b>'+G.pairs+'</b></div>'}
function pairOut(h){ // remove pairs by rank, returns removed cards
  var by={},out=[];h.forEach(function(c){(by[c.r]=by[c.r]||[]).push(c)});
  Object.keys(by).forEach(function(r){var a=by[r];while(a.length>=2){out.push(a.pop(),a.pop())}});
  out.forEach(function(c){h.splice(h.indexOf(c),1)});return out;
}
function elOf(c,down){var e=els[c.id];if(!e){e=cardEl(c,down);$('table').appendChild(e);els[c.id]=e;var d=tdim();e.style.transition='none';mv(e,d.W/2-cw/2,d.H/2,1);void e.offsetWidth;e.style.transition=''}return e}
function render(){
  var d=tdim(),ch=cw*1.4,seen={};
  G.P.sort(function(a,b){return a.r-b.r||a.s-b.s});
  var hp=handPos(G.P.length,d.W,d.H,cw);
  G.P.forEach(function(c,i){var e=elOf(c,false);e.classList.remove('down');e.classList.remove('hint');delete e.dataset.ci;mv(e,hp[i].x,hp[i].y,10+i);seen[c.id]=1;e.style.opacity=1});
  var sc=fitRow(G.C.length,d.W,cw,cw*.8),y0=(d.W-(cw+sc*(G.C.length-1)))/2;
  G.C.forEach(function(c,i){var e=elOf(c,true);e.classList.add('down');mv(e,y0+i*sc,8,10+i);seen[c.id]=1;e.dataset.ci=i;e.style.opacity=1});
  G.D.forEach(function(c,i){var e=elOf(c,false);e.classList.remove('down');mv(e,d.W-cw-10,d.H/2-ch/2,1+(i%4)*0);seen[c.id]=1;e.style.opacity=i>=G.D.length-2?1:0;e.style.pointerEvents='none'});
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  var mg=$('msg');mg.style.top=Math.max(8+ch+10,d.H*.4-8)+'px';mg.style.right=(cw+26)+'px';mg.style.paddingLeft='10px';
  hud();
}
function newGame(){
  $('table').querySelectorAll('.card').forEach(function(e){e.remove()});els={};busy=false;modalOpen=false;
  layout();var d=shuf(mkDeck().filter(function(c){return !(c.r===12&&c.s===3)}));
  G={P:[],C:[],D:[],pairs:0,over:false};d.forEach(function(c,i){(i%2?G.C:G.P).push(c)});
  var a=pairOut(G.P),b=pairOut(G.C);G.D=G.D.concat(a,b);G.pairs=G.D.length/2;shuf(G.C);
  render();$('msg').textContent='Pick a card from the computer\'s hand. Don\'t get stuck with the last Queen — the Old Maid!';
  if(window.__sfx)window.__sfx.flick&&0;
}
function check(){
  if(G.P.length===0){end(true);return true}
  if(G.C.length===0){end(false);return true}
  return false;
}
function end(win){G.over=true;modal(win?'You win! 🎉':'You lose 👵',win?'The computer is stuck with the Old Maid!':'You\'re stuck with the Old Maid. Better luck next time!',[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])}
function take(from,to,i){var c=from.splice(i,1)[0];to.push(c);var m=to.filter(function(x){return x.r===c.r&&x!==c})[0];
  if(m){to.splice(to.indexOf(m),1);to.splice(to.indexOf(c),1);G.D.push(m,c);G.pairs++;return {c:c,pair:true}}return {c:c,pair:false}}
async function pick(i){
  if(busy||G.over||menuOpen||modalOpen)return;busy=true;
  var c=G.C[i];var e=els[c.id];if(e){e.classList.remove('down')}
  await sleep(450);
  var r=take(G.C,G.P,i);$('msg').textContent=r.pair?'You drew a '+RK[r.c.r]+' and made a pair!':'You drew a '+RK[r.c.r]+(r.c.r===12?' — the Queen!':'.');
  render();hud();if(check()){busy=false;return}
  await sleep(900);shuf(G.C);render();
  var j=Math.floor(Math.random()*G.P.length),pc=G.P[j],pe=els[pc.id];if(pe)pe.classList.add('hint');
  $('msg').textContent='Computer picks one of your cards…';await sleep(800);
  var r2=take(G.P,G.C,j);$('msg').textContent=r2.pair?'Computer made a pair with the '+RK[r2.c.r]+'.':'Computer took your '+RK[r2.c.r]+'.';
  render();hud();if(check()){busy=false;return}
  await sleep(500);$('msg').textContent='Your turn — pick a card.';busy=false;
}
$('table').addEventListener('click',function(e){var c=e.target.closest('.card');if(!c||c.dataset.ci==null||!c.classList.contains('down'))return;pick(+c.dataset.ci)});
function buildOpts(){$('opts').innerHTML=''}
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!G.over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!G.over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(G){layout();render()}});
buildOpts();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
if(location.hash==='#test')window.__T={get G(){return G},pick:pick,newGame:newGame};
