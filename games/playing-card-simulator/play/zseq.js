QG({id:'zseq',name:'Sequence Solver',emoji:'🧩',tag:'Find the next number in the pattern.',
 opts:[{g:'Variant',k:'t',l:'Pattern',v:[['a','Arithmetic'],['g','Geometric'],['s','Squares & cubes'],['f','Fibonacci-like'],['x','Mixed']],def:'a'},{g:'Board',k:'n',l:'Terms shown',v:[[4,'4'],[5,'5'],[6,'6']],def:5},{g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}],
 how:'<p>Work out the rule and find the next number in the sequence.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','g','s','f']):ST.t,n=ST.n,s=[],i;
  if(t==='a'){var a=ri(-5,20),d=pick([2,3,4,5,6,7,8,9,-2,-3,-4]);for(i=0;i<=n;i++)s.push(a+d*i)}
  else if(t==='g'){var a2=ri(1,5),r=pick([2,3,2,3,4]);for(i=0;i<=n;i++)s.push(a2*Math.pow(r,i))}
  else if(t==='s'){var k=ri(1,6),c=Math.random()<.3;for(i=0;i<=n;i++)s.push(c?Math.pow(k+i,3):Math.pow(k+i,2))}
  else{var x=ri(1,4),y=ri(2,6);s=[x,y];for(i=2;i<=n;i++)s.push(s[i-1]+s[i-2])}
  var a3=s[n],shown=s.slice(0,n).join(', ')+', ?';
  if(ST.in==='t')return {p:'What comes next?',q:shown,fs:24,typed:'num',a:a3,show:a3};
  return {p:'What comes next?',q:shown,fs:24,o:nopts(a3,4,Math.max(3,Math.round(Math.abs(a3)/5)),String),a:String(a3)}}});
