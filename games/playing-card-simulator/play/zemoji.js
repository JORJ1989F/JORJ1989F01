QG({id:'zemoji',name:'Emoji Riddles',emoji:'🤔',tag:'Decode the emoji into a phrase or word.',
 opts:[{g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Each riddle is a few emoji standing for a phrase. Choose it, or type it (letters and spaces; typing is case-insensitive and ignores spaces in the check).</p>',
 gen:function(){var r=pick(EMR);
  if(ST.in==='c')return {p:'What does it mean?',q:r.e,fs:56,h:70,o:mix(r.a,EMR.map(function(x){return x.a}),ST.n),a:r.a,ofs:16};
  var z=r.a.replace(/ /g,'');return {p:'Type the answer (letters only)',q:r.e,fs:56,h:70,typed:'text',a:z,show:r.a,acc:function(s){return s.replace(/ /g,'')===z}}}});
