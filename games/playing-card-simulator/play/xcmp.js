function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xcmp',name:'Compare Sizes',emoji:'⚖️',tag:'Which number is bigger — or smaller?',
 opts:[{g:'Variant',k:'k',l:'Numbers',v:[['f','Fractions'],['d','Decimals'],['m','Fractions & decimals'],['i','Integers']],def:'d'},{g:'Variant',k:'w',l:'Find the',v:[['b','Biggest'],['s','Smallest'],['x','Either']],def:'b'},{g:'Board',k:'n',l:'Choices',v:[[2,'2'],[3,'3'],[4,'4']],def:3}],
 how:'<p>Pick the biggest or smallest value. Fractions are shown as a/b.</p>',
 gen:function(){var items=[],t=0,w=ST.w==='x'?pick(['b','s']):ST.w;while(items.length<ST.n&&t<100){t++;var k=ST.k==='m'?pick(['f','d']):ST.k,it;if(k==='f'){var d=ri(2,12),n=ri(1,d*2-1);it={s:n+'/'+d,v:n/d}}else if(k==='d'){var v=ri(10,990)/100;it={s:String(v),v:v}}else{var v2=ri(-50,50);it={s:String(v2),v:v2}}if(items.every(function(x){return Math.abs(x.v-it.v)>.004}))items.push(it)}
  var best=items.slice().sort(function(a,b){return w==='b'?b.v-a.v:a.v-b.v})[0];return {p:'Which is the '+(w==='b'?'BIGGEST':'SMALLEST')+'?',q:'⚖️',o:items.map(function(x){return x.s}),a:best.s,keep:0,cols:ST.n===4?2:ST.n,ofs:26}}});
