var P=null;
var PAT={plus:'Classic +',diag:'Diagonal ×',cross:'Row & column',knight:'Knight'};
var G={id:'lights',name:'Lights Out',emoji:'💡',tag:'Tap to flip lights and switch every one off. Four tap patterns.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6'],[7,'7×7']],def:5},{g:'Variant',k:'pat',l:'Tap pattern',v:[['plus','Plus +'],['diag','Diagonal ×'],['cross','Row+Col'],['knight','Knight']],def:'plus'},{g:'Settings',k:'diff',l:'Scramble',v:[[.5,'Light'],[1,'Normal'],[1.6,'Heavy']],def:1},{g:'Settings',k:'hints',l:'Hints',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+s.pat},unit:'moves',low:true,
 how:'<p>Tap a light to flip it and the lights around it. Switch <b>all lights off</b> to win. The tap pattern depends on the variant: a plus shape, the four diagonals, the whole row and column, or the eight knight jumps.</p><p>Every puzzle is solvable. <b>Hint</b> points at a square that belongs to a solution.</p>',start:start,act:act};
function cells(r,c){var n=P.n,o=[[r,c]];if(ST.pat==='plus')o=o.concat([[r-1,c],[r+1,c],[r,c-1],[r,c+1]]);else if(ST.pat==='diag')o=o.concat([[r-1,c-1],[r-1,c+1],[r+1,c-1],[r+1,c+1]]);else if(ST.pat==='cross'){for(var i=0;i<n;i++){if(i!==c)o.push([r,i]);if(i!==r)o.push([i,c])}}else{[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(function(d){o.push([r+d[0],c+d[1]])})}
  return o.filter(function(p){return p[0]>=0&&p[0]<n&&p[1]>=0&&p[1]<n})}
function press(i,rec){var n=P.n;cells(Math.floor(i/n),i%n).forEach(function(p){P.g[p[0]*n+p[1]]^=1});if(rec)P.need[i]^=1}
function start(){var n=ST.size;P={n:n,g:[],need:[],moves:0,hint:-1};for(var i=0;i<n*n;i++){P.g.push(0);P.need.push(0)}
  var k=Math.max(3,Math.round(n*n*.45*ST.diff));for(var j=0;j<k;j++)press(R(n*n),true);if(!P.g.some(function(x){return x}))press(R(n*n),true);render()}
function render(){var n=P.n,s=K_fit(n,16,70),h='<div id="kmsg">Switch every light off</div><div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px">';
  P.g.forEach(function(v,i){h+='<div class="tl'+(v?' on':'')+(i===P.hint?' hint':'')+'" data-a="p" data-i="'+i+'" style="font-size:calc(var(--s)*.55)">'+(v?'💡':'')+'</div>'});
  K_set(h+'</div>');K_hud([['Lights on',P.g.reduce(function(a,b){return a+b},0)],['Moves',P.moves],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','🔍','Hint',!ST.hints]])}
function act(d){if(d.a==='p'){K_push(P);P.hint=-1;var i=+d.i;press(i,true);P.moves++;render();if(!P.g.some(function(x){return x}))K_end('All lights out! 🎉','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}else if(d.a==='hint'){var c=[];P.need.forEach(function(v,i){if(v)c.push(i)});if(c.length){P.hint=c[R(c.length)];render()}}}
K_run(G);
