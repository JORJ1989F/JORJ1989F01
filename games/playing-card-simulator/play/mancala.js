GKEY='bg_mancala';
var GAME=(function(){var W=380,H=360;
function pit(s,p,i){var n=s.n,cw=300/n;return p===0?[40+(i+.5)*cw+0,250]:[40+(n-i-.5)*cw,110]}
function store(p){return p===0?[345,180]:[35,180]}
/* board: b[0..n-1]=player0 pits left→right, b[n]=store0, b[n+1..2n]=player1 pits, b[2n+1]=store1. p1 sows leftward visually */
return{id:'mancala',name:'Mancala',emoji:'🫘',tag:'Sow seeds round the board, steal your rival\'s stones and fill your store.',sides:['South','North'],W:W,H:H,
how:'<p>Tap one of your pits to scoop its seeds and sow them one-by-one counter-clockwise, including into your own store. Last seed in your store = extra turn. Last seed in an empty pit on your side captures the seeds opposite.</p><p>When one side is empty, the other side\'s seeds go to their owner — most seeds wins.</p><p><b>Avalanche</b> mode: landing in an occupied pit scoops and keeps sowing!</p>',
opts:[{k:'pits',l:'Pits per side',h:'',v:[['4','4'],['5','5'],['6','6']],def:'6'},{k:'seeds',l:'Seeds per pit',h:'',v:[['3','3'],['4','4'],['5','5']],def:'4'},{k:'mode',l:'Mode',h:'Avalanche keeps sowing',v:[['k','Kalah'],['a','Avalanche']],def:'k'}],
init:function(o){var n=+o.pits||6,k=+o.seeds||4,b=[];for(var i=0;i<2*n+2;i++)b.push(i===n||i===2*n+1?0:k);return{n:n,b:b,turn:0,av:o.mode==='a',cnt:0}},
moves:function(s){var r=[],n=s.n,o=s.turn*(n+1);for(var i=0;i<n;i++)if(s.b[o+i]>0)r.push(i);return r},
play:function(s,m){var n=s.n,b=s.b.slice(),p=s.turn,o=p*(n+1),pos=o+m,seeds=b[pos],total=2*n+2,skip=p===0?2*n+1:n,sm=p===0?n:2*n+1;b[pos]=0;var extra=false,cap=0;
 var guard=0;while(seeds>0&&guard<500){guard++;pos=(pos+1)%total;if(pos===skip)continue;b[pos]++;seeds--;if(seeds===0){if(pos===sm){extra=true;break}
   if(s.av&&b[pos]>1&&pos!==sm&&pos!==skip){seeds=b[pos];b[pos]=0;continue}
   if(b[pos]===1&&pos>=o&&pos<o+n){var opp=2*n-pos;if(b[opp]>0){b[sm]+=b[opp]+1;b[opp]=0;b[pos]=0}}}}
 var e0=0,e1=0;for(var i=0;i<n;i++){e0+=b[i];e1+=b[n+1+i]}if(e0===0||e1===0){for(var j=0;j<n;j++){b[n]+=b[j];b[j]=0;b[2*n+1]+=b[n+1+j];b[n+1+j]=0}}
 return{n:n,b:b,turn:extra?p:1-p,av:s.av,cnt:s.cnt+1,lp:p}},
over:function(s){var n=s.n,e=true;for(var i=0;i<n;i++)if(s.b[i]||s.b[n+1+i])e=false;if(!e)return null;var a=s.b[n],c=s.b[2*n+1];return a===c?{w:-1,msg:a+' – '+c}:{w:a>c?0:1,msg:a+' – '+c}},
score:function(s){return[s.b[s.n],s.b[2*s.n+1]]},capture:function(a,b){return Math.abs(b.b[b.n]-a.b[a.n])+Math.abs(b.b[2*b.n+1]-a.b[a.n*2+1])>1},
cells:function(s,m,h){var pp=h?s.turn:s.lp;var q=pit(s,pp,m);return[[q[0],q[1],22]]},
legal:function(s){return this.moves(s).map(function(i){var q=pit(s,s.turn,i);return[q[0],q[1]+26,4]})},
click:function(s,x,y){var n=s.n,cw=300/n;var row=y>180?0:1;if(row!==s.turn)return null;var i=row===0?Math.floor((x-40)/cw):n-1-Math.floor((x-40)/cw);if(i<0||i>=n)return null;return s.b[s.turn*(n+1)+i]>0?i:null},
draw:function(c,s,ui,B){U.wood(c,W,H,'#b5733a','#6e3f18');var n=s.n;c.fillStyle='rgba(0,0,0,.18)';U.rr(c,12,60,W-24,240,60);c.fill();
 [0,1].forEach(function(p){var st=store(p);U.rr(c,st[0]-22,st[1]-70,44,140,22);c.fillStyle='rgba(0,0,0,.4)';c.fill();U.txt(c,String(s.b[p===0?n:2*n+1]),st[0],st[1]+8,22,'#ffe9a8');for(var k=0;k<Math.min(s.b[p===0?n:2*n+1],24);k++){var a=k*2.4;U.disc(c,st[0]+Math.cos(a)*9*(k%2?1:-1)*0.8,st[1]-52+((k*5)%100),4.5,['#ff7eb6','#6cf0c2','#ffd166','#8ab4ff'][k%4])}});
 for(var p=0;p<2;p++)for(var i=0;i<n;i++){var q=pit(s,p,i),cnt=s.b[p*(n+1)+i],r=Math.min(28,150/n);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(q[0],q[1],r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;c.stroke();
  for(var k=0;k<Math.min(cnt,16);k++){var a2=k*2.399,rr=Math.sqrt((k+.5)/Math.min(cnt,16))*(r-8);U.disc(c,q[0]+Math.cos(a2)*rr,q[1]+Math.sin(a2)*rr,5,['#ff7eb6','#6cf0c2','#ffd166','#8ab4ff','#c792ea'][k%5])}
  if(cnt)U.txt(c,String(cnt),q[0],q[1]+(p===0?r+16:-r-6),13,'#fff')}
 U.txt(c,'North',W/2,40,13,'rgba(255,255,255,.7)');U.txt(c,'South',W/2,H-18,13,'rgba(255,255,255,.7)')}}})();

B.init();
