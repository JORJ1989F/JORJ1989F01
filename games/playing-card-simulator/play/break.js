GKEY='bg_break';
var GAME=(function(){var W=360,H=420;
function geo(n){var cs=Math.min(330/n,330/n);return{cs:cs,x0:(W-cs*n)/2,y0:50}}
function ctr(g,i,n){return[g.x0+(i%n+.5)*g.cs,g.y0+(Math.floor(i/n)+.5)*g.cs]}
function mv(s,p){var n=s.n,R=[],dr=p===0?1:-1;for(var i=0;i<s.b.length;i++){if(s.b[i]!==p)continue;var r=Math.floor(i/n),c=i%n,nr=r+dr;if(nr<0||nr>=n)continue;for(var dc=-1;dc<=1;dc++){var nc=c+dc;if(nc<0||nc>=n)continue;var t=nr*n+nc,v=s.b[t];if(dc===0){if(v<0)R.push({f:i,to:t})}else if(v!==p){if(v<0&&s.cap==='cap')continue;R.push({f:i,to:t})}}}return R}
return{id:'break',name:'Breakthrough',emoji:'🏁',tag:'Two armies charge head-on. Reach the far edge first!',sides:['Ivory','Ebony'],W:W,H:H,maxPly:160,
how:'<p>Move a piece one square forward or diagonally forward. Capture only diagonally. First to reach the opponent\'s home row wins — or capture every enemy piece.</p><p><b>Armies</b> sets how many rows each side starts with. <b>Rule</b>: in Forced Capture mode you must capture when you can.</p>',
opts:[{k:'size',l:'Board',h:'',v:[['6','6×6'],['7','7×7'],['8','8×8']],def:'8'},{k:'rows',l:'Armies',h:'Starting rows each',v:[['1','1 row'],['2','2 rows'],['3','3 rows']],def:'2'},{k:'rule',l:'Rule',h:'Forced capture adds tactics',v:[['free','Free'],['force','Forced capture']],def:'free'}],
init:function(o){var n=+o.size||8,rw=Math.min(+o.rows||2,Math.floor((n-2)/2)),b=new Array(n*n).fill(-1);for(var r=0;r<rw;r++)for(var c=0;c<n;c++){b[r*n+c]=0;b[(n-1-r)*n+c]=1}return{n:n,b:b,turn:0,force:o.rule==='force',cnt:0}},
moves:function(s){var m=mv(s,s.turn);if(s.force){var caps=m.filter(function(x){return s.b[x.to]>=0});if(caps.length)return caps}return m},
play:function(s,m){var b=s.b.slice();b[m.to]=s.turn;b[m.f]=-1;return{n:s.n,b:b,turn:1-s.turn,force:s.force,cnt:s.cnt+1}},
over:function(s){var n=s.n;for(var c=0;c<n;c++){if(s.b[(n-1)*n+c]===0)return{w:0,msg:'Reached the far side'};if(s.b[c]===1)return{w:1,msg:'Reached the far side'}}var a=0,b=0;s.b.forEach(function(v){if(v===0)a++;else if(v===1)b++});if(!a)return{w:1,msg:'All captured'};if(!b)return{w:0,msg:'All captured'};if(!this.moves(s).length)return{w:1-s.turn,msg:'Blocked'};return null},
score:function(s){var a=0,b=0;s.b.forEach(function(v){if(v===0)a++;else if(v===1)b++});return[a,b]},
cells:function(s,m){var g=geo(s.n),a=ctr(g,m.to,s.n),b=ctr(g,m.f,s.n);return[[a[0],a[1],g.cs*.45],[b[0],b[1],g.cs*.25]]},
legal:function(s,ui){var g=geo(s.n),ms=this.moves(s),r=[],n=s.n;if(ui.sel>=0){ms.filter(function(m){return m.f===ui.sel}).forEach(function(m){var p=ctr(g,m.to,n);r.push([p[0],p[1],g.cs*.18])})}else{var seen={};ms.forEach(function(m){if(!seen[m.f]){seen[m.f]=1;var p=ctr(g,m.f,n);r.push([p[0],p[1]+g.cs*.38,3])}})}return r},
click:function(s,x,y,ui){var g=geo(s.n),c=Math.floor((x-g.x0)/g.cs),r=Math.floor((y-g.y0)/g.cs);if(c<0||r<0||c>=s.n||r>=s.n)return null;var i=r*s.n+c,ms=this.moves(s);var mm=ui.sel>=0?ms.filter(function(m){return m.f===ui.sel&&m.to===i})[0]:null;if(mm)return mm;if(s.b[i]===s.turn&&ms.some(function(m){return m.f===i}))ui.sel=i;else ui.sel=-1;return null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#4a3b2a','#1f1710');var g=geo(s.n),n=s.n,cs=g.cs;for(var r=0;r<n;r++)for(var k=0;k<n;k++){c.fillStyle=(r+k)%2?'#8a5b33':'#e8c99b';c.fillRect(g.x0+k*cs,g.y0+r*cs,cs,cs)}
 c.fillStyle='rgba(255,215,94,.25)';c.fillRect(g.x0,g.y0+(n-1)*cs,cs*n,cs);c.fillStyle='rgba(120,200,255,.25)';c.fillRect(g.x0,g.y0,cs*n,cs);
 s.b.forEach(function(v,i){if(v<0)return;var p=ctr(g,i,n);U.disc(c,p[0],p[1],cs*.38,v===0?'#f6efe0':'#2b2b33',v===0?'#a39a85':'#000');if(ui.sel===i)U.ring(c,p[0],p[1],cs*.43,'#ffd166',3)});
 U.txt(c,s.force?'Forced capture — you must capture if you can':'Reach the far row to win',W/2,32,13,'#fff')}}})();

B.init();
