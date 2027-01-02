var P=null,drag=null;
var CO=['#ff5d6c','#4aa3ff','#4cd07a','#ffd75e','#b58cff','#ff9f43','#40d8d0','#ff7ac8','#9be15d','#c0845a'];
var G={id:'shik',name:'Shikaku',emoji:'🔲',tag:'Divide the grid into rectangles, each holding exactly one number equal to its area.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[5,'5×5'],[7,'7×7'],[9,'9×9'],[11,'11×11']],def:7},{g:'Variant',k:'big',l:'Rectangle size',v:[[4,'Small'],[8,'Medium'],[16,'Large']],def:8},{g:'Settings',k:'err',l:'Flag wrong areas',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+(s.big<5?'small':s.big>9?'large':'med')},unit:'time',low:true,
 how:'<p>Split the whole grid into rectangles. Each rectangle must contain <b>exactly one number</b>, and that number must equal the rectangle\'s area (number of squares).</p><p><b>Drag</b> across squares to draw a rectangle. Tap a drawn rectangle to remove it. <b>Hint</b> draws one correct rectangle.</p>',start:start,act:act};
function split(r,c,h,w,out,mx){var a=h*w;if(a===1||(a<=mx&&Math.random()<(a<=2?.5:.3))){out.push([r,c,h,w]);return}var v=w>h?true:h>w?false:Math.random()<.5;if(w===1)v=false;if(h===1)v=true;if(Math.random()<.2&&h>1&&w>1)v=!v;
  if(v){var k=1+R(w-1);split(r,c,h,k,out,mx);split(r,c+k,h,w-k,out,mx)}else{k=1+R(h-1);split(r,c,k,w,out,mx);split(r+k,c,h-k,w,out,mx)}}
function start(){var n=ST.size,out=[];split(0,0,n,n,out,ST.big);var nums=[];out.forEach(function(q){nums.push([q[0]+R(q[2]),q[1]+R(q[3]),q[2]*q[3]])});
  P={n:n,sol:out,nums:nums,rects:[],hint:null};render()}
function numAt(r,c){return P.nums.filter(function(x){return x[0]===r&&x[1]===c})[0]}
function rectAt(r,c){for(var i=0;i<P.rects.length;i++){var q=P.rects[i];if(r>=q[0]&&r<q[0]+q[2]&&c>=q[1]&&c<q[1]+q[3])return i}return -1}
function valid(q){var cnt=0,a=q[2]*q[3];P.nums.forEach(function(x){if(x[0]>=q[0]&&x[0]<q[0]+q[2]&&x[1]>=q[1]&&x[1]<q[1]+q[3])cnt++&&0});var ns=P.nums.filter(function(x){return x[0]>=q[0]&&x[0]<q[0]+q[2]&&x[1]>=q[1]&&x[1]<q[1]+q[3]});return ns.length===1&&ns[0][2]===a}
function render(){var n=P.n,s=K_fit(n,14,70),h='<div id="sg" class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:0;position:relative;border:2px solid rgba(255,255,255,.4)">',covered=0;
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){var ri=rectAt(r,c),nu=numAt(r,c),q=ri>=0?P.rects[ri]:null,bad=q&&ST.err&&q&&!valid(q);if(q)covered++;
    var br=function(rr,cc){return rectAt(rr,cc)!==ri},bd='border:1px solid rgba(255,255,255,.12);';
    h+='<div data-a="c" data-r="'+r+'" data-c="'+c+'" style="width:'+s+'px;height:'+s+'px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:'+Math.round(s*.5)+'px;'+bd+(q?'background:'+(bad?'rgba(255,93,108,.45)':CO[ri%CO.length]+'99')+';box-shadow:inset '+(c===q[1]?'3px':'0')+' '+(r===q[0]?'3px':'0')+' 0 -0px rgba(0,0,0,0);':'')+(q?'border-top:'+(r===q[0]?'3px solid #fff':'0')+';border-left:'+(c===q[1]?'3px solid #fff':'0')+';border-bottom:'+(r===q[0]+q[2]-1?'3px solid #fff':'0')+';border-right:'+(c===q[1]+q[3]-1?'3px solid #fff':'0')+';':'')+(P.hint&&P.hint[0]<=r&&r<P.hint[0]+P.hint[2]&&P.hint[1]<=c&&c<P.hint[1]+P.hint[3]?'outline:2px dashed #7dffb0;outline-offset:-3px;':'')+(drag&&inDrag(r,c)?'background:rgba(255,215,94,.4);':'')+'">'+(nu?nu[2]:'')+'</div>'}
  K_set(h+'</div>');K_hud([['Covered',covered+'/'+n*n],['Rects',P.rects.length],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint']])}
function inDrag(r,c){var a=drag;return r>=Math.min(a.r0,a.r1)&&r<=Math.max(a.r0,a.r1)&&c>=Math.min(a.c0,a.c1)&&c<=Math.max(a.c0,a.c1)}
function chk(){var n=P.n,tot=0;P.rects.forEach(function(q){if(!valid(q))tot=-1e9;else tot+=q[2]*q[3]});if(tot===n*n)K_end('Grid divided! 🎉','Time '+K_fmt(K_time()),true,Math.round(K_time()))}
function cellOf(e){var el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest&&el.closest('[data-a=c]')}
$('table').addEventListener('pointerdown',function(e){if(K.over||menuOpen)return;var t=cellOf(e);if(!t)return;drag={r0:+t.dataset.r,c0:+t.dataset.c,r1:+t.dataset.r,c1:+t.dataset.c,moved:false}});
window.addEventListener('pointermove',function(e){if(!drag)return;var t=cellOf(e);if(!t)return;var r=+t.dataset.r,c=+t.dataset.c;if(r!==drag.r1||c!==drag.c1){drag.r1=r;drag.c1=c;if(r!==drag.r0||c!==drag.c0){drag.moved=true;render()}}});
window.addEventListener('pointerup',function(){if(!drag)return;var d=drag;drag=null;
  if(!d.moved){var ri=rectAt(d.r0,d.c0);if(ri>=0){K_push(P);P.rects.splice(ri,1);P.hint=null;render()}else render();return}
  var q=[Math.min(d.r0,d.r1),Math.min(d.c0,d.c1),Math.abs(d.r1-d.r0)+1,Math.abs(d.c1-d.c0)+1];K_push(P);
  P.rects=P.rects.filter(function(o){return !(o[0]<q[0]+q[2]&&q[0]<o[0]+o[2]&&o[1]<q[1]+q[3]&&q[1]<o[1]+o[3])});P.rects.push(q);P.hint=null;render();chk()});
function act(d){if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}else if(d.a==='hint'){var w=P.sol.filter(function(s){return !P.rects.some(function(r){return r.join()===s.join()})});if(w.length){var s=w[R(w.length)];K_push(P);P.rects=P.rects.filter(function(o){return !(o[0]<s[0]+s[2]&&s[0]<o[0]+o[2]&&o[1]<s[1]+s[3]&&s[1]<o[1]+o[3])});P.rects.push(s.slice());render();chk()}}}
K_run(G);
