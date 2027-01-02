var G={id:'stack',name:'Tower Stack',emoji:'🧱',tag:'Drop each sliding block on the tower. Overhang gets sliced off.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['grow','Perfect regrow'],['hard','Precision']],def:'classic'},
 {g:'Variant',k:'start',l:'Starting width',v:[[.6,'Wide'],[.42,'Normal'],[.28,'Narrow']],def:.42},
 {g:'Settings',k:'speed',l:'Speed',v:[[1,'Calm'],[2,'Normal'],[3,'Fast']],def:2},
 {g:'Settings',k:'ramp',l:'Gets faster',v:[[true,'Yes'],[false,'No']],def:true}],
 key:function(s){return s.mode+' w'+s.start+' s'+s.speed+(s.ramp?'':' flat')},fmt:function(v){return v+' floors'},
 how:'<p>A block slides back and forth. Tap to drop it. Whatever overhangs the block below is sliced off, so the tower narrows. Miss completely and it is over.</p><p>In <b>Perfect regrow</b>, a perfectly placed block grows a little wider. In <b>Precision</b>, a drop that is more than a fifth of the block width off ends the run. Your score is the number of floors.</p>',start:start,act:function(){}};
function start(){var T=$('table'),W=T.clientWidth,H=T.clientHeight;T.innerHTML='<canvas id="cv" width="'+W+'" height="'+H+'" style="display:block"></canvas>';
  var w0=Math.round(W*ST.start);P={W:W,H:H,bh:26,tw:[{x:(W-w0)/2,w:w0,h:200}],cur:null,deb:[],cam:0,perf:0,combo:0,max:w0,over:0};mk();K_ctl([]);pd(drop);loop(tick)}
function mk(){var tw=P.tw,top=tw[tw.length-1],v=[170,240,330][ST.speed-1]*(ST.ramp?Math.min(1.9,1+tw.length*.014):1);P.cur={x:Math.random()<.5?0:P.W-top.w,w:top.w,v:v,d:1,h:(tw.length*17+200)%360};if(P.cur.x>0)P.cur.d=-1}
function hud(){K_hud([['Floors',P.tw.length-1],['Perfects',P.combo?P.perf+' ('+P.combo+'x)':P.perf],['Width',Math.round(P.tw[P.tw.length-1].w)+'px']])}
function tick(dt){var c=P.cur,s=dt/1000;c.x+=c.d*c.v*s;if(c.x<0){c.x=0;c.d=1}if(c.x>P.W-c.w){c.x=P.W-c.w;c.d=-1}
  var want=Math.max(0,(P.tw.length-7)*P.bh);P.cam+=(want-P.cam)*Math.min(1,s*6);P.deb.forEach(function(d){d.vy+=900*s;d.y+=d.vy*s});P.deb=P.deb.filter(function(d){return d.y<P.H+200});draw();hud()}
function draw(){var cv=$('cv'),g=cv.getContext('2d'),W=P.W,H=P.H,bh=P.bh,base=H-34+P.cam;g.clearRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,H-34+P.cam,W,500);
  P.tw.forEach(function(b,i){var y=base-i*bh-bh;if(y>H||y<-bh)return;g.fillStyle='hsl('+((i*17+200)%360)+',65%,'+(55)+'%)';g.fillRect(b.x,y,b.w,bh-2);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(b.x,y,b.w,4)});
  P.deb.forEach(function(d){g.fillStyle='hsl('+d.h+',65%,50%)';g.fillRect(d.x,base-d.y0*bh-bh+d.y,d.w,bh-2)});
  var c=P.cur,y=base-P.tw.length*bh-bh;g.fillStyle='hsl('+c.h+',75%,62%)';g.fillRect(c.x,y,c.w,bh-2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(c.x,y,c.w,4)}
function drop(){if(P.over)return;var c=P.cur,top=P.tw[P.tw.length-1],dx=c.x-top.x,ad=Math.abs(dx),nw,nx;
  if(ad<=5){nw=c.w;nx=top.x;P.perf++;P.combo++;if(ST.mode==='grow'){nw=Math.min(P.max,nw+8);nx=Math.max(0,Math.min(P.W-nw,nx-4))}}
  else{P.combo=0;nw=c.w-ad;if(nw<=0||(ST.mode==='hard'&&ad>c.w*.2)){P.over=1;P.deb.push({x:c.x,w:c.w,y:0,vy:0,h:c.h,y0:P.tw.length});draw();K_end('Tower toppled','You built '+(P.tw.length-1)+' floor'+(P.tw.length===2?'':'s')+' · '+P.perf+' perfect',P.tw.length>1,P.tw.length-1,500,true);return}
    nx=dx>0?c.x:top.x;if(dx>0)P.deb.push({x:c.x+nw,w:ad,y:0,vy:0,h:c.h,y0:P.tw.length});else P.deb.push({x:c.x,w:ad,y:0,vy:0,h:c.h,y0:P.tw.length});if(dx>0)nx=c.x;else nx=top.x}
  P.tw.push({x:nx,w:nw});mk()}
K_run(G);
