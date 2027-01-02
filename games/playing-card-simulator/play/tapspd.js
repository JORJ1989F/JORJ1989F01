var G={id:'tapspd',name:'Tap Storm',emoji:'👆',tag:'How many taps can you land before the clock runs out?',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['sprint','Single button'],['alt','Alternate hands'],['target','Lit pads']],def:'sprint'},
 {g:'Variant',k:'time',l:'Time',v:[[5,'5 s'],[10,'10 s'],[20,'20 s'],[30,'30 s']],def:10},
 {g:'Settings',k:'pads',l:'Pads',h:'Lit pads mode',v:[[4,'4'],[6,'6'],[9,'9']],def:4},
 {g:'Settings',k:'miss',l:'Wrong taps',h:'Alternate and Lit pads modes',v:[['ignore','Ignored'],['lose','Lose a tap']],def:'ignore'}],
 key:function(s){return s.mode+' '+s.time+(s.mode==='target'?' p'+s.pads:'')+' '+s.miss},fmt:function(v){return v+' taps'},
 how:'<p>The clock starts on your first tap. Tap as many times as you can.</p><p><b>Alternate hands</b> has two buttons: only taps that switch sides count. <b>Lit pads</b> lights one pad at a time: tap the glowing one. Wrong taps are either ignored or take a tap away, depending on your setting.</p>',start:start,act:function(){}};
function start(){P={n:0,el:0,run:false,last:-1,lit:0,wrong:0};var h='<div id="kmsg">Tap to start — the clock begins on your first tap</div>';
  if(ST.mode==='sprint')h+='<div class="big" id="tb" data-s="0" style="width:min(86%,300px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd75e,#e08a00);font-size:64px;box-shadow:0 8px 0 #9a5a00,0 14px 24px #0008;color:#3a2400">TAP</div>';
  else if(ST.mode==='alt')h+='<div style="display:flex;gap:12px;width:92%;height:70%">'+[0,1].map(function(s){return '<div class="big" id="tb'+s+'" data-s="'+s+'" style="flex:1;font-size:44px;background:'+(s?'#2f7fd1':'#d1452f')+';box-shadow:0 7px 0 #0006">'+(s?'RIGHT':'LEFT')+'</div>'}).join('')+'</div>';
  else{var n=ST.pads,c=n===4?2:3,s=Math.min(96,K_fit(c,20,60));h+='<div class="tg" style="grid-template-columns:repeat('+c+','+s+'px);gap:10px">';for(var i=0;i<n;i++)h+='<div class="big" data-s="'+i+'" style="width:'+s+'px;height:'+s+'px;background:#2b3a55;box-shadow:inset 0 -5px 0 #0005"></div>';h+='</div>';P.lit=R(n)}
  K_set(h);K_ctl([]);pd(tap);paintT();hud();loop(function(dt){if(P.run){P.el+=dt;if(P.el>=ST.time*1000){P.el=ST.time*1000;hud();fin();return}hud()}})}
function hud(){K_hud([['Time',Math.max(0,(ST.time-P.el/1000)).toFixed(1)+'s'],['Taps',P.n],['Per sec',P.el>300?(P.n/(P.el/1000)).toFixed(1):'—']])}
function paintT(){if(ST.mode!=='target')return;document.querySelectorAll('[data-s]').forEach(function(e){var l=+e.dataset.s===P.lit;e.style.background=l?'linear-gradient(#7dffb0,#1fbf5c)':'#2b3a55';e.style.transform=l?'scale(1.05)':''})}
function tap(e){var t=e.target.closest('[data-s]');if(!t)return;var s=+t.dataset.s;if(!P.run)P.run=true;
  if(ST.mode==='sprint'){P.n++;t.style.transform='scale(.94)';setTimeout(function(){t.style.transform=''},60)}
  else if(ST.mode==='alt'){if(s!==P.last){P.n++;P.last=s}else{if(ST.miss==='lose')P.n=Math.max(0,P.n-1);t.classList.remove('shk');void t.offsetWidth;t.classList.add('shk')}}
  else{if(s===P.lit){P.n++;var o=P.lit;while(P.lit===o)P.lit=R(ST.pads);paintT()}else if(ST.miss==='lose'){P.n=Math.max(0,P.n-1);t.classList.remove('shk');void t.offsetWidth;t.classList.add('shk')}}
  hud()}
function fin(){P.over=1;var cps=(P.n/ST.time).toFixed(1);K_end('Time!',P.n+' taps · '+cps+' per second',true,P.n,200,true)}
K_run(G);
