function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
MG({id:'mwhere',name:'Where Was It',emoji:'🎯',tag:'Pictures drop onto a board — where was one?',
 opts:[{g:'Board',k:'n',l:'Board',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Board',k:'t',l:'Pieces',v:[['all','Mixed'],['food','Food'],['animals','Animals'],['things','Things']],def:'all'}],
 how:'<p>Pictures appear on a board. Afterwards you are asked where one particular picture was — tap its square.</p>',
 gen:function(L){var n=ST.n,N=n*n,k=Math.min(Math.floor(N*.6),2+Math.ceil(L*.6)),pos=sample(range(N),k),em=sample(EM[ST.t],k),t=R(k),cs=n>=5?52:64;
  return {t:'set',show:gh(N,n,function(i){var j=pos.indexOf(i);return {h:j>=0?em[j]:''}},cs,n>=5?24:30),ms:Math.max(1500,k*750),cells:range(N).map(function(){return ''}),cols:n,set:[pos[t]],p:'Where was '+em[t]+' ?',cs:cs,ch:34,fs:36}}});
