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

GKEY='checkers';
var MODES=[['american','American Checkers','8×8. Kings move one step. Captures are your choice.'],['casual','Casual','8×8. Captures are optional — relaxed play.'],['russian','Russian','8×8. Flying kings and men can capture backward.'],['brazilian','Brazilian','Russian rules plus the most-pieces rule when captures are forced.'],['pool','Pool','8×8. Men capture backward, kings move one step.'],['intl','International','10×10 board, flying kings, most-pieces rule.'],['giveaway','Giveaway','Forced captures — lose all your pieces to win!'],['race','Race to King','First player to crown a king wins.'],['mini','Mini 6×6','Small board, quick games.'],['under','Underdog','You start with 8 pieces against 12.']];
loadST({mode:'american',opp:'cpu',lvl:2,side:0,room:'',force:'off',fly:'mode',back:'mode',maj:'mode',first:0,hl:true,last:true,theme:'wood',g3:true,view:'seat',think:380,undo:true});
var THM={wood:['#e8d3a6','#6b4423'],green:['#eeeed2','#769656'],blue:['#dee3e6','#8ca2ad'],gray:['#d9d9d9','#6e6e6e'],rose:['#f3d9dc','#b5576a'],night:['#a9b3c9','#2f3b5c'],chess:['#e8d3a6','#a8754a']};
function applyTheme(){}

var R=null,B=null,turn=0,sel=null,seqs=[],prefix=[],over=false,busy=false,last=null,hist=[],pid=0,els={};
function rules(m){
  var d={n:8,fly:false,back:false,force:true,maj:false,mis:false,race:false,hand:false,rows:3};
  if(m==='casual')d.force=false;
  if(m==='russian'){d.fly=true;d.back=true}
  if(m==='brazilian'){d.fly=true;d.back=true;d.maj=true}
  if(m==='pool'){d.back=true}
  if(m==='intl'){d.n=10;d.fly=true;d.back=true;d.maj=true;d.rows=4}
  if(m==='giveaway'){d.mis=true}
  if(m==='race'){d.race=true}
  if(m==='mini'){d.n=6;d.rows=2}
  if(m==='under'){d.hand=true}
  if(ST.force==='on')d.force=true;else if(!d.mis)d.force=false;
  if(ST.fly==='on')d.fly=true;else if(ST.fly==='off')d.fly=false;
  if(ST.back==='on')d.back=true;else if(ST.back==='off')d.back=false;
  if(ST.maj==='on')d.maj=true;else if(ST.maj==='off')d.maj=false;
  d.maj=d.maj&&(d.force||d.mis);
  return d;
}
function newBoard(){
  var n=R.n,b=[];for(var r=0;r<n;r++){b.push(new Array(n).fill(null))}
  for(var r2=0;r2<R.rows;r2++)for(var c=0;c<n;c++)if((r2+c)%2===1){b[r2][c]={s:1,k:false,id:++pid};}
  for(r2=n-R.rows;r2<n;r2++)for(c=0;c<n;c++)if((r2+c)%2===1)b[r2][c]={s:0,k:false,id:++pid};
  if(R.hand){var side=ST.opp==='cpu'?(ST.side|0):0,rm=4;for(r2=n-1;r2>=0&&rm>0;r2--)for(c=0;c<n&&rm>0;c++)if(b[r2][c]&&b[r2][c].s===side){b[r2][c]=null;rm--}}
  return b;
}
var DR=[[-1,-1],[-1,1],[1,-1],[1,1]];
function fw(s){return s===0?-1:1}
function caps(b,r,c,pc,done,path,out,capd){
  var n=R.n,any=false;
  for(var di=0;di<4;di++){var dr=DR[di][0],dc=DR[di][1];
    if(!pc.k&&!R.back&&dr!==fw(pc.s))continue;
    var rr=r+dr,cc=c+dc,ex=null;
    if(R.fly&&pc.k){while(rr>=0&&rr<n&&cc>=0&&cc<n&&!b[rr][cc]){rr+=dr;cc+=dc}
      if(rr<0||rr>=n||cc<0||cc>=n)continue;var q=b[rr][cc];if(!q||q.s===pc.s||done[q.id])continue;
      var lr=rr+dr,lc=cc+dc,lands=[];while(lr>=0&&lr<n&&lc>=0&&lc<n&&(!b[lr][lc]||b[lr][lc].id===pc.id)){lands.push([lr,lc]);lr+=dr;lc+=dc}
      if(!lands.length)continue;any=true;done[q.id]=1;
      lands.forEach(function(L){var np=path.concat([[L[0],L[1]]]),nc=capd.concat([q.id]);var sub=[];caps(b,L[0],L[1],pc,done,np,sub,nc);if(sub.length)sub.forEach(function(x){out.push(x)});else out.push({path:np,caps:nc})});
      delete done[q.id]}
    else{if(rr<0||rr>=n||cc<0||cc>=n)continue;var q2=b[rr][cc];if(!q2||q2.s===pc.s||done[q2.id])continue;var l2r=rr+dr,l2c=cc+dc;
      if(l2r<0||l2r>=n||l2c<0||l2c>=n)continue;if(b[l2r][l2c]&&b[l2r][l2c].id!==pc.id)continue;any=true;done[q2.id]=1;
      var np2=path.concat([[l2r,l2c]]),nc2=capd.concat([q2.id]),promo=!pc.k&&l2r===(pc.s===0?0:n-1);
      var pc2=promo&&!R.fly?null:(promo?{s:pc.s,k:true,id:pc.id}:pc);
      var sub2=[];if(pc2)caps(b,l2r,l2c,pc2,done,np2,sub2,nc2);
      if(sub2.length)sub2.forEach(function(x){out.push(x)});else out.push({path:np2,caps:nc2});
      delete done[q2.id]}
  }
}
function genMoves(b,side){
  var n=R.n,all=[],cs=[],qs=[];
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var p=b[r][c];if(!p||p.s!==side)continue;
    var out=[];caps(b,r,c,p,{},[[r,c]],out,[]);out.forEach(function(x){cs.push({from:[r,c],path:x.path,caps:x.caps,id:p.id})});
    for(var di=0;di<4;di++){var dr=DR[di][0],dc=DR[di][1];if(!p.k&&dr!==fw(side))continue;
      var rr=r+dr,cc=c+dc;while(rr>=0&&rr<n&&cc>=0&&cc<n&&!b[rr][cc]){qs.push({from:[r,c],path:[[r,c],[rr,cc]],caps:[],id:p.id});if(!(R.fly&&p.k))break;rr+=dr;cc+=dc}}}
  if(cs.length&&(R.force||R.mis||R.maj||true)){
    if(R.maj){var mx=0;cs.forEach(function(m){mx=Math.max(mx,m.caps.length)});cs=cs.filter(function(m){return m.caps.length===mx})}
    if(R.force||R.mis)return cs;return cs.concat(qs)}
  return qs;
}
function doMove(b,m){ // mutates b, returns undo info
  var p=b[m.from[0]][m.from[1]],end=m.path[m.path.length-1],u={p:{s:p.s,k:p.k,id:p.id},rem:[],from:m.from,end:end};
  var n=R.n;m.caps.forEach(function(id){for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(b[r][c]&&b[r][c].id===id){u.rem.push([r,c,b[r][c]]);b[r][c]=null}});
  b[m.from[0]][m.from[1]]=null;
  var np={s:p.s,k:p.k,id:p.id};if(!np.k&&end[0]===(p.s===0?0:n-1)){np.k=true;u.crowned=true}
  b[end[0]][end[1]]=np;return u;
}
function undoMove(b,u){b[u.end[0]][u.end[1]]=null;b[u.from[0]][u.from[1]]=u.p;u.rem.forEach(function(x){b[x[0]][x[1]]=x[2]})}
function evalB(b,side){
  var v=0,n=R.n;
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var p=b[r][c];if(!p)continue;var sg=p.s===side?1:-1,x=p.k?(R.fly?300:170):100;
    if(!p.k){var adv=p.s===0?(n-1-r):r;x+=adv*(R.race?30:6)}else x+=(3.5-Math.abs(c-(n-1)/2))*2;
    if(R.race&&p.k)x+=5000;
    v+=sg*x}
  return R.mis?-v:v;
}
function alpha(b,side,d,a,bt,me){
  var ms=genMoves(b,side);
  if(!ms.length)return (side===me?-1:1)*(R.mis?-9000:9000)*1+ (side===me?-d:d);
  if(d===0)return evalB(b,me)*(1);
  var best=side===me?-1e9:1e9;
  for(var i=0;i<ms.length;i++){var u=doMove(b,ms[i]),v;
    if(R.race&&u.crowned)v=(side===me?1:-1)*9000+(side===me?d:-d);else v=alpha(b,1-side,d-1,a,bt,me);
    undoMove(b,u);
    if(side===me){if(v>best)best=v;if(v>a)a=v}else{if(v<best)best=v;if(v<bt)bt=v}
    if(a>=bt)break}
  return best;
}
function aiMove(side){
  var ms=genMoves(B,side);if(!ms.length)return null;var l=ST.lvl|0||2;
  if(l===1&&Math.random()<.4)return ms[Math.floor(Math.random()*ms.length)];
  var d=(l===1?2:l===2?4:R.n===10?5:7),best=null,bv=-1e9,t0=Date.now(),lim=l===3?2200:900;
  ms.sort(function(){return Math.random()-.5});
  for(var dd=2;dd<=d;dd+=1){var cur=null,cv=-1e9,ok=true;
    for(var i=0;i<ms.length;i++){var u=doMove(B,ms[i]),v;
      if(R.race&&u.crowned)v=9000;else v=alpha(B,1-side,dd-1,-1e9,1e9,side);
      undoMove(B,u);if(v>cv){cv=v;cur=ms[i]}
      if(Date.now()-t0>lim*1.5){ok=false;break}}
    if(ok||!best){best=cur;bv=cv}if(!ok||Date.now()-t0>lim)break}
  return best||ms[0];
}
/* ---------- UI ---------- */
function geom(){var d=tdim(),sz=Math.floor(Math.min(d.W-6,d.H-26)/R.n)*R.n;return {sz:sz,cs:sz/R.n,x:Math.floor((d.W-sz)/2),y:22}}
function flipped(){return (ST.opp==='cpu'&&ST.side===1)||(ST.opp==='net'&&NET.side===1)}
function pos(r,c){var g=geom(),f=flipped(),rr=f?R.n-1-r:r,cc=f?R.n-1-c:c;return {x:g.x+cc*g.cs,y:g.y+rr*g.cs}}
function render(){
  var g=geom(),t=$('table'),n=R.n;applyTheme('.q','#e8d3a6','#6b4423');
  var sq=$('sqs');if(!sq){sq=document.createElement('div');sq.id='sqs';t.insertBefore(sq,t.firstChild)}
  sq.style.cssText='position:absolute;left:'+g.x+'px;top:'+g.y+'px;width:'+g.sz+'px;height:'+g.sz+'px;border:3px solid #3a2410;box-sizing:content-box;margin:-3px 0 0 -3px';
  var h='',f=flipped(),tg={};
  var mvs=genMoves(B,turn);var cand=seqs.length?seqs:mvs.filter(function(m){return !sel||m.from[0]===sel[0]&&m.from[1]===sel[1]});
  if(sel)seqs.forEach(function(m){var nx=m.path[prefix.length];if(nx)tg[nx[0]+','+nx[1]]=1});
  var movable={};if(!sel)mvs.forEach(function(m){movable[m.from[0]+','+m.from[1]]=1});
  for(var k=0;k<n*n;k++){var r=Math.floor(k/n),c=k%n,rr=f?n-1-r:r,cc=f?n-1-c:c,dark=(rr+cc)%2===1;
    h+='<div class="q '+(dark?'d':'l')+(tg[rr+','+cc]&&ST.hl?' tg':'')+(sel&&sel[0]===rr&&sel[1]===cc?' sl':'')+(last&&ST.last&&last.some(function(p){return p[0]===rr&&p[1]===cc})?' lm':'')+'" style="width:'+g.cs+'px;height:'+g.cs+'px" data-r="'+rr+'" data-c="'+cc+'"></div>'}
  sq.innerHTML=h;sq.style.display='grid';sq.style.gridTemplateColumns='repeat('+n+',1fr)';
  var seen={};
  for(var r3=0;r3<n;r3++)for(var c3=0;c3<n;c3++){var p=B[r3][c3];if(!p)continue;seen[p.id]=1;var e=els[p.id];
    if(!e){e=document.createElement('div');e.className='pcs';e.dataset.id=p.id;t.appendChild(e);els[p.id]=e}
    var ps=pos(r3,c3);e.className='pcs s'+p.s+(p.k?' k':'')+(movable[r3+','+c3]&&mine()&&ST.hl?' mv':'');e.style.width=e.style.height=(g.cs*.82)+'px';e.style.transform='translate('+(ps.x+g.cs*.09)+'px,'+(ps.y+g.cs*.09)+'px)';e.dataset.r=r3;e.dataset.c=c3;e.textContent=p.k?'♛︎':''}
  Object.keys(els).forEach(function(id){if(!seen[id]){var e2=els[id];e2.style.opacity=0;setTimeout(function(){e2.remove()},300);delete els[id]}});
  var cnt=[0,0];B.forEach(function(row){row.forEach(function(p){if(p)cnt[p.s]++})});
  var nm=function(s){return ST.opp==='cpu'?(s===(ST.side|0)?'You':'Computer'):(s===0?'Player 1':'Player 2')};
  $('hud').innerHTML='<div class="cell"><small>Mode</small><b style="font-size:13px">'+(MODES.filter(function(m){return m[0]===ST.mode})[0]||['','Checkers'])[1]+'</b></div><div class="cell"><small>'+nm(0)+' (red)</small><b>'+cnt[0]+'</b></div><div class="cell"><small>'+nm(1)+' (black)</small><b>'+cnt[1]+'</b></div>';
  if(!over)$('msg').textContent=(busy?'Computer thinking…':nm(turn)+' to move')+(mvs.length&&mvs[0].caps.length&&(R.force||R.mis)?' — you must capture':'');
  $('bUndo').disabled=!hist.length||busy||NET.on;
}
function mine(){if(ST.opp==='cpu')return turn===(ST.side|0);if(ST.opp==='net')return turn===NET.side;return true}
function newGame(){
  if(ST.opp==='net'&&window.DUO&&!DUO.far){DUO.again();return}
  closeModal();R=rules(ST.mode);B=newBoard();turn=(ST.first|0);sel=null;seqs=[];prefix=[];over=false;busy=false;last=null;hist=[];
  $('table').querySelectorAll('.pcs').forEach(function(e){e.remove()});els={};var s=$('sqs');if(s)s.remove();
  render();if(ST.opp==='cpu'&&turn!==(ST.side|0))cpuTurn();
}
function finish(title,sub){over=true;busy=false;render();$('msg').textContent=title;setTimeout(function(){modal(title,sub,[{l:'Play again',p:true,f:newGame},{l:'Menu',f:openMenu}])},TT.wait(1400))}
function resultFor(winner,why){
  var y=ST.opp==='cpu'?(winner===(ST.side|0)):ST.opp==='net'?winner===NET.side:null;
  if(y===true)finish('You win! 🎉',why);else if(y===false)finish('You lose',why);else finish((winner===0?'Player 1':'Player 2')+' wins! 🏆',why);
}
function commit(m,remote){
  hist.push({b:B.map(function(r){return r.map(function(p){return p?{s:p.s,k:p.k,id:p.id}:null})}),t:turn,last:last});
  var u=doMove(B,m);last=[m.from].concat(m.path);sel=null;seqs=[];prefix=[];
  if(ST.opp==='net'&&!remote&&window.DUO)DUO.sent(null,m);
  if(window.__sfx&&window.__sfx.flick)window.__sfx.flick();
  var mover=turn;turn=1-turn;
  if(R.race&&u.crowned){render();resultFor(mover,'Crowned a king first!');return}
  var cnt=[0,0];B.forEach(function(row){row.forEach(function(p){if(p)cnt[p.s]++})});
  var nm=genMoves(B,turn);
  if(R.mis){if(cnt[mover]===0){render();resultFor(mover,'Gave away every piece.');return}if(!nm.length){render();resultFor(turn,'No moves left — that wins in Giveaway.');return}}
  else{if(cnt[turn]===0||!nm.length){render();resultFor(mover,cnt[turn]===0?'Captured every piece.':'The opponent has no moves.');return}}
  render();
  if(ST.opp==='cpu'&&turn!==(ST.side|0))cpuTurn();
}
function cpuTurn(){busy=true;render();setTimeout(function(){if(over)return;var m=aiMove(turn);busy=false;if(m)commit(m)},TT.wait(+ST.think||380))}
$('table').addEventListener('click',function(e){
  if(over||busy||menuOpen||modalOpen||!B||!mine())return;
  var pc=e.target.closest('.pcs'),q=e.target.closest('.q'),r,c;
  if(pc){r=+pc.dataset.r;c=+pc.dataset.c}else if(q){r=+q.dataset.r;c=+q.dataset.c}else return;
  var p=B[r][c];
  if(!sel){if(p&&p.s===turn){var ms=genMoves(B,turn).filter(function(m){return m.from[0]===r&&m.from[1]===c});if(!ms.length){toast(genMoves(B,turn)[0]&&genMoves(B,turn)[0].caps.length&&R.force?'You must make a capture':'That piece can\'t move');return}sel=[r,c];seqs=ms;prefix=[[r,c]];render()}return}
  if(p&&p.s===turn&&prefix.length===1){var ms2=genMoves(B,turn).filter(function(m){return m.from[0]===r&&m.from[1]===c});if(ms2.length){sel=[r,c];seqs=ms2;prefix=[[r,c]];render()}return}
  var nx=seqs.filter(function(m){var x=m.path[prefix.length];return x&&x[0]===r&&x[1]===c});
  if(!nx.length){if(prefix.length===1){sel=null;seqs=[];prefix=[];render()}return}
  prefix=prefix.concat([[r,c]]);seqs=nx;
  var full=nx.filter(function(m){return m.path.length===prefix.length});
  if(full.length){commit(full[0]);return}
  render();
});
$('bUndo').onclick=function(){
  if(!ST.undo){toast('Undo is turned off');return}
  if(!hist.length||busy||modalOpen||NET.on)return;var n=ST.opp==='cpu'&&turn===(ST.side|0)&&hist.length>1?2:1,h;
  for(var i=0;i<n;i++)h=hist.pop();B=h.b;turn=h.t;last=h.last;sel=null;seqs=[];prefix=[];over=false;
  $('table').querySelectorAll('.pcs').forEach(function(e){e.remove()});els={};render();
};
$('bHint').onclick=function(){
  if(over||busy||!mine())return;var l=ST.lvl;ST.lvl=2;var m=aiMove(turn);ST.lvl=l;if(!m)return;
  TT.hint([m.from].concat(m.path.slice(-1)));
};
function buildOpts(){
  $('opts').innerHTML=modeList(MODES)+'<h2>Opponent</h2>'+seg('opp','Play against','The computer, or a friend on this device',[['cpu','Computer'],['two','2 players here'],['net','Two devices']])+seg('lvl','Computer level','',[[1,'Easy'],[2,'Medium'],[3,'Hard']])+seg('side','You play','Against the computer',[[0,'Red'],[1,'Black']])+seg('first','Who moves first','',[[0,'Red'],[1,'Black']])+
  '<h2>Rules</h2>'+seg('force','Forced captures','On: you must jump when you can. Off: any legal move',[['off','Off'],['on','On']])+seg('fly','Flying kings','Kings slide any distance',[['mode','By mode'],['on','On'],['off','Off']])+seg('back','Men capture backward','',[['mode','By mode'],['on','On'],['off','Off']])+seg('maj','Must take most pieces','Only when captures are forced',[['mode','By mode'],['on','On'],['off','Off']])+
  '<h2>Display &amp; play</h2>'+seg('hl','Show moves','Glow movable pieces and targets',[[true,'On'],[false,'Off']])+seg('last','Show last move','',[[true,'On'],[false,'Off']])+seg('theme','Board colours','',[['wood','Wood'],['green','Green'],['blue','Blue'],['gray','Gray'],['rose','Rose'],['night','Night']])+seg('think','Computer speed','Thinking pause',[[150,'Fast'],[380,'Normal'],[900,'Slow']])+seg('undo','Undo','',[[true,'On'],[false,'Off']])+
  '';
  netUI();
}
function netUI(){var nb=$('netbox');if(nb)nb.style.display=ST.opp==='net'?'block':'none'}
$('menu').addEventListener('click',function(e){
  if(e.target.closest('.seg[data-k="opp"]'))setTimeout(netUI,0);
  var id=e.target.id;
  if(id==='rcC'||id==='rcJ'){var code=id==='rcC'?Math.random().toString(36).slice(2,6).toUpperCase():($('rc').value||'').toUpperCase();if(code.length<4){$('rcs').textContent='Enter the 4-letter code first.';return}
    $('rc').value=code;$('rcs').textContent='Connecting…';
    netJoin(code,id==='rcC'?0:1,function(mv,ev){if(ev==='peer'){$('rcs').textContent='Friend connected! Tap Play.';return}if(!mv||!B)return;var ms=genMoves(B,turn).filter(function(m){return m.from[0]===mv.from[0]&&m.from[1]===mv.from[1]&&m.path.length===mv.path.length&&m.path[m.path.length-1][0]===mv.path[mv.path.length-1][0]&&m.path[m.path.length-1][1]===mv.path[mv.path.length-1][1]});if(ms[0]&&turn!==NET.side)commit(ms[0],true)}).then(function(ok){$('rcs').textContent=ok?'Waiting for your friend… (code '+code+')':'Could not connect. Open this page from the shared link on both devices.'})}
});
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=B&&!over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=B&&!over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newGame()}
menuBind();window.addEventListener('resize',function(){if(B){render()}});
buildOpts();

if(location.hash==='#test')window.__T={get B(){return B},get R(){return R},genMoves:genMoves,commit:commit,aiMove:aiMove,newGame:newGame,get turn(){return turn},get over(){return over},MODES:MODES,rules:rules};
if(location.hash==='#test')window.__T={genMoves:function(){return genMoves(B,turn)},setup:function(f){f(B);render()},get B(){return B},setForce:function(v){ST.force=v;R=rules(ST.mode)},R:function(){return R}};
(function(){var BXF=false,_f=window.flipped;window.flipped=function(){return BXF?!_f():_f()};
function rebuild(){$('table').querySelectorAll('.pcs').forEach(function(e){e.remove()});els={};render()}
function cpuNext(){if(ST.opp==='cpu'&&!over&&turn!==(ST.side|0))cpuTurn()}
function sq(p){return String.fromCharCode(97+p[1])+(R.n-p[0])}
window.BXA={name:'checkers',moves:function(){return hist.length},active:function(){return !!B&&!over},myTurn:function(){return !!B&&!over&&!busy&&mine()},canUndo:function(){return !!ST.undo&&!NET.on},cpuMode:function(){return ST.opp==='cpu'},modeName:function(){return String(ST.mode)},
material:function(){if(!B)return '';var c=[0,0],k=[0,0];B.forEach(function(r){r.forEach(function(p){if(p){c[p.s]++;if(p.k)k[p.s]++}})});return '🔴'+c[0]+(k[0]?'♛'+k[0]:'')+' ⚫'+c[1]+(k[1]?'♛'+k[1]:'')},
snap:function(){return {b:B.map(function(r){return r.map(function(p){return p?{s:p.s,k:p.k,id:p.id}:null})}),t:turn,last:last,h:hist.slice()}},
restore:function(r){B=r.b;turn=r.t;last=r.last;hist=r.h;sel=null;seqs=[];prefix=[];over=false;busy=false;rebuild();cpuNext()},
flip:function(){BXF=!BXF;if(B)rebuild()},
fmt:function(m){return sq(m.from)+(m.caps&&m.caps.length?'x':'-')+sq(m.path[m.path.length-1])},
wrap:function(fn){var o=window.commit;window.commit=function(m,remote){try{fn(m)}catch(e){}return o.apply(this,arguments)}},
resign:function(){if(!B||over)return;if(ST.opp==='net'&&window.DUO){DUO.resign();return}if(ST.opp==='cpu')resultFor(1-(ST.side|0),'You resigned.');else resultFor(1-turn,'Resigned.')},
serialize:function(){if(!B||over||ST.opp==='net')return null;return {B:B,turn:turn,hist:hist.slice(-40),last:last,S:{mode:ST.mode,opp:ST.opp,side:ST.side,first:ST.first,force:ST.force,fly:ST.fly,back:ST.back,maj:ST.maj}}},
load:function(d){Object.assign(ST,d.S);saveST();closeModal();R=rules(ST.mode);B=d.B;turn=d.turn;hist=d.hist||[];last=d.last;sel=null;seqs=[];prefix=[];over=false;busy=false;var s=$('sqs');if(s)s.remove();rebuild();cpuNext()}}})();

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
/* ---- checkers ---- */
(function(){
var D=TT,name={},count=[0,0],gone=[],prev={},TH2={wood:['#e8d3a6','#5d2415'],green:['#eeeed2','#5f7f43'],blue:['#dee3e6','#6f8896'],gray:['#d9d9d9','#5c5c5c'],rose:['#f3d9dc','#a54a5d'],night:['#a9b3c9','#2f3b5c'],chess:['#e8d3a6','#8a5a36']},sig='',win=null;
function look(quiet){if(!B||!R)return;if(!D.fit(1,true,1))return;var n=R.n,M=.45/(n+.9),Q=1/(n+.9),r=Q*.41,f=flipped(),X=function(c){return M+(c+.5)*Q},Y=function(r){return M+(r+.5)*Q},g=D.geo();geom.at={x:g[0]+M*g[2],y:g[1]+M*g[2],cs:Q*g[2],sz:n*Q*g[2]};
  var s=JSON.stringify([B,sel,prefix,f,over,busy,turn,g,ST.hl,ST.last,ST.theme,D.hinted]);if(quiet&&s===sig){top();return}sig=s;
  var fresh=!hist.length&&!last,seen={},now={},pt=last&&last.length>1?last:null,was=D.was,moved=null,late={};if(fresh){count=[0,0];name={};gone=[]}D.start();
  B.forEach(function(row,rr){row.forEach(function(p,c){if(!p)return;if(!name[p.id])name[p.id]=p.s+'_'+count[p.s]++;var k=name[p.id];seen[k]=1;now[k]=rr*n+c})});
  gone=gone.filter(function(k){return !seen[k]});Object.keys(prev).forEach(function(k){if(!seen[k]&&gone.indexOf(k)<0&&!fresh)gone.push(k)});
  /* a chain of jumps: one hop for each landing, and every man leaves when it is jumped */
  if(pt)for(var k in now)if(prev[k]!==undefined&&prev[k]!==now[k]&&now[k]===pt[pt.length-1][0]*n+pt[pt.length-1][1]&&prev[k]===pt[0][0]*n+pt[0][1])moved=k;
  if(moved){var way=pt.slice(1);if(way.length&&way[0][0]===pt[0][0]&&way[0][1]===pt[0][1])way.shift();var from=pt[0];way.forEach(function(q,j){var st=Math.max(Math.abs(q[0]-from[0]),1);for(var i=1;i<st;i++)late[(from[0]+(q[0]-from[0])/st*i)*n+from[1]+(q[1]-from[1])/st*i]=150+310*j;from=q});moved={k:moved,w:way}}
  B.forEach(function(row,rr){row.forEach(function(p,c){if(!p)return;var k=name[p.id],e={};if(moved&&moved.k===k)e.w=moved.w.map(function(q){return [X(q[1]),Y(q[0]),0,moved.w.length>1?310:Math.abs(q[0]-prev[k]/n|0)>1?380:300]});else if(was[k]!==undefined&&fresh)e.d=(rr*n+c)%11*26;D.put(k,p.k?'king':'man',p.s?0:2,X(c),Y(rr),r,e);D.now[k]=rr*n+c})});
  var me=f?1:0;[0,1].forEach(function(s){var l=gone.filter(function(k){return +k[0]===1-s});D.shelf(s===me?'me':'op',l,r,R.rows*n/2,function(k,x,y,l){if(f){x=1-x;y=1-y}D.put(k,'man',s?2:0,x,y,r,{z:l,d:prev[k]!==undefined?late[prev[k]]||160:0});D.now[k]=-1})});if(f)D.trays();
  if(moved)D.busyFor(330*moved.w.length+220);prev=now;
  if(last&&ST.last){var a=last[0],b=last[last.length-1];[a,b].forEach(function(q){D.mark('q',X(q[1]),Y(q[0]),Q*.985,Q*.985)})}
  if(!over&&mine()&&!busy){if(sel){D.mark('s',X(sel[1]),Y(sel[0]),r*1.2);prefix.slice(1).forEach(function(q){D.mark('p',X(q[1]),Y(q[0]),Q*.3)});if(ST.hl){var t={};seqs.forEach(function(m){var q=m.path[prefix.length];if(q&&!t[q]){t[q]=1;D.mark('d',X(q[1]),Y(q[0]),Q*.15)}})}}else if(ST.hl){var o={};genMoves(B,turn).forEach(function(m){if(o[m.from])return;o[m.from]=1;D.mark('o',X(m.from[1]),Y(m.from[0]),r*1.17)})}}
  if(D.hinted)D.hinted.forEach(function(q){D.mark('g',X(q[1]),Y(q[0]),Q*.985,Q*.985)});
  var x={};if(f)x.u=1;if(over&&win!==null)x.e=[win?0:2];D.send({t:'checkers',n:n,g:[D.rd(M),D.rd(M),D.rd(Q)],cols:TH2[ST.theme]||TH2.wood},1,x);top()}
function top(){var me=flipped()?1:0,cpu=ST.opp!=='two',sd=ST.opp==='net'?NET.side:ST.side|0,cnt=[0,0],kg=[0,0];B.forEach(function(r){r.forEach(function(p){if(p){cnt[p.s]++;if(p.k)kg[p.s]++}})});var nm=function(s){return cpu?s===sd?'You':ST.opp==='net'?'Friend':'Computer':s?'Black':'Red'},ms=over?[]:genMoves(B,turn),must=ms.length&&ms[0].caps.length&&(R.force||R.mis);
  D.players([1-me,me].map(function(s){return{n:nm(s),t:(cpu?s?'Black':'Red':'')+(kg[s]?(cpu?', ':'')+kg[s]+(kg[s]===1?' king':' kings'):''),c:s?'#1b1b1e':'#c0121f',on:!over&&turn===s,won:over&&win===s,me:s===me,e:cnt[s]}}));
  D.hud([['Mode',(MODES.filter(function(m){return m[0]===ST.mode})[0]||['','Checkers'])[1]],['Move',Math.floor(hist.length/2)+1],['Time',D.clock()]]);if(!over)D.say((cpu?turn===sd?'Your move':ST.opp==='net'?'It is your friend\u2019s turn':'The computer is thinking':nm(turn)+' to move')+(must&&mine()?'. You must capture':''))}
window.geom=function geom(){var a=window.geom.at||{x:0,y:0,cs:40,sz:40*(R?R.n:8)};return a};
var f0=window.resultFor;window.resultFor=function(w){win=w;return f0.apply(this,arguments)};var n0=window.newGame;window.newGame=function(){win=null;last=null;return n0.apply(this,arguments)};
var r0=window.render;window.render=function(){look.pre=true;if(B&&R&&D.fit(1,true,1)){var g=D.geo(),n=R.n,M=.45/(n+.9),Q=1/(n+.9);window.geom.at={x:g[0]+M*g[2],y:g[1]+M*g[2],cs:Q*g[2],sz:n*Q*g[2]}}r0.apply(this,arguments);look()};
D.look=look;D.boot(function(q){if(q!==true&&B&&R){window.render();return}look(q===true)});
})();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
