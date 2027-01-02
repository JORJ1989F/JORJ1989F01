/* ===== Chess, Checkers and Chinese Checkers on the 3D table. The rules and the computer player above are
   unchanged, and the page's own squares lie unseen over the board, so a tap works as before. This part says
   what lies where; the table in the parent window moves the real pieces. ===== */
var TT=(function(){
var G=null,bx=0,by=0,bw=100,Z={},built=false,num=0,was={},until=0,names={},nm=[0,0],mem=null,hintAt=0,hintM=null,wide=true,lastSig='';
function rd(v){return Math.round(v*1e4)/1e4}
function calm(){try{return !!window.parent.stage.calm}catch(e){return false}}
function wait(ms){return Math.max(ms,until-performance.now()+120)}
function busyFor(ms){until=performance.now()+(calm()?0:ms)}
function box(e,x,y,w,h){e.style.left=Math.round(x)+'px';e.style.top=Math.round(y)+'px';e.style.width=Math.round(w)+'px';if(h)e.style.height=Math.round(h)+'px'}
function build(){if(built)return;built=true;document.body.classList.add('duel','trio');var t=$('table'),b=document.createElement('div'),d=document.createElement('div');b.id='bd';b.dataset.prop='board';b.dataset.k='duel';d.id='dw';d.className='pls';t.appendChild(b);t.appendChild(d)}
/* the board gets the largest place there is; your box and tray lie at the lower right, the others at the upper left */
function fit(R,trays,others){build();var t=$('table'),W=t.clientWidth,H=t.clientHeight;if(!W||!H)return false;var g=10,bb=W<560?44:50,sm=Math.min(200,Math.max(128,W*.185)),bar=trays?60:bb*Math.ceil(others/(W<560?2:3))+6*Math.ceil(others/3),k1=Math.min((H-2*g)/R,W-2*sm-4*g),k2=Math.min(W-2*g,(H-2*bar-4*g)/R);wide=k1>=k2*.96;bw=Math.max(160,wide?k1:k2);var bh=bw*R;bx=Math.round((W-bw)/2);by=Math.round((H-bh)/2);box($('bd'),bx,by,bw,bh);
  var me,op,f,w,h;if(wide){f=(W-bw)/2;w=Math.min(232,f-2*g);me={x:W-f+(f-w)/2,y:by+bh-bb,w:w,h:bb};op={x:(f-w)/2,y:by,w:w,h:bb,step:bb+7,col:1};Z={me:[me.x,by,w,bh-bb-g],op:[op.x,by+bb+g,w,bh-bb-g]}}
  else{f=(H-bh)/2;h=Math.min(f-2*g,trays?140:bar);w=trays?Math.min(176,W*.42):Math.min(300,W-2*g);var x0=Math.max(g,(W-Math.max(bw,360))/2),x1=W-x0;me={x:trays?x0:(W-w)/2,y:trays?H-f+(f-bb)/2:by+bh+Math.min(16,(f-bb)/2),w:w,h:bb};op={x:trays?x1-w:0,y:trays?(f-bb)/2:by-Math.min(16,(f-h)/2)-h,w:w,h:bb,row:trays?0:Math.min(others,W<560?2:3),H:h};Z={me:[x0+w+g,H-f+(f-h)/2,x1-x0-w-g,h],op:[x0,(f-h)/2,x1-x0-w-g,h]}}
  Z.box={me:me,op:op};Z.W=W;Z.g=g;for(var q in {me:1,op:1}){var z=Z[q];Z[q+'U']=[(z[0]-bx)/bw,(z[1]-by)/bw,z[2]/bw,z[3]/bw]}return true}
/* one box for every player */
function players(l){var d=$('dw'),me=Z.box&&Z.box.me,op=Z.box&&Z.box.op,n=0;if(!me)return;while(d.children.length<l.length){var e=document.createElement('div');e.className='pl';e.innerHTML='<b></b><em></em>';d.appendChild(e)}while(d.children.length>l.length)d.lastChild.remove();
  l.forEach(function(p,i){var e=d.children[i],c='pl'+(p.on?' now':'')+(p.won?' won':''),h;if(e.className!==c)e.className=c;if(e.__c!==p.c){e.__c=p.c;e.style.setProperty('--c',p.c)}h=p.n+(p.t?'<span>'+p.t+'</span>':'');if(e.__b!==h){e.__b=h;e.children[0].innerHTML=h}h=p.e===undefined?'':String(p.e);if(e.__e!==h){e.__e=h;e.children[1].textContent=h}
    if(p.me)box(e,me.x,me.y,me.w,me.h);else if(op.col)box(e,op.x,op.y+n*op.step,op.w,op.h),n++;else if(op.row){var per=op.row,w=Math.min(230,(Z.W-2*Z.g-6*(per-1))/per),all=l.length-1,r=Math.floor(n/per),inR=Math.min(per,all-r*per);box(e,(Z.W-inR*w-6*(inR-1))/2+(n%per)*(w+6),op.y+r*(op.h+6),w,op.h);n++}else box(e,op.x,op.y,op.w,op.h)})}
function start(){G={i:[],m:{},y:[],now:{}};return G}
function put(key,sh,c,x,y,r,e){var o={k:key},q;e=e||{};for(q in e)if(e[q]!==undefined&&e[q]!==0&&e[q]!==null)o[q]=Array.isArray(e[q])?e[q].map(function(v){return Array.isArray(v)?v.map(rd):rd(v)}):rd(e[q]);G.i.push([sh,c,rd(x),rd(y),rd(r),o])}
function mark(k,x,y,r,a,h){(G.m[k]=G.m[k]||[]).push([rd(x),rd(y),rd(r),a===undefined?0:rd(a),0,rd(h||0)])}
/* taken pieces lie in the tray of the player who took them, in the order they fell */
function shelf(side,list,r,most,lie){var z=Z[side+'U'];if(!most||!z)return;var sp=r*2.14,m=r*.45+.006,C=Math.min(most,Math.max(1,Math.floor((z[2]-2*m+.002)/sp))),N=Math.max(1,Math.floor((z[3]-2*m+.002)/sp)),n=Math.min(N,Math.ceil(most/C)),w=C*sp+2*m,h=n*sp+2*m,mine=side==='me',x=wide?z[0]+(z[2]-w)/2:mine?z[0]:z[0]+z[2]-w,y=wide?(mine?z[1]+z[3]-h:z[1]):z[1]+(z[3]-h)/2,cap=C*n;G.y.push([x,y,w,h].map(rd));
  list.forEach(function(q,i){var l=Math.floor(i/cap),j=i%cap,a=j%C,b=Math.floor(j/C);if(mine){a=C-1-a;b=n-1-b}lie(q,x+m+(a+.5)*sp,y+m+(b+.5)*sp,l)})}
/* seen from the other side the board is turned round, trays and all */
function trays(){G.y=G.y.map(function(q){return [1-q[0]-q[2],1-q[1]-q[3],q[2],q[3]].map(rd)})}
function send(spec,R,o){var e=$('bd'),d={i:G.i},q;if(Object.keys(G.m).length)d.m=G.m;if(G.y.length)d.y=G.y;for(q in o)d[q]=o[q];was=G.now;d=JSON.stringify(d);var s=JSON.stringify(Object.assign({r:rd(R),tint:tintOf()},spec));if(e.dataset.spec!==s||e.dataset.state!==d){e.dataset.spec=s;e.dataset.state=d;if(window.insideAsk)window.insideAsk()}}
function tintOf(){try{return (JSON.parse(localStorage.getItem('bx.'+GKEY+'.set')||'null')||{}).tint||'classic'}catch(e){return 'classic'}}
/* the same piece keeps its name: squares that did not change, then the move itself, then the nearest of its kind */
function track(next,m,fresh,dist,pawn){var id=new Array(next.length).fill(null),free=[],need=[],i,k;if(!mem)mem={b:[],id:[],out:[]};for(i=0;i<Math.max(next.length,mem.b.length);i++){var a=mem.b[i],c=next[i];if(a!==undefined&&a!==''&&a!==-1&&mem.id[i]){if(a===c&&!(m&&m.t===i&&mem.key!==m.key))id[i]=mem.id[i];else free.push([mem.id[i],a,i])}}
  for(i=0;i<next.length;i++)if(next[i]!==''&&next[i]!==-1&&!id[i])need.push(i);free=free.concat(mem.out.map(function(o){return [o[0],o[1],-1]}));if(m)need.sort(function(a){return a===m.t?-1:1});
  need.forEach(function(i){var c=next[i],best=-1,bd=1e9;if(m&&i===m.t)best=free.findIndex(function(q){return q[2]===m.f});if(best<0)free.forEach(function(q,j){if(q[1]!==c)return;var d=q[2]<0?60:dist(q[2],i);if(d<bd){bd=d;best=j}});if(best<0&&pawn&&!fresh)best=free.findIndex(function(q){return q[2]>=0&&pawn(q[1],c)});id[i]=best>=0?free.splice(best,1)[0][0]:c+'n'+(++num)});
  mem={b:next.slice(),id:id,out:fresh?[]:free.map(function(q){return [q[0],q[1]]}),key:m?m.key:''};return mem}
function forget(){mem=null;was={}}
function hint(l){hintM=l;hintAt=performance.now();sync();clearTimeout(hint.t);hint.t=setTimeout(function(){hintM=null;sync()},3200)}
function hud(l){var e=$('hud'),h=l.map(function(c){return '<div class="cell"><small>'+c[0]+'</small><b>'+c[1]+'</b></div>'}).join('');if(e.__h!==h){e.__h=h;e.innerHTML=h}}
function clock(){var s=window.__bx?window.__bx.secs():0;return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}
function say(t){var e=$('msg');if(e.textContent!==t)e.textContent=t}
var sync=function(){},ready=false;
return {fit:fit,players:players,start:start,put:put,mark:mark,shelf:shelf,trays:trays,send:send,track:track,forget:forget,hint:hint,hud:hud,clock:clock,say:say,wait:wait,busyFor:busyFor,get was(){return was},get now(){return G.now},get hinted(){return hintM},get wide(){return wide},geo:function(){return [bx,by,bw]},set sync(f){sync=f},get sync(){return sync},rd:rd,
  box:box,boot:function(f){sync=f;var c;[].forEach.call($('ctl').querySelectorAll('button'),function(b){var s=b.querySelector('span');if(s)s.remove()});setInterval(function(){if(!menuOpen&&!modalOpen)sync(true)},1000);window.addEventListener('resize',function(){sync()});if(window.ResizeObserver)new ResizeObserver(function(){sync()}).observe($('table'));sync()}}})();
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

GKEY='chess';
var MODES=[['standard','Standard chess','Classic rules with castling, en passant and promotion.'],['c960','Chess960','Shuffled back rank. Castling is disabled.'],['hill','King of the Hill','Walk your king to the middle four squares to win.'],['three','Three-Check','Give check three times to win.'],['anti','Antichess','Captures are forced. Lose all your pieces to win!'],['horde','Horde','White has a wall of pawns and no king. Black must capture them all.'],['qodds','Queen Odds','The opponent starts without a queen.'],['prace','Pawn Race','Kings and pawns only. Promote a pawn to win.'],['kqk','Queen Endgame','King and queen against a lone king. Checkmate it!'],['krk','Rook Endgame','King and rook against a lone king. Checkmate it!']];
loadST({mode:'standard',opp:'cpu',lvl:2,side:0,room:'',hl:true,last:true,coords:true,theme:'chess',g3:true,view:'seat',set:'ebony',autoq:false,flip:false,think:350,undo:true});
var THM={wood:['#e8d3a6','#6b4423'],green:['#eeeed2','#769656'],blue:['#dee3e6','#8ca2ad'],gray:['#d9d9d9','#6e6e6e'],rose:['#f3d9dc','#b5576a'],night:['#a9b3c9','#2f3b5c'],chess:['#e8d3a6','#a8754a']};
function applyTheme(){}

var S=null,sel=-1,flip=false,busy=false,over=false,last=null,mhist=[],GL=['♟︎'],CH={P:'♟',N:'♞',B:'♝',R:'♜',Q:'♛',K:'♚'};
var W=function(c){return c&&c===c.toUpperCase()},VAL={p:100,n:320,b:330,r:500,q:900,k:0};
function opts(){return ST.mode}
function setup(mode){
  var b=new Array(64).fill(''),back='RNBQKBNR'.split('');
  if(mode==='c960'){var sq=[0,1,2,3,4,5,6,7],r=new Array(8).fill('');var d=function(a){return a.splice(Math.floor(Math.random()*a.length),1)[0]};
    var ev=[0,2,4,6],od=[1,3,5,7];r[d(ev)]='B';r[d(od)]='B';var rest=[0,1,2,3,4,5,6,7].filter(function(i){return !r[i]});r[d(rest)]='Q';r[d(rest)]='N';r[d(rest)]='N';rest=[0,1,2,3,4,5,6,7].filter(function(i){return !r[i]});r[rest[0]]='R';r[rest[1]]='K';r[rest[2]]='R';back=r}
  if(mode==='kqk'||mode==='krk'){b[Math.floor(Math.random()*0)]='';var ks=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];var bk=ks[Math.floor(Math.random()*ks.length)],wk,wq;
    do{wk=40+Math.floor(Math.random()*24);wq=40+Math.floor(Math.random()*24)}while(wk===wq||Math.abs((wk>>3)-(bk>>3))<2&&Math.abs((wk&7)-(bk&7))<2||(wq===bk));
    b[bk]='k';b[wk]='K';b[wq]=mode==='kqk'?'Q':'R';
    var st={b:b,t:0,c:'',ep:-1,hm:0,ck:[0,0],keys:[]};
    // make sure black king is not in check at start
    if(attacked(st,bk,0))return setup(mode);return st}
  for(var i=0;i<8;i++){b[i]=back[i].toLowerCase();b[56+i]=back[i];b[8+i]='p';b[48+i]='P'}
  var c='KQkq';
  if(mode==='c960'||mode==='prace'||mode==='horde'){c=''}
  if(mode==='prace'){for(i=0;i<8;i++){b[i]=i===4?'k':'';b[56+i]=i===4?'K':''}}
  if(mode==='horde'){for(i=0;i<8;i++){b[56+i]='P';b[48+i]='P';b[40+i]='P';b[32+i]='P';b[24+i]=''}b[25]='P';b[26]='P';b[29]='P';b[30]='P';for(i=0;i<8;i++)b[24+i]=b[24+i]}
  if(mode==='qodds'){var q=(ST.side===1)?'Q':'q';for(i=0;i<64;i++)if(b[i]===(ST.side===1?'Q':'q'))b[i]=''}
  return {b:b,t:0,c:c,ep:-1,hm:0,ck:[0,0],keys:[]};
}
var N8=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],K8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],BD=[[-1,-1],[-1,1],[1,-1],[1,1]],RD=[[-1,0],[1,0],[0,-1],[0,1]];
function col(p){return p===''?-1:(p===p.toUpperCase()?0:1)}
function attacked(s,sq,by){ // is sq attacked by color 'by' (0 white,1 black)
  var b=s.b,r=sq>>3,f=sq&7,i,d,rr,ff,p;
  var pr=by===0?r+1:r-1;
  if(pr>=0&&pr<8){for(d=-1;d<=1;d+=2){ff=f+d;if(ff>=0&&ff<8){p=b[pr*8+ff];if(p&&p.toLowerCase()==='p'&&col(p)===by)return true}}}
  for(i=0;i<8;i++){rr=r+N8[i][0];ff=f+N8[i][1];if(rr>=0&&rr<8&&ff>=0&&ff<8){p=b[rr*8+ff];if(p&&p.toLowerCase()==='n'&&col(p)===by)return true}}
  for(i=0;i<8;i++){rr=r+K8[i][0];ff=f+K8[i][1];if(rr>=0&&rr<8&&ff>=0&&ff<8){p=b[rr*8+ff];if(p&&p.toLowerCase()==='k'&&col(p)===by)return true}}
  for(i=0;i<4;i++){rr=r+BD[i][0];ff=f+BD[i][1];while(rr>=0&&rr<8&&ff>=0&&ff<8){p=b[rr*8+ff];if(p){if(col(p)===by&&(p.toLowerCase()==='b'||p.toLowerCase()==='q'))return true;break}rr+=BD[i][0];ff+=BD[i][1]}}
  for(i=0;i<4;i++){rr=r+RD[i][0];ff=f+RD[i][1];while(rr>=0&&rr<8&&ff>=0&&ff<8){p=b[rr*8+ff];if(p){if(col(p)===by&&(p.toLowerCase()==='r'||p.toLowerCase()==='q'))return true;break}rr+=RD[i][0];ff+=RD[i][1]}}
  return false;
}
function kingSq(s,c){var k=c===0?'K':'k';for(var i=0;i<64;i++)if(s.b[i]===k)return i;return -1}
function inCheck(s,c){var k=kingSq(s,c);return k>=0&&attacked(s,k,1-c)}
function pseudo(s){
  var out=[],b=s.b,t=s.t,i,j,p,r,f,d,rr,ff,to,q;
  function add(fr,to,pr,x,e,c){out.push({f:fr,t:to,p:pr||'',x:x||'',e:!!e,c:c||0})}
  for(i=0;i<64;i++){p=b[i];if(!p||col(p)!==t)continue;var lp=p.toLowerCase();r=i>>3;f=i&7;
    if(lp==='p'){var dir=t===0?-1:1,sr=t===0?6:1,lr=t===0?0:7;rr=r+dir;
      if(rr>=0&&rr<8&&!b[rr*8+f]){if(rr===lr)'qrbn'.split('').forEach(function(pc){add(i,rr*8+f,t===0?pc.toUpperCase():pc)});else{add(i,rr*8+f);
        var onStart=(r===sr)||(s.horde&&t===0&&r===7);if(onStart&&!b[(rr+dir)*8+f])add(i,(rr+dir)*8+f)}}
      for(d=-1;d<=1;d+=2){ff=f+d;if(ff<0||ff>7||rr<0||rr>7)continue;to=rr*8+ff;q=b[to];
        if(q&&col(q)!==t){if(rr===lr)'qrbn'.split('').forEach(function(pc){add(i,to,t===0?pc.toUpperCase():pc,q)});else add(i,to,'',q)}
        else if(!q&&to===s.ep)add(i,to,'',t===0?'p':'P',1)}}
    else if(lp==='n'||lp==='k'){var L=lp==='n'?N8:K8;for(j=0;j<8;j++){rr=r+L[j][0];ff=f+L[j][1];if(rr<0||rr>7||ff<0||ff>7)continue;to=rr*8+ff;q=b[to];if(!q||col(q)!==t)add(i,to,'',q)}
      if(lp==='k'&&s.c&&!s.anti){var hr=t===0?7:0,ks=t===0?'K':'k',qs=t===0?'Q':'q',rk=t===0?'R':'r';
        if(i===hr*8+4&&!inCheck(s,t)){
          if(s.c.indexOf(ks)>=0&&!b[hr*8+5]&&!b[hr*8+6]&&b[hr*8+7]===rk&&!attacked(s,hr*8+5,1-t)&&!attacked(s,hr*8+6,1-t))add(i,hr*8+6,'','',0,1);
          if(s.c.indexOf(qs)>=0&&!b[hr*8+3]&&!b[hr*8+2]&&!b[hr*8+1]&&b[hr*8]===rk&&!attacked(s,hr*8+3,1-t)&&!attacked(s,hr*8+2,1-t))add(i,hr*8+2,'','',0,2)}}}
    else{var DS=lp==='b'?BD:lp==='r'?RD:K8;for(j=0;j<DS.length;j++){rr=r+DS[j][0];ff=f+DS[j][1];while(rr>=0&&rr<8&&ff>=0&&ff<8){to=rr*8+ff;q=b[to];if(!q)add(i,to);else{if(col(q)!==t)add(i,to,'',q);break}rr+=DS[j][0];ff+=DS[j][1]}}}
  }
  return out;
}
function make(s,m){
  var b=s.b,p=b[m.f],u={ep:s.ep,c:s.c,hm:s.hm,ck:s.ck.slice(),cap:b[m.t],p:p};
  b[m.t]=m.p||p;b[m.f]='';
  if(m.e){b[m.t+(s.t===0?8:-8)]='';}
  if(m.c===1){b[m.t-1]=b[m.t+1];b[m.t+1]=''}else if(m.c===2){b[m.t+1]=b[m.t-2];b[m.t-2]=''}
  s.ep=-1;if(p.toLowerCase()==='p'&&Math.abs(m.t-m.f)===16)s.ep=(m.t+m.f)>>1;
  var c=s.c;if(c){if(p==='K')c=c.replace('K','').replace('Q','');if(p==='k')c=c.replace('k','').replace('q','');
    if(m.f===63||m.t===63)c=c.replace('K','');if(m.f===56||m.t===56)c=c.replace('Q','');if(m.f===7||m.t===7)c=c.replace('k','');if(m.f===0||m.t===0)c=c.replace('q','');s.c=c}
  s.hm=(p.toLowerCase()==='p'||u.cap)?0:s.hm+1;
  s.t=1-s.t;
  if(s.three&&!s.anti&&inCheck(s,s.t))s.ck[1-s.t]++;
  return u;
}
function unmake(s,m,u){
  s.t=1-s.t;var b=s.b;b[m.f]=u.p;b[m.t]=u.cap;
  if(m.e){b[m.t]='';b[m.t+(s.t===0?8:-8)]=s.t===0?'p':'P'}
  if(m.c===1){b[m.t+1]=b[m.t-1];b[m.t-1]=''}else if(m.c===2){b[m.t-2]=b[m.t+1];b[m.t+1]=''}
  s.ep=u.ep;s.c=u.c;s.hm=u.hm;s.ck=u.ck;
}
function legal(s){
  var ps=pseudo(s),out=[];
  if(s.anti){var caps=ps.filter(function(m){return m.x});return caps.length?caps:ps}
  for(var i=0;i<ps.length;i++){var m=ps[i],u=make(s,m),ok=true;var us=1-s.t;if(kingSq(s,us)>=0&&attacked(s,kingSq(s,us),s.t))ok=false;unmake(s,m,u);if(ok)out.push(m)}
  return out;
}
function evalS(s){
  var v=0,b=s.b;
  for(var i=0;i<64;i++){var p=b[i];if(!p)continue;var lp=p.toLowerCase(),sg=col(p)===0?1:-1,r=i>>3,f=i&7,x=VAL[lp];
    var cen=3.5-Math.max(Math.abs(r-3.5),Math.abs(f-3.5))+0;
    if(lp==='p'){var adv=sg===1?(6-r):(r-1);x+=adv*8+(s.horde&&sg===1?2:0)}else if(lp==='n'||lp==='b')x+=cen*7;else if(lp==='q')x+=cen*2;else if(lp==='k'){if(s.hill)x+=cen*30;else if(!(s.ph))x-=cen*3}
    v+=sg*x}
  if(s.three)v+=(s.ck[0]-s.ck[1])*180;
  if(s.anti)v=-v;
  return s.t===0?v:-v;
}
var T0=0,TL=0,abort=false;
function terminal(s,ms){return false}
function search(s,d,a,bt,ply){
  if(Date.now()>TL){abort=true;return 0}
  var ms=legal(s);
  if(!ms.length){if(s.anti)return 30000-ply;if(inCheck(s,s.t))return -30000+ply;return 0}
  if(d<=0)return evalS(s);
  ms.sort(function(x,y){return (y.x?10:0)+(y.p?9:0)-(x.x?10:0)-(x.p?9:0)});
  for(var i=0;i<ms.length;i++){var m=ms[i],u=make(s,m),v;
    if(s.hill&&((m.t===27||m.t===28||m.t===35||m.t===36)&&s.b[m.t].toLowerCase()==='k'))v=30000-ply;
    else if(s.three&&s.ck[1-s.t]>=3)v=30000-ply;
    else v=-search(s,d-1,-bt,-a,ply+1);
    if(s.prace&&m.p)v=30000-ply;
    unmake(s,m,u);if(abort)return 0;if(v>=bt)return bt;if(v>a)a=v}
  return a;
}
function pickMove(s,lvl){
  var ms=legal(s);if(!ms.length)return null;
  if(lvl===1&&Math.random()<.35)return ms[Math.floor(Math.random()*ms.length)];
  var maxD=lvl===1?1:lvl===2?3:4;TL=Date.now()+(lvl===3?2600:lvl===2?1200:400);abort=false;var best=ms[0];
  ms.sort(function(x,y){return (y.x?10:0)+(y.p?9:0)-(x.x?10:0)-(x.p?9:0)});
  for(var d=1;d<=maxD;d++){var bm=null,ba=-1e9,al=-1e9;
    for(var i=0;i<ms.length;i++){var m=ms[i],u=make(s,m),v;
      if(s.hill&&((m.t===27||m.t===28||m.t===35||m.t===36)&&s.b[m.t].toLowerCase()==='k'))v=30000;
      else if(s.three&&s.ck[1-s.t]>=3)v=30000;
      else if(s.prace&&m.p)v=30000;
      else v=-search(s,d-1,-1e9,-al,1)+(Math.random()*6-3);
      unmake(s,m,u);if(abort)break;if(v>ba){ba=v;bm=m}if(v>al)al=v}
    if(abort)break;if(bm){best=bm;ms.sort(function(x,y){return x===bm?-1:y===bm?1:0})}}
  return best;
}
function sqName(i){return 'abcdefgh'[i&7]+(8-(i>>3))}
function cp(s){return {b:s.b.slice(),t:s.t,c:s.c,ep:s.ep,hm:s.hm,ck:s.ck.slice(),keys:s.keys.slice(),anti:s.anti,hill:s.hill,three:s.three,horde:s.horde,prace:s.prace}}
function key(s){return s.b.map(function(x){return x||'.'}).join('')+s.t+s.c+s.ep}
function insufficient(s){var ps=s.b.filter(function(x){return x&&x.toLowerCase()!=='k'});if(!ps.length)return true;if(ps.length===1&&/[nb]/i.test(ps[0]))return true;return false}
/* ---------- UI ---------- */
function sizeBoard(){var d=tdim(),sz=Math.floor(Math.min(d.W,d.H-26)/8)*8;$('board').style.width=$('board').style.height=sz+'px';$('board').style.left=Math.floor((d.W-sz)/2)+'px';$('board').style.top='22px';$('board').style.fontSize=(sz/8*.78)+'px'}
function render(){
  applyTheme('.sq','#e8d3a6','#a8754a');var bd=$('board'),h='',lm=last?[last.f,last.t]:[],ck=-1;
  if(S&&!S.anti&&inCheck(S,S.t))ck=kingSq(S,S.t);
  var tg={};legal_for_sel().forEach(function(m){tg[m.t]=m});
  for(var k=0;k<64;k++){var i=flip?63-k:k,p=S.b[i],r=i>>3,f=i&7,dark=(r+f)%2===1;
    h+='<div class="sq '+(dark?'d':'l')+(lm.indexOf(i)>=0&&ST.last?' lm':'')+(i===sel?' sl':'')+(i===ck?' ck':'')+(tg[i]&&ST.hl?(p?' tc':' tm'):'')+'" data-i="'+i+'">'+(p?'<span class="pc '+(col(p)===0?'w':'b')+'">'+CH[p.toUpperCase()]+'︎</span>':'')+(f===(flip?7:0)?'<i class="rk">'+(8-r)+'</i>':'')+(r===(flip?0:7)?'<i class="fl">'+'abcdefgh'[f]+'</i>':'')+'</div>'}
  bd.innerHTML=h;bd.classList.toggle('nocoord',!ST.coords);
  var nm=function(c){return c===0?'White':'Black'};
  var who=ST.opp==='cpu'?(S.t===(ST.side|0)?'Your move':'Computer thinking…'):ST.opp==='net'?(S.t===NET.side?'Your move':'Your friend\u2019s move'):nm(S.t)+' to move';
  if(!over)$('msg').textContent=(ck>=0?'Check! ':'')+who+(S.three?'  ·  checks: W '+S.ck[0]+' / B '+S.ck[1]:'');
  $('hud').innerHTML='<div class="cell"><small>Mode</small><b style="font-size:13px">'+(MODES.filter(function(m){return m[0]===ST.mode})[0]||['','Chess'])[1]+'</b></div><div class="cell"><small>Turn</small><b>'+nm(S.t)+'</b></div><div class="cell"><small>Moves</small><b>'+Math.ceil(mhist.length/2)+'</b></div>';
  $('bUndo').disabled=!mhist.length||busy||NET.on;
}
function legal_for_sel(){return sel>=0?legal(S).filter(function(m){return m.f===sel}):[]}
function mine(){if(ST.opp==='cpu')return S.t===(ST.side|0);if(ST.opp==='net')return S.t===NET.side;return true}
function newGame(){
  if(ST.opp==='net'&&window.DUO&&!DUO.far){DUO.again();return}
  closeModal();ST.side=(ST.mode==='kqk'||ST.mode==='krk')?0:ST.side;
  S=setup(ST.mode);S.anti=ST.mode==='anti';S.hill=ST.mode==='hill';S.three=ST.mode==='three';S.horde=ST.mode==='horde';S.prace=ST.mode==='prace';
  S.keys=[key(S)];sel=-1;over=false;busy=false;last=null;mhist=[];flip=(ST.opp==='cpu'&&ST.side===1)||(ST.opp==='net'&&NET.side===1);
  sizeBoard();render();if(ST.opp==='cpu'&&S.t!==(ST.side|0))cpuMove();
}
function finish(title,sub){over=true;busy=false;render();$('msg').textContent=title;setTimeout(function(){modal(title,sub,[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])},TT.wait(1300))}
function afterMove(m){
  var us=1-S.t,ms=legal(S);S.keys.push(key(S));
  var moverName=us===0?'White':'Black',youWon=function(c){return ST.opp==='cpu'?c===(ST.side|0):ST.opp==='net'?c===NET.side:null};
  var res=function(c,why){var y=youWon(c);return y===true?['You win! 🎉',why]:y===false?['You lose',why]:[(c===0?'White':'Black')+' wins! 🏆',why]};
  if(S.hill&&S.b[m.t].toLowerCase()==='k'&&[27,28,35,36].indexOf(m.t)>=0){var r=res(us,'The king reached the hill.');finish(r[0],r[1]);return}
  if(S.three&&S.ck[us]>=3){r=res(us,'Three checks!');finish(r[0],r[1]);return}
  if(S.prace&&m.p){r=res(us,'A pawn promoted.');finish(r[0],r[1]);return}
  if(S.horde&&!S.b.some(function(x){return x&&col(x)===0})){r=res(1,'All the white pawns were captured.');finish(r[0],r[1]);return}
  if(S.anti&&!S.b.some(function(x){return x&&col(x)===S.t})){r=res(S.t,'All pieces were given away.');finish(r[0],r[1]);return}
  if(!ms.length){
    if(S.anti){r=res(S.t,'Stalemate wins in Antichess.');finish(r[0],r[1]);return}
    if(inCheck(S,S.t)){r=res(us,'Checkmate!');finish(r[0],r[1]);return}
    finish('Draw','Stalemate.');return}
  var n=0;S.keys.forEach(function(k){if(k===S.keys[S.keys.length-1])n++});
  if(n>=3){finish('Draw','Position repeated three times.');return}
  if(S.hm>=100||insufficient(S)){finish('Draw',S.hm>=100?'Fifty moves without progress.':'Not enough pieces to checkmate.');return}
  if(ST.opp==='two'&&ST.flip)flip=S.t===1;
  render();
  if(window.__sfx&&window.__sfx.flick)window.__sfx.flick();
  if(ST.opp==='cpu'&&S.t!==(ST.side|0))cpuMove();
}
function apply(m,remote){
  if(m.x)S.keys=S.keys.slice();
  var snap=cp(S);mhist.push(snap);make(S,m);last=m;sel=-1;busy=false;
  if(ST.opp==='net'&&!remote&&window.DUO)DUO.sent(snap,m);
  afterMove(m);
}
function cpuMove(){
  busy=true;render();
  setTimeout(function(){if(over)return;var m=pickMove(S,ST.lvl|0||2);if(!m){busy=false;return}apply(m)},TT.wait(+ST.think||350));
}
function promoAsk(ms,cb){
  var w=S.t===0,L=['q','r','b','n'],nm={q:'Queen',r:'Rook',b:'Bishop',n:'Knight'};
  modal('Promote to…','Choose a piece for your pawn.',L.map(function(c){return {l:CH[c.toUpperCase()]+'︎ '+nm[c],p:c==='q',f:function(){cb(ms.filter(function(m){return m.p.toLowerCase()===c})[0])}}}));
}
$('table').addEventListener('click',function(e){
  var q=e.target.closest('.sq');if(!q||over||busy||menuOpen||modalOpen||!S)return;if(!mine())return;var i=+q.dataset.i,p=S.b[i];
  if(sel>=0){var ms=legal(S).filter(function(m){return m.f===sel&&m.t===i});
    if(ms.length){if(ms.length>1&&ms[0].p&&ST.autoq){apply(ms.filter(function(m){return m.p.toLowerCase()==='q'})[0]||ms[0]);return}if(ms.length>1&&ms[0].p){promoAsk(ms,function(m){apply(m)});return}apply(ms[0]);return}}
  if(p&&col(p)===S.t){sel=i;render();return}
  sel=-1;render();
});
$('bUndo').onclick=function(){
  if(!ST.undo){toast('Undo is turned off');return}
  if(!mhist.length||busy||modalOpen||ST.opp==='net')return;
  var n=ST.opp==='cpu'?(mhist.length>=2&&S.t===(ST.side|0)?2:1):1;if(ST.opp==='cpu'&&S.t!==(ST.side|0))n=1;
  var sn;for(var i=0;i<n&&mhist.length;i++)sn=mhist.pop();
  var a=S.anti,h=S.hill,t3=S.three,hd=S.horde,pr=S.prace;S=sn;S.anti=a;S.hill=h;S.three=t3;S.horde=hd;S.prace=pr;last=null;over=false;sel=-1;render();
};
$('bHint').onclick=function(){
  if(over||busy||!mine()||!S)return;var m=pickMove(cp(Object.assign({},S,{})),2);if(!m)return;
  TT.hint([m.f,m.t]);
};
function buildOpts(){
  $('opts').innerHTML=modeList(MODES)+'<h2>Opponent</h2>'+seg('opp','Play against','The computer, or a friend on this device',[['cpu','Computer'],['two','2 players here'],['net','Two devices']])+seg('lvl','Computer level','',[[1,'Easy'],[2,'Medium'],[3,'Hard']])+seg('side','You play','Against the computer',[[0,'White'],[1,'Black']])+
  '<h2>Display &amp; play</h2>'+seg('hl','Show legal moves','Dots and rings on squares you can move to',[[true,'On'],[false,'Off']])+seg('last','Show last move','',[[true,'On'],[false,'Off']])+seg('coords','Coordinates','Rank and file labels',[[true,'On'],[false,'Off']])+seg('theme','Board colours','',[['chess','Classic'],['wood','Wood'],['green','Green'],['blue','Blue'],['gray','Gray'],['rose','Rose'],['night','Night']])+seg('set','Chess set','',[['ebony','Boxwood and ebony'],['rosewood','Boxwood and rosewood'],['stone','Marble']])+seg('autoq','Promotion','',[[false,'Ask me'],[true,'Auto-queen']])+seg('flip','Flip board each turn','2 players on one device',[[false,'Off'],[true,'On']])+seg('think','Computer speed','Thinking pause',[[150,'Fast'],[350,'Normal'],[900,'Slow']])+seg('undo','Undo','',[[true,'On'],[false,'Off']])+
  '';
  netUI();
}
function netUI(){var nb=$('netbox');if(nb)nb.style.display=ST.opp==='net'?'block':'none'}
$('menu').addEventListener('click',function(e){
  if(e.target.closest('.seg[data-k="opp"]'))setTimeout(netUI,0);
  var id=e.target.id;
  if(id==='rcC'||id==='rcJ'){var code=id==='rcC'?Math.random().toString(36).slice(2,6).toUpperCase():($('rc').value||'').toUpperCase();if(code.length<4){$('rcs').textContent='Enter the 4-letter code first.';return}
    $('rc').value=code;$('rcs').textContent='Connecting…';
    netJoin(code,id==='rcC'?0:1,function(mv,ev){if(ev==='peer'){$('rcs').textContent='Friend connected! Tap Play.';return}if(!mv||!S)return;var ms=legal(S).filter(function(m){return m.f===mv.f&&m.t===mv.t&&(m.p||'')===(mv.p||'')});if(ms[0]&&S.t!==NET.side)apply(ms[0],true)}).then(function(ok){$('rcs').textContent=ok?'Waiting for your friend… (code '+code+')':'Could not connect. Open this page from the shared link on both devices.'})}
});
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=S&&!over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=S&&!over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(S){sizeBoard();render()}});
buildOpts();

function perft(d){var s=cp(S);s.anti=S.anti;function pf(d){if(!d)return 1;var ms=legal(s),n=0;for(var i=0;i<ms.length;i++){var u=make(s,ms[i]);n+=pf(d-1);unmake(s,ms[i],u)}return n}return pf(d)}
if(location.hash==='#test')window.__T0={get S(){return S},legal:legal,make:make,unmake:unmake,setup:setup,pickMove:pickMove,perft:perft,newGame:newGame,apply:apply,get over(){return over},cp:cp,MODES:MODES,set S(v){S=v}};
(function(){var V={p:1,n:3,b:3,r:5,q:9};
window.BXA={name:'chess',moves:function(){return mhist.length},active:function(){return !!S&&!over},myTurn:function(){return !!S&&!over&&!busy&&mine()},canUndo:function(){return !!ST.undo&&ST.opp!=='net'},cpuMode:function(){return ST.opp==='cpu'},modeName:function(){return String(ST.mode)},
material:function(){if(!S)return '';var d=0;S.b.forEach(function(x){if(x&&V[x.toLowerCase()])d+=(x===x.toUpperCase()?1:-1)*V[x.toLowerCase()]});return d===0?'♟ Even':(d>0?'♙ White +'+d:'♟ Black +'+(-d))},
snap:function(){return {s:cp(S),mh:mhist.slice(),last:last}},
restore:function(r){S=cp(r.s);mhist=r.mh;last=r.last;over=false;busy=false;sel=-1;render();if(ST.opp==='cpu'&&S.t!==(ST.side|0))cpuMove()},
flip:function(){flip=!flip;if(S)render()},
fmt:function(m){return sqName(m.f)+(m.x?'x':'-')+sqName(m.t)+(m.p?'='+String(m.p).toUpperCase():'')},
wrap:function(fn){var o=window.apply;window.apply=function(m,remote){try{fn(m)}catch(e){}return o.apply(this,arguments)}},
resign:function(){if(!S||over)return;if(ST.opp==='net'&&window.DUO){DUO.resign();return}if(ST.opp==='cpu')finish('You lose','You resigned.');else finish((S.t===0?'Black':'White')+' wins! 🏆','Resigned.')},
serialize:function(){if(!S||over||ST.opp==='net')return null;return {S:S,mh:mhist.slice(-30),last:last,F:flip,T:{mode:ST.mode,opp:ST.opp,side:ST.side}}},
load:function(d){Object.assign(ST,d.T);saveST();closeModal();S=d.S;mhist=d.mh||[];last=d.last;flip=!!d.F;over=false;busy=false;sel=-1;sizeBoard();render();if(ST.opp==='cpu'&&S.t!==(ST.side|0))cpuMove()}}})();

/* ===== shared board-game extras: 20 add-ons for Checkers / Chess / Chinese Checkers ===== */
(function(){
if(window.__bxLoaded)return;window.__bxLoaded=1;
var A=window.BXA;if(!A)return;
var KEY='bx.'+A.name,SET={tint:'classic',auto:'off',chips:'on'},ST2={g:0,cw:0,cl:0,cd:0,st:0,bs:0,mode:{},mv:0,tm:0};
try{var a=JSON.parse(localStorage.getItem(KEY+'.set')||'null');if(a)Object.assign(SET,a)}catch(e){}
try{var b=JSON.parse(localStorage.getItem(KEY+'.stats')||'null');if(b)Object.assign(ST2,b)}catch(e){}
function saveSet(){try{localStorage.setItem(KEY+'.set',JSON.stringify(SET))}catch(e){}}
function saveStats(){try{localStorage.setItem(KEY+'.stats',JSON.stringify(ST2))}catch(e){}}
var redo=[],log=[],secs=0,hints=0,lastMv=0,idleAt=Date.now(),nudged=false,recorded=false,lastN=-1;
function $x(i){return document.getElementById(i)}
function fmt(t){var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
/* 1-3 chips: clock, moves, material */
var strip=document.createElement('div');strip.id='bxs';strip.style.cssText='position:absolute;top:2px;left:0;right:0;display:flex;justify-content:center;gap:6px;pointer-events:none;z-index:6;font:800 11px Roboto,Arial,sans-serif';
function chipHtml(t){return '<span style="background:rgba(0,0,0,.55);color:#fff;padding:3px 8px;border-radius:10px">'+t+'</span>'}
function drawChips(){if(SET.chips==='off'){strip.innerHTML='';return}var n=A.moves();strip.innerHTML=chipHtml('⏱ '+fmt(secs))+chipHtml('#'+n)+chipHtml(A.material())+(A.myTurn()?chipHtml('▶ Your move'):'')}
function mount(){}
/* clock */
setInterval(function(){if(document.hidden)return;if(A.active()&&!window.menuOpen&&!window.modalOpen)secs++;mount();drawChips();var rb=$x('bxRedo');if(rb)rb.disabled=!redo.length||!A.canUndo();
  var n=A.moves();if(n!==lastN){if(lastN>=0&&n>lastN){lastMv=n;idleAt=Date.now();nudged=false}if(n!==lastN)idleAt=Date.now();nudged=false;lastN=n;if(A.active())save()}
  if(SET.auto!=='off'&&!nudged&&A.myTurn()&&!window.modalOpen&&!window.menuOpen&&Date.now()-idleAt>(+SET.auto)*1000){nudged=true;var h=$x('bHint');if(h)h.click()}},1000);
/* reset on new game */
['newGame'].forEach(function(f){var o=window[f];window[f]=function(){redo=[];log=[];secs=0;hints=0;recorded=false;lastN=-1;idleAt=Date.now();return o.apply(this,arguments)}});
/* move log + redo clearing */
A.wrap(function(m){redo=[];log.push(A.fmt(m))});
/* confetti + stats + result summary via modal */
function confetti(){}
var om=window.modal;window.modal=function(title,sub,btns){var T=String(title);var w=/win|🎉|🏆/i.test(T)&&!/lose/i.test(T),l=/lose/i.test(T),d=/draw/i.test(T);
  if((w||l||d)&&!recorded){recorded=true;ST2.g++;ST2.tm+=secs;ST2.mv+=A.moves();var cpu=A.cpuMode();if(cpu){if(w){ST2.cw++;ST2.st++;ST2.bs=Math.max(ST2.bs,ST2.st)}else if(l){ST2.cl++;ST2.st=0}else ST2.cd++;var m=A.modeName();var q=ST2.mode[m]||(ST2.mode[m]=[0,0,0]);q[w?0:l?1:2]++}saveStats();try{localStorage.removeItem(KEY+'.sv')}catch(e){}
    sub=String(sub||'')+'<br><small>'+A.moves()+(A.moves()===1?' move, ':' moves, ')+fmt(secs)+(hints?', '+hints+' hint'+(hints>1?'s':''):'')+'</small>';if(w)confetti()}
  return om.call(this,title,sub,btns)};
/* hint counter */
var hb=$x('bHint');if(hb)hb.addEventListener('click',function(){hints++},true);
/* controls: redo, flip, new */
var ctl=$x('ctl'),mb=$x('bMenu');
function mkBtn(id,ic,lb,fn){var b=document.createElement('button');b.id=id;b.innerHTML='<span>'+ic+'</span>'+lb;b.onclick=fn;ctl.insertBefore(b,mb);return b}
function refresh(){var rb=$x('bxRedo');if(rb)rb.disabled=!redo.length||!A.canUndo();drawChips()}
mkBtn('bxRedo','','Redo',function(){if(!redo.length||!A.canUndo()||window.modalOpen)return;var r=redo.pop();log=r.log;A.restore(r.s);refresh()}).disabled=true;
mkBtn('bxFlip','','Flip',function(){A.flip()});
mkBtn('bxNew','','New game',function(){if(!A.active()){window.newGame();return}window.modal('New game?','The current game will be abandoned.',[{l:'New game',p:true,f:function(){window.newGame()}},{l:'Keep playing',f:function(){}}])});
/* undo wrapper -> redo stack */
var ub=$x('bUndo');if(ub){var ou=ub.onclick;ub.onclick=function(){var pre=A.snap(),pl=log.slice(),n=A.moves();ou.apply(this,arguments);if(A.moves()<n){redo.push({s:pre,log:pl});log.length=Math.max(0,A.moves())}refresh()}}
/* tint */
function tint(){window.TT&&TT.look&&TT.look()}
tint();
/* wake lock */
var wl=null;document.addEventListener('pointerdown',function(){if(wl||!navigator.wakeLock)return;try{navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){wl=null})}).catch(function(){})}catch(e){}},{once:false});
/* save / resume */
function save(){try{var d=A.serialize();if(d)localStorage.setItem(KEY+'.sv',JSON.stringify({d:d,log:log,secs:secs}))}catch(e){}}
function resume(){try{var o=JSON.parse(localStorage.getItem(KEY+'.sv')||'null');if(!o)return false;A.load(o.d);log=o.log||[];secs=o.secs||0;redo=[];recorded=false;return true}catch(e){return false}}
/* menu extras */
var ob=window.buildOpts;window.buildOpts=function(){ob.apply(this,arguments);var o=$x('opts');if(!o)return;
  function sg(k,label,hint,v){return '<div class="row"><div class="lab2">'+label+'</div><small>'+hint+'</small><div class="seg" data-bx="'+k+'">'+v.map(function(x){return '<button data-v="'+x[0]+'"'+(String(SET[k])===String(x[0])?' class="sel"':'')+'>'+x[1]+'</button>'}).join('')+'</div></div>'}
  var sv=null;try{sv=localStorage.getItem(KEY+'.sv')}catch(e){}
  var h='<h2>Extras</h2>'+sg('tint','Board tint','A colour mood for the whole table',[['classic','Classic'],['warm','Warm'],['cool','Cool'],['mono','Mono'],['night','Night']])+sg('auto','Idle hint','Shows a hint if you think for a while',[['off','Off'],['15','15s'],['30','30s']]);
  h+='<div class="row"><div class="seg">'+(A.active()?'<button data-bxa="resign">🏳 Resign</button>':'')+(sv&&!A.active()?'<button data-bxa="resume" class="sel">💾 Resume saved game</button>':'')+'</div></div>';
  var s=ST2,gr=s.cw+s.cl+s.cd;h+='<div class="how"><p><b>📊 Your record vs computer</b></p><p>Won '+s.cw+', lost '+s.cl+', drawn '+s.cd+(gr?' ('+Math.round(100*s.cw/gr)+'% wins)':'')+'</p><p>Win streak '+s.st+' (best '+s.bs+') · Games '+s.g+(s.g?', average '+Math.round(s.mv/s.g)+' moves, '+fmt(Math.round(s.tm/s.g))+'':'')+'</p>';
  var mk=Object.keys(s.mode);if(mk.length)h+='<p>'+mk.map(function(k){var q=s.mode[k];return k+': '+q[0]+' won, '+q[1]+' lost, '+q[2]+' drawn'}).join('<br>')+'</p>';h+='</div>';
  if(log.length){var rows=[];for(var i=0;i<log.length;i+=2)rows.push((i/2+1)+'. '+log[i]+(log[i+1]?'  '+log[i+1]:''));h+='<div class="how"><p><b>📜 Move log</b></p><p style="font-family:monospace;font-size:12px;line-height:1.6;max-height:110px;overflow:auto">'+rows.join('<br>')+'</p></div>'}
  o.insertAdjacentHTML('beforeend',h)};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;var sg=t.closest('[data-bx]');if(sg&&t.dataset.v!==undefined){SET[sg.dataset.bx]=t.dataset.v;saveSet();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)});if(sg.dataset.bx==='tint')tint();e.stopPropagation();return}
  if(t.dataset.bxa==='resign'){e.stopPropagation();window.menuOpen=false;var m=$x('menu');if(m)m.classList.remove('on');A.resign()}
  if(t.dataset.bxa==='resume'){e.stopPropagation();if(resume()){window.menuOpen=false;var m2=$x('menu');if(m2)m2.classList.remove('on')}}},true);
try{if(window.menuOpen&&window.buildOpts)window.buildOpts()}catch(e){}
window.__bx={redo:function(){return redo},log:function(){return log},stats:ST2,secs:function(){return secs}};
})();
/* ---- chess ---- */
(function(){
var D=TT,M=.45/8.9,Q=8/8.9/8,NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},SETS={ebony:[13,0],rosewood:[13,19],stone:[20,21]},V={p:1,n:3,b:3,r:5,q:9},TH2={chess:['#e8d3a6','#8a5a36'],wood:['#ead9b4','#5c3820'],green:['#eeeed2','#769656'],blue:['#dee3e6','#8ca2ad'],gray:['#d9d9d9','#6e6e6e'],rose:['#f3d9dc','#b5576a'],night:['#a9b3c9','#2f3b5c']};
function X(i){return M+((i&7)+.5)*Q}function Y(i){return M+((i>>3)+.5)*Q}
function near(a,b){return Math.hypot((a&7)-(b&7),(a>>3)-(b>>3))}
function look(quiet){if(!S)return;if(!D.fit(1,true,1))return;var g=D.geo(),b=$('board'),k=g[2];D.box(b,g[0]+M*k,g[1]+M*k,8*Q*k,8*Q*k);if(quiet&&look.s===S.b.join()+sel+flip+over+busy&&!look.again){top();return}look.s=S.b.join()+sel+flip+over+busy;look.again=false;
  var fresh=!mhist.length&&!last,m=last?{f:last.f,t:last.t,key:last.f+'-'+last.t+'-'+mhist.length}:null,t=D.track(S.b,m,fresh,near,function(a,c){return a.toLowerCase()==='p'&&(a==='P')===(c<'a')||c.toLowerCase()==='p'&&(a<'a')===(c==='P')}),C=SETS[ST.set]||SETS.ebony,r=Q*.4,i,moved=0,was=D.was;D.start();
  for(i=0;i<64;i++){var p=S.b[i];if(!p)continue;var w=col(p),key=t.id[i],e={a:p.toLowerCase()==='n'?(w?Math.PI-.5:.5):0};if(was[key]!==undefined&&was[key]!==i){moved++;if(m&&m.t!==i&&last.c&&was[key]>=0)e.d=240;if(fresh)e.d=(i%13)*22}D.put(key,p.toUpperCase(),C[w],X(i),Y(i),r,e);D.now[key]=i}
  var me=flip?1:0,out=[[],[]];t.out.forEach(function(o){var w=o[1]===o[1].toUpperCase()?0:1;out[1-w].push(o)});
  [0,1].forEach(function(c){D.shelf(c===me?'me':'op',out[c],r*.86,16,function(o,x,y,l){var w=1-c,ch=o[1];if(flip){x=1-x;y=1-y}D.put(o[0],ch.toUpperCase(),C[w],x,y,r*.86,{z:l,d:was[o[0]]>=0?230:0});D.now[o[0]]=-1})});if(flip)D.trays();
  if(moved)D.busyFor(520);
  if(last&&ST.last&&!over||last&&over)[last.f,last.t].forEach(function(i){D.mark('q',X(i),Y(i),Q*.985,Q*.985)});
  if(!S.anti&&inCheck(S,S.t)){var q=kingSq(S,S.t);D.mark('c',X(q),Y(q),Q*.985,Q*.985)}
  if(sel>=0){D.mark('s',X(sel),Y(sel),r*1.2);if(ST.hl){var seen={};legal_for_sel().forEach(function(m){if(seen[m.t])return;seen[m.t]=1;if(S.b[m.t])D.mark('t',X(m.t),Y(m.t),r*1.2);else D.mark('d',X(m.t),Y(m.t),Q*.14)})}}
  if(D.hinted)D.hinted.forEach(function(i){D.mark('g',X(i),Y(i),Q*.985,Q*.985)});
  var x={};if(flip)x.u=1;if(over&&look.win!==undefined&&look.win!==null)x.e=[C[look.win]];
  D.send({t:'chess',n:8,g:[D.rd(M),D.rd(M),D.rd(Q)],cols:TH2[ST.theme]||TH2.chess,names:ST.coords?1:0,hill:S.hill?1:0},1,x);top()}
function worth(c){var v=0;S.b.forEach(function(p){if(p&&V[p.toLowerCase()])v+=(col(p)===c?1:-1)*V[p.toLowerCase()]});return v}
function top(){var me=flip?1:0,ck=!over&&!S.anti&&inCheck(S,S.t),cpu=ST.opp!=='two',sd=ST.opp==='net'?NET.side:ST.side|0,nm=function(c){return cpu?c===sd?'You':ST.opp==='net'?'Friend':'Computer':c?'Black':'White'},side=function(c){return (cpu?c?'Black':'White':'')+(S.three?(cpu?', ':'')+S.ck[c]+(S.ck[c]===1?' check':' checks'):'')},w=[worth(0),worth(1)];
  D.players([1-me,me].map(function(c){return{n:nm(c),t:side(c),c:c?'#1b1b1e':'#efe3c6',on:!over&&S.t===c,won:over&&look.win===c,me:c===me,e:w[c]>0?'+'+w[c]:''}}));
  D.hud([['Mode',(MODES.filter(function(m){return m[0]===ST.mode})[0]||['','Chess'])[1]],['Move',Math.floor(mhist.length/2)+1],['Time',D.clock()]]);if(!over)D.say((ck?'Check! ':'')+(cpu?S.t===sd?'Your move':ST.opp==='net'?'It is your friend\u2019s turn':'The computer is thinking':nm(S.t)+' to move'))}
/* who won, for the cheer */
var f0=window.finish;window.finish=function(title,sub){var t=String(title);look.win=/^Draw/.test(t)?null:/^You win/.test(t)?(ST.opp==='net'?NET.side:ST.side|0):/^You lose/.test(t)?1-(ST.opp==='net'?NET.side:ST.side|0):/^White/.test(t)?0:1;look.again=true;return f0.apply(this,arguments)};
var n0=window.newGame;window.newGame=function(){look.win=null;last=null;return n0.apply(this,arguments)};
window.sizeBoard=function(){};var r0=window.render;window.render=function(){r0.apply(this,arguments);look()};
D.look=look;D.boot(function(q){if(q!==true)look.again=true;look(q===true)});
})();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
