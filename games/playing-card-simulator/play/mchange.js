function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
MG({id:'mchange',name:'Spot the Change',emoji:'🔍',tag:'Two boards, a few differences — find them.',
 opts:[{g:'Board',k:'n',l:'Grid',v:[[3,'3×3'],[4,'4×4'],[5,'5×5']],def:4},{g:'Variant',k:'c',l:'Changes',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Board',k:'t',l:'Pieces',v:[['all','Mixed'],['food','Food'],['animals','Animals'],['things','Things']],def:'food'}],
 how:'<p>Study the board, then it comes back with some pieces swapped. Tap every piece that changed.</p>',
 gen:function(L){var n=ST.n,N=n*n,pool=sample(EM[ST.t],8),a=range(N).map(function(){return pick(pool.slice(0,5+Math.min(3,Math.floor(L/3))))}),chg=sample(range(N),Math.min(+ST.c,N-1)),b=a.slice();
  chg.forEach(function(i){var o=pool.filter(function(x){return x!==a[i]});b[i]=pick(o)});
  return {t:'set',show:gh(N,n,function(i){return {h:a[i]}},n>=5?52:66,n>=5?24:30),ms:Math.max(1500,500*N/2-L*60)+900,cells:b,cols:n,set:chg,p:'Tap the '+chg.length+' piece'+(chg.length>1?'s':'')+' that changed',cs:n>=5?52:66,fs2:n>=5?22:28,ch:34}}});
