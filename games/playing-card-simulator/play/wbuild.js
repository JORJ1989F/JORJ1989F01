var P=null;
var G={id:'wbuild',name:'Word Builder',emoji:'🧱',tag:'Build as many words as you can from one rack of letters.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 2:00'],['target','Find 10 words'],['big','Use every letter']],def:'timed'},
 {g:'Board',k:'n',l:'Rack size',v:[[6,'6'],[7,'7'],[8,'8'],[9,'9']],def:7},
 {g:'Settings',k:'min',l:'Shortest word',v:[[3,'3'],[4,'4'],[5,'5']],def:4}],
 get low(){return ST.mode!=='timed'},key:function(s){return s.mode+' '+s.n+' '+s.min},fmt:function(v){return ST.mode==='timed'?v+' pts':K_fmt(v)},
 how:'<p>Tap the tiles (or type) to build a word from the rack, then press ✔. Each tile can be used once. Longer words score more.</p><p><b>Timed</b> scores points in 2 minutes. <b>Find 10 words</b> is a race against the clock. <b>Use every letter</b> asks for the one word that uses the whole rack.</p>',start:start,act:act};
function start(){var n=ST.n,w=pick(cl(n)),rack=w.split(''),sol=ALLW.filter(function(x){return x.length>=ST.min&&x.length<=n&&subset(x,rack)});if(ANSS[w]&&!isW(w))sol.push(w);var set={},tot=0;sol.forEach(function(x){set[x]=1});
 P={rack:shuf(rack.slice()),big:w,sol:set,found:[],pts:0,cur:[],over:0,t0:Date.now()};physKey(function(k){act({a:'k',v:k})});draw();
 loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=120000&&!P.over)fin(true)})}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000);K_hud([[ST.mode==='timed'?'Points':'Words',ST.mode==='timed'?P.pts:P.found.length+(ST.mode==='target'?'/10':'')],['Possible',Object.keys(P.sol).length],[ST.mode==='timed'?'Left':'Time',K_fmt(ST.mode==='timed'?Math.max(0,120-t):t)]])}
function draw(){var T=$('table'),n=P.rack.length,sz=Math.min(50,Math.floor((T.clientWidth-16)/n)-5),cs=P.cur.map(function(i){return P.rack[i]}).join(''),h='<div class="wrow" style="margin:8px 0;min-height:'+(sz+6)+'px">';
 for(var i=0;i<Math.max(P.cur.length,1);i++)h+=P.cur.length?tl(P.rack[P.cur[i]],sz,'s','data-a="pop"'):'';
 if(!P.cur.length)h+='<div style="opacity:.5;align-self:center">Tap the tiles below</div>';
 h+='</div><div class="wrow" style="margin:8px 0">';P.rack.forEach(function(c,i){var u=P.cur.indexOf(i)>=0;h+=tl(c,sz,u?'x':'f b','data-a="t" data-v="'+i+'"')});
 h+='</div><div class="wlist" style="margin-top:8px;gap:3px;flex:1;overflow:auto;align-content:flex-start">'+P.found.slice().reverse().map(function(w){return '<span class="chip">'+w+'</span>'}).join('')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%"><div id="kmsg" class="tc" style="min-height:18px">'+(P.msg||(ST.mode==='big'?'Find the word using all '+n+' letters':'Build words'))+'</div>'+h+'</div>');K_ctl([['del','⌫','Delete'],['shuf','🔀','Shuffle'],['ok','✔','Enter']]);hudu()}
function act(d){if(P.over)return;
 if(d.a==='t'){var i=+d.v;if(P.cur.indexOf(i)>=0)return;P.cur.push(i);P.msg='';draw()}
 else if(d.a==='pop'){P.cur.pop();draw()}
 else if(d.a==='del'){P.cur.pop();draw()}
 else if(d.a==='shuf'){shuf(P.rack);P.cur=[];draw()}
 else if(d.a==='k'){var v=d.v;if(v==='back'){P.cur.pop();draw()}else if(v==='enter')act({a:'ok'});else{var j=-1;P.rack.forEach(function(c,i){if(j<0&&c===v&&P.cur.indexOf(i)<0)j=i});if(j>=0){P.cur.push(j);draw()}}}
 else if(d.a==='ok'){var w=P.cur.map(function(i){return P.rack[i]}).join('');if(w.length<ST.min){toast('Too short');return}if(P.found.indexOf(w)>=0){toast('Already found');P.cur=[];draw();return}
  if(!P.sol[w]){toast(isW(w)?'Too short or not valid':'Not in word list');shk('.wrow');return}
  P.found.push(w);var p=pts(w.length);P.pts+=p;P.cur=[];P.msg='+'+p+' '+w.toUpperCase();draw();
  if(ST.mode==='target'&&P.found.length>=10)fin(true);else if(ST.mode==='big'&&w.length===P.rack.length)fin(true)}}
function fin(w){P.over=1;var t=Math.round((Date.now()-P.t0)/1000);var big=P.big.toUpperCase();
 if(ST.mode==='timed')K_end('Time!',P.pts+' pts · '+P.found.length+' words<br>Longest possible: '+big,true,P.pts,400,true);else K_end(w?'Done! 🧱':'Time',(w?'Finished in '+K_fmt(t):''),!!w,t,400,false)}
K_run(G);
