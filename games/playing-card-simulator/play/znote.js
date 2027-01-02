var NL='CDEFGAB';
function noteSVG(idx,clef){var sp=14,w=190,top=26,bl=top+4*sp,b=clef==='t'?2:-10,y=bl-(idx-b)*sp/2,c='<svg viewBox="0 0 '+w+' 130" style="width:'+w+'px;height:130px"><rect width="'+w+'" height="130" rx="10" fill="#f4efe2"/>';
 for(var i=0;i<5;i++)c+='<line x1="10" y1="'+(top+i*sp)+'" x2="'+(w-10)+'" y2="'+(top+i*sp)+'" stroke="#333" stroke-width="1.5"/>';
 c+='<text x="14" y="'+(clef==='t'?bl+4:top+sp*2.5+2)+'" font-size="'+(clef==='t'?64:46)+'" fill="#14171c" font-family="serif">'+(clef==='t'?'𝄞':'𝄢')+'</text>';
 for(var s=b-2;s>=idx;s-=2)c+='<line x1="'+(w/2-16)+'" y1="'+(bl-(s-b)*sp/2)+'" x2="'+(w/2+16)+'" y2="'+(bl-(s-b)*sp/2)+'" stroke="#333" stroke-width="1.5"/>';
 for(var u=b+10;u<=idx;u+=2)c+='<line x1="'+(w/2-16)+'" y1="'+(bl-(u-b)*sp/2)+'" x2="'+(w/2+16)+'" y2="'+(bl-(u-b)*sp/2)+'" stroke="#333" stroke-width="1.5"/>';
 c+='<ellipse cx="'+(w/2)+'" cy="'+y+'" rx="8.5" ry="6.2" fill="#14171c" transform="rotate(-18 '+(w/2)+' '+y+')"/></svg>';return c}
QG({id:'znote',name:'Note Reader',emoji:'🎼',tag:'Read notes on the musical staff.',
 opts:[{g:'Variant',k:'c',l:'Clef',v:[['t','Treble'],['b','Bass'],['x','Both']],def:'t'},{g:'Board',k:'r',l:'Range',v:[['b','On the staff'],['e','With ledger lines']],def:'b'}],
 how:'<p>Name the note (C D E F G A B). Treble lines are E G B D F, spaces F A C E; bass lines G B D F A, spaces A C E G. Ledger lines extend the staff.</p>',
 gen:function(){var c=ST.c==='x'?pick(['t','b']):ST.c,lo,hi;if(c==='t'){lo=ST.r==='b'?2:0;hi=ST.r==='b'?10:12}else{lo=ST.r==='b'?-10:-12;hi=ST.r==='b'?-2:0}
  var i=ri(lo,hi),n=NL[((i%7)+7)%7];return {p:(c==='t'?'Treble':'Bass')+' clef — which note?',q:noteSVG(i,c),h:135,o:NL.split(''),a:n,keep:1,cols:7,oh:50,ofs:20}}});
