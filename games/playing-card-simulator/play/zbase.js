function bs(n,b,w){var s=n.toString(b).toUpperCase();while(s.length<w)s='0'+s;return s}
QG({id:'zbase',name:'Number Bases',emoji:'💻',tag:'Binary, octal and hex conversions.',
 opts:[{g:'Variant',k:'b',l:'Base',v:[[2,'Binary'],[8,'Octal'],[16,'Hex']],def:2},{g:'Variant',k:'d',l:'Direction',v:[['f','Base → decimal'],['t','Decimal → base'],['x','Mixed']],def:'f'},{g:'Board',k:'bits',l:'Size',v:[[3,'3 bits (0–7)'],[4,'4 bits (0–15)'],[6,'6 bits (0–63)'],[8,'8 bits (0–255)']],def:4}],
 how:'<p>Convert between decimal and the chosen base. Size sets the largest value (2^bits − 1).</p>',
 gen:function(){var mx=Math.pow(2,ST.bits)-1,n=ri(1,mx),d=ST.d==='x'?pick(['f','t']):ST.d,b=ST.b,w=b===2?ST.bits:1,s=bs(n,b,w);
  if(d==='f')return {p:'Decimal value of the '+['','','binary','','','','','','octal','','','','','','','','hex'][b]+' number',q:s,o:nopts(n,4,Math.max(2,Math.floor(mx/6)),String),a:String(n)};
  var o=uniq(nopts(n,4,Math.max(2,Math.floor(mx/6)),function(x){return bs(Math.max(0,x),b,w)}));return {p:'Write '+n+' in '+['','','binary','','','','','','octal','','','','','','','','hex'][b],q:String(n),o:o,a:s}}});
