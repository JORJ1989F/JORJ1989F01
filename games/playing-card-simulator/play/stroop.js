var NM=['RED','BLUE','GREEN','YELLOW','PURPLE','ORANGE'],HX=['#ff4d5e','#3b8bff','#33c46b','#ffd23f','#a46bff','#ff9a3c'];
var G={id:'stroop',name:'Colour Clash',emoji:'🎨',tag:'The word says one colour, the ink is another. Tap the right one fast.',
 opts:[{g:'Variant',k:'mode',l:'Question',h:'What you have to name',v:[['ink','Ink colour'],['word','Word meaning'],['mixed','Mixed']],def:'ink'},
 {g:'Variant',k:'colors',l:'Colours',v:[[4,'4'],[6,'6']],def:4},
 {g:'Settings',k:'time',l:'Time',v:[[30,'30 s'],[60,'60 s'],[90,'90 s']],def:60},
 {g:'Settings',k:'wrong',l:'Wrong answers',v:[['minus','Lose a point'],['time','Lose 3 s'],['end','Sudden death']],def:'minus'}],
 key:function(s){return s.mode+' '+s.colors+'c '+s.time+' '+s.wrong},fmt:function(v){return v+' pts'},
 how:'<p>A colour name appears, usually printed in a different colour. In <b>Ink colour</b> tap the colour the word is printed in. In <b>Word meaning</b> tap the colour the word <i>says</i>. <b>Mixed</b> tells you which to answer each time.</p><p>Each right answer scores a point, and a streak of 5 adds bonus points. Wrong answers cost a point, 3 seconds, or end the run, depending on your setting.</p>',start:start,act:act};
function start(){P={s:0,left:ST.time*1000,streak:0,best:0,w:0,q:null};next();loop(function(dt){P.left-=dt;if(P.left<=0){P.left=0;hud();fin('Time!');return}hud()})}
function hud(){K_hud([['Score',P.s],['Time',Math.ceil(P.left/1000)+'s'],['Streak',P.streak]])}
function next(){var n=ST.colors,w=R(n),i=Math.random()<.2?w:(w+1+R(n-1))%n,t=ST.mode==='mixed'?(Math.random()<.5?'ink':'word'):ST.mode;P.q={w:w,i:i,t:t};render()}
function render(){var q=P.q,n=ST.colors,h='<div id="kmsg">'+(ST.mode==='mixed'?(q.t==='ink'?'Tap the INK colour':'Tap what the WORD says'):'')+'</div><div style="font-size:'+(NM[q.w].length>5?56:68)+'px;font-weight:900;color:'+HX[q.i]+';text-shadow:0 3px 0 #0006;margin:8px 0 14px;letter-spacing:.04em;min-height:84px;display:flex;align-items:center">'+NM[q.w]+'</div><div class="kp" style="grid-template-columns:repeat('+(n===4?2:3)+',1fr);max-width:380px">';
  for(var c=0;c<n;c++){var sw=(q.t==='word'||ST.mode==='mixed')?'<i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+HX[c]+';margin-right:7px;vertical-align:-1px"></i>':'';h+='<button data-a="p" data-c="'+c+'" style="height:58px;font-size:18px">'+(q.t==='word'&&ST.mode==='word'?'<i style="display:inline-block;width:36px;height:36px;border-radius:9px;background:'+HX[c]+'"></i>':sw+NM[c])+'</button>'}
  K_set(h+'</div>');hud();K_ctl([])}
function act(d){if(d.a!=='p'||P.over)return;var q=P.q,ans=q.t==='ink'?q.i:q.w;
  if(+d.c===ans){P.streak++;if(P.streak>P.best)P.best=P.streak;P.s+=1+(P.streak%5===0?2:0);next()}
  else{P.streak=0;P.w++;if(ST.wrong==='end'){fin('Wrong!');return}if(ST.wrong==='minus')P.s=Math.max(0,P.s-1);else P.left-=3000;toast('Oops — it was '+NM[ans]);next()}}
function fin(t){P.over=1;K_end(t,'Score '+P.s+' · '+P.w+' wrong · best streak '+P.best,true,P.s,300,true)}
K_run(G);
