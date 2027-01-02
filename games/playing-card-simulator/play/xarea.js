function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
function shapeSVG(k,a,b){var s='<svg viewBox="0 0 160 110" style="width:160px;height:110px"><g fill="rgba(255,215,94,.85)" stroke="#fff" stroke-width="3" stroke-linejoin="round" font-family="Roboto" font-weight="800" font-size="13">';
 if(k==='r')s+='<rect x="30" y="20" width="100" height="60"/></g><text x="80" y="98" fill="#fff" text-anchor="middle" font-size="14" font-weight="800">'+a+'</text><text x="140" y="54" fill="#fff" font-size="14" font-weight="800">'+b+'</text>';
 else if(k==='s')s+='<rect x="45" y="12" width="70" height="70"/></g><text x="80" y="100" fill="#fff" text-anchor="middle" font-size="14" font-weight="800">'+a+'</text>';
 else if(k==='t')s+='<polygon points="30,85 130,85 60,15"/></g><text x="80" y="102" fill="#fff" text-anchor="middle" font-size="14" font-weight="800">base '+a+'</text><text x="132" y="55" fill="#fff" font-size="14" font-weight="800">h '+b+'</text>';
 else s+='<circle cx="80" cy="50" r="38"/></g><text x="80" y="54" fill="#14171c" text-anchor="middle" font-size="14" font-weight="900">r = '+a+'</text>';return s+'</svg>'}
QG({id:'xarea',name:'Area & Perimeter',emoji:'📐',tag:'Compute area and perimeter of shapes.',
 opts:[{g:'Variant',k:'s',l:'Shapes',v:[['r','Rectangles'],['q','Squares'],['t','Triangles'],['c','Circles (π ≈ 3.14)'],['x','Mixed']],def:'r'},{g:'Variant',k:'w',l:'Find',v:[['a','Area'],['p','Perimeter / circumference'],['x','Either']],def:'a'},{g:'Board',k:'m',l:'Side up to',v:[[8,'8'],[12,'12'],[20,'20']],def:12}],
 how:'<p>Rectangle: area = w×h, perimeter = 2(w+h). Square: s². Triangle area = ½ × base × height (perimeter not asked). Circle (π ≈ 3.14): area = πr², circumference = 2πr. Type the number.</p>',
 gen:function(){var s=ST.s==='x'?pick(['r','q','t','c']):ST.s==='q'?'s':ST.s,w=ST.w==='x'?pick(['a','p']):ST.w;if(s==='t')w='a';var a=ri(2,ST.m),b=ri(2,ST.m),ans,lbl;
  if(s==='r'){ans=w==='a'?a*b:2*(a+b)}else if(s==='s'){ans=w==='a'?a*a:4*a}else if(s==='t'){a=ri(2,ST.m);b=ri(2,ST.m);if((a*b)%2)b++;ans=a*b/2}else{a=ri(1,Math.min(10,ST.m));ans=rd(w==='a'?3.14*a*a:2*3.14*a,2)}
  return {p:(w==='a'?'Area':'Perimeter')+' of this shape'+(s==='c'?' (π = 3.14)':''),q:shapeSVG(s,a,b),h:120,typed:'num',a:ans,show:String(ans),tol:.006}}});
