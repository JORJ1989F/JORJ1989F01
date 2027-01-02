var PC=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#e67e22','#1abc9c','#ff6fa5','#95a5a6'];
MG({id:'msimon',name:'Simon Echo',emoji:'🎛️',tag:'Watch the pads flash, then repeat the pattern.',
 opts:[{g:'Board',k:'n',l:'Pads',v:[[4,'4 pads'],[6,'6 pads'],[9,'9 pads']],def:4},{g:'Variant',k:'d',l:'Repeat',v:[['f','Same order'],['b','Reverse order']],def:'f'},{g:'Variant',k:'r',l:'Pattern',v:[['r','Random (repeats ok)'],['u','No repeats']],def:'r'}],
 how:'<p>Pads light up in a sequence. Tap them back in the same order (or reversed). Each level adds a step.</p>',
 gen:function(L){var n=ST.n,len=Math.min(20,1+L),s=[],i;if(ST.r==='u'){s=sample(range(n),Math.min(len,n))}else for(i=0;i<len;i++)s.push(R(n));var ord=s.slice();if(ST.d==='b')ord.reverse();
  var cols=n===4?2:n===6?3:3;return {t:'seq',items:range(n).map(function(){return ''}),bg:PC.slice(0,n),cols:cols,cs:n===9?84:96,flash:s,each:750,ord:ord,sp:'Watch…',p:ST.d==='f'?'Repeat the pattern':'Repeat it in REVERSE',ch:70}}});
function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
