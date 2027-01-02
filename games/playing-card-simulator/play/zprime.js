function isP(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i===0)return false;return true}
QG({id:'zprime',name:'Prime Time',emoji:'🔢',tag:'Spot primes and composites.',
 opts:[{g:'Variant',k:'t',l:'Question',v:[['y','Is it prime?'],['w','Which is prime?'],['c','Which is NOT prime?'],['n','Next prime']],def:'y'},{g:'Board',k:'m',l:'Range',v:[[30,'to 30'],[100,'to 100'],[500,'to 500'],[2000,'to 2000']],def:100}],
 how:'<p>A prime has exactly two divisors: 1 and itself. 1 is not prime.</p>',
 gen:function(){var M=ST.m,t=ST.t,n;
  if(t==='y'){n=ri(2,M);return {p:'Is it prime?',q:String(n),fs:52,o:['Prime','Not prime'],a:isP(n)?'Prime':'Not prime',keep:1,cols:2}}
  if(t==='n'){n=ri(2,M);var x=n+1;while(!isP(x))x++;return {p:'Smallest prime greater than '+n,q:String(n),fs:44,o:nopts(x,4,6,String).map(function(s,i){return s}),a:String(x)}}
  var want=t==='w',o=[],g=0;var corr;do{corr=ri(2,M)}while(isP(corr)!==want);o=[String(corr)];while(o.length<4&&g<200){g++;var v=ri(2,M);if(isP(v)===!want&&o.indexOf(String(v))<0)o.push(String(v))}
  return {p:want?'Which number is prime?':'Which number is NOT prime?',q:'🔢',o:o,a:String(corr),cols:2}}});
