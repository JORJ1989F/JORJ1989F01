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

GKEY='chinese';
var MODES=[['classic','Classic','10 marbles each. Race to the opposite corner.'],['sprint','Sprint','6 marbles each — a shorter race.'],['quick','Quick','Only 3 marbles each. Over in minutes.'],['three','Three Players','10 marbles each. You, plus two more players.'],['four','Four Players','Two pairs of corners. You and three more.'],['six','Six Players','Every corner is in play.'],['super','Super Hop','Hop over a marble from any distance!'],['race5','Race to 5','First to land 5 marbles in the goal corner wins.'],['under','Underdog','The opponent starts with only 7 marbles.'],['walls','Center Walls','Five neutral blocks sit in the middle. Hop over them.']];
loadST({mode:'classic',opp:'cpu',lvl:2,side:0,room:'',g3:true,view:'seat'});
var H=[],HM={},CORN=[],TIP=[[0,0],[12,4],[12,12],[0,16],[-12,12],[-12,4]],CC=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'],CN=['Red','Orange','Yellow','Green','Blue','Purple'];
var ROWS=[1,2,3,4,13,12,11,10,9,10,11,12,13,4,3,2,1];
(function(){ROWS.forEach(function(n,r){for(var i=0;i<n;i++){var x=-(n-1)+2*i;HM[x+','+r]=H.length;H.push({x:x,r:r,k:x+','+r,o:-1,c:-1})}});
  H.forEach(function(h){var d=hd(h.x,h.r,0,8);if(d>4){var bd=99,bk=0;TIP.forEach(function(t,k){var dd=hd(h.x,h.r,t[0],t[1]);if(dd<bd){bd=dd;bk=k}});h.c=bk}});
  for(var k=0;k<6;k++){CORN[k]=H.map(function(h,i){return i}).filter(function(i){return H[i].c===k}).sort(function(a,b){return hd(H[a].x,H[a].r,TIP[k][0],TIP[k][1])-hd(H[b].x,H[b].r,TIP[k][0],TIP[k][1])||H[a].x-H[b].x})}})();
function hd(x1,r1,x2,r2){var dr=Math.abs(r2-r1),dx=Math.abs(x2-x1);return dr+Math.max(0,(dx-dr)/2)}
var DIRS=[[2,0],[-2,0],[1,1],[-1,1],[1,-1],[-1,-1]];
var G=null,sel=-1,reach=null,over=false,busy=false,cvs=null,cx=null,lastPath=null,hist=[];
function players(){var m=ST.mode;return m==='three'?[0,2,4]:m==='four'?[1,2,4,5]:m==='six'?[0,1,2,3,4,5]:[0,3]}
function nMarb(p){var m=ST.mode;return m==='sprint'?6:m==='quick'?3:m==='race5'?10:10}
function newGame(){
  if(ST.opp==='net'&&window.DUO&&!DUO.far){DUO.again();return}
  closeModal();var ps=players(),own=new Array(H.length).fill(-1);
  G={ps:ps,own:own,turn:0,cnt:ps.map(function(c){return ST.mode==='sprint'?6:ST.mode==='quick'?3:10}),human:[]};
  ps.forEach(function(c,pi){var n=G.cnt[pi];if(ST.mode==='under'&&pi!==humanIdx())n=7;G.cnt[pi]=n;CORN[c].slice(0,n).forEach(function(i){own[i]=pi})});
  if(ST.mode==='walls'){var ctr=[[0,8],[2,8],[-2,8],[1,7],[-1,9]];ctr.forEach(function(t){own[HM[t[0]+','+t[1]]]=99})}
  sel=-1;reach=null;over=false;busy=false;lastPath=null;hist=[];
  G.target=ps.map(function(c){return (c+3)%6});
  sizeC();draw();if(robot())cpuTurn();
}
/* with two devices the colours without a player are moved by the one that made the code */
function robot(){return ST.opp==='net'?G.turn>1&&!!window.DUO&&DUO.host:!isHuman(G.turn)}
function humanIdx(){return ST.opp==='cpu'?(ST.side|0)%players().length:0}
function isHuman(pi){if(ST.opp==='two')return pi<2;if(ST.opp==='net')return pi===NET.side;return pi===humanIdx()}
function mine(){return isHuman(G.turn)}
function sizeC(){}
function pt(h){var f=flipV();return {x:G.ox+h.x*G.u,y:G.oy+(f?16-h.r:h.r)*1.732*G.u}}
function flipV(){return !(ST.opp==='net'&&NET.side===1)}
function moves(from){ // returns map idx -> path array
  var own=G.own,out={},h=H[from],sup=ST.mode==='super';
  DIRS.forEach(function(d){var k=(h.x+d[0])+','+(h.r+d[1]);var j=HM[k];if(j!=null&&own[j]===-1)out[j]=[from,j]});
  var seen={};seen[from]=1;var q=[[from,[from]]];
  while(q.length){var cur=q.shift(),ch=H[cur[0]];
    DIRS.forEach(function(d){
      if(!sup){var m1=HM[(ch.x+d[0])+','+(ch.r+d[1])],m2=HM[(ch.x+2*d[0])+','+(ch.r+2*d[1])];
        if(m1!=null&&m2!=null&&own[m1]!==-1&&own[m2]===-1&&!seen[m2]){seen[m2]=1;var p=cur[1].concat([m2]);out[m2]=p;q.push([m2,p])}}
      else{var k=1,mid=-1;while(true){var a=HM[(ch.x+k*d[0])+','+(ch.r+k*d[1])];if(a==null)break;if(own[a]!==-1&&a!==from){mid=k;break}k++}
        if(mid>0){var ok=true;for(var s2=mid+1;s2<=2*mid;s2++){var b2=HM[(ch.x+s2*d[0])+','+(ch.r+s2*d[1])];if(b2==null||(own[b2]!==-1&&b2!==from)){ok=false;break}}
          if(ok){var L=HM[(ch.x+2*mid*d[0])+','+(ch.r+2*mid*d[1])];if(L!=null&&!seen[L]){seen[L]=1;var p2=cur[1].concat([L]);out[L]=p2;q.push([L,p2])}}}}
    })}
  return out;
}
function tipOf(pi){var t=TIP[G.target[pi]];return t}
function dist(pi,i){var t=tipOf(pi);return hd(H[i].x,H[i].r,t[0],t[1])}
function evalPos(pi,own){var s=0,n=0;for(var i=0;i<H.length;i++)if(own[i]===pi){s+=dist(pi,i);n++}return s}
function atGoal(pi){var tc=CORN[G.target[pi]],n=0,occ=0,need=ST.mode==='race5'?5:G.cnt[pi];tc.forEach(function(i){if(G.own[i]===pi)n++});tc.slice(0,G.cnt[pi]).forEach(function(i){if(G.own[i]!==-1)occ++});return n>=need||(occ>=G.cnt[pi]&&n>0)}
function allMoves(pi,own){var res=[];for(var i=0;i<H.length;i++)if(own[i]===pi){var mv=moves(i);for(var j in mv)res.push({f:i,t:+j,p:mv[j]})}return res}
function cpuPick(pi){
  G.turn=pi;var ms=allMoves(pi,G.own);if(!ms.length)return null;var l=ST.lvl|0||2;
  var base=evalPos(pi,G.own),sc=ms.map(function(m){var d0=dist(pi,m.f),d1=dist(pi,m.t);var s=(d0-d1)*10+(m.p.length-1)*.5;
    // prefer moving the rearmost marble
    s+=d0*.35;
    // stay out of home spread
    if(d1===0)s+=3;return {m:m,s:s+Math.random()*(l===1?25:l===2?1.2:.3)}});
  if(l===3){ // two-ply: subtract opponent's best reply gain on the leading opponent
    sc.sort(function(a,b){return b.s-a.s});sc=sc.slice(0,12);
    sc.forEach(function(x){G.own[x.m.f]=-1;G.own[x.m.t]=pi;var best=0;G.ps.forEach(function(c,oi){if(oi===pi)return;var oms=allMoves(oi,G.own);oms.forEach(function(o){var g=dist(oi,o.f)-dist(oi,o.t);if(g>best)best=g})});x.s-=best*.3;
      var own2=G.own;G.own[x.m.t]=-1;G.own[x.m.f]=pi})}
  sc.sort(function(a,b){return b.s-a.s});return sc[0].m;
}
function doMv(m,remote){
  hist.push({own:G.own.slice(),turn:G.turn});var pi=G.turn;G.own[m.f]=-1;G.own[m.t]=pi;lastPath=m.p;sel=-1;reach=null;
  if(ST.opp==='net'&&!remote&&window.DUO)DUO.sent(null,m);
  if(window.__sfx&&window.__sfx.flick)window.__sfx.flick();
  if(atGoal(pi)){over=true;draw();var hu=ST.opp==='two'?null:isHuman(pi);
    var title=hu===true?'You win! 🎉':hu===false?'You lose':(ST.opp==='cpu'?'':(pi===0?'Player 1':'Player 2'))+' wins! 🏆';
    if(ST.opp!=='cpu'&&G.ps.length>2&&!isHuman(pi))title=CN[G.ps[pi]]+' wins!';
    setTimeout(function(){modal(title,CN[G.ps[pi]]+' filled the goal corner.',[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])},TT.wait(1500));return}
  G.turn=(pi+1)%G.ps.length;draw();
  if(robot())cpuTurn();
}
function cpuTurn(){busy=true;draw();setTimeout(function(){if(over)return;var pi=G.turn,m=cpuPick(pi);busy=false;if(m)doMv(m);else{G.turn=(pi+1)%G.ps.length;draw();if(!isHuman(G.turn))cpuTurn()}},TT.wait(420))}
function draw(){}
function nearest(ev){var r=cvs.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,b=-1,bd=1e9;H.forEach(function(h,i){var p=pt(h),dd=(p.x-x)*(p.x-x)+(p.y-y)*(p.y-y);if(dd<bd){bd=dd;b=i}});return bd<(G.u*1.3)*(G.u*1.3)?b:-1}
$('table').addEventListener('click',function(e){
  if(!G||over||busy||menuOpen||modalOpen||!mine())return;var i=nearest(e);if(i<0)return;
  if(G.own[i]===G.turn){sel=i;reach=moves(i);draw();return}
  if(sel>=0&&reach&&reach[i]){doMv({f:sel,t:i,p:reach[i]});return}
  sel=-1;reach=null;draw();
});
$('bUndo').onclick=function(){if(!hist.length||busy||modalOpen||NET.on)return;var n=1;if(ST.opp==='cpu'){while(hist.length>1&&!isHuman(hist[hist.length-1].turn))hist.pop();n=1}var h=hist.pop();G.own=h.own;G.turn=h.turn;over=false;sel=-1;reach=null;lastPath=null;draw()};
$('bHint').onclick=function(){if(!G||over||busy||!mine())return;var t=G.turn,m=cpuPick(t);G.turn=t;if(!m)return;sel=m.f;reach={};reach[m.t]=m.p;draw();toast('Move the selected marble to the white dot')};
function buildOpts(){
  $('opts').innerHTML=modeList(MODES)+'<h2>Opponent</h2>'+seg('opp','Play against','The computer, or a friend on this device',[['cpu','Computer'],['two','2 players here'],['net','Two devices']])+seg('lvl','Computer level','',[[1,'Easy'],[2,'Medium'],[3,'Hard']])+'<h2>Display</h2>'+
  '<p class="tag" style="margin-top:8px">In 2-player modes you play red at the bottom. In 3, 4 and 6-player modes extra colours are played by the computer (or your friend in “2 players”).</p>';
  netUI();
}
function netUI(){var nb=$('netbox');if(nb)nb.style.display=ST.opp==='net'?'block':'none'}
$('menu').addEventListener('click',function(e){
  if(e.target.closest('.seg[data-k="opp"]'))setTimeout(netUI,0);
  var id=e.target.id;
  if(id==='rcC'||id==='rcJ'){var code=id==='rcC'?Math.random().toString(36).slice(2,6).toUpperCase():($('rc').value||'').toUpperCase();if(code.length<4){$('rcs').textContent='Enter the 4-letter code first.';return}
    $('rc').value=code;$('rcs').textContent='Connecting…';
    netJoin(code,id==='rcC'?0:1,function(mv,ev){if(ev==='peer'){$('rcs').textContent='Friend connected! Tap Play.';return}if(!mv||!G)return;var m=moves(mv.f);if(G.own[mv.f]===G.turn&&m[mv.t]&&G.turn!==NET.side)doMv({f:mv.f,t:mv.t,p:m[mv.t]},true)}).then(function(ok){$('rcs').textContent=ok?'Waiting for your friend… (code '+code+')':'Could not connect. Open this page from the shared link on both devices.'})}
});
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(G){sizeC();draw()}});
buildOpts();

if(location.hash==='#test')window.__T={get G(){return G},H:H,CORN:CORN,newGame:newGame,allMoves:allMoves,cpuPick:cpuPick,doMv:doMv,get over(){return over},MODES:MODES,moves:moves};
(function(){var BXF=false,_fv=window.flipV;window.flipV=function(){return BXF?!_fv():_fv()};
function cpuNext(){if(!over&&robot())cpuTurn()}
window.BXA={name:'chinese',moves:function(){return hist.length},active:function(){return !!G&&!over},myTurn:function(){return !!G&&!over&&!busy&&mine()},canUndo:function(){return !NET.on},cpuMode:function(){return ST.opp==='cpu'},modeName:function(){return String(ST.mode)},
material:function(){if(!G)return '';var p=G.ps.map(function(){return 0});G.own.forEach(function(o,i){if(o>=0&&o<99&&H[i].c===G.target[o])p[o]++});if(ST.opp==='cpu'){var h=humanIdx();return '🎯 '+p[h]+'/'+G.cnt[h]}return '🎯 '+p[0]+'/'+G.cnt[0]+' · '+p[1]+'/'+G.cnt[1]},
snap:function(){return {own:G.own.slice(),turn:G.turn,h:hist.slice(),lp:lastPath}},
restore:function(r){G.own=r.own;G.turn=r.turn;hist=r.h;lastPath=r.lp;over=false;busy=false;sel=-1;reach=null;draw();cpuNext()},
flip:function(){BXF=!BXF;if(G)draw()},
fmt:function(m){return m.p&&m.p.length>2?'jump×'+(m.p.length-1):'step'},
wrap:function(fn){var o=window.doMv;window.doMv=function(m,remote){try{fn(m)}catch(e){}return o.apply(this,arguments)}},
resign:function(){if(!G||over)return;if(ST.opp==='net'&&window.DUO){DUO.resign();return}over=true;draw();var cpu=ST.opp==='cpu';modal(cpu?'You lose':(G.turn===0?'Player 2':'Player 1')+' wins! 🏆','Resigned.',[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])},
serialize:function(){if(!G||over||ST.opp==='net')return null;return {G:G,hist:hist.slice(-40),lp:lastPath,T:{mode:ST.mode,opp:ST.opp,side:ST.side}}},
load:function(d){Object.assign(ST,d.T);saveST();closeModal();G=d.G;hist=d.hist||[];lastPath=d.lp;over=false;busy=false;sel=-1;reach=null;sizeC();draw();cpuNext()}}})();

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
/* ---- Chinese checkers ---- */
(function(){
var D=TT,S=1/15.9,INK=[2,22,3,9,4,10],COL=['#c0121f','#e8801e','#f0b41c','#2f8a3a','#1b55c4','#7a3fae'],sig='',win=null,spec=null,XY=H.map(function(h){return [.5+h.x/2*S,.5+(8-h.r)*.8660254*S]});
function star(){if(spec)return spec;var a=[],tri=[],i,k;for(i=0;i<H.length;i++)[[2,0],[1,1],[-1,1]].forEach(function(d){var j=HM[(H[i].x+d[0])+','+(H[i].r+d[1])];if(j!=null)a.push([i,j])});
  for(k=0;k<6;k++){var l=CORN[k].map(function(i){return XY[i]}),t=l[0],b=l.slice().sort(function(p,q){return Math.hypot(q[0]-t[0],q[1]-t[1])-Math.hypot(p[0]-t[0],p[1]-t[1])}),e1=b[0],e2=b.slice(1).sort(function(p,q){return Math.hypot(q[0]-e1[0],q[1]-e1[1])-Math.hypot(p[0]-e1[0],p[1]-e1[1])}).filter(function(p){return p!==t&&Math.abs(Math.hypot(p[0]-t[0],p[1]-t[1])-Math.hypot(e1[0]-t[0],e1[1]-t[1]))<1e-6})[0],cx=(t[0]+e1[0]+e2[0])/3,cy=(t[1]+e1[1]+e2[1])/3;tri.push([[t,e1,e2].map(function(p){return [D.rd(cx+(p[0]-cx)*1.42),D.rd(cy+(p[1]-cy)*1.42)]}),COL[k]])}
  return spec={t:'star',p:XY.map(function(p){return p.map(D.rd)}),a:a,tri:tri,q:D.rd(S*.33)}}
function near(a,b){return Math.hypot(XY[a][0]-XY[b][0],XY[a][1]-XY[b][1])*15}
function look(quiet){if(!G)return;if(!D.fit(1,false,Math.max(1,G.ps.length-1)))return;var g=D.geo(),f=!flipV();G.u=S*g[2]/2;G.ox=g[0]+g[2]/2;G.oy=g[1]+g[2]/2;var s=[G.own.join(),G.turn,sel,reach&&Object.keys(reach).join(),f,over,busy,g.join(),lastPath&&lastPath.join()].join('|');if(quiet&&s===sig){top();return}sig=s;
  var fresh=!hist.length,lp=lastPath,m=lp?{f:lp[0],t:lp[lp.length-1],key:lp.join()+hist.length}:null,own=G.own.map(function(o){return o===-1?-1:o===99?99:INK[G.ps[o]]}),t=D.track(own,m,fresh,near),was=D.was,r=S*.43,hop=0;D.start();
  own.forEach(function(c,i){if(c===-1)return;var k=t.id[i],e={};if(was[k]!==undefined&&was[k]!==i){if(m&&m.t===i&&was[k]===m.f){hop=lp.length-1;e.w=lp.slice(1).map(function(j){return [XY[j][0],XY[j][1],0,hop>1?280:340]})}else if(fresh)e.d=i%17*24}if(c===99){D.put(k,'disc',6,XY[i][0],XY[i][1],r);D.now[k]=i;return}e.l=.013-r*.42;D.put(k,'marble',c,XY[i][0],XY[i][1],r,e);D.now[k]=i});if(hop)D.busyFor(290*hop+200);
  if(sel>=0)D.mark('s',XY[sel][0],XY[sel][1],r*1.2);if(reach)for(var j in reach)D.mark('d',XY[j][0],XY[j][1],r*.6);if(lp&&lp.length>1)D.mark('l',XY[lp[0]][0],XY[lp[0]][1],r*.8),D.mark('l',XY[m.t][0],XY[m.t][1],r*1.2);
  var x={};if(f)x.u=1;if(over&&win!==null)x.e=[INK[G.ps[win]]];D.send(star(),1,x);top()}
function inGoal(p){var n=0;CORN[G.target[p]].forEach(function(i){if(G.own[i]===p)n++});return n}
function top(){var cpu=ST.opp!=='two',hm=ST.opp==='net'?NET.side:cpu?humanIdx():0,nm=function(p){return cpu?p===hm?'You':ST.opp==='net'&&p<2?'Friend':'Computer':p<2?'Player '+(p+1):'Computer'},l=G.ps.map(function(c,p){return{n:nm(p),t:CN[c],c:COL[c],on:!over&&G.turn===p,won:over&&win===p,me:p===hm,e:inGoal(p)+'/'+G.cnt[p]}});D.players(l.filter(function(p){return !p.me}).concat(l.filter(function(p){return p.me})));
  D.hud([['Mode',(MODES.filter(function(m){return m[0]===ST.mode})[0]||['','Chinese Checkers'])[1]],['Move',Math.floor(hist.length/G.ps.length)+1],['Time',D.clock()]]);if(!over)D.say(mine()&&!busy?(cpu?'Your move':nm(G.turn)+', your move')+(sel>=0?', tap a marked hole':', tap a marble'):ST.opp==='net'&&G.turn<2?'It is your friend\u2019s turn':CN[G.ps[G.turn]]+' is thinking')}
window.sizeC=function(){if(!cvs){cvs=document.createElement('canvas');cvs.id='cv';cvs.width=cvs.height=8;$('table').appendChild(cvs)}cx={}};
window.pt=function(h){var f=flipV();return {x:G.ox+(f?1:-1)*h.x*G.u,y:G.oy+(f?8-h.r:h.r-8)*1.7320508*G.u}};
window.draw=function(){if(!G)return;var b=$('bUndo'),o=!hist.length||busy;if(b.disabled!==o)b.disabled=o;look()};
var d0=window.doMv;window.doMv=function(m){var p=G.turn;win=null;var o=window.atGoal(p);var r=d0.apply(this,arguments);if(over){win=p;sig='';look()}return r};var n0=window.newGame;window.newGame=function(){win=null;lastPath=null;return n0.apply(this,arguments)};
D.look=look;D.boot(function(q){look(q===true)});
})();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
