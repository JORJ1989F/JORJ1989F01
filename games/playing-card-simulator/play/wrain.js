var P=null;
var G={id:'wrain',name:'Word Rain',emoji:'🌧️',tag:'Type the falling words before they hit the ground.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['life','Survival (3 lives)'],['timed','Timed 90 s'],['letters','Single letters']],def:'life'},
 {g:'Settings',k:'speed',l:'Speed',v:[['s','Gentle'],['m','Normal'],['f','Fast']],def:'m'},
 {g:'Settings',k:'len',l:'Word length',v:[['s','Short (3-5)'],['m','Mixed'],['l','Long (6-9)']],def:'m'},
 {g:'Settings',k:'strict',l:'Wrong key',v:[[false,'Ignored'],[true,'Resets word']],def:false}],
 key:function(s){return s.mode+' '+s.speed+' '+s.len+(s.strict?' s':'')},fmt:function(v){return v+' pts'},
 how:'<p>Words drift down the screen. Type the letters (on the on-screen keyboard or a real keyboard) to destroy a word. Start typing any word — it locks on until you finish it. Letters that miss reset a locked word in <b>Resets word</b> mode.</p><p><b>Survival</b>: a word reaching the ground costs a life. <b>Timed</b>: 90 seconds, misses just cost points. <b>Single letters</b> is a gentle warm-up.</p>',start:start,act:act};
function start(){var T=$('table');P={ws:[],s:0,lives:3,hit:0,cmb:0,lock:null,over:0,sp:0,t:0,nx:600,t0:Date.now(),fw:0,fh:0,done:0};physKey(function(k){if(k.length===1)act({a:'k',v:k})});
 K_set('<div style="display:flex;flex-direction:column;height:100%"><div id="fld" style="flex:1;position:relative;overflow:hidden;border-bottom:3px solid #c0392b;min-height:0"></div>'+kbd({},{noEnter:1,noBack:1})+'</div>');
 var f=$('fld');P.fw=f.clientWidth;P.fh=f.clientHeight;hudu();K_ctl([]);
 loop(function(dt){if(P.over)return;P.t+=dt;P.nx-=dt;var base=ST.speed==='s'?30:ST.speed==='f'?62:44,v=base*(1+Math.min(1.2,P.t/90000))*(ST.mode==='letters'?.8:1)/1000,gap=(ST.speed==='s'?2300:ST.speed==='f'?1400:1800)/(1+Math.min(1,P.t/120000));
  if(P.nx<=0){spawn();P.nx=gap*(.7+Math.random()*.6)}
  for(var i=P.ws.length-1;i>=0;i--){var w=P.ws[i];w.y+=v*dt;w.el.style.transform='translate('+w.x+'px,'+w.y+'px)';if(w.y>P.fh-26){w.el.remove();P.ws.splice(i,1);if(P.lock===w)P.lock=null;P.cmb=0;
    if(ST.mode==='life'||ST.mode==='letters'){P.lives--;if(P.lives<=0){P.over=1;hudu();K_end('Splash! 🌧️',P.s+' pts · '+P.done+' words',P.s>0,P.s,400,true);return}}else P.s=Math.max(0,P.s-5)}}
  hudu();if(ST.mode==='timed'&&P.t>=90000&&!P.over){P.over=1;K_end('Time!',P.s+' pts · '+P.done+' words',true,P.s,300,true)}})}
function hudu(){K_hud([['Score',P.s],ST.mode==='timed'?['Left',Math.max(0,90-Math.floor(P.t/1000))+'s']:['Lives','❤️'.repeat(Math.max(0,P.lives))],['Combo','×'+(1+Math.floor(P.cmb/5))]])}
function spawn(){var r=ST.len==='s'?[3,5]:ST.len==='l'?[6,9]:[3,8],w=ST.mode==='letters'?pick('abcdefghijklmnopqrstuvwxyz'.split('')):pick(cr(r[0],r[1]).concat(wl(r[0]).slice(0,0)));if(P.ws.some(function(x){return x.w[0]===w[0]&&x.y<60}))w=ST.mode==='letters'?pick('abcdefghijklmnopqrstuvwxyz'.split('')):pick(cr(r[0],r[1]));
 var el=document.createElement('div');el.className='chip';el.style.cssText='position:absolute;left:0;top:0;font:900 20px Roboto;padding:4px 10px;background:#f4efe2;color:#14171c;border-radius:12px;box-shadow:0 3px 0 #0004;margin:0;white-space:nowrap';el.innerHTML='<span class="dn" style="color:#2e9e5b"></span><span class="up">'+w+'</span>';
 var wd=w.length*13+26,x=Math.random()*Math.max(1,P.fw-wd-4)+2;$('fld').appendChild(el);P.ws.push({w:w,el:el,x:x,y:-30})}
function upd(w,n){w.el.querySelector('.dn').textContent=w.w.slice(0,n);w.el.querySelector('.up').textContent=w.w.slice(n);w.p=n}
function act(d){if(P.over||d.a!=='k')return;var k=d.v;
 if(P.lock){var w=P.lock;if(w.w[w.p]===k){upd(w,w.p+1);if(w.p>=w.w.length)kill(w)}else{P.cmb=0;if(ST.strict){upd(w,0);P.lock=null}}return}
 var c=P.ws.filter(function(x){return x.w[0]===k}).sort(function(a,b){return b.y-a.y});
 if(c.length){var w2=c[0];P.lock=w2;w2.el.style.background='#ffd75e';upd(w2,1);if(w2.w.length===1)kill(w2)}else P.cmb=0}
function kill(w){P.s+=w.w.length*(1+Math.floor(P.cmb/5));P.cmb++;P.done++;w.el.remove();P.ws.splice(P.ws.indexOf(w),1);P.lock=null;hudu()}
K_run(G);
