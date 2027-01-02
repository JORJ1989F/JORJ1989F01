QG({id:'znato',name:'NATO Alphabet',emoji:'🎖️',tag:'Alfa, Bravo, Charlie…',
 opts:[{g:'Variant',k:'d',l:'Direction',v:[['l','Letter → word'],['w','Word → letter'],['x','Mixed']],def:'l'},{g:'Board',k:'r',l:'Letters',v:[['a','A–M'],['n','N–Z'],['z','A–Z']],def:'z'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Match each letter with its NATO phonetic word.</p>',
 gen:function(){var lo=ST.r==='n'?13:0,hi=ST.r==='a'?12:25,i=ri(lo,hi),L=String.fromCharCode(65+i),w=NATO[i],d=ST.d==='x'?pick(['l','w']):ST.d;
  if(d==='l')return {p:'Phonetic word for…',q:L,fs:64,h:80,o:mix(w,NATO,ST.n),a:w};
  return {p:'Which letter?',q:w,fs:36,o:mix(L,NATO.map(function(x,k){return String.fromCharCode(65+k)}),ST.n),a:L,cols:ST.n===3?3:ST.n===4?4:3}}});
