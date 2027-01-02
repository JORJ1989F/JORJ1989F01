QG({id:'zanim',name:'Animal Class',emoji:'🦁',tag:'Mammal, bird, reptile, fish, insect or amphibian?',
 opts:[{g:'Board',k:'n',l:'Classes',v:[[2,'Mammal / Bird'],[4,'4 classes'],[6,'All 6']],def:4},{g:'Variant',k:'w',l:'Show',v:[['e','Emoji'],['n','Name'],['b','Both']],def:'e'}],
 how:'<p>Which animal class does it belong to? Mammals are warm-blooded with fur; birds have feathers; reptiles have dry scales; amphibians live in water and on land; fish breathe with gills; insects have six legs.</p>',
 gen:function(){var ks=ST.n===2?['Mammal','Bird']:ST.n===4?['Mammal','Bird','Reptile','Fish']:['Mammal','Bird','Reptile','Fish','Insect','Amphibian'],p=ANI.filter(function(x){return ks.indexOf(x.c)>=0}),a=pick(p);
  return {p:'Which class?',q:(ST.w!=='n'?a.e:'')+(ST.w==='b'?'<div style="font-size:20px">':ST.w==='n'?'<div style="font-size:34px">':'')+(ST.w!=='e'?a.n:'')+(ST.w!=='e'?'</div>':''),fs:ST.w==='n'?30:72,h:90,o:ks.slice(),a:a.c,keep:1,cols:2}}});
