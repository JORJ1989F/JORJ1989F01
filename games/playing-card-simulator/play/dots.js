GKEY='bg_dots';
var GAME=(function(){var W=360,H=440;
function geo(n){var cs=Math.min(300/(n-1),60);return{cs:cs,x0:(W-cs*(n-1))/2,y0:70+(300-cs*(n-1))/2}}
/* edges: horizontal h(r,c) r in 0..n-1,c in 0..n-2 ; vertical v(r,c) r 0..n-2,c 0..n-1. index: H first */
function hI(n,r,c){return r*(n-1)+c}function vI(n,r,c){return n*(n-1)+r*n+c}
function boxEdges(n,r,c){return[hI(n,r,c),hI(n,r+1,c),vI(n,r,c),vI(n,r,c+1)]}
function sides(s,r,c){var e=boxEdges(s.n,r,c),k=0;for(var i=0;i<4;i++)if(s.e[e[i]]>=0)k++;return k}
function nb(s,m){var n=s.n,L=[];if(m<n*(n-1)){var r=Math.floor(m/(n-1)),c=m%(n-1);if(r>0)L.push([r-1,c]);if(r<n-1)L.push([r,c])}else{var q=m-n*(n-1),r2=Math.floor(q/n),c2=q%n;if(c2>0)L.push([r2,c2-1]);if(c2<n-1)L.push([r2,c2])}return L}
return{id:'dots',name:'Dots & Boxes',emoji:'🔲',tag:'Draw lines, close boxes, and chain your way to the most squares.',sides:['Blue','Pink'],W:W,H:H,maxPly:150,
how:'<p>Take turns drawing a line between two neighbouring dots. Close the fourth side of a box to claim it — and go again!</p><p>Beware of giving away the third side. <b>Grid</b> changes how many boxes. <b>Handicap</b> pre-fills some lines for a quicker game.</p>',
opts:[{k:'size',l:'Grid',h:'Boxes across',v:[['3','3×3'],['4','4×4'],['5','5×5'],['6','6×6']],def:'4'},{k:'pre',l:'Pre-drawn lines',h:'Starts with some lines filled',v:[['0','None'],['1','A few'],['2','Lots']],def:'0'}],
init:function(o){var n=(+o.size||4)+1,E=2*n*(n-1),e=new Array(E).fill(-1),box=new Array((n-1)*(n-1)).fill(-1),pre=+o.pre||0,t={n:n,e:e,box:box,turn:0,sc:[0,0]};var k=pre===1?Math.round(E*.12):pre===2?Math.round(E*.25):0;var tries=0;while(k>0&&tries<500){tries++;var m=Math.floor(Math.random()*E);if(e[m]>=0)continue;var bad=false;nb(t,m).forEach(function(q){if(sides(t,q[0],q[1])>=2)bad=true});if(bad)continue;e[m]=2;k--}return t},
moves:function(s){var r=[];for(var i=0;i<s.e.length;i++)if(s.e[i]<0)r.push(i);return r},
play:function(s,m){var e=s.e.slice(),box=s.box.slice(),sc=s.sc.slice(),t={n:s.n,e:e,box:box,turn:s.turn,sc:sc};e[m]=s.turn;var got=0;nb(t,m).forEach(function(q){if(box[q[0]*(s.n-1)+q[1]]<0&&sides(t,q[0],q[1])===4){box[q[0]*(s.n-1)+q[1]]=s.turn;sc[s.turn]++;got++}});if(!got)t.turn=1-s.turn;return t},
rollMove:function(s,ms){var safe=[],take=[];for(var i=0;i<ms.length;i++){var m=ms[i],t=false,bad=false;nb(s,m).forEach(function(q){var k=sides(s,q[0],q[1]);if(k===3)t=true;if(k===2)bad=true});if(t)take.push(m);else if(!bad)safe.push(m)}if(take.length)return take[Math.floor(Math.random()*take.length)];if(safe.length)return safe[Math.floor(Math.random()*safe.length)];return ms[Math.floor(Math.random()*ms.length)]},
over:function(s){var tot=(s.n-1)*(s.n-1);if(s.sc[0]+s.sc[1]+s.box.filter(function(v){return v===2}).length<tot&&s.box.some(function(v){return v<0}))return null;return s.sc[0]===s.sc[1]?{w:-1,msg:'Tied '+s.sc[0]+'–'+s.sc[1]}:{w:s.sc[0]>s.sc[1]?0:1,msg:s.sc[0]+' – '+s.sc[1]+' boxes'}},
score:function(s){return s.sc},
cells:function(s,m){var g=geo(s.n),n=s.n;if(m<n*(n-1)){var r=Math.floor(m/(n-1)),c=m%(n-1);return[[g.x0+(c+.5)*g.cs,g.y0+r*g.cs,g.cs*.35]]}var q=m-n*(n-1);return[[g.x0+(q%n)*g.cs,g.y0+(Math.floor(q/n)+.5)*g.cs,g.cs*.35]]},
click:function(s,x,y){var g=geo(s.n),n=s.n,best=-1,bd=g.cs*.42;for(var r=0;r<n;r++)for(var c=0;c<n-1;c++){var d=Math.hypot(x-(g.x0+(c+.5)*g.cs),y-(g.y0+r*g.cs));if(d<bd&&s.e[hI(n,r,c)]<0){bd=d;best=hI(n,r,c)}}for(var r2=0;r2<n-1;r2++)for(var c2=0;c2<n;c2++){var d2=Math.hypot(x-(g.x0+c2*g.cs),y-(g.y0+(r2+.5)*g.cs));if(d2<bd&&s.e[vI(n,r2,c2)]<0){bd=d2;best=vI(n,r2,c2)}}return best>=0?best:null},
legal:function(){return[]},
capture:function(a,b){return b.sc[0]+b.sc[1]>a.sc[0]+a.sc[1]},
draw:function(c,s,ui,B){U.felt(c,W,H,'#2a4a6e','#101e33');var g=geo(s.n),n=s.n,cs=g.cs,col=['#4dd2ff','#ff7eb6'];
 for(var r=0;r<n-1;r++)for(var k=0;k<n-1;k++){var v=s.box[r*(n-1)+k];if(v>=0&&v<2){c.fillStyle=col[v];c.globalAlpha=.35;c.fillRect(g.x0+k*cs+3,g.y0+r*cs+3,cs-6,cs-6);c.globalAlpha=1;U.txt(c,v===0?'B':'P',g.x0+(k+.5)*cs,g.y0+(r+.5)*cs+7,cs*.35,col[v])}}
 c.lineCap='round';for(var i=0;i<s.e.length;i++){var v2=s.e[i],a,b;if(i<n*(n-1)){var rr=Math.floor(i/(n-1)),cc=i%(n-1);a=[g.x0+cc*cs,g.y0+rr*cs];b=[a[0]+cs,a[1]]}else{var q=i-n*(n-1),r3=Math.floor(q/n),c3=q%n;a=[g.x0+c3*cs,g.y0+r3*cs];b=[a[0],a[1]+cs]}
  if(v2<0){c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;c.setLineDash([2,6])}else{c.strokeStyle=v2===2?'#9aa7b8':col[v2];c.lineWidth=6;c.setLineDash([])}c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.setLineDash([]);
 for(var r4=0;r4<n;r4++)for(var c4=0;c4<n;c4++)U.disc(c,g.x0+c4*cs,g.y0+r4*cs,5.5,'#ffffff','#8a97ab');
 U.txt(c,'Close a box to move again',W/2,36,14,'#fff');U.txt(c,'Tap between two dots',W/2,H-14,12,'rgba(255,255,255,.6)')}}})();

B.init();
