var P=null;
var G={id:'fillpix',name:'Fill-a-Pix',emoji:'🎨',tag:'Colour squares using number clues to uncover a pixel picture.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[5,'5×5'],[8,'8×8'],[10,'10×10'],[12,'12×12']],def:8},{g:'Variant',k:'clue',l:'Clues shown',v:[[1,'Every square'],[.7,'Most squares'],[.45,'Half']],def:.7},{g:'Settings',k:'ink',l:'Picture density',v:[[.4,'Light'],[.5,'Normal'],[.62,'Heavy']],def:.5},{g:'Settings',k:'err',l:'Show clue status',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' c'+Math.round(s.clue*100)},unit:'time',low:true,
 how:'<p>Each number tells how many squares to fill black in the 3×3 block centred on it, counting the square itself. Fill squares until every number is satisfied.</p><p>Tap once to fill, twice to mark empty ✕, three times to clear. Clues turn green when exactly right, red when over-filled. <b>Hint</b> sets one square correctly.</p>',start:start,act:act};
function start(){var n=ST.size,pic=[],i;for(i=0;i<n*n;i++)pic.push(Math.random()<ST.ink?1:0);
  // smooth a little so pictures have blobs
  for(var k=0;k<1;k++){var c=pic.slice();for(i=0;i<n*n;i++){var r=Math.floor(i/n),cc=i%n,s=0,t=0;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=r+a,c2=cc+b;if(rr>=0&&c2>=0&&rr<n&&c2<n){s+=c[rr*n+c2];t++}}pic[i]=s/t>.55?1:s/t<.4?0:c[i]}}
  var cl=[];for(i=0;i<n*n;i++)cl.push(Math.random()<ST.clue?cnt(pic,i,n):-1);
  P={n:n,sol:pic,cl:cl,g:pic.map(function(){return 0}),hint:-1};render()}
function cnt(g,i,n,f){var r=Math.floor(i/n),c=i%n,s=0;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<n&&cc<n){var v=g[rr*n+cc];if(f?v===1:v)s++}}return s}
function around(i){var n=P.n,r=Math.floor(i/n),c=i%n,t=0;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<n&&cc<n)t++}return t}
function unk(i){var n=P.n,r=Math.floor(i/n),c=i%n,u=0;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<n&&cc<n&&P.g[rr*n+cc]===0)u++}return u}
function render(){var n=P.n,s=K_fit(n,16,70),h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:1px">';
  for(var i=0;i<n*n;i++){var v=P.g[i],c=P.cl[i],st='',col='';if(c>=0&&ST.err){var f=cnt(P.g,i,n,true),u=unk(i);st=f>c||f+u<c?'bad':(f===c&&u===0)?'ok':''}
    h+='<div class="tl'+(P.hint===i?' hint':'')+'" data-a="c" data-i="'+i+'" style="border-radius:3px;font-size:calc(var(--s)*.5);'+(v===1?'background:#f4f1ff;color:#2b2650;':'background:rgba(255,255,255,.12);')+(st==='bad'?'color:#ff8a8a;':st==='ok'?'color:#7dffb0;':'')+(v===1&&st==='ok'?'background:#c8ffe0;color:#0a5a2a;':v===1&&st==='bad'?'background:#ffd0d0;color:#9a1c1c;':'')+'">'+(c>=0?c:(v===2?'<span style="opacity:.4;font-size:.7em">✕</span>':''))+(c>=0&&v===2?'':'')+'</div>'}
  K_set(h+'</div>');var done=P.cl.filter(function(c,i){return c>=0&&cnt(P.g,i,n,true)===c&&unk(i)===0}).length,tot=P.cl.filter(function(c){return c>=0}).length;K_hud([['Clues met',done+'/'+tot],['Time','0:00','tm'],['Size',n+'×'+n]]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function chk(){var n=P.n;for(var i=0;i<n*n;i++)if(P.cl[i]>=0&&cnt(P.g,i,n,true)!==P.cl[i])return;K_end('Picture complete! 🎨','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function act(d){if(d.a==='c'){K_push(P);P.hint=-1;var i=+d.i;P.g[i]=(P.g[i]+1)%3;render();chk()}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var w=[];for(var i2=0;i2<P.n*P.n;i2++)if((P.g[i2]===1)!==(P.sol[i2]===1)||P.g[i2]===0)w.push(i2);if(w.length){K_push(P);var x=w[R(w.length)];P.g[x]=P.sol[x]?1:2;P.hint=x;render();chk()}}}
K_run(G);
