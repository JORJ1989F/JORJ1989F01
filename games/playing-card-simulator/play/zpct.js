QG({id:'zpct',name:'Percent Pro',emoji:'💯',tag:'Percentages, discounts and tips.',
 opts:[{g:'Variant',k:'t',l:'Type',v:[['p','X% of N'],['d','Sale price'],['t','Tip'],['i','Increase'],['x','Mixed']],def:'p'},{g:'Board',k:'r',l:'Percent set',v:[['e','10, 20, 25, 50'],['m','5s and 10s'],['h','Any 1–99']],def:'e'},{g:'Variant',k:'in',l:'Answer by',v:[['t','Typing'],['c','Choices']],def:'t'}],
 how:'<p>Work out the answer. <b>Sale price</b>: price after the discount. <b>Tip</b>: the tip amount only. <b>Increase</b>: the new value. Answers are whole numbers or have at most 2 decimals.</p>',
 gen:function(){var ps=ST.r==='e'?[10,20,25,50]:ST.r==='m'?[5,10,15,20,30,40,60,70,75,80,90]:null,pc=ps?pick(ps):ri(1,99),t=ST.t==='x'?pick(['p','d','t','i']):ST.t,step=ST.r==='h'?20:ps.indexOf(5)>=0||ps.indexOf(15)>=0?20:20,base=ri(2,50)*(pc%4===0||pc===50?25:20),a,q,p;
  if(ST.r==='h'){var g=pc%2===0?50:100;base=ri(1,20)*(pc%5===0?20:100);if(pc%4===0)base=ri(1,20)*25}
  a=Math.round(base*pc)/100;
  if(t==='p'){p='Find the percentage';q=pc+'% of '+base}else if(t==='d'){p='Price after discount';q=pc+'% off $'+base;a=Math.round((base-a)*100)/100}else if(t==='t'){p='Tip amount';q=pc+'% tip on $'+base}else{p='New value';q=base+' increased by '+pc+'%';a=Math.round((base+a)*100)/100}
  var R2={p:p,q:q,fs:28};if(ST.in==='t'){R2.typed='num';R2.a=a;R2.show=a;R2.tol=.006;return R2}
  R2.o=uniq(nopts(a,4,Math.max(2,Math.round(a/6)),function(x){return String(Math.round(x*100)/100)}));R2.a=String(a);return R2}});
