var G={id:'whack',name:'Whack-a-Mole',emoji:'🔨',tag:'Moles pop up fast. Tap them before they duck away.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed'],['survival','Survival (3 lives)'],['frenzy','Frenzy']],def:'timed'},
 {g:'Variant',k:'grid',l:'Board',h:'Holes on the field',v:[['3x3','3×3'],['4x3','4×3'],['4x4','4×4'],['5x5','5×5']],def:'3x3'},
 {g:'Settings',k:'speed',l:'Speed',v:[[1,'Relaxed'],[2,'Normal'],[3,'Fast']],def:2},
 {g:'Settings',k:'bombs',l:'Bombs',h:'Tapping a bomb costs 3 points',v:[[false,'Off'],[true,'On']],def:false},
 {g:'Settings',k:'time',l:'Time',h:'For Timed and Frenzy',v:[[30,'30 s'],[45,'45 s'],[60,'60 s']],def:45}],
 key:function(s){return s.mode+' '+s.grid+' s'+s.speed+(s.bombs?' b':'')+(s.mode==='survival'?'':' '+s.time)},fmt:function(v){return v+' pts'},
 how:'<p>Tap each mole as it pops up. A fast chain of hits builds a <b>combo</b>: every 5 in a row adds a bonus point.</p><p><b>Timed</b> runs the clock. <b>Survival</b> gives 3 lives: a mole that gets away costs one, and moles speed up. <b>Frenzy</b> sends several moles at once. With bombs on, tapping a 💣 costs 3 points and breaks your combo.</p>',start:start,act:function(){}};
function start(){var g=ST.grid.split('x'),w=+g[0],h=+g[1],n=w*h;P={w:w,h:h,c:[],score:0,combo:0,best:0,lives:3,left:ST.time*1000,sp:400,t:0};for(var i=0;i<n;i++)P.c.push({k:0,t:0,m:0});
  var s=Math.min(84,K_fit(Math.max(w,h),20,60)),hh='<div id="kmsg"></div><div class="tg" style="grid-template-columns:repeat('+w+',var(--s));--s:'+s+'px;gap:8px">';
  for(var i2=0;i2<n;i2++)hh+='<div class="big" data-i="'+i2+'" style="width:'+s+'px;height:'+s+'px;border-radius:50%;background:radial-gradient(#3b2a1a,#1b120a);box-shadow:inset 0 5px 8px #000a;font-size:'+Math.round(s*.6)+'px"></div>';
  K_set(hh+'</div>');K_ctl([]);pd(hit);hud();loop(tick)}
function hud(){K_hud([['Score',P.score],ST.mode==='survival'?['Lives','❤'.repeat(Math.max(0,P.lives))||'—']:['Time',Math.ceil(P.left/1000)+'s'],['Combo',P.combo]])}
function paintC(i){var e=document.querySelector('[data-i="'+i+'"]'),c=P.c[i];if(!e)return;e.textContent=c.k===1?'🐹':c.k===2?'💣':c.k===3?'💥':'';e.style.transform=c.k?'scale(1.06)':'';e.style.background=c.k===1?'radial-gradient(#8a5a2a,#3b2a1a)':c.k===2?'radial-gradient(#555,#111)':'radial-gradient(#3b2a1a,#1b120a)'}
var SPN=[[1000,720,520],[1000,720,520]];
function tick(dt){
  P.t+=dt;if(ST.mode!=='survival'){P.left-=dt;if(P.left<=0){P.left=0;hud();fin();return}}
  var base=[950,680,470][ST.speed-1],up=[1400,1000,720][ST.speed-1],mx=ST.mode==='frenzy'?4:2;if(ST.mode==='frenzy')base*=.55;
  if(ST.mode==='survival'){var f=Math.max(.45,1-P.score*.012);base*=f;up*=Math.max(.55,f+.1)}
  P.sp-=dt;var act=P.c.filter(function(c){return c.k===1||c.k===2}).length;
  if(P.sp<=0&&act<Math.min(mx,P.c.length)){var fr=[];P.c.forEach(function(c,i){if(!c.k)fr.push(i)});if(fr.length){var i=pick(fr),c=P.c[i];c.k=(ST.bombs&&Math.random()<.2)?2:1;c.t=up*rf(.85,1.15);paintC(i)}P.sp=base*rf(.7,1.2)}
  P.c.forEach(function(c,i){if(c.k===3){c.t-=dt;if(c.t<=0){c.k=0;paintC(i)}return}if(c.k===1||c.k===2){c.t-=dt;if(c.t<=0){if(c.k===1){P.combo=0;if(ST.mode==='survival'){P.lives--;if(P.lives<=0){c.k=0;paintC(i);hud();fin();return}}}c.k=0;paintC(i)}}});
  hud()}
function hit(e){var t=e.target.closest('[data-i]');if(!t||P.over)return;var i=+t.dataset.i,c=P.c[i];
  if(c.k===1){P.combo++;if(P.combo>P.best)P.best=P.combo;P.score+=1+Math.floor(P.combo/5);c.k=3;c.t=180;paintC(i);t.textContent='✨'}
  else if(c.k===2){P.score=Math.max(0,P.score-3);P.combo=0;c.k=3;c.t=220;paintC(i);t.classList.add('shk')}
  hud()}
function fin(){P.over=1;K_end(ST.mode==='survival'?'Out of lives':'Time!','Score '+P.score+' · best combo '+P.best,true,P.score,300,true)}
K_run(G);
