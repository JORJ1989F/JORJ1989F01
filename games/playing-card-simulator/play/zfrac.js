function gcd(a,b){return b?gcd(b,a%b):a}
function fr(n,d){var g=gcd(n,d);return (n/g)+'/'+(d/g)}
QG({id:'zfrac',name:'Fraction Sums',emoji:'🍕',tag:'Simplify and add fractions.',
 opts:[{g:'Variant',k:'t',l:'Task',v:[['s','Simplify'],['a','Add'],['m','Multiply'],['x','Mixed']],def:'s'},{g:'Board',k:'d',l:'Largest denominator',v:[[6,'6'],[10,'10'],[12,'12']],def:10},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Pick the answer written in lowest terms.</p>',
 gen:function(){var t=ST.t==='x'?pick(['s','a','m']):ST.t,D=ST.d,a,q,p;
  if(t==='s'){var d=ri(2,D),n=ri(1,d-1),k=ri(2,5);if(gcd(n,d)>1)n=1;a=fr(n,d);q=(n*k)+'/'+(d*k);p='Simplify'}
  else{var d1=ri(2,D),d2=ri(2,D),n1=ri(1,d1-1),n2=ri(1,d2-1);if(t==='a'){a=fr(n1*d2+n2*d1,d1*d2);q=n1+'/'+d1+' + '+n2+'/'+d2;p='Add'}else{a=fr(n1*n2,d1*d2);q=n1+'/'+d1+' × '+n2+'/'+d2;p='Multiply'}}
  var as=a.split('/'),an=+as[0],ad=+as[1],o=[a],tt=0;while(o.length<ST.n&&tt<120){tt++;var n3=Math.max(1,an+R(7)-3),d3=Math.max(2,ad+R(7)-3),c=fr(n3,d3);if(o.indexOf(c)<0)o.push(c)}
  return {p:p,q:q,fs:30,o:o,a:a}}});
