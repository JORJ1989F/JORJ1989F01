MG({id:'mshape',name:'Shape Order',emoji:'🔶',tag:'Remember the order of the shapes.',
 opts:[{g:'Board',k:'n',l:'Shapes in palette',v:[[4,'4'],[6,'6'],[8,'8']],def:6},{g:'Variant',k:'d',l:'Replay',v:[['f','Same order'],['b','Reverse order']],def:'f'},{g:'Variant',k:'r',l:'Repeats',v:[['y','Allowed'],['n','Never']],def:'y'}],
 how:'<p>Shapes flash one at a time. Tap them in the same order from the palette (or reversed). With repeats allowed, a shape can appear several times.</p>',
 gen:function(L){var all=['🔴','🟦','🔺','⭐','🟢','🔶','💜','🟡','⬛','🟤'],pal=sample(all,ST.n),n=Math.min(ST.r==='n'?ST.n:14,2+L),s=[],i;if(ST.r==='n')s=sample(range4(ST.n),n);else for(i=0;i<n;i++)s.push(R(ST.n));var ord=s.slice();if(ST.d==='b')ord.reverse();
  return {t:'seq',items:pal,cols:ST.n===4?4:ST.n===6?3:4,ord:ord,stream:s.map(function(j){return pal[j]}),each:700,fs2:34,cs:64,ch:58,p:ST.d==='f'?'Tap the shapes in order':'Tap them in REVERSE order'}}});
function range4(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
