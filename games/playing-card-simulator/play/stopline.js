var G={id:'stopline',name:'Stop the Line',emoji:'🎚️',tag:'Stop the sliding marker inside the golden zone. Closer to the middle scores more.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['fixed','Steady zone'],['shrink','Shrinking zone'],['speed','Speed-up'],['wobble','Drifting zone']],def:'fixed'},
 {g:'Variant',k:'rounds',l:'Rounds',v:[[5,'5'],[10,'10'],[15,'15']],def:10},
 {g:'Settings',k:'zone',l:'Zone size',v:[[.13,'Wide'],[.09,'Normal'],[.055,'Narrow']],def:.09},
 {g:'Settings',k:'speed',l:'Marker speed',v:[[.7,'Slow'],[1,'Normal'],[1.4,'Fast']],def:1}],
 key:function(s){return s.mode+' '+s.rounds+' z'+s.zone+' s'+s.speed},fmt:function(v){return v+' pts'},
 how:'<p>A marker slides along the bar. Tap to stop it. Land inside the golden zone to score up to 100 points: dead centre is worth the most, the edge the least. Miss the zone and you get nothing.</p><p><b>Shrinking zone</b> gets narrower every round, <b>Speed-up</b> makes the marker faster, and <b>Drifting zone</b> slides the zone about while you wait.</p>',start:start,act:function(){}};
function start(){P={r:0,pts:0,res:[],ph:'play',ph0:0,zc:.5,zh:ST.zone,sp:ST.speed,wt:0,hit:0};setZone();var tw=Math.min(340,$('table').clientWidth-24);P.tw=tw;
  var dots='';for(var i=0;i<ST.rounds;i++)dots+='<i id="rd'+i+'" style="display:inline-block;width:'+Math.max(14,Math.min(26,Math.floor((tw)/ST.rounds)-5))+'px;height:12px;border-radius:6px;background:#fff3;margin:0 2px"></i>';
  K_set('<div id="kmsg" style="min-height:26px;font-size:20px"></div><div style="margin:14px 0 20px;line-height:0">'+dots+'</div><div style="position:relative;width:'+tw+'px;height:70px;background:rgba(0,0,0,.4);border-radius:14px;overflow:hidden"><div id="zn" style="position:absolute;top:0;bottom:0;background:linear-gradient(90deg,rgba(255,215,94,.35),rgba(255,215,94,.8),rgba(255,215,94,.35));border-left:3px solid #ffd75e;border-right:3px solid #ffd75e"></div><div id="zc" style="position:absolute;top:0;bottom:0;width:2px;background:#fff9"></div><div id="mk" style="position:absolute;top:6px;bottom:6px;width:10px;margin-left:-5px;border-radius:5px;background:#fff;box-shadow:0 0 10px #fff"></div></div><div class="big" style="margin-top:26px;width:min(80%,260px);height:90px;font-size:28px;background:linear-gradient(#ffd75e,#e08a00);color:#3a2400;box-shadow:0 7px 0 #9a5a00">STOP</div>');
  K_ctl([]);pd(stop);paintZ();hud();loop(tick)}
function setZone(){P.zc=rf(.18,.82);if(ST.mode==='shrink')P.zh=Math.max(.025,ST.zone*Math.pow(.88,P.r));else P.zh=ST.zone;if(ST.mode==='speed')P.sp=ST.speed*Math.pow(1.1,P.r);P.zc=Math.max(P.zh+.02,Math.min(1-P.zh-.02,P.zc));P.phase=Math.random()*2}
function paintZ(){var z=$('zn'),w=P.tw;if(!z)return;z.style.left=((P.zc-P.zh)*w)+'px';z.style.width=(P.zh*2*w)+'px';$('zc').style.left=(P.zc*w)+'px'}
function hud(){K_hud([['Round',Math.min(P.r+1,ST.rounds)+'/'+ST.rounds],['Points',P.pts],['Zone',Math.round(P.zh*200)+'%']])}
function tick(dt){if(P.ph==='play'){P.phase+=P.sp*dt/1000*1.15;P.wt+=dt}else if(P.ph==='res'){P.ph0-=dt;if(P.ph0<=0){P.ph='play';setZone();paintZ();var m0=$('kmsg');if(m0)m0.textContent=''}}
  if(ST.mode==='wobble'&&P.ph==='play'){P.zc+=Math.sin(P.wt/700)*.0016;P.zc=Math.max(P.zh+.01,Math.min(1-P.zh-.01,P.zc));paintZ()}
  var ph=P.phase%2,pos=ph<1?ph:2-ph;P.pos=pos;var m=$('mk');if(m)m.style.left=(pos*P.tw)+'px'}
function stop(){if(P.ph!=='play')return;var d=Math.abs(P.pos-P.zc),m=$('kmsg'),pts=0,tx='Miss!';
  if(d<=P.zh){pts=d<=P.zh*.12?100:Math.round(100-70*d/P.zh);tx=pts>=100?'PERFECT! +100':'+'+pts}
  P.pts+=pts;P.res.push(pts);var dot=$('rd'+P.r);if(dot)dot.style.background=pts>=100?'#ffd75e':pts>0?'#4cd07a':'#ff5d6c';if(m)m.textContent=tx;P.r++;hud();
  if(P.r>=ST.rounds){P.ph='end';later(700,function(){P.over=1;var hits=P.res.filter(function(x){return x>0}).length;K_end('Finished!',P.pts+' points · '+hits+' of '+ST.rounds+' in the zone',true,P.pts,100,true)});return}
  P.ph='res';P.ph0=700}
K_run(G);
