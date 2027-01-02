var P=null;
var G={id:'watoz',name:'A to Z Sprint',emoji:'🔤',tag:'Find a word for every letter of the alphabet, as fast as you can.',
 opts:[{g:'Variant',k:'rule',l:'Word must',v:[['st','Start with the letter'],['en','End with the letter'],['co','Contain the letter']],def:'st'},
 {g:'Variant',k:'mode',l:'Mode',v:[['race','Race the alphabet'],['timed','Timed 3:00']],def:'race'},
 {g:'Board',k:'set',l:'Letters',v:[['all','A–Z (26)'],['easy','Easy 18'],['half','A–M (13)']],def:'easy'},
 {g:'Settings',k:'min',l:'Shortest word',v:[[3,'3'],[4,'4'],[5,'5']],def:4}],
 get low(){return ST.mode==='race'},key:function(s){return s.rule+' '+s.mode+' '+s.set+' '+s.min},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' letters'},
 how:'<p>A letter is shown. Type a real word that starts with, ends with or contains that letter (depending on the rule). Each word can be used once. Stuck? Skip the letter — you\'ll come back to it at the end (race mode adds 10 s per skip).</p><p><b>Race</b>: finish the whole set quickly. <b>Timed</b>: clear as many letters as you can in 3 minutes.</p>',start:start,act:act};
function letters(){var A='abcdefghijklmnopqrstuvwxyz'.split('');if(ST.set==='half')return A.slice(0,13);if(ST.set==='easy')return 'abcdefghilmnoprstuwy'.split('').slice(0,18);return A}
function start(){var L=letters();if(ST.rule==='en')L=L.filter(function(c){return 'jqvx'.indexOf(c)<0||ST.set==='all'});P={L:L,done:{},i:0,cur:'',used:{},over:0,t0:Date.now(),pen:0,sk:0};physKey(function(k){act({a:'k',v:k})});draw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=180000&&!P.over){P.over=1;var n=Object.keys(P.done).length;K_end('Time!',n+' of '+P.L.length+' letters',true,n,300,true)}})}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen,n=Object.keys(P.done).length;K_hud([['Done',n+'/'+P.L.length],[ST.mode==='timed'?'Left':'Time',K_fmt(ST.mode==='timed'?Math.max(0,180-t):t)],['Skips',P.sk]])}
function curL(){for(var k=0;k<P.L.length;k++){var c=P.L[(P.i+k)%P.L.length];if(!P.done[c])return c}return null}
function draw(){var c=curL(),h='<div class="wlist" style="margin:6px 0;gap:3px">'+P.L.map(function(x){return '<div class="wt" style="width:22px;height:24px;font-size:13px;border-radius:5px;'+(P.done[x]?'background:#2e9e5b;border-color:#2e9e5b':x===c?'background:#ffd75e;color:#2a1d00;border-color:#ffd75e':'')+'">'+x+'</div>'}).join('')+'</div>';
 h+='<div class="tc" style="margin-top:8px;opacity:.8">'+(ST.rule==='st'?'Starts with':ST.rule==='en'?'Ends with':'Contains')+'</div><div class="tc" style="font:900 70px Roboto;color:#ffd75e;line-height:1.1">'+c.toUpperCase()+'</div><div class="tc" id="kmsg" style="min-height:20px;color:#ff9b8f;font-weight:800">'+(P.msg||'')+'</div><div class="tc" style="height:38px;font:900 28px Roboto;letter-spacing:.06em;margin:4px 0">'+esc(wup(P.cur))+'<span style="opacity:.4">|</span></div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({})+'</div>');hudu();K_ctl([['skip','⏭','Skip letter']])}
function act(d){if(P.over)return;var c=curL();if(!c)return;
 if(d.a==='skip'){P.sk++;if(ST.mode==='race')P.pen+=10;P.i=(P.L.indexOf(c)+1)%P.L.length;P.cur='';P.msg='';draw();return}
 if(d.a!=='k')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){var w=P.cur,ok=ST.rule==='st'?w[0]===c:ST.rule==='en'?w[w.length-1]===c:w.indexOf(c)>=0;
  if(w.length<ST.min){P.msg='At least '+ST.min+' letters';draw();return}if(!ok){P.msg='Must '+(ST.rule==='st'?'start with ':ST.rule==='en'?'end with ':'contain ')+c.toUpperCase();draw();return}if(!isW(w)){P.msg='Not in word list';draw();return}if(P.used[w]){P.msg='Already used';draw();return}
  P.used[w]=1;P.done[c]=w;P.cur='';P.msg='';P.i=(P.L.indexOf(c)+1)%P.L.length;
  if(Object.keys(P.done).length>=P.L.length){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;hudu();K_end('Alphabet complete! 🔤',ST.mode==='race'?'Finished in '+K_fmt(t):'All '+P.L.length+' letters!',true,ST.mode==='race'?t:P.L.length,400);return}draw()}
 else if(P.cur.length<20){P.cur+=v;P.msg='';draw()}}
K_run(G);
