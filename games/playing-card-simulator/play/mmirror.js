function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
MG({id:'mmirror',name:'Mirror Memory',emoji:'🪞',tag:'Rebuild the pattern flipped or rotated.',
 opts:[{g:'Board',k:'n',l:'Grid',v:[[3,'3×3'],[4,'4×4'],[5,'5×5']],def:4},{g:'Variant',k:'t',l:'Transform',v:[['h','Mirror left↔right'],['v','Flip top↔bottom'],['r','Rotate 180°'],['c','Rotate 90° clockwise'],['x','Mixed']],def:'h'}],
 how:'<p>A pattern appears briefly. Tap the squares that would be lit after the transformation named in the prompt.</p>',
 gen:function(L){var n=ST.n,N=n*n,k=Math.min(Math.floor(N*.5),2+Math.ceil(L*.6)),set=sample(range(N),k),t=ST.t==='x'?pick(['h','v','r','c']):ST.t,nm={h:'MIRRORED left↔right',v:'FLIPPED top↔bottom',r:'ROTATED 180°',c:'ROTATED 90° clockwise'};
  var out=set.map(function(i){var r=Math.floor(i/n),c=i%n;if(t==='h')c=n-1-c;else if(t==='v')r=n-1-r;else if(t==='r'){r=n-1-r;c=n-1-c}else{var nr=c,nc=n-1-r;r=nr;c=nc}return r*n+c});
  return {t:'set',cells:range(N).map(function(){return ''}),cols:n,set:out,show:gh(N,n,function(i){return {c:set.indexOf(i)>=0?'lit':''}},n>=5?52:70),ms:1200+420*k,p:'Tap the pattern '+nm[t],cs:n>=5?52:70,ch:34}}});
