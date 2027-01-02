var P=null;
var SIM=[['Animals','Birds','Insects','Ocean','Dinosaurs','Farm'],['Food','Fruits','Vegetables','Desserts','Drinks','Spices','Bakery','Cooking','Kitchen'],['Sports','Games','Fitness'],['Music','Orchestra','Dance','Theater','Art'],['Space','Science','Geology','Math','Robots','Technology'],['Transport','Railway','Airport','Travel'],['Jobs','Office','Hospital','Emergency','Law','Detective'],['Weather','Winter','Summer','Beach','Nature','Landforms','Plants','Trees','Flowers','Garden'],['Medieval','Pirates','Fairy Tales','Fantasy','Mythology','Circus']];
var G={id:'wodd',name:'Category Clash',emoji:'🧩',tag:'One word does not belong — find the odd one out.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','Survival (3 lives)'],['race','Race 12 rounds']],def:'timed'},
 {g:'Variant',k:'diff',l:'Difficulty',v:[['e','Easy (very different)'],['h','Hard (similar topics)']],def:'e'},
 {g:'Board',k:'n',l:'Words shown',v:[[4,'4'],[5,'5'],[6,'6']],def:5}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.diff+' '+s.n},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' correct'},
 how:'<p>All but one of the words belong to the same theme (like animals or fruits). Tap the odd one out.</p><p><b>Hard</b> picks the intruder from a closely related theme, so you need to think: a bird among animals, a dessert among fruits. <b>Timed</b>: 60 s. <b>Survival</b>: 3 lives. <b>Race</b>: 12 rounds, each miss adds 5 s.</p>',start:start,act:act};
function grpOf(t){for(var i=0;i<SIM.length;i++)if(SIM[i].indexOf(t)>=0)return SIM[i];return null}
function start(){P={s:0,miss:0,over:0,t0:Date.now(),pen:0};nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000&&!P.over){P.over=1;K_end('Time!',P.s+' correct · '+P.miss+' missed',true,P.s,300,true)}})}
function nw(){var a=pick(TN),g=grpOf(a),b;if(ST.diff==='h'&&g){var o=g.filter(function(x){return x!==a});b=pick(o)}else{var cands=TN.filter(function(x){return x!==a&&(grpOf(a)!==grpOf(x)||!grpOf(a))});b=pick(cands)}
 var A=TH0[a],B=TH0[b].filter(function(w){return A.indexOf(w)<0&&(A.indexOf(w)<0)});var odd=pick(B),main=shuf(A.filter(function(w){return TH0[b].indexOf(w)<0}).slice()).slice(0,ST.n-1);if(main.length<ST.n-1||!odd){return nw()}
 P.odd=odd;P.o=shuf(main.concat([odd]));P.a=a;P.b=b;draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Round',(P.s+1)+'/12']:['Correct',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:['Time',K_fmt(t)],['Missed',P.miss]])}
function draw(){var h='<div class="tc" id="kmsg" style="margin:14px 0 10px;font-weight:800;font-size:17px">Which word does not belong?</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 10px">'+P.o.map(function(o){return '<button class="wbtn" data-a="o" data-v="'+o+'" style="font-size:20px;min-height:56px;text-transform:capitalize">'+o+'</button>'}).join('')+'</div>';
 K_set('<div style="height:100%">'+h+'</div>');hudu();K_ctl([])}
function bad(){P.miss++;if(ST.mode==='race')P.pen+=5;if(ST.mode==='lives'&&P.miss>=3){P.over=1;K_end('Game over','Correct: '+P.s,P.s>0,P.s,300,true);return false}return true}
function act(d){if(P.over||K.busy||d.a!=='o')return;
 if(d.v===P.odd){P.s++;if(ST.mode==='race'&&P.s>=12){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🧩','12 rounds in '+K_fmt(t),true,t,300);return}toast('✔ '+P.odd+' is a '+P.b.toLowerCase().replace(/s$/,'')+' word');lock(350,nw)}
 else{toast('✖ The odd one was '+P.odd+' ('+P.b+')');if(bad())lock(1000,nw)}}
K_run(G);
