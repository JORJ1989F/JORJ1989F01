var SHN=['','','','Triangle','Square','Pentagon','Hexagon','Heptagon','Octagon','Nonagon','Decagon'];
function polySVG(n,s){var c=s/2,r=c-8,p=[];for(var i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;p.push((c+r*Math.cos(a)).toFixed(1)+','+(c+r*Math.sin(a)).toFixed(1))}return '<svg viewBox="0 0 '+s+' '+s+'" style="width:'+s+'px;height:'+s+'px"><polygon points="'+p.join(' ')+'" fill="#ffd75e" fill-opacity=".85" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'}
QG({id:'zshape',name:'Shape Spotter',emoji:'🔷',tag:'Polygons: names, sides and angles.',
 opts:[{g:'Variant',k:'t',l:'Question',v:[['n','Name the shape'],['s','Count the sides'],['a','Angle sum'],['i','Each interior angle'],['x','Mixed']],def:'n'},{g:'Board',k:'m',l:'Max sides',v:[[6,'up to 6'],[8,'up to 8'],[10,'up to 10']],def:8}],
 how:'<p>All shapes are regular polygons. Angle sum = (sides − 2) × 180°. Each interior angle = angle sum ÷ sides.</p>',
 gen:function(){var n=ri(3,ST.m),t=ST.t==='x'?pick(['n','s','a','i']):ST.t,sv=polySVG(n,140),ns=[],i;for(i=3;i<=ST.m;i++)ns.push(i);
  if(t==='n')return {p:'Name this shape',q:sv,h:145,o:mix(SHN[n],ns.map(function(k){return SHN[k]}),4),a:SHN[n]};
  if(t==='s')return {p:'How many sides?',q:sv,h:145,o:mix(String(n),ns.map(String),4),a:String(n),cols:4};
  var sum=(n-2)*180;if(t==='a')return {p:'Sum of the interior angles of a '+SHN[n].toLowerCase()+'?',q:sv,h:145,o:uniq(ns.map(function(k){return (k-2)*180+'°'})),a:sum+'°',keep:0,cols:2};
  var ea=sum/n,fe=function(x){return (Math.round(x*10)/10)+'°'};return {p:'Each interior angle of a regular '+SHN[n].toLowerCase()+'?',q:sv,h:145,o:mix(fe(ea),ns.map(function(k){return fe((k-2)*180/k)}),4),a:fe(ea),cols:2}}});
