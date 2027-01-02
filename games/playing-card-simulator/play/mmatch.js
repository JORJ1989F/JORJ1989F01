var G={id:'mmatch',name:'Memory Pairs',emoji:'🎴',tag:'Flip cards and find every matching pair.',
 opts:[{g:'Board',k:'n',l:'Cards',v:[[12,'12 (4×3)'],[16,'16 (4×4)'],[20,'20 (5×4)'],[30,'30 (6×5)']],def:16},{g:'Board',k:'t',l:'Theme',v:[['a','Animals'],['f','Food'],['o','Things'],['d','Digits'],['l','Letters']],def:'a'},{g:'Variant',k:'m',l:'Mode',v:[['c','Classic (fewest moves)'],['t','Race the clock'],['l','Limited mistakes'],['p','Peek first']],def:'c'}],
 low:true,key:function(s){return [s.n,s.t,s.m].join(' ')},fmt:function(v){return ST.m==='t'?K_fmt(v):v+' moves'},
 how:'<p>Flip two cards at a time to find pairs. <b>Classic</b>: fewest moves. <b>Race</b>: fastest time. <b>Limited</b>: you may only miss as many times as there are pairs. <b>Peek</b>: all cards are shown for a few seconds first.</p>',start:start,act:act};
var P=null;
function start(){var n=+ST.n,pool=ST.t==='a'?AN:ST.t==='f'?FD:ST.t==='o'?OB:ST.t==='d'?'1234567890'.split('').concat('11 12 13 14 15 16 17 18 19 20'.split(' ')):'ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''),sy=sample(pool,n/2),cards=shuf(sy.concat(sy)).map(function(s,i){return {s:s,o:0,m:0}});
 var cols=n===12?4:n===16?4:n===20?5:6;P={c:cards,cols:cols,sel:[],mv:0,ms:0,fnd:0,t0:Date.now(),over:0,lock:0,peek:ST.m==='p'?1:0};draw();
 if(P.peek){P.lock=1;var p=P,e=K.ep;cards.forEach(function(c){c.o=1});draw();setTimeout(function(){if(P!==p||e!==K.ep)return;cards.forEach(function(c){c.o=0});P.lock=0;P.t0=Date.now();draw()},2600+n*40)}
 loop(function(){if(P&&!P.over)hud()})}
function hud(){var n=+ST.n,t=Math.floor((Date.now()-P.t0)/1000);K_hud([['Pairs',P.fnd+'/'+(n/2)],['Moves',P.mv],ST.m==='l'?['Misses left',Math.max(0,n/2-P.ms)]:['Time',K_fmt(P.peek&&P.lock?0:t)]])}
function draw(){var h='<div style="display:grid;grid-template-columns:repeat('+P.cols+',1fr);gap:7px;max-width:'+(P.cols*74+(P.cols-1)*7)+'px;margin:10px auto;width:100%">';P.c.forEach(function(c,i){var up=c.o||c.m;h+='<button class="mcell'+(c.m?' ok':up?' on':'')+'" data-a="f" data-v="'+i+'" style="aspect-ratio:3/4;min-height:48px;font-size:'+(String(c.s).length>1&&!/\p{Extended_Pictographic}/u.test(c.s)?20:30)+'px;'+(up?'':'background:linear-gradient(135deg,#7a3b8f,#3d1d5a)')+'">'+(up?c.s:'❔')+'</button>'});K_set('<div style="height:100%;overflow:auto">'+h+'</div>');hud();K_ctl([])}
function act(d){if(!P||P.over||P.lock||d.a!=='f')return;var i=+d.v,c=P.c[i];if(c.o||c.m)return;c.o=1;P.sel.push(i);if(P.sel.length<2){draw();return}
 P.mv++;var a=P.c[P.sel[0]],b=P.c[P.sel[1]];if(a.s===b.s){a.m=b.m=1;a.o=b.o=0;P.fnd++;P.sel=[];draw();if(P.fnd>=+ST.n/2){P.over=1;var t=Math.round((Date.now()-P.t0)/1000);setTimeout(function(){K_end('Cleared! 🎉',P.mv+' moves · '+K_fmt(t),true,ST.m==='t'?t:P.mv,400)},500)}return}
 P.ms++;draw();if(ST.m==='l'&&P.ms>=+ST.n/2){P.over=1;setTimeout(function(){K_end('Out of tries','Found '+P.fnd+' of '+(+ST.n/2)+' pairs',false,null,400)},700);return}
 P.lock=1;var p=P,e=K.ep;setTimeout(function(){if(P!==p||e!==K.ep)return;a.o=b.o=0;p.sel=[];p.lock=0;draw()},ST.m==='p'?600:850)}
K_run(G);
