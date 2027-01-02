var P=null;
var CO=['#ff5d6c','#4aa3ff','#4cd07a','#ffd75e','#b58cff','#ff9f43','#40d8d0','#ff7ac8','#9be15d','#c0845a'];
var G={id:'water',name:'Water Sort',emoji:'🧪',tag:'Pour liquids until every tube holds a single colour.',
 opts:[{g:'Variant',k:'cols',l:'Colours',v:[[4,'4'],[6,'6'],[8,'8'],[10,'10']],def:6},{g:'Variant',k:'cap',l:'Tube height',v:[[4,'4'],[5,'5']],def:4},{g:'Variant',k:'blind',l:'Visibility',v:[[false,'Open'],[true,'Blind (only top shown)']],def:false},{g:'Settings',k:'empty',l:'Empty tubes',v:[[1,'1'],[2,'2'],[3,'3']],def:2}],
 key:function(s){return s.cols+'c '+s.cap+'h '+s.empty+'e'+(s.blind?' blind':'')},unit:'moves',low:true,
 how:'<p>Tap a tube to pick it up, then tap another tube to pour. You can pour onto the same colour or into an empty tube, as long as there is room. Sort the colours so every tube is full of a single colour (or empty).</p><p>In <b>Blind</b> mode only the top layer of each tube is visible. Extra empty tubes make it easier.</p>',start:start,act:act};
function start(){var a=[];for(var c=0;c<ST.cols;c++)for(var k=0;k<ST.cap;k++)a.push(c);var t;do{shuf(a);t=[];for(var i=0;i<ST.cols;i++)t.push(a.slice(i*ST.cap,(i+1)*ST.cap));for(i=0;i<ST.empty;i++)t.push([])}while(t.some(function(x){return x.length&&x.every(function(v){return v===x[0]})}));P={t:t,sel:-1,moves:0,rev:[]};render()}
function topRun(x){var n=0,c=x[x.length-1];for(var i=x.length-1;i>=0&&x[i]===c;i--)n++;return n}
function render(){var nt=P.t.length,t=$('table'),per=nt>8?Math.ceil(nt/2):nt,rows=nt>8?2:1,w=Math.min(56,Math.floor((t.clientWidth-20-6*(per-1))/per)),H=Math.min(Math.floor((t.clientHeight-100)/rows)-14,ST.cap*(w*.62)+16),ch=Math.floor((H-10)/ST.cap);
  var h='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px 8px;max-width:'+(per*(w+8))+'px">';
  P.t.forEach(function(x,i){var sel=P.sel===i;h+='<div data-a="tube" data-i="'+i+'" style="width:'+w+'px;height:'+H+'px;border:3px solid '+(sel?'#ffd75e':'rgba(255,255,255,.55)')+';border-top:none;border-radius:0 0 '+w/2+'px '+w/2+'px;display:flex;flex-direction:column-reverse;padding:2px;box-sizing:border-box;transform:translateY('+(sel?-12:0)+'px);transition:transform .12s;background:rgba(255,255,255,.05)">'+x.map(function(c,k){var vis=!ST.blind||k===x.length-1;return '<div style="height:'+ch+'px;background:'+(vis?CO[c]:'#5b5a78')+';border-radius:'+(k===0?'0 0 '+w/2+'px '+w/2+'px':'3px')+';margin-top:1px;display:flex;align-items:center;justify-content:center;font-size:'+Math.round(ch*.5)+'px;color:rgba(0,0,0,.5)">'+(vis?'':'?')+'</div>'}).join('')+'</div>'});
  var done=P.t.filter(function(x){return x.length===ST.cap&&x.every(function(v){return v===x[0]})}).length;
  K_set(h+'</div>');K_hud([['Moves',P.moves],['Solved',done+'/'+ST.cols],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length]])}
function can(a,b){if(a===b)return 0;var x=P.t[a],y=P.t[b];if(!x.length||y.length>=ST.cap)return 0;return !y.length||y[y.length-1]===x[x.length-1]}
function act(d){if(d.a==='tube'){var i=+d.i;if(P.sel<0){if(P.t[i].length){P.sel=i;render()}return}if(P.sel===i){P.sel=-1;render();return}
    if(can(P.sel,i)){K_push(P);var x=P.t[P.sel],y=P.t[i],c=x[x.length-1];while(x.length&&x[x.length-1]===c&&y.length<ST.cap)y.push(x.pop());P.sel=-1;P.moves++;render();
      if(P.t.every(function(z){return !z.length||(z.length===ST.cap&&z.every(function(v){return v===z[0]}))}))K_end('All sorted! 🧪','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}
    else{if(P.t[i].length){P.sel=i}else P.sel=-1;render()}}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;P.sel=-1;render()}}}
K_run(G);
