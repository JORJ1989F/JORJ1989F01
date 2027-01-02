QG({id:'zclock',name:'Clock Reader',emoji:'🕒',tag:'Read analogue clocks quickly.',
 opts:[{g:'Board',k:'p',l:'Precision',v:[[60,'Hours'],[30,'Half hours'],[15,'Quarter hours'],[5,'5 minutes'],[1,'1 minute']],def:15},{g:'Variant',k:'f',l:'Answer format',v:[['12','12-hour'],['24','24-hour']],def:'12'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Read the time on the analogue clock. The short black hand is the hour, the long red hand the minutes.</p>',
 gen:function(){var h=R(12),m=ST.p===60?0:R(Math.floor(60/ST.p))*ST.p,pm=ST.f==='24'&&Math.random()<.5,hh=ST.f==='24'?(pm?h+12:h):(h||12),f=function(H,M){return pad2(ST.f==='24'?H:(H||12))+':'+pad2(M)};
  var a=f(ST.f==='24'?hh:h,m),o=[a],t=0;while(o.length<ST.n&&t<100){t++;var dh=R(12),dm=Math.random()<.5?m:(ST.p===60?0:R(Math.floor(60/ST.p))*ST.p),c=f(ST.f==='24'?dh+(pm?12:0):dh,dm);if(o.indexOf(c)<0)o.push(c)}
  return {p:'What time is it?',q:clockSVG(h,m,160),h:170,o:o,a:a,ofs:22}}});
