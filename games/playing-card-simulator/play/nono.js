var P=null,mode='fill';
var G={id:'nono',name:'Nonogram',emoji:'🖼️',tag:'Reveal the hidden picture using the number clues.',
 opts:[{g:'Variant',k:'size',l:'Grid',v:[[5,'5×5'],[7,'7×7'],[10,'10×10'],[12,'12×12']],def:7},{g:'Variant',k:'den',l:'Ink',v:[[.4,'Sparse'],[.55,'Normal'],[.7,'Dense']],def:.55},{g:'Settings',k:'chk',l:'Mistakes',v:[['show','Show instantly'],['hide','Check at end']],def:'show'},{g:'Settings',k:'auto',l:'Dim solved lines',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+Math.round(s.den*100)},unit:'time',low:true,
 how:'<p>The numbers beside each row and column tell you the lengths of the runs of filled squares, in order, separated by at least one gap. Fill squares that must be black, and mark squares that must be empty.</p><p>Tap a square to use the current tool (<b>Fill</b> or <b>Mark ✕</b>); switch with the tool button. Drag to paint a line. <b>Hint</b> fills one correct square.</p>',start:start,act:act};
function clues(a){var o=[],c=0;a.forEach(function(v){if(v)c++;else if(c){o.push(c);c=0}});if(c)o.push(c);return o.length?o:[0]}
function start(){var n=ST.size;mode='fill';var s=[];do{s=[];for(var i=0;i<n*n;i++)s.push(Math.random()<ST.den?1:0)}while(s.indexOf(1)<0);
  P={n:n,s:s,g:s.map(function(){return 0}),err:0,rc:[],cc:[]};for(var r=0;r<n;r++){var a=[],b=[];for(var c=0;c<n;c++){a.push(s[r*n+c]);b.push(s[c*n+r])}P.rc.push(clues(a));P.cc.push(clues(b))}render()}
function lineOk(isRow,k){var n=P.n,a=[],b=[];for(var i=0;i<n;i++){var ix=isRow?k*n+i:i*n+k;a.push(P.g[ix]===1?1:0);b.push(P.s[ix])}return clues(a).join()===clues(b).join()}
function render(){var n=P.n,mr=Math.max.apply(null,P.rc.map(function(x){return x.length})),mc=Math.max.apply(null,P.cc.map(function(x){return x.length})),t=$('table');
  var cw=Math.floor(Math.min((t.clientWidth-16)/(n+mr*.6),(t.clientHeight-16-80)/(n+mc*.8))),cs=Math.max(16,Math.min(cw,44)),cl=Math.round(cs*.62);
  var h='<div style="display:grid;grid-template-columns:'+(mr*cl*.9)+'px repeat('+n+','+cs+'px);gap:2px;touch-action:none" id="ng"><div></div>';
  for(var c=0;c<n;c++){var ok=ST.auto&&lineOk(false,c);h+='<div style="display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font-size:'+Math.round(cs*.4)+'px;font-weight:700;line-height:1.15;opacity:'+(ok?.35:1)+'">'+P.cc[c].map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>'}
  for(var r=0;r<n;r++){var ok2=ST.auto&&lineOk(true,r);h+='<div style="display:flex;justify-content:flex-end;align-items:center;gap:5px;padding-right:5px;font-size:'+Math.round(cs*.42)+'px;font-weight:700;opacity:'+(ok2?.35:1)+'">'+P.rc[r].map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>';
    for(c=0;c<n;c++){var i=r*n+c,v=P.g[i],bad=v===1&&!P.s[i]&&ST.chk==='show',sep=((c+1)%5===0&&c<n-1?'margin-right:3px;':'')+((r+1)%5===0&&r<n-1?'margin-bottom:3px;':'');
      h+='<div class="tl" data-a="c" data-i="'+i+'" style="'+sep+'width:'+cs+'px;height:'+cs+'px;border-radius:5px;font-size:'+Math.round(cs*.6)+'px;'+(v===1?'background:'+(bad?'#ff5d6c':'#ffd75e')+';':'')+'">'+(v===2?'<span style="opacity:.55">✕</span>':'')+'</div>'}}
  K_set(h+'</div>');K_hud([['Tool',mode==='fill'?'Fill ■':'Mark ✕'],['Mistakes',P.err],['Time','0:00','tm']]);K_ctl([['tool','🖌️','Tool: '+(mode==='fill'?'Fill':'Mark')],['hint','💡','Hint']])}
function setc(i,m){var v=P.g[i];if(m==='fill'){if(v===1)P.g[i]=0;else{P.g[i]=1;if(!P.s[i])P.err++}}else P.g[i]=v===2?0:(v===1?1:2)}
function chk(){for(var i=0;i<P.n*P.n;i++)if((P.g[i]===1)!==(P.s[i]===1))return;K_end('Picture revealed! 🎉','Time '+K_fmt(K_time())+' · mistakes '+P.err,true,Math.round(K_time()))}
function act(d){if(d.a==='c'){if(dragged)return;K_push(P);setc(+d.i,mode);render();chk()}else if(d.a==='tool'){mode=mode==='fill'?'mark':'fill';render()}
  else if(d.a==='hint'){var c=[];P.s.forEach(function(v,i){if(v&&P.g[i]!==1)c.push(i)});if(c.length){K_push(P);P.g[c[R(c.length)]]=1;render();chk()}}}
var dragged=false,dm=null,dv=null,seen={};
$('table').addEventListener('pointerdown',function(e){var t=e.target.closest('[data-a=c]');if(!t||K.over)return;dragged=false;dm=+t.dataset.i;dv=P.g[dm];seen={}});
window.addEventListener('pointermove',function(e){if(dm==null||K.over)return;var el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('[data-a=c]');if(!t)return;var i=+t.dataset.i;if(i===dm&&!dragged)return;
  if(!dragged){K_push(P);dragged=true;var o=dm;var want=mode==='fill'?(dv===1?0:1):(dv===2?0:2);P.dw=want;P.g[o]=want;if(mode==='fill'&&want===1&&!P.s[o])P.err++}
  if(!seen[i]&&P.g[i]!==2*(mode==='fill'?0:1)+0||true){if(!seen[i]){seen[i]=1;var want2=P.dw;if(!(mode==='fill'&&P.g[i]===2)&&!(mode==='mark'&&P.g[i]===1)){if(mode==='fill'&&want2===1&&P.g[i]!==1&&!P.s[i])P.err++;P.g[i]=want2}}}render()});
window.addEventListener('pointerup',function(){if(dm!=null){var was=dragged;dm=null;if(was){chk();setTimeout(function(){dragged=false},0)}}});
K_run(G);
