GKEY='bg_morris';
var GAME=(function(){var W=360,H=440;
function build(sq,diag){var P=[],A=[],M=[],id={};var sizes=sq===2?[120,60]:[140,95,50];sizes.forEach(function(r,k){var pts=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];pts.forEach(function(q,j){id[k+'_'+j]=P.length;P.push([180+q[0]*r,230+q[1]*r])})});
 sizes.forEach(function(r,k){for(var j=0;j<8;j++){var a=id[k+'_'+j],b=id[k+'_'+((j+1)%8)];A.push([a,b])}if(k>0)for(var j2=1;j2<8;j2+=2)A.push([id[(k-1)+'_'+j2],id[k+'_'+j2]]);if(diag&&k>0)for(var j3=0;j3<8;j3+=2)A.push([id[(k-1)+'_'+j3],id[k+'_'+j3]])});
 sizes.forEach(function(r,k){for(var s=0;s<4;s++){var a=s*2;M.push([id[k+'_'+a],id[k+'_'+((a+1)%8)],id[k+'_'+((a+2)%8)]])}});
 if(!diag)for(var j=1;j<8;j+=2){var m=[];for(var k=0;k<sizes.length;k++)m.push(id[k+'_'+j]);if(m.length===3)M.push(m)}
 if(diag)for(var j=0;j<8;j+=2){var m2=[];for(var k=0;k<sizes.length;k++)m2.push(id[k+'_'+j]);M.push(m2)}
 var nb=P.map(function(){return[]});A.forEach(function(e){nb[e[0]].push(e[1]);nb[e[1]].push(e[0])});
 if(sq===2){var mm=[];for(var j=1;j<8;j+=2){}}
 return{P:P,A:A,M:M,nb:nb}}
var CACHE={};function geo(s){var k=s.sq+'_'+s.diag;return CACHE[k]||(CACHE[k]=build(s.sq,s.diag))}
function inMill(g,b,i,p){return g.M.some(function(m){return m.indexOf(i)>=0&&b[m[0]]===p&&b[m[1]]===p&&b[m[2]]===p})}
function removable(g,b,p){var o=1-p,all=[],nm=[];for(var i=0;i<b.length;i++)if(b[i]===o){all.push(i);if(!inMill(g,b,i,o))nm.push(i)}return nm.length?nm:all}
return{id:'morris',name:"Nine Men's Morris",emoji:'⭕',tag:'Place your men, form mills, and capture your rival down to two pieces.',sides:['Gold','Teal'],W:W,H:H,maxPly:200,capture:function(a,b){return b.out[0]+b.out[1]>a.out[0]+a.out[1]},
how:'<p><b>Phase 1:</b> take turns placing your men on the points. <b>Phase 2:</b> slide a man along a line to an adjacent empty point. Make a <b>mill</b> (three in a line) and remove an enemy man — not from a mill unless there\'s no choice.</p><p>You lose when you have fewer than three men, or can\'t move. With three left you can <b>fly</b> anywhere (not in 6-men).</p><p>Tap a man then its destination. After a mill, tap the enemy man to remove.</p>',
opts:[{k:'var',l:'Variant',h:'Men per side · board',v:[['6','Six Men\'s'],['9','Nine Men\'s'],['12','Twelve Men\'s (diagonals)']],def:'9'}],
init:function(o){var v=+o.var||9,sq=v===6?2:3,n=sq*8;return{sq:sq,diag:v===12,fly:v!==6,N:v,b:new Array(n).fill(-1),hand:[v,v],out:[0,0],turn:0,cnt:0}},
moves:function(s){var g=geo(s),p=s.turn,R=[];function add(f,to){var b=s.b.slice();if(f>=0)b[f]=-1;b[to]=p;if(inMill(g,b,to,p))removable(g,b,p).forEach(function(r){R.push({f:f,to:to,rm:r})});else R.push({f:f,to:to,rm:-1})}
 if(s.hand[p]>0){for(var i=0;i<s.b.length;i++)if(s.b[i]<0)add(-1,i)}else{var mine=[];s.b.forEach(function(v,i){if(v===p)mine.push(i)});var fly=s.fly&&mine.length===3;mine.forEach(function(f){if(fly){for(var i=0;i<s.b.length;i++)if(s.b[i]<0)add(f,i)}else g.nb[f].forEach(function(t){if(s.b[t]<0)add(f,t)})})}return R},
play:function(s,m){var b=s.b.slice(),hand=s.hand.slice(),out=s.out.slice();if(m.f>=0)b[m.f]=-1;else hand[s.turn]--;b[m.to]=s.turn;if(m.rm>=0){b[m.rm]=-1;out[1-s.turn]++}return{sq:s.sq,diag:s.diag,fly:s.fly,N:s.N,b:b,hand:hand,out:out,turn:1-s.turn,cnt:s.cnt+1}},
over:function(s){for(var p=0;p<2;p++){var cnt=s.hand[p],i;for(i=0;i<s.b.length;i++)if(s.b[i]===p)cnt++;if(cnt<3&&s.cnt>2)return{w:1-p,msg:'Reduced to two men'}}
 var t=s.turn;if(s.hand[t]===0&&!this.moves(s).length)return{w:1-t,msg:'No legal moves'};if(s.cnt>=220)return{w:-1,msg:'Move limit'};return null},
score:function(s){return['✋'+s.hand[0]+' ·✂'+s.out[0],'✋'+s.hand[1]+' ·✂'+s.out[1]]},
cells:function(s,m){var g=geo(s),r=[[g.P[m.to][0],g.P[m.to][1],16]];if(m.f>=0)r.push([g.P[m.f][0],g.P[m.f][1],10]);if(m.rm>=0)r.push([g.P[m.rm][0],g.P[m.rm][1],14]);return r},
legal:function(s,ui){var g=geo(s),r=[];var ms=this.moves(s);if(ui.rmFor){return ui.rmFor.map(function(i){return[g.P[i][0],g.P[i][1],7]})}
 if(s.hand[s.turn]>0){ms.forEach(function(m){r.push([g.P[m.to][0],g.P[m.to][1],5])});return r}
 if(ui.sel>=0){ms.filter(function(m){return m.f===ui.sel}).forEach(function(m){r.push([g.P[m.to][0],g.P[m.to][1],5])});return r}
 var seen={};ms.forEach(function(m){if(!seen[m.f]){seen[m.f]=1;r.push([g.P[m.f][0],g.P[m.f][1],7])}});return r},
click:function(s,x,y,ui){var g=geo(s),ms=this.moves(s),hit=-1,bd=24;g.P.forEach(function(p,i){var d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;hit=i}});if(hit<0)return null;var p=s.turn;
 if(ui.rmFor){if(ui.rmFor.indexOf(hit)>=0){var mv=ms.filter(function(m){return m.f===ui.pend.f&&m.to===ui.pend.to&&m.rm===hit})[0];return mv||null}return null}
 function fin(f,to){var c=ms.filter(function(m){return m.f===f&&m.to===to});if(!c.length)return null;if(c[0].rm<0)return c[0];ui.pend={f:f,to:to};ui.rmFor=c.map(function(m){return m.rm});return null}
 if(s.hand[p]>0)return fin(-1,hit);
 if(s.b[hit]===p){ui.sel=hit;return null}
 if(ui.sel>=0&&s.b[hit]<0)return fin(ui.sel,hit);return null},
draw:function(c,s,ui,B){U.wood(c,W,H,'#7b5230','#3f2610');var g=geo(s);c.strokeStyle='#e8c78a';c.lineWidth=4;c.lineCap='round';g.A.forEach(function(e){c.beginPath();c.moveTo(g.P[e[0]][0],g.P[e[0]][1]);c.lineTo(g.P[e[1]][0],g.P[e[1]][1]);c.stroke()});
 g.P.forEach(function(p,i){c.fillStyle='#e8c78a';c.beginPath();c.arc(p[0],p[1],6,0,7);c.fill()});
 s.b.forEach(function(v,i){if(v<0)return;var p=g.P[i];U.disc(c,p[0],p[1],17,v===0?'#ffcf4d':'#35d0b0',v===0?'#8a5f00':'#0a6a57');if(ui.sel===i)U.ring(c,p[0],p[1],21,'#fff',3)});
 U.txt(c,ui.rmFor?'Mill! Tap an enemy man to remove':(s.hand[s.turn]>0?'Place a man ('+s.hand[s.turn]+' left)':(s.fly&&0?'':'Slide a man')),W/2,30,15,'#fff');
 U.txt(c,'Gold: '+(s.hand[0]+s.b.filter(function(v){return v===0}).length)+' men   ·   Teal: '+(s.hand[1]+s.b.filter(function(v){return v===1}).length)+' men',W/2,H-14,12,'rgba(255,255,255,.8)')}}})();

B.init();
