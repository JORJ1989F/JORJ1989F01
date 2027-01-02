/* Solid things for the word, number, quiz, memory and reflex games. The games and their sets come from PlaySomething! Beta;
   this file keeps the list of what lies where and moves it. The table itself draws it (b3.js, in the parent page).
   One cell is 1 unit: x to the right, y up the page, z towards you. */
(function(){
'use strict';
var W=window,D=document;if(W.B3)return;
var on=false,why='',host=null,area=null,dirty=true,Q=1,cw=0,ch=0,dpr=1,S=60,left=0,topY=0,scn={g:'walnut',k:.36},O={},L={},qm=null,top=1.2,landed=0,P=W.parent;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function mix(a,b,t){return a+(b-a)*t}
function norm(v){var l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function calm(){try{return !!P.stage.calm}catch(e){return false}}

/* ---- shapes ---- */
var SH={};
function geo(k,v,ix,st,at,un){var hi=0;if(st===24)for(var i=2;i<v.length;i+=6)if(v[i]>hi)hi=v[i];return SH[k]={n:ix.length,un:un||1,v:v,ix:ix,st:st,at:at,hi:hi}}
function shapes(){
 /* the block */
 [['b',7],['d',15]].forEach(function(q){var M=q[1],v=[],ix=[],n=(M+1)*4,i,k,pr=[[0,1,0],[1,1,0]];for(i=1;i<=5;i++){var a=i/5*Math.PI/2;pr.push([1,Math.cos(a),Math.sin(a)])}
  pr.forEach(function(p){[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]].forEach(function(c){for(k=0;k<=M;k++){var t=(c[2]+k/M*90)*Math.PI/180;v.push(c[0],c[1],Math.cos(t),Math.sin(t),p[0],p[1],p[2])}})});
  for(k=0;k<pr.length-1;k++)for(i=0;i<n;i++){var j=(i+1)%n;ix.push(k*n+i,k*n+j,k*n+n+i,k*n+j,k*n+n+j,k*n+n+i)}var c=v.length/7,b=(pr.length-1)*n;v.push(0,0,0,0,1,0,1);for(i=0;i<n;i++)ix.push(c,b+i,b+(i+1)%n);
  /* an underside, for things lying on their side or turning over */
  var e=v.length/7;for(i=0;i<n;i++){v.push(v[i*7],v[i*7+1],v[i*7+2],v[i*7+3],0,1,0)}v.push(0,0,0,0,0,0,-.0001);for(i=0;i<n;i++)ix.push(e+n,e+(i+1)%n,e+i);
  geo(q[0],new Float32Array(v),new Uint16Array(ix),28,[[4,0],[3,16]])});
 var A=40,B=24,v=[],ix=[],i,j;for(j=0;j<=B;j++)for(i=0;i<=A;i++){var t=Math.PI*j/B,f=2*Math.PI*i/A,x=Math.sin(t)*Math.cos(f),y=Math.sin(t)*Math.sin(f),z=Math.cos(t);v.push(x,y,z,x,y,z)}for(j=0;j<B;j++)for(i=0;i<A;i++){var a=j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,a+1,b,b+1)}
 geo('s',new Float32Array(v),new Uint16Array(ix),24,[[3,0],[3,12]]);SH.s.ball=1;if(qm)queen(qm)}
/* other shapes.  lathe: turned from a profile of [radius, height]; prism: the same with flat sides; quads: any flat faces */
function mesh(k,v,ix){var o=geo(k,new Float32Array(v),new Uint16Array(ix),24,[[3,0],[3,12]]);o.ball=1;o.cut=1;return o}
function lathe(k,p,N){N=N||36;var v=[],ix=[],S=[],i,j;for(i=0;i<p.length-1;i++){var dx=p[i+1][0]-p[i][0],dz=p[i+1][1]-p[i][1],l=Math.hypot(dx,dz)||1;S.push([dz/l,-dx/l])}function nm(a,b){if(!b||a[0]*b[0]+a[1]*b[1]<.78)return a;var x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z);return[x/l,z/l]}
 for(i=0;i<S.length;i++)[[p[i],nm(S[i],S[i-1])],[p[i+1],nm(S[i],S[i+1])]].forEach(function(q){for(j=0;j<=N;j++){var a=2*Math.PI*j/N,c=Math.cos(a),s=Math.sin(a);v.push(q[0][0]*c,q[0][0]*s,q[0][1],q[1][0]*c,q[1][0]*s,q[1][1])}});
 for(i=0;i<S.length;i++)for(j=0;j<N;j++){var a=i*2*(N+1)+j,b=a+N+1;ix.push(a,a+1,b,a+1,b+1,b)}return mesh(k,v,ix)}
function quads(k,Q){var v=[],ix=[];Q.forEach(function(q){var a=q[0],n=norm(cross([q[1][0]-a[0],q[1][1]-a[1],q[1][2]-a[2]],[q[2][0]-a[0],q[2][1]-a[1],q[2][2]-a[2]])),b=v.length/6;q.forEach(function(p){v.push(p[0],p[1],p[2],n[0],n[1],n[2])});for(var i=1;i<q.length-1;i++)ix.push(b,b+i,b+i+1)});return mesh(k,v,ix)}
function prism(k,n,p,rot){var Q=[],i,j;function at(r,z,j){var a=rot+2*Math.PI*j/n;return[r*Math.cos(a),r*Math.sin(a),z]}for(j=0;j<n;j++)for(i=0;i<p.length-1;i++)Q.push([at(p[i][0],p[i][1],j),at(p[i][0],p[i][1],j+1),at(p[i+1][0],p[i+1][1],j+1),at(p[i+1][0],p[i+1][1],j)]);var t=[],e=p[p.length-1];if(e[0]>.001){for(j=0;j<n;j++)t.push(at(e[0],e[1],j));Q.push(t)}return quads(k,Q)}
var GP=[[1,0],[1,.30],[.975,.345],[.93,.36]];
var MAKE={
 pawn:function(k){lathe(k,[[0,0],[.40,0],[.42,.03],[.42,.09],[.38,.13],[.33,.15],[.33,.18],[.27,.23],[.19,.32],[.145,.44],[.13,.56],[.135,.60],[.235,.625],[.245,.655],[.20,.685],[.15,.70],[.19,.745],[.222,.80],[.23,.865],[.215,.93],[.17,.985],[.10,1.02],[0,1.032]])},
 man:function(k){lathe(k,[[0,0],[.47,0],[.495,.025],[.5,.06],[.5,.15],[.485,.185],[.45,.20],[.405,.20],[.39,.18],[.365,.18],[.35,.20],[.265,.20],[.245,.175],[.215,.175],[.195,.195],[.10,.205],[0,.208]],48)},
 cup:function(k){lathe(k,[[0,0],[.5,0],[.5,.05],[.47,.08],[0,.08]])},
 /* leather dice cup standing on its mouth, and a counter bell */
 dcup:function(k){lathe(k,[[0,0],[.485,0],[.50,.02],[.50,.07],[.475,.085],[.455,.40],[.425,.82],[.42,.88],[.385,.93],[.36,.93],[.35,.90],[0,.895]],44)},
 bell:function(k){lathe(k,[[0,0],[.5,0],[.505,.03],[.47,.06],[.46,.16],[.42,.30],[.33,.44],[.20,.53],[.07,.565],[.06,.60],[0,.605]],44)},
 con:function(k){lathe(k,[[.5,0],[.03,.96],[0,1]],24)},
 cyl:function(k){lathe(k,[[0,0],[.47,0],[.5,.03],[.5,.97],[.47,1],[0,1]],30)},
 hat:function(k){lathe(k,[[0,0],[.5,0],[.52,.03],[.5,.07],[.33,.10],[.30,.16],[.30,.62],[.33,.70],[.31,.73],[0,.73]],36)},
 roc:function(k){lathe(k,[[0,0],[.15,0],[.17,.05],[.12,.08],[.20,.16],[.25,.34],[.25,.50],[.20,.70],[.12,.86],[.04,.97],[0,1]],30)},
 tor:function(k){torus(k,.36,.125,44,18)},rng:function(k){torus(k,.5,.030,56,10)},rim:function(k){torus(k,.445,.055,60,14)},
 hx:function(k){prism(k,6,[[.98,0],[.98,.17],[.93,.225],[.88,.24]],Math.PI/6)},
 /* a piece of a wheel, pointing up the page: w24, w37 and w54 make a full turn with that many */
 w24:function(k){wedge(k,24,.40)},w37:function(k){wedge(k,37,.62)},w54:function(k){wedge(k,54,.48)},
 /* a roulette bowl with its ball track, and the raised middle of the wheel */
 bowl:function(k){lathe(k,[[.5,0],[.5,.125],[.492,.142],[.478,.148],[.462,.142],[.452,.120],[.425,.085],[.402,.060],[.390,.030],[.388,.004],[0,.004]],72)},
 dish:function(k){lathe(k,[[.5,.02],[.49,.045],[.44,.052],[.36,.060],[.25,.085],[.15,.125],[.12,.135],[0,.137]],60)},
 /* a star with a ridge along every point, and a cut stone lying on its table */
 star:function(k){var Q=[],i,p=[];for(i=0;i<10;i++){var a=Math.PI/2+i*Math.PI/5,r=i%2?.42:1;p.push([r*Math.cos(a),r*Math.sin(a)])}for(i=0;i<10;i++){var q=p[i],s=p[(i+1)%10];Q.push([[q[0],q[1],0],[s[0],s[1],0],[s[0],s[1],.14],[q[0],q[1],.14]]);Q.push([[q[0],q[1],.14],[s[0],s[1],.14],[0,0,.46]])}quads(k,Q)},
 gem:function(k){prism(k,8,[[.55,0],[1,.42],[1,.50],[.62,.72]],Math.PI/8)},
 /* flat shapes with three to twelve sides, a needle, a gear, a piece of cloth in the wind */
 g3:function(k){prism(k,3,GP,Math.PI/2)},g4:function(k){prism(k,4,GP,Math.PI/2)},g5:function(k){prism(k,5,GP,Math.PI/2)},g6:function(k){prism(k,6,GP,Math.PI/2)},g7:function(k){prism(k,7,GP,Math.PI/2)},g8:function(k){prism(k,8,GP,Math.PI/8)},g9:function(k){prism(k,9,GP,Math.PI/2)},g10:function(k){prism(k,10,GP,Math.PI/2)},
 ndl:function(k){quads(k,[[[-.5,0,.0],[.5,0,.0],[0,0,.5]],[[-.5,0,0],[0,0,.5],[0,1,.12],[0,1,0]],[[.5,0,0],[0,1,0],[0,1,.12],[0,0,.5]]])},
 gear:function(k){var Q=[],p=[],n=14,i;for(i=0;i<n;i++)[[.0,.80],[.22,.80],[.34,1],[.66,1],[.78,.80]].forEach(function(q){var a=2*Math.PI*(i+q[0])/n;p.push([q[1]*Math.cos(a),q[1]*Math.sin(a)])});for(i=0;i<p.length;i++){var a=p[i],b=p[(i+1)%p.length];Q.push([[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],.26],[a[0],a[1],.26]]);Q.push([[a[0],a[1],.26],[b[0],b[1],.26],[b[0]*.6,b[1]*.6,.30],[a[0]*.6,a[1]*.6,.30]]);Q.push([[a[0]*.6,a[1]*.6,.30],[b[0]*.6,b[1]*.6,.30],[0,0,.30]])}quads(k,Q)},
 clo:function(k){var v=[],ix=[],A=48,N=10,i,j;function z(x,y){return .085+.055*Math.sin(x*11.5+y*2.2)*(.35+.65*(x+.5))+.018*Math.sin(x*23+y*5)}for(j=0;j<=N;j++)for(i=0;i<=A;i++){var x=i/A-.5,y=(j/N-.5),e=.004,a=(z(x+e,y)-z(x-e,y))/(2*e),b=(z(x,y+e)-z(x,y-e))/(2*e),l=Math.hypot(a,b,1);v.push(x,y,z(x,y),-a/l,-b/l,1/l)}for(j=0;j<N;j++)for(i=0;i<A;i++){var p=j*(A+1)+i;ix.push(p,p+1,p+A+2,p,p+A+2,p+A+1)}mesh(k,v,ix)},
 hxb:function(k){prism(k,6,[[.985,0],[.985,.05],[.95,.07]],Math.PI/6)},
 hou:function(k){var a=.5,b=.42,h=.46,t=.86,e=.05;quads(k,[[[-a,-b,0],[a,-b,0],[a,-b,h],[-a,-b,h]],[[a,-b,0],[a,b,0],[a,b,h],[a,0,t],[a,-b,h]],[[a,b,0],[-a,b,0],[-a,b,h],[a,b,h]],[[-a,b,0],[-a,-b,0],[-a,-b,h],[-a,0,t],[-a,b,h]],[[-a-e,-b-e,h-.05],[a+e,-b-e,h-.05],[a+e,0,t+.03],[-a-e,0,t+.03]],[[a+e,b+e,h-.05],[-a-e,b+e,h-.05],[-a-e,0,t+.03],[a+e,0,t+.03]]])},
 /* one cell of a plate with a round hole */
 cel:function(k){var v=[],ix=[],N=56,R=.405,z=.20,j;function row(f,n){for(j=0;j<=N;j++){var a=2*Math.PI*j/N,c=Math.cos(a),s=Math.sin(a),p=f(c,s),q=n(c,s);v.push(p[0],p[1],p[2],q[0],q[1],q[2])}}var up=function(){return[0,0,1]};
  row(function(c,s){var m=.5/Math.max(Math.abs(c),Math.abs(s));return[c*m,s*m,z]},up);row(function(c,s){return[c*(R+.045),s*(R+.045),z]},up);row(function(c,s){return[c*(R+.045),s*(R+.045),z]},function(c,s){return[-c*.35,-s*.35,.93]});row(function(c,s){return[c*(R+.008),s*(R+.008),z-.035]},function(c,s){return[-c*.85,-s*.85,.5]});row(function(c,s){return[c*(R+.008),s*(R+.008),z-.035]},function(c,s){return[-c,-s,0]});row(function(c,s){return[c*R,s*R,0]},function(c,s){return[-c,-s,0]});
  [0,2,4].forEach(function(r){for(j=0;j<N;j++){var a=r*(N+1)+j,b=a+N+1;ix.push(a,a+1,b,a+1,b+1,b)}});mesh(k,v,ix)}};
/* a slice of a round cake: p7 is a seventh of it, pointing up the page */
for(var pn=2;pn<=60;pn++)(function(n){MAKE['p'+n]=function(k){wedge(k,n,.02)}})(pn);
function wedge(k,n,r0,h){var v=[],ix=[],M=Math.max(2,Math.ceil(72/n)),g=Math.PI/n*.985,i;function at(r,a,z,x,y,w){v.push(r*Math.sin(a),r*Math.cos(a),z,x,y,w);return v.length/6-1}
 for(i=0;i<=M;i++){var a=-g+2*g*i/M;at(r0,a,1,0,0,1);at(1,a,1,0,0,1);at(1,a,1,Math.sin(a),Math.cos(a),0);at(1,a,0,Math.sin(a),Math.cos(a),0)}for(i=0;i<M;i++){var b=i*4;ix.push(b,b+4,b+1,b+1,b+4,b+5,b+2,b+6,b+3,b+3,b+6,b+7)}
 [-1,1].forEach(function(s){var a=s*g,x=s*Math.cos(a),y=-s*Math.sin(a),b=at(r0,a,0,x,y,0);at(1,a,0,x,y,0);at(1,a,1,x,y,0);at(r0,a,1,x,y,0);ix.push(b,b+1,b+2,b,b+2,b+3)});return mesh(k,v,ix)}
function torus(k,R,r,A,B){var v=[],ix=[],i,j;for(i=0;i<=A;i++)for(j=0;j<=B;j++){var a=2*Math.PI*i/A,b=2*Math.PI*j/B,c=Math.cos(b),n=[Math.cos(a)*c,Math.sin(a)*c,Math.sin(b)];v.push(Math.cos(a)*R+n[0]*r,Math.sin(a)*R+n[1]*r,n[2]*r+r,n[0],n[1],n[2])}for(i=0;i<A;i++)for(j=0;j<B;j++){var p=i*(B+1)+j,q=p+B+1;ix.push(p,q,p+1,q,q+1,p+1)}return mesh(k,v,ix)}
/* ------------------------------------------------ lettering: every word, number or mark is drawn once and pressed into the tiles that use it */
var TX={c:null,q:null,n:0,ids:{},cell:0,gx:0,gy:0,dirty:false,seen:{}};
function atlas(again){if(!again&&TX.cell)return;var z=clamp(Math.ceil(S*dpr*Q*.95*(scn.tx||1)/32)*32,64,scn.tx>1?448:320),max=4096,g=Math.min(16,Math.floor(max/z));TX.cell=z;TX.gx=g;TX.gy=Math.min(z<=128?16:z<=192?11:8,Math.floor(max/z));TX.c=TX.c||D.createElement('canvas');TX.c.width=z*TX.gx;TX.c.height=z*TX.gy;TX.q=TX.c.getContext('2d',{willReadFrequently:true});TX.n=0;TX.ids={};TX.dirty=true}
function letter(t,font,col,fn){var k=t+'|'+font+'|'+col,i=TX.ids[k];if(i!=null)return i;if(TX.n>=TX.gx*TX.gy){TX.n=0;TX.ids={};TX.q.clearRect(0,0,TX.c.width,TX.c.height);TX.again=true}i=TX.ids[k]=TX.n++;var z=TX.cell,x=(i%TX.gx)*z,y=Math.floor(i/TX.gx)*z,q=TX.q;q.save();q.beginPath();q.rect(x,y,z,z);q.clip();q.clearRect(x,y,z,z);q.translate(x+z/2,y+z/2);q.scale(z/100,z/100);q.fillStyle=q.strokeStyle=col;q.lineCap=q.lineJoin='round';q.textAlign='center';q.textBaseline='alphabetic';
 if(fn)fn(q,t);else{var f=FONTS[font]||FONTS.num,s=f[1];q.font=f[0].replace('$',s);var w=q.measureText(t).width,mw=f[2]||88;if(w>mw){s*=mw/w;q.font=f[0].replace('$',s)}var m=q.measureText(t);q.fillText(t,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}q.restore();TX.dirty=true;return i}
var FONTS={num:['700 $px Rokkitt,Georgia,serif',98],let:['700 $px Rokkitt,Georgia,serif',98],sans:['700 $px Rokkitt,Georgia,serif',94]};
function wx(px){return(px-cw/2)/S}function wy(py){return(ch/2-py)/S}

/* ------------------------------------------------ things on the table */
var DEF={x:0,y:0,z:0,t:0,w:1,d:1,h:.2,R:.1,r:.03,tp:0,ax:0,m:0,c:[.5,.5,.5],s:0,l:null,ls:.8,g:0,p:0,p2:0,a:0,flat:0,o:1,rx:0,ox:0,oy:0,sh:'b'};
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return((h>>>0)%9973)/9973}
/* list: [{k: name, ...DEF}].  Things keep their identity by name and glide to where they are now wanted.
   in: drop, pop, none   out: pop, lift, none   hop: how high to jump when moved   turn: roll over when colour or letter changes   em: [r,g,b,reach] light given off */
var SG='';function set(list,o){o=o||{};var sg=JSON.stringify(list);if(sg===SG&&!o.still&&list.length&&O[list[0].k]&&!O[list[0].k].gone)return;SG=sg;var seen={},now=calm(),n=0;list.forEach(function(t){seen[t.k]=1;var q=O[t.k];if(!q){q=O[t.k]={k:t.k,v:{},born:1};for(var k in DEF)q.v[k]=k==='c'?(t.c||DEF.c).slice():t[k]!==undefined?t[k]:DEF[k];if(q.v.s===0)q.v.s=hash(t.k);if(t.from&&!now)for(k in t.from)q.v[k]=t.from[k];q.fx=null;if(!now&&!o.still){var w=(t.wait!=null?t.wait:Math.min(.5,(n++)*(o.gap==null?.006:o.gap)));if(t.in==='drop')q.fx={k:'drop',t:-w,d:.34,h:t.fall||2.2};else if(t.in==='pop')q.fx={k:'pop',t:-w,d:.24};else if(t.in==='rise')q.fx={k:'rise',t:-w,d:.30};else if(t.in==='fall')q.fx={k:'fall',t:-w,d:Math.sqrt((t.top-t.y)/26),h:t.top-t.y};else if(t.in==='roll')q.fx={k:'roll',t:-w,d:.76,s:(hash(t.k+w)-.5)*3}}}
  else if(q.gone){q.gone=0;q.fx=null;q.hide=false}
  var T=q.T,was=T;q.T=T={};for(k in DEF)T[k]=t[k]!==undefined?t[k]:k==='s'?q.v.s:DEF[k];if(!T.s)T.s=q.v.s;q.em=t.em||null;q.sh=T.sh;q.rate=t.rate||13;q.mv=t.in==='drop';q.out=t.out;q.to=t.to;
  if(was&&!now&&!o.still){var mv=Math.hypot(T.x-was.x,T.y-was.y);if(mv>.05&&!q.dr){if(t.way)q.fx={k:'way',i:0,t:-(t.wait||0),d:t.way[0][4],w:t.way,x:q.v.x,y:q.v.y,z:q.v.z};else if(t.path||t.hop!=null||t.slide)q.fx={k:'go',t:-(t.wait||0),d:t.dur||Math.min(.5,.17+mv*.045),x:q.v.x,y:q.v.y,z:q.v.z,h:t.hop||0}}
   if(t.turn&&(T.l!==was.l||T.c.join()!==was.c.join()||T.m!==was.m)&&!q.fx)q.fx={k:'turn',t:-(t.wait||0),d:.32,sw:0,o:{c:q.v.c.slice(),l:was.l,m:was.m,ls:was.ls}}}
  if(t.roll!=null&&q.rl!==t.roll){if(q.rl!=null&&!now&&!o.still)q.fx={k:'roll',t:-(t.wait||0),d:.76,s:(hash(t.k+t.roll)-.5)*3};q.rl=t.roll}
  /* spin: lift, turn and set down, however many parts share the same centre */
  if(t.spin&&!now&&!o.still){var t0=was?was.t:t.t0;if(t0!=null&&Math.abs(t0-T.t)>.01)q.sp={a:was?q.v.t:t0,v:was?q.v.t:t0,t:-(t.sw||0),d:t.spin}}
  if(now||o.still){q.fx=null;q.sp=null;q.hide=false;for(k in DEF)q.v[k]=k==='c'?T.c.slice():T[k]}
  if(q.fx&&q.fx.k==='turn')return;q.v.l=T.l;q.v.m=T.m;q.v.ls=T.ls;q.v.p=T.p;q.v.p2=T.p2;q.v.a=T.a;q.v.ax=T.ax;q.v.ox=T.ox;q.v.oy=T.oy;q.v.sh=T.sh;q.v.flat=T.flat});
 for(var k in O)if(!seen[k]&&!O[k].gone){var q=O[k];if(now||o.still||!q.out||q.out==='none')delete O[k];else{q.gone=1;if(q.out==='to'){var e=typeof q.to==='function'?q.to():q.to;if(!e){delete O[k];continue}for(var j in e)q.T[j]=e[j];q.fx={k:'to',t:0,d:e.dur||.15,a:Object.assign({},q.v)}}else q.fx={k:q.out==='lift'?'lift':'out',t:-(q.owait||0),d:q.out==='lift'?.42:.18}}}
 stir()}
var GL=['x','y','z','t','w','d','h','R','r','tp','g','o','rx'];
function step(dt){var live=false,k,i,q,v,T,f,u;var e;for(k in O){q=O[k];v=q.v;T=q.T;q.dz=0;q.dy=0;q.dx=0;q.rt=0;q.sc=1;q.rx=0;q.sz=0;f=q.fx;if(!f)q.hide=false;
  if(q.sp){var sp=q.sp;live=true;sp.t+=dt;u=clamp(sp.t/sp.d,0,1);v.t=sp.v=mix(sp.a,T.t,u*u*(3-2*u));q.sz=Math.pow(Math.sin(u*Math.PI),.7)*.42;if(u>=1)q.sp=null}
  if(f){live=true;f.t+=dt;if(f.t<0){q.hide=f.k==='drop'||f.k==='pop'||f.k==='rise'||f.k==='fall';if(f.k!=='turn'&&f.k!=='go'&&f.k!=='hop'&&f.k!=='way'&&f.k!=='roll'){for(i=0;i<GL.length;i++)v[GL[i]]=T[GL[i]];v.c=T.c.slice()}if(q.sp)v.t=q.sp.v;continue}q.hide=false;u=clamp(f.t/f.d,0,1);
   if(f.k==='drop'){q.dz=f.h*(1-u*u);if(u>=1){q.fx={k:'set',t:0,d:.14};landed++}}
   else if(f.k==='fall'){q.dy=f.h*(1-u*u);if(u>=1){q.fx={k:'bnc',t:0,d:.30,h:f.h*.07};landed++}}
   else if(f.k==='bnc'){q.dy=f.h*4*u*(1-u);if(u>=1)q.fx=null}
   else if(f.k==='roll'){e=(1-u)*(1-u);var sz=Math.max(.5,v.w);q.dz=Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*1.45*sz;q.rx=e*-9.4247;q.rt=e*(f.s||0);var dl=e*2.1*sz;q.dx=Math.sin(T.t+q.rt)*dl;q.dy=-Math.cos(T.t+q.rt)*dl;if(u>=1)q.fx=null}
   else if(f.k==='set'){q.dz=Math.sin(u*Math.PI)*.05*(1-u);if(u>=1)q.fx=null}
   else if(f.k==='pop'){q.sc=u<1?1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2):1;if(u>=1)q.fx=null}
   else if(f.k==='rise'){q.dz=-(1-u)*(1-u)*(T.h+.02);if(u>=1)q.fx=null}
   else if(f.k==='hop'){q.dz=Math.sin(u*Math.PI)*f.h;if(u>=1)q.fx=null}
   else if(f.k==='to'){e=1-(1-u)*(1-u);for(i=0;i<GL.length;i++)v[GL[i]]=mix(f.a[GL[i]],T[GL[i]],e);if(u>=1){delete O[k];continue}}
   else if(f.k==='out'){q.sc=1-u*u;if(u>=1){delete O[k];continue}}
   else if(f.k==='lift'){q.dz=u*u*3.2;q.sc=1-.75*u*u;q.rx=u*.9;if(u>=1){delete O[k];continue}}
   else if(f.k==='go'){e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;v.x=mix(f.x,T.x,e);v.y=mix(f.y,T.y,e);v.z=mix(f.z,T.z,e);q.dz=f.h*4*u*(1-u);if(u>=1){q.fx=null;v.x=T.x;v.y=T.y;v.z=T.z;landed++}}
   else if(f.k==='way'){var wq=f.w[f.i];e=u*u*(3-2*u);v.x=mix(f.x,wq[0],e);v.y=mix(f.y,wq[1],e);v.z=mix(f.z,wq[2],e);q.dz=wq[3]*4*u*(1-u);if(u>=1){f.i++;f.x=v.x;f.y=v.y;f.z=v.z;f.t=0;if(f.i>=f.w.length)q.fx=null;else f.d=f.w[f.i][4]}}
   else if(f.k==='turn'){q.dz=Math.sin(u*Math.PI)*.42*Math.max(v.w,v.d);if(u<.5)q.rx=-u*Math.PI;else{q.rx=(1-u)*Math.PI;if(!f.sw){f.sw=1;v.c=T.c.slice();v.l=T.l;v.m=T.m;v.ls=T.ls;v.p=T.p;v.p2=T.p2;v.a=T.a;v.flat=T.flat}}if(u>=1){q.fx=null;landed++}}}
  if(q.gone)continue;var a=1-Math.exp(-dt*q.rate),mvg=q.fx&&(q.fx.k==='go'||q.fx.k==='way');for(i=0;i<GL.length;i++){var g=GL[i];if(mvg&&i<3||i===3&&q.sp)continue;var dd=T[g]-v[g];if(Math.abs(dd)>.0015){v[g]+=dd*a;live=true}else v[g]=T[g]}
  if(!(q.fx&&q.fx.k==='turn'))for(i=0;i<3;i++){dd=T.c[i]-v.c[i];if(Math.abs(dd)>.002){v.c[i]+=dd*a;live=true}else v.c[i]=T.c[i]}
  if(q.pr){q.pr=Math.max(0,q.pr-dt*5);q.dz-=Math.sin(q.pr*Math.PI)*.10*Math.min(1,v.h*3);live=true}}
 return live}
/* solved: a wave runs through the pieces */
function wave(){if(calm())return;var x=1e9,y=-1e9,k,v;for(k in O){v=O[k].v;if(O[k].mv){x=Math.min(x,v.x);y=Math.max(y,v.y)}}for(k in O){v=O[k].v;if(O[k].mv&&!O[k].fx&&!O[k].gone)O[k].fx={k:'hop',t:-.045*Math.hypot(v.x-x,v.y-y),d:.42,h:.55}}stir()}
/* a tap pushes the piece down for a moment */
function press(k){if(O[k]&&!calm()){O[k].pr=1;stir()}}
function fill(deep){L={b:[],d:[],s:[],q:[],B:[],D:[],S:[]};top=.6;var G=[],cs,sn,hair=0;for(var k in O){var q=O[k],v=q.v;hair+=4e-5;if(q.hide||q.sc<=.01||v.o<.01)continue;var ball=q.sh!=='b'&&q.sh!=='d',s=q.sc*v.o,z=v.z+q.dz+(q.sz||0)+hair,li=v.l==null?-1:typeof v.l==='object'?letter(v.l.t,v.l.f,v.l.c,v.l.fn):letter(v.l,'num','#1a1512');
  var vt=v.t+(q.rt||0);cs=Math.cos(vt);sn=Math.sin(vt);if(!SH[q.sh]&&MAKE[q.sh])MAKE[q.sh](q.sh);var kk=v.a>.01?(q.sh==='s'?'S':q.sh==='d'?'D':'B'):SH[q.sh]?q.sh:'b',l=L[kk]||(L[kk]=[]);l.push(v.x+(q.dx||0)+(v.ox*cs-v.oy*sn)*s,v.y+(q.dy||0)+(v.ox*sn+v.oy*cs)*s,z,vt,v.w*s,v.d*s,v.h*(ball?1:s),v.R*s,v.r*s,v.tp,v.ax,v.m,v.c[0],v.c[1],v.c[2],v.s,li,v.ls,v.g,q.rx+v.rx,v.p,v.p2,v.a,v.flat,(ball?v.z+v.w*(SH[q.sh]?SH[q.sh].hi:1)*(v.r<0?v.h:1):v.z+v.h),0,0,0);top=Math.max(top,z+(q.sh==='q'?1.5*v.w:ball?v.w*1.05*(v.r<0?Math.max(.3,v.h):1):v.h)+.05);
  if(q.em&&v.o>.01)G.push(v.x,v.y,q.em[3],0,q.em[0]*v.o,q.em[1]*v.o,q.em[2]*v.o,0);if(v.g>.05&&v.m!==9&&v.m!==10&&v.m!==22)G.push(v.x,v.y,.62*Math.max(v.w,.6),0,.42*v.g,.24*v.g,.05*v.g,0)}
 if(TX.again){TX.again=false;if(!deep)return fill(1)}if(TX.dirty){TX.dirty=false;TX.v=(TX.v||0)+1}
 return G}

/* ---- what the table asks for on every frame ---- */
function stir(){dirty=true}
function size(){if(!on||!area)return false;var r=area.getBoundingClientRect(),a=r.width,b=r.height,d=P.stage.blockPx?P.stage.blockPx():1;if(!a||!b)return false;left=r.left;topY=r.top;if(Math.abs(a-cw)<.5&&Math.abs(b-ch)<.5&&d===dpr)return false;var big=Math.abs(d-dpr)>.2;cw=a;ch=b;dpr=d;if(big)atlas(true);stir();return true}
var R={};function frame(dt){if(!on)return null;if(size()&&API.ready)API.ready();landed=0;var live=step(Math.min(.1,dt));if(!live&&!dirty)return null;dirty=live;R.G=fill();R.L=L;R.S=S;R.w=cw;R.h=ch;R.left=left;R.top=topY;R.high=top;R.landed=landed;R.live=live;R.nt=scn.nt==null?1:scn.nt;R.TX=TX;R.SH=SH;R.rd=scn.rd;R.g=scn.g;return R}
function start(h,full){if(on)return true;if(!P.stage||!P.stage.blocksOk||!P.stage.blocksOk()){why='flat';return false}host=h;area=full||h;on=true;shapes();atlas(true);size();
 if(D.fonts&&D.fonts.load)D.fonts.load('700 40px Rokkitt','Ag1').then(function(){atlas(true);SG='';API.ready&&API.ready()},function(){});return true}
var API=W.B3={start:start,get on(){return on},get why(){return why},hasQueen:false,set:set,press:press,wave:wave,size:size,stir:stir,wx:wx,wy:wy,queen:function(){},letter:letter,FONTS:FONTS,get S(){return S},get w(){return cw},get h(){return ch},frame:frame,
 fail:function(m){why=m||'?';on=false;try{console.warn('3D off: '+why)}catch(e){}if(API.onfail)API.onfail(why);return false},retry:function(){if(!on)why=''},trouble:function(m){return API.fail(m)},
 scene:function(o){var c=false,tx0=scn.tx;for(var k in o)if(scn[k]!==o[k]){scn[k]=o[k];c=true}if(o.S&&(Math.abs(o.S-S)>.5||tx0!==scn.tx)){S=o.S;for(k in O)delete O[k];SG='';atlas(true);c=true}if(c)stir()},
 filter:function(){},show:function(v){if(!v){O={};SG=''}stir()},clear:function(){O={};SG='';stir()},busy:function(){for(var k in O)if(O[k].fx||O[k].sp)return true;return false},get:function(k){return O[k]},
 _:function(){return{O:O,L:L,S:S,top:top,TX:TX,SH:SH}}};
})();
