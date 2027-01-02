GKEY='snake';
/* Snake Feast: 50 levels of growing, dodging and gobbling */
var CS=19,COLS=16,ROWS=22,W0=COLS*CS,H0=ROWS*CS;
var SK={body:[],dir:[1,0],q:[],walls:[],food:null,gold:null,pois:null,eaten:0,goal:10,t:0,step:.2,grow:0,p:null,mover:null,wrapE:true,idle:0};
var SONG_SK={tempo:138,wave:'triangle',lead:[67,0,71,0,74,0,71,0,69,0,72,0,76,0,72,0,67,0,71,0,74,79,0,74,72,0,69,0,67,0,0,0],bass:[43,0,50,0,43,0,50,0,45,0,52,0,45,0,52,0,43,0,50,0,43,0,50,0,40,0,47,0,43,0,0,0],drum:[2,0,1,0,2,0,1,0]};
function lvp(n){return {goal:Math.min(30,6+Math.floor(n*.5)),step:Math.max(.065,.2-n*.0028),walls:Math.min(34,Math.floor(n*.75)),wrap:n<12,pois:n>=10,gold:n>=3,mover:n>=30}}
function cellFree(x,y){if(x<0||y<0||x>=COLS||y>=ROWS)return false;for(var i=0;i<SK.walls.length;i++)if(SK.walls[i][0]===x&&SK.walls[i][1]===y)return false;for(var j=0;j<SK.body.length;j++)if(SK.body[j][0]===x&&SK.body[j][1]===y)return false;
  if(SK.food&&SK.food[0]===x&&SK.food[1]===y)return false;if(SK.gold&&SK.gold[0]===x&&SK.gold[1]===y)return false;if(SK.pois&&SK.pois[0]===x&&SK.pois[1]===y)return false;return true}
function randCell(){for(var t=0;t<300;t++){var x=Math.floor(Math.random()*COLS),y=Math.floor(Math.random()*ROWS);if(cellFree(x,y)&&Math.abs(x-SK.body[0][0])+Math.abs(y-SK.body[0][1])>3)return [x,y]}return null}
function genWalls(n){var r=A.rnd(n*313+5),w=[],cnt=lvp(n).walls,seed=0;
  while(w.length<cnt&&seed++<400){var x=2+Math.floor(r()*(COLS-4)),y=3+Math.floor(r()*(ROWS-8)),len=2+Math.floor(r()*4),h=r()<.5;for(var i=0;i<len&&w.length<cnt;i++){var cx=h?x+i:x,cy=h?y:y+i;if(cx<COLS-1&&cy<ROWS-3&&!(cy>=ROWS-6&&cx>=4&&cx<=8)&&!(cy===ROWS-4))w.push([cx,cy])}}return w}
function resetSnake(){SK.body=[[4,ROWS-4],[3,ROWS-4],[2,ROWS-4]];SK.dir=[1,0];SK.q=[];SK.grow=0;SK.t=0}
function turn(d){if(!d)return;var last=SK.q.length?SK.q[SK.q.length-1]:SK.dir;if(d[0]===-last[0]&&d[1]===-last[1])return;if(d[0]===last[0]&&d[1]===last[1])return;if(SK.q.length<2)SK.q.push(d)}
function die(){A.burst(SK.body[0][0]*CS+CS/2,SK.body[0][1]*CS+CS/2,'#7bd88f',18,110);if(A.hurt())return;resetSnake()}
function placeFood(){SK.food=randCell();if(SK.p.gold&&!SK.gold&&Math.random()<.22)SK.gold=Object.assign(randCell()||[0,0],{t:7});if(SK.p.pois&&!SK.pois&&Math.random()<.3)SK.pois=randCell()}
var GAME={name:'Snake Feast',emoji:'🐍',tag:'Gobble apples, dodge walls and your own tail across 50 mazes.',W:W0,H:H0,swipeMin:16,song:SONG_SK,
 ctl:[['l','','◀'],['u','','▲'],['d','','▼'],['r','','▶']],
 how:'<p><b>Goal:</b> eat the target number of apples without crashing.</p><p><b>Controls:</b> D-pad or swipe anywhere to turn. Levels 1-11 wrap around the edges; later levels have solid walls.</p><p><b>Food:</b> 🍎 grows you, ⭐ gold is worth extra and vanishes, ☠️ poison (level 10+) shrinks you and costs points. Level 30+ has a patrolling hunter.</p>',
 lvInfo:function(n){var p=lvp(n);return 'eat '+p.goal+', '+(p.wrap?'wrap-around':'solid edges')+', '+p.walls+' wall blocks'+(p.mover?', hunter':'')},
 start:function(n){var p=lvp(n);SK.p=p;SK.goal=p.goal;SK.step=p.step;SK.eaten=0;SK.wrapE=p.wrap;SK.gold=null;SK.pois=null;resetSnake();SK.walls=genWalls(n);SK.food=null;placeFood();SK.mover=p.mover?{x:2,y:3,dx:1,t:0}:null},
 hud:function(){return [['Eaten',SK.eaten+'/'+SK.goal]]},
 press:function(k){turn({l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[k])},release:function(){},
 swipe:function(d){turn({l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[d])},
 update:function(dt){var p=SK.p;SK.t+=dt;if(SK.gold){SK.gold.t-=dt;if(SK.gold.t<=0)SK.gold=null}
  if(SK.mover){var m=SK.mover;m.t+=dt;if(m.t>.28){m.t=0;m.x+=m.dx;if(m.x>=COLS-1||m.x<=0)m.dx*=-1;if(SK.body.some(function(b){return b[0]===m.x&&b[1]===m.y})){die();return}}}
  var st=SK.step*(A.inp.d||A.inp.u||A.inp.l||A.inp.r?1:1);if(SK.t<st)return;SK.t-=st;
  if(SK.q.length)SK.dir=SK.q.shift();var h=SK.body[0],nx=h[0]+SK.dir[0],ny=h[1]+SK.dir[1];
  if(SK.wrapE){nx=(nx+COLS)%COLS;ny=(ny+ROWS)%ROWS}else if(nx<0||ny<0||nx>=COLS||ny>=ROWS){A.sfx('hit');die();return}
  var tail=SK.body[SK.body.length-1],hitSelf=SK.body.some(function(b,i){return b[0]===nx&&b[1]===ny&&!(b===tail&&SK.grow===0)});
  if(hitSelf||SK.walls.some(function(w){return w[0]===nx&&w[1]===ny})||(SK.mover&&SK.mover.x===nx&&SK.mover.y===ny)){A.sfx('hit');die();return}
  SK.body.unshift([nx,ny]);if(SK.grow>0)SK.grow--;else SK.body.pop();
  if(SK.food&&nx===SK.food[0]&&ny===SK.food[1]){SK.eaten++;SK.grow+=1;A.score+=10+A.level;A.sfx('eat');A.float(nx*CS+9,ny*CS,'+'+(10+A.level),'#ff7b7b');SK.food=null;if(SK.eaten>=SK.goal){A.score+=100+SK.body.length*5;A.win();return}placeFood()}
  else if(SK.gold&&nx===SK.gold[0]&&ny===SK.gold[1]){SK.gold=null;SK.grow+=3;SK.eaten++;A.score+=50;A.sfx('coin');A.float(nx*CS+9,ny*CS,'+50 ⭐','#ffd166');if(SK.eaten>=SK.goal){A.score+=100+SK.body.length*5;A.win();return}}
  else if(SK.pois&&nx===SK.pois[0]&&ny===SK.pois[1]){SK.pois=null;A.score=Math.max(0,A.score-30);A.sfx('hit');A.float(nx*CS+9,ny*CS,'-30 ☠️','#c77dff');for(var i=0;i<2&&SK.body.length>3;i++)SK.body.pop()}},
 draw:function(c){c.fillStyle='#08140d';c.fillRect(0,0,W0,H0);for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){if((x+y)%2===0){c.fillStyle='rgba(255,255,255,.025)';c.fillRect(x*CS,y*CS,CS,CS)}}
  if(!SK.wrapE){c.strokeStyle='#e0b13a';c.lineWidth=2;c.strokeRect(1,1,W0-2,H0-2);c.lineWidth=1}
  c.fillStyle='#6b7280';SK.walls.forEach(function(w){c.fillRect(w[0]*CS+1,w[1]*CS+1,CS-2,CS-2);c.fillStyle='#8a93a5';c.fillRect(w[0]*CS+1,w[1]*CS+1,CS-2,3);c.fillStyle='#6b7280'});
  c.font='15px Rokkitt,Georgia,serif';c.textAlign='center';if(SK.food)c.fillText('🍎',SK.food[0]*CS+CS/2,SK.food[1]*CS+CS-4);if(SK.gold){c.globalAlpha=SK.gold.t<2?(Math.floor(A.t*8)%2?.4:1):1;c.fillText('⭐',SK.gold[0]*CS+CS/2,SK.gold[1]*CS+CS-4);c.globalAlpha=1}if(SK.pois)c.fillText('☠️',SK.pois[0]*CS+CS/2,SK.pois[1]*CS+CS-4);
  if(SK.mover)c.fillText('👹',SK.mover.x*CS+CS/2,SK.mover.y*CS+CS-4);
  SK.body.forEach(function(b,i){var t=1-i/Math.max(8,SK.body.length)*.5;c.fillStyle=i===0?'#b8f58a':'hsl(128,60%,'+(30+t*22)+'%)';var m=i===0?1:2;c.beginPath();c.roundRect?c.roundRect(b[0]*CS+m,b[1]*CS+m,CS-2*m,CS-2*m,5):c.rect(b[0]*CS+m,b[1]*CS+m,CS-2*m,CS-2*m);c.fill();
    if(i===0){c.fillStyle='#111';var ex=SK.dir[0]*3,ey=SK.dir[1]*3;c.fillRect(b[0]*CS+5+ex+(SK.dir[1]?0:0),b[1]*CS+5+ey,3,3);c.fillRect(b[0]*CS+11+ex,b[1]*CS+5+ey,3,3)}})}};

A.init(GAME);
