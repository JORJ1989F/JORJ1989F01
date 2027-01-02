/* Jewels Game: real cut stones, drawn with WebGL2.
   Each gem is a solid described by its facet planes. When a level opens, a ray is traced
   through every pixel of every stone (refraction, total internal reflection, path length)
   at the exact size it has on this screen; the results are kept in a texture. Each frame
   then only has to look up where that ray leaves the stone in a small lighting studio, so
   facets flash as the light moves. Cabochons, rocks, crates and ore are baked the same way
   as surfaces. Nothing is downloaded. Without WebGL2 the game keeps its drawn gems. */
var J3=(function(){
'use strict';
var gl=null,cv=null,on=false,host=null,P={},vao=null,qb=null,ib=null,why='';
var N=8,cs=40,dpr=1,Q=1,W=0,H=0,pad=0,mask=[],SZ=0,layers=0,atlas=null,envT=null,envS=null,slots={},slotN=0,cache={};
var fbo=null,fbT=null,b1=null,b2=null,bt=null,boardT=null,boardF=null,hdr=false,boardDirty=true;
var sprites=[],parts=[],lights=[],bolts=[],raf=0,last=0,T0=performance.now(),sway=[0,0],swT=[0,0],shk=0,shkT=0,rm=false,lvl=0,slow=0,fast=0,frames=0,sub=4,spd=function(){return 1};
var theme={tint:[.05,.42,.29],frame:'glow',set:[],skin:'granite'},fxl='flashy';
function clamp(v,a,b){return v<a?a:v>b?b:v}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hx(c){if(typeof c!=='string')return c;var m=/^#(..?)(..?)(..?)$/.exec(c)||[0,'ff','ff','ff'];return[1,2,3].map(function(i){var h=m[i];if(h.length<2)h+=h;return Math.pow(parseInt(h,16)/255,2.2)})}

/* ---------------------------------------------------------------- outlines (x right, y down) */
function poly(n,r,rot,sx,sy){var a=[];for(var i=0;i<n;i++){var t=rot+i*Math.PI*2/n;a.push([Math.cos(t)*r*(sx||1),Math.sin(t)*r*(sy||1)])}return a}
function curve(f,n){var a=[];for(var i=0;i<n;i++)a.push(f(i/n*Math.PI*2));return a}
function soft(p,k,seg){/* round the corners of a convex outline */var o=[],n=p.length;for(var i=0;i<n;i++){var a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],u=[b[0]+(a[0]-b[0])*k,b[1]+(a[1]-b[1])*k],v=[b[0]+(c[0]-b[0])*k,b[1]+(c[1]-b[1])*k];for(var j=0;j<=seg;j++){var t=j/seg,s=1-t;o.push([s*s*u[0]+2*s*t*b[0]+t*t*v[0],s*s*u[1]+2*s*t*b[1]+t*t*v[1]])}}return o}
var UP=-Math.PI/2;
var OUT={
 kite:soft([[0,-1],[.86,-.30],[0,1],[-.86,-.30]],.10,3),
 hex:soft(poly(6,1.02,0,.98,.98),.10,3),
 step8:[[-.50,-.98],[.50,-.98],[.80,-.68],[.80,.68],[.50,.98],[-.50,.98],[-.80,.68],[-.80,-.68]],
 round:poly(40,.97,0),
 tri:curve(function(t){var a=t+UP,k=.80+.20*Math.pow(Math.abs(Math.cos(1.5*t)),1.25);return[Math.cos(a)*k*1.06,Math.sin(a)*k*1.06+.13]},48),
 cushion:curve(function(t){var c=Math.cos(t),s=Math.sin(t),q=Math.pow(Math.pow(Math.abs(c),3.4)+Math.pow(Math.abs(s),3.4),-1/3.4);return[c*q*.88,s*q*.88]},48),
 pear:curve(function(t){var s=Math.sin(t/2);return[Math.sin(t)*Math.pow(s,1.05)*.88,-Math.cos(t)*.99]},48),
 oval:curve(function(t){return[Math.cos(t)*.99,Math.sin(t)*.74]},48),
 ovalv:curve(function(t){return[Math.cos(t)*.74,Math.sin(t)*.98]},48),
 pent:soft(poly(5,1.03,UP),.12,3),
 marq:curve(function(t){var s=Math.sin(t);return[Math.cos(t)*Math.pow(Math.abs(Math.sin(t)),.35)*0+s*.60*(1-.10*Math.cos(2*t)),-Math.cos(t)*.99]},48),
 rhomb:soft([[0,-1],[.98,0],[0,1],[-.98,0]],.16,4),
 square:soft([[-.80,-.80],[.80,-.80],[.80,.80],[-.80,.80]],.06,2),
 bag:[[-.46,-.98],[.46,-.98],[.62,-.82],[.62,.82],[.46,.98],[-.46,.98],[-.62,.82],[-.62,-.82]],
 shield:soft([[-.86,-.80],[.86,-.80],[.90,-.10],[0,1],[-.90,-.10]],.16,4),
 blade:soft([[.10,-1],[.72,-.10],[.60,.86],[-.52,.90],[-.78,.02]],.10,3),
 barrel:[[-.60,-.88],[.60,-.88],[.90,-.50],[.90,.50],[.60,.88],[-.60,.88],[-.90,.50],[-.90,-.50]]
};
/* the marquise outline as a true lens */
OUT.marq=(function(){var a=[],i,n=22;for(i=0;i<n;i++){var y=-1+2*i/n;a.push([.70*Math.pow(1-y*y,.80),y*.99])}for(i=0;i<n;i++){var y2=1-2*i/n;a.push([-.70*Math.pow(1-y2*y2,.80),y2*.99])}return a})();

/* ---------------------------------------------------------------- the stones
   f: faceted  c: polished dome.  col: light left after one gem-radius of travel, body: glow of the stone itself */
var K={
 Ruby:{f:'kite',st:'b',m:8,n:1.80,col:[.95,.16,.20],body:[.80,.010,.030],fire:.030},
 Sapphire:{f:'hex',st:'b',m:12,n:1.80,col:[.20,.44,.97],body:[.012,.085,.74],fire:.030},
 Emerald:{f:'step8',st:'s',n:1.74,col:[.17,.90,.46],body:[.004,.46,.115],fire:.018},
 Topaz:{f:'round',st:'b',m:8,n:1.80,col:[1,.885,.34],body:[1.30,.76,.020],fire:.035},
 Amethyst:{f:'tri',st:'b',m:6,n:1.76,col:[.66,.26,.95],body:[.36,.022,.68],fire:.030},
 Citrine:{f:'barrel',st:'s',n:1.74,col:[1,.56,.17],body:[1.25,.27,.005],fire:.022},
 Aquamarine:{f:'pear',st:'b',m:8,n:1.76,col:[.40,.94,.93],body:[.010,.55,.54],fire:.032},
 Diamond:{f:'round',st:'b',m:8,n:2.30,col:[.97,.985,1],body:[.16,.20,.25],fire:.085},
 Garnet:{f:'oval',st:'b',m:10,n:1.80,col:[.86,.10,.13],body:[.44,.004,.018],fire:.028},
 Tanzanite:{f:'pent',st:'b',m:10,n:1.78,col:[.44,.37,.96],body:[.095,.055,.64],fire:.030},
 'Fire Opal':{f:'marq',st:'b',m:8,n:1.72,col:[.99,.42,.10],body:[.95,.125,.004],fire:.050},
 Peridot:{f:'pear',st:'b',m:8,n:1.76,col:[.70,.93,.17],body:[.32,.56,.006],fire:.028},
 Spinel:{f:'square',st:'p',n:1.80,col:[.96,.24,.72],body:[.74,.018,.33],fire:.032},
 Zircon:{f:'kite',st:'b',m:8,n:1.95,col:[.97,.70,.40],body:[.52,.215,.05],fire:.060},
 Tourmaline:{f:'bag',st:'s',n:1.74,col:[.96,.36,.58],col2:[.30,.86,.46],body:[.72,.055,.20],body2:[.02,.34,.10],fire:.022},
 Alexandrite:{f:'cushion',st:'b',m:8,n:1.80,col:[.36,.84,.74],col2:[.72,.32,.80],body:[.02,.31,.27],body2:[.26,.03,.38],fire:.034},
 Prism:{f:'round',st:'b',m:8,n:2.35,col:[.99,.99,1],body:[.24,.24,.28],fire:.16,rainbow:1},
 Opal:{c:'oval',p:'opal',body:[.62,.66,.70]},
 Pearl:{c:'round',p:'pearl',body:[.84,.78,.70],h:.96},
 Onyx:{c:'rhomb',p:'onyx',body:[.012,.013,.016],flat:1},
 Jade:{c:'ovalv',p:'jade',body:[.035,.36,.13]},
 Moonstone:{c:'round',p:'moon',body:[.42,.52,.70]},
 Turquoise:{c:'hex',p:'turq',body:[.025,.52,.50],flat:1},
 Obsidian:{c:'blade',p:'obsid',body:[.026,.016,.045],flat:1},
 'Rose Quartz':{c:'pear',p:'rose',body:[.85,.30,.42]},
 Lapis:{c:'cushion',p:'lapis',body:[.018,.055,.44],flat:1},
 Sunstone:{c:'shield',p:'sun',body:[.88,.30,.045],flat:1},
 Bloodstone:{c:'oval',p:'blood',body:[.014,.125,.050]}
};

/* ---------------------------------------------------------------- facet planes [nx,ny,nz,d] */
function facets(k){
 var o=OUT[k.f],n=o.length,pl=[],g=.035,i,T=.56,zt=.335,D=.80;
 function sup(a){var c=Math.cos(a),s=Math.sin(a),m=-9;for(var i=0;i<n;i++){var v=o[i][0]*c+o[i][1]*s;if(v>m)m=v}return m}
 function thr(a,r,z,sl){/* through radius r (along azimuth a) at height z, slope sl; sl<0 faces down */var s=Math.sin(Math.abs(sl)),c=Math.cos(sl)*(sl<0?-1:1);pl.push([Math.cos(a)*s,Math.sin(a)*s,c,r*s+z*c])}
 function via(a,r1,z1,r2,z2,up){/* through two heights at the same azimuth */var dr=r1-r2,dz=z2-z1,l=Math.hypot(dr,dz)||1,nr=Math.abs(dz)/l,nz=dr/l*(up?1:-1);pl.push([Math.cos(a)*nr,Math.sin(a)*nr,nz,r1*nr+z1*nz])}
 for(i=0;i<n;i++){var p=o[i],q=o[(i+1)%n],ex=q[0]-p[0],ey=q[1]-p[1],l=Math.hypot(ex,ey);if(l<1e-5)continue;var nx=ey/l,ny=-ex/l;if(nx*p[0]+ny*p[1]<0){nx=-nx;ny=-ny}pl.push([nx,ny,0,nx*p[0]+ny*p[1]])}
 if(k.st==='b'){
  var m=k.m;for(i=0;i<m;i++){var a=UP+i*2*Math.PI/m,b=a+Math.PI/m,q1=a+Math.PI/m/2,q2=a-Math.PI/m/2,h=sup(a),hb=sup(b);
   via(a,h,g,T*h*1.10,zt,true);thr(b,T*hb*.985,zt,.40);via(q1,sup(q1),g*1.15,T*sup(q1)*1.19,zt,true);via(q2,sup(q2),g*1.15,T*sup(q2)*1.19,zt,true);
   via(a,h,-g,0,-D,false);via(q1,sup(q1),-g,0,-D*1.10,false);via(q2,sup(q2),-g,0,-D*1.10,false);via(b,hb*.985,-g*1.6,0,-D*1.05,false)}
 }else{
  var az=[],e;for(i=0;i<n;i++){e=[o[(i+1)%n][0]-o[i][0],o[(i+1)%n][1]-o[i][1]];if(Math.hypot(e[0],e[1])<.12)continue;var na=Math.atan2(-e[0],e[1]);if(Math.cos(na)*o[i][0]+Math.sin(na)*o[i][1]<0)na+=Math.PI;az.push(na)}
  var mn=9;az.forEach(function(a){mn=Math.min(mn,sup(a))});
  az.forEach(function(a){var h=sup(a);thr(a,h,g,.98);thr(a,h-.105,g+.125,.72);thr(a,h-.225,g+.215,.44);
   thr(a,h,-g,-1.10);thr(a,h-.10,-g-.17,-.90);thr(a,h-.26,-g-.36,-.74);if(k.st==='p')thr(a,h-.42,-g-.50,-.62)});
  if(k.st==='p')for(i=0;i<4;i++){var d=Math.PI/4+i*Math.PI/2,hd=sup(d);via(d,hd,-g,0,-.86,false);via(d,hd,g,hd*.62,zt,true);[-.22,.22,-.42,.42].forEach(function(u,j){via(d+u,sup(d+u),-g,0,-.86*(j<2?1.05:1.10),false)})}
  zt=g+.27;D=.8}
 pl.push([0,0,1,zt]);pl.push([0,0,-1,D+.02]);return pl}

/* ---------------------------------------------------------------- bake one stone: three RGBA float layers */
var EXT=1.10;
function bakeGem(k,S){
 var pl=facets(k),n=pl.length,px=new Float64Array(n),py=new Float64Array(n),pz=new Float64Array(n),pd=new Float64Array(n),i;
 pl.forEach(function(p,i){px[i]=p[0];py[i]=p[1];pz[i]=p[2];pd[i]=p[3]});
 var A=new Float32Array(S*S*4),B=new Float32Array(S*S*4),C=new Float32Array(S*S*4),eta=1/k.n,CZ=8,half=S>>1;
 /* every cut is the same left and right: trace one half, mirror the other */
 for(var y=0;y<S;y++)for(var x=0;x<half;x++){
  var X=((x+.5)/S*2-1)*EXT,Y=((y+.5)/S*2-1)*EXT,l=1/Math.sqrt(X*X+Y*Y+CZ*CZ),dx=X*l,dy=Y*l,dz=-CZ*l,ti=-1e9,to=1e9,fi=-1,j=(y*S+x)*4;
  for(i=0;i<n;i++){var dn=px[i]*dx+py[i]*dy+pz[i]*dz,t=(pd[i]-pz[i]*CZ)/(dn||1e-12);if(dn<0){if(t>ti){ti=t;fi=i}}else if(dn>0){if(t<to)to=t}else if(pd[i]<pz[i]*CZ)to=-1e9}
  if(ti>=to||fi<0){C[j]=-1;continue}
  var nx=px[fi],ny=py[fi],nz=pz[fi],ci=-(nx*dx+ny*dy+nz*dz),ct=Math.sqrt(Math.max(0,1-eta*eta*(1-ci*ci))),r0=(ci-k.n*ct)/(ci+k.n*ct),r1=(k.n*ci-ct)/(k.n*ci+ct),F=(r0*r0+r1*r1)*.5,q=eta*ci-ct;
  var ox=dx*ti,oy=dy*ti,oz=CZ+dz*ti;dx=eta*dx+q*nx;dy=eta*dy+q*ny;dz=eta*dz+q*nz;
  var w=1-F,len=0,b1w=0,b2w=0,s1=0,s2=0,nn=k.n;
  for(var bo=0;bo<9&&w>.03;bo++){
   var tm=1e9,fo=-1;for(i=0;i<n;i++){var d2=px[i]*dx+py[i]*dy+pz[i]*dz;if(d2>1e-9){var t2=(pd[i]-px[i]*ox-py[i]*oy-pz[i]*oz)/d2;if(t2<tm){tm=t2;fo=i}}}
   if(fo<0)break;if(tm<0)tm=0;ox+=dx*tm;oy+=dy*tm;oz+=dz*tm;len+=tm;
   var mx=px[fo],my=py[fo],mz=pz[fo],co=mx*dx+my*dy+mz*dz,s=nn*nn*(1-co*co),R=1,cx=0;
   if(s<1){cx=Math.sqrt(1-s);var u=(nn*co-cx)/(nn*co+cx),v=(co-nn*cx)/(co+nn*cx);R=(u*u+v*v)*.5;
    var W1=w*(1-R),ex=nn*dx-(nn*co-cx)*mx,ey=nn*dy-(nn*co-cx)*my,ez=nn*dz-(nn*co-cx)*mz,sc=W1*(ez>0?1:.30);
    if(sc>s1){s2=s1;b2w=b1w;B[j]=A[j];B[j+1]=A[j+1];B[j+2]=A[j+2];B[j+3]=A[j+3];s1=sc;b1w=W1;A[j]=ex;A[j+1]=ey;A[j+2]=ez;A[j+3]=len}
    else if(sc>s2){s2=sc;b2w=W1;B[j]=ex;B[j+1]=ey;B[j+2]=ez;B[j+3]=len}}
   w*=R;dx-=2*co*mx;dy-=2*co*my;dz-=2*co*mz}
  if(!s1){A[j]=dx;A[j+1]=dy;A[j+2]=dz;A[j+3]=len;b1w=.5}
  C[j]=b1w;C[j+1]=b2w;C[j+2]=nx;C[j+3]=ny}
 for(y=0;y<S;y++)for(x=0;x<half;x++){var f=(y*S+x)*4,t0=(y*S+S-1-x)*4;for(i=0;i<4;i++){A[t0+i]=A[f+i];B[t0+i]=B[f+i];C[t0+i]=C[f+i]}A[t0]=-A[f];B[t0]=-B[f];C[t0+2]=-C[f+2]}
 return[A,B,C]}

/* ---------------------------------------------------------------- noise for the surfaces */
var PERM=(function(){var r=rng(77),p=[],i;for(i=0;i<256;i++)p[i]=i;for(i=255;i>0;i--){var j=Math.floor(r()*(i+1)),t=p[i];p[i]=p[j];p[j]=t}return p.concat(p)})();
function h2(x,y){return PERM[(PERM[x&255]+y)&255]/255}
function vn(x,y){var X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=h2(X,Y),b=h2(X+1,Y),c=h2(X,Y+1),d=h2(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o){var s=0,a=.5,m=0;for(var i=0;i<o;i++){s+=a*vn(x,y);m+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/m}
var vr=[0,0,0,0];
function vor(x,y){/* nearest, second, cell id, id2 */var X=Math.floor(x),Y=Math.floor(y),a=9,b=9,id=0,i2=0;for(var j=-1;j<2;j++)for(var i=-1;i<2;i++){var cx=X+i,cy=Y+j,qx=cx+h2(cx,cy)-x,qy=cy+h2(cx+37,cy+11)-y,d=qx*qx+qy*qy;if(d<a){b=a;a=d;id=h2(cx+5,cy+91);i2=h2(cx+59,cy+23)}else if(d<b)b=d}vr[0]=Math.sqrt(a);vr[1]=Math.sqrt(b);vr[2]=id;vr[3]=i2;return vr}
function mix(a,b,t){return a+(b-a)*t}
function mix3(a,b,t){return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function sst(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function edges(o){return o.map(function(p,i){var q=o[(i+1)%o.length],ex=q[0]-p[0],ey=q[1]-p[1],l=Math.hypot(ex,ey)||1,nx=ey/l,ny=-ex/l;if(nx*p[0]+ny*p[1]<0){nx=-nx;ny=-ny}return[nx,ny,nx*p[0]+ny*p[1]]})}
/* turn a height field + colour into layers.  A: normal, height   B: colour, gloss   C: kind, occlusion, emissive/phase, metal/phase */
function surface(S,code,hf,col,ao){
 var h=new Float32Array(S*S),A=new Float32Array(S*S*4),B=new Float32Array(S*S*4),C=new Float32Array(S*S*4),x,y,st=2*EXT/S,r=Math.max(2,Math.round(S*.045));
 for(y=0;y<S;y++)for(x=0;x<S;x++)h[y*S+x]=hf(((x+.5)/S*2-1)*EXT,((y+.5)/S*2-1)*EXT);
 function H(x,y){return x<0||y<0||x>=S||y>=S?-9:h[y*S+x]}
 for(y=0;y<S;y++)for(x=0;x<S;x++){var i=y*S+x,j=i*4,z=h[i];if(z<=-8){C[j]=-1;continue}
  var a=H(x-1,y),b=H(x+1,y),c=H(x,y-1),d=H(x,y+1);if(a<-8)a=z-st*1.6;if(b<-8)b=z-st*1.6;if(c<-8)c=z-st*1.6;if(d<-8)d=z-st*1.6;
  var gx=(a-b)/(2*st),gy=(c-d)/(2*st),l=1/Math.sqrt(gx*gx+gy*gy+1);A[j]=gx*l;A[j+1]=gy*l;A[j+2]=l;A[j+3]=z;
  var o=0;if(ao){for(var k=0;k<8;k++){var q=H(x+Math.round(Math.cos(k*.785)*r),y+Math.round(Math.sin(k*.785)*r));if(q>-8)o+=clamp((q-z)*3.2,0,.5)}}
  var X=((x+.5)/S*2-1)*EXT,Y=((y+.5)/S*2-1)*EXT,m=col(X,Y,z,l);
  B[j]=m[0];B[j+1]=m[1];B[j+2]=m[2];B[j+3]=m[3];C[j]=code;C[j+1]=1-Math.min(.75,o*.30);C[j+2]=m[4]||0;C[j+3]=m[5]||0}
 return[A,B,C]}
function bakeCab(k,S){
 var ed=edges(OUT[k.c]),hh=k.h||.52,fl=k.flat,b=k.body;
 function dist(x,y){var d=9;for(var i=0;i<ed.length;i++){var v=ed[i][2]-ed[i][0]*x-ed[i][1]*y;if(v<d)d=v}return d}
 function hf(x,y){var d=dist(x,y);if(d<=0)return-9;if(k.p==='pearl'){return Math.sqrt(Math.max(.0004,.945-x*x-y*y))}
  if(fl){var e=clamp(d/.40,0,1);return .36*Math.pow(1-Math.pow(1-e,2.3),.62)+.07*Math.sqrt(Math.max(0,1-(x*x+y*y)*.55))}
  /* a smooth dome over any outline: height from the smallest scaled radius */
  var m=0;for(var i=0;i<ed.length;i++){var v=(ed[i][0]*x+ed[i][1]*y)/ed[i][2];if(v>m)m=v}return hh*Math.sqrt(Math.max(.0004,1-m*m))}
 function col(x,y,z,nz){var p=k.p,t,u,v,c=b;
  if(p==='opal'){vor(x*3.1+3,y*3.1+7);t=vr[1]-vr[0];u=vr[2];vor(x*8.3+1,y*8.3+4);v=vr[2];var m=fbm(x*2+9,y*2,4);return[mix(.60,.80,m),mix(.66,.80,m),mix(.72,.86,m),.97,u*.7+v*.3,sst(.02,.12,t)*sst(.28,.62,fbm(x*3+1,y*3+5,3)*.55+v*.45)]}
  if(p==='pearl'){t=fbm(x*3,y*3,3);return[b[0],b[1],b[2]*mix(.96,1.05,t),.92,0,0]}
  if(p==='onyx'){t=y*.9+x*.35+.10*fbm(x*2,y*2,3);u=sst(.015,0,Math.abs(t-.10)-.035)+.55*sst(.010,0,Math.abs(t-.24)-.012);return[mix(b[0],.62,u),mix(b[1],.60,u),mix(b[2],.58,u),1,0,0]}
  if(p==='jade'){t=fbm(x*2.2+3,y*2.2,5);u=fbm(x*6,y*3+8,4);c=mix3([.016,.20,.060],[.12,.56,.27],sst(.28,.72,t));c=mix3(c,[.42,.74,.52],sst(.60,.82,u)*.5);return[c[0],c[1],c[2],.93,0,.62]}
  if(p==='moon'){t=fbm(x*2,y*2+4,4);return[mix(.40,.60,t),mix(.50,.66,t),mix(.68,.82,t),1,0,.75]}
  if(p==='turq'){vor(x*2.5+fbm(x*4,y*4,3)*.9,y*2.5+fbm(x*4+9,y*4,3)*.9);t=vr[1]-vr[0];u=sst(.085,.015,t)*sst(.35,.62,fbm(x*3+4,y*3,3)+.12);v=fbm(x*3,y*3,4);c=mix3([.012,.40,.41],[.06,.64,.58],v);c=mix3(c,[.045,.022,.010],u);return[c[0],c[1],c[2],mix(.80,.35,u),0,0]}
  if(p==='obsid'){t=fbm(x*1.4+y*3.2,y*1.1,4);u=sst(.52,.70,t);return[mix(.010,.085,u),mix(.008,.050,u),mix(.016,.165,u),1,0,0]}
  if(p==='rose'){t=fbm(x*2.6,y*2.6,5);u=sst(.55,.75,fbm(x*1.6+7,y*4,4));c=mix3([.80,.21,.33],[.95,.47,.56],t);c=mix3(c,[.99,.78,.80],u*.55);return[c[0],c[1],c[2],.98,0,.85]}
  if(p==='lapis'){t=fbm(x*3,y*3,5);u=fbm(x*13+2,y*13,3);v=sst(.74,.80,u);var w=sst(.60,.80,fbm(x*2+3,y*5+1,4))*.55;c=mix3([.008,.022,.24],[.030,.105,.66],t);c=mix3(c,[.46,.50,.62],w*.6);c=mix3(c,[.95,.62,.18],v);return[c[0],c[1],c[2],.85,0,v>.5?-1:0]}
  if(p==='sun'){t=fbm(x*2,y*2,4);vor(x*21,y*21);u=vr[2];return[mix(.80,.96,t),mix(.21,.40,t),mix(.022,.075,t),.97,u,-2]}
  if(p==='blood'){t=fbm(x*3,y*3,5);u=sst(.66,.72,fbm(x*7+5,y*7+3,3));c=mix3([.006,.060,.026],[.030,.20,.085],t);c=mix3(c,[.58,.012,.010],u);return[c[0],c[1],c[2],.93,0,0]}
  return[b[0],b[1],b[2],.9,0,0]}
 return surface(S,-2,hf,col,false)}

/* ---------------------------------------------------------------- rock, ore, dynamite and obsidian blocks */
var SK={
 granite:function(x,y){var t=fbm(x*3,y*3,4),v=vn(x*24,y*24),w=vn(x*31+7,y*31),c=mix3([.10,.10,.105],[.30,.295,.29],t);if(v>.70)c=mix3(c,[.030,.030,.034],.8);if(w>.74)c=mix3(c,[.62,.60,.57],.75);return[c[0],c[1],c[2],.34]},
 ice:function(x,y){var t=fbm(x*2.4,y*2.4,5),v=vor(x*3,y*3),c=v[1]-v[0],k=mix3([.13,.42,.60],[.60,.86,.95],t);k=mix3(k,[.93,.98,1],sst(.07,.0,c)*.75);return[k[0],k[1],k[2],.95,0,-3]},
 lava:function(x,y){var v=vor(x*2.6+fbm(x*4,y*4,3)*.5,y*2.6+fbm(x*4+3,y*4,3)*.5),c=v[1]-v[0],e=sst(.115,.0,c),t=fbm(x*7,y*7,4);return[mix(.018,.060,t),mix(.015,.045,t),mix(.014,.038,t),.30,e*1.0,0]},
 moss:function(x,y){var t=fbm(x*3,y*3,5),m=sst(.44,.58,fbm(x*2.1+4,y*2.1+8,5)),f=vn(x*36,y*36),c=mix3([.10,.10,.095],[.28,.275,.25],t);c=mix3(c,mix3([.030,.085,.012],[.17,.31,.045],f*.7+t*.3),m);return[c[0],c[1],c[2],.25*(1-m)+.02]},
 sand:function(x,y){var s=y*7+fbm(x*2,y*2,4)*2.4,b=.5+.5*Math.sin(s*2.2),g=vn(x*40,y*40),c=mix3([.44,.25,.105],[.80,.58,.32],b*.7+g*.3);return[c[0],c[1],c[2],.10]},
 midnight:function(x,y){var t=fbm(x*2.6,y*2.6,5);vor(x*11,y*11);return[mix(.008,.030,t),mix(.014,.060,t),mix(.050,.19,t),.72,vr[2],-2]},
 amber:function(x,y){var t=fbm(x*2,y*2,5),b=vor(x*4.3,y*4.3),bb=sst(.16,.10,b[0])*(b[2]>.55?1:0),c=mix3([.52,.130,.004],[.96,.46,.040],t);c=mix3(c,[1,.80,.34],bb*.5);return[c[0],c[1],c[2],.96,0,-3]},
 coral:function(x,y){var v=vor(x*5.4,y*5.4),p=sst(.22,.10,v[0]),t=fbm(x*5,y*5,3),c=mix3([.60,.125,.16],[.90,.38,.36],t);c=mix3(c,[.22,.026,.042],p);return[c[0],c[1],c[2],.18]}};
function rockH(seed,chip,porous,glass){
 var r=rng(seed),pl=[],i;for(i=0;i<9;i++){var a=i/9*Math.PI*2+r()*.42;pl.push([Math.cos(a),Math.sin(a),.05+r()*.10,.80+r()*.12])}
 for(i=0;i<13;i++){var a2=r()*Math.PI*2,s=.48+r()*.42;pl.push([Math.cos(a2)*s,Math.sin(a2)*s,Math.sqrt(1-s*s),.70+r()*.10])}
 pl.push([.05,.02,.998,.50]);
 return function(x,y){var wx=x+(fbm(x*3+seed,y*3,3)-.5)*.10,wy=y+(fbm(x*3,y*3+seed,3)-.5)*.10,z=9;for(var i=0;i<pl.length;i++){var p=pl[i],v=(p[3]-p[0]*wx-p[1]*wy)/p[2];if(v<z)z=v}
  if(z<0)return-9;z=Math.min(z,.62);z+=glass?(fbm(x*2.4+seed,y*2.4,3)-.5)*.10:(fbm(x*5+seed,y*5,5)-.5)*.13+(vn(x*26,y*26)-.5)*.016;
  if(chip){vor(x*1.9+3+(fbm(x*5,y*5,3)-.5)*.6,y*1.9+(fbm(x*5+9,y*5,3)-.5)*.6);z-=sst(.05*chip,0,vr[1]-vr[0])*.13}
  if(porous){vor(x*5.4,y*5.4);z-=sst(.22,.06,vr[0])*.09}
  return Math.max(z,.001)}}
function label(S,f){/* small painted decal, read back as colour + alpha */var c=document.createElement('canvas');c.width=c.height=S;var g=c.getContext('2d',{willReadFrequently:true});g.scale(S/2/EXT,S/2/EXT);g.translate(EXT,EXT);f(g);var d=g.getImageData(0,0,S,S).data;return function(x,y){var X=clamp(Math.floor((x/EXT+1)/2*S),0,S-1),Y=clamp(Math.floor((y/EXT+1)/2*S),0,S-1),j=(Y*S+X)*4;return[Math.pow(d[j]/255,2.2),Math.pow(d[j+1]/255,2.2),Math.pow(d[j+2]/255,2.2),d[j+3]/255]}}
function bakeRock(id,S){
 var m=id.split(':'),kind=m[1],hp=+m[2]||1,skin=m[3]||'granite';
 if(kind==='tnt'){var R=.265,lab=label(S,function(g){g.fillStyle='#1c1512';g.fillRect(-.52,-.30,1.04,.60);g.strokeStyle='#caa15a';g.lineWidth=.035;g.strokeRect(-.47,-.25,.94,.50);g.fillStyle='#f3d9a0';g.font='900 .47px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TNT',0,.03)});
  return surface(S,-3,function(x,y){var i=clamp(Math.round(y/(R*1.94)),-1,1),q=y-i*R*1.94,w=.86+(i===0?.05:0)-Math.abs(i)*.02;if(Math.abs(x)>w||Math.abs(q)>R)return-9;var e=clamp((w-Math.abs(x))/.05,0,1),z=.12+Math.sqrt(Math.max(0,R*R-q*q))*(.90+.10*e)*(i===0?1.12:1);var b=Math.abs(Math.abs(x)-.62);if(b<.075)z+=.030;z+=(vn(x*9+i*7,q*30)-.5)*.008;if(Math.abs(x)<.52&&Math.abs(y)<.30)z=.12+Math.sqrt(Math.max(0,.42*.42-y*y*.55))*.80+.02;return z},
   function(x,y,z){var b=Math.abs(Math.abs(x)-.62),l=lab(x,y),i=clamp(Math.round(y/(R*1.94)),-1,1),t=fbm(x*3+i*9,y*8,4);if(l[3]>.5)return[l[0],l[1],l[2],.32,0,0];if(b<.075)return[.055,.045,.038,.45,0,0];if(Math.abs(x)>.80)return[mix(.45,.62,t),mix(.33,.45,t),mix(.20,.27,t),.10,0,0];return[mix(.46,.66,t),mix(.020,.045,t),mix(.014,.026,t),.42,0,0]},true)}
 if(kind==='obs'){var f=rockH(301,hp<3?(hp===2?1.0:1.7):0,0,1);
  return surface(S,-3,f,function(x,y){vor(x*1.9+3+(fbm(x*5,y*5,3)-.5)*.6,y*1.9+(fbm(x*5+9,y*5,3)-.5)*.6);var c=vr[1]-vr[0],e=hp>=3?sst(.016,.0,c)*.55:sst(hp===2?.055:.095,0,c),t=fbm(x*1.5+y*3,y,4);return[mix(.006,.030,t),mix(.005,.014,t),mix(.014,.062,t),1,e*(hp===1?1.3:.9)*-1,0]},true)}
 var sd=kind==='gold'?131:hp>=2?57:23,base=rockH(sd,kind==='gold'?0:.45,skin==='coral');
 if(kind==='gold'){var gr=SK[skin]||SK.granite;function ore(x,y){return sst(.50,.57,fbm(x*2.3+5,y*2.3+2,4)*.72+fbm(x*7,y*7+3,3)*.28)}
  return surface(S,-3,function(x,y){var z=base(x,y);if(z<-8)return z;return z+ore(x,y)*(.055+.030*vn(x*13,y*13))},function(x,y){var o=ore(x,y),g=SK.granite(x,y);return o>.4?[.98,.62,.16,.86,0,1]:[g[0]*.72,g[1]*.68,g[2]*.62,.30,0,0]},true)}
 if(hp>=2)return surface(S,-3,function(x,y){var z=base(x,y);if(z<-8)return z;var b=Math.abs(y*.97+x*.10),v=Math.abs(x*.97-y*.10);if(b<.125||v<.125){z=Math.max(z,.42)+.075-Math.max(0,.04-Math.min(.125-Math.min(b,v),.04))*.6;var rx=Math.abs(Math.abs(x)-.48),ry=Math.abs(Math.abs(y)-.48),d=b<.125?Math.hypot(rx,y+x*.10):Math.hypot(ry,x-y*.10);if(d<.062)z+=Math.sqrt(.062*.062-d*d)*.8}return z},
  function(x,y){var b=Math.abs(y*.97+x*.10),v=Math.abs(x*.97-y*.10);if(b<.125||v<.125){var t=fbm(x*6,y*6,4),ru=sst(.52,.70,t);return[mix(.36,.24,ru),mix(.35,.10,ru),mix(.36,.04,ru),mix(.62,.2,ru),0,1-ru*.8]}return SK[skin](x,y)},true);
 return surface(S,-3,base,SK[skin]||SK.granite,true)}
function bake(id,S){var k=id+'@'+S;if(cache[k])return cache[k];var r=id.charAt(0)===':'?bakeRock(id,S):K[id].f?bakeGem(K[id],S):bakeCab(K[id],S);cache[k]=r;return r}

/* ---------------------------------------------------------------- the lighting studio the stones look into */
function studio(pins){
 var S=256,d=new Float32Array(S*S*4),r=rng(9),L=[],i,x,y;
 function nrm(a){var l=Math.hypot(a[0],a[1],a[2]);return[a[0]/l,a[1]/l,a[2]/l]}
 for(i=0;i<(pins?46:0);i++){var a=r()*6.283,z=.10+.80*Math.pow(r(),.8),q=Math.sqrt(1-z*z);L.push([Math.cos(a)*q,Math.sin(a)*q,z,.020+.050*r()*r(),7+17*r(),r()])}
 var key=nrm([-.50,-.62,.62]),ku=nrm([.78,-.63,0]),kv=[key[1]*ku[2]-key[2]*ku[1],key[2]*ku[0]-key[0]*ku[2],key[0]*ku[1]-key[1]*ku[0]];
 var fil=nrm([.80,.16,.46]);
 for(y=0;y<S;y++)for(x=0;x<S;x++){var u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,z2=1-Math.abs(u)-Math.abs(v),X=u,Y=v;if(z2<0){X=(1-Math.abs(v))*(u<0?-1:1);Y=(1-Math.abs(u))*(v<0?-1:1)}var n=nrm([X,Y,z2]),c=[0,0,0],j=(y*S+x)*4,up=n[2];
  /* room: soft, uneven, darkest where the viewer stands */
  var rm2=fbm(n[0]*3.2+5,n[1]*3.2+n[2]*2,3),b=up>0?(pins?.055+.50*sst(.40,.74,rm2):.07+.34*sst(.34,.74,rm2)):.022+.04*sst(-.5,0,up);b*=1-.72*sst(.955,.995,up);c=[b*1.02,b,b*.98];
  /* key softbox with a window cross, cool strip opposite */
  var kd=n[0]*key[0]+n[1]*key[1]+n[2]*key[2];if(kd>.2){var a1=(n[0]*ku[0]+n[1]*ku[1]+n[2]*ku[2])/kd,a2=(n[0]*kv[0]+n[1]*kv[1]+n[2]*kv[2])/kd,m=sst(.40,.35,Math.abs(a1))*sst(.31,.26,Math.abs(a2))*sst(.012,.030,Math.abs(a1))*sst(.012,.030,Math.abs(a2));c[0]+=8.2*m;c[1]+=7.8*m;c[2]+=7.0*m}
  var fd=n[0]*fil[0]+n[1]*fil[1]+n[2]*fil[2],m2=sst(.90,.965,fd);c[0]+=1.7*m2;c[1]+=2.1*m2;c[2]+=2.7*m2;
  for(i=0;i<L.length;i++){var l=L[i],dd=n[0]*l[0]+n[1]*l[1]+n[2]*l[2];if(dd<.9)continue;var an=Math.acos(Math.min(1,dd)),g=sst(l[3]*1.35,l[3]*.75,an)*l[4];c[0]+=g*(l[5]<.4?1:.90);c[1]+=g*.95;c[2]+=g*(l[5]<.4?.80:1.05)}
  d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=1}
 return tex2(S,S,d)}
function tex2(w,h,d,fl){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,d instanceof Uint16Array?gl.HALF_FLOAT:gl.FLOAT,d);prm(gl.TEXTURE_2D,gl.LINEAR);return t}
function prm(t,f){gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
/* ---------------------------------------------------------------- shaders (linear light, tone-mapped at the end) */
var HD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n';
var COM='const vec3 LMP=vec3(-.451,-.612,.650);\n'
+'float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}\n'
+'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n'
+'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}\n'
+'uniform sampler2D uEnv,uEnS;vec2 oct(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);return(d.z>=0.?d.xy:(1.-abs(d.yx))*vec2(d.x<0.?-1.:1.,d.y<0.?-1.:1.))*.5+.5;}vec3 env(vec3 d){return textureLod(uEnv,oct(d),0.).rgb;}vec3 enS(vec3 d){return textureLod(uEnS,oct(d),0.).rgb;}\n'
+'vec3 pal(float h){return pow(clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.),vec3(1.6));}\n'
+'float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n';
var VS=HD+'in vec2 p;in vec4 a0,a1,a2,a3;uniform vec2 uR,uOff;uniform float uEx;out vec2 vP;out vec2 vW;flat out vec4 v0,v1,v2,v3;\n'
+'void main(){float c=cos(a0.w),s=sin(a0.w);vec2 q=p*uEx;vP=q;v0=a0;v1=a1;v2=a2;v3=a3;float z=a0.z;\n'
+'#ifdef PW\n if(a2.z<.5&&a2.y<.01)z=0.;\n#endif\n'
+' q*=z*a3.xy;vec2 w=a0.xy+uOff+vec2(c*q.x-s*q.y,s*q.x+c*q.y);\n#ifdef SH\n w+=z*vec2(.10,.17)*(1.+a2.w);\n#endif\n vW=w;gl_Position=vec4(w.x/uR.x*2.-1.,1.-w.y/uR.y*2.,0.,1.);}';
/* the stones */
var FS_GEM=HD+COM+'in vec2 vP;in vec2 vW;flat in vec4 v0,v1,v2,v3;out vec4 o;uniform sampler2DArray uM;uniform float uS,uT;uniform int uSub;uniform vec2 uSw;uniform vec4 uAb[16],uAc[16],uBo[16],uBc[16];\n'
+'vec2 w;float cr,sr;vec3 turn(vec3 d){d.xy=vec2(cr*d.x-sr*d.y,sr*d.x+cr*d.y);return normalize(d+vec3(w.y*d.z,-w.x*d.z,w.x*d.y-w.y*d.x));}\n'
+'vec3 fire(vec3 d,float k){return vec3(env(normalize(d-vec3(d.y,-d.x,d.x)*k)).r,env(d).g,env(normalize(d+vec3(d.y,-d.x,d.x)*k)).b);}\n'
+'vec4 one(ivec2 t,int L){vec4 C=texelFetch(uM,ivec3(t,L*3+2),0);if(C.x<-.5&&C.x>-1.5)return vec4(0.);vec4 A=texelFetch(uM,ivec3(t,L*3),0),B=texelFetch(uM,ivec3(t,L*3+1),0);vec3 c;\n'
/* cut stone: two strongest light paths, coloured by how far they travelled */
+' if(C.x>=0.){vec2 lp=vec2(t)/uS*2.-1.;float two=uBc[L].a>.5?(uBc[L].a>1.5?.5+.5*sin(dot(w,vec2(7.,5.))+lp.x*2.2+v2.x*6.):sst(-.30,.34,lp.y+.04*sin(lp.x*9.))):0.;vec3 ab=mix(uAb[L].rgb,uAc[L].rgb,two),bo=mix(uBo[L].rgb,uBc[L].rgb,two);float k=uAb[L].a;\n'
+'  vec3 d1=turn(A.xyz),d2=turn(B.xyz);vec3 e1=fire(d1,k),e2=fire(d2,k*1.3);if(uAc[L].a>.5){e1*=.35+1.5*pal(d1.x*.9+d1.y*.6+uT*.09);e2*=.35+1.5*pal(d2.y*.9-d2.x*.5+.4+uT*.07);}\n'
+'  c=C.x*e1*pow(ab,vec3(A.w*.62))+C.y*e2*pow(ab,vec3(B.w*.62));vec3 n=vec3(C.zw,sqrt(max(0.,1.-dot(C.zw,C.zw))));vec3 nw=vec3(cr*n.x-sr*n.y,sr*n.x+cr*n.y,n.z);float df=max(dot(nw,LMP),0.);\n'
+'  c+=bo*(.055+.22*df);vec3 r=turn(vec3(2.*n.z*n.xy,2.*n.z*n.z-1.));c+=env(r)*(.052+.948*pow(1.-n.z,5.));return vec4(c,1.);}\n'
+' vec3 N=vec3(cr*A.x-sr*A.y,sr*A.x+cr*A.y,A.z);float df=max(dot(N,LMP),0.),g=B.a;vec3 a=B.rgb,R=vec3(2.*N.z*N.xy,2.*N.z*N.z-1.);R=normalize(R+vec3(w.y*R.z,-w.x*R.z,w.x*R.y-w.y*R.x));float F=.05+.95*pow(1.-N.z,5.);\n'
/* polished dome */
+' if(C.x>-2.5){float pt=uBo[L].a,back=pow(clamp(.5-dot(N.xy,normalize(LMP.xy))*.62,0.,1.),2.2);c=a*(.20+.98*df);if(C.w>0.&&pt<.5)c=mix(c,a*(.42+.30*df+1.05*back),C.w);\n'
+'  if(pt>2.5){float s=pow(max(dot(N,normalize(vec3(w*2.2+vec2(-.16,-.12),1.))),0.),9.);c=a*(.17+.40*df+.30*back)+vec3(.10,.42,1.5)*s*.85;}\n'
+'  else if(pt>1.5){c=a*(.30+.80*pow(df*.5+.5,1.6))*mix(vec3(1.),.72+.42*cos(6.283*(N.z*1.15+w.x*.6+vec3(0.,.36,.70))),.42);}\n'
+'  else if(pt>.5){float ph=C.z+dot(w,vec2(1.7,1.3))+dot(N.xy,vec2(.42,.30));float on=.35+.65*sin(ph*21.+C.z*40.);c=a*(.15+.42*df+.35*back)+pal(ph)*C.w*max(on,0.)*1.15;}\n'
+'  if(C.w<-1.5){float s=max(0.,sin(C.z*61.+dot(w,vec2(41.,33.))+dot(N.xy,vec2(5.,7.))));c+=a*pow(s,14.)*5.+vec3(1.,.72,.40)*pow(s,40.)*1.6;}\n'
+'  else if(C.w<-.5){c=a*(enS(R)*.62+.35*df);}\n'
+'  float dk=1.-sst(.015,.10,dot(a,vec3(.33)));c+=enS(R)*(F+dk*.10)*g*g*1.15+dk*(vec3(.30,.36,.46)*pow(1.-N.z,1.6)*.46+vec3(.012,.013,.018));return vec4(c*C.y,1.);}\n'
/* rough stone */
+' vec3 H=normalize(LMP+vec3(0.,0.,1.));float sp=pow(max(dot(N,H),0.),mix(7.,190.,g*g))*mix(.05,1.5,g*g);c=a*(.13+1.16*df)*C.y+vec3(1.,.95,.86)*sp*.55*C.y;\n'
+' if(C.w>.05)c=mix(c,a*(enS(R)*.95+.42*df+.05)*C.y,C.w);else if(C.w<-2.5){float back=pow(clamp(.5-dot(N.xy,normalize(LMP.xy))*.6,0.,1.),2.);c=a*(.30+.52*df+.85*back)*C.y;}else if(C.w<-1.5){float s=max(0.,sin(C.z*57.+dot(w,vec2(37.,29.))));c+=vec3(.30,.52,1.)*pow(s,60.)*1.5;}\n'
+' if(g>.6)c+=enS(R)*F*g*g*C.y;if(C.w>-1.5){float pu=.72+.28*sin(uT*2.3+v2.x*6.);if(C.z>.01)c+=vec3(6.5,1.25,.10)*C.z*C.z*pu;else if(C.z<-.01)c+=vec3(1.9,.35,4.6)*(-C.z)*pu;}\n'
+' return vec4(c,1.);}\n'
+'void main(){int L=int(v1.x+.5);if(max(abs(vP.x),abs(vP.y))>=1.)discard;cr=cos(v0.w);sr=sin(v0.w);w=uSw+v3.zw+(vec2(fract(v2.x*7.13),fract(v2.x*3.71))-.5)*.24;vec2 t=(vP*.5+.5)*uS;ivec2 mx=ivec2(uS)-1;vec4 c;\n'
+' vec2 dx=dFdx(t)*.25,dy=dFdy(t)*.25;if(uSub>2)c=(one(clamp(ivec2(t+dx+dy),ivec2(0),mx),L)+one(clamp(ivec2(t-dx-dy),ivec2(0),mx),L)+one(clamp(ivec2(t+dx-dy),ivec2(0),mx),L)+one(clamp(ivec2(t-dx+dy),ivec2(0),mx),L))*.25;else c=(one(clamp(ivec2(t+dx+dy),ivec2(0),mx),L)+one(clamp(ivec2(t-dx-dy),ivec2(0),mx),L))*.5;\n'
+' if(c.a<.01)discard;c.rgb*=v1.w<0.?1.+v1.w:1.;c.rgb=mix(c.rgb,c.rgb*2.2+c.a*vec3(.85,.82,.76),clamp(v1.w,0.,1.));o=c*v1.z;}';
/* contact shadow and the coloured light a stone throws on the tray */
var FS_SH=HD+COM+'in vec2 vP;flat in vec4 v0,v1,v2,v3;out vec4 o;uniform vec4 uBo[16];uniform vec2 uSw;void main(){float r=length(vP),lift=v2.w;float s=(1.-sst(.55-lift*.3,1.20+lift*.4,r))*(.80-.35*lift);vec3 c=vec3(0.);if(v1.y<.5){vec2 q=vP-vec2(.20,.26)+uSw*.7;float n=vn(q*5.+v2.x*20.+uSw*4.);float g=exp(-dot(q,q)*4.6)*(.25+1.5*n*n);c=uBo[int(v1.x+.5)].rgb*g*.17*sst(1.28,.62,r);}o=vec4(c,s)*v1.z;}';
/* gold and platinum settings that mark the power gems */
var FS_MT=HD+COM+'in vec2 vP;flat in vec4 v0,v1,v2,v3;out vec4 o;uniform float uT;uniform vec2 uSw;\n'
+'vec4 metal(float d,float w,vec2 g,vec3 a){/* d: distance to the wire centre, w: half width */float aa=fwidth(d);float al=sst(w+aa*.5,w-aa*.5,abs(d));if(al<=0.)return vec4(0.);float k=clamp(d/w,-1.,1.);vec3 N=normalize(vec3(g*k*.92,sqrt(max(.03,1.-k*k*.86))));vec3 R=vec3(2.*N.z*N.xy,2.*N.z*N.z-1.);R=normalize(R+vec3(uSw.y*R.z,-uSw.x*R.z,0.)*1.6);vec3 c=a*(enS(R)*.74+.20*max(dot(N,LMP),0.)+.02);return vec4(c,1.)*al;}\n'
+'float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}\n'
+'void main(){float sp=floor(v2.z+.5);vec4 c=vec4(0.);if(sp<.5||sp==4.)discard;vec3 G=vec3(1.,.56,.13),P=vec3(.70,.76,.86),RG=vec3(1.,.36,.26);vec2 q=vP;float r=length(q);vec2 u=q/max(r,1e-4);\n'
+' if(sp<2.5){vec2 a=sp<1.5?q:q.yx;a.x=abs(a.x);float e=max((a.x-1.075)*.62+abs(a.y)*.78,.83-a.x+abs(a.y)*.30);/* arrowheads */vec2 g=(a.x>.90?vec2(.75,.66*sign(a.y)):vec2(-.9,.3*sign(a.y)))*vec2(sign(sp<1.5?q.x:q.y),1.);if(sp>1.5)g=g.yx;c=metal(e+.045,.052,g,G);float in_=sst(.0,-.02,e);vec3 N=normalize(vec3(g*.55,.85));vec3 R=vec3(2.*N.z*N.xy+uSw*2.,2.*N.z*N.z-1.);c=mix(c,vec4(G*(enS(normalize(R))*.8+.35*max(dot(N,LMP),0.)+.10),1.),in_*(1.-c.a));}\n'
+' else{vec3 a=sp==3.?G:sp==5.?RG:sp==8.?P:G;float w=sp==3.?.085:.070,R0=.925;c=metal(r-R0,w,u,a);\n'
+'  float n=sp==3.?4.:sp==5.?12.:sp==8.?3.:4.,off=sp==6.?.7854:sp==3.?.7854:0.,an=atan(q.y,q.x)+off+(sp==5.?uT*.35:sp==8.?uT*-.5:0.),s=6.2832/n,t=(fract(an/s+.5)-.5)*s;vec2 b=vec2(cos(t),sin(t))*r-vec2(R0-(sp==5.?0.:.045),0.);\n'
+'  if(sp==5.){float bd=length(b);float al=sst(.082,.066,bd);vec3 N=normalize(vec3(b/.075,.8));c=mix(c,vec4(env(normalize(vec3(b*9.+uSw*3.+fract(floor(an/s+.5)*.37),1.)))*vec3(1.1,.95,1.1)+.35+pow(max(0.,sin(uT*3.+floor(an/s+.5)*2.4)),12.)*5.,1.),al);}\n'
+'  else{float ln=sp==3.?.10:.17;vec2 e=abs(b+vec2(ln*.35,0.))-vec2(ln,sp==3.?.070:.052);float bd=length(max(e,0.))+min(max(e.x,e.y),0.)-.030;float al=sst(.006,-.012,bd);vec3 N=normalize(vec3(cos(an-t)*sst(-.06,.0,bd)*.7,sin(an-t)*sst(-.06,.0,bd)*.7,1.));vec3 R=vec3(2.*N.z*N.xy+uSw*1.5,2.*N.z*N.z-1.);c=mix(c,vec4(a*(enS(normalize(R))*.8+.13),1.),al);}}\n'
+' if(c.a<.004)discard;c.rgb*=v1.w<0.?1.+v1.w:1.;o=c*v1.z;}';
/* light added on top: streaks, cores, comet, hint and selection rings */
var FS_OV=HD+COM+'in vec2 vP;flat in vec4 v0,v1,v2,v3;out vec4 o;uniform float uT;float ln(float d,float w){return exp(-d*d/(w*w));}\n'
+'void main(){float sp=floor(v2.z+.5),t=uT+v2.x*7.;vec2 q=vP;float r=length(q),fa=sst(1.30,.75,r);vec3 c=vec3(0.);\n'
+' if(sp==1.||sp==2.){vec2 a=sp<1.5?q:q.yx;float pu=.75+.25*sin(t*3.2);float s=ln(a.y,.050)*.95+ln(a.y,.17)*.30;s*=.60+.75*pow(.5+.5*sin(a.x*4.2-t*5.),3.);c=vec3(1.,.90,.70)*s*pu*sst(1.12,.40,abs(a.x))*1.05;}\n'
+' else if(sp==3.){float pu=.5+.5*sin(t*3.4);c=vec3(1.,.50,.10)*(ln(r,.34)*(.35+.65*pu)*1.1);c+=vec3(1.,.72,.30)*ln(r-.72,.05)*(.25+.45*pu);}\n'
+' else if(sp==4.){float a=atan(q.y,q.x);c=pal(a/6.2832+t*.16)*(ln(r-.98,.10)*.85+ln(r-.98,.035)*.9)*(.7+.3*sin(a*3.-t*4.));}\n'
+' else if(sp==5.){float a=atan(q.y,q.x);float sw=pow(.5+.5*sin(a*3.+log(r+.08)*5.-t*3.6),4.);c=vec3(1.5,.18,1.1)*sw*ln(r-.45,.36)*.42+vec3(1.4,.55,1.3)*ln(r,.16)*(.8+.4*sin(t*5.));}\n'
+' else if(sp==6.||sp==7.){vec2 a=sp==6.?vec2(q.x+q.y,q.x-q.y)*.7071:q;float pu=.72+.28*sin(t*3.6);float s=(ln(a.x,.042)+ln(a.y,.042))*.9+(ln(a.x,.15)+ln(a.y,.15))*.22;s*=.55+.8*pow(.5+.5*sin(r*6.-t*5.5),3.);c=vec3(.45,.85,1.25)*s*pu*sst(1.12,.3,r)*1.0;}\n'
+' else if(sp==8.){float a=atan(q.y,q.x),h=t*2.7,d=mod(h-a,6.2832);float tail=exp(-d*.95)*ln(r-.66,.085)*2.0;vec2 hd=vec2(cos(h),sin(h))*.66;c=vec3(.55,.80,1.4)*tail+vec3(1.3,1.5,1.7)*ln(length(q-hd),.10)*1.8;}\n'
+' c*=fa*step(0.,v1.w+.001);if(v2.y>2.5){/* lucky: a small green clover of light at the corner */vec2 k=(q-vec2(.66,-.66))/.34;float a=atan(k.y,k.x)+.35*sin(uT*1.6),l=length(k),e=l-(.55+.42*abs(cos(a*2.)));float pu=.8+.2*sin(uT*4.);c+=(vec3(.10,1.15,.28)*sst(.10,-.10,e)+vec3(.9,1.5,.7)*ln(e,.07)*.5+vec3(.05,.55,.16)*exp(-l*l*.8)*.9)*pu;}else if(v2.y>.01){float sel=step(1.5,v2.y),k=sel>.5?1.:v2.y;float a=atan(q.y,q.x);float pu=sel>.5?1.:.55+.45*sin(uT*7.);c+=(sel>.5?vec3(1.25,1.2,1.05):vec3(1.5,1.02,.30))*k*pu*(ln(r-1.10,.045)*1.5+ln(r-1.08,.16)*.42)*(sel>.5?.82+.18*sin(a*2.-uT*3.):1.);}\n'
+' o=vec4(c*v1.z,0.);}';
/* effects: glow, shard, shock ring, beam, lightning, dust, flare, stone chip */
var VS_FX=HD+'in vec2 p;in vec4 a0,a1,a2,a3;uniform vec2 uR,uOff;out vec2 vP;flat out vec4 v1,v2;void main(){float c=cos(a0.w),s=sin(a0.w);vec2 q=p*a0.z*a3.xy;vP=p;v1=a1;v2=a2;vec2 w=a0.xy+uOff+vec2(c*q.x-s*q.y,s*q.x+c*q.y);gl_Position=vec4(w.x/uR.x*2.-1.,1.-w.y/uR.y*2.,0.,1.);}';
var FS_FX=HD+COM+'in vec2 vP;flat in vec4 v1,v2;out vec4 o;uniform float uT;float g(float d,float w){return exp(-d*d/(w*w));}\n'
+'void main(){float t=v2.x,r=length(vP);vec3 c=v1.rgb;float a=v1.a;\n'
+' if(t<.5){float k=max(0.,1.-r);o=vec4(c*a*k*k*k,0.);}\n'
+' else if(t<1.5){/* a chip of the stone: three facets, each catching the light in turn */vec2 q=vP;float e=max(max(-q.y-.62,q.y*.5+abs(q.x)*.92-.52),-1.);float al=sst(.03,-.03,e);if(al<.01)discard;float f=q.x*.7+q.y*.4>.05?0.:(q.y>.1?1.:2.);float s=pow(abs(sin(v2.y*1.7+f*2.1+v2.z*6.)),7.);vec3 k=c*(.34+.42*abs(sin(v2.y+f)))+(c*2.4+.9)*s*2.2;o=vec4(k*al,al)*a;}\n'
+' else if(t<2.5){float w=(.020+.050*v2.y)*v2.z,s=g(r-.86,w)+.16*g(r-.72,w*3.);s*=sst(1.,.93,r);o=vec4(c*a*s*1.5,0.);}\n'
+' else if(t<3.5){float n=.65+.7*fb(vec2(vP.x*v2.w*3.-uT*9.,vP.y*2.+v2.z*9.));float s=g(vP.y,.085)*3.2+g(vP.y,.30)*.62*n;s*=sst(1.,.86,abs(vP.x));s*=sst(v2.y,v2.y-.12,abs(vP.x));o=vec4((c*s+vec3(1.)*g(vP.y,.055)*2.2*sst(v2.y,v2.y-.12,abs(vP.x)))*a,0.);}\n'
+' else if(t<4.5){float s=g(vP.y,.16)*2.6+g(vP.y,.55)*.38;o=vec4((c*s+g(vP.y,.10)*1.6)*a,0.);}\n'
+' else if(t<5.5){float n=fb(vP*1.6+v2.z*31.+vec2(0.,v2.y*.4));float k=sst(1.,.15,r+(n-.5)*.9)*a;o=vec4(c*(.5+.6*n)*k,k);}\n'
+' else if(t<6.5){vec2 q=abs(vP);float s=exp(-q.y*26.)*exp(-q.x*4.2)+exp(-q.x*26.)*exp(-q.y*4.2)+.5*exp(-r*11.);s*=sst(1.,.6,max(q.x,q.y));o=vec4(c*a*s*3.4,0.);}\n'
+' else{float e=max(abs(vP.x)*.9+abs(vP.y)*.45,abs(vP.y))-.72+.16*vn(vP*3.+v2.z*17.);float al=sst(.05,-.05,e);if(al<.01)discard;vec3 N=normalize(vec3(vP*.9+vec2(sin(v2.y),cos(v2.y))*.4,.8));o=vec4(c*(.18+1.1*max(dot(N,LMP),0.)),1.)*al*a;}}';
/* the tray: polished stone, carved wells and a metal rim that follows the board's outline */
var VS_Q=HD+'in vec2 p;out vec2 vP;void main(){vP=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var FS_BD=HD+COM+'in vec2 vP;out vec4 o;uniform vec2 uR;uniform float uCs,uPad,uFr;uniform int uRow[12];uniform int uN;uniform vec3 uTint;\n'
+'bool act(ivec2 c){if(c.x<0||c.y<0||c.x>=uN||c.y>=uN)return false;return ((uRow[c.y]>>c.x)&1)==1;}\n'
+'float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}\n'
+'float outl(vec2 g){ivec2 b=ivec2(floor(g));float d=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 c=b+ivec2(i,j);if(act(c)){float r=.16;bool h=act(c+ivec2(1,0))||act(c-ivec2(1,0)),v=act(c+ivec2(0,1))||act(c-ivec2(0,1));vec2 q=g-vec2(c)-.5;d=min(d,bx(q,vec2(.5),r));if(act(c+ivec2(1,0))&&true)d=min(d,bx(q-vec2(.5,0.),vec2(.5,.5),.0));if(act(c+ivec2(0,1)))d=min(d,bx(q-vec2(0.,.5),vec2(.5,.5),.0));if(act(c-ivec2(1,0)))d=min(d,bx(q+vec2(.5,0.),vec2(.5,.5),.0));if(act(c-ivec2(0,1)))d=min(d,bx(q+vec2(0.,.5),vec2(.5,.5),.0));}}return d;}\n'
+'vec3 slab(vec2 p){float v=fb(p*.9+fb(p*1.7)*1.4),k=fb(p*7.);float ve=sst(.020,.0,abs(v-.50))*.30+sst(.008,.0,abs(fb(p*1.6+4.)-.47))*.28;vec3 c=mix(vec3(.010,.011,.013),vec3(.027,.029,.034),v*.7+k*.4)+uTint*(.010+.026*v);return c+(vec3(.022,.024,.028)+uTint*.045)*ve;}\n'
+'void main(){vec2 px=vec2(vP.x,1.-vP.y)*uR,g=(px-uPad)/uCs;float e=.012,d=outl(g),aa=1./uCs;vec2 n=vec2(outl(g+vec2(e,0.))-outl(g-vec2(e,0.)),outl(g+vec2(0.,e))-outl(g-vec2(0.,e)))/(2.*e);n/=max(length(n),1e-3);\n'
+' float fw=uFr>2.5?.0:.135;vec3 c=vec3(0.);float al=0.;/* drop shadow */float sh=(1.-sst(0.,.62,outl(g-vec2(.05,.13))-fw+.05))*.62;al=sh;\n'
+' float glow=uFr<.5?exp(-max(d-fw,0.)*3.6)*.075:0.;c+=(uTint*1.5+vec3(.05,.045,.03))*glow;\n'
+' if(d<fw+aa&&fw>0.){float m=sst(fw+aa*.7,fw-aa*.7,d);float t=clamp(d/fw,0.,1.),k=t*2.-1.;/* rim: a rounded bar with a fine step */float st=sst(.10,.16,t)*sst(.95,.88,t);vec3 N=normalize(vec3(n*(k*1.05*st+(t<.12?-1.2:0.)),1.));vec3 R=vec3(2.*N.z*N.xy,2.*N.z*N.z-1.);float br=vn(vec2(dot(g,vec2(-n.y,n.x))*3.,dot(g,n)*90.))*.10;vec3 a=uFr<.5?vec3(.62,.40,.17):uFr<1.5?vec3(1.,.66,.22):vec3(.55,.72,.80);vec3 r=enS(normalize(R+vec3(br-.05,br-.05,0.)))*.62;vec3 f=a*(r+.24*max(dot(N,LMP),0.)+.035);if(uFr<.5)f=mix(f,vec3(.020,.017,.015)+r*.055,sst(.20,.26,t)*sst(.80,.74,t)*.85);if(uFr>1.5)f=f*.55+vec3(.05,.08,.09);c=mix(c,f,m);al=mix(al,uFr>1.5?.72:1.,m);}\n'
+' if(d<=0.){vec2 c0=floor(g),q=g-c0-.5;float w=bx(q,vec2(.455),.105);vec3 s=slab(g);vec2 l=normalize(LMP.xy);float ew=.045;vec2 wn=normalize(sign(q+vec2(1e-5,2e-5))*max(abs(q)-.35,vec2(.0005)));\n'
/* land between wells, chamfer, then the sunken floor */
+'  float df=.55;vec3 land=s*(1.7+.6*fb(g*3.));land+=vec3(.055)*sst(.0,-.02,abs(w)-.010)*max(0.,dot(wn,-l)+.35);float inn=sst(.004,-.004,w);float fl=sst(-ew*.4,-ew*1.6,w);float shd=sst(-.02,-.34,bx(q-l*-.10,vec2(.455),.105));\n'
+'  vec3 flo=s*(.42+.75*shd)+uTint*.030*shd;float ed=(1.-fl)*inn;float ll=dot(wn,l);vec3 ch=s*(.8+1.6*max(ll,0.))+vec3(.10,.095,.085)*pow(max(ll,0.),2.)*1.1+uTint*.10*max(ll,0.);\n'
+'  c=mix(land,mix(flo,ch,ed),inn);float vg=1.-.22*sst(2.,6.5,length(g-float(uN)*.5+vec2(1.2,1.4)));c*=vg;c*=mix(.45,1.,sst(0.,-.12,d));al=1.;}\n'
+' o=vec4(c,al);}';
var FS_BL=HD+'in vec2 vP;out vec4 o;uniform sampler2D uX;uniform vec4 uLt[10];uniform vec3 uLc[10];uniform int uLn;uniform vec2 uR,uOff;void main(){vec4 b=texture(uX,vP-vec2(uOff.x,-uOff.y)/uR);vec2 p=vec2(vP.x,1.-vP.y)*uR;vec3 l=vec3(0.);for(int i=0;i<10;i++){if(i>=uLn)break;vec2 d=(p-uLt[i].xy)/uLt[i].z;l+=uLc[i]*uLt[i].w*exp(-dot(d,d));}b.rgb+=(b.rgb*3.4+b.a*.018)*l*step(.95,b.a);o=b;}';
var FS_DN=HD+'in vec2 vP;out vec4 o;uniform sampler2D uX;uniform vec2 uD;void main(){vec3 s=vec3(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec3 c=min(texture(uX,vP+(vec2(i,j)*2.-1.)*uD).rgb,vec3(24.));float m=max(c.r,max(c.g,c.b));s+=c*max(0.,m-1.15)/max(m,.001);}o=vec4(s*.25,1.);}';
var FS_BR=HD+'in vec2 vP;out vec4 o;uniform sampler2D uX;uniform vec2 uD;void main(){vec3 s=texture(uX,vP).rgb*.227;s+=(texture(uX,vP+uD*1.385).rgb+texture(uX,vP-uD*1.385).rgb)*.316;s+=(texture(uX,vP+uD*3.231).rgb+texture(uX,vP-uD*3.231).rgb)*.0703;o=vec4(s,1.);}';
var FS_CP=HD+'in vec2 vP;out vec4 o;uniform sampler2D uX,uB;uniform float uK,uFlip;void main(){vec2 u=uFlip>.5?vec2(vP.x,1.-vP.y):vP;vec4 s=texture(uX,u);vec3 c=s.rgb+texture(uB,u).rgb*uK;float m=max(c.r,max(c.g,c.b));float a=clamp(max(s.a,m*.9),0.,1.);if(a<.002){o=vec4(0.);return;}c/=a;m=max(c.r,max(c.g,c.b));c=mix(c,vec3(m),sst_(m)*.62);c*=1.05;c=(c*(2.35*c+.03))/(c*(2.25*c+.55)+.12);c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c*a,a);}';
FS_CP=FS_CP.replace('void main()','float sst_(float m){float t=clamp((m-2.2)/9.,0.,1.);return t*.80;}\nvoid main()');
/* ---------------------------------------------------------------- set-up */
function prog(v,f,n){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(s){var h=gl.createShader(s[0]);gl.shaderSource(h,s[1]);gl.compileShader(h);gl.attachShader(p,h);p['s'+s[0]]=h});['p','a0','a1','a2','a3'].forEach(function(a,i){gl.bindAttribLocation(p,i,a)});gl.linkProgram(p);p.n=n;return p}
function ready(p){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(p.n+': '+(gl.getShaderInfoLog(p['s'+gl.FRAGMENT_SHADER])||gl.getShaderInfoLog(p['s'+gl.VERTEX_SHADER])||gl.getProgramInfoLog(p)));var o={p:p},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var u=gl.getActiveUniform(p,i).name.replace('[0]','');o[u]=gl.getUniformLocation(p,u)}return o}
function vs(d){return VS.replace(HD,HD+d.map(function(x){return'#define '+x+'\n'}).join(''))}
function setup(){
 var ex=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');hdr=!!ex;
 var L={sh:prog(vs(['SH']),FS_SH,'sh'),mt:prog(vs(['PW']),FS_MT,'mt'),gem:prog(vs([]),FS_GEM,'gem'),ov:prog(vs(['PW']),FS_OV,'ov'),fx:prog(VS_FX,FS_FX,'fx'),bd:prog(VS_Q,FS_BD,'bd'),bl:prog(VS_Q,FS_BL,'bl'),dn:prog(VS_Q,FS_DN,'dn'),br:prog(VS_Q,FS_BR,'br'),cp:prog(VS_Q,FS_CP,'cp')};
 for(var k in L)P[k]=ready(L[k]);
 qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 ib=gl.createBuffer();vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(var i=0;i<4;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i+1,1)}
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);envT=studio(true);envS=studio(false);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
function target(w,h){var t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);prm(gl.TEXTURE_2D,gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 if(hdr&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){hdr=false;gl.deleteTexture(t);gl.deleteFramebuffer(f);return target(w,h)}return{t:t,f:f,w:w,h:h}}
function drop(o){if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}}
function targets(){[fbo,b1,b2,boardF].forEach(drop);fbo=target(W,H);var a=Math.max(8,W>>2),b=Math.max(8,H>>2);b1=target(a,b);b2=target(a,b);boardF=target(W,H);boardDirty=true}

/* one slot of the texture array per kind of stone in play */
var MAXS=16,queue=[];
function openAtlas(S){if(atlas)gl.deleteTexture(atlas);atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA16F,S,S,MAXS*3);prm(gl.TEXTURE_2D_ARRAY,gl.NEAREST);SZ=S;slots={};slotN=0;queue=[]}
function up(i,id){var d=bake(id,SZ);gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas);for(var k=0;k<3;k++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i*3+k,SZ,SZ,1,gl.RGBA,gl.FLOAT,d[k])}
function slot(id){var s=slots[id];if(s)return s;var i;if(slotN<MAXS-1)i=slotN++;else{/* reuse the slot nobody is drawing */var use={};sprites.forEach(function(q){use[q.id]=1});i=-1;for(var k in slots)if(!use[k]){i=slots[k].i;delete slots[k];break}if(i<0)return slots[Object.keys(slots)[0]]}
 s=slots[id]={i:i,id:id,ok:false,t:0};queue.push(s);wake();return s}
function work(ms){var t=performance.now();while(queue.length&&performance.now()-t<ms){var s=queue.shift();if(slots[s.id]!==s)continue;up(s.i,s.id);s.ok=true;s.t=now()}}
function now(){return(performance.now()-T0)/1000}

var AB=new Float32Array(64),AC=new Float32Array(64),BO=new Float32Array(64),BC=new Float32Array(64);
var PT={opal:1,pearl:2,moon:3};
function tables(only){for(var id in only||slots){var i=(only||slots)[id].i*4,k=K[id];if(!k){AB[i]=AB[i+1]=AB[i+2]=1;BO[i]=BO[i+1]=BO[i+2]=.1;BO[i+3]=0;AC[i+3]=BC[i+3]=0;continue}
 var c=k.col||[1,1,1],c2=k.col2||c,b=k.body,b2=k.body2||b;for(var j=0;j<3;j++){AB[i+j]=c[j];AC[i+j]=c2[j];BO[i+j]=b[j];BC[i+j]=b2[j]}AB[i+3]=k.fire||0;AC[i+3]=k.rainbow?1:0;BO[i+3]=PT[k.p]||0;BC[i+3]=k.col2?(k.f==='bag'?1:2):0}}

/* ---------------------------------------------------------------- sprites: one per stone on the board */
function sid(o){if(o.stone)return':'+(o.kind||'rock')+':'+(o.kind==='rock'||o.kind==='obs'||!o.kind?Math.max(1,Math.min(o.kind==='obs'?3:2,o.hp)):1)+':'+theme.skin;return o.sp===4?'Prism':theme.set[o.t]||'Ruby'}
function add(o,r,c){var s=o.v={o:o,x:c,y:r,rot:0,sc:1,al:1,fl:0,seed:Math.random(),sel:0,hint:0,sx:1,sy:1,tx:0,ty:0,top:-9,w:0,fix:0};sprites.push(s);look(o);return s}
function look(o){var s=o.v;if(!s)return;s.id=sid(o);slot(s.id);s.st=o.stone?1:0;s.sp=o.stone?0:o.sp||0;if(o.stone&&!s.rs){s.rs=1;s.fix=(o.kind==='rock'||!o.kind)&&o.hp<2?Math.floor(s.seed*4)*1.5708:0}wake()}
function put(o,r,c){var s=o.v;if(!s)return;s.x=c;s.y=r;s.m=null;s.al=1;wake()}
function ez(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
var GR=40;/* cells per second per second */
function fallMs(d){return 1000*Math.sqrt(2*Math.max(0,d)/GR)}
/* how: 'swap' (o rides over the other stone), 'under', 'fall', 'ease' */
function move(o,r,c,ms,how,delay,top){var s=o.v;if(!s)return;s.m={h:how||'ease',x0:s.x,y0:s.y,x1:c,y1:r,t:-(delay||0)/1000,d:Math.max(.001,ms/1000)};s.al=1;s.top=top==null?-9:top;wake()}
function deal(o,q){var s=o.v;if(!s)return;s.m={h:'deal',x0:s.x+q.tx/cs,y0:s.y+q.ty/cs,x1:s.x,y1:s.y,r0:q.r,s0:q.s,t:-q.d/1000,d:q.ms/1000||.6};s.x=s.m.x0;s.y=s.m.y0;s.al=0;wake()}
function kill(o,how,delay){var s=o.v;if(!s)return;o.v=null;s.o=null;s.k={h:how||'pop',t:-(delay||0)/1000};wake()}
function clear(){sprites=[];parts=[];lights=[];bolts=[];wake()}
function act(o,k,v){var s=o&&o.v;if(!s)return;if(k==='sel')s.sel=v?1:0;else if(k==='hint')s.hint=v?1:0;else if(k==='no')s.no=.34;else if(k==='born'){s.bt=.5}else if(k==='hit'){s.ht=.28}else if(k==='flash')s.fl=v||1;wake()}
function step(dt){
 var alive=false,i,s,m,t;
 for(i=0;i<sprites.length;i++){s=sprites[i];s.rot=s.fix;s.sc=1;s.sx=s.sy=1;s.tx=s.ty=0;s.lift=0;if(s.fl>0){s.fl=Math.max(0,s.fl-dt*4);alive=true}
  if((m=s.m)){alive=true;m.t+=dt;t=clamp(m.t/m.d,0,1);
   if(m.h==='swap'||m.h==='under'){var e=ez(t),b=Math.sin(t*Math.PI);s.x=mix(m.x0,m.x1,e);s.y=mix(m.y0,m.y1,e);s.sc=m.h==='swap'?1+.13*b:1-.07*b;s.lift=m.h==='swap'?b:0;s.tx=(m.y1-m.y0)*b*.5;s.ty=(m.x1-m.x0)*b*.5;if(t>=1)s.m=null}
   else if(m.h==='fall'){var tt=Math.max(0,m.t),dist=m.y1-m.y0,y=m.y0+.5*GR*tt*tt;s.x=m.x1;if(y>=m.y1){if(!m.ld){m.ld=tt;s.w=1;if(API.onland)API.onland(dist)}var q=(tt-m.ld)/.24,am=Math.min(.10,.020+.016*dist);if(q>=1){s.y=m.y1;s.m=null}else{s.y=m.y1-am*Math.abs(Math.sin(q*Math.PI*1.5))*Math.pow(1-q,1.4);var sq=Math.max(0,1-q*3.2)*Math.min(.05,.012*dist);s.sx=1+sq;s.sy=1-sq;s.tx=Math.sin(q*9+s.seed*6)*(1-q)*.35;s.ty=Math.cos(q*8+s.seed*9)*(1-q)*.35}}else{s.y=y;s.sy=1+Math.min(.05,tt*.09);s.tx=tt*1.4*(s.seed-.5)}}
   else if(m.h==='deal'){var u=1-Math.pow(1-t,3),bk=1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2);s.x=mix(m.x0,m.x1,u);s.y=mix(m.y0,m.y1,u);s.rot=s.fix+m.r0*(1-u);s.sc=mix(m.s0,1,bk);s.al=m.t<0?0:clamp(t*4,0,1);s.tx=(1-u)*2;if(t>=1){s.m=null;s.al=1}}
   else{var e2=1-Math.pow(1-t,3);s.x=mix(m.x0,m.x1,e2);s.y=mix(m.y0,m.y1,e2);if(t>=1)s.m=null}}
  if(s.no>0){s.no-=dt;alive=true;s.ox=Math.sin((.34-s.no)*44)*.075*(s.no/.34)}else s.ox=0;
  if(s.bt>0){s.bt-=dt;alive=true;t=1-Math.max(0,s.bt)/.5;s.sc*=1+.42*Math.sin(Math.min(1,t*1.15)*Math.PI)*(1-t*.4);s.fl=Math.max(s.fl,.9*(1-t));s.tx+=(1-t)*1.5}
  if(s.ht>0){s.ht-=dt;alive=true;t=1-Math.max(0,s.ht)/.28;s.ox+=Math.sin(t*30)*.05*(1-t);s.fl=Math.max(s.fl,.35*(1-t))}
  if(s.sel){s.sc*=1.09;s.lift=1;s.tx+=Math.sin(now()*3)*.22;s.ty+=Math.cos(now()*2.6)*.22;alive=true}
  if(s.hint){s.sc*=1.03+.05*Math.sin(now()*7);alive=true}
  if(s.k){alive=true;s.k.t+=dt;t=s.k.t/.20;if(t>=1){sprites.splice(i--,1);continue}if(t>0){s.sc*=s.k.h==='fly'?1-t:t<.35?1+t*.55:1.19*(1-(t-.35)/.65);s.fl=Math.max(s.fl,Math.min(1,t*2.6));s.al=clamp((1-t)*2.2,0,1)}}
  if(s.top>-9){s.cl=clamp((s.y-(s.top-1.05))/.75,0,1);if(!s.m)s.top=-9}else s.cl=1}
 for(i=0;i<parts.length;i++){var p=parts[i];p.t+=dt;if(p.t<0)continue;if(p.t>=p.d){parts.splice(i--,1);if(p.end)p.end();continue}p.vx*=1-Math.min(1,dt*(p.dr||0));p.vy*=1-Math.min(1,dt*(p.dr||0));p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=(p.vr||0)*dt;if(p.fn)p.fn(p,dt)}
 for(i=0;i<lights.length;i++){var l=lights[i];l.t+=dt;if(l.t>=l.d)lights.splice(i--,1)}
 if(shk>0){shkT+=dt;shk=Math.max(0,shk-dt*26*Math.max(.4,shk/9));alive=true}
 return alive||parts.length>0||lights.length>0}

/* ---------------------------------------------------------------- effects (cells for positions, linear light for colours) */
function part(o){if(parts.length>1100)return;o.t=-(o.dl||0);o.d=o.d||.6;o.vx=o.vx||0;o.vy=o.vy||0;o.r=o.r||0;o.a=o.a==null?1:o.a;o.sd=Math.random();parts.push(o);wake()}
function glow(x,y,c,k,d,s){if(lights.length<10)lights.push({x:x,y:y,c:c,k:k,d:d||.45,s:s||1.6,t:0});wake()}
function amt(n){return fxl==='low'?0:fxl==='normal'?Math.ceil(n*.55):n}
function gemCol(o){if(!o)return[1,1,1];if(o.stone)return o.kind==='gold'?[1,.62,.15]:o.kind==='obs'?[.42,.12,1]:o.kind==='tnt'?[1,.35,.06]:[.34,.34,.36];var k=K[sid(o)]||K.Ruby,b=k.body,m=Math.max(b[0],b[1],b[2],.05);return[b[0]/m*.85+.05,b[1]/m*.85+.05,b[2]/m*.85+.05]}
function burst(x,y,c,n,big){var m=amt(n),i,a,v;for(i=0;i<m;i++){a=Math.random()*6.283;v=(big?3.2:1.7)+Math.random()*(big?6.5:4.2);part({k:1,x:x+Math.cos(a)*.18,y:y+Math.sin(a)*.18,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2.2,g:17,dr:.9,vr:(Math.random()-.5)*16,r:a,s:.05+Math.random()*(big?.11:.08),c:c,d:.42+Math.random()*.5})}
 if(fxl!=='low'){if(parts.length<340)part({k:0,x:x,y:y,s:big?1.25:.85,c:[c[0]*.9+.12,c[1]*.9+.12,c[2]*.9+.12],d:.24,a:1.0});glow(x,y,c,big?.9:.5,.40,big?1.8:1.2);for(i=0;i<amt(big?4:2);i++)part({k:6,x:x+(Math.random()-.5)*.7,y:y+(Math.random()-.5)*.7,s:.22+Math.random()*.34,c:[1,.97,.9],d:.22+Math.random()*.3,dl:Math.random()*.12,vr:1.5})}}
function chips(x,y,c,n){var i,a,v;for(i=0;i<amt(n);i++){a=Math.random()*6.283;v=1.5+Math.random()*4.5;part({k:7,x:x+Math.cos(a)*.2,y:y+Math.sin(a)*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2.5,g:21,dr:.5,vr:(Math.random()-.5)*14,s:.05+Math.random()*.11,c:[c[0]*(.6+Math.random()*.6),c[1]*(.6+Math.random()*.6),c[2]*(.6+Math.random()*.6)],d:.5+Math.random()*.4})}
 for(i=0;i<amt(4);i++)part({k:5,x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.5,vx:(Math.random()-.5)*1.1,vy:-.3-Math.random()*.6,s:.40+Math.random()*.30,gr:.7,c:[.17,.165,.16],a:.5,d:.7+Math.random()*.4})}
function ring(x,y,c,R,d){if(fxl==='low')return;part({k:2,x:x,y:y,s:.1,R:R||2,c:c,d:d||.5});parts.length&&(parts[parts.length-1].sd=clamp(1.7/(R||2),.22,1));glow(x,y,c,.8,.45,(R||2)*.7)}
function beam(x,y,dir,c,len){if(fxl==='low')return;var L=len||N;part({k:3,x:x,y:y,r:dir==='h'?0:dir==='v'?1.5708:dir==='d1'?.7854:-.7854,s:1,w:L*1.25,h:.62,c:c,d:.42});for(var i=-3;i<4;i+=2){var u=i/3*L*.42,q=dir==='h'?[u,0]:dir==='v'?[0,u]:dir==='d1'?[u*.7,u*.7]:[u*.7,-u*.7];glow(x+q[0],y+q[1],c,1.1,.42,1.7)}for(i=0;i<amt(14);i++){var t=(Math.random()-.5)*L*1.4,e=dir==='h'?[t,0]:dir==='v'?[0,t]:dir==='d1'?[t*.7,t*.7]:[t*.7,-t*.7];part({k:6,x:x+e[0],y:y+e[1],vx:(Math.random()-.5)*1.6,vy:(Math.random()-.5)*1.6,s:.12+Math.random()*.22,c:[1,.95,.85],d:.3+Math.random()*.4,dl:Math.abs(t)*.018})}}
function bolt(x0,y0,x1,y1,c,dl){if(fxl==='low')return;var n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0)*1.7)),px=x0,py=y0,L=Math.hypot(x1-x0,y1-y0)||1,ux=(y1-y0)/L,uy=-(x1-x0)/L;for(var i=1;i<=n;i++){var t=i/n,j=i===n?0:(Math.random()-.5)*.42,x=mix(x0,x1,t)+ux*j,y=mix(y0,y1,t)+uy*j;part({k:4,x:(px+x)/2,y:(py+y)/2,r:Math.atan2(y-py,x-px),s:1,w:Math.hypot(x-px,y-py)*.5+.02,h:.10,c:c,d:.24+Math.random()*.1,dl:dl||0,a:1.1});px=x;py=y}part({k:0,x:x1,y:y1,s:.9,c:c,d:.35,dl:dl||0,a:1.3})}
/* a comet flies an arc from one cell to another, then calls back */
function comet(x0,y0,x1,y1,ms,c,done){var dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,sd=Math.random()<.5?-1:1,mx=clamp((x0+x1)/2-dy/L*(.8+L*.18)*sd,.2,N-1.2),my=clamp((y0+y1)/2+dx/L*(.8+L*.18)*sd-.3,-.2,N-1.2),ac=0;
 part({k:0,x:x0,y:y0,s:.62,c:[c[0]+.4,c[1]+.4,c[2]+.4],d:ms/1000,a:2.4,hold:1,end:done,fn:function(p,dt){var t=ez(clamp(p.t/p.d,0,1))*.55+.45*clamp(p.t/p.d,0,1),s=1-t;p.x=s*s*x0+2*s*t*mx+t*t*x1;p.y=s*s*y0+2*s*t*my+t*t*y1;ac+=dt*(fxl==='low'?20:95);while(ac>1){ac--;part({k:Math.random()<.35?6:0,x:p.x+(Math.random()-.5)*.12,y:p.y+(Math.random()-.5)*.12,vx:(Math.random()-.5)*.7,vy:(Math.random()-.5)*.7,s:.13+Math.random()*.2,c:c,d:.25+Math.random()*.3,a:1.2})}}})}
function shake(n){if(rm||fxl==='low')return;shk=Math.max(shk,n);wake()}

/* ---------------------------------------------------------------- drawing */
var buf=new Float32Array(16*1400);
function use(p,ex){gl.useProgram(p.p);if(p.uR)gl.uniform2f(p.uR,W,H);if(p.uEx)gl.uniform1f(p.uEx,ex||1);if(p.uT)gl.uniform1f(p.uT,now()%1000);if(p.uSw)gl.uniform2f(p.uSw,sway[0],sway[1]);if(p.uEnv||p.uEnS){if(p.uEnv){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,envT);gl.uniform1i(p.uEnv,1)}if(p.uEnS){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,envS);gl.uniform1i(p.uEnS,3)}gl.activeTexture(gl.TEXTURE0)}return p}
function quad(){gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function cell(x){return(pad+(x+.5)*cs)*dpr*Q}
function drawBoard(){boardDirty=false;gl.bindFramebuffer(gl.FRAMEBUFFER,boardF.f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);var p=use(P.bd);gl.uniform1f(p.uCs,cs*dpr*Q);gl.uniform1f(p.uPad,pad*dpr*Q);gl.uniform1i(p.uN,N);gl.uniform1iv(p.uRow,mask);gl.uniform3fv(p.uTint,theme.tint);gl.uniform1f(p.uFr,{glow:0,gold:1,glass:2,none:3}[theme.frame]||0);quad();gl.enable(gl.BLEND)}
function gems(n,list){var u=cs*dpr*Q,j=0;list.forEach(function(s){var sl=slots[s.id];if(!sl||!sl.ok)return;var a=s.al*(s.cl==null?1:s.cl)*clamp((now()-sl.t)*5,0,1);if(a<=.003)return;var ringed=s.sp&&s.sp!==4,sz=u*.5*(s.st?.985:ringed?.80:s.sp===4?.95:.925)*s.sc;
  buf[j++]=cell(s.x+(s.ox||0));buf[j++]=cell(s.y);buf[j++]=sz;buf[j++]=s.rot+(s.sp===4?now()*.35:0);buf[j++]=sl.i;buf[j++]=s.st;buf[j++]=a;buf[j++]=s.fl*.85-(s.dim||0);buf[j++]=s.seed;buf[j++]=s.sel?2:s.hint?1:s.lk?3:0;buf[j++]=s.sp;buf[j++]=s.lift||0;buf[j++]=s.sx*(ringed?1/.80*.955:1);buf[j++]=s.sy*(ringed?1/.80*.955:1);buf[j++]=s.tx;buf[j++]=s.ty});return j/16}
function drawSprites(list){var n=gems(0,list);if(!n)return;/* settings share the buffer, so ringed stones are stored at ring size and shrunk for the stone pass */
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ib);var g2=null,i,any=false;for(i=0;i<n;i++)if(buf[i*16+10]>.5||buf[i*16+9]>.01)any=true;
 gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*16),gl.DYNAMIC_DRAW);
 var p=use(P.sh,1.35);gl.uniform2f(p.uOff,off[0],off[1]);gl.uniform4fv(p.uBo,BO);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
 if(any){p=use(P.mt,1.12);gl.uniform2f(p.uOff,off[0],off[1]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
 for(i=0;i<n;i++){var s=buf[i*16+10];if(s>.5&&s!==4){buf[i*16+12]*=.80/.955;buf[i*16+13]*=.80/.955}}
 gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*16),gl.DYNAMIC_DRAW);
 p=use(P.gem,1);gl.uniform2f(p.uOff,off[0],off[1]);gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas);gl.uniform1i(p.uM,0);gl.uniform1f(p.uS,SZ);gl.uniform1i(p.uSub,sub);gl.uniform4fv(p.uAb,AB);gl.uniform4fv(p.uAc,AC);gl.uniform4fv(p.uBo,BO);gl.uniform4fv(p.uBc,BC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
 if(any){for(i=0;i<n;i++){var s2=buf[i*16+10];if(s2>.5&&s2!==4){buf[i*16+12]*=.955/.80;buf[i*16+13]*=.955/.80}}gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*16),gl.DYNAMIC_DRAW);p=use(P.ov,1.30);gl.uniform2f(p.uOff,off[0],off[1]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}}
function drawParts(){var j=0,u=cs*dpr*Q,i;for(var pass=0;pass<2;pass++)for(i=0;i<parts.length&&j<buf.length-16;i++){var p=parts[i];if(p.t<0)continue;var solid=p.k===5||p.k===7;if((pass===0)!==solid)continue;var t=p.t/p.d,a=p.a,s=p.s,w=p.w||1,h=p.h||1,q=0;
  if(p.k===0)a*=p.hold?1:(1-t)*(1-t);else if(p.k===1){a*=clamp((1-t)*2.4,0,1);s*=1-t*.35}else if(p.k===2){var e=1-Math.pow(1-t,2.6);s=p.R*e;a*=Math.pow(1-t,1.5);q=1-t}else if(p.k===3){q=clamp(t*4.5,0,1)+.12;a*=t<.25?1:1-(t-.25)/.75;h*=1-t*.5}else if(p.k===4)a*=(1-t)*(.6+.4*Math.random());else if(p.k===5){s*=1+(p.gr||0)*t*1.6;a*=Math.sin(Math.min(1,t*1.1+.12)*Math.PI);q=t*3}else if(p.k===6){a*=Math.sin(Math.min(1,t)*Math.PI)}else a*=clamp((1-t)*3,0,1);
  if(p.k===1||p.k===7)q=p.r*1.3+p.t*9;
  buf[j++]=cell(p.x);buf[j++]=cell(p.y);buf[j++]=s*u;buf[j++]=p.r;buf[j++]=p.c[0];buf[j++]=p.c[1];buf[j++]=p.c[2];buf[j++]=Math.max(0,a);buf[j++]=p.k;buf[j++]=q;buf[j++]=p.sd;buf[j++]=w;buf[j++]=w;buf[j++]=h;buf[j++]=0;buf[j++]=0}
 if(!j)return;gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,j),gl.DYNAMIC_DRAW);var g=use(P.fx);gl.uniform2f(g.uOff,off[0],off[1]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,j/16)}
var off=[0,0],LT=new Float32Array(40),LC=new Float32Array(30);
function post(src,dst,flip){gl.disable(gl.BLEND);var bl=lvl<2&&hdr;
 if(bl){var p=use(P.dn);gl.bindFramebuffer(gl.FRAMEBUFFER,b1.f);gl.viewport(0,0,b1.w,b1.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(p.uD,1/src.w,1/src.h);quad();p=use(P.br);var k=[1,2.4];for(var i=0;i<2;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,b2.f);gl.bindTexture(gl.TEXTURE_2D,b1.t);gl.uniform2f(p.uD,k[i]/b1.w,0);quad();gl.bindFramebuffer(gl.FRAMEBUFFER,b1.f);gl.bindTexture(gl.TEXTURE_2D,b2.t);gl.uniform2f(p.uD,0,k[i]/b1.h);quad()}}
 p=use(P.cp);gl.bindFramebuffer(gl.FRAMEBUFFER,dst);gl.viewport(0,0,src.w,src.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,b1.t);gl.uniform1i(p.uB,2);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(p.uK,bl?.30:0);gl.uniform1f(p.uFlip,flip?1:0);quad();gl.enable(gl.BLEND)}
function draw(){
 if(boardDirty)drawBoard();tables();
 off[0]=shk?Math.sin(shkT*67)*shk*.5*dpr*Q:0;off[1]=shk?Math.cos(shkT*59)*shk*.5*dpr*Q:0;
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);
 var p=use(P.bl),n=Math.min(10,lights.length);for(var i=0;i<n;i++){var l=lights[i],q=Math.pow(1-l.t/l.d,1.6);LT[i*4]=cell(l.x);LT[i*4+1]=cell(l.y);LT[i*4+2]=l.s*cs*dpr*Q;LT[i*4+3]=l.k*q;LC[i*3]=l.c[0];LC[i*3+1]=l.c[1];LC[i*3+2]=l.c[2]}
 gl.bindTexture(gl.TEXTURE_2D,boardF.t);gl.uniform1i(p.uX,0);gl.uniform1i(p.uLn,n);if(n){gl.uniform4fv(p.uLt,LT);gl.uniform3fv(p.uLc,LC)}gl.uniform2f(p.uOff,off[0],off[1]);quad();gl.enable(gl.BLEND);
 var a=[],b=[];sprites.forEach(function(s){(s.sel||s.lift||s.k||s.bt>0?b:a).push(s)});b.sort(function(x,y){return(x.lift||0)-(y.lift||0)});drawSprites(a);drawSprites(b);drawParts();post(fbo,null,false)}
var idleN=0,drew=false;
function loop(t){raf=0;if(!on)return;if(drew&&!meter(t-last))return;drew=false;var dt=Math.min(.25,(t-last)/1000||.016);last=t;var sp=spd()||1;
 try{work(queue.length>3?40:14);var a=false,left=dt/sp;while(left>0){a=step(Math.min(.05,left))||a;left-=.05}
  sway[0]+=(swT[0]-sway[0])*Math.min(1,dt*3);sway[1]+=(swT[1]-sway[1])*Math.min(1,dt*3);
  var still=rm||fxl==='low';if(!still){var u=now();sway[2]=0;swT[0]=Math.sin(u*.50)*.13+ptr[0]*.30;swT[1]=Math.cos(u*.41)*.13+ptr[1]*.30}
  idleN++;if(a||queue.length||boardDirty||need>0||(!still&&idleN%(lvl>1?4:2)===0)){draw();drew=true;if(need>0)need--}
  if(on&&(a||queue.length||need>0||!still))raf=requestAnimationFrame(loop)}
 catch(e){trouble(e.message)}}
var need=3,ptr=[0,0],mn=0,ms=0;
function meter(d){/* called after every drawn frame.  Slow device: drop bloom, then samples, then resolution, and at last give the drawn gems back */
 if(FORCE!=null||d>2500)return true;mn++;ms+=d;if(d>37)slow++;var av=ms/mn;if(mn<(av>110?6:50))return true;
 if(slow>mn*.64&&lvl<4){lvl=av>110?Math.max(3,lvl+1):lvl+1;quality()}mn=0;slow=0;ms=0;return true}
var FORCE=null;
function quality(){sub=lvl>0?2:4;var q=lvl>=4?.40:lvl>=3?.55:lvl>=2?.75:1;if(q!==Q){Q=q;size()}}
function wake(){need=Math.max(need,2);if(on&&!raf&&!document.hidden){last=performance.now();drew=false;raf=requestAnimationFrame(loop)}}
function size(){if(!on)return;dpr=Math.min(4,window.devicePixelRatio||1);var side=cs*N+pad*2;while((side*dpr*Q)*(side*dpr*Q)>7.4e6)Q*=.94;W=H=Math.max(16,Math.round(side*dpr*Q));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;targets()}
 cv.style.width=cv.style.height=side+'px';var S=clamp(Math.round(cs*dpr*Q*1.9/8)*8,96,352);if(Math.abs(S-SZ)>Math.max(8,SZ*.10)){clearTimeout(size.t);var go=function(){cache={};openAtlas(S);sprites.forEach(function(s){slot(s.id)});wake()};if(!SZ)go();else size.t=setTimeout(go,160)}boardDirty=true;wake()}
/* a lost or broken surface is replaced by a new one */
var lost=0,bad=0,tries=0;
function trouble(m){try{console.warn('Jewels 3D: '+m)}catch(e){}if(++bad>4)return fail(m);if(!(gl&&gl.isContextLost()))lvl=Math.min(4,lvl+1);on=false;cancelAnimationFrame(raf);raf=0;lost=performance.now()-900}
function anew(){fbo=b1=b2=boardF=null;atlas=null;icons={};setup();on=true;lost=0;SZ=0;Q=lvl>=4?.40:lvl>=3?.55:lvl>=2?.75:1;targets();size()}
function ears(){cv.addEventListener('webglcontextlost',function(e){e.preventDefault();if(this!==cv)return;cancelAnimationFrame(raf);raf=0;on=false;lost=performance.now()});cv.addEventListener('webglcontextrestored',function(){if(this!==cv||on)return;try{anew()}catch(e){trouble(e.message)}})}
function newCanvas(){cv=document.createElement('canvas');cv.id='jcv';cv.setAttribute('aria-hidden','true');gl=window.__ctx(cv,{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL2');if(window.__softgl&&FORCE==null){lvl=4;sub=2;Q=.40}}
function revive(){if(!lost||on||why||document.hidden||!host||!host.offsetWidth||performance.now()-lost<(tries>3?6000:1200))return;lost=performance.now();tries++;try{var s=cv.style.cssText;cv.remove();newCanvas();cv.style.cssText=s;ears();host.insertBefore(cv,host.firstChild);anew()}catch(e){on=false}}
function fail(m){why=m||'';on=false;cancelAnimationFrame(raf);raf=0;if(cv)cv.style.display='none';try{console.warn('Jewels 3D off: '+why)}catch(e){}if(API.onfail)API.onfail(why)}
/* a finished picture of one stone, for the goals bar and the gem list */
var icons={};
function icon(id,px){var k=id+px;if(icons[k])return icons[k];if(!on)return'';try{var i=MAXS-1,o={};o[id]={i:i};var S0=SZ;up(i,id);var sAB=AB.slice(i*4),sBO=BO.slice(i*4);tables(o);
  var f=target(px,px),W0=W,H0=H,bb1=b1,bb2=b2;W=H=px;b1=target(px>>2,px>>2);b2=target(px>>2,px>>2);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.viewport(0,0,px,px);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  buf.set([px/2,px/2,px*.47,0,i,id.charAt(0)===':'?1:0,1,0,.35,0,0,0,1,1,0,0]);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,16),gl.DYNAMIC_DRAW);var p=use(P.gem,1);gl.uniform2f(p.uOff,0,0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas);gl.uniform1i(p.uM,0);gl.uniform1f(p.uS,SZ);gl.uniform1i(p.uSub,4);gl.uniform4fv(p.uAb,AB);gl.uniform4fv(p.uAc,AC);gl.uniform4fv(p.uBo,BO);gl.uniform4fv(p.uBc,BC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1);
  var h=hdr;hdr=false;var out=target(px,px);hdr=h;post(f,out.f,true);var d=new Uint8Array(px*px*4);gl.bindFramebuffer(gl.FRAMEBUFFER,out.f);gl.readPixels(0,0,px,px,gl.RGBA,gl.UNSIGNED_BYTE,d);[f,out,b1,b2].forEach(drop);W=W0;H=H0;b1=bb1;b2=bb2;
  var c=document.createElement('canvas');c.width=c.height=px;var g=c.getContext('2d'),im=g.createImageData(px,px);for(var y=0;y<px*px*4;y+=4){var a=d[y+3]/255||1;im.data[y]=d[y]/a;im.data[y+1]=d[y+1]/a;im.data[y+2]=d[y+2]/a;im.data[y+3]=d[y+3]}g.putImageData(im,0,0);AB.set(sAB,i*4);BO.set(sBO,i*4);need=2;wake();return icons[k]=c.toDataURL()}catch(e){return''}}
function start(h){
 if(on)return true;host=h;try{FORCE=sessionStorage.getItem('jw.q')}catch(e){}
 try{if(cv)cv.remove();newCanvas();setup()}catch(e){why=e.message;gl=null;cv=null;return false}
 ears();clearInterval(start.iv);start.iv=setInterval(revive,900);
 host.insertBefore(cv,host.firstChild);on=true;if(FORCE!=null){lvl=+FORCE||0;sub=lvl>0?2:4}
 var mq=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)');rm=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',function(){rm=mq.matches;wake()});
 document.addEventListener('visibilitychange',wake);window.addEventListener('pointermove',function(e){ptr=[(e.clientY/innerHeight-.5),(e.clientX/innerWidth-.5)]},{passive:true});
 return true}
var API={start:start,retry:function(){if(!on)why=''},get on(){return on},get why(){return why},K:K,add:add,look:look,put:put,move:move,deal:deal,kill:kill,act:act,clear:clear,fallMs:fallMs,burst:burst,chips:chips,ring:ring,beam:beam,bolt:bolt,comet:comet,glow:glow,shake:shake,part:part,col:gemCol,icon:icon,wake:wake,
 layout:function(n,c,rows,left,top){N=n;cs=c;pad=Math.round(c*.62);mask=new Int32Array(12);rows.forEach(function(r,i){for(var j=0;j<r.length;j++)if(r.charAt(j)==='#')mask[i]|=1<<j});if(!on)return;cv.style.left=(left-pad)+'px';cv.style.top=(top-pad)+'px';size()},
 theme:function(t){for(var k in t)theme[k]=t[k];boardDirty=true;if(t.set||t.skin)sprites.forEach(function(s){if(s.o)look(s.o)});wake()},
 level:function(v){fxl=v;wake()},speed:function(f){spd=f},hex:hx,
 _:function(){return{lvl:lvl,Q:Q,W:W,SZ:SZ,slots:Object.keys(slots).length,queue:queue.length,sprites:sprites.length,parts:parts.length,hdr:hdr,raf:raf,sp:sprites}}};
return API})();
(function(){
'use strict';
/* ---------- shared effects: deal + win animations ---------- */
var FX=(function(){
  var DEALS=['fly','drop','spin','fan','scatter','rise','slideL','slideR','zoom','pop','flipin','cornerTL','cornerTR','cornerBL','cornerBR','burst','swirl','tumble','zigzag','hurl'],
  WINS=['confetti','fireworks','rain','bounce','stars','balloons','snow','hearts','coins','sparkle','rings','spiral','meteor','lanterns','bubbles','beams','petals','digits','fountain','equalizer','rainbow'];
  var DEAL_LABELS={fly:'Fly',drop:'Drop',spin:'Spin',fan:'Fan',scatter:'Scatter',rise:'Rise',slideL:'Slide left',slideR:'Slide right',zoom:'Zoom in',pop:'Pop',flipin:'Flip in',cornerTL:'Top-left',cornerTR:'Top-right',cornerBL:'Bottom-left',cornerBR:'Bottom-right',burst:'Burst',swirl:'Swirl',tumble:'Tumble',zigzag:'Zig-zag',hurl:'Hurl'};
  var WIN_LABELS={confetti:'Confetti',fireworks:'Fireworks',rain:'Suit rain',bounce:'Cascade',stars:'Stars',balloons:'Balloons',snow:'Snowfall',hearts:'Hearts',coins:'Gold coins',sparkle:'Sparkle',rings:'Ripples',spiral:'Spiral',meteor:'Meteors',lanterns:'Lanterns',bubbles:'Bubbles',beams:'Light beams',petals:'Petals',digits:'Digit rain',fountain:'Fountain',equalizer:'Equalizer',rainbow:'Rainbow'};
  var cur='fly',on=false,cv=null,raf=0,zz=false;
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function begin(style){clearTimeout(tm);on=true;cur=(style==='random'||!style)?pick(DEALS):style}
  var tm=0;
  function end(){on=false}
  function finish(els,ms){clearTimeout(tm);tm=setTimeout(function(){clean(els);on=false},ms)}
  // returns [x0,y0] start position for a card that will land at (tx,ty); sets start look, then schedules the landing look
  function start(el,tx,ty,sx,sy,W,H,w){
    if(!on||cur==='off')return [sx,sy];
    var x=sx,y=sy;el.style.opacity='0';
    if(cur==='fly'){el.style.rotate=(Math.random()*40-20)+'deg'}
    else if(cur==='drop'){x=tx;y=-w*2;el.style.rotate=(Math.random()*30-15)+'deg'}
    else if(cur==='spin'){x=tx;y=ty;el.style.scale='0';el.style.rotate='540deg'}
    else if(cur==='fan'){x=W/2-w/2;y=H+w;el.style.rotate=(Math.random()*160-80)+'deg'}
    else if(cur==='rise'){x=tx;y=H+w;el.style.rotate=(Math.random()*20-10)+'deg'}
    else if(cur==='slideL'){x=-2*w;y=ty}
    else if(cur==='slideR'){x=W+w;y=ty}
    else if(cur==='zoom'){x=tx;y=ty;el.style.scale='3'}
    else if(cur==='pop'){x=tx;y=ty;el.style.scale='0'}
    else if(cur==='flipin'){x=tx;y=ty;el.style.rotate='180deg';el.style.scale='.3'}
    else if(cur==='cornerTL'){x=-w;y=-w;el.style.rotate='-90deg'}
    else if(cur==='cornerTR'){x=W;y=-w;el.style.rotate='90deg'}
    else if(cur==='cornerBL'){x=-w;y=H;el.style.rotate='90deg'}
    else if(cur==='cornerBR'){x=W;y=H;el.style.rotate='-90deg'}
    else if(cur==='burst'){x=W/2-w/2;y=H/2-w;el.style.scale='.2';el.style.rotate=(Math.random()*360-180)+'deg'}
    else if(cur==='swirl'){x=W/2-w/2;y=H/2-w;el.style.scale='0';el.style.rotate='1080deg'}
    else if(cur==='tumble'){x=tx+(Math.random()*2-1)*w*3;y=-2*w;el.style.rotate=(Math.random()<.5?-1:1)*720+'deg'}
    else if(cur==='zigzag'){zz=!zz;x=zz?-2*w:W+w;y=ty-w*2;el.style.rotate=(zz?-1:1)*40+'deg'}
    else if(cur==='hurl'){x=sx;y=sy;el.style.scale='.3';el.style.rotate='720deg'}
    else{var side=Math.floor(Math.random()*4);x=side<2?(side?W+w:-2*w):Math.random()*W;y=side>=2?(side===2?-2*w:H+w):Math.random()*H;el.style.rotate=(Math.random()*720-360)+'deg'}
    el.style.transitionDuration=(cur==='fly'||cur==='hurl'?'.45s':'.6s')+',.6s,.6s,.3s';
    setTimeout(function(){el.style.opacity='1';el.style.rotate='0deg';el.style.scale='1'},30);
    return [x,y];
  }
  function clean(els){Object.keys(els).forEach(function(k){var e=els[k];e.style.transitionDuration='';e.style.transitionDelay='';e.style.rotate='';e.style.scale='';e.style.opacity=''})}
  /* ----- win ----- */
  function canvas(){
    if(cv)cv.remove();cv=document.createElement('canvas');cv.id='fxc';var d=window.devicePixelRatio||1;
    cv.width=innerWidth*d;cv.height=innerHeight*d;document.body.appendChild(cv);var g=cv.getContext('2d');g.scale(d,d);return g;
  }

  /* ----- extra win animations: whole-frame drawers; S = persistent state ----- */
  var EX={};
  function rr(a,b){return a+Math.random()*(b-a)}
  function sprites(list,n,vyMin,vyMax,sway,fromBottom,size){return function(g,S,dt,el,W,H){
    if(!S.p){S.p=[];for(var i=0;i<n;i++)S.p.push({x:rr(0,W),y:fromBottom?rr(H,H*1.8):rr(-H,0),vy:fromBottom?-rr(vyMin,vyMax):rr(vyMin,vyMax),s:rr(size[0],size[1]),t:list[Math.floor(Math.random()*list.length)],ph:rr(0,6),r:rr(-.5,.5)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.6+p.ph)*sway*dt;g.save();g.translate(p.x,p.y);g.rotate(Math.sin(el*1.3+p.ph)*.5);g.font=p.s+'px serif';g.textAlign='center';g.fillText(p.t,0,0);g.restore()})}}
  EX.snow=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<130;i++)S.p.push({x:rr(0,W),y:rr(-H,0),vy:rr(50,160),r:rr(2,6),ph:rr(0,6)})}
    g.fillStyle='rgba(255,255,255,.92)';S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.4+p.ph)*28*dt;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill()})};
  EX.hearts=sprites(['❤️','💖','💗','💕','♥'],36,110,300,40,true,[28,60]);
  EX.lanterns=sprites(['🏮','🏮','✨','🏮'],26,70,160,30,true,[36,66]);
  EX.petals=sprites(['🌸','🌸','🌺','🌼','🌷'],44,60,170,70,false,[24,44]);
  EX.coins=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<70;i++)S.p.push({x:rr(0,W),y:rr(-H,0),vy:rr(200,420),r:rr(12,22),ph:rr(0,6),sp:rr(4,9)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;var sx=Math.abs(Math.cos(el*p.sp+p.ph));g.save();g.translate(p.x,p.y);g.scale(Math.max(.15,sx),1);g.fillStyle='#ffc83d';g.beginPath();g.arc(0,0,p.r,0,6.283);g.fill();g.strokeStyle='#b8860b';g.lineWidth=2.5;g.stroke();g.fillStyle='#b8860b';g.font='900 '+p.r+'px sans-serif';g.textAlign='center';g.fillText('$',0,p.r*.35);g.restore()})};
  EX.sparkle=function(g,S,dt,el,W,H){if(!S.p)S.p=[];if(Math.random()<.6)for(var k=0;k<3;k++)S.p.push({x:rr(0,W),y:rr(0,H),life:1,s:rr(14,38),c:['#fff','#ffe58a','#9fe8ff','#ffb3d9'][Math.floor(Math.random()*4)]});
    S.p=S.p.filter(function(p){return p.life>0});S.p.forEach(function(p){p.life-=dt*1.1;var a=Math.sin(Math.max(0,p.life)*Math.PI),s=p.s*a;g.globalAlpha=a;g.fillStyle=p.c;g.beginPath();g.moveTo(p.x,p.y-s);g.quadraticCurveTo(p.x,p.y,p.x+s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y+s);g.quadraticCurveTo(p.x,p.y,p.x-s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y-s);g.fill()});g.globalAlpha=1};
  EX.rings=function(g,S,dt,el,W,H){if(!S.p)S.p=[];S.n=(S.n||0)+dt;if(S.n>.28){S.n=0;S.p.push({x:rr(W*.15,W*.85),y:rr(H*.15,H*.85),r:0,c:['#4fd1ff','#ffc83d','#ff5c7a','#7cff8a','#c48bff'][Math.floor(Math.random()*5)]})}
    S.p=S.p.filter(function(p){return p.r<260});S.p.forEach(function(p){p.r+=dt*230;g.globalAlpha=Math.max(0,1-p.r/260);g.strokeStyle=p.c;g.lineWidth=5;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.stroke();g.beginPath();g.arc(p.x,p.y,p.r*.6,0,6.283);g.stroke()});g.globalAlpha=1};
  EX.spiral=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<140;i++)S.p.push({a:rr(0,6.283),d:rr(0,1),c:['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'][i%6]})}
    S.p.forEach(function(p){p.a+=dt*2.2;p.d+=dt*.42;if(p.d>1.3)p.d=0;var r=p.d*Math.max(W,H)*.75;g.globalAlpha=Math.max(0,1.2-p.d);g.fillStyle=p.c;g.beginPath();g.arc(W/2+Math.cos(p.a+p.d*5)*r,H/2+Math.sin(p.a+p.d*5)*r,3+p.d*7,0,6.283);g.fill()});g.globalAlpha=1};
  EX.meteor=function(g,S,dt,el,W,H){if(!S.p)S.p=[];if(Math.random()<.35)S.p.push({x:rr(W*.2,W*1.2),y:rr(-120,H*.3),vx:-rr(380,700),vy:rr(380,700),l:rr(60,150)});
    S.p=S.p.filter(function(p){return p.x>-200&&p.y<H+200});S.p.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;var n=Math.hypot(p.vx,p.vy),ux=p.vx/n,uy=p.vy/n,gr=g.createLinearGradient(p.x,p.y,p.x-ux*p.l,p.y-uy*p.l);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,200,61,0)');g.strokeStyle=gr;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-ux*p.l,p.y-uy*p.l);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,4,0,6.283);g.fill()})};
  EX.bubbles=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<55;i++)S.p.push({x:rr(0,W),y:rr(H,H*1.7),vy:-rr(60,200),r:rr(10,44),ph:rr(0,6)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.5+p.ph)*24*dt;g.strokeStyle='rgba(170,235,255,.9)';g.fillStyle='rgba(170,235,255,.16)';g.lineWidth=2.5;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.18,0,6.283);g.fill()})};
  EX.beams=function(g,S,dt,el,W,H){var cx=W/2,cy=H*.55,L=Math.max(W,H)*1.3,cols=['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#ffffff'];g.globalCompositeOperation='lighter';
    for(var i=0;i<8;i++){var a=el*.9*(i%2?-1:1)+i*.785,gr=g.createLinearGradient(cx,cy,cx+Math.cos(a)*L,cy+Math.sin(a)*L);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,L,a-.07,a+.07);g.closePath();g.fill()}g.globalCompositeOperation='source-over'};
  EX.digits=function(g,S,dt,el,W,H){if(!S.p){S.p=[];var n=Math.floor(W/26);for(var i=0;i<n;i++)S.p.push({x:i*26+8,y:rr(-H,0),vy:rr(160,380),t:[]})}
    g.font='900 22px monospace';S.p.forEach(function(p){p.y+=p.vy*dt;for(var k=0;k<9;k++){g.globalAlpha=Math.max(0,1-k*.12);g.fillStyle=k?'#3ddc6b':'#d8ffe3';g.fillText(String((Math.floor(el*9+p.x*7+k*3))%9+1),p.x,p.y-k*24)}if(p.y-220>H)p.y=rr(-200,0)});g.globalAlpha=1};
  EX.fountain=function(g,S,dt,el,W,H){if(!S.p)S.p=[];for(var k=0;k<5;k++)S.p.push({x:W/2,y:H,vx:rr(-170,170),vy:-rr(560,900),c:['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'][Math.floor(Math.random()*6)],r:rr(3,7)});
    S.p=S.p.filter(function(p){return p.y<H+40});S.p.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill()})};
  EX.equalizer=function(g,S,dt,el,W,H){var n=Math.max(8,Math.floor(W/34)),bw=W/n,cols=['#ff5c7a','#ffc83d','#7cff8a','#4fd1ff','#c48bff'];
    for(var i=0;i<n;i++){var h=(Math.sin(el*5+i*.7)*.5+.5)*(Math.sin(el*2.3+i*1.9)*.3+.7)*H*.55+20;g.fillStyle=cols[i%5];g.fillRect(i*bw+3,H-h,bw-6,h);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(i*bw+3,H-h-8,bw-6,5)}};
  EX.rainbow=function(g,S,dt,el,W,H){var cols=['#ff4d4d','#ff9f40','#ffe14d','#4ddc6b','#4fa8ff','#8b5cf6'],cx=W/2,cy=H*.7,k=Math.min(1,el/1.1);g.lineWidth=22;
    cols.forEach(function(c,i){var r=Math.min(W*.46,260)-i*20;g.strokeStyle=c;g.globalAlpha=.92;g.beginPath();g.arc(cx,cy,r,Math.PI,Math.PI+Math.PI*k);g.stroke()});g.globalAlpha=1;
    g.font='54px serif';g.textAlign='center';g.fillText('☁️',cx-Math.min(W*.46,260),cy+20);g.fillText('☁️',cx+Math.min(W*.46,260),cy+20);
    if(!S.p){S.p=[];for(var i=0;i<40;i++)S.p.push({x:rr(0,W),y:rr(-H*.6,0),vy:rr(100,260),c:cols[i%6]})}S.p.forEach(function(p){p.y+=p.vy*dt;g.fillStyle=p.c;g.fillRect(p.x,p.y,6,12)})};
  function win(style){
    if(style==='off')return;if(!style||style==='random')style=pick(WINS);
    cancelAnimationFrame(raf);var g=canvas(),W=innerWidth,H=innerHeight,P=[],t0=performance.now(),T=3800,cols=['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'];
    function R(a,b){return a+Math.random()*(b-a)}
    var fireAt=[0,.35,.75,1.2,1.7,2.2],fired=0,clear=true,EXS=null;
    if(style==='confetti'){for(var i=0;i<170;i++)P.push({x:R(0,W),y:R(-H,0),vx:R(-60,60),vy:R(120,320),r:R(0,6),vr:R(-8,8),w:R(6,12),h:R(10,18),c:pick(cols)})}
    if(style==='rain'){var su=['♠','♥','♦','♣'];for(var i=0;i<60;i++){var k=Math.floor(Math.random()*4);P.push({x:R(0,W),y:R(-H,0),vy:R(140,380),s:R(26,60),t:su[k],c:k===1||k===2?'#ff5c7a':'#ffffff',ph:R(0,6),vx:R(-20,20)})}}
    if(style==='bounce'){clear=false;var rk=['A','K','Q','J','10','9','8','7'],su2=['♠','♥','♦','♣'];for(var i=0;i<14;i++)P.push({x:R(40,W-80),y:R(-300,-40),vx:R(-190,190),vy:R(0,120),w:54,h:76,t:rk[i%8]+su2[i%4],c:i%4===1||i%4===2?'#d02a3a':'#111',born:i*160})}
    if(style==='stars'){for(var i=0;i<90;i++){var a=R(0,6.283),sp=R(120,520);P.push({x:W/2,y:H/2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:R(14,40),r:R(0,6),vr:R(-6,6),c:pick(['#ffc83d','#ffe58a','#fff','#ff9f40'])})}}
    if(style==='balloons'){var bc=['🎈','🎈','⭐','🎉','🎈'];for(var i=0;i<28;i++)P.push({x:R(0,W),y:R(H,H*1.8),vy:R(-260,-120),s:R(34,64),t:pick(bc),ph:R(0,6)})}
    var last=t0;
    function frame(now){
      var el=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
      if(clear)g.clearRect(0,0,W,H);
      if(EX[style]){if(!EXS)EXS={};EX[style](g,EXS,dt,el,W,H)}
      else if(style==='fireworks'){
        g.fillStyle='rgba(0,0,0,.0)';
        while(fired<fireAt.length&&el>=fireAt[fired]){var cx=R(W*.15,W*.85),cy=R(H*.15,H*.5),c=pick(cols),n=70;for(var i=0;i<n;i++){var a=i/n*6.283+R(-.1,.1),sp=R(90,330);P.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,c:c})}fired++}
        P.forEach(function(p){p.vy+=240*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.62;if(p.life>0){g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,3.2,0,6.283);g.fill()}});g.globalAlpha=1;
      }else P.forEach(function(p){
        if(style==='confetti'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}
        else if(style==='rain'){p.y+=p.vy*dt;p.x+=Math.sin(el*2+p.ph)*30*dt+p.vx*dt;g.font='900 '+p.s+'px sans-serif';g.fillStyle=p.c;g.globalAlpha=.9;g.fillText(p.t,p.x,p.y);g.globalAlpha=1}
        else if(style==='bounce'){if(el*1000<p.born)return;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y+p.h>H){p.y=H-p.h;p.vy*=-.78;if(Math.abs(p.vy)<40)p.vy=-40}if(p.x<0||p.x+p.w>W){p.vx*=-1;p.x=Math.max(0,Math.min(W-p.w,p.x))}
          g.fillStyle='#fffdf5';g.strokeStyle='#999';g.lineWidth=1.5;g.beginPath();if(g.roundRect)g.roundRect(p.x,p.y,p.w,p.h,7);else g.rect(p.x,p.y,p.w,p.h);g.fill();g.stroke();g.fillStyle=p.c;g.font='900 24px sans-serif';g.fillText(p.t,p.x+6,p.y+32)}
        else if(style==='stars'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.992;p.vy*=.992;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.max(0,1-el/T*1000*.95);g.fillStyle=p.c;g.font='900 '+p.s+'px sans-serif';g.textAlign='center';g.fillText('★',0,p.s/3);g.restore()}
        else if(style==='balloons'){p.y+=p.vy*dt;p.x+=Math.sin(el*2+p.ph)*40*dt;g.font=p.s+'px serif';g.fillText(p.t,p.x,p.y)}
      });
      if(el*1000<T)raf=requestAnimationFrame(frame);else{if(cv){cv.remove();cv=null}}
    }
    raf=requestAnimationFrame(frame);
  }
  return {finish:finish,DEAL_LABELS:DEAL_LABELS,WIN_LABELS:WIN_LABELS,begin:begin,end:end,start:start,clean:clean,win:win,DEALS:DEALS,WINS:WINS,get on(){return on}};
})();
var $=function(id){return document.getElementById(id)};
var LINK_HTML='<a class="xlink" data-go="hub">🏠 Home</a><a class="xlink" data-go="golf">⛳ Golf</a><a class="xlink" data-go="klondike">♠ Klondike</a><a class="xlink" data-go="freecell">♣ FreeCell</a><a class="xlink" data-go="sudoku">▦ Sudoku</a><a class="xlink" data-go="mahjong">🀄 Mahjong</a>';
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function fmt(t){t=Math.max(0,Math.floor(t));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
var SPD=1,EP=0;function sleep(ms){var e=EP;return new Promise(function(r){setTimeout(function(){if(e===EP)r()},ms*SPD)})}
function rnd(a,b){return a+Math.random()*(b-a)}

/* ---------- gems ---------- */
var N=8,NT=7;
var SHAPEDEF=(function(){
  var S=[]; // [name, fn(x,y,r,c)] x=c-3.5,y=r-3.5
  function add(n,f){S.push([n,f])}
  function ax(v){return Math.abs(v)}
  add('Diamond',function(x,y){return ax(x)+ax(y)<=4});
  add('Circle',function(x,y){return x*x+y*y<=16.5});
  add('Ring',function(x,y){var d=x*x+y*y;return d<=17&&d>=3.5});
  add('Plus',function(x,y){return ax(x)<=1.5||ax(y)<=1.5});
  add('Big X',function(x,y){return ax(ax(x)-ax(y))<=1.2});
  add('Heart',function(x,y){var u=x/3.7,v=-(y-.3)/3.7;var a=u*u+v*v-1;return a*a*a-u*u*v*v*v<=0});
  add('Triangle',function(x,y,r){return ax(x)<=(r+1)/2});
  add('Down Triangle',function(x,y,r){return ax(x)<=(8-r)/2});
  add('Hourglass',function(x,y){return ax(x)<=ax(y)+.6});
  add('Bow Tie',function(x,y){return ax(y)<=ax(x)+.6});
  add('Staircase',function(x,y,r,c){return c<=r});
  add('Frame',function(x,y){return Math.max(ax(x),ax(y))>=1.6});
  add('Cut Corners',function(x,y,r,c){return !((r<1||r>6)&&(c<1||c>6))});
  add('Fortress',function(x,y,r,c){return r<=4||c%2===0});
  add('Arrow Up',function(x,y,r){return r<4?ax(x)<=r+.6:ax(x)<=1.6});
  add('House',function(x,y,r){return r<3?ax(x)<=r+.6:ax(x)<=3.1});
  add('Tree',function(x,y,r){return r<6?ax(x)<=(r+1)*.62+.2:ax(x)<=.9});
  add('Moon',function(x,y){return x*x+y*y<=16.5&&(x-1.6)*(x-1.6)+y*y>=9});
  add('Star',function(x,y){var a=Math.atan2(y,x)+Math.PI/2,k=Math.cos(2.5*Math.asin(Math.sin(a*2.5))*0)||1;var R=2.2+1.9*Math.pow(Math.abs(Math.cos(2.5*a)),1.5);return Math.hypot(x,y)<=R});
  add('Butterfly',function(x,y){return ax(x)>=.6&&ax(x)<=4&&ax(y)<=ax(x)*.95+.7&&!(ax(x)<1.5&&ax(y)>2)||ax(x)<.6&&ax(y)<=1.6});
  add('Mushroom',function(x,y,r){return r<4?x*x/16+(y+.5)*(y+.5)/10<=1.1||false:ax(x)<=1.6});
  add('Letter T',function(x,y,r){return r<3||ax(x)<=1.6});
  add('Letter H',function(x,y,r){return ax(x)>=1.6||(r>=3&&r<=4)});
  add('Letter U',function(x,y,r){return ax(x)>=1.6||r>=5});
  add('Letter O',function(x,y){return Math.max(ax(x),ax(y))>=1.6&&ax(x)+ax(y)<=6});
  add('Letter S',function(x,y,r,c){return r<2||(r>=3&&r<5)||r>=6?true:(r<3?c<=2:c>=5)||r===2&&c<=3||r===5&&c>=4});
  add('Zigzag',function(x,y,r,c){var o=Math.floor(r/2)%2?2:0;return c>=o&&c<o+6});
  add('Waves',function(x,y,r,c){return ax(y+1.8*Math.sin(c*.9))<=2.5});
  add('Lattice',function(x,y,r,c){return !(r%3===1&&c%3===1)});
  add('Windows',function(x,y,r,c){return !((r===2||r===5)&&(c===2||c===5))});
  add('Checker Gaps',function(x,y,r,c){return !((r+c)%4===3&&r>0&&r<7&&c>0&&c<7)});
  add('Comb',function(x,y,r,c){return r>=5||c%2===0});
  add('Slanted',function(x,y,r,c){return c-r<=3&&r-c<=3});
  add('Diagonal Band',function(x,y,r,c){return ax(r-c)<=2});
  add('Anti Band',function(x,y,r,c){return ax(r+c-7)<=2});
  add('Crescent Moon',function(x,y){return x*x+y*y<=16.5&&(x+1.8)*(x+1.8)+y*y>=11});
  add('Dumbbell',function(x,y){return (ax(x)>=2.4&&ax(y)<=2.1)||ax(y)<=.6});
  add('Pinwheel',function(x,y,r,c){return (r<4&&c<4&&!(r<2&&c<2))||(r<4&&c>=4&&!(r>=2&&c<6))||(r>=4&&c>=4&&!(r>=6&&c>=6))||(r>=4&&c<4&&!(r<6&&c>=2))});
  add('Rocket',function(x,y,r){return r<2?ax(x)<=.6+r*.5:r<6?ax(x)<=1.6:ax(x)<=3.1&&(r===6||ax(x)>=1.6)});
  add('Chevron',function(x,y){return ax(y-(ax(x)-2))<=1.6});
  add('Sword',function(x,y,r){return r<5?ax(x)<=.6:r===5?ax(x)<=2.6:ax(x)<=.6||r===7&&ax(x)<=1.6});
  add('Key',function(x,y,r){return r<3?(ax(x)<=2.6&&(r!==1||ax(x)>=1.6)):ax(x)<=.6||(r>=5&&x>=0&&x<=2)});
  add('Spiral Gap',function(x,y,r,c){return !(r===3&&c<5)&&!(r===5&&c>1)&&!(r===1&&c<6&&c>1&&false)});
  add('Hex',function(x,y){return ax(y)<=3.6&&ax(x)*.87+ax(y)*.5<=3.7&&ax(x)<=3.9});
  add('Skull',function(x,y,r){return r<5?x*x/15+(y+.6)*(y+.6)/14<=1&&!((r===3||r===4)&&(ax(x)===1.5||ax(x)===2.5)&&false):ax(x)<=1.6&&r<7});
  add('Fish',function(x,y){return x*x/10+y*y/6.5<=1||(x>=1.8&&ax(y)<=(x-1.2)*1.1)});
  add('Duck Pond',function(x,y){return x*x/14+y*y/12<=1.05&&!((ax(x)<=.6||ax(y)<=.6)&&x*x+y*y<=2.2)});
  add('Mountains',function(x,y,r,c){var h=[3,5,7,5,4,6,3,2][c];return r>=8-h});
  add('Skyline',function(x,y,r,c){var h=[4,6,3,7,5,8,4,6][c];return r>=8-h});
  add('Gem',function(x,y,r){return r<3?ax(x)<=2.6-(2-r)*0&&ax(x)<=r+1.6:ax(x)<=4.2-(r-2)*.75});
  return S;
})();
var SHAPES=(function(){
  var out=[{n:'Square',m:['########','########','########','########','########','########','########','########']}];
  SHAPEDEF.forEach(function(d){var m=[];for(var r=0;r<8;r++){var s='';for(var c=0;c<8;c++)s+=d[1](c-3.5,r-3.5,r,c)?'#':'.';m.push(s)}out.push({n:d[0],m:m})});
  return out;
})();

window.__TOURB=function(){return SHAPES.map(function(s,i){return [i,s.n]})};
var CURM=SHAPES[0].m;
function act(r,c){return r>=0&&r<N&&c>=0&&c<N&&CURM[r].charAt(c)==='#'}
function pickShape(def){var s=cfg.shape;if(s!=null&&s!=='auto'&&SHAPES[+s])return +s;if(def.n&&def.n>0&&cfg.mode==='campaign')return def.n<=2?0:((def.n-3)%50)+1;return (def.seed||1)%51}
var GEM=[
 {n:'Ruby',c1:'#ff9aa8',c2:'#e2263d',c3:'#7d0a1a',pts:'50,6 92,38 50,94 8,38',f:'M8 38H92M50 6L30 38L50 94L70 38Z',sym:'◆'},
 {n:'Sapphire',c1:'#9ad0ff',c2:'#2a7de1',c3:'#0b2f7a',pts:'28,10 72,10 94,50 72,90 28,90 6,50',f:'M28 10L40 50L28 90M72 10L60 50L72 90M40 50H60',sym:'⬢'},
 {n:'Emerald',c1:'#9dfcc0',c2:'#14b85c',c3:'#06552a',pts:'26,8 74,8 92,26 92,74 74,92 26,92 8,74 8,26',f:'M26 8L34 34H66L74 8M34 34V66H66V34M26 92L34 66M74 92L66 66',sym:'■'},
 {n:'Topaz',c1:'#fff3a0',c2:'#f5c518',c3:'#8a5d00',pts:'50,6 77,16 93,40 93,64 77,86 50,94 23,86 7,64 7,40 23,16',f:'M50 6L50 94M7 40H93M7 64H93M23 16L77 86M77 16L23 86',sym:'●'},
 {n:'Amethyst',c1:'#e0b4ff',c2:'#9b3fe0',c3:'#470a7a',pts:'50,6 94,84 6,84',f:'M50 6L50 84M28 45L72 45M6 84L50 45L94 84',sym:'▲'},
 {n:'Citrine',c1:'#ffd3a0',c2:'#ff8a1f',c3:'#8f3b00',pts:'18,10 82,10 94,28 94,72 82,90 18,90 6,72 6,28',f:'M18 10L34 50L18 90M82 10L66 50L82 90M34 50H66',sym:'♦'},
 {n:'Aquamarine',c1:'#c8fffa',c2:'#19c9c1',c3:'#04585a',pts:'50,6 82,30 94,62 70,94 30,94 6,62 18,30',f:'M50 6L50 60M18 30L50 60L82 30M6 62L50 60L94 62',sym:'✦'}
];
var defs='';GEM.forEach(function(g,i){defs+='<linearGradient id="gg'+i+'" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="'+g.c1+'"/><stop offset=".5" stop-color="'+g.c2+'"/><stop offset="1" stop-color="'+g.c3+'"/></linearGradient>'});
GEM.forEach(function(g,i){defs+='<clipPath id="gc'+i+'"><polygon points="'+g.pts+'"/></clipPath>'});
defs+='<linearGradient id="gst" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#b9c0c9"/><stop offset=".6" stop-color="#6f7885"/><stop offset="1" stop-color="#3b424d"/></linearGradient><linearGradient id="ggr" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#8f8a96"/><stop offset=".6" stop-color="#4f4a58"/><stop offset="1" stop-color="#25222c"/></linearGradient>';
document.getElementById('defs').innerHTML='<defs>'+defs+'</defs>';
function gemSvg(t){var g=GEM[t];return '<svg viewBox="0 0 100 100"><polygon points="'+g.pts+'" fill="url(#gg'+t+')" stroke="'+g.c3+'" stroke-width="4" stroke-linejoin="round"/><path d="'+g.f+'" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" fill="none"/><ellipse cx="'+(g.n==='Amethyst'?44:34)+'" cy="'+(g.n==='Amethyst'?52:26)+'" rx="'+(g.n==='Amethyst'?9:12)+'" ry="'+(g.n==='Amethyst'?5:7)+'" fill="#fff" opacity=".55" clip-path="url(#gc'+t+')" transform="rotate(-30 '+(g.n==='Amethyst'?44:34)+' '+(g.n==='Amethyst'?52:26)+')"/></svg>'}
function stoneSvg0(hp){var u=hp>=2?'ggr':'gst';return '<svg viewBox="0 0 100 100"><polygon points="14,30 40,8 74,12 94,38 88,74 62,94 26,90 6,62" fill="url(#'+u+')" stroke="#20242b" stroke-width="4" stroke-linejoin="round"/><path d="M40 8L48 40L26 58M74 12L58 46L88 74M48 40L62 94" stroke="#20242b" stroke-opacity=".55" stroke-width="2.6" fill="none"/>'+(hp>=2?'<path d="M16 50H84" stroke="#9fa7b3" stroke-width="5" stroke-opacity=".7"/><circle cx="50" cy="50" r="7" fill="#9fa7b3"/>':'')+'<ellipse cx="38" cy="26" rx="14" ry="6" fill="#fff" opacity=".25" transform="rotate(-25 38 26)"/></svg>'}
function stoneSvg(hp,kind){
  if(kind==='tnt')return '<svg viewBox="0 0 100 100"><rect x="10" y="16" width="80" height="74" rx="10" fill="url(#gtnt)" stroke="#3a0a0a" stroke-width="4"/><path d="M10 42H90M10 66H90" stroke="#3a0a0a" stroke-opacity=".5" stroke-width="3"/><text x="50" y="60" font-size="25" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">TNT</text><path d="M50 16Q58 2 72 8" stroke="#ddd" stroke-width="4" fill="none"/><circle class="fz" cx="73" cy="8" r="6" fill="#ffd23f"/></svg>';
  if(kind==='gold')return '<svg viewBox="0 0 100 100"><polygon points="14,30 40,8 74,12 94,38 88,74 62,94 26,90 6,62" fill="url(#ggold)" stroke="#7a5200" stroke-width="4" stroke-linejoin="round"/><path d="M40 8L48 40L26 58M74 12L58 46L88 74" stroke="#7a5200" stroke-opacity=".5" stroke-width="2.6" fill="none"/><polygon points="50,30 56,46 72,46 59,56 64,72 50,62 36,72 41,56 28,46 44,46" fill="#fff" opacity=".9"/></svg>';
  if(kind==='obs'){var gl=hp>=3?'#c27bff':hp===2?'#ff7bd0':'#ff5a5a';return '<svg viewBox="0 0 100 100"><polygon points="30,6 70,6 94,50 70,94 30,94 6,50" fill="url(#gobs)" stroke="#0b0614" stroke-width="4" stroke-linejoin="round"/><path d="M30 6L44 44L6 50M70 6L56 44L94 50M44 44L50 94" stroke="'+gl+'" stroke-width="3.4" fill="none"/><circle cx="50" cy="48" r="'+(4+hp*2)+'" fill="'+gl+'" opacity=".9"/><ellipse cx="38" cy="22" rx="12" ry="5" fill="#fff" opacity=".2"/></svg>'}
  return stoneSvg0(hp);
}
function starSvg(){return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="url(#gstar)" stroke="#fff" stroke-width="4"/><polygon points="50,14 59,40 86,40 64,56 72,82 50,66 28,82 36,56 14,40 41,40" fill="#fff" opacity=".92"/></svg>'}
document.getElementById('defs').firstChild.innerHTML+='<linearGradient id="gtnt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset="1" stop-color="#9c1a12"/></linearGradient><linearGradient id="ggold" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff2a0"/><stop offset=".5" stop-color="#f2b51d"/><stop offset="1" stop-color="#9a6400"/></linearGradient><linearGradient id="gobs" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#4a3a66"/><stop offset="1" stop-color="#150b24"/></linearGradient><radialGradient id="gstar"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffe14d"/><stop offset=".7" stop-color="#ff5ca8"/><stop offset="1" stop-color="#6a5cff"/></radialGradient>';

/* ---------- levels ---------- */
var WORLDS=[['Emerald Cave','#0d6b4a','#052b1f'],['Ruby Ridge','#8a1a2e','#35060f'],['Sapphire Bay','#1b4fa0','#071a40'],['Topaz Dunes','#a87810','#3d2a00'],['Amethyst Grove','#6a2aa8','#220a40'],['Citrine Canyon','#b4520e','#401c00'],['Aqua Grotto','#0e8a8a','#032e30'],['Obsidian Peak','#3a3f52','#0b0d14'],['Crystal Sky','#4a6ad8','#141c50'],['Rainbow Vault','#a02a80','#2a0a40']];
var NLEV=200;
/* per level: moves, score goal in hundreds, gems to collect.  per board shape: how fast it plays next to the square */
var TUNED=/*TUNED*/[[20,170],[21,150],[21,195],[16,90,24],[25,310],[21,225],[18,90,23,28],[15,100],[16,80,30],[25,275],[18,95],[16,40,13,11],[15,60],[20,55,18],[21,145],[21,130],[22,55,18,18],[18,65],[26,85,24],[21,170],[15,100],[23,75,17,20],[14,80],[20,95,23],[21,150],[23,160],[27,80,21,25],[15,95],[19,55,16],[18,130],[21,150],[20,55,16,19],[15,70],[22,75,22],[21,170],[15,110],[19,55,15,13],[24,60],[23,85,22],[21,155],[18,120],[19,75,17,19],[19,85],[22,75,22],[20,120],[19,110],[20,55,18,15],[15,70],[21,50,18],[21,160],[19,130],[17,55,18,15],[23,60],[20,70,16],[21,165],[17,130],[22,65,17,20],[19,75],[22,65,20],[18,125],[20,135],[21,55,18,15],[15,55],[21,75,25],[21,140],[21,145],[19,60,16,16],[20,65],[23,75,19],[18,140],[15,115],[20,60,19,18],[20,90],[25,75,26],[19,145],[24,180],[24,70,25,18],[27,70],[26,110,25],[20,140],[21,180],[21,80,20,18],[16,85],[26,80,25],[22,145],[20,140],[18,60,16,14],[17,85],[18,70,19],[18,125],[18,130],[18,65,18,17],[24,95],[22,60,20],[20,140],[21,180],[15,55,14,14],[15,90],[23,60,18],[20,155],[22,180],[17,60,15,15],[15,80],[24,85,18],[21,155],[18,120],[22,70,23,20],[19,70],[22,60,19],[21,185],[18,85],[21,45,11,12],[41,45],[24,60,17],[19,105],[18,95],[24,50,12,13],[43,50],[27,55,14],[19,105],[21,180],[20,65,18,20],[23,60],[23,70,24],[17,140],[18,145],[18,100,24,20],[22,75],[22,70,17],[22,200],[19,110],[22,50,14,13],[32,55],[27,50,16],[21,115],[19,120],[22,50,12,12],[43,55],[29,50,15],[18,125],[15,135],[17,75,13,13],[25,75],[20,95,24],[27,240],[23,190],[24,100,24,20],[20,60],[21,100,25],[20,145],[18,95],[25,70,15,17],[37,65],[30,65,16],[20,120],[21,115],[17,50,11,12],[47,50],[38,55,12],[21,125],[24,160],[19,80,22,19],[30,90],[22,70,21],[22,195],[18,155],[20,80,21,18],[24,135],[18,75,17],[21,170],[21,145],[25,50,10,16],[30,60],[42,50,14],[24,150],[18,105],[22,55,14,14],[37,65],[35,55,14],[21,130],[18,135],[22,105,24,26],[32,100],[30,70,17],[19,160],[16,135],[15,95,17,18],[18,90],[25,100,25],[21,205],[16,100],[20,55,12,10],[28,65],[40,60,15],[24,145],[18,105],[19,55,12,11],[30,65],[21,75,18],[22,135]]/*END*/,PACE=/*PACE*/[1,0.82,1,0.68,1,0.72,1,0.93,0.73,0.68,0.64,0.73,0.57,1,0.76,0.88,1,0.8,0.78,0.72,0.77,0.86,0.93,0.7,0.61,0.6,0.74,0.97,0.73,0.81,0.79,0.58,0.7,0.9,0.66,0.71,0.73,0.73,0.6,0.77,0.75,0.72,0.67,0.71,0.86,0.8,0.73,0.56,0.86,0.71,0.82]/*END*/;
function levelDef(n){
  var w=Math.floor((n-1)/20),i=(n-1)%20,r=mulberry(n*7919+13),r2=mulberry(n*104729+7),d={n:n,world:w,idx:i};
  d.colors=n<=10?5:n<=100||i<10?6:7;
  d.moves=Math.max(14,Math.round(30-w*1.1-i*.2));var pace=d.moves;
  var ty=['score','collect','stones','mix','score'][i%5];if(n<=3)ty='score';d.type=ty;
  var nst=n<5?0:Math.min(12,2+Math.floor(n/14));if(ty==='stones')nst=Math.min(17,8+Math.floor(n/22));else if(ty==='mix')nst=Math.min(13,5+Math.floor(n/25));
  d.stones=[];if(nst>0){var used={};for(var k=0;k<nst;k++){var rr=2+Math.floor(r()*6),cc=Math.floor(r()*N),key=rr*N+cc;if(used[key]){k--;continue}used[key]=1;var sh=(n>30&&r()<Math.min(.6,n/300+.1))?2:1,kd='rock',z=r2();if(n>=10&&z<.12){kd='gold';sh=1}else if(n>=20&&z>.12&&z<.26){kd='tnt';sh=1}else if(n>=40&&z>.26&&z<.40){kd='obs';sh=3}d.stones.push({r:rr,c:cc,hp:sh,kind:kd})}}
  d.target=Math.round((d.moves*(300+w*45+i*12))/100)*100;
  d.collect=[];if(ty==='collect'||ty==='mix'){var a=Math.floor(r()*d.colors),b2=(a+1+Math.floor(r()*(d.colors-1)))%d.colors,per=Math.round(d.moves*(.48+w*.012));d.collect=[[a,Math.max(8,per)],[b2,Math.max(8,per)]];if(ty==='mix')d.collect=[d.collect[0]]}
  if(ty==='collect'||ty==='stones')d.target=Math.round(d.target*.55/100)*100;
  d.stoneGoal=(ty==='stones'||ty==='mix')?d.stones.length:0;
  /* goals and moves come from a robot playing every level (src/jewel/tune.py), not from a formula */
  var tn=TUNED[n-1];if(tn){d.moves=tn[0];d.target=tn[1]*100;d.collect.forEach(function(c,i){c[1]=tn[2+i]})}
  d.name=ty==='score'?'Reach '+d.target.toLocaleString()+' points':ty==='collect'?'Collect gems':ty==='stones'?'Break all stones':'Collect gems & break stones';
  return d;
}

/* ---------- settings ---------- */
var ST={mode:'campaign',level:1,sfx:true,shape:0,sh2:false,fx:'flashy',auto:false,ah2:false,boost:3,lock:'open',dealfx:'random',winfx:'random',cb:false,wl:0,g3:true};
var stats={fail:{},max:0,stars:{},best:{blitz:0,endless:0},played:0,wins:0,gems:0,daily:{}};
try{var a=JSON.parse(localStorage.getItem('gm.st')||'null');if(window.__ADV&&window.__ADV.g==='jewel')a=Object.assign({},a||{},window.__ADV.st);if(a)for(var k in a)if(k in ST)ST[k]=a[k];
    var b=JSON.parse(localStorage.getItem('gm.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2];}catch(e){}
if(!ST.ah2){ST.auto=false;ST.ah2=true}
if(!ST.sh2){if(ST.shape==='auto'||ST.shape==null)ST.shape=0;ST.sh2=true}
function save(){if(window.__ADV&&window.__ADV.g==='jewel')return;try{localStorage.setItem('gm.st',JSON.stringify(ST));localStorage.setItem('gm.stats',JSON.stringify(stats))}catch(e){}}
var cfg=Object.assign({},ST),S=null,B=[],cs=40,menuOpen=false,modalOpen=false,fresh=true,busy=false,sel=null,idleT=0,TIME=0,idc=0,hintT=null;
var MODES=[['campaign','Campaign','200 levels in 10 worlds. Reach each goal before moves run out.',0],
 ['blitz','Blitz','60 seconds. Big combos add time. Chase a high score.',1],
 ['endless','Endless','No goal, no limit. Match for fun and score.',1],
 ['daily','Daily Level','One shared level for today.',1],
 ['quarry','Stone Quarry','Smash 19 stones in 20 moves. Gold ore pays out big.',1],
 ['hunt','Gem Hunter','Collect 28 of two target gems in 25 moves.',1],
 ['power','Power Hour','Score 14,000 points in just 20 moves. Make power gems!',1],
 ['dynamite','Dynamite Day','TNT, gold and rock. Chain the explosions in 12 moves.',1],
 ['vault','Obsidian Vault','Crack the tough obsidian stones in 30 moves.',1]];
var GOALM={quarry:1,hunt:1,power:1,dynamite:1,vault:1};
function mkStones(cnt,kinds){var used={},out=[];while(out.length<cnt){var r=2+Math.floor(Math.random()*6),c=Math.floor(Math.random()*8),k=r*8+c;if(used[k])continue;used[k]=1;var kd=kinds[Math.floor(Math.random()*kinds.length)];out.push({r:r,c:c,hp:kd==='obs'?3:kd==='rock2'?2:1,kind:kd==='rock2'?'rock':kd})}return out}
function goalDef(m){
  var w=Math.floor(Math.random()*10),d={n:0,world:w,idx:0,colors:6,moves:25,type:'score',stones:[],collect:[],target:0,stoneGoal:0};
  if(m==='quarry'){d.colors=5;d.moves=20;d.type='stones';d.stones=mkStones(19,['rock','rock2','rock2','gold']);d.name='Break all stones'}
  else if(m==='hunt'){d.moves=25;d.type='collect';var a=Math.floor(Math.random()*6),b=(a+1+Math.floor(Math.random()*5))%6;d.collect=[[a,28],[b,28]];d.name='Collect gems'}
  else if(m==='power'){d.moves=20;d.target=14000;d.name='Reach 14,000 points'}
  else if(m==='dynamite'){d.colors=5;d.moves=12;d.type='stones';d.stones=mkStones(19,['tnt','rock2','rock2','gold']);d.name='Blow up every stone'}
  else if(m==='vault'){d.colors=5;d.moves=30;d.type='stones';d.stones=mkStones(14,['obs','obs','obs','obs','rock','rock2']);d.name='Crack every stone'}
  d.stoneGoal=d.type==='stones'?d.stones.length:0;return d;
}
function wk(o){return o}

/* ---------- board ---------- */
var V3=false;/* true while the 3D stones are drawing the board */
function mk(t,r,c,fromTop){
  var o={id:++idc,t:t,sp:0,hp:0,stone:false,r:r,c:c},e=document.createElement('div');e.className='g';e.innerHTML='<div class="gi"></div>';o.el=e;
  if(V3)J3.add(o,fromTop!=null?fromTop:r,c);draw(o);
  $('bd').appendChild(e);if(fromTop!=null)e.style.transitionDuration='0s';place(o,fromTop!=null?fromTop:r,c,0);if(fromTop!=null&&!V3){void e.offsetWidth;}return o;
}
function draw(o){
  var e=o.el,gi=e.firstChild;e.className='g'+(o.stone?' stone k-'+(o.kind||'rock'):'')+(o.sp?' sp'+o.sp:'');
  if(V3){gi.innerHTML=cfg.cb&&!o.stone&&o.sp!==4&&GEM[o.t]?'<i class="cb">'+GEM[o.t].sym+'</i>':'';J3.look(o);return}
  gi.innerHTML=o.stone?stoneSvg(o.hp,o.kind):(o.sp===4?starSvg():gemSvg(o.t))+(cfg.cb&&!o.stone&&o.sp!==4?'<i class="cb">'+GEM[o.t].sym+'</i>':'');
  if(o.sp===1)gi.innerHTML+='<b class="st h"></b>';if(o.sp===2)gi.innerHTML+='<b class="st v"></b>';if(o.sp===3)gi.innerHTML+='<b class="bm"></b>';if(o.sp===5)gi.innerHTML+='<b class="nv"></b>';if(o.sp===6)gi.innerHTML+='<b class="xg"></b>';if(o.sp===7)gi.innerHTML+='<b class="cr"></b>';if(o.sp===8)gi.innerHTML+='<b class="cm"></b>';
}
function place(o,r,c,ms,how,top){o.r=r;o.c=c;if(V3){if(ms)J3.move(o,r,c,ms,how,0,top);else J3.put(o,r,c);if(!cfg.cb)return}var e=o.el;e.style.transitionDuration=(ms/1000*SPD)+'s';e.style.transform='translate('+c*cs+'px,'+r*cs+'px)'}
function at(r,c){return r>=0&&r<N&&c>=0&&c<N?B[r][c]:null}
function layout(){
  var bw=$('bwrap'),w=bw.clientWidth,h=bw.clientHeight;if(!w||!h)return;if(V3&&window.matchMedia('(min-width:640px) and (min-aspect-ratio:5/4)').matches){w=Math.min(h,innerWidth-2*(innerHeight<480?140:190));bw.style.setProperty('--bw',w+'px')}cs=V3?Math.floor(Math.min(w,h)/(N+.36)):Math.floor(Math.min(w-6,h-6)/N);var side=cs*N;
  var bd=$('bd');bd.style.width=bd.style.height=side+'px';bd.style.setProperty('--cs',cs+'px');
  if(V3)J3.layout(N,cs,CURM,bd.offsetLeft,bd.offsetTop);
  else{$('pc').width=side;$('pc').height=side;$('pc').style.width=$('pc').style.height=side+'px'}
  var tl=$('tiles');if(!tl){tl=document.createElement('div');tl.id='tiles';bd.insertBefore(tl,bd.firstChild)}
  var th='';if(!V3)for(var tr=0;tr<N;tr++)for(var tc=0;tc<N;tc++)if(act(tr,tc))th+='<i style="left:'+tc*cs+'px;top:'+tr*cs+'px;width:'+cs+'px;height:'+cs+'px"></i>';
  if(tl.innerHTML!==th)tl.innerHTML=th;
  if(busy||V3&&B.length&&layout.k===cs+CURM.join('')){layout.k=cs+CURM.join('');if(V3)return}layout.k=cs+CURM.join('');
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r]&&B[r][c];if(o&&!(V3&&o.v&&o.v.m))place(o,r,c,0)}
}
function freshBoard(def){
  clearBoard();var r=mulberry(def.seed||Math.floor(Math.random()*1e9)),K=def.colors;
  CURM=SHAPES[def.shape||0].m;for(var i=0;i<N;i++){B[i]=[];for(var j=0;j<N;j++)B[i][j]=null}
  (def.stones||[]).forEach(function(s){var o=mk(0,s.r,s.c);o.stone=true;o.hp=s.hp;o.t=-2;o.kind=s.kind||'rock';draw(o);B[s.r][s.c]=o});
  for(var i2=0;i2<N;i2++)for(var j2=0;j2<N;j2++){if(B[i2][j2]||!act(i2,j2))continue;var t,tries=0;do{t=Math.floor(r()*K);tries++}while(tries<30&&((j2>=2&&at(i2,j2-1)&&at(i2,j2-2)&&at(i2,j2-1).t===t&&at(i2,j2-2).t===t)||(i2>=2&&at(i2-1,j2)&&at(i2-2,j2)&&at(i2-1,j2).t===t&&at(i2-2,j2).t===t)));B[i2][j2]=mk(t,i2,j2)}
  if(!findMoves().length||runs().length)freshBoard(Object.assign({},def,{seed:(def.seed||1)+1}));
}
function clearBoard(){if(V3)J3.clear();$('bd').querySelectorAll('.g').forEach(function(e){e.remove()});B=[]}
function isGem(o){return o&&!o.stone}
function same(a,b){return isGem(a)&&isGem(b)&&a.sp!==4&&b.sp!==4&&a.t===b.t}
function runs(){
  var out=[],r,c,len;
  for(r=0;r<N;r++){c=0;while(c<N){var o=B[r][c];if(isGem(o)&&o.sp!==4){len=1;while(c+len<N&&same(o,B[r][c+len]))len++;if(len>=3)out.push({d:'h',r:r,c:c,len:len,t:o.t});c+=len}else c++}}
  for(c=0;c<N;c++){r=0;while(r<N){var o2=B[r][c];if(isGem(o2)&&o2.sp!==4){len=1;while(r+len<N&&same(o2,B[r+len][c]))len++;if(len>=3)out.push({d:'v',r:r,c:c,len:len,t:o2.t});r+=len}else r++}}
  return out;
}
function localMatch(r,c){
  var o=at(r,c);if(!isGem(o)||o.sp===4)return false;var h=1,v=1,i;
  for(i=c-1;i>=0&&same(o,B[r][i]);i--)h++;for(i=c+1;i<N&&same(o,B[r][i]);i++)h++;
  for(i=r-1;i>=0&&same(o,B[i][c]);i--)v++;for(i=r+1;i<N&&same(o,B[i][c]);i++)v++;return h>=3||v>=3;
}
/* four of a kind in a square counts when the player makes it with a swap */
function sqAt(r,c){var o=at(r,c);if(!isGem(o)||o.sp===4)return null;var u=same(o,at(r-1,c)),d=same(o,at(r+1,c));if(!u&&!d)return null;var l=same(o,at(r,c-1)),e=same(o,at(r,c+1));
  var i=u&&l&&same(o,at(r-1,c-1))?[-1,-1]:u&&e&&same(o,at(r-1,c+1))?[-1,0]:d&&l&&same(o,at(r+1,c-1))?[0,-1]:d&&e&&same(o,at(r+1,c+1))?[0,0]:null;if(!i)return null;r+=i[0];c+=i[1];return[[r,c],[r+1,c],[r,c+1],[r+1,c+1]]}
function canSwap(r1,c1,r2,c2){
  var a=at(r1,c1),b=at(r2,c2);if(!isGem(a)||!isGem(b))return false;
  if(a.sp===4||b.sp===4)return true;if(a.sp&&b.sp)return true;if(a.t===b.t)return false;
  B[r1][c1]=b;B[r2][c2]=a;var ok=localMatch(r1,c1)||localMatch(r2,c2)||!!sqAt(r1,c1)||!!sqAt(r2,c2);B[r1][c1]=a;B[r2][c2]=b;return ok;
}
function findMoves(){var m=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++){if(c+1<N&&canSwap(r,c,r,c+1))m.push([r,c,r,c+1]);if(r+1<N&&canSwap(r,c,r+1,c))m.push([r,c,r+1,c])}return m}
/* Gather runs that touch into one match and decide what it earns.
   5 in a line: rainbow star.  L, T or + of six or more: nova.  L, T or + of five: bomb.
   4 in a line: striped gem.  Square of four: comet. */
function plan(swap){
  var gs=[];
  function join(cells,run){var hit=[],g={k:{},run:[],sq:false};cells.forEach(function(p){var k=p[0]+','+p[1];gs.forEach(function(q){if(q.k[k]&&hit.indexOf(q)<0)hit.push(q)});g.k[k]=1});
    hit.forEach(function(q){for(var k in q.k)g.k[k]=1;g.run=g.run.concat(q.run);g.sq=g.sq||q.sq;gs.splice(gs.indexOf(q),1)});if(run)g.run.push(run);else g.sq=true;gs.push(g)}
  runs().forEach(function(u){var a=[];for(var i=0;i<u.len;i++)a.push(u.d==='h'?[u.r,u.c+i]:[u.r+i,u.c]);join(a,u)});
  if(swap)swap.forEach(function(p){var q=sqAt(p[0],p[1]);if(q)join(q,null)});
  gs.forEach(function(g){
    var h=0,v=0,best=null,on={},x=null;g.run.forEach(function(u){if(u.d==='h')h=1;else v=1;if(!best||u.len>best.len)best=u;for(var i=0;i<u.len;i++){var k=u.d==='h'?u.r+','+(u.c+i):(u.r+i)+','+u.c;if(on[k]&&on[k]!==u.d)x=k;on[k]=u.d}});
    g.n=Object.keys(g.k).length;g.sp=!best?8:best.len>=5?4:h&&v&&x?(g.n>=6?5:3):best.len===4?(best.d==='h'?1:2):g.sq?8:0;
    /* the power gem appears where the player moved, then at the corner, then mid-line */
    var pk=null;if(swap)swap.forEach(function(p){var k=p[0]+','+p[1];if(!pk&&g.k[k])pk=k});
    if(!pk)pk=x;if(!pk&&best){var m=Math.floor(best.len/2);pk=best.d==='h'?best.r+','+(best.c+m):(best.r+m)+','+best.c}if(!pk)pk=Object.keys(g.k)[0];
    /* never waste it on a gem that is already powered: that one fires, the new one goes next to it */
    function plain(k){var o=at(+k.split(',')[0],+k.split(',')[1]);return o&&!o.sp}
    if(!plain(pk)){var pr=+pk.split(',')[0],pc=+pk.split(',')[1],alt=Object.keys(g.k).filter(plain).sort(function(a,b){a=a.split(',');b=b.split(',');return Math.abs(a[0]-pr)+Math.abs(a[1]-pc)-Math.abs(b[0]-pr)-Math.abs(b[1]-pc)});pk=alt[0]||null}
    g.pk=pk;var f=Object.keys(g.k)[0].split(',');g.t=at(+f[0],+f[1]).t});
  return gs}
/* what is still needed */
function need(){var n={},d=G&&G.def;if(d&&d.collect)d.collect.forEach(function(c){var l=c[1]-(G.cnt[c[0]]||0);if(l>0)n[c[0]]=l});return n}
function stonesLeft(){return G&&G.def.stoneGoal?Math.max(0,G.def.stoneGoal-G.stones):0}
var WORTH={1:42,2:42,3:62,4:130,5:95,6:60,7:70,8:46};
/* how good is a swap?  used by the hint and by the play-testing robot */
function rate(m){
  var a=at(m[0],m[1]),b=at(m[2],m[3]),s=0,nd=need(),sl=stonesLeft(),r,c;
  if(a.sp===4&&b.sp===4)return 900;
  if(a.sp===4||b.sp===4){var o=a.sp===4?b:a,k=0;for(r=0;r<N;r++)for(c=0;c<N;c++){var q=B[r][c];if(q&&!q.stone&&q.t===o.t)k++}return (o.sp?260:70)+k*(nd[o.t]?26:9)}
  if(a.sp&&b.sp)return 170+WORTH[a.sp]+WORTH[b.sp];
  B[m[0]][m[1]]=b;B[m[2]][m[3]]=a;
  plan([[m[2],m[3]],[m[0],m[1]]]).forEach(function(g){s+=g.n*8+(WORTH[g.sp]||0);var seen={};Object.keys(g.k).forEach(function(k){var r=+k.split(',')[0],c=+k.split(',')[1],o=at(r,c);s+=r*1.1;if(nd[o.t])s+=20;if(o.sp)s+=WORTH[o.sp]*.9;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var q=at(r+d[0],c+d[1]);if(q&&q.stone&&!seen[q.id]){seen[q.id]=1;s+=sl?34:9;if(q.kind==='tnt')s+=16}})})});
  B[m[0]][m[1]]=a;B[m[2]][m[3]]=b;return s}
function bestMove(){var ms=findMoves(),b=null,bs=-1;ms.forEach(function(m){var s=rate(m)+Math.random();if(s>bs){bs=s;b=m}});return b}

/* ---------- effects ---------- */
var P=[],pr=0;
function burst(r,c,col,n,big){
  if(V3){J3.burst(c,r,J3.hex(col),n,big);return}
  var x=c*cs+cs/2,y=r*cs+cs/2,k=cfg.fx==='low'?0:cfg.fx==='normal'?Math.ceil(n/2):n;
  for(var i=0;i<k;i++){var a=Math.random()*6.283,sp=rnd(60,big?420:260);P.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,l:1,s:rnd(3,big?9:6),c:col,g:rnd(200,500)})}
  runP();
}
function ring(r,c,col,mx){if(V3){J3.ring(c,r,J3.hex(col),(mx||cs*2.2)/cs,mx>cs*5?.75:.5);return}if(cfg.fx==='low')return;P.push({ring:1,x:c*cs+cs/2,y:r*cs+cs/2,rad:4,mx:mx||cs*2.2,l:1,c:col});runP()}
function beam(r,c,dir,col){if(V3){J3.beam(dir==='v'?c:dir==='h'?(N-1)/2:c,dir==='h'?r:dir==='v'?(N-1)/2:r,dir,J3.hex(col==='#fff'?'#ffd9a0':col),dir.charAt(0)==='d'?N*2:N+1);return}if(dir.charAt(0)==='d')return;if(cfg.fx==='low')return;P.push({beam:dir,x:c*cs+cs/2,y:r*cs+cs/2,l:1,c:col});runP()}
function runP(){if(pr)return;var cv=$('pc'),g=cv.getContext('2d'),last=performance.now();
  function f(now){var dt=Math.min(.04,(now-last)/1000);last=now;g.clearRect(0,0,cv.width,cv.height);
    P=P.filter(function(p){return p.l>0});
    P.forEach(function(p){
      if(p.ring){p.rad+=dt*900;p.l-=dt*2.6;g.globalAlpha=Math.max(0,p.l);g.strokeStyle=p.c;g.lineWidth=5;g.beginPath();g.arc(p.x,p.y,p.rad,0,6.283);g.stroke();g.globalAlpha=1;if(p.rad>p.mx)p.l=0;return}
      if(p.beam){p.l-=dt*3.2;g.globalAlpha=Math.max(0,p.l);var gr=g.createLinearGradient(p.beam==='h'?0:p.x,p.beam==='h'?p.y:0,p.beam==='h'?cv.width:p.x,p.beam==='h'?p.y:cv.height);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,p.c);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;if(p.beam==='h')g.fillRect(0,p.y-cs*.28,cv.width,cs*.56);else g.fillRect(p.x-cs*.28,0,cs*.56,cv.height);g.globalAlpha=1;return}
      p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*1.5;g.globalAlpha=Math.max(0,p.l);g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.l*6);g.fillRect(-p.s/2,-p.s/2,p.s,p.s);g.restore();g.globalAlpha=1});
    if(P.length)pr=requestAnimationFrame(f);else{pr=0;g.clearRect(0,0,cv.width,cv.height)}}
  pr=requestAnimationFrame(f);
}
function shake(n){if(V3){J3.shake(n);return}if(cfg.fx==='low')return;var b=$('bd');b.style.setProperty('--sh',n+'px');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}
function mark(o,k,ms){if(V3){J3.act(o,k,1);return}o.el.classList.add(k);setTimeout(function(){o.el.classList.remove(k)},ms*SPD)}
function gone(o){if(V3)J3.kill(o);o.el.classList.add('pop');setTimeout(function(){o.el.remove()},V3?0:300*SPD)}
var WORDSC=['Nice!','Sparkling!','Brilliant!','Dazzling!','Radiant!','Flawless!','Spectacular!','LEGENDARY!'];
function pop(txt,r,c,big){var e=document.createElement('div');e.className='pt'+(big?' big':'');e.textContent=txt;e.style.left=(c*cs+cs/2)+'px';e.style.top=(r*cs+cs/2)+'px';$('bd').appendChild(e);setTimeout(function(){e.remove()},1100)}
function flash(){if(V3){if(cfg.fx==='flashy')J3.glow((N-1)/2,(N-1)/2,[1,.95,.85],.55,.3,6);return}if(cfg.fx!=='flashy')return;var f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}

/* ---------- core resolve ---------- */
var combo=0;
function snd(n,a,b){try{if(cfg.sfx!==false&&window.__sfx)window.__sfx[n](a,b)}catch(e){}}
function damageStone(o,list){if(!o||!o.stone)return;if(list.indexOf(o)>=0)return;list.push(o)}
async function clearSet(set,created){
  // set: map key->true of cells to clear; created: map key->{sp,t}
  var cleared=[],hits=[],r,c;
  var keys=Object.keys(set);
  keys.forEach(function(k){r=+k.split(',')[0];c=+k.split(',')[1];var o=at(r,c);if(!o)return;
    if(o.stone){damageStone(o,hits);return}
    o.r=r;o.c=c;cleared.push(o);
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var n=at(r+d[0],c+d[1]);if(n&&n.stone&&!set[(r+d[0])+','+(c+d[1])])damageStone(n,hits)})});
  if(cleared.length){snd('gem',cleared.length,combo);if(created&&Object.keys(created).length)snd('power');else if(cleared.some(function(o){return o.sp}))snd('boom')}
  var gain=0;
  cleared.forEach(function(o){
    var ck=o.r+','+o.c;
    if(created&&created[ck]){return}
    if(o.lk){o.lk=0}
    gain+=30*Math.max(1,combo);G.cnt[o.t]=(G.cnt[o.t]||0)+1;stats.gems++;
    var col=GEM[o.t]?GEM[o.t].c1:'#fff';if(V3)J3.burst(o.c,o.r,J3.col(o),o.sp?20:11,!!o.sp);else burst(o.r,o.c,col,o.sp?16:9,!!o.sp);
    if(o.sp){gain+=100;ring(o.r,o.c,col)}
    gone(o);B[o.r][o.c]=null});
  var tnts=[];
  hits.forEach(function(o){o.hp--;if(o.hp<=0){G.stones++;gain+=80;if(V3){J3.chips(o.c,o.r,J3.col(o),o.kind==='tnt'?8:18);if(o.kind==='gold'||o.kind==='obs')J3.burst(o.c,o.r,J3.col(o),18,true)}else burst(o.r,o.c,o.kind==='gold'?'#ffd23f':o.kind==='obs'?'#c27bff':o.kind==='tnt'?'#ff7a3d':'#9aa3af',o.kind==='gold'?26:12,o.kind==='gold');if(o.kind==='gold'){gain+=400;pop('+400',o.r,o.c,true);ring(o.r,o.c,'#ffd23f')}if(o.kind==='tnt')tnts.push(o);gone(o);B[o.r][o.c]=null}else{draw(o);mark(o,'hit',250);if(V3)J3.chips(o.c,o.r,J3.col(o),7)}});
  addScore(gain);
  if(tnts.length){var ex={};tnts.forEach(function(o){ring(o.r,o.c,'#ff7a3d',cs*3);if(V3)for(var q=0;q<7;q++)J3.part({k:5,x:o.c+(Math.random()-.5)*1.4,y:o.r+(Math.random()-.5)*1.4,vy:-.8,s:.9,gr:.8,c:[.24,.10,.03],a:.7,d:.7+Math.random()*.4});for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=o.r+a,cc=o.c+b;if(rr>=0&&rr<N&&cc>=0&&cc<N&&at(rr,cc))ex[rr+','+cc]=true}});shake(9);flash();await sleep(160);expand(ex,null);await clearSet(ex,null);return}
  await sleep(210);
}
function addScore(n){if(!n)return;G.score+=n;if(cfg.mode==='endless'&&G.score>(stats.best.endless||0)){stats.best.endless=G.score}hud();var s=$('sc');s.classList.remove('bump');void s.offsetWidth;s.classList.add('bump')}
/* the cells a power gem reaches from r,c */
function blast(sp,r,c,add,col){
  var i,j;
  if(sp===1){beam(r,c,'h','#fff');for(i=0;i<N;i++)add(r,i)}
  else if(sp===2){beam(r,c,'v','#fff');for(i=0;i<N;i++)add(i,c)}
  else if(sp===3){ring(r,c,'#ffb23f',cs*2.6);shake(5);for(i=-1;i<=1;i++)for(j=-1;j<=1;j++)add(r+i,c+j)}
  else if(sp===5){ring(r,c,'#ff4fd8',cs*3.6);shake(8);for(i=-2;i<=2;i++)for(j=-2;j<=2;j++)add(r+i,c+j)}
  else if(sp===6){beam(r,c,'d1','#7df');beam(r,c,'d2','#7df');if(!V3)ring(r,c,'#7df',cs*3);for(i=-N;i<=N;i++){add(r+i,c+i);add(r+i,c-i)}}
  else if(sp===7){beam(r,c,'h','#7df');beam(r,c,'v','#7df');for(i=0;i<N;i++){add(r,i);add(i,c)}}
  else if(sp===8){add(r+1,c);add(r-1,c);add(r,c+1);add(r,c-1);G.fly.push({r:r,c:c,carry:0})}
  else if(sp===4){/* caught in a blast: takes the color there is most of */var n={},b=-1,m=0,x;if(col==null||col<0){for(i=0;i<N;i++)for(j=0;j<N;j++){x=at(i,j);if(isGem(x)&&x.sp!==4){n[x.t]=(n[x.t]||0)+1;if(n[x.t]>m){m=n[x.t];b=x.t}}}col=b}
    for(i=0;i<N;i++)for(j=0;j<N;j++){x=at(i,j);if(isGem(x)&&x.sp!==4&&x.t===col){add(i,j);if(V3)J3.bolt(c,r,j,i,J3.col(x),Math.random()*.08)}}}
}
function expand(set,skip){
  var q=Object.keys(set),seen={};
  while(q.length){var k=q.pop();if(seen[k])continue;seen[k]=1;var r=+k.split(',')[0],c=+k.split(',')[1],o=at(r,c);if(!o||o.stone||!o.sp||(skip&&skip[k]))continue;
    blast(o.sp,r,c,function(rr,cc){var kk=rr+','+cc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&!set[kk]){set[kk]=true;q.push(kk)}},null)}
  return set;
}
/* a comet picks the most useful cell left: a stone or gem the level still needs, then a power gem, then anything */
function aim(used){var nd=need(),sl=stonesLeft(),best=null,bs=-1;for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r][c];if(!o||used[r+','+c])continue;var s=o.stone?(sl?100+(o.kind==='tnt'?14:0)+(3-o.hp)*4:34+(o.kind==='gold'?30:0)):nd[o.t]?72+(o.sp?14:0):o.sp?42:8;s+=Math.random()*9;if(s>bs){bs=s;best=o}}return best}
async function flyAll(){
  while(G&&G.fly.length){var F=G.fly.splice(0),used={},ms=430,last=0,set={};
    F.forEach(function(f,i){var o=aim(used);if(!o)return;used[o.r+','+o.c]=1;f.to=[o.r,o.c];f.o=o;var dl=Math.min(i*65,520);last=Math.max(last,dl);
      setTimeout(function(){if(V3)J3.comet(f.c,f.r,o.c,o.r,ms*SPD,[.45,.75,1.4]);else ring(f.r,f.c,'#9fdcff');snd('swap')},dl*SPD)});
    await sleep(ms+last+20);
    F.forEach(function(f){if(!f.to)return;var r=f.to[0],c=f.to[1];set[r+','+c]=true;ring(r,c,'#9fdcff',cs*1.5);
      if(f.carry)blast(f.carry,r,c,function(a,b){if(a>=0&&a<N&&b>=0&&b<N)set[a+','+b]=true},null)});
    if(!Object.keys(set).length)return;expand(set,null);await clearSet(set,null)}
}
async function resolve(swapA,swapB){
  var swap=swapA?[swapA,swapB]:null;
  while(true){
    var gs=plan(swap);if(!gs.length)break;combo++;
    var set={},created={};
    gs.forEach(function(g){for(var k in g.k)set[k]=true;var sp=g.sp||(combo===3?6:combo>=5?7:0);if(sp&&g.pk)created[g.pk]={sp:sp,t:g.t}});
    expand(set,created);
    Object.keys(created).forEach(function(k){var o=at(+k.split(',')[0],+k.split(',')[1]),cr=created[k];if(!o){delete created[k];return}
      G.cnt[o.t]=(G.cnt[o.t]||0)+1;o.sp=cr.sp;if(cr.sp===4)o.t=-1;draw(o);mark(o,'born',500);if(V3){J3.ring(o.c,o.r,[1,.86,.55],1.3,.4);for(var i=0;i<6;i++)J3.part({k:6,x:o.c+(Math.random()-.5)*.8,y:o.r+(Math.random()-.5)*.8,s:.3+Math.random()*.3,c:[1,.95,.8],d:.4,dl:i*.04})}else{burst(o.r,o.c,'#fff',14,true);ring(o.r,o.c,'#fff')}addScore(60*Math.min(cr.sp,6));if(cr.sp===4||cr.sp===5)flash()});
    if(V3)gs.forEach(function(g){if(!g.pk||!created[g.pk])return;var p=g.pk.split(',');for(var k in g.k){var q=k.split(','),o=at(+q[0],+q[1]);if(o&&k!==g.pk&&!o.sp)J3.move(o,+p[0],+p[1],150,'ease')}});
    await clearSet(set,created);
    var big=Object.keys(set).length;
    if(combo>=2||big>=8){var w=WORDSC[Math.max(0,Math.min(WORDSC.length-1,combo-2+(big>=10?1:0)))];if(combo>=2||big>=10){pop(w+(combo>=3?' ×'+combo:''),3.5,3.5,true);shake(combo>=4?9:4);if(combo>=3)flash();if(cfg.mode==='blitz')TIME=Math.min(99,TIME+Math.min(3,combo-1));}}
    await gravity();
    swap=null;
  }
  combo=0;
}
/* fresh gems: fair, not rigged.  A color the level needs is nudged up when it has nearly dried up,
   and a refill never leaves the board without a move if it can be helped. */
function dropColor(){var K=G.def.colors,t=Math.floor(G.rng()*K),nd=G.def.collect||[];if(nd.length&&G.rng()<.30){var low=null;nd.forEach(function(c){if((G.cnt[c[0]]||0)>=c[1])return;var n=0;for(var r=0;r<N;r++)for(var q=0;q<N;q++){var o=B[r][q];if(o&&!o.stone&&o.t===c[0])n++}if(n<5)low=c[0]});if(low!=null)t=low}return t}
async function gravity(){
  await flyAll();
  var maxd=0,born=[],r,c;
  for(c=0;c<N;c++){
    var newb=[];for(r=0;r<N;r++)newb[r]=null;
    var bot=N-1;
    while(bot>=0){
      if(!act(bot,c)){bot--;continue}
      var top=bot;while(top-1>=0&&act(top-1,c))top--;
      var stack=[];for(r=bot;r>=top;r--)if(B[r][c])stack.push(B[r][c]);
      var row=bot;
      stack.forEach(function(o){newb[row]=o;if(o.r!==row){var d=row-o.r;maxd=Math.max(maxd,d);place(o,row,c,Math.min(520,120+d*70),'fall')}row--});
      var gap=row-top+1;
      for(r=row;r>=top;r--){var o=mk(dropColor(),r,c,r-gap);o.r=r;o.c=c;maxd=Math.max(maxd,gap);newb[r]=o;born.push([o,r,c,top,gap])}
      bot=top-1;
    }
    for(r=0;r<N;r++)B[r][c]=newb[r];
  }
  if(born.length>2)for(var tr=0;tr<25&&!runs().length&&!findMoves().length;tr++)born.forEach(function(b){b[0].t=Math.floor(G.rng()*G.def.colors);draw(b[0])});
  born.forEach(function(b){if(!V3)void b[0].el.offsetWidth;place(b[0],b[1],b[2],Math.min(560,160+b[4]*70),'fall',b[3])});
  if(V3){if(maxd)await sleep(J3.fallMs(maxd)+95)}
  else await sleep(120+Math.min(560,maxd*70)+60);
}

/* ---------- swapping ---------- */
async function trySwap(r1,c1,r2,c2){
  if(busy||!G||G.over)return;
  var a=at(r1,c1),b=at(r2,c2);if(!isGem(a)||!isGem(b)){bad(a,b);return}
  busy=true;clearHint();select(null);snd('swap');
  var ok=canSwap(r1,c1,r2,c2),sw=V3?170:200;
  B[r1][c1]=b;B[r2][c2]=a;place(a,r2,c2,sw,'swap');place(b,r1,c1,sw,'under');await sleep(sw+10);
  if(!ok){B[r1][c1]=a;B[r2][c2]=b;place(a,r1,c1,sw,'under');place(b,r2,c2,sw,'swap');await sleep(sw+10);mark(a,'no',300);mark(b,'no',300);snd('bad');busy=false;return}
  if(G.def.type!=='endless')G.movesLeft--;hud();
  if(a.sp===4||b.sp===4||(a.sp&&b.sp)){await specialSwap(a,b);await gravity();combo=1;await resolve(null,null)}
  else{combo=0;await resolve([r2,c2],[r1,c1])}
  hud();await afterMove();busy=false;later();
}
function bad(a){snd('bad');if(a&&a.el)mark(a,'no',300)}
/* two power gems together, or a star with anything */
async function specialSwap(a,b){
  var set={},sa=a.sp,sb=b.sp,i,j,r=a.r,c=a.c;combo=1;
  function add(r,c){if(r>=0&&r<N&&c>=0&&c<N)set[r+','+c]=true}
  add(a.r,a.c);add(b.r,b.c);
  if(sa===4&&sb===4){a.sp=b.sp=0;a.t=b.t=-1;for(i=0;i<N;i++)for(j=0;j<N;j++){add(i,j);if(V3&&at(i,j)&&(i+j)%2)J3.bolt(c,r,j,i,[1,.9,1],Math.hypot(i-r,j-c)*.03)}ring(r,c,'#fff',cs*12);shake(14);flash()}
  else if(sa===4||sb===4){
    var star=sa===4?a:b,o=sa===4?b:a,kind=o.sp,col=o.t;star.sp=0;star.t=-1;
    for(i=0;i<N;i++)for(j=0;j<N;j++){var x=at(i,j);if(!isGem(x)||x.t!==col)continue;add(i,j);
      if(kind&&!x.sp){x.sp=kind===1||kind===2?(Math.random()<.5?1:2):kind;draw(x);mark(x,'born',500)}
      if(V3)J3.bolt(star.c,star.r,j,i,J3.col(x),Math.random()*.10);else burst(i,j,'#fff',4,false)}
    ring(star.r,star.c,'#fff',cs*6);shake(8);flash();if(kind)await sleep(330)}
  else if(sa===8||sb===8){/* a comet carries the other gem's power to its target; two comets make three */
    a.sp=b.sp=0;add(r+1,c);add(r-1,c);add(r,c+1);add(r,c-1);
    if(sa===8&&sb===8)for(i=0;i<3;i++)G.fly.push({r:r,c:c,carry:0});else G.fly.push({r:r,c:c,carry:sa===8?sb:sa})}
  else{var both=[sa,sb];function has(k){return both.indexOf(k)>=0}
    a.sp=b.sp=0;var wide=has(5)?3:has(3)?(sa===3&&sb===3?2:1):0;
    if(has(5)||sa===3&&sb===3){for(i=-wide;i<=wide;i++)for(j=-wide;j<=wide;j++)add(r+i,c+j);ring(r,c,has(5)?'#ff4fd8':'#ffb23f',cs*(wide+2));shake(10)}
    var line=has(1)||has(2)||has(7),w=has(3)&&!(sa===3&&sb===3)?1:0;
    if(line)for(i=-w;i<=w;i++){if(r+i>=0&&r+i<N)blast(1,r+i,c,add);if(c+i>=0&&c+i<N)blast(2,r,c+i,add)}
    if(has(6))for(i=-w;i<=w;i++)blast(6,r,c+i,add);
    shake(8);flash()}
  expand(set,null);addScore(200);await sleep(120);await clearSet(set,null);await sleep(40);
}
function selUpd(o){if(V3)return;var b=document.getElementById('selbar');if(!b)return;var sp=b.firstChild;
  if(o&&o.el&&isGem(o)){var gi=o.el.querySelector('.gi'),nm=(typeof GEM!=='undefined'&&GEM[o.t]&&GEM[o.t].n)||'Jewel';sp.className='sbp on';sp.innerHTML='<span class="sbi">'+(gi?gi.innerHTML:'')+'</span><span>Selected: '+nm+' · row '+(o.r+1)+', col '+(o.c+1)+'</span>'}
  else{sp.className='sbp';sp.textContent='Tap a jewel to select it'}}
function select(o){if(sel&&sel.el)sel.el.classList.remove('sel');if(V3&&sel)J3.act(sel,'sel',0);sel=o;if(V3&&o)J3.act(o,'sel',1);if(o)o.el.classList.add('sel');try{selUpd(o)}catch(e){}}
function clearHint(){clearTimeout(hintT);idleT=0;if(V3)B.forEach(function(w){w.forEach(function(o){if(o)J3.act(o,'hint',0)})});$('bd').querySelectorAll('.hint').forEach(function(e){e.classList.remove('hint')})}
function hint(auto){
  if(busy||!G||G.over)return;var b=bestMove();if(!b)return;clearHint();
  [[b[0],b[1]],[b[2],b[3]]].forEach(function(p){var o=at(p[0],p[1]);o.el.classList.add('hint');if(V3)J3.act(o,'hint',1)});
  hintT=setTimeout(clearHint,3200);
  G.hintsUsed+=auto?0:1;if(auto&&window.__ace)window.__ace("hint");
}
async function reshuffle(){
  toast('No moves — shuffling!');var gems=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(B[r][c]&&!B[r][c].stone)gems.push(B[r][c]);
  if(V3){J3.ring(3.5,3.5,[.7,.8,1],5,.6)}
  for(var tries=0;tries<60;tries++){
    var ts=gems.map(function(o){return {t:o.t,sp:o.sp}});for(var i=ts.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=ts[i];ts[i]=ts[j];ts[j]=x}
    gems.forEach(function(o,k){o.t=ts[k].t;o.sp=ts[k].sp});
    if(!runs().length&&findMoves().length)break}
  if(runs().length||!findMoves().length){var K=Math.max(3,(G.def&&G.def.colors)||6);for(var t2=0;t2<300;t2++){gems.forEach(function(o){if(o.sp!==4)o.t=Math.floor(Math.random()*K)});if(!runs().length&&findMoves().length)break}}
  gems.forEach(function(o){draw(o);if(V3){var a=Math.atan2(o.r-3.5,o.c-3.5);J3.deal(o,{tx:(3.5-o.c)*cs+Math.cos(a+2)*cs*.8,ty:(3.5-o.r)*cs+Math.sin(a+2)*cs*.8,r:4,s:.2,d:Math.hypot(o.r-3.5,o.c-3.5)*40,ms:480})}else o.el.classList.add('born')});if(!V3)flash();await sleep(V3?760:500);gems.forEach(function(o){o.el.classList.remove('born')});
}
async function afterMove(){
  if(!G||G.over)return;
  var gz=0;while(!runs().length&&!findMoves().length&&gz++<6){await reshuffle();}
  if(cfg.mode==='campaign'||cfg.mode==='daily'||GOALM[cfg.mode]){if(goalMet()){await bonus();return}if(G.movesLeft<=0){await sleep(200);lose();return}}
  hud();
}
function goalMet(){var d=G.def;if(d.type==='endless')return false;
  if(G.score<d.target)return false;
  for(var i=0;i<d.collect.length;i++)if((G.cnt[d.collect[i][0]]||0)<d.collect[i][1])return false;
  if(d.stoneGoal&&G.stones<d.stoneGoal)return false;return true}
async function bonus(){
  G.over=true;busy=true;var left=Math.max(0,G.movesLeft),n=Math.min(left,10);G.left=left;
  if(n>0)toast('Bonus: '+left+' move'+(left===1?'':'s')+' left!');
  await sleep(250);var used={};
  for(var i=0;i<n;i++){var cand=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(isGem(B[r][c])&&!B[r][c].sp&&!used[B[r][c].id])cand.push(B[r][c]);if(!cand.length)break;var o=cand[Math.floor(Math.random()*cand.length)];used[o.id]=1;
    G.movesLeft--;hud();(function(o,sp){if(V3)J3.comet((N-1)/2,-.7,o.c,o.r,300*SPD,[1.2,.85,.35],function(){if(!o.v)return;o.sp=sp;draw(o);mark(o,'born',500)});setTimeout(function(){if(!o.sp){o.sp=sp;draw(o);mark(o,'born',500)}},(V3?380:0)*SPD)})(o,[1,2,3,1,2][Math.floor(Math.random()*5)]);snd('swap');await sleep(120)}
  if(n>0){await sleep(480);combo=1;
    var set={};for(var rr=0;rr<N;rr++)for(var cc=0;cc<N;cc++){var x=B[rr][cc];if(x&&x.sp&&!x.stone)set[rr+','+cc]=true}
    expand(set,null);await clearSet(set,null);await gravity();G.movesLeft=0;await resolve(null,null);addScore(left*150)}
  win();
}
/* ---------- flow ---------- */
var G=null;
function motes(){var g=$('game');if(!g||g.querySelector('.fm'))return;var ch=['◆','✦','●','▲','◇'],cl=['#ff9aa8','#9ad0ff','#9dfcc0','#fff3a0','#e0b4ff','#c8fffa'];
  for(var i=0;i<16;i++){var e=document.createElement('i');e.className='fm';e.textContent=ch[i%5];e.style.left=(Math.random()*96)+'%';e.style.fontSize=(10+Math.random()*16)+'px';e.style.color=cl[i%6];e.style.animationDuration=(14+Math.random()*16)+'s';e.style.animationDelay=(-Math.random()*20)+'s';g.appendChild(e)}}
/* a cell that can take part in a line of three */
function live(r,c){for(var k=-2;k<=0;k++)if(act(r,c+k)&&act(r,c+k+1)&&act(r,c+k+2)||act(r+k,c)&&act(r+k+1,c)&&act(r+k+2,c))return true;return false}
function fixStones(def){
  var cells=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(act(r,c)&&(live(r+1,c)||live(r-1,c)||live(r,c+1)||live(r,c-1)))cells.push([r,c]);
  var all=0;CURM.forEach(function(m){all+=m.split('#').length-1});
  var cap=Math.max(0,Math.floor(all*.3)),used={},out=[],ok={};cells.forEach(function(p){ok[p[0]+','+p[1]]=1});
  (def.stones||[]).forEach(function(s){
    if(out.length>=cap)return;
    var k=s.r+','+s.c;
    if(!ok[k]||used[k]){var cand=cells.filter(function(p){return p[0]>=1&&!used[p[0]+','+p[1]]});if(!cand.length)return;var p=cand[Math.floor(Math.random()*cand.length)];s=Object.assign({},s,{r:p[0],c:p[1]});k=p[0]+','+p[1]}
    used[k]=1;out.push(s)});
  if(def.stoneGoal)def.stoneGoal=out.length;def.stones=out;
}
/* small or awkward shapes play slower, so their goals are smaller */
function fitGoals(def){
  if(!def.raw)def.raw={target:def.target||0,collect:(def.collect||[]).map(function(c){return c.slice()}),stones:(def.stones||[]).slice(),stoneGoal:def.stoneGoal||0};
  var k=PACE[def.shape]||1,w=def.raw;def.target=Math.round(w.target*k/100)*100;def.collect=w.collect.map(function(c){return[c[0],Math.max(4,Math.round(c[1]*k))]});
  def.stones=w.stones.slice(0,Math.max(w.stoneGoal?3:0,Math.round(w.stones.length*Math.min(1,k*k+.08))));def.stoneGoal=w.stoneGoal?def.stones.length:0;
  if(k<.9)def.stones=def.stones.map(function(q){return Object.assign({},q,{hp:Math.min(q.hp,q.kind==='obs'?(k<.75?1:2):k<.75?1:2)})});
  if(/^Reach/.test(def.name||''))def.name='Reach '+def.target.toLocaleString()+' points';
}
function headStart(){var f=cfg.mode==='campaign'?stats.fail[G.def.n]||0:0;if(f<2||window.__ADV&&window.__ADV.g==='jewel')return;var gs=[];B.forEach(function(w){w.forEach(function(o){if(isGem(o)&&!o.sp)gs.push(o)})});
  (f>=4?[4,3]:f===3?[3,1]:[3]).forEach(function(sp){if(!gs.length)return;var o=gs.splice(Math.floor(Math.random()*gs.length),1)[0];o.sp=sp;if(sp===4)o.t=-1;draw(o)});toast(f>=3?'Two power gems to help you out':'A power gem to help you out')}
var BGT={midnight:'#2b2f9a',sunset:'#b8405a',ocean:'#1f7aa8',candy:'#c45a9a'};
function tintBg(def){var m=/jxbg-(\w+)/.exec(document.body.className);document.body.style.setProperty('--jt',m&&BGT[m[1]]||WORLDS[(def||G&&G.def||{}).world||0][1])}
function newLevel(def){
  EP++;try{clearHint()}catch(e){}if(typeof hintT!=='undefined')clearTimeout(hintT);motes();def=def||{};
  def.seed=def.seed||Math.floor(Math.random()*1e9);
  G={def:def,score:0,movesLeft:def.moves||0,cnt:{},stones:0,over:false,rng:mulberry(def.seed+777),hintsUsed:0,boost:{hammer:cfg.boost>=99?99:cfg.boost,shuffle:cfg.boost>=99?99:cfg.boost},fly:[],extra:false};
  combo=0;busy=false;sel=null;try{selUpd(null)}catch(e){}drag=null;TIME=cfg.mode==='blitz'?60:0;$('bHam').classList.remove('on');
  document.body.style.setProperty('--w1',WORLDS[def.world||0][1]);tintBg(def);document.body.style.setProperty('--w2',WORLDS[def.world||0][2]);
  def.shape=pickShape(def);CURM=SHAPES[def.shape].m;fitGoals(def);fixStones(def);
  freshBoard(def);headStart();if(window.bbUpd)window.bbUpd();layout();hud();goals();dealAnim();
}
function startMode(){
  var m=cfg.mode,d;
  if(m==='campaign'){d=levelDef(cfg.level)}
  else if(m==='daily'){var s=hash('gem'+todayStr()),n=20+s%160;d=levelDef(n);d.seed=s}
  else if(GOALM[m]){d=goalDef(m)}
  else if(m==='blitz'){d={n:0,world:Math.floor(Math.random()*10),colors:6,moves:0,type:'endless',stones:[],collect:[],target:0,stoneGoal:0}}
  else{d={n:0,world:Math.floor(Math.random()*10),colors:6,moves:0,type:'endless',stones:[],collect:[],target:0,stoneGoal:0}}
  newLevel(d);
}
function startGame(){fresh=false;closeMenu();closeModal();cfg=Object.assign({},ST);document.body.classList.toggle('cbm',!!cfg.cb);startMode();save()}
/* three stars for finishing with a good share of the moves unused */
var S3=.30,S2=.14;
function starsAt(left){var f=left/Math.max(1,G.def.moves);return f>=S3?3:f>=S2?2:1}
function stars(){return starsAt(G.left!=null?G.left:G.movesLeft)}
function win(){
  snd('win');var st=stars(),m=cfg.mode,d=G.def;G.over=true;G.won=true;if(!G.counted){G.counted=1;stats.played++}stats.wins++;
  if(m==='campaign'){delete stats.fail[d.n];stats.stars[d.n]=Math.max(stats.stars[d.n]||0,st);stats.max=Math.max(stats.max,d.n)}
  if(m==='daily'){stats.daily[todayStr()]=Math.max(stats.daily[todayStr()]||0,G.score)}
  save();var ep=EP;setTimeout(function(){if(ep===EP)window.__fxw(FX,cfg.winfx)},300);
  setTimeout(function(){if(ep!==EP)return;
    var btns=[];
    if(m==='campaign'&&d.n<NLEV)btns.push({l:'Next level →',p:true,f:function(){closeModal();cfg.level=d.n+1;ST.level=cfg.level;save();startMode()}});
    else btns.push({l:'Play again',p:true,f:function(){closeModal();startMode()}});
    if(m==='campaign')btns.push({l:'Replay level',f:function(){closeModal();startMode()}});
    btns.push({l:'Menu',f:function(){closeModal();openMenu()}});
    modal(m==='campaign'?'Level '+d.n+' complete! 💎':'Level complete! 💎',G.score.toLocaleString()+' points'+(G.left>0?' · '+G.left+' move'+(G.left===1?'':'s')+' to spare':''),'★'.repeat(st)+'☆'.repeat(3-st),btns)},1400);
}
function short(){var d=G.def,a=[];if(G.score<d.target)a.push((d.target-G.score).toLocaleString()+' points');d.collect.forEach(function(c){var l=c[1]-(G.cnt[c[0]]||0);if(l>0)a.push(l+' '+GEM[c[0]].n)});if(stonesLeft())a.push(stonesLeft()+' stone'+(stonesLeft()===1?'':'s'));return 'You needed '+a.join(' and ')+'.'}
function lose(why){snd('lose');
  G.over=true;if(!G.counted){G.counted=1;stats.played++;if(cfg.mode==='campaign')stats.fail[G.def.n]=(stats.fail[G.def.n]||0)+1}save();
  var btns=[],more=!G.extra;
  if(more)btns.push({l:'+5 moves (once)',p:true,f:function(){closeModal();G.extra=true;G.over=false;G.movesLeft+=5;busy=false;hud()}});
  btns.push({l:'Try again',p:!more,f:function(){closeModal();startMode()}});btns.push({l:'Menu',f:function(){closeModal();openMenu()}});
  var ep=EP;setTimeout(function(){if(ep!==EP)return;modal(why==='time'?'Time\'s up! ⏱️':'Out of moves',why==='time'?'You scored '+G.score.toLocaleString()+' points.':short(),'',btns)},500);
}
function endTimed(){
  G.over=true;var m=cfg.mode,best=stats.best[m]||0,nb=G.score>best;if(nb){stats.best[m]=G.score}if(!G.counted){G.counted=1;stats.played++}save();window.__fxw(FX,nb?cfg.winfx:'off');
  modal(m==='blitz'?'Time\'s up! ⏱️':'Round over',G.score.toLocaleString()+' points'+(nb?'<br>🏆 New best!':'<br>Best: '+best.toLocaleString()),'',[{l:'Play again',p:true,f:function(){closeModal();startMode()}},{l:'Menu',f:function(){closeModal();openMenu()}}]);
}
function hud(){
  if(!G)return;var d=G.def,m=cfg.mode;
  var a=GOALM[m]?[MODES.filter(function(x){return x[0]===m})[0][1],'']:m==='campaign'?['Level',d.n]:m==='daily'?['Daily','L'+d.n]:[m==='blitz'?'Blitz':'Endless',''];
  var b2=m==='blitz'?['Time',Math.ceil(TIME)]:(d.type==='endless'?['Moves','∞']:['Moves',Math.max(0,G.movesLeft)]);
  $('hud').innerHTML='<div class="cell"><small>'+a[0]+'</small><b>'+(a[1]||'💎')+'</b></div><div class="cell"><small>Score</small><b id="sc">'+G.score.toLocaleString()+'</b></div><div class="cell"><small>'+b2[0]+'</small><b'+((m==='blitz'&&TIME<10)||(m!=='blitz'&&d.type!=='endless'&&G.movesLeft<=3)?' class="warn"':'')+'>'+b2[1]+'</b></div>';
  goals();
  $('bHam').innerHTML='<span>🔨</span>Hammer'+(G.boost.hammer<99?'<em>'+G.boost.hammer+'</em>':'');$('bShf').innerHTML='<span>🔀</span>Shuffle'+(G.boost.shuffle<99?'<em>'+G.boost.shuffle+'</em>':'');
}
function gemIcon(t){return V3?'<img alt="" src="'+J3.icon(GEM[t].n,64)+'">':gemSvg(t)}
function stoneIcon(){return V3?'<img alt="" src="'+J3.icon(':rock:1:'+(document.body.dataset.sk||'granite'),64)+'">':stoneSvg(1)}
function goals(){
  if(!G)return;var d=G.def,h='';
  if(d.type==='endless'){goals.h='';$('goals').innerHTML='<span class="gl">'+(cfg.mode==='blitz'?'Make big combos for bonus time!':'Match for fun — no limits')+'</span>';return}
  if(d.target)h+='<span class="gl"><i>⭐</i>'+Math.min(G.score,d.target).toLocaleString()+' / '+d.target.toLocaleString()+'</span>';
  d.collect.forEach(function(c){h+='<span class="gl"><i class="gi2">'+gemIcon(c[0])+'</i>'+Math.min(c[1],G.cnt[c[0]]||0)+' / '+c[1]+'</span>'});
  if(d.stoneGoal)h+='<span class="gl"><i class="gi2">'+stoneIcon()+'</i>'+Math.min(d.stoneGoal,G.stones)+' / '+d.stoneGoal+'</span>';
  if(G.def.moves&&cfg.mode!=='blitz'){var sn=G.over?stars():starsAt(G.movesLeft);h+='<span class="gl jst" title="Stars if you finish now">'+[1,2,3].map(function(i){return '<i class="'+(i<=sn?'y':'')+'">★</i>'}).join('')+'</span>'}
  if(goals.h!==h){goals.h=h;$('goals').innerHTML=h}
}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1600)}
function modal(t,sub,big,btns){
  var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="mbtns"></div></div>';
  var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=b.f;box.appendChild(e)});
  m.classList.add('on');modalOpen=true;
}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}

/* ---------- deal animation ---------- */
var DFX=['drop','rise','spin','pop','ripple','scatter','sweep','spiral','diag','implode','bounce','flip'];
var DLAB={drop:'Drop',rise:'Rise',spin:'Spin',pop:'Pop',ripple:'Ripple',scatter:'Scatter',sweep:'Sweep',spiral:'Spiral',diag:'Diagonal',implode:'Implode',bounce:'Bounce',flip:'Flip'};
function dealAnim(){
  var st=cfg.dealfx;if(st==='off')return;if(st==='random')st=DFX[Math.floor(Math.random()*DFX.length)];
  var mid=(N-1)/2;
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r][c];if(!o)continue;var d=0,ty='-' +(cs*10)+'px',tx='0px',rot='0deg',s='1',dist=Math.hypot(r-mid,c-mid);
    if(st==='drop'){d=c*40+(N-r)*10}
    else if(st==='rise'){ty=(cs*10)+'px';d=c*35+r*10}
    else if(st==='spin'){ty='0px';rot='540deg';s='0';d=Math.random()*450}
    else if(st==='pop'){ty='0px';s='0';d=Math.random()*450}
    else if(st==='ripple'){ty='0px';s='0';d=dist*80}
    else if(st==='scatter'){tx=rnd(-200,200)+'px';ty=rnd(-200,200)+'px';rot=rnd(-180,180)+'deg';d=Math.random()*400}
    else if(st==='sweep'){ty='0px';tx='-'+(cs*9)+'px';d=r*70+c*15}
    else if(st==='spiral'){ty='0px';s='0';var ring2=Math.max(Math.abs(r-mid),Math.abs(c-mid));d=(mid-ring2)*130+((Math.atan2(r-mid,c-mid)+Math.PI)/6.283)*110}
    else if(st==='diag'){tx='-'+(cs*6)+'px';ty='-'+(cs*6)+'px';d=(r+c)*60}
    else if(st==='implode'){tx=((mid-c)*cs*3)+'px';ty=((mid-r)*cs*3)+'px';s='0';d=(8-dist)*70}
    else if(st==='bounce'){d=c*50+r*25}
    else{ty='0px';rot='180deg';s='.3';d=Math.random()*450}
    if(V3){J3.deal(o,{tx:parseFloat(tx),ty:parseFloat(ty)*(st==='drop'||st==='bounce'?.55:1),r:parseFloat(rot)*Math.PI/180,s:parseFloat(s),d:d*.8,ms:620});continue}
    var e=o.el;e.style.setProperty('--tx',tx);e.style.setProperty('--ty',ty);e.style.setProperty('--r',rot);e.style.setProperty('--s',s);e.style.animationDelay=Math.round(d)+'ms';e.classList.add('in')}
  setTimeout(function(){$('bd').querySelectorAll('.g.in').forEach(function(e){e.classList.remove('in');e.style.animationDelay=''})},1900);
}

/* ---------- input: swipe or tap-tap; a swipe made while gems are still falling is remembered ---------- */
var drag=null,wait=null;
function cellOf(e){var rc=$('bd').getBoundingClientRect();return [Math.floor((e.clientY-rc.top)/cs),Math.floor((e.clientX-rc.left)/cs)]}
function inB(p){return p[0]>=0&&p[0]<N&&p[1]>=0&&p[1]<N}
function later(){var w=wait;wait=null;if(!w||!G||G.over||busy||performance.now()-w.t>2600)return;var o=w.o;if(!isGem(o)||at(o.r,o.c)!==o)return;var r=o.r+w.d[0],c=o.c+w.d[1];if(inB([r,c])&&canSwap(o.r,o.c,r,c))trySwap(o.r,o.c,r,c)}
function swapFrom(o,d){var r=o.r+d[0],c=o.c+d[1];select(null);if(busy){wait={o:o,d:d,t:performance.now()};if(V3)J3.act(o,'flash',.5);return}
  if(!inB([r,c])||!isGem(at(r,c))){bad(o);return}trySwap(o.r,o.c,r,c)}
$('bd').addEventListener('pointerdown',function(e){
  if(!G||G.over||menuOpen||modalOpen)return;e.preventDefault();var p=cellOf(e);if(!inB(p)){drag=null;return}
  if(!busy)clearHint();
  if(G.hammer&&!busy){useHammer(p[0],p[1]);return}
  var o=at(p[0],p[1]);if(!isGem(o)){drag=null;select(null);if(o)bad(o);return}
  if(!busy&&sel&&sel!==o&&Math.abs(sel.r-o.r)+Math.abs(sel.c-o.c)===1){var s=sel;select(null);trySwap(s.r,s.c,o.r,o.c);drag=null;return}
  drag={o:o,x:e.clientX,y:e.clientY,done:false,ws:sel===o};if(!busy)select(o);
});
window.addEventListener('pointermove',function(e){
  if(!drag||drag.done)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<cs*.36)return;
  drag.done=true;swapFrom(drag.o,Math.abs(dx)>Math.abs(dy)?[0,dx>0?1:-1]:[dy>0?1:-1,0])});
window.addEventListener('pointerup',function(){if(drag&&drag.ws&&!drag.done)select(null);drag=null});
window.addEventListener('pointercancel',function(){drag=null});window.addEventListener('blur',function(){drag=null});
$('bd').addEventListener('contextmenu',function(e){e.preventDefault()});
/* keyboard: arrows move a marker, space picks up, arrows then swap */
var kb=null;
document.addEventListener('keydown',function(e){if(!G||G.over||menuOpen||modalOpen||e.ctrlKey||e.metaKey||e.altKey)return;var d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key],t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
  if(d){e.preventDefault();if(sel&&kb&&kb.held){kb.held=false;var o=sel;kb.r=clampN(o.r+d[0]);kb.c=clampN(o.c+d[1]);swapFrom(o,d);return}if(!kb)kb={r:3,c:3};else{kb.r=clampN(kb.r+d[0]);kb.c=clampN(kb.c+d[1])}kb.held=false;var g=at(kb.r,kb.c);if(!busy)select(isGem(g)?g:null)}
  else if((e.key===' '||e.key==='Enter')&&kb&&(!t||t===document.body||t===document.documentElement)){e.preventDefault();var q=at(kb.r,kb.c);if(isGem(q)&&!busy){select(q);kb.held=true;if(V3)J3.act(q,'flash',.7)}}});
function clampN(v){return Math.max(0,Math.min(N-1,v))}
function useHammer(r,c){
  var o=at(r,c);if(!o||busy||!G||G.over)return;G.hammer=false;$('bHam').classList.remove('on');
  if(G.boost.hammer<99)G.boost.hammer--;busy=true;var set={};set[r+','+c]=true;
  o.hp=o.stone?1:o.hp;combo=1;(async function(){await clearSet(set,null);await gravity();await resolve(null,null);await afterMove();busy=false;hud();later()})();
}
$('bHam').onclick=function(){if(!G||G.over||busy)return;if(G.boost.hammer<=0){toast('No hammers left');return}G.hammer=!G.hammer;$('bHam').classList.toggle('on',G.hammer);if(G.hammer)toast('Tap a gem or stone to smash it')};
$('bShf').onclick=async function(){if(!G||G.over||busy)return;if(G.boost.shuffle<=0){toast('No shuffles left');return}if(G.boost.shuffle<99)G.boost.shuffle--;busy=true;await reshuffle();var rs=runs();if(rs.length){combo=0;await resolve(null,null)}hud();await afterMove();busy=false;hud()};
$('bHint').onclick=function(){hint(false)};
$('bMenu').onclick=openMenu;

/* ---------- timers ---------- */
var last=performance.now();
setInterval(function(){
  var n=performance.now(),dt=(n-last)/1000;last=n;
  if(!G||G.over||menuOpen||modalOpen||document.hidden)return;
  if(cfg.mode==='blitz'){TIME-=dt;if(TIME<=0){TIME=0;hud();if(busy)return;endTimed();return}hud()}
  if(!busy&&cfg.auto){idleT+=dt;if(idleT>(window.__jxHD||45)){idleT=-999;hint(true)}}
},250);
window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe($('bwrap'));

/* ---------- menu ---------- */
/* ---- condensed settings kit ---- */
var ACCS={};
function FXSEL(k,label,keys,labels,pv){
  var o=[['random','🎲 Random']].concat(keys.map(function(x){return [x,labels[x]]})).concat([['off','Off']]);
  return '<div class="row"><div class="lab"><b>'+label+'</b></div><select data-k="'+k+'">'+o.map(function(x){return '<option value="'+x[0]+'"'+(ST[k]===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>'+(pv?'<button class="mini" id="pvWin">▶</button>':'')+'</div>';
}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.tagName==='SELECT'&&t.dataset.k){ST[t.dataset.k]=t.value;save()}});
function ACC(m){
  var w=m.querySelector('.mwrap');if(!w)return;
  var h1=w.querySelector('h1'),anc=w.querySelector('.tag')||h1;if(anc){var ln=w.querySelector('.links'),dt=w.querySelector('details');if(dt)anc.after(dt);if(ln)anc.after(ln)}
  var kids=[].slice.call(w.children),cur=null,secs=[];
  kids.forEach(function(k){
    if(k.tagName==='H2'){cur={h:k,items:[]};secs.push(cur)}
    else if(cur&&(k.tagName==='DETAILS'||k.classList.contains('links')||(k.tagName==='DIV'&&!k.className&&k.style.height)))cur=null;
    else if(cur)cur.items.push(k);
  });
  secs.forEach(function(s){
    var title=s.h.textContent.split('·')[0].trim(),open=ACCS[title];
    if(/^Current/i.test(title)){s.h.remove();return}
    if(open===undefined)open=/^(Current|Game mode)/i.test(title);
    var box=document.createElement('div');box.className='acc'+(open?' open':'');
    var hd=document.createElement('button');hd.className='acc-h';hd.innerHTML='<span>'+s.h.innerHTML+'</span><i>▶</i>';
    var bd=document.createElement('div');bd.className='acc-b';
    s.items.forEach(function(it){bd.appendChild(it)});
    if(s.items.length&&s.items.every(function(i){return i.classList&&i.classList.contains('opt')}))bd.classList.add('modes');
    box.appendChild(hd);box.appendChild(bd);w.insertBefore(box,s.h);s.h.remove();
    hd.addEventListener('click',function(ev){ev.stopPropagation();var o=!box.classList.contains('open');box.classList.toggle('open',o);ACCS[title]=o});
  });
}

function seg(k,label,hint,opts){
  return '<div class="row"><div class="lab"><b>'+label+'</b><small>'+hint+'</small></div><div class="seg" data-k="'+k+'">'+
    opts.map(function(o){return '<button data-v="'+o[0]+'" class="'+(String(ST[k])===String(o[0])?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>';
}
function unlocked(n){return ST.lock==='open'||n<=stats.max+1}
function wHtml(){return WORLDS.map(function(w,i){return '<button data-w="'+i+'" class="'+(ST.wl===i?'sel':'')+'">'+(i+1)+'</button>'}).join('')}
function lvHtml(){var h='';for(var i=1;i<=20;i++){var n=ST.wl*20+i,s=stats.stars[n]||0,ok=unlocked(n);h+='<button class="lv '+(ST.level===n?'sel':'')+(ok?'':' lock')+'" data-lv="'+n+'"><b>'+(ok?n:'🔒')+'</b><small>'+(s?'★'.repeat(s):'')+'</small></button>'}return h}
function openMenu(){
  menuOpen=true;var m=$('menu'),inGame=G&&!G.over&&!fresh;if(ST.mode==='campaign')ST.wl=Math.floor((ST.level-1)/20);
  var h='<div class="mscroll"><div class="mwrap"><h1>💎 Jewels Game</h1>'+(fresh?'<div class="prompt">⚙ Review your settings below — pick a mode and level — then tap <b>Play</b>.</div>':'')+'<p class="tag">Swap neighbouring gems to match 3+. Break stones by matching next to them. Lines of 4 or 5, L and T shapes and squares make power gems.</p>';
  if(G&&!fresh){h+='<h2>Current game</h2><div class="row"><div class="seg" style="width:100%">'+(inGame?'<button id="mResume" class="sel" style="flex:1">▶ Resume</button>':'')+'<button id="mRestart" style="flex:1">↺ Restart</button></div></div>'}
  h+='<h2>Game mode</h2>'+MODES.map(function(x){return '<button class="opt '+(ST.mode===x[0]?'sel':'')+'" data-mode="'+x[0]+'"><b>'+x[1]+(x[3]?'<em class="new">NEW</em>':'')+'</b><small>'+x[2]+'</small></button>'}).join('');
  if(ST.mode==='campaign'){var d=levelDef(ST.level);h+='<h2>Level · <span id="lvName" style="text-transform:none;letter-spacing:0">'+ST.level+' — '+WORLDS[d.world][0]+'</span></h2><div class="chips" id="wchips">'+wHtml()+'</div><div class="lvgrid" id="lvgrid">'+lvHtml()+'</div><p class="tag" id="lvInfo" style="margin-top:6px">'+d.name+' · '+d.moves+' moves · '+d.colors+' gem colors'+(d.stones.length?' · '+d.stones.length+' stones':'')+'</p>'}
  h+='<h2>Helpers</h2>'+seg('auto','Auto-hint','Highlights a move after 45 seconds idle',[[true,'On'],[false,'Off']])+
    seg('boost','Boosters','Hammers and shuffles per level',[[99,'∞'],[5,'5'],[3,'3'],[0,'0']])+
    seg('lock','Level lock','Open = play any level',[['open','Open'],['locked','Locked']])+
    seg('cb','Gem symbols','Adds a shape symbol to each gem',[[false,'Off'],[true,'On']]);
  h+='<h2>Board</h2><div class="row"><div class="lab"><b>Board shape</b><small>Grid is used for every level. Pick a shape to play it, or Auto to change shape as you climb</small></div><select data-k="shape">'+SHAPES.map(function(s,i){return '<option value="'+i+'"'+(String(ST.shape)===String(i)?' selected':'')+'>'+(i?i+'. ':'')+(i?s.n:'Grid (default)')+'</option>'}).join('')+'<option value="auto"'+(ST.shape==='auto'?' selected':'')+'>Auto (shape changes by level)</option></select></div><h2>Sound</h2>'+seg('sfx','Sound effects','Match chimes, cascades and power-gem sounds',[[true,'On'],[false,'Off']])+'<h2>Display</h2>'+(window.J3&&!J3.why?seg('g3','3D gems','Real cut stones, drawn at your screen\'s full resolution',[[true,'On'],[false,'Off']]):'')+seg('fx','Effects','Flashy adds screen flashes and shakes',[['flashy','Flashy'],['normal','Normal'],['low','Low']])+FXSEL('dealfx','Board fill animation',DFX,DLAB)+FXSEL('winfx','Win animation',FX.WINS,FX.WIN_LABELS,1);
  var tot=Object.keys(stats.stars).length,st3=0;for(var k in stats.stars)st3+=stats.stars[k];
  h+='<h2>Stats</h2><div class="stats"><div class="stat"><small>Levels cleared</small><b>'+tot+' / 200</b></div><div class="stat"><small>Stars</small><b>'+st3+' / 600</b></div><div class="stat"><small>Gems cleared</small><b>'+stats.gems.toLocaleString()+'</b></div><div class="stat"><small>Blitz best</small><b>'+(stats.best.blitz||0).toLocaleString()+'</b></div><div class="stat"><small>Endless best</small><b>'+(stats.best.endless||0).toLocaleString()+'</b></div><div class="stat"><small>Daily today</small><b>'+(stats.daily[todayStr()]!=null?stats.daily[todayStr()].toLocaleString():'–')+'</b></div></div>';
  h+='<details><summary>How to play</summary><p><b>Swipe</b> a gem toward a neighbour (or tap one then the other) to swap. Match 3 or more in a line. Matches next to a stone chip it; tough granite takes two hits. <b>Special stones:</b> gold ore pays a 400 bonus, TNT blows up a 3×3 area when broken, and obsidian takes three hits.</p><p><b>Power gems:</b> 4 in a row → <b>line gem</b> (clears the row or column its arrows point along). A square of 4 → <b>comet</b> (flies to a stone or gem you still need). L or T of five → <b>bomb</b> (3×3). L, T or + of six or more → <b>nova</b> (5×5). 5 in a row → <b>rainbow star</b> (swap it with any gem to clear that color). A 3rd cascade in one move leaves an <b>X-gem</b> (both diagonals), a 5th leaves a <b>cross gem</b> (row and column).</p><p><b>Combine two power gems</b> for something bigger: comet + bomb delivers the bomb where it helps most, line + bomb clears three rows and three columns, star + bomb turns every gem of that color into a bomb.</p><p><b>Stars:</b> finish with about a third of your moves left for three. Unused moves turn into power gems for bonus points. Swipes you make while gems are falling are remembered. On a keyboard: arrows move, Space picks up, arrows swap.</p></details>';
  h+='<div class="links">'+LINK_HTML+'</div><div style="height:12px"></div></div></div><div class="startbar"><button class="pri" id="mStart">'+(fresh?'Play 💎':'New game')+'</button></div>';
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
$('menu').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='mStart'){startGame();return}if(t.id==='pvWin'){window.__fxw(FX,ST.winfx);return}
  if(t.id==='mResume'){closeMenu();return}if(t.id==='mRestart'){closeMenu();closeModal();startMode();return}
  if(t.dataset.mode){ST.mode=t.dataset.mode;save();var s=$('menu').querySelector('.mscroll').scrollTop;openMenu();$('menu').querySelector('.mscroll').scrollTop=s;return}
  if(t.dataset.w!=null){ST.wl=+t.dataset.w;$('wchips').innerHTML=wHtml();$('lvgrid').innerHTML=lvHtml();return}
  if(t.dataset.lv){var n=+t.dataset.lv;if(!unlocked(n)){toast('Clear level '+(stats.max+1)+' first');return}ST.level=n;save();$('lvgrid').innerHTML=lvHtml();var d=levelDef(n);$('lvName').textContent=n+' — '+WORLDS[d.world][0];$('lvInfo').textContent=d.name+' · '+d.moves+' moves · '+d.colors+' gem colors'+(d.stones.length?' · '+d.stones.length+' stones':'');return}
  var sg=t.closest('.seg');
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));save();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)});if(sg.dataset.k==='fx'){cfg.fx=ST.fx;if(V3)J3.level(ST.fx)}if(sg.dataset.k==='g3')set3(ST.g3);if(sg.dataset.k==='cb'){cfg.cb=ST.cb;document.body.classList.toggle('cbm',!!cfg.cb);redraw()}if(sg.dataset.k==='lock'){var lg=$('lvgrid');if(lg)lg.innerHTML=lvHtml()}}
});
window.__scoreInfo=function(){if(!G||!G.over)return null;var m=cfg.mode;if(m==='campaign'){if(!G.won)return null;return {ref:G,bucket:'Level '+G.def.n,metric:'score',low:0,value:G.score,par:Math.max(3000,Math.round(G.def.target*1.15))}}if(m==='blitz')return {ref:G,bucket:'Blitz',metric:'score',low:0,value:G.score,par:4000};return null};
if(location.hash==='#test')window.__T={SHAPES:SHAPES,get G(){return G},get B(){return B},get cfg(){return cfg},levelDef:levelDef,newLevel:newLevel,trySwap:trySwap,findMoves:findMoves,setSpd:function(v){SPD=v},setCfg:function(o){cfg=Object.assign({},ST,o)},startMode:startMode,at:at,get busy(){return busy},hint:hint,runs:runs,stats:stats,goalMet:goalMet,N:N,J3:window.J3,rate:rate,bestMove:bestMove,plan:plan,aim:aim,draw:draw,SHAPEN:SHAPES.length,quiet:function(){sleep=function(){return Promise.resolve()};burst=ring=beam=shake=flash=pop=toast=snd=mark=function(){};draw=function(){};place=function(o,r,c){o.r=r;o.c=c};gone=function(){};mk=function(t,r,c){return{id:++idc,t:t,sp:0,hp:0,stone:false,r:r,c:c,el:document.createElement('i')}};addScore=function(n){if(n>0)G.score+=G.fvT>0?n*2:n};clearBoard=function(){B=[]};hud=goals=layout=dealAnim=function(){}},set lose(f){lose=f},set win(f){win=f},set bonus(f){bonus=f},set goalMet(f){goalMet=f},clearSet:function(){return clearSet},tune:function(n,t){if(t)TUNED[n-1]=t;else delete TUNED[n-1]}};
/* ---- 3D stones on or off ---- */
function redraw(){for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r]&&B[r][c];if(!o)continue;if(V3&&!o.v)J3.add(o,r,c);draw(o);if(!V3)place(o,r,c,0)}goals.h='';try{goals()}catch(e){}}
function set3(v){var on=!!(v&&window.J3&&J3.start($('bwrap')));if(!on&&V3)J3.clear();if(on===V3)return;V3=on;document.body.classList.toggle('j3',on);$('jcv')&&($('jcv').style.display=on?'':'none');if(on){J3.level(cfg.fx);J3.speed(function(){return SPD})}layout.k='';B.forEach(function(w){w.forEach(function(o){if(o)o.v=null})});redraw();layout()}
if(window.J3)J3.onfail=function(){if(!V3)return;V3=false;document.body.classList.remove('j3');layout.k='';redraw();layout()};
cfg=Object.assign({},ST);
document.body.classList.toggle('cbm',!!cfg.cb);
set3(ST.g3!==false);/* refused a surface? ask again */(function f(n){if(V3||n>7||ST.g3===false||!window.J3||!window.WebGL2RenderingContext)return;setTimeout(function(){if(!V3&&ST.g3!==false){J3.retry();set3(true);f(n+1)}},700*n)})(1);
newLevel(levelDef(ST.level));

/* ---- in-play board picker ---- */
(function(){var bb=document.createElement('div');bb.id='boardbar';bb.innerHTML='<button id="jbP">◀</button><button id="jbN" style="flex:1 1 auto;font-size:13px"></button><button id="jbX">▶</button><button id="bbRand">🎲 Random</button>';var g=$('goals');g.parentNode.insertBefore(bb,g.nextSibling);
var st=document.createElement('style');st.textContent='#boardbar.on{display:flex}#boardbar #jbP,#boardbar #jbX{flex:0 0 40px}';document.head.appendChild(st);
function setB(i){var n=SHAPES.length;i=((i%n)+n)%n;cfg.shape=i;ST.shape=i;save();if(G){newLevel(Object.assign({},G.def))}}
bb.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!G)return;var c=G.def.shape||0;
 if(b.id==='jbP')setB(c-1);else if(b.id==='jbX')setB(c+1);else if(b.id==='bbRand'){var r;do{r=Math.floor(Math.random()*SHAPES.length)}while(r===c&&SHAPES.length>1);setB(r)}
 else if(b.id==='jbN'){var pk=prompt_pick();}});
function prompt_pick(){return null}
window.bbUpd=function(){var on=G&&!G.over&&!menuOpen;bb.classList.toggle('on',!!on);var n=$('jbN');if(n&&G)n.textContent='Board '+(G.def.shape||0)+': '+SHAPES[G.def.shape||0].n;try{layout()}catch(e){}};
})();
window.__next=function(){if(cfg&&cfg.mode==='campaign'&&G&&G.def.n<NLEV){cfg.level=G.def.n+1;ST.level=cfg.level;save()}startMode()};
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
/* ===== JEWEL: 20 NEW GEMS + 8 STONE SKINS ===== */
(function(){
var X={set:'auto',sk:'auto'};try{var xs=JSON.parse(localStorage.getItem('jw.x')||'null');if(xs)for(var k in xs)X[k]=xs[k]}catch(e){}
function sx(){try{localStorage.setItem('jw.x',JSON.stringify(X))}catch(e){}}
var POOL=GEM.slice();
function ngon(n,r,rot,sx,sy){var a=[];for(var i=0;i<n;i++){var t=rot+6.2832*i/n;a.push([50+Math.cos(t)*r*(sx||1),50+Math.sin(t)*r*(sy||1)])}return a}
function star(n,ro,ri,rot){var a=[];for(var i=0;i<n*2;i++){var t=rot+3.1416*i/n,r=i%2?ri:ro;a.push([50+Math.cos(t)*r,50+Math.sin(t)*r])}return a}
function S(v){return v.map(function(p){return Math.round(p[0]*10)/10+','+Math.round(p[1]*10)/10}).join(' ')}
function F(v){var f='',i;for(i=0;i<v.length;i+=2)f+='M50 50L'+Math.round(v[i][0])+' '+Math.round(v[i][1]);f+='M'+v.map(function(p){return Math.round(50+(p[0]-50)*.5)+' '+Math.round(50+(p[1]-50)*.5)}).join('L')+'Z';return f}
function add(n,c1,c2,c3,v,sym,an,pa){POOL.push({n:n,c1:c1,c2:c2,c3:c3,pts:S(v),f:F(v),sym:sym,an:an,pa:pa})}
var up=-1.5708;
add('Diamond','#ffffff','#c4ecff','#4d86ad',[[50,6],[88,30],[94,44],[50,94],[6,44],[12,30]],'◇','shimmer','flash');
add('Opal','#ffe0f7','#86dcff','#9a5bd6',ngon(8,44,.39),'○','hue','spin');
add('Pearl','#fffdf5','#f0e2cc','#a89478',ngon(16,43,0),'◌','pulse','drift');
add('Onyx','#9aa3ad','#2b2f36','#07080a',ngon(4,48,up),'■','glow','implode');
add('Garnet','#ff7a7a','#a8122a','#3d030f',[[26,10],[74,10],[96,50],[74,90],[26,90],[4,50]],'⬣','breathe','shatter');
add('Jade','#b6f5c9','#2fae6a','#0a4a2a',ngon(8,45,.39),'⬟','float','spin');
add('Moonstone','#f4f8ff','#a9c4f2','#5a6fa8',ngon(10,44,up),'☾','twinkle','drift');
add('Peridot','#e4ff8a','#8fd01c','#3d5c00',[[50,5],[84,36],[72,94],[28,94],[16,36]],'❖','wobble','twirl');
add('Tanzanite','#c5c3ff','#5a4ad8','#1a1060',ngon(5,46,up),'⬠','shimmer','shatter');
add('Turquoise','#b6fff0','#1fbcae','#0a5c58',ngon(6,46,0,1,.92),'⬡','float','melt');
add('Obsidian','#8a7aa8','#2a1f40','#07040f',[[40,4],[80,24],[94,66],[62,96],[22,80],[8,34]],'◆','flicker','implode');
add('Rose Quartz','#ffe1ec','#f58fb2','#a83a68',star(8,46,32,up),'✿','pulse','drift');
add('Fire Opal','#ffe08a','#ff6a1a','#8a1a00',star(5,48,24,up),'✹','flicker','flash');
add('Lapis','#8aa6ff','#2a46c8','#0b1860',ngon(8,46,0),'✺','glow','spin');
add('Zircon','#ffe2a8','#c98a3a','#6a3d0a',[[50,4],[84,40],[50,96],[16,40]],'⬧','tilt','shatter');
add('Tourmaline','#ffc2e0','#e0509a','#3a8a58',[[6,12],[94,12],[50,94]],'▼','tilt','twirl');
add('Alexandrite','#8ff2d8','#3a8fa8','#6a2a9a',ngon(7,45,up),'⬢','hue','flash');
add('Spinel','#ff9ae8','#d41ea8','#6a0a56',star(6,47,30,0),'✶','wobble','spin');
add('Sunstone','#fff0a0','#ff9f1c','#a83a00',star(12,48,36,0),'☀','spinslow','flash');
add('Bloodstone','#8fd0a0','#1d6a3c','#7a0f1a',ngon(9,45,up),'✚','breathe','melt');
POOL.forEach(function(g,i){if(i>=7)return;g.an=['shimmer','pulse','float','wobble','twinkle','pulse','float'][i];g.pa=['pop','pop','pop','pop','pop','pop','pop'][i]});
var byN={};POOL.forEach(function(g,i){byN[g.n]=i});
function ids(a){return a.map(function(n){return byN[n]})}
var SETS={classic:['Classic',[0,1,2,3,4,5,6]],
 precious:['Precious',ids(['Diamond','Garnet','Jade','Tanzanite','Fire Opal','Lapis','Rose Quartz'])],
 mystic:['Mystic',ids(['Opal','Onyx','Moonstone','Turquoise','Peridot','Sunstone','Spinel'])],
 rare:['Rare',ids(['Pearl','Zircon','Tourmaline','Alexandrite','Obsidian','Bloodstone','Turquoise'])]};
var SKINS={granite:['Granite',['#b9c0c9','#6f7885','#3b424d'],['#8f8a96','#4f4a58','#25222c'],''],ice:['Ice',['#e8fbff','#8fd8f0','#3b86b8'],['#bfe3f5','#5aa3cf','#25557d'],'shimmer'],lava:['Lava',['#ffb36b','#e2552a','#5a1208'],['#ff8040','#a82a10','#340a05'],'flicker'],moss:['Moss',['#c5e0a8','#6f9a5a','#2f4a2c'],['#8fb272','#4e7140','#1f3320'],'breathe'],sand:['Sand',['#f6e3b4','#d1ae6c','#8a6a34'],['#d8bb80','#a98a50','#5e4620'],'wobble'],midnight:['Midnight',['#7b8cc8','#3a4a8a','#141b3d'],['#5a6aa8','#28356e','#0c1230'],'twinkle'],amber:['Amber',['#ffe9a8','#f0a82a','#8a4a00'],['#f6c768','#c07a14','#5a2c00'],'pulse'],coral:['Coral',['#ffd1d9','#f27b93','#8f2a45'],['#f2a2b4','#c8506c','#6a1c30'],'pulse']};
var SKORD=['granite','ice','lava','moss','sand','midnight','amber','coral'],SETORD=['classic','precious','mystic','rare'];
/* css */
var css='@keyframes jx-shimmer{50%{filter:brightness(1.35) saturate(1.2)}}@keyframes jx-pulse{50%{transform:scale(1.07)}}@keyframes jx-wobble{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}@keyframes jx-float{50%{transform:translateY(-5%)}}@keyframes jx-twinkle{0%,100%{opacity:1}45%{opacity:.78}50%{opacity:1;filter:brightness(1.5)}}@keyframes jx-glow{50%{filter:brightness(1.25) drop-shadow(0 0 4px var(--gl,#fff))}}@keyframes jx-hue{50%{filter:hue-rotate(60deg) saturate(1.3)}}@keyframes jx-tilt{50%{transform:skewX(-8deg) scaleY(.96)}}@keyframes jx-flicker{0%,100%{opacity:1}20%{opacity:.85}40%{opacity:1}60%{opacity:.9;transform:scale(1.03)}}@keyframes jx-breathe{50%{transform:scale(1.05) rotate(2deg)}}@keyframes jx-spinslow{to{transform:rotate(360deg)}}'+
'@keyframes jx-p-spin{to{transform:rotate(540deg) scale(0);opacity:0}}@keyframes jx-p-flash{30%{transform:scale(1.5);filter:brightness(4) saturate(0)}100%{transform:scale(1.9);opacity:0}}@keyframes jx-p-drift{to{transform:translateY(-70%) scale(.5);opacity:0}}@keyframes jx-p-melt{40%{transform:scaleY(.6) scaleX(1.2)}to{transform:translateY(40%) scaleY(0);opacity:0}}@keyframes jx-p-implode{50%{transform:scale(.6) rotate(-90deg)}to{transform:scale(0) rotate(-270deg);opacity:0}}@keyframes jx-p-shatter{30%{transform:scale(1.25) skewX(10deg)}60%{transform:scale(1.1) skewX(-10deg);filter:brightness(2)}to{transform:scale(1.8);opacity:0;filter:blur(3px)}}@keyframes jx-p-twirl{to{transform:rotate(-360deg) scale(1.5);opacity:0}}'+
'@media (prefers-reduced-motion:reduce){.g .gi svg{animation:none!important}}';
['shimmer','pulse','wobble','float','twinkle','glow','hue','tilt','flicker','breathe','spinslow'].forEach(function(a){css+='.g[data-an='+a+'] .gi svg{animation:jx-'+a+' '+(a==='spinslow'?'9':a==='hue'?'4.5':'2.8')+'s ease-in-out infinite;animation-delay:calc(var(--d,0)*1s)}.gal [data-an='+a+'] .gi svg{animation:jx-'+a+' '+(a==='spinslow'?'9':'2.8')+'s ease-in-out infinite}'});
['spin','flash','drift','melt','implode','shatter','twirl'].forEach(function(a){css+='.g.pop[data-pa='+a+'] .gi{animation:jx-p-'+a+' .34s ease-out forwards}'});
SKORD.forEach(function(k){var an=SKINS[k][3];if(an)css+='body[data-sk='+k+'] .g.stone.k-rock .gi svg,body[data-sk='+k+'] .g.stone.k-rock2 .gi svg{animation:jx-'+an+' 2.6s ease-in-out infinite;animation-delay:calc(var(--d,0)*1s)}'});
css+='#tsx{position:fixed;inset:0;z-index:1500;background:rgba(0,0,0,.65);display:none;align-items:flex-end;justify-content:center}#tsx.on{display:flex}#tsx .sh{position:relative;background:linear-gradient(#233a6e,#0f1b3d);border:2px solid rgba(255,255,255,.25);width:100%;max-width:460px;max-height:90%;overflow:auto;padding:14px 14px 20px;color:#fff}#tsx h2{margin:0;font-size:22px}#tsx h3{margin:12px 0 6px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.75}#tsx .x{position:sticky;float:right;top:0;z-index:2;border:0;background:rgba(255,255,255,.25);color:#fff;font-size:20px;width:44px;height:44px;margin:-4px -4px 0 8px}'+
'#tsx .g2{display:flex;flex-wrap:wrap;gap:6px}#tsx .g2 button{flex:1 1 30%;min-height:56px;border:0;background:rgba(255,255,255,.14);color:#fff;font-weight:800;font-size:12px;padding:4px}#tsx .g2 button.on{background:#ffc83d;color:#1a1200}#tsx .pv{display:flex;justify-content:center;gap:1px}#tsx .pv i{width:22px;height:22px;display:block}#tsx .pv svg{width:100%;height:100%}'+
'#tsx .gal{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#tsx .gal div.c{text-align:center;font-size:9px;font-weight:700;opacity:.95}#tsx .gal .gi{width:44px;height:44px;margin:0 auto}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
/* gradients for gallery */
var gd='';POOL.forEach(function(g,i){gd+='<linearGradient id="pg'+i+'" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="'+g.c1+'"/><stop offset=".5" stop-color="'+g.c2+'"/><stop offset="1" stop-color="'+g.c3+'"/></linearGradient>'});
document.getElementById('defs').firstChild.innerHTML+=gd;
function svgPool(i){var g=POOL[i];if(V3)return '<img alt="" data-gi="'+g.n+'">';return '<svg viewBox="0 0 100 100"><polygon points="'+g.pts+'" fill="url(#pg'+i+')" stroke="'+g.c3+'" stroke-width="4" stroke-linejoin="round"/><path d="'+g.f+'" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" fill="none"/><ellipse cx="36" cy="28" rx="12" ry="7" fill="#fff" opacity=".5" transform="rotate(-30 36 28)"/></svg>'}
function setStops(id,c){var el=document.getElementById(id);if(!el)return;[].forEach.call(el.children,function(s,i){s.setAttribute('stop-color',c[i])})}
/* apply */
var cur={set:'',sk:''};
function applyFor(def){var w=(def&&def.world)||0,sk=X.sk==='auto'?SKORD[w%8]:X.sk,sn=X.set==='auto'?SETORD[w%4]:X.set;
  if(!SETS[sn])sn='classic';if(!SKINS[sk])sk='granite';
  var ix=SETS[sn][1];for(var s=0;s<7;s++){var g=POOL[ix[s]];GEM[s]=g;setStops('gg'+s,[g.c1,g.c2,g.c3])}
  var k=SKINS[sk];setStops('gst',k[1]);setStops('ggr',k[2]);document.body.dataset.sk=sk;cur={set:sn,sk:sk};if(window.J3)J3.theme({set:ix.map(function(i){return POOL[i].n}),skin:sk,tint:J3.hex(WORLDS[w][1])})}
function redrawAll(){try{goals.h='';for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r][c];if(o)draw(o)}goals();hud()}catch(e){}}
var _draw=draw,_nl=newLevel;
draw=function(o){_draw(o);if(!o.stone&&o.sp!==4&&GEM[o.t]){var g=GEM[o.t],e=o.el;e.dataset.an=g.an||'';e.dataset.pa=g.pa||'pop';e.style.setProperty('--gl',g.c1);e.style.setProperty('--d',((o.id||0)%9)*.31)}else if(o.el){o.el.style.setProperty('--d',((o.id||0)%9)*.31);delete o.el.dataset.an;delete o.el.dataset.pa}};
newLevel=function(def){applyFor(def||{});_nl(def)};
if(G){applyFor(G.def);redrawAll()}
/* sheet */
var ts=document.createElement('div');ts.id='tsx';document.body.appendChild(ts);
var tb=document.createElement('button');tb.id='bGems';tb.innerHTML='<span>💎</span>Gems';$('bar').insertBefore(tb,$('bMenu'));
function prev(sn){return '<div class="pv">'+SETS[sn][1].map(function(i){return '<i>'+svgPool(i)+'</i>'}).join('')+'</div>'}
function sheet(){var h='<div class="sh"><button class="x" id="tsC">✕</button><h2>💎 Gems &amp; Stones</h2><h3>Gem set</h3><div class="g2"><button data-set="auto" class="'+(X.set==='auto'?'on':'')+'">Auto<br><small>changes by world</small></button>'+SETORD.map(function(k){return '<button data-set="'+k+'" class="'+(X.set===k?'on':'')+'">'+SETS[k][0]+prev(k)+'</button>'}).join('')+'</div>'+
 '<h3>Stone look</h3><div class="g2"><button data-sk="auto" class="'+(X.sk==='auto'?'on':'')+'">Auto</button>'+SKORD.map(function(k){return '<button data-sk="'+k+'" class="'+(X.sk===k?'on':'')+'">'+(V3?'<span class="sk"><img alt="" data-gi=":rock:1:'+k+'">'+SKINS[k][0]+'</span>':SKINS[k][0])+'</button>'}).join('')+'</div>'+
 '<h3>Gem gallery · '+POOL.length+' types</h3><div class="gal">'+POOL.map(function(g,i){return '<div class="c" data-an="'+(g.an||'')+'"><div class="gi">'+svgPool(i)+'</div>'+g.n+'</div>'}).join('')+'</div>'+
 '<p style="opacity:.7;font-size:12px">Changes apply to the next level or restart. </p></div>';
 ts.innerHTML=h;ts.classList.add('on');modalOpen=true;var im=[].slice.call(ts.querySelectorAll('img[data-gi]'));(function next(){var t=performance.now();while(im.length&&performance.now()-t<20){var e=im.shift();e.src=J3.icon(e.dataset.gi,96)}if(im.length&&ts.classList.contains('on'))setTimeout(next,16)})()}
function closeSheet(){ts.classList.remove('on');modalOpen=false}
tb.onclick=function(){sheet()};
ts.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===ts||(b&&b.id==='tsC')){closeSheet();return}if(!b)return;
  if(b.dataset.set){X.set=b.dataset.set;sx();sheet();if(G){applyFor(G.def);redrawAll()}return}
  if(b.dataset.sk){X.sk=b.dataset.sk;sx();sheet();if(G){applyFor(G.def);redrawAll()}return}});
})();

/* ===== JEWEL: 50 IMPROVEMENTS (visual, gameplay, stats, settings) ===== */
(function(){
var X={bg:'aurora',frame:'glow',spd:1,shk:1,hd:45,fever:true,lucky:true,glints:true,floaters:true,haptic:true,played:0,bestCombo:0,bestChain:0,streak:0,lastDay:'',ach:{},best:{},sessions:0,hot:0};
try{var xs=JSON.parse(localStorage.getItem('jw.x2')||'null');if(xs)for(var k in xs)X[k]=xs[k]}catch(e){}
function xsv(){try{localStorage.setItem('jw.x2',JSON.stringify(X))}catch(e){}}
function vib(n){if(X.haptic&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}}
var gm=$('game');
/* ---- CSS ---- */
var BGS={aurora:['Cave',''],classic:['Classic',''],midnight:['Midnight','radial-gradient(ellipse at 50% 30%,#2b2f7a 0%,#12163f 55%,#05061a 100%)'],sunset:['Sunset','radial-gradient(ellipse at 50% 30%,#a8325e 0%,#5a1a4a 55%,#1f0a2a 100%)'],ocean:['Ocean','radial-gradient(ellipse at 50% 30%,#1f7aa8 0%,#0f4a6a 55%,#04202e 100%)'],candy:['Candy','radial-gradient(ellipse at 50% 30%,#c45a9a 0%,#7a2a7a 55%,#2a0f3a 100%)']};
var st=document.createElement('style');st.textContent=
'#hud,#goals,#boardbar,#bwrap,#bar,#jxprog,#jxcm,#jxfv{position:relative;z-index:1}#game::before{content:"";position:absolute;inset:-20%;z-index:0;pointer-events:none;opacity:0;transition:opacity .6s;background:radial-gradient(circle at 20% 30%,rgba(120,255,200,.28),transparent 40%),radial-gradient(circle at 80% 70%,rgba(255,120,220,.22),transparent 42%),radial-gradient(circle at 60% 15%,rgba(120,180,255,.2),transparent 38%);animation:jxAur 16s ease-in-out infinite alternate}'+
'body.jxbg-aurora #game::before{opacity:1}@keyframes jxAur{0%{transform:translate(-3%,-2%) rotate(0)}100%{transform:translate(4%,3%) rotate(8deg)}}'+
'.cell{background:linear-gradient(rgba(255,255,255,.14),rgba(0,0,0,.32))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}'+
'#bd{border-radius:14px}body.jxfr-glow #bd{box-shadow:0 0 0 3px rgba(255,255,255,.14),0 0 26px var(--w2x,rgba(255,215,94,.4)),inset 0 0 22px rgba(0,0,0,.35);animation:jxFg 3.6s ease-in-out infinite}@keyframes jxFg{50%{box-shadow:0 0 0 3px rgba(255,215,94,.5),0 0 34px rgba(255,215,94,.5),inset 0 0 22px rgba(0,0,0,.35)}}'+
'body.jxfr-gold #bd{box-shadow:0 0 0 4px #e0a82e,0 0 0 7px #7a5200,0 6px 18px rgba(0,0,0,.5)}body.jxfr-glass #bd{box-shadow:0 0 0 2px rgba(255,255,255,.5),inset 0 0 30px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.4);background:rgba(255,255,255,.05)!important}'+
'.g .gi{filter:drop-shadow(0 3px 3px rgba(0,0,0,.42))}'+
'.g.sel .gi{border-radius:50%;box-shadow:0 0 0 3px #fff,0 0 12px 2px #fff,inset 0 0 8px rgba(255,255,255,.6)}.g.sel .gi,.g.sel .gi *{animation:none!important}.g.sel .gi{transform:scale(1.1);filter:drop-shadow(0 0 8px #fff) drop-shadow(0 3px 3px rgba(0,0,0,.4))}'+
'.g.sp1::before,.g.sp2::before,.g.sp3::before,.g.sp5::before,.g.sp6::before,.g.sp7::before{content:"";position:absolute;inset:-6%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.4),transparent 66%);animation:jxAura 1.1s ease-in-out infinite alternate;pointer-events:none;z-index:-1}@keyframes jxAura{to{transform:scale(1.2);opacity:.5}}'+
'.g.hint::after{content:"";position:absolute;left:2%;top:2%;right:2%;bottom:2%;border:3px dashed #ffd23f;border-radius:50%;animation:jxSpin 1.4s linear infinite;pointer-events:none}@keyframes jxSpin{to{transform:rotate(360deg)}}'+
'#game.jxlow::after{content:"";position:fixed;inset:0;box-shadow:inset 0 0 70px rgba(255,60,60,.55);pointer-events:none;animation:jxLow .9s ease-in-out infinite alternate;z-index:6}@keyframes jxLow{to{opacity:.35}}'+
'#game.jxhot #bd{box-shadow:0 0 0 3px #ff7ac0,0 0 44px #ff4fd8,0 0 70px #7df!important}'+
'#bar button:active{transform:scale(.94)}#modal.on .box{animation:jxPop .35s cubic-bezier(.2,1.4,.4,1)}@keyframes jxPop{from{transform:scale(.8);opacity:0}}'+
'#sc.bump{color:#ffe08a;text-shadow:0 0 10px #ffd23f}'+
'.pt.big{color:#fff7c2;text-shadow:0 0 10px #ff4fd8,0 0 24px #7df,0 3px 0 #7a1a8a;letter-spacing:.04em}'+
'#bwrap::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(1.5px 1.5px at 12% 22%,#fff,transparent),radial-gradient(1.5px 1.5px at 78% 14%,#fff,transparent),radial-gradient(2px 2px at 45% 82%,#ffe9a8,transparent),radial-gradient(1.5px 1.5px at 90% 68%,#fff,transparent),radial-gradient(1.5px 1.5px at 24% 74%,#cfe,transparent);animation:jxTw 3.4s ease-in-out infinite alternate}@keyframes jxTw{from{opacity:.25}to{opacity:.9}}'+
'.g.jxl .gi{animation:jxL .28s ease-out}@keyframes jxL{40%{transform:scale(1.12,.88)}70%{transform:scale(.95,1.06)}}'+
'.jxs{position:absolute;left:50%;top:50%;width:.5em;height:.5em;margin:-.25em;color:#fff;font-size:1em;pointer-events:none;animation:jxGl .7s ease-out forwards;z-index:5}@keyframes jxGl{0%{transform:scale(0) rotate(0);opacity:1}50%{transform:scale(1.2) rotate(90deg)}100%{transform:scale(0) rotate(180deg);opacity:0}}'+
'.g.lucky::after{content:"🍀";position:absolute;right:-2%;top:-4%;font-size:calc(var(--cs)*.34);filter:drop-shadow(0 0 4px #ffd23f);animation:jxLk .8s ease-in-out infinite alternate;pointer-events:none}.g.lucky .gi{filter:drop-shadow(0 0 7px #ffd23f) brightness(1.15)}@keyframes jxLk{to{transform:scale(1.25) rotate(14deg)}}'+
'#jxcm,#jxfv{position:relative;height:7px;margin:2px 10px 0;background:rgba(0,0,0,.35);overflow:hidden;opacity:0;transition:opacity .3s;flex:0 0 auto}#jxcm.on,#jxfv.on{opacity:1}#jxcm i,#jxfv i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7df,#ff7ac0,#ffd23f);transition:width .25s}#jxfv i{background:linear-gradient(90deg,#ff9d3d,#ff4d4d)}#jxcm b{position:absolute;right:4px;top:-1px;font-size:8px;line-height:9px;color:#fff;font-weight:900}'+
'#jxprog{position:relative;height:4px;margin:0 10px 3px;background:rgba(0,0,0,.3);flex:0 0 auto}#jxprog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#6cf0c2,#ffd23f);transition:width .4s}'+
'#jxban{position:fixed;left:0;right:0;top:34%;z-index:1200;text-align:center;pointer-events:none;opacity:0}#jxban span{display:inline-block;padding:8px 22px;background:rgba(0,0,0,.6);border-top:2px solid #ffd23f;border-bottom:2px solid #ffd23f;font-weight:900;font-size:20px;letter-spacing:.06em;color:#fff;text-shadow:0 0 12px #ffd23f}#jxban small{display:block;font-size:12px;opacity:.85;letter-spacing:.1em;color:#ffd23f}#jxban.on{animation:jxBan 1.8s ease-out}@keyframes jxBan{0%{opacity:0;transform:translateX(-40px)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateX(40px)}}'+
'.jxt{position:absolute;height:6px;margin-top:-3px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.8),transparent);border-radius:3px;pointer-events:none;z-index:2;transform-origin:0 50%;animation:jxTr .35s ease-out forwards}@keyframes jxTr{to{opacity:0;transform:var(--tf) scaleX(.2)}}'+
'#jxx{position:fixed;inset:0;z-index:1600;background:rgba(0,0,0,.65);display:none;align-items:flex-end;justify-content:center}#jxx.on{display:flex}#jxx .sh{background:linear-gradient(#233a6e,#0f1b3d);border:2px solid rgba(255,255,255,.25);width:100%;max-width:460px;max-height:92%;overflow:auto;padding:14px 14px 20px;color:#fff}#jxx h2{margin:0 0 4px;font-size:22px}#jxx h3{margin:14px 0 6px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.8}'+
'#jxx .rw{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:14px}#jxx .sg{display:flex;gap:5px;flex-wrap:wrap}#jxx .sg button,#jxx .cl{border:2px solid transparent;background:rgba(255,255,255,.14);color:#fff;font:700 13px Roboto,Arial,sans-serif;padding:8px 10px;cursor:pointer}#jxx .sg button.sel{border-color:#ffd75e;background:rgba(255,215,94,.22)}#jxx .cl{width:100%;margin-top:12px;height:46px;font-size:16px}'+
'#jxx .tr{display:grid;grid-template-columns:1fr 1fr;gap:6px}#jxx .tq{padding:8px;background:rgba(255,255,255,.08);font-size:12px;line-height:1.3}#jxx .tq.on{background:rgba(255,215,94,.2);border:1px solid #ffd75e}#jxx .tq b{display:block;font-size:13px}#jxx .tq.off{opacity:.5}'+
'#jxe{display:block;width:100%;margin:10px 0;border:0;background:linear-gradient(#6a4ad8,#3b2a9a);color:#fff;font:800 16px Roboto,Arial,sans-serif;height:48px;cursor:pointer}';
document.head.appendChild(st);
function applyLook(){var cl=document.body.classList;[].slice.call(cl).forEach(function(c){if(/^jx(bg|fr)-/.test(c))cl.remove(c)});cl.add('jxbg-'+X.bg);cl.add('jxfr-'+X.frame);var g=BGS[X.bg];gm.style.background=!V3&&g&&g[1]?g[1]:'';if(window.J3)J3.theme({frame:X.frame});tintBg()}
function applySpd(){SPD=X.spd;window.__jxHD=X.hd}
applyLook();applySpd();
/* ---- UI elements ---- */
var cm=document.createElement('div');cm.id='jxcm';cm.innerHTML='<i></i><b></b>';var fv=document.createElement('div');fv.id='jxfv';fv.innerHTML='<i></i><b></b>';var pg=document.createElement('div');pg.id='jxprog';pg.innerHTML='<i></i>';
gm.insertBefore(pg,$('bwrap'));gm.insertBefore(cm,$('bwrap'));gm.insertBefore(fv,$('bwrap'));
var ban=document.createElement('div');ban.id='jxban';document.body.appendChild(ban);
function banner(t,s){ban.innerHTML='<span>'+t+(s?'<small>'+s+'</small>':'')+'</span>';ban.classList.remove('on');void ban.offsetWidth;ban.classList.add('on')}
var xx=document.createElement('div');xx.id='jxx';document.body.appendChild(xx);
/* ---- achievements ---- */
var ACH=[['first','First win','Win a level',function(){return stats.wins>=1}],['w10','Gem Hunter','Win 10 levels',function(){return stats.wins>=10}],['w50','Treasure Master','Win 50 levels',function(){return stats.wins>=50}],['g500','Pocketful','Clear 500 gems',function(){return stats.gems>=500}],['g5000','Gem Hoard','Clear 5,000 gems',function(){return stats.gems>=5000}],['c4','Combo ×4','Reach a ×4 combo',function(){return X.bestCombo>=4}],['c6','Combo ×6','Reach a ×6 combo',function(){return X.bestCombo>=6}],['fev','Fever Time','Trigger fever mode',function(){return !!X.ach.fev_f}],['luck','Four-leaf','Clear a lucky gem',function(){return !!X.ach.luck_f}],['eff','Efficient','Win with 5+ moves spare',function(){return !!X.ach.eff_f}],['str','Hot Streak','Chain 6 scoring moves',function(){return !!X.ach.str_f}],['day3','Regular','Play on 3 different days',function(){return X.streak>=3}]];
function chkAch(){ACH.forEach(function(a){if(!X.ach[a[0]]&&a[3]()){X.ach[a[0]]=1;xsv();banner('🏆 '+a[1],a[2])}})}
/* ---- play time and days played ---- */
(function(){var d=todayStr();if(X.lastDay!==d){X.streak=(X.streak||0)+1;X.lastDay=d;xsv()}X.sessions++;xsv()})();
setInterval(function(){if(!document.hidden&&G&&!G.over&&!menuOpen){X.played++;if(X.played%15===0)xsv()}},1000);
/* ---- glints ---- */
setInterval(function(){if(!X.glints||!G||menuOpen||document.hidden||V3)return;var gs=$('bd').querySelectorAll('.g:not(.stone):not(.pop)');if(!gs.length)return;var e=gs[Math.floor(Math.random()*gs.length)],s=document.createElement('span');s.className='jxs';s.textContent='✦';e.appendChild(s);setTimeout(function(){s.remove()},750)},900);
/* ---- wrappers ---- */
var _draw=draw;draw=function(o){_draw(o);if(o.lucky&&o.el)o.el.classList.add('lucky');if(V3&&o.v)o.v.lk=!!o.lucky};
var _shake=shake;shake=function(n){_shake(n*X.shk)};
var _pop=pop;
var _hud=hud;hud=function(){_hud();if(!G)return;var low=false;if(!G.over){if(cfg.mode==='blitz')low=TIME>0&&TIME<10;else if(G.def.type!=='endless')low=G.movesLeft>0&&G.movesLeft<=3}gm.classList.toggle('jxlow',low);$('bHam').classList.toggle('on',!!G.hammer);
 var d=G.def,r=0;if(d.type==='endless')r=0;else{var n=1,tot=(d.target?Math.min(1,G.score/d.target):1);r=tot;d.collect&&d.collect.forEach(function(c){r+=Math.min(1,(G.cnt[c[0]]||0)/c[1]);n++});if(d.stoneGoal){r+=Math.min(1,G.stones/d.stoneGoal);n++}r=r/n}pg.firstChild.style.width=Math.round(r*100)+'%';pg.style.display=d.type==='endless'?'none':'';
 if(G.movesLeft===1&&!G.over&&d.type!=='endless'&&cfg.mode!=='blitz'&&!G.lm){G.lm=1;banner('LAST MOVE!','make it count')}};
var _as=addScore;addScore=function(n){if(G&&G.fvT>0&&n>0)n*=2;_as(n)};
function meter(){var on=combo>1;cm.classList.toggle('on',on);cm.firstChild.style.width=Math.min(100,combo*17)+'%';cm.lastChild.textContent=on?'COMBO ×'+combo:'';
 if(G){var f=Math.min(100,G.fv||0);fv.classList.toggle('on',!!X.fever&&(f>0||G.fvT>0));fv.firstChild.style.width=(G.fvT>0?100:f)+'%';fv.lastChild.textContent=G.fvT>0?'FEVER ×2 · '+G.fvT+' moves':''}}
var _cs=clearSet;clearSet=async function(set,created){
 var gems=[],lk=0,k,o;Object.keys(set).forEach(function(kk){var r=+kk.split(',')[0],c=+kk.split(',')[1];o=at(r,c);if(o&&!o.stone&&!(created&&created[kk])){gems.push([r,c]);if(o.lucky){lk++;o.lucky=false}}});
 if(gems.length&&G){G.jxm=true;var cc=Math.max(1,combo);
  if(X.floaters&&gems.length>=3){var sr=0,sc=0;gems.forEach(function(g){sr+=g[0];sc+=g[1]});_pop('+'+(30*gems.length*cc*(G.fvT>0?2:1)),sr/gems.length,sc/gems.length,false)}
  if(X.fever&&G.fvT<=0){G.fv=(G.fv||0)+gems.length*(1+combo*.5)*1.1;if(G.fv>=100){G.fv=0;G.fvT=3;banner('🔥 FEVER!','×2 points for 3 moves');X.ach.fev_f=1;vib([30,40,60])}}
  if(lk){_as(500);_pop('🍀 +500',gems[0][0],gems[0][1],true);X.ach.luck_f=1;vib(40)}
  if(combo>X.bestCombo){var was=X.bestCombo;X.bestCombo=combo;if(combo>=4&&was>=3)toast('New best combo ×'+combo+'!');xsv()}
  if(combo>=4){gm.classList.add('jxhot');clearTimeout(gm._ht);gm._ht=setTimeout(function(){gm.classList.remove('jxhot')},1200);vib(25)}
  chkAch()}
 meter();var r=await _cs(set,created);meter();return r};
var _gr=gravity;gravity=async function(){var r=await _gr();if(!V3)$('bd').querySelectorAll('.g:not(.pop)').forEach(function(e){e.classList.add('jxl')});setTimeout(function(){$('bd').querySelectorAll('.jxl').forEach(function(e){e.classList.remove('jxl')})},320);return r};
var _rs=resolve;resolve=async function(a,b){var r=await _rs(a,b);meter();return r};
var _am=afterMove;afterMove=async function(){
 if(G&&!G.over){if(G.jxm){G.mst=(G.mst||0)+1;if(G.mst>=3&&G.mst%3===0){addScore(50*G.mst);_pop('STREAK ×'+G.mst,3.5,3.5,true);if(G.mst>=6)X.ach.str_f=1}}else G.mst=0;G.jxm=false;
  if(G.fvT>0){G.fvT--;if(G.fvT<=0){toast('Fever over');G.fv=0}}
  if(X.lucky&&Math.random()<.35&&!$('bd').querySelector('.lucky')){var gs=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=B[r][c];if(isGem(o)&&!o.sp)gs.push(o)}if(gs.length){var p=gs[Math.floor(Math.random()*gs.length)];p.lucky=true;p.el.classList.add('lucky');if(V3&&p.v){p.v.lk=true;J3.wake()}}}}
 meter();return _am()};
var _nl=newLevel;newLevel=function(def){_nl(def);if(G){G.fv=0;G.fvT=0;G.mst=0}meter();document.body.style.setProperty('--w2x',(WORLDS[(def&&def.world)||0]||[])[1]||'');
 var m=cfg.mode;if(!fresh&&!menuOpen){var w=WORLDS[(def&&def.world)||0];banner(m==='campaign'?'Level '+def.n:(MODES.filter(function(x){return x[0]===m})[0]||[0,'Jewels Game'])[1],m==='campaign'&&w?w[0]:'')}};
var _bn=bonus;bonus=async function(){banner('Goal reached!','bonus time');vib(50);return _bn()};
var _hint=hint;hint=function(a){_hint(a);if(!a)vib(15)};
var _w=win;win=function(){var d=G.def,wasM=G.movesLeft;_w();X.best[cfg.mode+(d.n||'')]=Math.max(X.best[cfg.mode+(d.n||'')]||0,G.score);if((G.left||0)>=5)X.ach.eff_f=1;
 var sn=stars();for(var i=0;i<sn;i++)(function(i){setTimeout(function(){_pop('★',2+i*.9,3.5,true)},i*220)})(i);xsv();chkAch()};
var _l=lose;lose=function(w){_l(w);meter()};
var _md=modal;modal=function(t,sub,big,btns){
 if(G&&G.over&&/complete|over|Time/i.test(String(t))){var pb=X.best[cfg.mode+(G.def.n||'')];sub=(sub||'')+'<br><small>💎 '+stats.gems.toLocaleString()+' gems all-time · best combo ×'+X.bestCombo+(pb?' · best here '+pb.toLocaleString():'')+'</small>'}
 _md(t,sub,big,btns);
 if(G&&G.over&&/complete|over|Time/i.test(String(t))){var box=$('modal').querySelector('.mbtns');if(box){var b=document.createElement('button');b.textContent='📋 Share';b.onclick=function(){var tx='💎 Jewels Game — '+(cfg.mode==='campaign'?'Level '+G.def.n+' · ':'')+G.score.toLocaleString()+' points!';try{navigator.clipboard.writeText(tx).then(function(){toast('Copied to clipboard!')},function(){toast(tx)})}catch(e){toast(tx)}};box.appendChild(b)}}};
/* ---- swipe trail ---- */
var _ts=trySwap;trySwap=function(r1,c1,r2,c2){if(!V3)try{var d=document.createElement('div');d.className='jxt';var x1=c1*cs+cs/2,y1=r1*cs+cs/2,x2=c2*cs+cs/2,y2=r2*cs+cs/2,ang=Math.atan2(y2-y1,x2-x1);d.style.left=x1+'px';d.style.top=y1+'px';d.style.width=Math.hypot(x2-x1,y2-y1)+'px';d.style.transform='rotate('+ang+'rad)';d.style.setProperty('--tf','rotate('+ang+'rad)');$('bd').appendChild(d);setTimeout(function(){d.remove()},380)}catch(e){}return _ts(r1,c1,r2,c2)};
/* ---- extras sheet ---- */
function fmtT(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+'h '+m+'m':m+'m '+s%60+'s'}
function sg(key,opts,cur){return '<div class="sg">'+opts.map(function(o){return '<button data-xk="'+key+'" data-xv="'+o[0]+'" class="'+(String(cur)===String(o[0])?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div>'}
function sheet(){var tot=Object.keys(stats.stars).length,n=0;ACH.forEach(function(a){if(X.ach[a[0]])n++});
 var h='<div class="sh"><h2>✨ Extras &amp; Trophies</h2>'+
 '<h3>Stats</h3><div class="rw"><span>Levels cleared</span><b>'+tot+' / 200</b></div><div class="rw"><span>Wins / games</span><b>'+stats.wins+' / '+stats.played+'</b></div><div class="rw"><span>Gems cleared</span><b>'+stats.gems.toLocaleString()+'</b></div><div class="rw"><span>Best combo</span><b>×'+X.bestCombo+'</b></div><div class="rw"><span>Time played</span><b>'+fmtT(X.played)+'</b></div><div class="rw"><span>Days played</span><b>'+X.streak+'</b></div>'+
 '<h3>Trophies '+n+' / '+ACH.length+'</h3><div class="tr">'+ACH.map(function(a){return '<div class="tq '+(X.ach[a[0]]?'on':'off')+'"><b>'+(X.ach[a[0]]?'🏆 ':'🔒 ')+a[1]+'</b>'+a[2]+'</div>'}).join('')+'</div>'+
 '<h3>Background</h3>'+sg('bg',Object.keys(BGS).map(function(k){return [k,BGS[k][0]]}),X.bg)+
 '<h3>Board frame</h3>'+sg('frame',[['glow','Glow'],['gold','Gold'],['glass','Glass'],['none','None']],X.frame)+
 '<h3>Game speed</h3>'+sg('spd',[[1,'Normal'],[.7,'Fast'],[.5,'Turbo']],X.spd)+
 '<h3>Shake strength</h3>'+sg('shk',[[0,'Off'],[.5,'Soft'],[1,'Full']],X.shk)+
 '<h3>Auto-hint delay</h3>'+sg('hd',[[15,'15s'],[30,'30s'],[45,'45s'],[90,'90s']],X.hd)+
 '<h3>Extras</h3><div class="rw"><span>Fever mode (×2 meter)</span>'+sg('fever',[[true,'On'],[false,'Off']],X.fever)+'</div><div class="rw"><span>Lucky gems 🍀</span>'+sg('lucky',[[true,'On'],[false,'Off']],X.lucky)+'</div><div class="rw"><span>Sparkle glints</span>'+sg('glints',[[true,'On'],[false,'Off']],X.glints)+'</div><div class="rw"><span>Score floaters</span>'+sg('floaters',[[true,'On'],[false,'Off']],X.floaters)+'</div><div class="rw"><span>Vibration (Android)</span>'+sg('haptic',[[true,'On'],[false,'Off']],X.haptic)+'</div>'+
 '<button class="cl" id="jxc">Done</button></div>';xx.innerHTML=h;xx.classList.add('on');modalOpen=true}
function closeX(){xx.classList.remove('on');modalOpen=false}
xx.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===xx||(b&&b.id==='jxc')){closeX();return}if(!b||!b.dataset.xk)return;var k=b.dataset.xk,v=b.dataset.xv;X[k]=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;xsv();applyLook();applySpd();var sc=xx.querySelector('.sh').scrollTop;sheet();xx.querySelector('.sh').scrollTop=sc});
function injX(){var m=$('menu'),w=m.querySelector('.mwrap');if(!w||w.querySelector('#jxe'))return;var links=w.querySelector('.links'),b=document.createElement('button');b.id='jxe';b.textContent='✨ Extras, trophies & looks';w.insertBefore(b,links&&links.parentNode===w?links:null)}
new MutationObserver(function(){injX()}).observe($('menu'),{childList:true});injX();
$('menu').addEventListener('click',function(e){var t=e.target.closest('#jxe');if(t)sheet()});
window.__jxT={X:X,ACH:ACH,sheet:sheet,banner:banner};
})();


/* ===== JEWEL: guards ===== */
(function(){
/* never start a new board while a cascade is still resolving */
var _nl3=newLevel;newLevel=function(def){
  if(busy&&G&&!G.over){var t=setInterval(function(){if(!busy||!G||G.over){clearInterval(t);_nl3(def)}},60);return}
  return _nl3(def)};
})();


/* ---- the solid pieces on the 3D table ---- */
/* Jewels: the page cuts and draws its own stones; the table adds the velvet tray they lie in. */
SO.on = () => { const b = document.getElementById('bd'); return b && b.offsetWidth > 40 ? [SO.tray(b, 'tray', { fc: '#15101f', fm: 'felt', pad: 5, rim: 14, t: 15, deep: .8 })] : []; };
})();
