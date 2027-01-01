GKEY='bg_gomoku';
var GAME=(function(){var W=360,H=420,D=[[1,0],[0,1],[1,1],[1,-1]],D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
function geo(n){var cs=320/(n-1);return{cs:cs,x0:20,y0:50}}
function run(s,r,c,p,d){var n=s.n,k=1,rr=r+d[1],cc=c+d[0];while(rr>=0&&cc>=0&&rr<n&&cc<n&&s.b[rr*n+cc]===p){k++;rr+=d[1];cc+=d[0]}rr=r-d[1];cc=c-d[0];while(rr>=0&&cc>=0&&rr<n&&cc<n&&s.b[rr*n+cc]===p){k++;rr-=d[1];cc-=d[0]}return k}
return{id:'gomoku',name:'Five in a Row',emoji:'⚪',tag:'Gomoku and Pente: build five in a row — or capture your way to victory.',sides:['Black','White'],W:W,H:H,maxPly:120,
how:'<p>Place stones on the intersections. First to make exactly five or more in a row wins.</p><p><b>Free</b>: 5+ wins. <b>Exact</b>: only exactly five counts. <b>Pente</b>: sandwich exactly two enemy stones to capture them — capture 5 pairs to win, too.</p>',
opts:[{k:'size',l:'Board',h:'Smaller boards are faster',v:[['9','9×9'],['13','13×13'],['15','15×15']],def:'13'},{k:'rule',l:'Rules',h:'Free · Exact five · Pente captures',v:[['free','Free'],['exact','Exact 5'],['pente','Pente']],def:'free'}],
init:function(o){var n=+o.size||13;return{n:n,b:new Array(n*n).fill(-1),turn:0,rule:o.rule||'free',cap:[0,0],cnt:0,win:-1,mx:[n,n,-1,-1]}},
moves:function(s){var n=s.n,r=[];if(!s.cnt){var m=Math.floor(n/2)*n+Math.floor(n/2);return [m]}var mx=s.mx,r0=Math.max(0,mx[0]-2),r1=Math.min(n-1,mx[2]+2),c0=Math.max(0,mx[1]-2),c1=Math.min(n-1,mx[3]+2);for(var i=r0;i<=r1;i++)for(var j=c0;j<=c1;j++){var q=i*n+j;if(s.b[q]<0){var near=false;for(var a=-1;a<=1&&!near;a++)for(var b=-1;b<=1;b++){var rr=i+a,cc=j+b;if(rr>=0&&cc>=0&&rr<n&&cc<n&&s.b[rr*n+cc]>=0){near=true;break}}if(near||s.cnt<2)r.push(q)}}return r},
play:function(s,m){var n=s.n,b=s.b.slice(),p=s.turn,r=Math.floor(m/n),c=m%n,cap=s.cap.slice(),t={n:n,b:b,turn:1-p,rule:s.rule,cap:cap,cnt:s.cnt+1,win:-1,mx:[Math.min(s.mx[0],r),Math.min(s.mx[1],c),Math.max(s.mx[2],r),Math.max(s.mx[3],c)]};b[m]=p;
 if(s.rule==='pente')for(var d=0;d<8;d++){var r1=r+D8[d][1],c1=c+D8[d][0],r2=r+2*D8[d][1],c2=c+2*D8[d][0],r3=r+3*D8[d][1],c3=c+3*D8[d][0];if(r3<0||c3<0||r3>=n||c3>=n||r3<0)continue;if(b[r1*n+c1]===1-p&&b[r2*n+c2]===1-p&&b[r3*n+c3]===p){b[r1*n+c1]=-1;b[r2*n+c2]=-1;cap[p]++}}
 for(var k=0;k<4;k++){var L=run(t,r,c,p,D[k]);if(s.rule==='exact'?L===5:L>=5){t.win=p;break}}if(cap[p]>=5)t.win=p;return t},
over:function(s){if(s.win>=0)return{w:s.win,msg:s.cap[s.win]>=5&&s.rule==='pente'?'5 captures!':'Five in a row!'};if(s.cnt>=s.n*s.n)return{w:-1};return null},
score:function(s){return s.rule==='pente'?['✂'+s.cap[0],'✂'+s.cap[1]]:['','']},capture:function(a,b){return b.cap[0]+b.cap[1]>a.cap[0]+a.cap[1]},
legal:function(s){var g=geo(s.n);return []},
cells:function(s,m){var g=geo(s.n);return [[g.x0+(m%s.n)*g.cs,g.y0+Math.floor(m/s.n)*g.cs,g.cs*.45]]},
click:function(s,x,y){var g=geo(s.n),c=Math.round((x-g.x0)/g.cs),r=Math.round((y-g.y0)/g.cs);if(c<0||r<0||c>=s.n||r>=s.n)return null;var i=r*s.n+c;return s.b[i]<0?i:null},
draw:function(c,s,ui,B){U.wood(c,W,H,'#d9a35c','#a8742f');var g=geo(s.n),cs=g.cs,n=s.n;c.strokeStyle='rgba(60,30,0,.7)';c.lineWidth=1.2;for(var i=0;i<n;i++){c.beginPath();c.moveTo(g.x0,g.y0+i*cs);c.lineTo(g.x0+(n-1)*cs,g.y0+i*cs);c.moveTo(g.x0+i*cs,g.y0);c.lineTo(g.x0+i*cs,g.y0+(n-1)*cs);c.stroke()}
 c.fillStyle='rgba(60,30,0,.8)';[[3,3],[3,n-4],[n-4,3],[n-4,n-4],[(n-1)/2,(n-1)/2]].forEach(function(p){if(n>8){c.beginPath();c.arc(g.x0+p[1]*cs,g.y0+p[0]*cs,3,0,7);c.fill()}});
 s.b.forEach(function(v,i){if(v<0)return;var x=g.x0+(i%n)*cs,y=g.y0+Math.floor(i/n)*cs;U.disc(c,x,y,cs*.46,v===0?'#222':'#f5f5f5',v===0?'#000':'#999')});
 U.txt(c,s.rule==='pente'?'Pente · 5 in a row or 5 captures':s.rule==='exact'?'Exactly five wins':'Five or more wins',W/2,30,14,'#fff');U.txt(c,'Tap an intersection',W/2,H-12,11,'rgba(255,255,255,.7)')}}})();

B.init();
