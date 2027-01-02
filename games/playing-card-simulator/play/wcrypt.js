var P=null;
var G={id:'wcrypt',name:'Cryptogram',emoji:'🔏',tag:'Every letter has been swapped for another — decode the hidden saying.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['timed','Timed 5:00'],['lives','5 mistakes']],def:'classic'},
 {g:'Variant',k:'code',l:'Cipher',v:[['letters','Letters'],['numbers','Numbers']],def:'letters'},
 {g:'Settings',k:'len',l:'Length',v:[['short','Short'],['mid','Medium'],['long','Long']],def:'mid'},
 {g:'Settings',k:'live',l:'Show mistakes',v:[[true,'On'],[false,'Off']],def:true},
 {g:'Settings',k:'freq',l:'Letter counts',v:[[true,'Show'],[false,'Hide']],def:false}],
 low:true,key:function(s){return s.mode+' '+s.code+' '+s.len},fmt:function(v){return K_fmt(v)},
 how:'<p>Tap a coded letter, then tap the letter you think it stands for — every copy updates at once. Common words and single letters (A, I) are good starting points.</p><p>💡 reveals the selected letter. <b>5 mistakes</b> ends the game after five wrong assignments you confirm.</p>',start:start,act:act};
function start(){var r=ST.len==='short'?[1,28]:ST.len==='long'?[48,90]:[29,47],ph=phr(r[0],r[1]),ab='abcdefghijklmnopqrstuvwxyz'.split(''),perm,ok;
 do{perm=shuf(ab.slice());ok=ab.every(function(c,i){return perm[i]!==c})}while(!ok);var map={};ab.forEach(function(c,i){map[c]=perm[i]});
 P={ph:ph,map:map,rev:{},g:{},sel:null,over:0,miss:0,hints:0,t0:Date.now()};ab.forEach(function(c){P.rev[map[c]]=c});
 var cnt={};ph.split('').forEach(function(c){if(c!==' ')cnt[map[c]]=(cnt[map[c]]||0)+1});P.cnt=cnt;P.order=Object.keys(cnt).sort();P.num={};P.order.forEach(function(c,i){P.num[c]=i+1});
 physKey(function(k){if(k.length===1)act({a:'k',v:k})});draw();
 loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>300000&&!P.over){P.over=1;K_end('Time!','Not decoded in time',false,null,300)}})}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000);K_hud([[ST.mode==='timed'?'Left':'Time',K_fmt(ST.mode==='timed'?Math.max(0,300-t):t)],['Mistakes',P.miss+(ST.mode==='lives'?'/5':'')],['Decoded',Object.keys(P.g).length+'/'+P.order.length]])}
function draw(){var T=$('table'),words=P.ph.split(' '),mx=Math.max.apply(null,words.map(function(w){return w.length})),sz=Math.max(20,Math.min(34,Math.floor((T.clientWidth-16)/Math.max(mx,7))-3)),h='<div class="wlist" style="gap:10px 12px;margin:6px 0;max-height:'+Math.max(120,T.clientHeight-215)+'px">';
 words.forEach(function(w){h+='<div style="display:flex;gap:2px">';w.split('').forEach(function(p){var c=P.map[p],gv=P.g[c],bad=ST.live&&gv&&gv!==p,sel=P.sel===c;
  h+='<div data-a="c" data-v="'+c+'" style="width:'+sz+'px;text-align:center;cursor:pointer"><div class="wt'+(sel?' on':'')+'" style="width:'+sz+'px;height:'+Math.round(sz*1.15)+'px;font-size:'+Math.round(sz*.55)+'px;'+(bad?'background:#a52a24;border-color:#a52a24':gv?'background:#f4efe2;color:#14171c;border-color:#f4efe2':sel?'background:rgba(255,215,94,.25)':'')+'">'+(gv?gv:'')+'</div><div style="font-size:'+Math.round(sz*.42)+'px;opacity:.75;font-weight:800;margin-top:1px">'+(ST.code==='numbers'?P.num[c]:c.toUpperCase())+'</div></div>'});h+='</div>'});
 h+='</div>';if(ST.freq){h+='<div class="tc" style="font-size:12px;opacity:.8">'+P.order.map(function(c){return (ST.code==='numbers'?P.num[c]:c.toUpperCase())+'×'+P.cnt[c]}).join(' · ')+'</div>'}
 var st={};for(var c in P.g)st[P.g[c]]='x';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%"><div id="kmsg" class="tc" style="margin:4px 0">'+(P.sel?'Tap the real letter for '+(ST.code==='numbers'?P.num[P.sel]:P.sel.toUpperCase()):'Tap a coded letter')+'</div>'+h+'<div style="flex:1"></div>'+kbd(st,{noEnter:1})+'</div>');hudu();K_ctl([['hint','💡','Hint',!P.sel||P.over]])}
function chk(){var ok=P.order.every(function(c){return P.g[c]===P.rev[c]});if(ok){P.over=1;var t=Math.round((Date.now()-P.t0)/1000);draw();K_end('Decoded! 🎉','“'+P.ph+'”<br>'+K_fmt(t)+' · '+P.miss+' mistakes · '+P.hints+' hints',true,t+P.hints*10,900)}}
function act(d){if(P.over)return;
 if(d.a==='c'){P.sel=P.sel===d.v?null:d.v;draw();return}
 if(d.a==='hint'){if(!P.sel)return;P.g[P.sel]=P.rev[P.sel];P.hints++;var s=P.sel;P.sel=null;draw();chk();return}
 if(d.a==='k'){var v=d.v;if(!P.sel){toast('Tap a coded letter first');return}
  if(v==='back'){delete P.g[P.sel];draw();return}if(v.length!==1)return;
  for(var c in P.g)if(P.g[c]===v&&c!==P.sel){delete P.g[c]}
  P.g[P.sel]=v;if(v!==P.rev[P.sel]){P.miss++;if(ST.mode==='lives'&&P.miss>=5){P.over=1;draw();K_end('Too many mistakes','“'+P.ph+'”',false,null,600);return}}
  var nx=P.order[(P.order.indexOf(P.sel)+1)%P.order.length],k=0;while(P.g[nx]&&k<30){nx=P.order[(P.order.indexOf(nx)+1)%P.order.length];k++}P.sel=P.g[nx]?null:nx;draw();chk()}}
K_run(G);
