var SYM=['★','♥','◆','▲','●','■','☾','☀','✿','♣','♪','✚'];
MG({id:'mcode',name:'Symbol Codes',emoji:'🔐',tag:'Learn a symbol key, then decode a message.',
 opts:[{g:'Board',k:'n',l:'Symbols in key',v:[[3,'3'],[5,'5'],[7,'7'],[9,'9']],def:5},{g:'Variant',k:'d',l:'Decode',v:[['s','Symbols → digits'],['d','Digits → symbols']],def:'s'}],
 how:'<p>A key pairs symbols with digits. It disappears, then you decode a short sequence. Type digits for symbol → digit; pick symbols for digit → symbol.</p>',
 gen:function(L){var n=ST.n,sy=sample(SYM,n),dg=sample('123456789'.split(''),n),len=Math.min(7,2+Math.ceil(L*.4)),idx=[],i;for(i=0;i<len;i++)idx.push(R(n));
  var key='<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 4px">'+sy.map(function(s,j){return '<div style="background:rgba(255,255,255,.14);border-radius:10px;padding:8px 12px;font-size:24px;font-weight:900">'+s+' = '+dg[j]+'</div>'}).join('')+'</div>';
  var ms=900*n+1800;
  if(ST.d==='s')return {t:'str',show:key,ms:ms,p:'Type the digits for',q:'<span style="letter-spacing:.2em;font-size:36px">'+idx.map(function(j){return sy[j]}).join('')+'</span>',a:idx.map(function(j){return dg[j]}).join('')};
  return {t:'seq',show:key,ms:ms,p:'Tap the symbols for '+idx.map(function(j){return dg[j]}).join(' '),items:sy.map(function(s){return s}),cols:n>6?5:n>3?3:3,ord:idx,fs2:28,cs:62,ch:50,keepLit:0}}});
