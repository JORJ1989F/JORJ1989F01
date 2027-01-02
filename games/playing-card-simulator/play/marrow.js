MG({id:'marrow',name:'Arrow Trail',emoji:'🧭',tag:'Watch the arrows, then tap the same moves.',
 opts:[{g:'Board',k:'n',l:'Directions',v:[[4,'4 arrows'],[8,'8 arrows']],def:4},{g:'Variant',k:'d',l:'Replay',v:[['f','Same order'],['b','Reverse order']],def:'f'}],
 how:'<p>Arrows flash one by one. Tap the same arrows on the pad (or reversed).</p>',
 gen:function(L){var A=['⬆️','⬇️','⬅️','➡️','↗️','↘️','↙️','↖️'].slice(0,ST.n),n=Math.min(16,2+L),s=[],i;for(i=0;i<n;i++)s.push(R(ST.n));var ord=s.slice();if(ST.d==='b')ord.reverse();
  return {t:'seq',items:A,cols:4,ord:ord,stream:s.map(function(j){return A[j]}),each:650,sfs:72,fs2:30,cs:70,ch:56,p:ST.d==='f'?'Tap the arrows in order':'Tap them in REVERSE order',sp:'Watch the arrows…'}}});
