MG({id:'mdigit',name:'Digit Span',emoji:'🔢',tag:'Remember a string of digits and type it back.',
 opts:[{g:'Variant',k:'d',l:'Recall',v:[['f','Forward'],['b','Backward'],['s','Sorted low→high']],def:'f'},{g:'Variant',k:'w',l:'Shown',v:[['a','All at once'],['o','One by one']],def:'a'},{g:'Board',k:'x',l:'Digits used',v:[['9','1–9'],['0','0–9']],def:'0'}],
 how:'<p>Digits appear briefly. Type them back <b>forward</b>, <b>backward</b>, or <b>sorted</b> from lowest to highest. Each level adds a digit.</p>',
 gen:function(L){var n=Math.min(14,2+L),s=[],i;for(i=0;i<n;i++)s.push(ST.x==='9'?ri(1,9):R(10));var a=s.slice();if(ST.d==='b')a.reverse();if(ST.d==='s')a.sort(function(x,y){return x-y});
  var q={t:'str',a:a.join(''),p:ST.d==='f'?'Type the digits in order':ST.d==='b'?'Type them BACKWARDS':'Type them sorted, lowest first',rv:'Answer: '+a.join('')};
  if(ST.w==='o'){q.stream=s.map(String);q.each=800}else{q.show='<div class="tc" style="font:900 '+(n>9?30:42)+'px Roboto;letter-spacing:.14em;margin:30px 0;word-break:break-all">'+s.join('')+'</div>';q.ms=700*n+900}return q}});
