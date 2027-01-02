var G={id:'bigger',name:'Bigger or Smaller',emoji:'⚖️',tag:'Two values, one tap. Pick the bigger (or smaller) one before time runs out.',
 opts:[{g:'Variant',k:'kind',l:'Compare',v:[['num','Numbers'],['frac','Fractions'],['expr','Sums'],['mix','Mixed']],def:'num'},
 {g:'Variant',k:'ask',l:'Pick the',v:[['big','Bigger'],['small','Smaller'],['mix','Either (it tells you)']],def:'big'},
 {g:'Settings',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['survival','3 lives'],['race','Race to 20']],def:'timed'},
 {g:'Settings',k:'diff',l:'How close',v:[[1,'Easy'],[2,'Medium'],[3,'Tricky']],def:2}],
 get low(){return ST.mode==='race'},key:function(s){return s.kind+' '+s.ask+' '+s.mode+' d'+s.diff},fmt:function(v){return ST.mode==='race'?tsec(v):v+' right'},
 how:'<p>Two values appear. Tap the one that is <b>bigger</b> or <b>smaller</b> (the banner tells you which in Either mode). Numbers can be decimals, fractions or small sums like 7 × 8 against 9 + 49.</p><p>The closer the two values, the harder the choice. <b>Timed</b> counts right answers in 60 seconds, <b>3 lives</b> ends after three wrong taps, <b>Race</b> times you to 20 correct with 3 s added per miss.</p>',start:start,act:act};
function gap(){return [.3,.12,.045][ST.diff-1]}
function gnum(){var d=ST.diff,a,b;if(d===1){a=ri(2,99);b=ri(2,99)}else if(d===2){a=ri(10,999)/10;b=a*(1+rf(-.15,.15))}else{a=ri(100,9999)/100;b=a+ri(-9,9)/100}
  if(d===2)b=Math.round(b*10)/10;if(d===3){a=Math.round(a*100)/100;b=Math.round(b*100)/100}
  return [{t:String(a),v:a},{t:String(b),v:b}]}
function gfrac(){var m=[8,12,16][ST.diff-1],q1=ri(2,m),p1=ri(1,q1-1),q2=ri(2,m),p2=ri(1,q2-1);return [{t:p1+'/'+q1,v:p1/q1},{t:p2+'/'+q2,v:p2/q2}]}
function expr(){var op=pick(['+','×','−']),a=ri(3,12),b=ri(3,12);if(op==='+')return {t:(a*2)+' + '+(b*3),v:a*2+b*3};if(op==='×')return {t:a+' × '+b,v:a*b};return {t:(a*b+ri(5,20))+' − '+ri(2,9),v:0,fix:1}}
function gexpr(){var x=expr(),y=expr();[x,y].forEach(function(e){if(e.fix){var m=e.t.split(' − ');e.v=+m[0]-+m[1]}});return [x,y]}
function gen(){var k=ST.kind==='mix'?pick(['num','frac','expr']):ST.kind,g=gap();for(var i=0;i<300;i++){var r=k==='num'?gnum():k==='frac'?gfrac():gexpr(),A=r[0].v,B=r[1].v;if(A===B)continue;var rel=Math.abs(A-B)/Math.max(Math.abs(A),Math.abs(B));if(rel<=g*1.6&&(i>200||rel>=g*.3||ST.diff===3))return r}
  return [{t:'7',v:7},{t:'9',v:9}]}
function start(){P={s:0,m:0,left:60000,lives:3,el:0,q:null,qt:0};nq();loop(function(dt){P.el+=dt;if(ST.mode==='timed'){P.left-=dt;if(P.left<=0){P.left=0;hud();fin();return}}
  if(ST.mode==='survival'){P.qt+=dt;var lim=Math.max(2200,6000-P.s*120),b=$('bb');if(b)b.style.width=Math.max(0,100-P.qt/lim*100)+'%';if(P.qt>=lim){wrong('Too slow!')}}hud()})}
function nq(){var r=gen(),ask=ST.ask==='mix'?pick(['big','small']):ST.ask;P.q={l:r[0],r:r[1],ask:ask};P.qt=0;draw()}
function hud(){K_hud([['Right',P.s+(ST.mode==='race'?'/20':'')],ST.mode==='timed'?['Time',Math.ceil(P.left/1000)+'s']:ST.mode==='survival'?['Lives','❤'.repeat(Math.max(0,P.lives))]:['Time',tsec(P.el+P.m*3000)],['Misses',P.m]])}
function draw(){var q=P.q,fs=(q.l.t.length>6||q.r.t.length>6)?34:46,h='<div id="kmsg" style="font-size:22px;min-height:30px">Tap the <b style="color:#ffd75e">'+(q.ask==='big'?'BIGGER ▲':'SMALLER ▼')+'</b></div>'+(ST.mode==='survival'?'<div style="width:70%;height:7px;background:#fff3;border-radius:4px;overflow:hidden;margin-bottom:8px"><div id="bb" style="height:100%;width:100%;background:#ffd75e"></div></div>':'')+'<div style="display:flex;gap:12px;width:100%;max-width:400px;height:55%">';
  [q.l,q.r].forEach(function(c,i){h+='<div data-a="c" data-s="'+i+'" class="big" style="flex:1;font-size:'+fs+'px;background:linear-gradient(160deg,'+(i?'#2f6fd6,#10285c':'#c0392b,#5a1414')+');box-shadow:0 7px 0 #0005;cursor:pointer">'+c.t+'</div>'});
  K_set(h+'</div>');hud();K_ctl([])}
function wrong(msg){P.m++;if(ST.mode==='survival'){P.lives--;if(P.lives<=0){hud();fin();return}}toast(msg);nq()}
function act(d){if(d.a!=='c'||P.over)return;var q=P.q,i=+d.s,pv=i?q.r.v:q.l.v,ov=i?q.l.v:q.r.v,ok=q.ask==='big'?pv>ov:pv<ov;
  if(ok){P.s++;if(ST.mode==='race'&&P.s>=20){P.over=1;fin();return}nq()}else wrong('✗ '+q.l.t+' vs '+q.r.t)}
function fin(){P.over=1;if(ST.mode==='race'){var t=Math.round(P.el+P.m*3000);K_end('Done!','20 correct in '+tsec(t)+' · '+P.m+' miss'+(P.m===1?'':'es'),true,t,300,true)}else K_end(ST.mode==='timed'?'Time!':'Out of lives','Right: '+P.s+' · wrong: '+P.m,true,P.s,300,true)}
K_run(G);
