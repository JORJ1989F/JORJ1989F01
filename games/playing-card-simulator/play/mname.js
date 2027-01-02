MG({id:'mname',name:'Name Tags',emoji:'📛',tag:'Who does what, and where? Remember the guests.',
 opts:[{g:'Variant',k:'a',l:'Asked about',v:[['j','Job'],['c','City'],['m','Mixed']],def:'j'},{g:'Board',k:'o',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Several guests are introduced with a job and a home city. Then you are asked about one guest.</p>',
 gen:function(L){var k=Math.min(7,2+Math.ceil(L*.5)),nm=sample(NAMES,k),jb=sample(JOBS,k),ct=sample(CITIES,k),i=R(k),a=ST.a==='m'?pick(['j','c']):ST.a;
  var sh='<div style="margin:6px 0;line-height:1.55;font-size:17px;font-weight:700" class="tc">'+nm.map(function(n,j){return '<b>'+n+'</b> '+jb[j].e+' '+jb[j].n+' · '+ct[j]}).join('<br>')+'</div>';
  if(a==='j')return {t:'opt',show:sh,ms:1700*k+1000,p:'What does '+nm[i]+' do?',q:nm[i],o:mix(jb[i].e+' '+jb[i].n,JOBS.map(function(x){return x.e+' '+x.n}),ST.o),a:jb[i].e+' '+jb[i].n,cols:ST.o===3?1:2,ofs:18};
  return {t:'opt',show:sh,ms:1700*k+1000,p:'Where does '+nm[i]+' live?',q:nm[i],o:mix(ct[i],CITIES,ST.o),a:ct[i],cols:ST.o===3?3:2,ofs:20}}});
