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

GKEY='gofish';
var G=null,els={},cw=48,busy=false;
loadST({hand:7,ai:'normal'});
function layout(){var d=tdim();cw=Math.min(Math.max(56,d.H*.2),Math.floor((d.W-12)/6.4));$('table').style.setProperty('--cw',cw+'px')}
function hud(){$('hud').innerHTML='<div class="cell"><small>Your books</small><b>'+G.bP.length+'</b></div><div class="cell"><small>Computer books</small><b>'+G.bC.length+'</b></div><div class="cell"><small>Stock</small><b>'+G.stock.length+'</b></div>'}
function elOf(c,down){var e=els[c.id];if(!e){e=cardEl(c,down);$('table').appendChild(e);els[c.id]=e;var d=tdim();e.style.transition='none';mv(e,d.W/2-cw/2,d.H/2-cw*.7,1);void e.offsetWidth;e.style.transition=''}return e}
function books(who){var h=G[who],by={};h.forEach(function(c){by[c.r]=(by[c.r]||0)+1});var got=[];
  Object.keys(by).forEach(function(r){if(by[r]===4){G['b'+who].push(+r);got.push(+r);G[who]=G[who].filter(function(c){return c.r!==+r})}});
  if(got.length)say((who==='P'?'You':'Computer')+' made a book of '+got.map(function(r){return RK[r]+'s'}).join(', ')+'!');return got.length}
function say(t){G.log.push(t);if(G.log.length>3)G.log.shift();$('msg').innerHTML=G.log.join('<br>')}
function render(){
  var d=tdim(),ch=cw*1.4,seen={};
  G.P.sort(function(a,b){return a.r-b.r||a.s-b.s});
  var hp=handPos(G.P.length,d.W,d.H,cw);
  G.P.forEach(function(c,i){var e=elOf(c,false);e.classList.remove('down');e.classList.toggle('sel',G.sel===c.r);e.dataset.mine=1;mv(e,hp[i].x,hp[i].y,10+i);seen[c.id]=1});
  var sc=fitRow(G.C.length,d.W,cw,cw*.5),y0=(d.W-(cw+sc*(Math.max(1,G.C.length)-1)))/2;
  G.C.forEach(function(c,i){var e=elOf(c,true);e.classList.add('down');e.classList.remove('sel');delete e.dataset.mine;mv(e,y0+i*sc,6,10+i);seen[c.id]=1});
  G.stock.forEach(function(c,i){var e=elOf(c,true);e.classList.add('down');delete e.dataset.mine;mv(e,d.W/2-cw/2,d.H/2-ch/2-6,1+(i>G.stock.length-4?i:0));seen[c.id]=1;e.style.opacity=i>=G.stock.length-3?1:0;e.style.pointerEvents='none'});
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  $('msg').style.top=(d.H/2+ch/2+4)+'px';
  var bl=$('bks');if(!bl){bl=document.createElement('div');bl.id='bks';bl.className='lab';bl.style.cssText='left:8px;top:'+(6+ch+4)+'px;white-space:normal;max-width:45%';$('table').appendChild(bl);var b2=document.createElement('div');b2.id='bks2';b2.className='lab';b2.style.cssText='right:8px;bottom:'+(ch+14)+'px;text-align:right;max-width:45%;white-space:normal';$('table').appendChild(b2)}
  if(hp.length)$('bks2').style.bottom=(d.H-Math.min.apply(0,hp.map(function(q){return q.y}))+2)+'px';$('bks').textContent='Computer books: '+(G.bC.map(function(r){return RK[r]}).join(' ')||'—');$('bks2').textContent='Your books: '+(G.bP.map(function(r){return RK[r]}).join(' ')||'—');
  $('bAsk').disabled=!(G.turn==='P'&&G.sel&&!busy&&!G.over);$('bAsk').innerHTML='<span>🎣</span>'+(G.sel?'Ask for '+RK[G.sel]+'s':'Ask');
  hud();
}
function newGame(){
  $('table').querySelectorAll('.card,.lab').forEach(function(e){e.remove()});els={};busy=false;modalOpen=false;layout();
  var d=shuf(mkDeck());G={P:[],C:[],stock:[],bP:[],bC:[],turn:'P',sel:null,mem:{},over:false,log:[]};
  for(var i=0;i<ST.hand;i++){G.P.push(d.pop());G.C.push(d.pop())}G.stock=d;
  books('P');books('C');render();say('Tap a card, then Ask the computer for that rank.');
}
function done(){
  if(G.bP.length+G.bC.length>=13||(!G.P.length&&!G.C.length&&!G.stock.length)){
    G.over=true;var win=G.bP.length>G.bC.length;
    modal(win?'You win! 🎉':(G.bP.length===G.bC.length?'It\'s a tie':'You lose'),'Books — you: '+G.bP.length+', computer: '+G.bC.length+'.',[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}]);return true}
  return false;
}
function refill(who){if(!G[who].length&&G.stock.length){var n=Math.min(5,G.stock.length);for(var i=0;i<n;i++)G[who].push(G.stock.pop());say((who==='P'?'You draw':'Computer draws')+' '+n+' new cards.');books(who)}}
async function ask(){
  if(busy||G.over||G.turn!=='P'||!G.sel)return;busy=true;var r=G.sel;G.mem[r]=0;
  say('You: "Got any '+RK[r]+'s?"');render();await sleep(700);
  var have=G.C.filter(function(c){return c.r===r});
  G.sel=null;
  if(have.length){G.C=G.C.filter(function(c){return c.r!==r});G.P=G.P.concat(have);say('Computer hands over '+have.length+' '+RK[r]+(have.length>1?'s':'')+'. Go again!');books('P');refill('P');render();if(done()){busy=false;return}busy=false;render();return}
  say('Computer: "Go fish!"');render();await sleep(600);
  if(G.stock.length){var c=G.stock.pop();G.P.push(c);if(c.r===r){say('You fished a '+RK[r]+'! Go again.');books('P');refill('P');render();if(done()){busy=false;return}busy=false;render();return}
    say('You drew a '+RK[c.r]+'.');books('P')}else say('The stock is empty.');
  render();if(done()){busy=false;return}
  G.turn='C';await sleep(700);compTurn();
}
async function compTurn(){
  while(!G.over){
    refill('C');if(done())break;
    if(!G.C.length){say('Computer has no cards.');break}
    var ranks=G.C.map(function(c){return c.r}),known=ranks.filter(function(r){return G.mem[r]}),r;
    if(ST.ai==='hard'&&known.length)r=known[Math.floor(Math.random()*known.length)];else r=ranks[Math.floor(Math.random()*ranks.length)];
    say('Computer: "Got any '+RK[r]+'s?"');render();await sleep(900);
    var have=G.P.filter(function(c){return c.r===r});
    if(have.length){G.P=G.P.filter(function(c){return c.r!==r});G.C=G.C.concat(have);delete G.mem[r];say('You hand over '+have.length+' '+RK[r]+(have.length>1?'s':'')+'.');books('C');render();if(done())break;await sleep(700);refill('P');continue}
    say('You: "Go fish!"');render();await sleep(600);
    if(G.stock.length){var c=G.stock.pop();G.C.push(c);if(c.r===r){say('Computer fished the '+RK[r]+' and goes again.');books('C');render();if(done())break;await sleep(700);continue}
      say('Computer draws a card.');books('C')}
    render();done();break;
  }
  if(!G.over){G.turn='P';refill('P');render();if(G.stock.length+G.P.length===0){done()}}
  busy=false;render();
}
$('table').addEventListener('click',function(e){var c=e.target.closest('.card');if(!c||!c.dataset.mine||busy||G.turn!=='P'||G.over)return;var cd=G.P.filter(function(x){return x.id===c.dataset.id})[0];if(!cd)return;G.sel=G.sel===cd.r?null:cd.r;render()});
$('bAsk').onclick=ask;
function buildOpts(){$('opts').innerHTML='<h2>Options</h2>'+seg('hand','Starting hand','Cards dealt to each player',[[5,'5'],[7,'7']])+seg('ai','Computer','Hard remembers what you asked for',[['normal','Normal'],['hard','Hard']])}
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!G.over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!G.over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(G){layout();render()}});
buildOpts();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
if(location.hash==='#test')window.__T={get G(){return G},ask:ask,newGame:newGame,setSel:function(r){G.sel=r;render()}};
