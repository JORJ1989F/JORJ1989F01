var G={id:'react',name:'Reaction Time',emoji:'⚡',tag:'Wait for green, then tap as fast as you can. Your average is your score.',
 opts:[{g:'Variant',k:'mode',l:'Mode',h:'How the go-signal works',v:[['classic','Classic'],['fake','Decoy colours'],['twin','Left or right']],def:'classic'},
 {g:'Variant',k:'tries',l:'Tries',v:[[3,'3'],[5,'5'],[10,'10']],def:5},
 {g:'Settings',k:'wait',l:'Wait time',h:'How long the screen stays red',v:[[1,'Short'],[2,'Normal'],[3,'Long']],def:2},
 {g:'Settings',k:'pen',l:'Tapping too soon',v:[['retry','Redo the try'],['ms','Add 300 ms']],def:'retry'}],
 key:function(s){return s.mode+' '+s.tries+' w'+s.wait},low:true,fmt:function(v){return v+' ms'},
 how:'<p>The screen starts red. When it turns <b>green</b>, tap as fast as you can. Tapping early costs you.</p><p><b>Decoy colours</b> flashes other colours while you wait: only green counts. <b>Left or right</b> lights one half green: tap that half, a wrong side adds 300 ms. Your score is the average of your tries, so lower is better.</p>',start:start,act:function(){}};
var RNG=[[1000,3000],[2000,5000],[3000,8000]],tms=[];
function clr(){tms.forEach(clearTimeout);tms=[]}
function tm(ms,fn){var e=K.ep,id=setTimeout(function(){if(e===K.ep&&!K.over)fn()},ms);tms.push(id)}
function start(){clr();P={i:0,t:[],ph:'idle',t0:0,side:0,last:null};pd(down);paint('idle','Ready?','Tap anywhere to begin try 1','#1e5aa8')}
function avg(){return P.t.length?Math.round(P.t.reduce(function(a,b){return a+b},0)/P.t.length):null}
function hud(){var a=avg();K_hud([['Try',Math.min(P.i+1,ST.tries)+'/'+ST.tries],['Last',P.last==null?'—':P.last+' ms'],['Average',a==null?'—':a+' ms']]);K_ctl([])}
function paint(ph,txt,sub,bg){
  var z='<div class="big" id="rz" style="width:100%;height:100%;flex-direction:column;background:'+(bg||'#1e5aa8')+';font-size:34px;transition:background .08s">';
  if(ph==='go'&&ST.mode==='twin'){z='<div id="rz" style="width:100%;height:100%;display:flex;gap:8px">'+[0,1].map(function(s){return '<div class="big" data-s="'+s+'" style="flex:1;background:'+(s===P.side?'#1fbf5c':'#c0392b')+';font-size:30px">'+(s===P.side?'TAP!':'')+'</div>'}).join('')+'</div>'}
  else if(ph==='wait'&&ST.mode==='twin'){z='<div id="rz" style="width:100%;height:100%;display:flex;gap:8px">'+[0,1].map(function(s){return '<div class="big" data-s="'+s+'" style="flex:1;background:#c0392b;font-size:22px">'+(s===0?'Wait…':'')+'</div>'}).join('')+'</div>'}
  else z+=(txt||'')+(sub?'<small style="font-size:15px;font-weight:700;opacity:.85;margin-top:8px;padding:0 14px">'+sub+'</small>':'')+'</div>';
  K_set('<div id="kmsg"></div><div style="flex:1;width:100%;min-height:0;display:flex">'+z+'</div>');hud()}
function zone(bg,txt,sub){var z=$('rz');if(!z||ST.mode==='twin'){return}z.style.background=bg;z.innerHTML=(txt||'')+(sub?'<small style="font-size:15px;font-weight:700;opacity:.85;margin-top:8px;padding:0 14px">'+sub+'</small>':'')}
function begin(){P.ph='wait';paint('wait','Wait for green…','Don’t tap yet','#c0392b');var r=RNG[ST.wait-1],d=rf(r[0],r[1]);
  if(ST.mode==='fake'){var cols=['#e08a1e','#3a7bd5','#8e44ad','#16a085'],tt=0;(function cyc(){var w=rf(350,800);if(tt+w>=d)return;tt+=w;tm(w,function(){zone(pick(cols),'Not yet…','Only green counts');cyc()})})()}
  tm(d,go)}
function go(){if(menuOpen||modalOpen){tm(400,go);return}P.ph='go';P.side=R(2);P.t0=performance.now();paint('go','TAP!','','#1fbf5c')}
function down(e){
  if(P.ph==='idle'||P.ph==='result'){begin();return}
  if(P.ph==='wait'){clr();if(ST.pen==='ms'){record(300,'Too soon! +300 ms')}else{P.ph='idle';paint('idle','Too soon!','Tap to try again','#8a2a2a')}return}
  if(P.ph==='go'){var ms=Math.round(performance.now()-P.t0);
    if(ST.mode==='twin'){var s=e.target.closest('[data-s]');if(!s||+s.dataset.s!==P.side){record(ms+300,'Wrong side! +300 ms');return}}
    record(ms,ms+' ms')}}
function record(ms,txt){P.t.push(ms);P.last=ms;P.i++;P.ph='result';
  if(P.i>=ST.tries){var a=avg(),b=Math.min.apply(null,P.t);hud();K_end(a<220?'Lightning! ⚡':a<300?'Quick!':'Done','Average '+a+' ms · best '+b+' ms',true,a,300,true);paint('idle',a+' ms','average','#1e5aa8');return}
  paint('result',txt,'Tap for the next try','#1e5aa8')}

K_run(G);
