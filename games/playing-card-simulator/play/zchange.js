QG({id:'zchange',name:'Make Change',emoji:'💵',tag:'How much change do you get back?',
 opts:[{g:'Board',k:'m',l:'Price up to',v:[[10,'$10'],[20,'$20'],[100,'$100']],def:10},{g:'Variant',k:'c',l:'Cents',v:[['w','Whole dollars'],['q','Quarters'],['a','Any cents']],def:'q'},{g:'Variant',k:'in',l:'Answer by',v:[['t','Typing'],['c','Choices']],def:'t'}],
 how:'<p>You pay with a note; type or pick the change you receive back in dollars (e.g. 3.75).</p>',
 gen:function(){var M=ST.m,pay=M<=10?(Math.random()<.5?5:10):M<=20?pick([10,20]):pick([20,50,100]),tot=ST.c==='w'?ri(1,pay-1)*100:ST.c==='q'?ri(1,pay*4-1)*25:ri(50,pay*100-1);
  if(tot>=pay*100)tot=pay*100-ri(1,4)*25;if(tot<=0)tot=25;if(tot>M*100&&M<pay)tot=Math.min(tot,pay*100-25);
  var ch=(pay*100-tot)/100,a=Math.round(ch*100)/100,fm=function(x){return (Math.round(x*100)/100).toFixed(2)},q='Paid $'+pay+'.00<br>Cost $'+fm(tot/100);
  if(ST.in==='t')return {p:'Change due ($)',q:q,fs:26,h:70,typed:'num',a:a,show:'$'+fm(a),tol:.004};
  return {p:'Change due',q:q,fs:26,h:70,o:uniq(nopts(a,4,Math.max(2,Math.round(a/3)),function(x){return '$'+fm(Math.round(x*4)/4)}).concat([])),a:'$'+fm(a)}}});
