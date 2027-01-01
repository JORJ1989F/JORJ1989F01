GKEY='bg_ttt';
var GAME=(function(){var W=360,H=420,X0=20,Y0=50,S=320;
function cp(s,o){return Object.assign({},s,o)}
function lines(n,k){var L=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++)[[1,0],[0,1],[1,1],[1,-1]].forEach(function(d){var ok=true,l=[];for(var i=0;i<k;i++){var rr=r+d[1]*i,cc=c+d[0]*i;if(rr<0||cc<0||rr>=n||cc>=n){ok=false;break}l.push(rr*n+cc)}if(ok)L.push(l)});return L}
var LC={};function LL(n,k){var key=n+'_'+k;return LC[key]||(LC[key]=lines(n,k))}
function cell(s,i){var n=s.n,cs=S/n;return [X0+(i%n+.5)*cs,Y0+(Math.floor(i/n)+.5)*cs,cs*.42]}
return{id:'ttt',name:'Tic-Tac-Toe Plus',emoji:'❌',tag:'The classic, grown up: bigger boards, longer lines and a sneaky misère twist.',sides:['X','O'],W:W,H:H,
how:'<p>Take turns placing your mark. Make your line first to win.</p><p><b>Board</b> sets the grid and how many in a row you need. <b>Misère</b> flips the rule: making the line makes you LOSE.</p>',
opts:[{k:'size',l:'Board',h:'Grid size · in a row to win',v:[['3','3×3 · 3'],['4','4×4 · 4'],['5','5×5 · 4']],def:'3'},{k:'mis',l:'Rule',h:'Misère: completing a line loses',v:[['n','Normal'],['y','Misère']],def:'n'}],
init:function(o){var n=+o.size||3;return{n:n,k:n===3?3:4,b:new Array(n*n).fill(-1),turn:0,mis:o.mis==='y',cnt:0,win:null}},
moves:function(s){var r=[];for(var i=0;i<s.b.length;i++)if(s.b[i]<0)r.push(i);return r},
play:function(s,m){var b=s.b.slice();b[m]=s.turn;var L=LL(s.n,s.k),win=null;for(var i=0;i<L.length;i++){var l=L[i];if(b[l[0]]===s.turn){var ok=true;for(var j=1;j<l.length;j++)if(b[l[j]]!==s.turn){ok=false;break}if(ok){win=l;break}}}return cp(s,{b:b,turn:1-s.turn,cnt:s.cnt+1,win:win,by:win?s.turn:null})},
over:function(s){if(s.win)return{w:s.mis?1-s.by:s.by,msg:s.mis?'Line completed — misère!':'Line made!'};if(s.cnt>=s.b.length)return{w:-1,msg:'Board full'};return null},
legal:function(s){return this.moves(s).map(function(i){var c=cell(s,i);return [c[0],c[1],4]})},
cells:function(s,m){var c=cell(s,m);return [[c[0],c[1],c[2]+4]]},
click:function(s,x,y){var n=s.n,cs=S/n,c=Math.floor((x-X0)/cs),r=Math.floor((y-Y0)/cs);if(c<0||r<0||c>=n||r>=n)return null;var i=r*n+c;return s.b[i]<0?i:null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#2b3a67','#141b36');var n=s.n,cs=S/n;U.rr(c,X0-8,Y0-8,S+16,S+16,16);c.fillStyle='rgba(255,255,255,.07)';c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.lineCap='round';for(var i=1;i<n;i++){c.beginPath();c.moveTo(X0+i*cs,Y0+6);c.lineTo(X0+i*cs,Y0+S-6);c.moveTo(X0+6,Y0+i*cs);c.lineTo(X0+S-6,Y0+i*cs);c.stroke()}
 for(var j=0;j<s.b.length;j++){var v=s.b[j];if(v<0)continue;var p=cell(s,j),r=p[2]*.85;c.lineWidth=cs*.14;if(v===0){c.strokeStyle='#ff6b81';c.beginPath();c.moveTo(p[0]-r,p[1]-r);c.lineTo(p[0]+r,p[1]+r);c.moveTo(p[0]+r,p[1]-r);c.lineTo(p[0]-r,p[1]+r);c.stroke()}else{c.strokeStyle='#4dd2ff';c.beginPath();c.arc(p[0],p[1],r,0,7);c.stroke()}}
 if(s.win){c.strokeStyle='#ffd166';c.lineWidth=7;var a=cell(s,s.win[0]),b=cell(s,s.win[s.win.length-1]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
 U.txt(c,s.mis?'MISÈRE — avoid '+s.k+' in a row':s.k+' in a row wins',W/2,30,14,'#fff');U.txt(c,'Tap a square to play',W/2,H-14,12,'rgba(255,255,255,.6)')}}})();

B.init();
