GKEY='bg_konane';
var GAME=(function(){var W=360,H=420,D=[[1,0],[-1,0],[0,1],[0,-1]];
function geo(n){var cs=Math.min(330/n,56);return{cs:cs,x0:(W-cs*n)/2,y0:50}}
function ctr(g,i,n){return[g.x0+(i%n+.5)*g.cs,g.y0+(Math.floor(i/n)+.5)*g.cs]}
function mv(s,p){var n=s.n,R=[];for(var i=0;i<n*n;i++){if(s.b[i]!==p)continue;var r=Math.floor(i/n),c=i%n;D.forEach(function(d){var k=1;while(true){var r1=r+d[1]*(2*k-1),c1=c+d[0]*(2*k-1),r2=r+d[1]*2*k,c2=c+d[0]*2*k;if(r2<0||c2<0||r2>=n||c2>=n)break;if(s.b[r1*n+c1]!==1-p||s.b[r2*n+c2]>=0)break;R.push({f:i,to:r2*n+c2,k:k});if(!s.multi)break;k++}})}return R}
return{id:'konane',name:'Konane',emoji:'🌺',tag:'Hawaiian checkers: jump to capture, and the last player able to move wins.',sides:['Black','White'],W:W,H:H,maxPly:100,capture:function(){return true},
how:'<p>The board starts full with alternating colours (two centre stones are removed). On your turn jump one of your stones orthogonally over an adjacent enemy stone into an empty space, capturing it.</p><p>With <b>multi-jumps</b> you may keep going in the same direction. If you have no jump, you lose!</p>',
opts:[{k:'size',l:'Board',h:'',v:[['6','6×6'],['8','8×8'],['10','10×10']],def:'8'},{k:'multi',l:'Jumps',h:'',v:[['y','Multi-jump'],['n','Single jump']],def:'y'}],
init:function(o){var n=+o.size||8,b=new Array(n*n),h=n/2;for(var i=0;i<n*n;i++)b[i]=((Math.floor(i/n)+i%n)%2);b[(h-1)*n+h-1]=-1;b[(h-1)*n+h]=-1;return{n:n,b:b,turn:0,multi:o.multi!=='n',cnt:0}},
moves:function(s){return mv(s,s.turn)},
play:function(s,m){var n=s.n,b=s.b.slice(),f=m.f,to=m.to,rf=Math.floor(f/n),cf=f%n,rt=Math.floor(to/n),ct=to%n,dr=Math.sign(rt-rf),dc=Math.sign(ct-cf);b[f]=-1;var r=rf,c=cf;while(r!==rt||c!==ct){r+=dr;c+=dc;b[r*n+c]=-1}b[to]=s.turn;return{n:n,b:b,turn:1-s.turn,multi:s.multi,cnt:s.cnt+1}},
over:function(s){if(!this.moves(s).length)return{w:1-s.turn,msg:'No jumps left'};return null},
score:function(s){var a=0,b=0;s.b.forEach(function(v){if(v===0)a++;else if(v===1)b++});return[a,b]},
cells:function(s,m){var g=geo(s.n),a=ctr(g,m.to,s.n),b=ctr(g,m.f,s.n);return[[a[0],a[1],g.cs*.42],[b[0],b[1],g.cs*.22]]},
legal:function(s,ui){var g=geo(s.n),ms=this.moves(s),r=[];if(ui.sel>=0)ms.filter(function(m){return m.f===ui.sel}).forEach(function(m){var p=ctr(g,m.to,s.n);r.push([p[0],p[1],6])});else{var seen={};ms.forEach(function(m){if(!seen[m.f]){seen[m.f]=1;var p=ctr(g,m.f,s.n);r.push([p[0],p[1]+g.cs*.38,3])}})}return r},
click:function(s,x,y,ui){var g=geo(s.n),c=Math.floor((x-g.x0)/g.cs),r=Math.floor((y-g.y0)/g.cs);if(c<0||r<0||c>=s.n||r>=s.n)return null;var i=r*s.n+c,ms=this.moves(s);if(ui.sel>=0){var m=ms.filter(function(q){return q.f===ui.sel&&q.to===i})[0];if(m)return m}if(s.b[i]===s.turn&&ms.some(function(q){return q.f===i}))ui.sel=i;else ui.sel=-1;return null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#0f6f7d','#063540');var g=geo(s.n),n=s.n,cs=g.cs;for(var r=0;r<n;r++)for(var k=0;k<n;k++){c.fillStyle=(r+k)%2?'#c79a5b':'#e7c88f';c.fillRect(g.x0+k*cs,g.y0+r*cs,cs,cs)}
 s.b.forEach(function(v,i){if(v<0)return;var p=ctr(g,i,n);U.disc(c,p[0],p[1],cs*.38,v===0?'#222':'#f4f4f4',v===0?'#000':'#999');if(ui.sel===i)U.ring(c,p[0],p[1],cs*.44,'#ffd166',3)});
 U.txt(c,'Jump over an enemy into an empty square',W/2,32,13,'#fff')}}})();

B.init();
