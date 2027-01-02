function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xspeed',name:'Speed Distance Time',emoji:'🚗',tag:'The SDT triangle in action.',
 opts:[{g:'Variant',k:'t',l:'Find',v:[['s','Speed'],['d','Distance'],['m','Time'],['x','Mixed']],def:'d'},{g:'Variant',k:'u',l:'Units',v:[['k','km & km/h'],['m','miles & mph']],def:'k'},IN()],
 how:'<p>distance = speed × time. Times are in hours (decimals like 1.5 allowed).</p>',
 gen:function(){var t=ST.t==='x'?pick(['s','d','m']):ST.t,sp=ri(2,16)*5,tm=pick([1,2,3,4,1.5,2.5]),d=sp*tm,u=ST.u==='k'?['km','km/h']:['miles','mph'];
  if(t==='d')return fin2({p:'Distance travelled ('+u[0]+')',q:'🚗 '+sp+' '+u[1]+' for '+tm+' h',fs:24},d,Math.max(5,Math.round(d/8)));
  if(t==='s')return fin2({p:'Speed ('+u[1]+')',q:'🚗 '+d+' '+u[0]+' in '+tm+' h',fs:24},sp,Math.max(5,Math.round(sp/6)));
  return fin2({p:'Time (hours)',q:'🚗 '+d+' '+u[0]+' at '+sp+' '+u[1],fs:24},tm,1,function(v){return String(rd(v,1))})}});
