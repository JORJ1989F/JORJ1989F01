GKEY='blocks';
/* Block Drop: falling-block puzzle */
var W0=300,H0=420,CS=20,BX=10,BY=10,COLS=10,ROWS=20;
var SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
var COL={I:'#4cc9f0',O:'#ffd166',T:'#b388eb',S:'#06d6a0',Z:'#ef476f',J:'#4895ef',L:'#ff9f1c',G:'#6b7280'};
var KEYS=Object.keys(SH);
var TS={grid:[],cur:null,next:[],hold:null,held:false,t:0,lock:0,lines:0,goal:10,das:0,dasD:0,clearing:0,rows:[],bag:[],soft:0,flash:0};
function lvp(n){return {g:Math.max(.045,.85*Math.pow(.925,n-1)),goal:8+Math.floor(n/4),gar:n>=10?Math.min(9,Math.floor((n-4)/5)):0}}
function bagNext(){if(!TS.bag.length){TS.bag=KEYS.slice();for(var i=6;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=TS.bag[i];TS.bag[i]=TS.bag[j];TS.bag[j]=t}}return TS.bag.pop()}
function rotCells(cells,r,k){var o=cells.map(function(p){return [p[0],p[1]]});var n=k==='I'?4:k==='O'?2:3;
  for(var i=0;i<r;i++)o=o.map(function(p){return k==='O'?p:[n-1-p[1],p[0]]});return o}
function cellsOf(p){var base=SH[p.k];if(p.k==='O')return base.map(function(c){return [c[0]+p.x,c[1]+p.y]});return rotCells(base,p.r,p.k).map(function(c){return [c[0]+p.x,c[1]+p.y]})}
function fits(p){return cellsOf(p).every(function(c){return c[0]>=0&&c[0]<COLS&&c[1]<ROWS&&(c[1]<0||!TS.grid[c[1]][c[0]])})}
function spawn(k){while(TS.next.length<4)TS.next.push(bagNext());var p={k:k||TS.next.shift(),x:3,y:0,r:0};while(TS.next.length<3)TS.next.push(bagNext());TS.cur=p;TS.held=false;TS.lock=0;if(!fits(p)){p.y=-1;if(!fits(p))A.lose()}}
function move(dx){var p=TS.cur;if(!p)return false;p.x+=dx;if(!fits(p)){p.x-=dx;return false}A.sfx('blip');TS.lock=0;return true}
function rot(){var p=TS.cur;if(!p||p.k==='O')return;A.sfx('rot');var o=p.r;p.r=(p.r+1)%4;var ks=[0,-1,1,-2,2];for(var i=0;i<ks.length;i++){p.x+=ks[i];if(fits(p)){TS.lock=0;return}p.x-=ks[i];p.y-=1;if(i<2&&fits(p)){TS.lock=0;return}p.y+=1}p.r=o}
function drop1(){var p=TS.cur;p.y++;if(!fits(p)){p.y--;return false}return true}
function hard(){var p=TS.cur;if(!p||TS.clearing)return;A.sfx('drop');var n=0;while(drop1())n++;A.score+=n*2;lockP()}
function lockP(){var p=TS.cur;cellsOf(p).forEach(function(c){if(c[1]>=0)TS.grid[c[1]][c[0]]=p.k});TS.cur=null;
  var full=[];for(var r=0;r<ROWS;r++)if(TS.grid[r].every(function(x){return x}))full.push(r);
  if(full.length){TS.rows=full;TS.clearing=.28}else after(0)}
function after(n){if(n){A.sfx(n>=4?'power':'clear');if(n>=4)A.banner('TETRIS!',1);A.shake(n>=4?7:3);var pts=[0,100,300,500,800][n]*Math.max(1,Math.ceil(A.level/3));A.score+=pts;TS.lines+=n;if(TS.lines>=TS.goal){A.score+=200;A.win();return}}spawn()}
function hold(){if(TS.held||!TS.cur||TS.clearing)return;var k=TS.cur.k;if(TS.hold){var h=TS.hold;TS.hold=k;spawn(h)}else{TS.hold=k;spawn()}TS.held=true}
var SONG_T={tempo:140,wave:'square',lead:[76,0,71,72,74,0,72,71,69,0,69,72,76,0,74,72,71,0,0,72,74,0,76,0,72,0,69,0,69,0,0,0],bass:[45,0,52,0,45,0,52,0,44,0,52,0,44,0,52,0,45,0,52,0,45,0,52,0,44,0,52,0,45,0,0,0],drum:[2,0,1,0]};
var GAME={song:SONG_T,name:'Block Drop',emoji:'🧱',tag:'Stack falling blocks into solid lines. 50 levels that get faster.',W:W0,H:H0,swipeMin:20,swipeRepeat:true,noHud:false,
 ctl:[['l','','◀'],['r','','▶'],['a','Turn','⟳'],['d','Soft','▼'],['b','Drop','⏬','big']],
 how:'<p><b>Goal:</b> clear the number of lines shown to finish each level.</p><p><b>Controls:</b> buttons, or on the board: swipe sideways to move, swipe down to soft-drop, swipe up to hard-drop, tap to rotate. Tap the HOLD box to stash a piece. From level 10 the board starts with junk rows.</p>',
 lvInfo:function(n){var p=lvp(n);return 'clear '+p.goal+' lines, drop every '+p.g.toFixed(2)+'s'+(p.gar?', '+p.gar+' junk rows':'')},
 start:function(n){var p=lvp(n);TS.p=p;TS.grid=[];for(var r=0;r<ROWS;r++)TS.grid.push(new Array(COLS).fill(0));
  for(var g=0;g<p.gar;g++){var hole=Math.floor(Math.random()*COLS),row=TS.grid[ROWS-1-g];for(var c=0;c<COLS;c++)if(c!==hole&&Math.random()<.85)row[c]='G'}
  TS.next=[];TS.bag=[];TS.hold=null;TS.lines=0;TS.goal=p.goal;TS.clearing=0;TS.t=0;spawn()},
 press:function(k){if(!TS.cur)return;if(k==='l'){move(-1);TS.das=.17}if(k==='r'){move(1);TS.das=.17}if(k==='a')rot();if(k==='b')hard()},
 swipe:function(d){if(!TS.cur)return;if(d==='l')move(-1);else if(d==='r')move(1);else if(d==='d'){if(drop1())A.score+=1}else if(d==='u')hard()},
 tap:function(x,y){if(x>BX+COLS*CS){hold();return}rot()},
 hud:function(){return [['Lines',TS.lines+'/'+TS.goal]]},
 update:function(dt){
  if(TS.clearing>0){TS.clearing-=dt;if(TS.clearing<=0){var n=TS.rows.length;TS.rows.slice().sort(function(a,b){return a-b}).forEach(function(r){TS.grid.splice(r,1);TS.grid.unshift(new Array(COLS).fill(0))});TS.rows=[];after(n)}return}
  var p=TS.cur;if(!p)return;
  if(A.inp.l||A.inp.r){TS.das-=dt;if(TS.das<=0){move(A.inp.l?-1:1);TS.das=.055}}
  var g=A.inp.d?Math.min(.04,TS.p.g/8):TS.p.g;TS.t+=dt;
  while(TS.t>=g){TS.t-=g;if(!drop1()){TS.lock+=g;break}else if(A.inp.d)A.score+=1}
  p.y++;var can=fits(p);p.y--;if(!can){TS.lock+=dt;if(TS.lock>=.5)lockP()}else TS.lock=0},
 draw:function(c){c.fillStyle='#0a0f22';c.fillRect(0,0,W0,H0);c.fillStyle='#121a3a';c.fillRect(BX,BY,COLS*CS,ROWS*CS);
  c.strokeStyle='rgba(255,255,255,.06)';for(var i=1;i<COLS;i++){c.beginPath();c.moveTo(BX+i*CS,BY);c.lineTo(BX+i*CS,BY+ROWS*CS);c.stroke()}for(var j=1;j<ROWS;j++){c.beginPath();c.moveTo(BX,BY+j*CS);c.lineTo(BX+COLS*CS,BY+j*CS);c.stroke()}
  for(var r=0;r<ROWS;r++)for(var k=0;k<COLS;k++){var v=TS.grid[r]&&TS.grid[r][k];if(v)blk(c,BX+k*CS,BY+r*CS,COL[v],TS.rows.indexOf(r)>=0&&Math.floor(A.t*20)%2)}
  var p=TS.cur;if(p){var gp={k:p.k,x:p.x,y:p.y,r:p.r};while(true){gp.y++;if(!fits(gp)){gp.y--;break}}
    cellsOf(gp).forEach(function(q){c.strokeStyle=COL[p.k];c.globalAlpha=.45;c.strokeRect(BX+q[0]*CS+1.5,BY+q[1]*CS+1.5,CS-3,CS-3);c.globalAlpha=1});
    cellsOf(p).forEach(function(q){if(q[1]>=0)blk(c,BX+q[0]*CS,BY+q[1]*CS,COL[p.k])})}
  var px=BX+COLS*CS+14;c.fillStyle='#fff';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='left';c.fillText('NEXT',px,22);
  TS.next.slice(0,3).forEach(function(k,i){mini(c,k,px,30+i*44)});
  c.fillStyle='#fff';c.fillText('HOLD',px,176);c.strokeStyle='rgba(255,255,255,.3)';c.strokeRect(px-4,182,70,50);if(TS.hold)mini(c,TS.hold,px,190,TS.held);
  c.fillStyle='#ffd98a';c.fillText('LINES',px,262);c.font='bold 22px Rokkitt,Georgia,serif';c.fillStyle='#fff';c.fillText(TS.lines+'/'+TS.goal,px,288)}};
function blk(c,x,y,col,fl){c.fillStyle=fl?'#fff':col;c.fillRect(x+1,y+1,CS-2,CS-2);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x+1,y+1,CS-2,4);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+1,y+CS-5,CS-2,4)}
function mini(c,k,x,y,dim){c.globalAlpha=dim?.4:1;SH[k].forEach(function(q){var s=12;c.fillStyle=COL[k];c.fillRect(x+q[0]*s+(k==='I'?0:6),y+q[1]*s,s-1,s-1)});c.globalAlpha=1}

/* Block Drop extras: ghost piece, combo counter, perfect clear, danger warning */
(function(){var U=GAME.update,D=GAME.draw,S=GAME.start;var X=window.__X={combo:0,last:null,la:0,clr:0,dg:0};
GAME.start=function(n){S(n);X=window.__X={combo:0,last:null,la:0,clr:0,dg:0}};
GAME.update=function(dt){var wasClr=TS.clearing;U(dt);
  if(TS.cur&&TS.cur!==X.last){if(X.last){if(TS.lines===X.la)X.combo=0;else{X.combo++;if(X.combo>=2){A.score+=50*X.combo;A.banner('COMBO x'+X.combo,1)}}}X.last=TS.cur;X.la=TS.lines}
  if(wasClr&&!TS.clearing){var empty=TS.grid.every(function(r){return r.every(function(v){return !v})});if(empty){A.score+=1000;A.banner('PERFECT CLEAR! +1000',1.6);A.sfx('win')}}
  var top=ROWS;for(var y=0;y<ROWS;y++){if(TS.grid[y]&&TS.grid[y].some(function(v){return v})){top=y;break}}X.top=top;
  if(top<=4&&A.state==='play'){X.dg+=dt;if(X.dg>1.4){X.dg=0;A.sfx('hit')}}else X.dg=0};
GAME.draw=function(c){D(c);var p=TS.cur;
  if(p){var g={k:p.k,x:p.x,y:p.y,r:p.r};var n=0;while(n++<ROWS){g.y++;if(!fits(g)){g.y--;break}}if(g.y>p.y){c.globalAlpha=.45;c.strokeStyle=COL[p.k];c.lineWidth=2;cellsOf(g).forEach(function(cc){if(cc[1]>=0)c.strokeRect(BX+cc[0]*CS+2,BY+cc[1]*CS+2,CS-4,CS-4)});c.globalAlpha=1;c.lineWidth=1}}
  if(X.top<=4&&A.state==='play'){c.strokeStyle='rgba(255,60,60,'+(.35+.35*Math.sin(A.t*10))+')';c.lineWidth=3;c.strokeRect(BX-1,BY-1,COLS*CS+2,ROWS*CS+2);c.lineWidth=1}
  if(X.combo>=2){c.fillStyle='#ffd166';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='left';c.fillText('Combo x'+X.combo,BX+COLS*CS+6,H0-10)}};
})();

A.init(GAME);
