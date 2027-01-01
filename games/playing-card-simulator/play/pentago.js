GKEY='bg_pentago';
var GAME=(function(){var W=360,H=470,CS=48,X0=(360-6*48)/2,Y0=70;
function pos(i){return[X0+(i%6+.5)*CS,Y0+(Math.floor(i/6)+.5)*CS]}
function rot(b,q,d){var o=b.slice(),qr=Math.floor(q/2)*3,qc=(q%2)*3;for(var r=0;r<3;r++)for(var c=0;c<3;c++){var nr,nc;if(d===1){nr=c;nc=2-r}else{nr=2-c;nc=r}o[(qr+nr)*6+qc+nc]=b[(qr+r)*6+qc+c]}return o}
function line(b,p,k){var D=[[1,0],[0,1],[1,1],[1,-1]];for(var r=0;r<6;r++)for(var c=0;c<6;c++)if(b[r*6+c]===p)for(var d=0;d<4;d++){var n=1,rr=r,cc=c;while(n<k){rr+=D[d][1];cc+=D[d][0];if(rr<0||cc<0||rr>5||cc>5||b[rr*6+cc]!==p)break;n++}if(n>=k)return true}return false}
return{id:'pentago',name:'Pentago',emoji:'🌀',tag:'Place a marble, then twist a quadrant. Five in a row wins!',sides:['Ruby','Sapphire'],W:W,H:H,maxPly:36,
how:'<p>On your turn: <b>1)</b> place a marble in any empty hole, then <b>2)</b> rotate any one of the four 3×3 quadrants a quarter-turn. First to line up five marbles (any direction) wins.</p><p>Tap a hole, then tap a rotation arrow around the board. <b>Short</b> mode needs only four in a row!</p>',
opts:[{k:'len',l:'Line to win',h:'',v:[['5','5 in a row'],['4','4 in a row']],def:'5'}],
init:function(o){return{b:new Array(36).fill(-1),turn:0,k:+o.len||5,cnt:0,placed:-1}},
moves:function(s){var R=[];for(var i=0;i<36;i++)if(s.b[i]<0)for(var q=0;q<4;q++)for(var d=-1;d<=1;d+=2)R.push({p:i,q:q,d:d});return R},
play:function(s,m){var b=s.b.slice();b[m.p]=s.turn;b=rot(b,m.q,m.d);return{b:b,turn:1-s.turn,k:s.k,cnt:s.cnt+1,placed:-1}},
over:function(s){var a=line(s.b,0,s.k),b=line(s.b,1,s.k);if(a&&b)return{w:-1,msg:'Both lined up!'};if(a)return{w:0,msg:'Line made'};if(b)return{w:1,msg:'Line made'};if(s.b.every(function(v){return v>=0}))return{w:-1,msg:'Board full'};return null},
cells:function(s,m){var p=pos(m.p),qc=[X0+((m.q%2)*3+1.5)*CS,Y0+(Math.floor(m.q/2)*3+1.5)*CS];return[[p[0],p[1],18],[qc[0],qc[1],60]]},
legal:function(s,ui){if(ui.p>=0)return[];var r=[];for(var i=0;i<36;i++)if(s.b[i]<0){var p=pos(i);r.push([p[0],p[1],4])}return r},
click:function(s,x,y,ui){if(ui.p>=0){for(var q=0;q<4;q++){var cx=X0+((q%2)*3+1.5)*CS,cy=Y0+(Math.floor(q/2)*3+1.5)*CS;/* arrow buttons at quadrant outer corners */var ox=(q%2?1:-1)*CS*1.75,oy=(Math.floor(q/2)?1:-1)*CS*1.75;var ay=cy+oy,axL=cx+ox-(q%2?-1:1)*0,bx=cx+ox;
   /* two buttons per quadrant: ccw on the horizontal outer side, cw on vertical */ 
   var b1=[cx+(q%2?1:-1)*(CS*1.9),cy+(Math.floor(q/2)?-1:1)*(CS*.9)];var b2=[cx+(q%2?-1:1)*(CS*.9),cy+(Math.floor(q/2)?1:-1)*(CS*1.9)];
   if(Math.hypot(x-b1[0],y-b1[1])<20)return{p:ui.p,q:q,d:q===0||q===3?-1:1};if(Math.hypot(x-b2[0],y-b2[1])<20)return{p:ui.p,q:q,d:q===0||q===3?1:-1}}
  var c=Math.floor((x-X0)/CS),r=Math.floor((y-Y0)/CS);if(c>=0&&r>=0&&c<6&&r<6&&s.b[r*6+c]<0){ui.p=r*6+c;return null}ui.p=-1;return null}
 var c2=Math.floor((x-X0)/CS),r2=Math.floor((y-Y0)/CS);if(c2<0||r2<0||c2>5||r2>5)return null;var i=r2*6+c2;if(s.b[i]<0)ui.p=i;return null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#6a2a4a','#2a0f1e');if(ui.p===undefined)ui.p=-1;var b=s.b;
 for(var q=0;q<4;q++){var cx=X0+((q%2)*3+1.5)*CS,cy=Y0+(Math.floor(q/2)*3+1.5)*CS;U.rr(c,cx-CS*1.5+2,cy-CS*1.5+2,CS*3-4,CS*3-4,16);c.fillStyle='#b9772f';c.fill();c.strokeStyle='#5a3410';c.lineWidth=3;c.stroke()}
 for(var i=0;i<36;i++){var p=pos(i);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(p[0],p[1],15,0,7);c.fill();if(b[i]>=0)U.disc(c,p[0],p[1],14,b[i]===0?'#ff4d6a':'#4da3ff',b[i]===0?'#7a0a22':'#0b3a80');if(ui.p===i){U.disc(c,p[0],p[1],14,B.s.turn===0?'#ff4d6a':'#4da3ff');U.ring(c,p[0],p[1],17,'#fff',3)}}
 if(ui.p>=0&&!B.over){for(var q2=0;q2<4;q2++){var cx2=X0+((q2%2)*3+1.5)*CS,cy2=Y0+(Math.floor(q2/2)*3+1.5)*CS;var b1=[cx2+(q2%2?1:-1)*(CS*1.9),cy2+(Math.floor(q2/2)?-1:1)*(CS*.9)];var b2=[cx2+(q2%2?-1:1)*(CS*.9),cy2+(Math.floor(q2/2)?1:-1)*(CS*1.9)];
   [[b1,q2===0||q2===3?'↺':'↻'],[b2,q2===0||q2===3?'↻':'↺']].forEach(function(a){c.fillStyle='#ffd166';c.beginPath();c.arc(a[0][0],a[0][1],17,0,7);c.fill();U.txt(c,a[1],a[0][0],a[0][1]+7,22,'#2a1700')})}}
 U.txt(c,ui.p>=0?'Now rotate a quadrant with an arrow':'Tap a hole to place your marble',W/2,34,14,'#fff');U.txt(c,s.k+' in a row wins',W/2,H-14,12,'rgba(255,255,255,.7)')}}})();

B.init();
