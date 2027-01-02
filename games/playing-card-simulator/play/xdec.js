function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xdec',name:'Decimal Math',emoji:'🔟',tag:'Add, subtract and multiply decimals.',
 opts:[{g:'Variant',k:'t',l:'Operation',v:[['a','Add'],['s','Subtract'],['m','Multiply by whole number'],['x','Mixed']],def:'a'},{g:'Board',k:'p',l:'Decimal places',v:[[1,'1'],[2,'2']],def:1},IN()],
 how:'<p>Work with decimals carefully — line up the decimal points.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','s','m']):ST.t,p=ST.p,sc=Math.pow(10,p),a=ri(10,200)/sc*ri(1,5),b=ri(10,200)/sc*ri(1,3);a=rd(a,p);b=rd(b,p);var f=function(v){return String(rd(v,3))};
  if(t==='a')return fin2({p:'Add',q:f(a)+' + '+f(b),fs:30},rd(a+b,p),3,function(v){return f(rd(v,p+1))});
  if(t==='s'){if(b>a){var x=a;a=b;b=x}return fin2({p:'Subtract',q:f(a)+' − '+f(b),fs:30},rd(a-b,p),3,function(v){return f(rd(v,p+1))})}
  var k=ri(2,9);return fin2({p:'Multiply',q:f(a)+' × '+k,fs:30},rd(a*k,p),3,function(v){return f(rd(v,p+1))})}});
