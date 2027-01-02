function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xavg',name:'Averages',emoji:'📊',tag:'Mean, median, mode and range.',
 opts:[{g:'Variant',k:'t',l:'Find the',v:[['a','Mean'],['d','Median'],['o','Mode'],['r','Range'],['x','Mixed']],def:'a'},{g:'Board',k:'n',l:'Numbers',v:[[3,'3'],[5,'5'],[7,'7']],def:5},{g:'Board',k:'m',l:'Largest value',v:[[10,'10'],[20,'20'],[50,'50']],def:20},IN()],
 how:'<p>Mean = total ÷ count. Median = middle value when sorted. Mode = most common value. Range = largest − smallest. Sets are chosen so mean and median are whole numbers.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','d','o','r']):ST.t,n=ST.n,s,i,tr=0;for(tr=0;tr<200;tr++){s=[];for(i=0;i<n;i++)s.push(ri(1,ST.m));var sm=s.reduce(function(a,b){return a+b},0),sorted=s.slice().sort(function(a,b){return a-b}),cnt={},mx=0,md=null,uni=true;s.forEach(function(x){cnt[x]=(cnt[x]||0)+1;if(cnt[x]>mx){mx=cnt[x];md=x}});Object.keys(cnt).forEach(function(k){if(cnt[k]===mx&&+k!==md)uni=false});
  if(t==='a'&&sm%n===0)return fin2({p:'Mean of',q:s.join(', '),fs:26},sm/n,3);if(t==='d')return fin2({p:'Median of',q:s.join(', '),fs:26},sorted[(n-1)/2],3);if(t==='o'&&mx>1&&uni)return fin2({p:'Mode of',q:s.join(', '),fs:26},md,3);if(t==='r')return fin2({p:'Range of',q:s.join(', '),fs:26},sorted[n-1]-sorted[0],3)}
  return fin2({p:'Range of',q:'3, 9, 4',fs:26},6,3)}});
