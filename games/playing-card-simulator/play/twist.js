var P=null;
var G={id:'twist',name:'Tile Twist',emoji:'🔄',tag:'Rotate 2×2 blocks of tiles until the picture is back in order.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Variant',k:'look',l:'Tiles',v:[['num','Numbers'],['col','Colour ramp'],['both','Both']],def:'both'},{g:'Settings',k:'dir',l:'Twist direction',v:[['cw','Clockwise'],['ccw','Counter-clockwise']],def:'cw'},{g:'Settings',k:'mix',l:'Scramble',v:[[.8,'Light'],[1.6,'Normal'],[3,'Heavy']],def:1.6}],
 key:function(s){return s.size+'x'+s.size+' '+s.look+(s.mix!==1.6?' m'+s.mix:'')},unit:'moves',low:true,
 how:'<p>Tap one of the glowing dots between four tiles to rotate that 2×2 block. Arrange the tiles in order: 1, 2, 3… from top-left, row by row. With the colour ramp the board forms a smooth gradient.</p><p>Every scramble is made from real twists, so it is always solvable. <b>Peek</b> shows the goal.</p>',start:start,act:act};
function rotB(r,c,cw){var n=P.n,a=r*n+c,b=a+1,d=a+n,e=d+1,g=P.g;if(cw){var t=g[a];g[a]=g[d];g[d]=g[e];g[e]=g[b];g[b]=t}else{t=g[a];g[a]=g[b];g[b]=g[e];g[e]=g[d];g[d]=t}}
function start(){var n=ST.size;P={n:n,g:Array.from({length:n*n},function(_,i){return i+1}),moves:0,peek:false};var k=Math.round(n*n*ST.mix),last=-1;for(var i=0;i<k;i++){var r=R(n-1),c=R(n-1),id=r*n+c;if(id===last){i--;continue}last=id;rotB(r,c,true)}
  if(solved())start();else render()}
function solved(){return P.g.every(function(v,i){return v===i+1})}
function render(){var n=P.n,s=K_fit(n,16,80),gap=3,arr=P.peek?P.g.map(function(_,i){return i+1}):P.g,h='<div style="position:relative"><div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:'+gap+'px">';
  arr.forEach(function(v){var bg=ST.look==='num'?'':'background:hsl('+Math.round((v-1)/(n*n)*300)+',72%,50%);';h+='<div class="tl" style="'+bg+'font-size:calc(var(--s)*.42)">'+(ST.look==='col'?'':v)+'</div>'});h+='</div>';
  if(!P.peek)for(var r=0;r<n-1;r++)for(var c=0;c<n-1;c++){var x=(c+1)*(s+gap)-gap/2+0,y=(r+1)*(s+gap)-gap/2;h+='<button data-a="tw" data-r="'+r+'" data-c="'+c+'" style="position:absolute;left:'+(x-18)+'px;top:'+(y-18)+'px;width:36px;height:36px;border-radius:50%;border:2px solid #fff;background:rgba(255,215,94,.9);color:#2a1d00;font-size:17px;cursor:pointer;padding:0;line-height:1">↻</button>'}
  K_set(h+'</div>');K_hud([['Moves',P.moves],['Time','0:00','tm'],['Size',n+'×'+n]]);K_ctl([['undo','↶','Undo',!K.hist.length],['peek','👁️','Peek',0,P.peek]])}
function act(d){if(d.a==='tw'&&!P.peek){K_push(P);rotB(+d.r,+d.c,ST.dir==='cw');P.moves++;render();if(solved())K_end('Back in order! 🔄','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}else if(d.a==='peek'){P.peek=!P.peek;render()}}
K_run(G);
