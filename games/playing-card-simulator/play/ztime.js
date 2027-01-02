function tf(m,f){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;if(f==='24')return pad2(h)+':'+pad2(mm);return (h%12||12)+':'+pad2(mm)+(h<12?' AM':' PM')}
QG({id:'ztime',name:'Time Math',emoji:'⏱️',tag:'Add and subtract times and durations.',
 opts:[{g:'Variant',k:'t',l:'Question',v:[['a','Time + duration'],['s','Time − duration'],['d','Duration between'],['x','Mixed']],def:'a'},{g:'Variant',k:'f',l:'Clock',v:[['12','12-hour'],['24','24-hour']],def:'12'},{g:'Board',k:'u',l:'Step',v:[[30,'30 min'],[15,'15 min'],[5,'5 min']],def:15}],
 how:'<p>Work out the new time or the length of time between two times. Times wrap past midnight.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','s','d']):ST.t,u=ST.u,st=R(Math.floor(1440/u))*u,du=ri(1,Math.floor(300/u))*u,dh=function(m){return Math.floor(m/60)+' h '+pad2(m%60)+' min'},a,q,p;
  if(t==='a'){a=tf(st+du,ST.f);q=tf(st,ST.f)+' + '+dh(du);p='New time'}else if(t==='s'){a=tf(st-du,ST.f);q=tf(st,ST.f)+' − '+dh(du);p='Earlier time'}
  else{a=dh(du);var o2=[a],tt=0;while(o2.length<4&&tt<50){tt++;var c=dh(Math.max(u,du+(R(5)-2)*u));if(o2.indexOf(c)<0)o2.push(c)}return {p:'How long from '+tf(st,ST.f)+' to '+tf(st+du,ST.f)+'?',q:'⏱️',o:o2,a:a}}
  var o=[a],tt2=0;while(o.length<4&&tt2<80){tt2++;var c2=tf(st+(t==='a'?1:-1)*(du+(R(7)-3)*u),ST.f);if(o.indexOf(c2)<0)o.push(c2)}
  return {p:p,q:q,o:o,a:a,fs:26}}});
