var UN={len:[['km','m',1000],['m','cm',100],['cm','mm',10],['m','mm',1000],['mi','ft',5280],['yd','ft',3],['ft','in',12]],mass:[['kg','g',1000],['g','mg',1000],['lb','oz',16],['t','kg',1000]],vol:[['l','ml',1000],['gal','qt',4],['qt','pt',2],['cup','fl oz',8]],tmp:[]};
QG({id:'zunit',name:'Unit Convert',emoji:'📏',tag:'Type the converted value.',
 opts:[{g:'Variant',k:'c',l:'Units',v:[['len','Length'],['mass','Mass'],['vol','Volume'],['tmp','Temperature'],['x','Mixed']],def:'len'},{g:'Board',k:'m',l:'Difficulty',v:[['e','Easy (whole numbers)'],['h','Hard (decimals)']],def:'e'}],
 how:'<p>Convert and type the answer with the keypad. Hard mode allows decimals and reverse conversions. Temperature: °C ↔ °F (answers rounded to a whole degree).</p>',
 gen:function(){var c=ST.c==='x'?pick(['len','mass','vol','tmp']):ST.c;
  if(c==='tmp'){if(Math.random()<.5){var C=ri(-10,40)*(ST.m==='e'?(1):1);var C5=ST.m==='e'?Math.round(C/5)*5:C;var F=Math.round(C5*9/5+32);return {p:'Convert to °F (nearest degree)',q:C5+' °C',typed:'num',a:F,show:F,tol:ST.m==='e'?0.5:0.5}}var F2=ri(14,104);if(ST.m==='e')F2=Math.round(F2/9)*9+5;var C2=Math.round((F2-32)*5/9);return {p:'Convert to °C (nearest degree)',q:F2+' °F',typed:'num',a:C2,show:C2,tol:.5}}
  var u=pick(UN[c]),rev=ST.m==='h'&&Math.random()<.5,f=u[2],n=ST.m==='e'?ri(1,12):ri(1,40)/(Math.random()<.5?10:1);
  if(!rev){var a=Math.round(n*f*1e4)/1e4;return {p:'Convert to '+u[1],q:n+' '+u[0],typed:'num',a:a,show:a,tol:1e-6}}
  var m2=ST.m==='h'?ri(1,50)*f/10:n*f;m2=Math.round(m2*100)/100;var a3=Math.round(m2/f*1e4)/1e4;return {p:'Convert to '+u[0]+' (up to 4 decimals)',q:m2+' '+u[1],typed:'num',a:a3,show:a3,tol:.0006}}});
