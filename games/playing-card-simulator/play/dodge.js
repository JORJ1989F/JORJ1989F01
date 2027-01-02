var G={id:'dodge',name:'Lane Dodge',emoji:'🏎️',tag:'Tap left or right to switch lanes and weave through the traffic.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic run'],['coins','Coin rush'],['night','Night drive']],def:'classic'},
 {g:'Variant',k:'lanes',l:'Lanes',v:[[3,'3'],[4,'4'],[5,'5']],def:3},
 {g:'Settings',k:'speed',l:'Speed',v:[[1,'Cruise'],[2,'Fast'],[3,'Insane']],def:2},
 {g:'Settings',k:'lives',l:'Crashes allowed',v:[[1,'None'],[3,'2']],def:1},
 {g:'Settings',k:'ramp',l:'Speeds up',v:[[true,'Yes'],[false,'No']],def:true}],
 key:function(s){return s.mode+' '+s.lanes+'l s'+s.speed+' x'+s.lives+(s.ramp?'':' flat')},fmt:function(v){return v+' pts'},
 how:'<p>Tap the <b>left</b> or <b>right</b> half of the screen to move one lane. Dodge the barriers: every row leaves at least one lane open.</p><p><b>Coin rush</b> adds coins worth 5 points each. <b>Night drive</b> hides everything outside your headlights. You earn points for distance. With crashes allowed you survive that many hits, with a short grace period after each.</p>',start:start,act:function(){}};
function start(){var T=$('table'),W=T.clientWidth,H=T.clientHeight;T.innerHTML='<canvas id="cv" width="'+W+'" height="'+H+'" style="display:block"></canvas>';var L=ST.lanes,lw=Math.min(96,W/L);
  P={W:W,H:H,L:L,lw:lw,x0:(W-L*lw)/2,pl:Math.floor(L/2),px:0,rows:[],nr:200,dist:0,coins:0,lives:ST.lives,inv:0,po:Math.floor(L/2),t:0,over:0};P.px=P.x0+(P.pl+.5)*lw;K_ctl([]);pd(function(e){var p=px(e);P.pl=Math.max(0,Math.min(L-1,P.pl+(p.x<W/2?-1:1)))});loop(tick)}
function hud(){K_hud([['Score',score()],['Coins',P.coins],['Lives',ST.lives>1?'❤'.repeat(Math.max(0,P.lives)):'—']])}
function score(){return Math.floor(P.dist/30)+P.coins*5}
function mkrow(){var L=P.L,o=Math.max(0,Math.min(L-1,P.po+ri(-1,1)));P.po=o;var bl=[];for(var i=0;i<L;i++)bl.push(i!==o&&Math.random()<.7);if(L>=4&&bl.filter(function(b){return !b}).length<2){var j=(o+2)%L;bl[j]=false}
  var op=[];bl.forEach(function(b,i){if(!b)op.push(i)});P.rows.push({y:-50,b:bl,c:(ST.mode==='coins'&&Math.random()<.7)?pick(op):-1,hit:false})}
function tick(dt){var s=dt/1000;P.t+=s;var v=[260,360,480][ST.speed-1]*(ST.ramp?1+Math.min(1.1,P.t/70):1);P.dist+=v*s;P.nr-=v*s;if(P.nr<=0){mkrow();P.nr=Math.max(130,230-ST.speed*10)}
  P.rows.forEach(function(r){r.y+=v*s});P.rows=P.rows.filter(function(r){return r.y<P.H+60});P.px+=(P.x0+(P.pl+.5)*P.lw-P.px)*Math.min(1,s*16);if(P.inv>0)P.inv-=s;
  var py=P.H-90,sz=P.lw*.6;
  for(var i=0;i<P.rows.length;i++){var r=P.rows[i];if(r.y+30>py-sz/2&&r.y<py+sz/2){if(r.b[P.pl]&&!r.hit&&P.inv<=0){r.hit=true;P.lives--;P.inv=1.2;if(P.lives<=0){P.over=1;draw();hud();var sc=score();K_end('Crashed! 💥','Score '+sc+' · '+Math.floor(P.dist/30)+' m · '+P.coins+' coins',true,sc,500,true);return}}
    if(r.c===P.pl&&!r.got&&Math.abs(r.y+15-py)<40){r.got=true;P.coins++}}}
  draw();hud()}
function draw(){var cv=$('cv'),g=cv.getContext('2d'),W=P.W,H=P.H,L=P.L,lw=P.lw,x0=P.x0;g.clearRect(0,0,W,H);g.fillStyle='#202a3c';g.fillRect(x0,0,L*lw,H);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.setLineDash([22,18]);g.lineDashOffset=-P.dist%40;for(var i=1;i<L;i++){g.beginPath();g.moveTo(x0+i*lw,0);g.lineTo(x0+i*lw,H);g.stroke()}g.setLineDash([]);g.fillStyle='#ffd75e';g.fillRect(x0-4,0,4,H);g.fillRect(x0+L*lw,0,4,H);
  var py=H-90,sz=lw*.6;g.textAlign='center';g.textBaseline='middle';
  P.rows.forEach(function(r){for(var i=0;i<L;i++){var cx=x0+(i+.5)*lw;if(r.b[i]&&!r.hit){g.fillStyle='#d1452f';g.fillRect(cx-lw*.42,r.y,lw*.84,30);g.fillStyle='#ffd75e';g.fillRect(cx-lw*.42,r.y+10,lw*.84,8)}else if(r.c===i&&!r.got){g.fillStyle='#ffd75e';g.beginPath();g.arc(cx,r.y+15,11,0,6.3);g.fill();g.fillStyle='#b07a00';g.font='900 14px sans-serif';g.fillText('$',cx,r.y+16)}}});
  if(P.inv<=0||Math.floor(P.inv*10)%2===0){g.font=Math.round(sz*1.2)+'px sans-serif';g.fillText('🏎️',P.px,py)}
  if(ST.mode==='night'){g.save();g.fillStyle='rgba(2,6,14,.95)';g.beginPath();g.rect(0,0,W,H);g.arc(P.px,py-40,Math.max(110,lw*1.5),0,6.3,true);g.fill('evenodd');g.restore()}}
K_run(G);
