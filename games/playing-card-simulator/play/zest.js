QG({id:'zest',name:'Estimation Station',emoji:'🎯',tag:'Pick the closest answer — no exact maths.',
 opts:[{g:'Variant',k:'t',l:'Operation',v:[['m','Multiply'],['a','Add'],['d','Divide'],['x','Mixed']],def:'m'},{g:'Board',k:'s',l:'Number size',v:[['s','2-digit'],['m','3-digit'],['l','4-digit']],def:'s'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4']],def:3}],
 how:'<p>Choose the option closest to the true result. Round the numbers in your head!</p>',
 gen:function(){var t=ST.t==='x'?pick(['m','a','d']):ST.t,lo=ST.s==='s'?11:ST.s==='m'?101:1001,hi=ST.s==='s'?99:ST.s==='m'?999:9999,a=ri(lo,hi),b=ri(lo,hi),r,q;
  if(t==='m'){r=a*b;q=a+' × '+b}else if(t==='a'){r=a+b;q=a+' + '+b}else{b=ri(Math.max(2,Math.floor(lo/10)),Math.max(9,Math.floor(hi/10)));r=a/b;q=a+' ÷ '+b}
  var ex=Math.round(r*10)/10,o=[Math.round(r)],tt=0,sp=Math.max(2,Math.round(r*.15));while(o.length<ST.n&&tt<100){tt++;var v=Math.round(r)+(R(2)?1:-1)*ri(Math.ceil(sp*.6),sp*2);if(v>0&&o.every(function(x){return Math.abs(x-v)>sp*.4}))o.push(v)}
  return {p:'About how much?',q:q,fs:34,o:o.map(function(x){return String(x)}),a:String(Math.round(r)),show:ex+' (≈'+Math.round(r)+')'}}});
