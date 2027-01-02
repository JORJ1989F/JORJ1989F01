function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xplace',name:'Place Value',emoji:'🏷️',tag:'Digits, places and values.',
 opts:[{g:'Board',k:'d',l:'Digits',v:[[3,'3'],[4,'4'],[5,'5'],[6,'6']],def:4},{g:'Variant',k:'t',l:'Question',v:[['v','Value of the digit'],['p','Which place?'],['x','Mixed']],def:'v'},{g:'Variant',k:'dc',l:'Decimals',v:[['n','Whole numbers'],['y','With decimals']],def:'n'}],
 how:'<p>Name the place of a highlighted digit, or give its value.</p>',
 gen:function(){var n=ST.d,ds=[],i;for(i=0;i<n;i++)ds.push(i?R(10):ri(1,9));var dec=ST.dc==='y'?Math.min(3,n-1):0,names=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands'],dn=['tenths','hundredths','thousandths'];
  var k=R(n),pw=n-1-k-dec,t=ST.t==='x'?pick(['v','p']):ST.t;while(ds[k]===0&&t==='v'){k=R(n);pw=n-1-k-dec}
  var str=ds.map(function(d,j){var s=(j===n-dec&&dec?'.':'')+d;return j===k?'<span style="color:#ffd75e;text-decoration:underline">'+s+'</span>':s}).join(''),
  nm=function(p){return p>=0?names[p]:dn[-p-1]},val=function(p,d){return p>=0?String(d*Math.pow(10,p)):String(rd(d*Math.pow(10,p),3))};
  if(t==='p'){var pool=[];for(i=-dec;i<n-dec;i++)pool.push(nm(i));return {p:'Which place is the highlighted digit in?',q:'<div>'+str+'</div>',fs:36,o:mix(nm(pw),pool,4),a:nm(pw)}}
  var cand=[];for(i=0;i<n;i++)if(ds[i])cand.push(val(n-1-i-dec,ds[i]));cand.push(val(pw+1,ds[k]),val(pw-1,ds[k]));return {p:'What is the value of the highlighted digit?',q:'<div>'+str+'</div>',fs:36,o:mix(val(pw,ds[k]),cand,4),a:val(pw,ds[k])}}});
