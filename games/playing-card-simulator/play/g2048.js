var P=null;
var TC={0:'rgba(255,255,255,.1)',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e',4096:'#6fd3a8',8192:'#4fb0e8'};
var G={id:'g2048',name:'2048',emoji:'🔢',tag:'Slide the board, merge equal tiles and reach the target.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Variant',k:'target',l:'Target tile',v:[[512,'512'],[2048,'2048'],[4096,'4096'],[8192,'8192']],def:2048},{g:'Variant',k:'spawn',l:'New tiles',v:[['std','2 & 4'],['two','Only 2'],['hi','4 & 8']],def:'std'},{g:'Settings',k:'undo',l:'Undo',v:[[3,'3 per game'],[99,'Unlimited'],[0,'Off']],def:3}],
 key:function(s){return s.size+'x'+s.size+' to '+s.target},unit:'points',
 how:'<p>Swipe (or use arrow keys) to slide every tile. Two tiles with the same number merge into one. Reach the <b>target tile</b> to win, then keep going for a higher score. The game ends when no move is possible.</p><p>Variants change the board size, the target and which tiles appear.</p>',start:start,act:act};
function start(){var n=ST.size;P={n:n,g:cellsOf(n).map(function(){return 0}),score:0,moves:0,u:ST.undo,cont:false,nw:-1};add();add();render()}
function add(){var e=[];P.g.forEach(function(v,i){if(!v)e.push(i)});if(!e.length)return;var i=e[R(e.length)],r=Math.random();P.g[i]=ST.spawn==='two'?2:ST.spawn==='hi'?(r<.9?4:8):(r<.9?2:4);P.nw=i}
function line(a){var o=a.filter(function(x){return x}),pts=0;for(var i=0;i<o.length-1;i++){if(o[i]===o[i+1]){o[i]*=2;pts+=o[i];o.splice(i+1,1)}}while(o.length<a.length)o.push(0);return [o,pts]}
function slide(d){var n=P.n,g=P.g.slice(),pts=0,ch=false;
  for(var k=0;k<n;k++){var idx=[];for(var j=0;j<n;j++)idx.push(d===0?[k,j]:d===1?[k,n-1-j]:d===2?[j,k]:[n-1-j,k]);
    var vals=idx.map(function(p){return g[p[0]*n+p[1]]}),r=line(vals);pts+=r[1];idx.forEach(function(p,i){if(g[p[0]*n+p[1]]!==r[0][i])ch=true;g[p[0]*n+p[1]]=r[0][i]})}
  return {g:g,pts:pts,ch:ch}}
function can(){for(var d=0;d<4;d++)if(slide(d).ch)return true;return false}
function mv(d){if(K.over||menuOpen||modalOpen)return;var r=slide(d);if(!r.ch)return;K_push(P);P.g=r.g;P.score+=r.pts;P.moves++;add();render();
  var mx=Math.max.apply(null,P.g);if(mx>=ST.target&&!P.cont){K.over=true;clearInterval(K.ti);setTimeout(function(){modal('You made '+mx+'! 🎉','Score '+P.score,[{l:'Keep going',p:1,f:function(){P.cont=true;K.over=false;K_timer()}},{l:'Finish',f:function(){K.over=false;K_end('Great game!','Score '+P.score,true,P.score)}}])},250);return}
  if(!can()){K_end('No moves left','Score '+P.score+' · best tile '+mx,mx>=ST.target,P.score,500,true)}}
function render(){var n=P.n,s=K_fit(n,30,120);
  var h='<div id="kmsg">'+(P.moves?'':'Swipe to slide the tiles')+'</div><div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;padding:6px;background:rgba(0,0,0,.3);border-radius:12px">';
  P.g.forEach(function(v,i){var f=String(v).length>=4?.34:String(v).length===3?.42:.5;h+='<div class="tl'+(i===P.nw&&v?' pop':'')+'" style="background:'+(TC[v]||'#3c3a32')+';color:'+(v>4?'#fff':'#776e65')+';font-size:calc(var(--s)*'+f+')">'+(v||'')+'</div>'});
  K_set(h+'</div>');K_hud([['Score',P.score],['Best tile',Math.max.apply(null,P.g)],['Moves',P.moves]]);
  K_ctl([['undo','↶','Undo '+(P.u>=99?'':P.u),!K.hist.length||P.u<=0]])}
function act(d){if(d.a==='undo'&&K.hist.length&&P.u>0){var o=K_pop();var u=P.u;P=o;P.u=u>=99?u:u-1;render()}}
var sx=0,sy=0,sd=false;
$('table').addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;sd=true});
window.addEventListener('pointerup',function(e){if(!sd)return;sd=false;var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)<24)return;if(Math.abs(dx)>Math.abs(dy))mv(dx<0?0:1);else mv(dy<0?2:3)});
document.addEventListener('keydown',function(e){var m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();mv(m)}});
K_run(G);
