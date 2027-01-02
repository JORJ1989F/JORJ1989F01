var G={id:'aim',name:'Aim Trainer',emoji:'🎯',tag:'Hit every target as fast as you can. Misses cost half a second.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['static','Pop-up'],['moving','Moving'],['shrink','Shrinking']],def:'static'},
 {g:'Variant',k:'count',l:'Targets',v:[[20,'20'],[30,'30'],[50,'50']],def:20},
 {g:'Settings',k:'size',l:'Target size',v:[[1,'Large'],[2,'Medium'],[3,'Small']],def:2},
 {g:'Settings',k:'speed',l:'Speed',h:'Moving and shrinking targets',v:[[1,'Slow'],[2,'Normal'],[3,'Fast']],def:2}],
 key:function(s){return s.mode+' '+s.count+' z'+s.size+' s'+s.speed},low:true,fmt:tsec2,
 how:'<p>Tap each target the moment it appears. The clock starts with the first target and stops after the last. Every miss adds 0.5 seconds.</p><p><b>Moving</b> targets drift and bounce. <b>Shrinking</b> targets get smaller and vanish if you are too slow, which counts as a miss. Lowest time wins.</p>',start:start,act:function(){}};
function start(){var W=$('table').clientWidth,H=$('table').clientHeight;P={n:0,miss:0,el:0,W:W,H:H,tg:null};K_set('<div id="aimf" style="position:absolute;inset:0"></div>');K_ctl([]);pd(down);spawn();loop(tick);hud()}
function hud(){K_hud([['Hit',P.n+'/'+ST.count],['Time',tsec(P.el+P.miss*500)],['Misses',P.miss]])}
function spawn(){var R0=[38,28,19][ST.size-1],r=R0,sp=[60,110,180][ST.speed-1],a=rf(0,6.28);var x=rf(r+4,P.W-r-4),y=rf(r+4,P.H-r-4);
  P.tg={x:x,y:y,r:r,r0:R0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:[1800,1300,900][ST.speed-1],age:0};var f=$('aimf');f.innerHTML='<div id="at" style="position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0 18%,#ff4d5e 19% 45%,#fff 46% 62%,#ff4d5e 63%);box-shadow:0 0 12px #ff4d5e88"></div>';place()}
function place(){var t=P.tg,e=$('at');if(!e)return;e.style.width=e.style.height=(t.r*2)+'px';e.style.left=(t.x-t.r)+'px';e.style.top=(t.y-t.r)+'px'}
function tick(dt){P.el+=dt;var t=P.tg;if(t){if(ST.mode==='moving'){t.x+=t.vx*dt/1000;t.y+=t.vy*dt/1000;if(t.x<t.r||t.x>P.W-t.r){t.vx*=-1;t.x=Math.max(t.r,Math.min(P.W-t.r,t.x))}if(t.y<t.r||t.y>P.H-t.r){t.vy*=-1;t.y=Math.max(t.r,Math.min(P.H-t.r,t.y))}}
  if(ST.mode==='shrink'){t.age+=dt;t.r=Math.max(3,t.r0*(1-t.age/t.life));if(t.age>=t.life){P.miss++;spawn()}}place()}hud()}
function down(e){var p=px(e),t=P.tg;if(!t)return;var d=Math.hypot(p.x-t.x,p.y-t.y);
  if(d<=Math.max(t.r,12)){P.n++;if(P.n>=ST.count){P.tg=null;hud();var tot=Math.round(P.el+P.miss*500);K_end('Finished!','Time '+tsec2(tot)+' · '+P.miss+' miss'+(P.miss===1?'':'es')+' · '+Math.round(tot/ST.count)+' ms per target',true,tot,300,true);return}spawn()}
  else{P.miss++;var f=$('aimf');f.classList.remove('shk');void f.offsetWidth;f.classList.add('shk')}hud()}
K_run(G);
