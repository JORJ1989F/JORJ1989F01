GKEY='bg_reversi';
var GAME=(function(){var W=360,H=420,D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function geo(n){var cs=330/n;return{cs:cs,x0:15,y0:45}}
function flips(s,i,p){var n=s.n,r=Math.floor(i/n),c=i%n,out=[];for(var d=0;d<8;d++){var rr=r+D[d][1],cc=c+D[d][0],t=[];while(rr>=0&&cc>=0&&rr<n&&cc<n&&s.b[rr*n+cc]===1-p){t.push(rr*n+cc);rr+=D[d][1];cc+=D[d][0]}if(t.length&&rr>=0&&cc>=0&&rr<n&&cc<n&&s.b[rr*n+cc]===p)out=out.concat(t)}return out}
function mv(s,p){var r=[];for(var i=0;i<s.b.length;i++)if(s.b[i]<0&&flips(s,i,p).length)r.push(i);return r}
function cnt(s){var a=0,b=0;s.b.forEach(function(v){if(v===0)a++;else if(v===1)b++});return[a,b]}
return{id:'reversi',name:'Disc Flip',emoji:'⚫',tag:'Outflank your opponent and flip their discs — corners are king.',sides:['Black','White'],W:W,H:H,capture:function(a,b){return true},
how:'<p>Place a disc so that it traps a line of enemy discs between your new disc and another of yours — they all flip. If you can\'t move you pass.</p><p><b>Goal</b>: most discs wins — or in <b>Anti</b> mode, fewest discs wins!</p>',
opts:[{k:'size',l:'Board',h:'Smaller boards are quick',v:[['6','6×6'],['8','8×8'],['10','10×10']],def:'8'},{k:'anti',l:'Goal',h:'Anti: the fewest discs wins',v:[['n','Most discs'],['y','Anti (fewest)']],def:'n'}],
init:function(o){var n=+o.size||8,b=new Array(n*n).fill(-1),h=n/2;b[(h-1)*n+h-1]=1;b[h*n+h]=1;b[(h-1)*n+h]=0;b[h*n+h-1]=0;return{n:n,b:b,turn:0,anti:o.anti==='y',pass:0}},
moves:function(s){return mv(s,s.turn)},
play:function(s,m){var b=s.b.slice(),f=flips(s,m,s.turn);b[m]=s.turn;f.forEach(function(i){b[i]=s.turn});var t={n:s.n,b:b,turn:1-s.turn,anti:s.anti,pass:0};if(!mv(t,t.turn).length){if(mv(t,s.turn).length){t.turn=s.turn;t.pass=1}}return t},
over:function(s){if(mv(s,s.turn).length)return null;var q=cnt(s);if(s.anti)q=[q[1],q[0]];return q[0]===q[1]?{w:-1,msg:'Tied '+q[0]+' each'}:{w:q[0]>q[1]?0:1,msg:cnt(s)[0]+' – '+cnt(s)[1]}},
score:function(s){return cnt(s)},status:function(s){return s.pass?'Opponent passed':null},
legal:function(s){var g=geo(s.n);return mv(s,s.turn).map(function(i){return [g.x0+(i%s.n+.5)*g.cs,g.y0+(Math.floor(i/s.n)+.5)*g.cs,6]})},
cells:function(s,m){var g=geo(s.n);return [[g.x0+(m%s.n+.5)*g.cs,g.y0+(Math.floor(m/s.n)+.5)*g.cs,g.cs*.42]]},
click:function(s,x,y){var g=geo(s.n),c=Math.floor((x-g.x0)/g.cs),r=Math.floor((y-g.y0)/g.cs);if(c<0||r<0||c>=s.n||r>=s.n)return null;var i=r*s.n+c;return s.b[i]<0&&flips(s,i,s.turn).length?i:null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#0e5a3a','#06301f');var g=geo(s.n),cs=g.cs;c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1.5;for(var i=0;i<=s.n;i++){c.beginPath();c.moveTo(g.x0+i*cs,g.y0);c.lineTo(g.x0+i*cs,g.y0+s.n*cs);c.moveTo(g.x0,g.y0+i*cs);c.lineTo(g.x0+s.n*cs,g.y0+i*cs);c.stroke()}
 s.b.forEach(function(v,i){if(v<0)return;var x=g.x0+(i%s.n+.5)*cs,y=g.y0+(Math.floor(i/s.n)+.5)*cs;U.disc(c,x,y,cs*.4,v===0?'#222':'#f4f4f4',v===0?'#000':'#aaa')});
 U.txt(c,s.anti?'ANTI — fewest discs wins':'Most discs wins',W/2,30,14,'#fff')}}})();

B.init();
