MG({id:'mstream',name:'Stream Count',emoji:'🌊',tag:'Count how often the target appears.',
 opts:[{g:'Variant',k:'k',l:'Stream of',v:[['e','Emoji'],['l','Letters'],['d','Digits']],def:'e'},{g:'Board',k:'n',l:'Different symbols',v:[[3,'3'],[4,'4'],[5,'5']],def:3},{g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}],
 how:'<p>A stream of symbols flashes by. Count how many times the target symbol appeared.</p>',
 gen:function(L){var pool=ST.k==='e'?EM.all:ST.k==='l'?'ABCDEFGHJKLMNPRSTUWXYZ'.split(''):'123456789'.split(''),set=sample(pool,ST.n),n=Math.min(24,6+L*2),s=[],i;for(i=0;i<n;i++)s.push(pick(set));var tg=set[0],cnt=s.filter(function(x){return x===tg}).length;if(cnt===0){s[R(n)]=tg;cnt=1}
  var q={stream:s,each:700,p:'How many '+tg+' ?',q:'<span style="font-size:44px">'+tg+'</span>',sp:'Count '+tg};
  if(ST.in==='t'){q.t='num';q.a=cnt}else{var o=[cnt],t=0;while(o.length<4&&t<50){t++;var v=cnt+R(5)-2;if(v>=0&&o.indexOf(v)<0)o.push(v)}q.t='opt';q.o=o.map(String);q.a=String(cnt);q.cols=4}return q}});
