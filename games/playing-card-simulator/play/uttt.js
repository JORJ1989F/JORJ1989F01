GKEY='bg_uttt';
var GAME=(function(){var W=360,H=420,X0=15,Y0=45,S=330,BS=S/3;
var L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function w3(b,p){for(var i=0;i<8;i++){var l=L3[i];if(b[l[0]]===p&&b[l[1]]===p&&b[l[2]]===p)return true}return false}
function full(b){for(var i=0;i<9;i++)if(b[i]<0)return false;return true}
function pos(B,i){return [X0+(B%3)*BS+((i%3)+.5)*BS/3,Y0+Math.floor(B/3)*BS+(Math.floor(i/3)+.5)*BS/3]}
return{id:'uttt',name:'Ultimate Tic-Tac-Toe',emoji:'🔳',tag:'Nine boards in one. Where you play sends your opponent to the matching board.',sides:['X','O'],W:W,H:H,
how:'<p>Win three small boards in a row to win the game. The square you play in decides which board your opponent must play next.</p><p><b>Free Play</b> lets you pick any open board each turn. <b>Sent to a won/full board</b> → opponent chooses any board.</p>',
opts:[{k:'rule',l:'Variant',h:'Forced boards or free play',v:[['f','Classic'],['x','Free play']],def:'f'}],
init:function(o){return{b:new Array(81).fill(-1),big:new Array(9).fill(-1),next:-1,turn:0,free:o.rule==='x',cnt:0}},
moves:function(s){var r=[];for(var B=0;B<9;B++){if(s.big[B]!==-1)continue;if(!s.free&&s.next>=0&&B!==s.next)continue;for(var i=0;i<9;i++)if(s.b[B*9+i]<0)r.push(B*9+i)}return r},
play:function(s,m){var b=s.b.slice(),big=s.big.slice(),B=Math.floor(m/9),i=m%9;b[m]=s.turn;var sb=b.slice(B*9,B*9+9);if(big[B]===-1){if(w3(sb,s.turn))big[B]=s.turn;else if(full(sb))big[B]=2}var nx=big[i]===-1?i:-1;return Object.assign({},s,{b:b,big:big,next:nx,turn:1-s.turn,cnt:s.cnt+1})},
over:function(s){for(var p=0;p<2;p++)if(w3(s.big.map(function(v){return v===p?p:-1}),p))return{w:p,msg:'Three boards in a row!'};if(s.big.every(function(v){return v!==-1})){var a=0,b=0;s.big.forEach(function(v){if(v===0)a++;if(v===1)b++});return a===b?{w:-1}:{w:a>b?0:1,msg:'Most boards: '+a+'–'+b}}if(!this.moves(s).length)return{w:-1};return null},
legal:function(s){return this.moves(s).map(function(m){var p=pos(Math.floor(m/9),m%9);return [p[0],p[1],4]})},
cells:function(s,m){var p=pos(Math.floor(m/9),m%9);return [[p[0],p[1],12]]},
click:function(s,x,y){var C=Math.floor((x-X0)/BS),R=Math.floor((y-Y0)/BS);if(C<0||R<0||C>2||R>2)return null;var B=R*3+C,lx=(x-X0-C*BS)/(BS/3),ly=(y-Y0-R*BS)/(BS/3),i=Math.floor(ly)*3+Math.floor(lx),m=B*9+i;return this.moves(s).indexOf(m)>=0?m:null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#3a2a5e','#150d2b');for(var b=0;b<9;b++){var bx=X0+(b%3)*BS,by=Y0+Math.floor(b/3)*BS,act=!B.over&&s.big[b]===-1&&(s.free||s.next<0||s.next===b);U.rr(c,bx+3,by+3,BS-6,BS-6,10);c.fillStyle=act?'rgba(255,215,94,.2)':'rgba(255,255,255,.06)';c.fill();if(act){c.strokeStyle='#ffd166';c.lineWidth=2;c.stroke()}
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;for(var k=1;k<3;k++){c.beginPath();c.moveTo(bx+k*BS/3,by+12);c.lineTo(bx+k*BS/3,by+BS-12);c.moveTo(bx+12,by+k*BS/3);c.lineTo(bx+BS-12,by+k*BS/3);c.stroke()}
  for(var i=0;i<9;i++){var v=s.b[b*9+i];if(v<0)continue;var p=pos(b,i),r=BS/3*.3;c.lineWidth=3;if(v===0){c.strokeStyle='#ff6b81';c.beginPath();c.moveTo(p[0]-r,p[1]-r);c.lineTo(p[0]+r,p[1]+r);c.moveTo(p[0]+r,p[1]-r);c.lineTo(p[0]-r,p[1]+r);c.stroke()}else{c.strokeStyle='#4dd2ff';c.beginPath();c.arc(p[0],p[1],r,0,7);c.stroke()}}
  if(s.big[b]>=0){c.fillStyle='rgba(10,10,30,.72)';U.rr(c,bx+3,by+3,BS-6,BS-6,10);c.fill();var cx=bx+BS/2,cy=by+BS/2;if(s.big[b]===2)U.txt(c,'=',cx,cy+22,70,'#aaa');else U.txt(c,s.big[b]===0?'✕':'◯',cx,cy+26,80,s.big[b]===0?'#ff6b81':'#4dd2ff')}}
 U.txt(c,s.free?'Free play — any open board':(s.next>=0?'Play in the highlighted board':'Play in any open board'),W/2,28,14,'#fff')}}})();

B.init();
