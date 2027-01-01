GKEY='bg_c4';
var GAME=(function(){var W=360,H=440;
function geo(s){var cs=Math.min(330/s.C,370/s.R);return{cs:cs,x0:(W-cs*s.C)/2,y0:60+(370-cs*s.R)/2}}
function chk(s,b,p,k){var R=s.R,C=s.C,D=[[1,0],[0,1],[1,1],[1,-1]];for(var r=0;r<R;r++)for(var c=0;c<C;c++){if(b[r*C+c]!==p)continue;for(var d=0;d<4;d++){var n=1,rr=r,cc=c;while(n<k){rr+=D[d][1];cc+=D[d][0];if(rr<0||cc<0||rr>=R||cc>=C||b[rr*C+cc]!==p)break;n++}if(n>=k)return true}}return false}
return{id:'c4',name:'Four Drop',emoji:'🔴',tag:'Drop discs, stack up, and connect your line before your rival does.',sides:['Red','Yellow'],W:W,H:H,
how:'<p>Tap a column to drop a disc. First to line up the required number of discs — across, down or diagonally — wins.</p><p><b>Board</b> changes size and the line length. <b>Pop-out</b> lets you remove one of your own bottom discs instead of dropping.</p>',
opts:[{k:'size',l:'Board',h:'Columns × rows · discs to connect',v:[['7x6x4','7×6 · 4'],['6x5x4','6×5 · 4'],['9x7x5','9×7 · 5'],['5x4x3','5×4 · 3']],def:'7x6x4'},{k:'pop',l:'Pop-out',h:'Remove your own bottom disc',v:[['n','Off'],['y','On']],def:'n'}],
init:function(o){var a=String(o.size||'7x6x4').split('x').map(Number);return{C:a[0],R:a[1],k:a[2],b:new Array(a[0]*a[1]).fill(-1),turn:0,pop:o.pop==='y',cnt:0,seen:{}}},
moves:function(s){var r=[];for(var c=0;c<s.C;c++){if(s.b[c]<0)r.push(c);if(s.pop&&s.b[(s.R-1)*s.C+c]===s.turn)r.push(100+c)}return r},
play:function(s,m){var b=s.b.slice(),C=s.C,R=s.R;if(m>=100){var c=m-100;for(var r=R-1;r>0;r--)b[r*C+c]=b[(r-1)*C+c];b[c]=-1}else{for(var r2=R-1;r2>=0;r2--)if(b[r2*C+m]<0){b[r2*C+m]=s.turn;break}}return Object.assign({},s,{b:b,turn:1-s.turn,cnt:s.cnt+1,last:m})},
over:function(s){var a=chk(s,s.b,0,s.k),b=chk(s,s.b,1,s.k);if(a&&b)return{w:1-s.turn===0?0:1,msg:'Both made a line!'};if(a)return{w:0,msg:'Line of '+s.k};if(b)return{w:1,msg:'Line of '+s.k};if(s.cnt>(s.pop?s.R*s.C*3:s.R*s.C-1)||(!s.pop&&s.b.every(function(v){return v>=0})))return{w:-1,msg:'No moves left'};return null},
legal:function(s){var g=geo(s);return this.moves(s).filter(function(m){return m<100}).map(function(c){for(var r=s.R-1;r>=0;r--)if(s.b[r*s.C+c]<0)return [g.x0+(c+.5)*g.cs,g.y0+(r+.5)*g.cs,5];return [0,0,0]})},
cells:function(s,m){var g=geo(s),c=m>=100?m-100:m;for(var r=0;r<s.R;r++){if(m>=100)return [[g.x0+(c+.5)*g.cs,g.y0+(s.R-.5)*g.cs,g.cs*.4]];if(s.b[r*s.C+c]>=0)return [[g.x0+(c+.5)*g.cs,g.y0+(r+.5)*g.cs,g.cs*.4]]}return [[g.x0+(c+.5)*g.cs,g.y0+(s.R-.5)*g.cs,g.cs*.4]]},
click:function(s,x,y){var g=geo(s),c=Math.floor((x-g.x0)/g.cs);if(c<0||c>=s.C)return null;if(s.pop&&y>g.y0+s.R*g.cs&&s.b[(s.R-1)*s.C+c]===s.turn)return 100+c;return s.b[c]<0?c:null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#1a2b52','#0a1226');var g=geo(s),cs=g.cs;U.rr(c,g.x0-6,g.y0-6,cs*s.C+12,cs*s.R+12,14);c.fillStyle='#1f58d6';c.fill();c.strokeStyle='#143a8c';c.lineWidth=3;c.stroke();
 for(var r=0;r<s.R;r++)for(var k=0;k<s.C;k++){var x=g.x0+(k+.5)*cs,y=g.y0+(r+.5)*cs,v=s.b[r*s.C+k];c.fillStyle='#0a1226';c.beginPath();c.arc(x,y,cs*.4,0,7);c.fill();if(v>=0)U.disc(c,x,y,cs*.37,v===0?'#ff4d5e':'#ffd23f',v===0?'#8a0f1c':'#9a7400')}
 if(s.pop)U.txt(c,'Pop-out: tap under your own bottom disc to remove it',W/2,H-12,11,'rgba(255,255,255,.7)');U.txt(c,'Connect '+s.k+' to win',W/2,38,15,'#fff')}}})();

B.init();
