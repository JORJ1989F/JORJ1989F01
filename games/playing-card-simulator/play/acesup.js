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

GKEY='acesup';
(function(){var st=document.createElement('style');st.textContent='#table .card .face b{font-size:1.15em}#table .card .face u{top:.06em;left:auto;right:.12em;font-size:1.45em}';document.head.appendChild(st)})();
var MODES=[
['classic','Classic','4 columns. Leave only the four Aces.',{cols:4}],
['kings','Kings Up','Aces are low. Leave only the four Kings.',{cols:4,ace:'low',goal:13}],
['five','Five Columns','A fifth column gives more room.',{cols:5}],
['six','Six Columns','Plenty of space — a relaxed game.',{cols:6}],
['three','Three Columns','Cramped and tough. Deals 3 at a time.',{cols:3}],
['short','Short Deck','36 cards: 6 to Ace.',{cols:4,ranks:[1,6,7,8,9,10,11,12,13]}],
['quick','Quick Deck','20 cards: 10 to Ace. Over in a minute.',{cols:4,ranks:[1,10,11,12,13]}],
['color','Colour Match','Remove a card when a higher card of the same colour shows.',{cols:4,rule:'color'}],
['any','Anything Higher','Remove a card when any higher card shows.',{cols:4,rule:'any'}],
['res1','One Reserve','A reserve cell can hold one card.',{cols:4,res:1}],
['res2','Two Reserves','Two reserve cells for clever planning.',{cols:4,res:2}],
['drip','Drip Deal','Each tap on the stock deals just one card.',{cols:4,drip:true}],
['twins','Twins','Two top cards of the same rank vanish together.',{cols:4,twins:true}],
['double','Double Deck','104 cards in 6 columns. A marathon!',{cols:6,decks:2}],
['duel','Suit Duel','Only two suits (26 cards). Fast and friendly.',{cols:3,suits:2}]
];
loadST({mode:'classic',ace:'high',undo:5,hl:false,auto:false,board:0});
var G=null,els={},cw=62,M=MODES[0][3],modeName='';
function mp(){var m=MODES.filter(function(x){return x[0]===ST.mode})[0]||MODES[0];M=m[3];modeName=m[1]}
function aceHigh(){return M.ace?M.ace==='high':ST.ace==='high'}
function goal(){return M.goal||(aceHigh()?1:13)}
function val(c){return c.r===1&&aceHigh()?14:c.r}
function red(c){return c.s===1||c.s===2}
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function layout(){var d=tdim();cw=Math.min(Math.max(72,d.H*.2),Math.floor((d.W-8-(M.cols+1)*6)/M.cols));$('table').style.setProperty('--cw',cw+'px')}
function hud(){$('hud').innerHTML='<div class="cell"><small>Stock</small><b>'+G.stock.length+'</b></div><div class="cell"><small>Removed</small><b>'+G.gone+'</b></div><div class="cell"><small>Board</small><b>#'+G.bn+'</b></div><div class="cell"><small>Moves</small><b>'+G.moves+'</b></div>'}
function ctop(i){var c=G.cols[i];return c[c.length-1]}
function removable(i){var t=ctop(i);if(!t)return false;
  for(var j=0;j<M.cols;j++){if(j===i)continue;var o=ctop(j);if(!o)continue;
    if(M.rule==='any'){if(val(o)>val(t))return true}
    else if(M.rule==='color'){if(red(o)===red(t)&&val(o)>val(t))return true}
    else if(o.s===t.s&&val(o)>val(t))return true;
    if(M.twins&&o.r===t.r&&t.r!==goal())return true}
  return false}
function twin(i){var t=ctop(i);if(!M.twins||!t||t.r===goal())return -1;for(var j=0;j<M.cols;j++){if(j!==i&&ctop(j)&&ctop(j).r===t.r)return j}return -1}
function emptyCol(){for(var j=0;j<M.cols;j++)if(!G.cols[j].length)return j;return -1}
function anyMove(){for(var i=0;i<M.cols;i++)if(removable(i))return true;
  var ec=emptyCol()>=0;if(ec&&(G.cols.some(function(c){return c.length>1})||G.res.length))return true;
  if(M.res&&G.res.length<M.res&&G.cols.some(function(c){return c.length>1}))return true;
  if(G.res.length&&ec)return true;return false}
function elOf(c){var e=els[c.id];if(!e){e=cardEl(c,false);$('table').appendChild(e);els[c.id]=e;e.style.transition='none';mv(e,8,6,1);void e.offsetWidth;e.style.transition=''}return e}
function render(){
  var d=tdim(),ch=cw*1.4,seen={},gap=(d.W-M.cols*cw)/(M.cols+1),top0=ch+18;
  var maxLen=Math.max.apply(null,G.cols.map(function(c){return c.length}).concat([2]));
  var step=Math.max(21,Math.min(cw*.5,(d.H-top0-ch-6)/(maxLen-1)));
  $('table').querySelectorAll('.pile,.lab').forEach(function(e){e.remove()});
  for(var i=0;i<M.cols;i++){
    var p=document.createElement('div');p.className='pile';p.dataset.slot=i;p.style.cssText='left:'+(gap+i*(cw+gap))+'px;top:'+top0+'px;width:'+cw+'px;height:'+ch+'px;z-index:0';$('table').appendChild(p);
    G.cols[i].forEach(function(c,k){var e=elOf(c);e.classList.remove('hint','sel','glow');e.dataset.col=i;e.dataset.res='';e.dataset.top=(k===G.cols[i].length-1)?1:0;mv(e,gap+i*(cw+gap),top0+k*step,10+k);e.style.opacity=1;seen[c.id]=1});
    var t=ctop(i);if(t){var e2=els[t.id];if(G.sel===i)e2.classList.add('sel');if(ST.hl&&removable(i))e2.classList.add('glow')}
  }
  for(var r=0;r<(M.res||0);r++){var rp=document.createElement('div');rp.className='pile';rp.dataset.rs=r;rp.style.cssText='right:'+(8+r*(cw+8))+'px;top:6px;width:'+cw+'px;height:'+ch+'px;z-index:0;border-color:rgba(255,215,94,.6)';$('table').appendChild(rp);
    var c2=G.res[r];if(c2){var e3=elOf(c2);e3.classList.remove('hint','glow');e3.classList.toggle('sel',G.selR===r);e3.dataset.col='';e3.dataset.res=r;mv(e3,d.W-8-cw-r*(cw+8),6,12);e3.style.opacity=1;seen[c2.id]=1}}
  var sb=$('stk');if(!sb){sb=cardEl({r:1,s:0,id:'stk'},true);sb.id='stk';sb.dataset.stock=1;$('table').appendChild(sb)}
  sb.dataset.n=G.stock.length;mv(sb,8,6,3);
  var l=document.createElement('div');l.className='lab';l.style.cssText='left:'+(cw+18)+'px;top:14px;white-space:normal;max-width:'+(d.W-cw*(2+(M.res||0))-40)+'px;font-size:12px;line-height:1.25';l.textContent=G.stock.length?'Tap the pile for '+(M.drip?'1 card':'more cards')+'. '+modeName+'.':'No cards left. '+(goal()===1?'Leave only Aces!':'Leave only Kings!');$('table').appendChild(l);
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  $('bUndo').disabled=!G.hist.length;$('bDeal').disabled=!G.stock.length;hud();
}
function snap(){G.hist.push({cols:G.cols.map(function(c){return c.slice()}),res:G.res.slice(),stock:G.stock.slice(),gone:G.gone,moves:G.moves,nx:G.nx});if(G.hist.length>300)G.hist.shift()}
function dealRound(){if(M.drip){if(G.stock.length){G.cols[G.nx%M.cols].push(G.stock.pop());G.nx++}return}for(var i=0;i<M.cols;i++)if(G.stock.length)G.cols[i].push(G.stock.pop())}
function buildDeck(){var ranks=M.ranks||[1,2,3,4,5,6,7,8,9,10,11,12,13],ns=M.suits||4,nd=M.decks||1,d=[];
  for(var k=0;k<nd;k++)for(var s=0;s<ns;s++)ranks.forEach(function(r){d.push({r:r,s:s,id:'c'+s+'_'+r+'_'+k})});return d}
function seedFor(b){var h=0;for(var i=0;i<ST.mode.length;i++)h=(h*31+ST.mode.charCodeAt(i))>>>0;return (b*7919+h)>>>0}
function newGame(){
  mp();$('table').querySelectorAll('.card,.pile,.lab').forEach(function(e){e.remove()});els={};modalOpen=false;layout();
  var sb=$('stk');if(sb)sb.remove();
  var bn=+ST.board||1+Math.floor(Math.random()*100);if(bn<1||bn>100)bn=1;
  var rnd=mul(seedFor(bn)),deck=buildDeck();for(var i=deck.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=deck[i];deck[i]=deck[j];deck[j]=t}
  G={cols:[],res:[],stock:deck,gone:0,moves:0,hist:[],sel:-1,selR:-1,over:false,ul:ST.undo,bn:bn,nx:0,mode:ST.mode};
  for(i=0;i<M.cols;i++)G.cols.push([]);
  dealRound();if(M.drip)for(i=1;i<M.cols;i++)dealRound();
  autoRemove();render();
}
function autoRemove(){if(!ST.auto)return;var ch=true,n=0;while(ch&&n<60){ch=false;n++;for(var i=0;i<M.cols;i++)if(removable(i)){var tw=twin(i);G.cols[i].pop();if(tw>=0&&removable(tw)===false&&ctop(tw)){}G.gone++;ch=true;break}}}
function after(){
  autoRemove();render();
  var left=G.cols.concat([G.res]).every(function(c){return c.every(function(x){return x.r===goal()})});
  if(!G.stock.length&&left){G.over=true;modal('You win! 🎉','Only the '+(goal()===1?'Aces':'Kings')+' are left. Perfect!',[{l:'Next board',p:true,f:nextBoard},{l:'Play again',f:newGame},{l:'Menu',f:openMenu}]);return}
  if(!G.stock.length&&!anyMove()){G.over=true;modal('You lose','No more moves. '+(G.cols.concat([G.res]).reduce(function(a,c){return a+c.length},0))+' cards are left.',[{l:'Undo last move',f:function(){G.over=false;undo()}},{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])}
}
function nextBoard(){ST.board=(G.bn%100)+1;saveST();newGame()}
window.__next=function(){if(G)nextBoard()};
function undo(){
  if(!G||!G.hist.length||modalOpen)return;
  if(G.ul<=0){modal('Out of undos','You\'ve used your '+ST.undo+' undos. Want '+ST.undo+' more?',[{l:'+'+ST.undo+' undos',p:true,f:function(){G.ul=ST.undo;undo()}},{l:'No thanks'}]);return}
  if(ST.undo<99)G.ul--;var h=G.hist.pop();G.cols=h.cols;G.res=h.res;G.stock=h.stock;G.gone=h.gone;G.moves=h.moves;G.nx=h.nx;G.sel=-1;G.selR=-1;G.over=false;render();if(ST.undo<99)toast(G.ul+' undo'+(G.ul===1?'':'s')+' left');
}
function sfxf(){if(window.__sfx&&window.__sfx.flick)window.__sfx.flick()}
function deal(){if(G.over||!G.stock.length||menuOpen||modalOpen)return;snap();G.sel=-1;G.selR=-1;dealRound();G.moves++;sfxf();after()}
function tapCol(i){
  if(G.over||menuOpen||modalOpen)return;
  if(G.selR>=0){if(!G.cols[i].length){snap();G.cols[i].push(G.res.splice(G.selR,1)[0]);G.selR=-1;G.moves++;after()}else{G.selR=-1;render()}return}
  if(G.sel>=0){
    if(i!==G.sel&&!G.cols[i].length&&G.cols[G.sel].length){snap();G.cols[i].push(G.cols[G.sel].pop());G.sel=-1;G.moves++;after();return}
    G.sel=-1;render();return}
  if(removable(i)){snap();var tw=twin(i);if(tw>=0){G.cols[tw].pop();G.gone++}G.cols[i].pop();G.gone++;G.moves++;sfxf();after();return}
  if(G.cols[i].length&&(emptyCol()>=0||(M.res&&G.res.length<M.res))){G.sel=i;render();toast(emptyCol()>=0&&M.res&&G.res.length<M.res?'Tap an empty column or a reserve cell':emptyCol()>=0?'Now tap an empty column':'Now tap a reserve cell');return}
  toast('That card can\'t be removed');
}
function tapRes(r){
  if(G.over||menuOpen||modalOpen)return;
  if(G.sel>=0&&G.res.length<M.res&&G.cols[G.sel].length){snap();G.res.push(G.cols[G.sel].pop());G.sel=-1;G.moves++;after();return}
  if(G.res[r]){G.selR=G.selR===r?-1:r;G.sel=-1;render();if(G.selR>=0)toast('Tap an empty column')}
}
$('table').addEventListener('click',function(e){
  if(e.target.closest('[data-stock]')){deal();return}
  var c=e.target.closest('.card');
  if(c&&c.dataset.res!==''&&c.dataset.res!=null){tapRes(+c.dataset.res);return}
  if(c&&c.dataset.col!==''&&c.dataset.col!=null){var i=+c.dataset.col;if(c.dataset.top==='1')tapCol(i);return}
  var p=e.target.closest('.pile');if(p){if(p.dataset.rs!=null)tapRes(+p.dataset.rs);else tapCol(+p.dataset.slot)}
});
$('bDeal').onclick=deal;$('bUndo').onclick=undo;
function hintEl(e,msg){e.classList.add('hint');setTimeout(function(){e.classList.remove('hint')},2600);if(msg)toast(msg)}
$('bHint').onclick=function(){
  if(!G||G.over)return;
  for(var i=0;i<M.cols;i++)if(removable(i)){hintEl(els[ctop(i).id]);return}
  if(emptyCol()>=0){for(var j=0;j<M.cols;j++)if(G.cols[j].length>1){hintEl(els[ctop(j).id],'Move it to the empty column');return}}
  if(G.stock.length){hintEl($('stk'),'Deal more cards');return}
  toast('No moves left');
};
function buildOpts(){
  mp();
  $('opts').innerHTML=modeList(MODES)+'<h2>Board</h2><div class="row"><div class="lab2">Board number</div><small>100 fixed deals per mode — replay a favourite or pick random</small><select id="bsel" aria-label="Board number" style="width:100%;height:42px;font:800 15px Roboto;background:rgba(255,255,255,.14);color:#fff;border:0"><option value="0"'+(!ST.board?' selected':'')+'>🎲 Random board</option>'+Array.apply(null,Array(100)).map(function(_,i){return '<option value="'+(i+1)+'"'+(+ST.board===i+1?' selected':'')+'>Board '+(i+1)+'</option>'}).join('')+'</select></div>'+
  '<h2>Settings</h2>'+seg('ace','Ace value','Normal modes only',[['high','High'],['low','Low']])+seg('undo','Undos','How many before you must ask for more',[[3,'3'],[5,'5'],[10,'10'],[99,'∞']])+seg('hl','Highlight removable cards','Glow on cards you can remove',[[false,'Off'],[true,'On']])+seg('auto','Auto-remove','Removes obvious cards for you',[[false,'Off'],[true,'On']]);
}
$('menu').addEventListener('change',function(e){if(e.target.id==='bsel'){ST.board=+e.target.value;saveST()}});
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!G.over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!G.over&&$('mStart').textContent==='Resume'&&G.mode===ST.mode&&(!+ST.board||+ST.board===G.bn);menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(G){layout();render()}});
mp();buildOpts();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
if(location.hash==='#test')window.__T={get G(){return G},tapCol:tapCol,tapRes:tapRes,deal:deal,removable:removable,anyMove:anyMove,newGame:newGame,undo:undo,MODES:MODES,emptyCol:emptyCol};


var Q={mode:null,board:0};
function openChg(){Q.mode=ST.mode;Q.board=+ST.board||0;drawQ();$('qp').classList.add('on')}
function drawQ(){$('qp').innerHTML='<div class="bx"><h2>🔀 Change game</h2><div class="ml">'+MODES.map(function(m){return '<button data-m="'+m[0]+'" class="'+(Q.mode===m[0]?'sel':'')+'">'+m[1]+'<small>'+m[2]+'</small></button>'}).join('')+'</div><select id="qb"><option value="0"'+(!Q.board?' selected':'')+'>🎲 Random board</option>'+Array.apply(null,Array(100)).map(function(_,i){return '<option value="'+(i+1)+'"'+(Q.board===i+1?' selected':'')+'>Board '+(i+1)+'</option>'}).join('')+'</select><button class="rb" id="qr">🎲 Random mode + random board</button><button class="go" id="qg">Start this game</button><button class="x" id="qx">Cancel</button></div>'}
function startQ(){ST.mode=Q.mode;ST.board=Q.board;saveST();$('qp').classList.remove('on');menuOpen=false;$('menu').classList.remove('on');closeModal();newGame()}
$('bChg').onclick=openChg;
$('qp').addEventListener('change',function(e){if(e.target.id==='qb')Q.board=+e.target.value});
$('qp').addEventListener('click',function(e){var b=e.target.closest('button');if(!b){if(e.target.id==='qp')$('qp').classList.remove('on');return}
  if(b.dataset.m){Q.mode=b.dataset.m;var s=$('qb').value;drawQ();return}
  if(b.id==='qr'){Q.mode=MODES[Math.floor(Math.random()*MODES.length)][0];Q.board=0;startQ();return}
  if(b.id==='qg'){Q.board=+$('qb').value;startQ();return}if(b.id==='qx')$('qp').classList.remove('on')});
