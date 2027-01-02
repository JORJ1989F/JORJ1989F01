function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
function fcs(n){var r=[];for(var i=1;i<=n;i++)if(n%i===0)r.push(i);return r}
QG({id:'xfact',name:'Factors & Multiples',emoji:'🔑',tag:'Factors, multiples and factor counts.',
 opts:[{g:'Variant',k:'t',l:'Question',v:[['f','Which is a factor?'],['m','Which is a multiple?'],['n','Not a factor?'],['c','How many factors?'],['x','Mixed']],def:'f'},{g:'Board',k:'m',l:'Number up to',v:[[24,'24'],[60,'60'],[100,'100']],def:60}],
 how:'<p>A factor divides a number exactly. A multiple is in the times table of the number.</p>',
 gen:function(){var t=ST.t==='x'?pick(['f','m','n','c']):ST.t,n=ri(8,ST.m),f=fcs(n),tz=0;while(f.length<5&&tz<100){n=ri(8,ST.m);f=fcs(n);tz++}
  if(t==='c')return {p:'How many factors does '+n+' have (including 1 and itself)?',q:String(n),fs:44,o:uniq(nopts(f.length,4,2,String)),a:String(f.length),cols:4};
  if(t==='m'){var k=ri(2,12),mu=k*ri(2,12),non=[];while(non.length<3){var v=ri(10,150);if(v%k&&non.indexOf(v)<0)non.push(v)}return {p:'Which is a multiple of '+k+'?',q:String(k),fs:44,o:shuf([String(mu)].concat(non.map(String))),a:String(mu),keep:1,cols:2}}
  var nf=[],tt=0;while(nf.length<3&&tt<200){tt++;var v2=ri(2,ST.m+10);if(n%v2&&nf.indexOf(v2)<0)nf.push(v2)}var fa=f.filter(function(x){return x>1&&x<n});
  if(t==='f'){var ok=String(pick(fa));return {p:'Which is a factor of '+n+'?',q:String(n),fs:44,o:[ok].concat(nf.map(String)),a:ok,cols:2}}
  return {p:'Which is NOT a factor of '+n+'?',q:String(n),fs:44,o:shuf(fa.slice()).slice(0,3).map(String).concat([String(nf[0])]),a:String(nf[0]),cols:2}}});
