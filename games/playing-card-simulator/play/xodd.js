function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
function isPr(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i===0)return false;return true}
QG({id:'xodd',name:'Odd Number Out',emoji:'🧩',tag:'Which number does not belong?',
 opts:[{g:'Variant',k:'r',l:'Rule',v:[['e','Even / odd'],['p','Prime / not prime'],['s','Square / not square'],['m','Multiple of k'],['x','Mixed']],def:'x'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[5,'5']],def:4},{g:'Board',k:'z',l:'Range',v:[[30,'to 30'],[100,'to 100'],[400,'to 400']],def:100}],
 how:'<p>All but one number follow a rule — pick the odd one out.</p>',
 gen:function(){var r=ST.r==='x'?pick(['e','p','s','m']):ST.r,Z=ST.z,n=ST.n,good=function(){return 0},k=ri(3,9),test={e:function(x){return x%2===0},p:isPr,s:function(x){var q=Math.round(Math.sqrt(x));return q*q===x},m:function(x){return x%k===0}}[r],inn=[],t=0,odd=null,flip=R(2)===1,f=function(x){return flip?!test(x):test(x)};
  while(inn.length<n-1&&t<2000){t++;var v=ri(2,Z);if(f(v)&&inn.indexOf(v)<0)inn.push(v)}t=0;while(odd===null&&t<2000){t++;var v2=ri(2,Z);if(!f(v2)&&inn.indexOf(v2)<0)odd=v2}if(inn.length<n-1||odd===null)return null;
  var all=shuf(inn.concat([odd]).map(String));return {p:'Odd one out',q:'🧩',o:all,a:String(odd),cols:n===3?3:n===4?2:3,ofs:30,keep:1}}});
