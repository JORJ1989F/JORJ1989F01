GKEY='bg_hex';
var GAME=(function(){var W=380,H=420;
function geo(n){var cs=Math.min((W-40)/(n*1.5*1.732/1.5+n*.866+1)*1.0,360/(n*1.5+.5));var hw=cs*Math.sqrt(3);return{cs:cs,hw:hw,x0:(W-(n*hw+(n-1)*hw/2))/2+hw/2,y0:(H-(n*cs*1.5+cs*.5))/2+cs+6}}
function ctr(g,r,c){return[g.x0+c*g.hw+r*g.hw/2,g.y0+r*g.cs*1.5]}
var NB=[[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1]];
function won(s,p){var n=s.n,seen=new Array(n*n).fill(false),st=[];for(var i=0;i<n;i++){var idx=p===0?i:i*n;if(s.b[idx]===p){seen[idx]=true;st.push(idx)}}while(st.length){var q=st.pop(),r=Math.floor(q/n),c=q%n;if(p===0&&r===n-1)return true;if(p===1&&c===n-1)return true;for(var d=0;d<6;d++){var rr=r+NB[d][0],cc=c+NB[d][1];if(rr<0||cc<0||rr>=n||cc>=n)continue;var k=rr*n+cc;if(!seen[k]&&s.b[k]===p){seen[k]=true;st.push(k)}}}return false}
return{id:'hex',name:'Hex',emoji:'⬡',tag:'Connect your two sides of the honeycomb. A draw is impossible!',sides:['Red','Blue'],W:W,H:H,maxPly:150,
how:'<p>Take turns claiming hexagons. <b>Red</b> must link the top and bottom edges; <b>Blue</b> must link left and right. Exactly one player always wins.</p><p>Tip: the centre is powerful, and bridges (two-hex gaps) are hard to cut.</p>',
opts:[{k:'size',l:'Board',h:'',v:[['7','7×7'],['9','9×9'],['11','11×11']],def:'9'}],
init:function(o){var n=+o.size||9;return{n:n,b:new Array(n*n).fill(-1),turn:0,cnt:0,w:-1}},
moves:function(s){var r=[];for(var i=0;i<s.b.length;i++)if(s.b[i]<0)r.push(i);return r},
play:function(s,m){var b=s.b.slice();b[m]=s.turn;var t={n:s.n,b:b,turn:1-s.turn,cnt:s.cnt+1,w:-1};if(t.cnt>=2*s.n-1&&won(t,s.turn))t.w=s.turn;return t},
over:function(s){return s.w>=0?{w:s.w,msg:'Connected '+(s.w===0?'top to bottom':'left to right')}:null},
cells:function(s,m){var g=geo(s.n),p=ctr(g,Math.floor(m/s.n),m%s.n);return[[p[0],p[1],g.cs*.9]]},
click:function(s,x,y){var g=geo(s.n),bd=g.cs*.95,hit=-1;for(var r=0;r<s.n;r++)for(var c=0;c<s.n;c++){var p=ctr(g,r,c),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd&&s.b[r*s.n+c]<0){bd=d;hit=r*s.n+c}}return hit>=0?hit:null},
legal:function(){return[]},
draw:function(c,s,ui,B){U.felt(c,W,H,'#223a5e','#0b1427');var g=geo(s.n),n=s.n;function hexp(x,y,r){c.beginPath();for(var k=0;k<6;k++){var a=Math.PI/6+k*Math.PI/3;c.lineTo(x+Math.cos(a+Math.PI/6*0)*r,y+Math.sin(a)*r)}c.closePath()}
 /* edges */c.lineWidth=7;c.lineCap='round';var tl=ctr(g,0,0),tr=ctr(g,0,n-1),bl=ctr(g,n-1,0),br=ctr(g,n-1,n-1);var o=g.cs*1.2;
 c.strokeStyle='#ff4d5e';c.beginPath();c.moveTo(tl[0]-g.hw/2,tl[1]-o);c.lineTo(tr[0]+g.hw/2,tr[1]-o);c.moveTo(bl[0]-g.hw/2,bl[1]+o);c.lineTo(br[0]+g.hw/2,br[1]+o);c.stroke();
 c.strokeStyle='#3fa9ff';c.beginPath();c.moveTo(tl[0]-g.hw*.8,tl[1]-g.cs*.3);c.lineTo(bl[0]-g.hw*.8,bl[1]+g.cs*.3);c.moveTo(tr[0]+g.hw*.8,tr[1]-g.cs*.3);c.lineTo(br[0]+g.hw*.8,br[1]+g.cs*.3);c.stroke();
 for(var r=0;r<n;r++)for(var k=0;k<n;k++){var p=ctr(g,r,k),v=s.b[r*n+k];hexp(p[0],p[1],g.cs*.95);c.fillStyle=v<0?'rgba(255,255,255,.1)':(v===0?'#ff4d5e':'#3fa9ff');c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.stroke();if(v>=0){U.disc(c,p[0],p[1],g.cs*.55,v===0?'#ff6f7d':'#6cc0ff',v===0?'#8a0f1c':'#0b4d90')}}
 U.txt(c,'Red: top ↕ bottom   ·   Blue: left ↔ right',W/2,26,13,'#fff')}}})();

B.init();
