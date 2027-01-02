var P=null;
var G={id:'whalv',name:'Word Halves',emoji:'🃏',tag:'Match each word-start card with the card that finishes it.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['moves','Fewest moves'],['timed','Timed 3:00'],['hard','Shuffle on miss']],def:'moves'},
 {g:'Board',k:'cards',l:'Board',v:[[12,'12 cards'],[16,'16 cards'],[20,'20 cards'],[30,'30 cards']],def:16},
 {g:'Settings',k:'len',l:'Word length',v:[['s','Short (4-6)'],['m','Medium (6-8)'],['l','Long (8-10)']],def:'s'},
 {g:'Settings',k:'peek',l:'Peek at start',v:[[true,'2 seconds'],[false,'No peek']],def:true}],
 get low(){return true},key:function(s){return s.mode+' '+s.cards+' '+s.len},fmt:function(v){return v+' moves'},
 how:'<p>Each word was cut in two. <b style="color:#7aa7ff">Blue</b> cards are beginnings, <b style="color:#ffb347">orange</b> cards are endings. Flip a blue card and an orange card that join into the same word.</p><p><b>Fewest moves</b> counts your tries. <b>Timed</b> gives 3 minutes. <b>Shuffle on miss</b> reshuffles the unmatched cards after every wrong pair.</p>',start:start,act:act};
function start(){var np=ST.cards/2,r=ST.len==='s'?[4,6]:ST.len==='m'?[6,8]:[8,10],ok=null;
 for(var t=0;t<80&&!ok;t++){var ws=shuf(cr(r[0],r[1]).slice()).slice(0,np),A=ws.map(function(w){return w.slice(0,Math.floor(w.length/2))}),B=ws.map(function(w){return w.slice(Math.floor(w.length/2))});
  var uniq=new Set(A).size===np&&new Set(B).size===np,cross=false;if(uniq)for(var i=0;i<np&&!cross;i++)for(var j=0;j<np;j++)if(i!==j&&isW(A[i]+B[j])){cross=true;break}
  if(uniq&&!cross)ok=[ws,A,B]}
 if(!ok){var ws2=shuf(cr(r[0],r[1]).slice()).slice(0,np);ok=[ws2,ws2.map(function(w){return w.slice(0,Math.floor(w.length/2))}),ws2.map(function(w){return w.slice(Math.floor(w.length/2))})]}
 var cs=[];ok[0].forEach(function(w,i){cs.push({id:i,t:ok[1][i],s:0,o:0,m:0});cs.push({id:i,t:ok[2][i],s:1,o:0,m:0})});shuf(cs);
 P={cs:cs,sel:[],mv:0,left:np,over:0,t0:Date.now(),pk:ST.peek};draw();if(ST.peek){K.busy=true;var e=K.ep;setTimeout(function(){if(e!==K.ep)return;P.pk=false;K.busy=false;draw()},2000)}
 loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=180000&&!P.over){P.over=1;K_end('Time!',(ST.cards/2-P.left)+' of '+ST.cards/2+' words matched',false,null,300)}})}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000);K_hud([['Moves',P.mv],['Left',P.left+' pairs'],[ST.mode==='timed'?'Time left':'Time',K_fmt(ST.mode==='timed'?Math.max(0,180-t):t)]])}
function draw(){var T=$('table'),n=P.cs.length,cols=n<=12?3:n<=16?4:n<=20?4:5,rows=Math.ceil(n/cols),w=Math.floor((T.clientWidth-16-(cols-1)*6)/cols),h=Math.floor((T.clientHeight-16-(rows-1)*6)/rows);h=Math.min(h,Math.round(w*1.1));var fs=Math.max(11,Math.min(22,Math.floor(w/(Math.max.apply(null,P.cs.map(function(c){return c.t.length}))*.62))));
 var o='<div style="display:grid;grid-template-columns:repeat('+cols+','+w+'px);gap:6px;justify-content:center;margin-top:6px">';
 P.cs.forEach(function(c,i){var up=c.m||c.o||P.pk;o+='<div data-a="c" data-v="'+i+'" style="height:'+h+'px;border-radius:10px;display:flex;align-items:center;justify-content:center;font:900 '+fs+'px Roboto;cursor:pointer;'+(c.m?'background:#2e9e5b;color:#fff;opacity:.55':up?'background:'+(c.s?'#ffb347':'#7aa7ff')+';color:#10131a':'background:linear-gradient(145deg,#4a3b7a,#2c2150);border:2px solid #6a5aa0;color:transparent')+'">'+(up?c.t:'')+'</div>'});
 K_set('<div style="height:100%;overflow:auto">'+o+'</div></div>');hudu();K_ctl([])}
function act(d){if(P.over||K.busy||P.pk||d.a!=='c')return;var c=P.cs[+d.v];if(c.m||c.o)return;c.o=1;P.sel.push(c);draw();
 if(P.sel.length===2){var a=P.sel[0],b=P.sel[1];P.mv++;K.busy=true;var e=K.ep;
  setTimeout(function(){if(e!==K.ep)return;K.busy=false;if(a.id===b.id&&a.s!==b.s){a.m=b.m=1;P.left--;a.o=b.o=0;P.sel=[];draw();if(P.left<=0){P.over=1;K_end('All matched! 🃏','Done in '+P.mv+' moves',true,P.mv,400)}}
   else{a.o=b.o=0;P.sel=[];if(ST.mode==='hard'){var un=P.cs.filter(function(x){return !x.m}),pos=un.map(function(x){return P.cs.indexOf(x)}),sh=shuf(un.slice());pos.forEach(function(p,i){P.cs[p]=sh[i]})}draw()}},a.id===b.id&&a.s!==b.s?250:650)}}
K_run(G);
