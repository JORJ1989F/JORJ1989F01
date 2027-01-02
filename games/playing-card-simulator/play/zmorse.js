var MK=Object.keys(MRS);
QG({id:'zmorse',name:'Morse Code',emoji:'📡',tag:'Decode and encode dots and dashes.',
 opts:[{g:'Variant',k:'d',l:'Direction',v:[['d','Morse → letter'],['e','Letter → Morse'],['x','Mixed']],def:'d'},{g:'Board',k:'s',l:'Symbols',v:[['l','Letters'],['n','Digits'],['a','Letters + digits']],def:'l'},{g:'Board',k:'w',l:'Length',v:[[1,'1 symbol'],[2,'2 symbols'],[3,'3 symbols']],def:1}],
 how:'<p>Dots (·) and dashes (−). Decode Morse into the character, or pick the Morse for a character. With several symbols, characters are separated by spaces.</p>',
 gen:function(){var pool=MK.filter(function(k){return ST.s==='a'||(ST.s==='l'?isNaN(k):!isNaN(k))}),n=ST.w,cs=[],i;for(i=0;i<n;i++)cs.push(pick(pool));
  var d=ST.d==='x'?pick(['d','e']):ST.d,mo=function(c){return MRS[c].replace(/\./g,'·').replace(/-/g,'−')},ms=cs.map(mo).join('  '),ls=cs.join('').toUpperCase();
  if(d==='d'){var o=[ls],t=0;while(o.length<4&&t<100){t++;var x=[];for(i=0;i<n;i++)x.push(pick(pool));var s=x.join('').toUpperCase();if(o.indexOf(s)<0)o.push(s)}return {p:'Decode',q:ms,fs:n>1?24:36,o:o,a:ls,cols:2}}
  var o2=[ms],t2=0;while(o2.length<4&&t2<100){t2++;var y=[];for(i=0;i<n;i++)y.push(Math.random()<.5?cs[i]:pick(pool));var s2=y.map(mo).join('  ');if(o2.indexOf(s2)<0)o2.push(s2)}return {p:'Which is the Morse code?',q:ls,fs:44,o:o2,a:ms,cols:n>1?1:2}}});
