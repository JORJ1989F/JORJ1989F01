function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
MG({id:'mpath',name:'Path Trace',emoji:'🐾',tag:'Follow the glowing trail, then retrace it.',
 opts:[{g:'Board',k:'n',l:'Grid',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Variant',k:'p',l:'Trail',v:[['a','Connected steps'],['j','Jumping (any cells)']],def:'a'},{g:'Variant',k:'d',l:'Retrace',v:[['f','Forward'],['b','Backward']],def:'f'}],
 how:'<p>A trail lights up one square at a time. Tap the same squares in the same order (or backwards). Connected trails step to a neighbouring square each time.</p>',
 gen:function(L){var n=ST.n,N=n*n,len=Math.min(N-1,2+L),path=[];
  if(ST.p==='j')path=sample(range(N),len);else{for(var t=0;t<60;t++){path=[R(N)];while(path.length<len){var c=path[path.length-1],r=Math.floor(c/n),cc=c%n,nb=[];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=r+d[0],b=cc+d[1];if(a>=0&&a<n&&b>=0&&b<n&&path.indexOf(a*n+b)<0)nb.push(a*n+b)});if(!nb.length)break;path.push(pick(nb))}if(path.length>=len)break}}
  var ord=path.slice();if(ST.d==='b')ord.reverse();var items=range(N).map(function(){return ''});
  return {t:'seq',items:items,cols:n,flash:path,each:650,ord:ord,keepLit:1,cs:n>=5?52:70,ch:34,sp:'Watch the trail…',p:ST.d==='f'?'Tap the trail in order':'Tap the trail BACKWARDS'}}});
