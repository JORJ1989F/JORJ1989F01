function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xround',name:'Rounding',emoji:'🎯',tag:'Round to the nearest ten, hundred or decimal place.',
 opts:[{g:'Variant',k:'t',l:'Round to',v:[['10','Nearest 10'],['100','Nearest 100'],['1000','Nearest 1000'],['d1','1 decimal'],['d2','2 decimals'],['x','Mixed']],def:'10'},{g:'Variant',k:'h',l:'Direction',v:[['n','Nearest'],['u','Always up (ceiling)'],['d','Always down (floor)']],def:'n'},IN()],
 how:'<p>Round as asked. Half-way values round up under Nearest.</p>',
 gen:function(){var t=ST.t==='x'?pick(['10','100','1000','d1','d2']):ST.t,u=t==='10'?10:t==='100'?100:t==='1000'?1000:t==='d1'?.1:.01,x=t[0]==='d'?rd(Math.random()*90+1,t==='d1'?2:3):ri(11,t==='1000'?99999:t==='100'?9999:999),f=ST.h==='n'?Math.round:ST.h==='u'?Math.ceil:Math.floor,a=f(Math.round(x/u*1e6)/1e6)*u;a=rd(a,t==='d1'?1:t==='d2'?2:0);var lbl={'10':'nearest 10','100':'nearest 100','1000':'nearest 1000',d1:'1 decimal place',d2:'2 decimal places'}[t];
  return fin2({p:'Round '+(ST.h==='u'?'UP':ST.h==='d'?'DOWN':'')+' to '+lbl,q:String(x),fs:36},a,3,function(v){return String(rd(v,2))})}});
