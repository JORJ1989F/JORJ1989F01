var P=null;
var G={id:'wwheel',name:'Phrase Wheel',emoji:'🎡',tag:'Spin, pick letters and solve the hidden saying to bank the cash.',
 opts:[{g:'Variant',k:'rounds',l:'Rounds',v:[[1,'1'],[3,'3'],[5,'5']],def:3},
 {g:'Variant',k:'wheel',l:'Wheel',v:[['easy','Friendly'],['normal','Classic'],['hard','Risky']],def:'normal'},
 {g:'Settings',k:'vcost',l:'Vowel cost',v:[[0,'Free'],[150,'$150'],[250,'$250'],[500,'$500']],def:250},
 {g:'Settings',k:'strikes',l:'Strikes per round',v:[[2,'2'],[3,'3'],[5,'5']],def:3},
 {g:'Settings',k:'len',l:'Phrase length',v:[['any','Any'],['short','Short'],['long','Long']],def:'any'}],
 key:function(s){return s.rounds+' '+s.wheel+' '+s.vcost+' '+s.strikes+' '+s.len},fmt:function(v){return '$'+v},
 how:'<p>Tap <b>Spin</b>, then pick a consonant: you earn the wedge value for every copy in the phrase. A miss is a strike. <b>Bankrupt</b> wipes the round cash. Buy a vowel with the Vowel button, or tap <b>Solve</b> and type the whole phrase (a wrong answer ends the round).</p><p>Solving banks your round cash plus a $500 bonus. Too many strikes forfeits the round.</p>',start:start,act:act};
var WV={easy:[200,300,400,500,600,800,1000,'BANKRUPT'],normal:[150,200,300,400,500,600,800,1000,'BANKRUPT','BANKRUPT','x2'],hard:[100,200,300,500,800,1500,'BANKRUPT','BANKRUPT','BANKRUPT','x2']};
function start(){P={r:0,bank:0,over:0};physKey(function(k){act({a:'k',v:k})});nr()}
function nr(){var a=ST.len==='short'?[0,26]:ST.len==='long'?[36,90]:[0,90];P.ph=phr(a[0]||1,a[1]);P.r++;P.g={};P.cash=0;P.st=0;P.mode='spin';P.val=null;P.sv='';P.msg='Spin the wheel!';draw()}
function mask(){return P.ph.split('').map(function(c){return c===' '?' ':(P.g[c]||P.mode==='solve'&&P.sv.length?c:'_')})}
function draw(){var T=$('table'),words=P.ph.split(' '),mx=Math.max.apply(null,words.map(function(w){return w.length})),rowsEst=Math.ceil(P.ph.length/Math.max(4,Math.floor((T.clientWidth-16)/32))),sz=Math.max(18,Math.min(36,Math.floor((T.clientWidth-16)/Math.max(mx,6))-4)),h='<div id="kmsg" class="tc" style="margin:4px 0;min-height:20px">'+P.msg+'</div>',st={},sp=0;
 h+='<div class="wlist" style="gap:8px 12px;margin:6px 0">';
 var si=0;words.forEach(function(w){h+='<div style="display:flex;gap:3px">';w.split('').forEach(function(c){var show=P.g[c]||P.over,ty=P.mode==='solve'&&!P.g[c];var ch=show?c:(ty&&P.sv[si]?P.sv[si]:'');if(!show&&ty)si++;h+=tl(ch,sz,show?'f':(ty&&ch?'s':''),'',(!show&&!ch?'background:rgba(255,255,255,.14)':''))});h+='</div>'});
 h+='</div><div class="tc" style="margin:6px 0"><div class="chip" style="font-size:18px;background:'+(P.val==='BANKRUPT'?'#a52a24':'rgba(255,215,94,.25)')+'">'+(P.val==null?'Wheel: —':'Wheel: '+(typeof P.val==='number'?'$'+P.val:P.val))+'</div></div>';
 for(var c in P.g)st[c]=P.ph.indexOf(c)>=0?'g':'x';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd(st,{enter:P.mode==='solve'?'✔':'⏎'})+'</div>');
 K_hud([['Round',P.r+'/'+ST.rounds],['Round $','$'+P.cash],['Bank','$'+P.bank]]);
 K_ctl([['spin','🎡','Spin',P.mode!=='spin'],['vow','🅰️','Vowel',P.mode==='solve'||P.cash<ST.vcost||P.mode==='spinning'],['solve','🧩',P.mode==='solve'?'Cancel':'Solve',P.mode==='spinning']].concat([]))}
function act(d){if(P.over||K.busy)return;
 if(d.a==='spin'){if(P.mode!=='spin')return;var W=WV[ST.wheel],n=0;P.mode='spinning';var iv=setInterval(function(){P.val=pick(W);n++;if(n>9){clearInterval(iv);land(P.val)}else draw()},70);draw();return}
 if(d.a==='vow'){if(P.cash<ST.vcost)return;P.mode='vow';P.msg='Pick a vowel'+(ST.vcost?' (−$'+ST.vcost+')':'');draw();return}
 if(d.a==='solve'){if(P.mode==='solve'){P.mode='spin';P.sv='';P.msg='Spin the wheel!'}else{P.mode='solve';P.sv='';P.msg='Type the phrase, then ✔'}draw();return}
 if(d.a!=='k')return;var v=d.v;
 if(P.mode==='solve'){var need=P.ph.split('').filter(function(c){return c!==' '&&!P.g[c]}).length;
  if(v==='back'){P.sv=P.sv.slice(0,-1);draw()}
  else if(v==='enter'){if(P.sv.length<need){toast('Fill every blank');return}var i=0,full=P.ph.split('').map(function(c){return c===' '||P.g[c]?c:P.sv[i++]}).join('');if(full===P.ph)solved();else{P.msg='Wrong! Round lost';fail()}}
  else if(P.sv.length<need){P.sv+=v;draw()}return}
 if(v==='enter'||v==='back')return;
 if(P.g[v])return;
 var vow='aeiou'.indexOf(v)>=0;
 if(P.mode==='spin'||P.mode==='spinning'){toast('Spin the wheel first');return}
 if(P.mode==='cons'&&vow){toast('Pick a consonant (or buy a vowel)');return}
 if(P.mode==='vow'&&!vow){toast('Pick a vowel');return}
 var n=P.ph.split('').filter(function(c){return c===v}).length;P.g[v]=1;
 if(P.mode==='vow'){P.cash-=ST.vcost;P.msg=n?n+' × '+v.toUpperCase()+'!':'No '+v.toUpperCase();if(!n)P.st++}
 else{if(n){var m=typeof P.val==='number'?P.val:200;P.cash+=m*n;if(P.val==='x2'){P.cash*=2}P.msg=n+' × '+v.toUpperCase()+(P.val==='x2'?' — cash doubled!':' — +$'+m*n)}else{P.st++;P.msg='No '+v.toUpperCase()+' — strike '+P.st+'/'+ST.strikes}}
 P.mode='spin';P.val=null;
 if(P.ph.split('').every(function(c){return c===' '||P.g[c]})){solved();return}
 if(P.st>=ST.strikes){P.msg='Out of strikes';fail();return}
 draw()}
function land(v){if(v==='BANKRUPT'){P.cash=0;P.msg='BANKRUPT! Round cash gone';P.mode='spin';draw();return}P.mode='cons';P.msg=(v==='x2'?'Double! Pick a consonant':'$'+v+' — pick a consonant');draw()}
function solved(){var b=P.cash+500;P.bank+=b;P.over=1;P.mode='spin';draw();K_msg('Solved! +$'+b);setTimeout(function(){P.over=0;if(P.r>=ST.rounds){P.over=1;K_end('Game over','Bank: $'+P.bank,true,P.bank,300)}else{toast('Round '+(P.r+1));nr()}},1500)}
function fail(){P.cash=0;P.over=1;P.mode='spin';draw();setTimeout(function(){P.over=0;if(P.r>=ST.rounds){P.over=1;K_end('Game over','The phrase was “'+P.ph+'”<br>Bank: $'+P.bank,P.bank>0,P.bank,300,true)}else{toast('Phrase was: '+P.ph);nr()}},1700)}
K_run(G);
