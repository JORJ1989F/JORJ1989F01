MG({id:'mpair',name:'Word Pairs',emoji:'🔗',tag:'Learn the pairs, then recall each partner.',
 opts:[{g:'Board',k:'t',l:'Pairs of',v:[['w','Word – word'],['n','Word – number'],['e','Emoji – word']],def:'w'},{g:'Board',k:'o',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Pairs are shown together. Afterwards one half of a pair is shown — pick its partner.</p>',
 gen:function(L){var k=Math.min(8,2+Math.ceil(L*.6)),A,B;
  if(ST.t==='w'){var w=sample(W_FOOD.concat(W_HOME,W_NAT),k*2+4);A=w.slice(0,k);B=w.slice(k,2*k);var dec=w.slice(2*k)}
  else if(ST.t==='n'){A=sample(W_HOME.concat(W_NAT),k);B=sample(range3(10,99),k).map(String);var dec=sample(range3(10,99),30).map(String).filter(function(x){return B.indexOf(x)<0})}
  else{A=sample(EM.all,k);B=sample(W_FOOD.concat(W_HOME),k);var dec=sample(W_NAT,6)}
  var i=R(k),sh='<div style="margin:10px 0;line-height:1.7;font-size:20px;font-weight:800" class="tc">'+A.map(function(a,j){return a+' &nbsp;↔&nbsp; '+B[j]}).join('<br>')+'</div>';
  return {t:'opt',show:sh,ms:1500*k+1000,p:'Which goes with…',q:A[i],fs:38,o:mix(B[i],B.concat(dec),ST.o),a:B[i],cols:ST.o===3?3:2,ofs:20}}});
function range3(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r}
