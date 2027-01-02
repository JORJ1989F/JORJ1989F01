var P=null;
var G={id:'slide',name:'Sliding Tiles',emoji:'🧱',tag:'Slide the numbered tiles back into order. 3×3 up to 6×6.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Variant',k:'style',l:'Tiles',v:[['num','Numbers'],['grad','Gradient'],['both','Both']],def:'num'},{g:'Settings',k:'mix',l:'Scramble',v:[[.5,'Light'],[1,'Normal'],[2,'Heavy']],def:1},{g:'Settings',k:'multi',l:'Slide rows',h:'',v:[[true,'Whole row'],[false,'One tile']],def:true}],
 key:function(s){return s.size+'x'+s.size+(s.mix===2?' heavy':s.mix===.5?' light':'')},unit:'moves',low:true,
 how:'<p>Put the tiles in order from 1, left to right and top to bottom, with the gap in the bottom-right corner. Tap a tile to slide it into the gap. With <b>Whole row</b> on, tapping a tile in the gap\'s row or column slides everything between them.</p><p><b>Peek</b> shows the goal. Every scramble is solvable.</p>',start:start,act:act};
function start(){var n=ST.size;P={n:n,g:[],moves:0,peek:false};for(var i=0;i<n*n-1;i++)P.g.push(i+1);P.g.push(0);var b=n*n-1,prev=-1,steps=Math.round(n*n*n*6*ST.mix);
  for(var k=0;k<steps;k++){var r=Math.floor(b/n),c=b%n,o=[];if(r>0)o.push(b-n);if(r<n-1)o.push(b+n);if(c>0)o.push(b-1);if(c<n-1)o.push(b+1);o=o.filter(function(x){return x!==prev});var x=o[R(o.length)];P.g[b]=P.g[x];P.g[x]=0;prev=b;b=x}
  if(solved())start();else render()}
function solved(){for(var i=0;i<P.n*P.n-1;i++)if(P.g[i]!==i+1)return false;return true}
function render(){var n=P.n,s=K_fit(n,16,90),h='<div id="kmsg">'+(P.peek?'Goal':'Slide tiles into order')+'</div><div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px">';
  var arr=P.peek?P.g.map(function(v,i){return i<n*n-1?i+1:0}):P.g;
  arr.forEach(function(v,i){var bg=v?(ST.style==='num'?'':'background:hsl('+Math.round((v-1)/(n*n)*300)+',70%,52%);'):'background:transparent;box-shadow:none;';var tx=v&&ST.style!=='grad'?v:'';
    h+='<div class="tl" data-a="t" data-i="'+i+'" style="'+bg+'font-size:calc(var(--s)*'+(v>9?.4:.5)+')">'+tx+'</div>'});
  K_set(h+'</div>');K_hud([['Moves',P.moves],['Time','0:00','tm'],['Size',n+'×'+n]]);K_ctl([['undo','↶','Undo',!K.hist.length],['peek','👁️','Peek',0,P.peek]])}
function act(d){if(d.a==='t'&&!P.peek){var n=P.n,i=+d.i,b=P.g.indexOf(0),r=Math.floor(i/n),c=i%n,br=Math.floor(b/n),bc=b%n;if(i===b)return;
    if(r===br||c===bc){if(!ST.multi&&Math.abs(r-br)+Math.abs(c-bc)>1)return;K_push(P);var dr=Math.sign(br-r),dc=Math.sign(bc-c),cr=br,cc=bc;while(cr!==r||cc!==c){var pr=cr-dr,pc=cc-dc;P.g[cr*n+cc]=P.g[pr*n+pc];cr=pr;cc=pc}P.g[i]=0;P.moves++;render();if(solved())K_end('Solved! 🎉','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}else if(d.a==='peek'){P.peek=!P.peek;render()}}
K_run(G);
