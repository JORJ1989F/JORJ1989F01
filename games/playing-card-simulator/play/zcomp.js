QG({id:'zcomp',name:'Compass Turns',emoji:'🧭',tag:'Which way are you facing after the turns?',
 opts:[{g:'Board',k:'d',l:'Directions',v:[[4,'4 (N E S W)'],[8,'8 (with diagonals)']],def:4},{g:'Board',k:'t',l:'Turns',v:[[1,'1 turn'],[2,'2 turns'],[3,'3 turns']],def:2},{g:'Variant',k:'s',l:'Turn size',v:[['q','Quarter (90°)'],['m','Mixed 45°/90°'],['f','Eighth (45°)']],def:'q'}],
 how:'<p>You start facing the direction shown. Follow every turn, left (anticlockwise) or right (clockwise), and choose where you end up. With 4 directions only 90° turns are used.</p>',
 gen:function(){var D4=['North','East','South','West'],D8=['North','North-East','East','South-East','South','South-West','West','North-West'],n=ST.d,L=n===8?D8:D4,k=n===8?8:4,i=R(k),pos=i,steps=[],j;
  for(j=0;j<ST.t;j++){var big=n===4||ST.s==='q'?1:ST.s==='f'?0:R(2),sz=n===4?1:big?2:1,dir=R(2)?1:-1;pos=((pos+dir*sz)%k+k)%k;steps.push((dir>0?'right ':'left ')+(n===4?'90°':sz*45+'°'))}
  return {p:'You face '+L[i]+'. Then turn:',q:steps.join(', then '),fs:20,h:60,o:L.slice(),a:L[pos],keep:1,cols:2,oh:46}}});
