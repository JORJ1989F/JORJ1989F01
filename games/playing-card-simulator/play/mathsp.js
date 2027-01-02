var G={id:'mathsp',name:'Math Sprint',emoji:'➕',tag:'Fire off answers as fast as you can. Type the number and it checks itself.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['survival','Survival'],['race','Race to 20']],def:'timed'},
 {g:'Variant',k:'ops',l:'Operations',v:[['add','+'],['sub','−'],['mul','×'],['div','÷'],['mix','Mixed']],def:'mix'},
 {g:'Settings',k:'diff',l:'Difficulty',v:[[1,'Easy'],[2,'Medium'],[3,'Hard']],def:2}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.ops+' d'+s.diff},fmt:function(v){return ST.mode==='race'?tsec(v):v+' correct'},
 how:'<p>Solve the sum and type the answer: it is checked as soon as you have typed enough digits, no OK button needed. Tap ⏭ to skip, which counts as a miss.</p><p><b>Timed</b> gives 60 seconds, score is the number you get right. <b>Survival</b> gives 3 lives and a time limit per question that shrinks as you go. <b>Race to 20</b> measures how fast you reach 20 correct answers, with 3 seconds added for each miss.</p>',start:start,act:act};
function mk(){var d=ST.diff,op=ST.ops==='mix'?pick(['add','sub','mul','div']):ST.ops,a,b,ans,sym;
  if(op==='add'){var m=[20,99,999][d-1];a=ri(Math.ceil(m/10),m);b=ri(Math.ceil(m/10),m);ans=a+b;sym='+'}
  else if(op==='sub'){var m2=[20,99,999][d-1];a=ri(Math.ceil(m2/5),m2);b=ri(1,a);ans=a-b;sym='−'}
  else if(op==='mul'){var x=[[2,6,2,9],[2,12,2,12],[6,19,6,19]][d-1];a=ri(x[0],x[1]);b=ri(x[2],x[3]);ans=a*b;sym='×'}
  else{var y=[[2,5,2,9],[2,9,3,12],[3,15,6,19]][d-1];b=ri(y[0],y[1]);ans=ri(y[2],y[3]);a=b*ans;sym='÷'}
  return {t:a+' '+sym+' '+b,a:ans}}
function start(){P={s:0,miss:0,left:60000,lives:3,el:0,inp:'',q:mk(),qt:0,qmax:0};qlim();draw();loop(function(dt){P.el+=dt;if(ST.mode==='timed'){P.left-=dt;if(P.left<=0){P.left=0;hud();fin();return}}
  if(ST.mode==='survival'){P.qt+=dt;if(P.qt>=P.qmax){wrong('Too slow!')}}hud()})}
function qlim(){P.qt=0;P.qmax=Math.max(3500,9000-P.s*200)}
function hud(){var a=ST.mode==='timed'?['Time',Math.ceil(P.left/1000)+'s']:ST.mode==='survival'?['Lives','❤'.repeat(Math.max(0,P.lives))]:['Time',tsec(P.el+P.miss*3000)];
  K_hud([['Correct',P.s+(ST.mode==='race'?'/20':'')],a,['Misses',P.miss]]);var b=$('mbar');if(b&&ST.mode==='survival')b.style.width=Math.max(0,100-P.qt/P.qmax*100)+'%'}
function draw(){var h='<div id="kmsg"></div><div style="font-size:54px;font-weight:900;margin:18px 0 6px">'+P.q.t+' = <span style="color:#ffd75e;display:inline-block;min-width:1.4em;border-bottom:4px solid #fff6;text-align:center">'+(P.inp||'?')+'</span></div>';
  if(ST.mode==='survival')h+='<div style="width:70%;height:7px;background:#fff3;border-radius:4px;overflow:hidden"><div id="mbar" style="height:100%;width:100%;background:#ffd75e"></div></div>';
  h+=keypad([['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8'],['9','9'],['s','⏭','neg'],['0','0'],['<','⌫']],3,'');K_set(h);hud();K_ctl([])}
function wrong(msg){P.miss++;if(ST.mode==='survival'){P.lives--;if(P.lives<=0){hud();fin();return}}toast(msg+' ('+P.q.t+' = '+P.q.a+')');P.inp='';P.q=mk();qlim();draw()}
function act(d){if(d.a!=='k'||P.over)return;
  if(d.v==='s'){wrong('Skipped');return}
  if(d.v==='<'){P.inp=P.inp.slice(0,-1);draw();return}
  if(P.inp.length>=String(P.q.a).length)return;P.inp+=d.v;
  if(P.inp.length>=String(P.q.a).length){if(+P.inp===P.q.a){P.s++;if(ST.mode==='race'&&P.s>=20){P.over=1;fin();return}P.inp='';P.q=mk();qlim();draw()}else wrong('Not quite')}else draw()}
function fin(){P.over=1;if(ST.mode==='race'){var t=Math.round(P.el+P.miss*3000);K_end('Done!','20 correct in '+tsec(t)+' ('+P.miss+' miss'+(P.miss===1?'':'es')+')',true,t,300,true)}else K_end(ST.mode==='timed'?'Time!':'Out of lives','Correct: '+P.s+' · missed: '+P.miss,true,P.s,300,true)}
K_run(G);
