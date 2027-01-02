var P=null,pick=-1,op=null;
var G={id:'m24',name:'Make 24',emoji:'🧮',tag:'Combine four numbers with + − × ÷ to hit the target.',
 opts:[{g:'Variant',k:'tgt',l:'Target',v:[[10,'10'],[24,'24'],[36,'36'],[100,'100']],def:24},{g:'Variant',k:'max',l:'Numbers up to',v:[[6,'6'],[9,'9'],[13,'13']],def:9},{g:'Variant',k:'cnt',l:'Numbers',v:[[3,'3'],[4,'4'],[5,'5']],def:4},{g:'Settings',k:'sets',l:'Puzzles per game',v:[[1,'1'],[5,'5'],[10,'10']],def:5}],
 key:function(s){return 'to '+s.tgt+' '+s.cnt+'n 1-'+s.max+' x'+s.sets},unit:'time',low:true,
 how:'<p>Use every number exactly once, combining two at a time with <b>+ − × ÷</b>, to make the target. Tap a number, then an operator, then a second number. The result replaces them. Every puzzle is solvable.</p><p><b>Hint</b> shows a first step of a solution (+15 s). <b>Skip</b> swaps the puzzle (+30 s).</p>',start:start,act:act};
function solve(a,t){var res=null;function rec(x,steps){if(res)return;if(x.length===1){if(Math.abs(x[0].v-t)<1e-6)res=steps;return}
  for(var i=0;i<x.length;i++)for(var j=0;j<x.length;j++){if(i===j)continue;var A=x[i],B=x[j],rest=x.filter(function(_,k){return k!==i&&k!==j});
    [['+',A.v+B.v],['−',A.v-B.v],['×',A.v*B.v],['÷',B.v?A.v/B.v:null]].forEach(function(o){if(o[1]==null||res)return;if((o[0]==='+'||o[0]==='×')&&i>j)return;if(o[0]==='−'&&o[1]<0)return;rec(rest.concat([{v:o[1]}]),steps.concat([[A.v,o[0],B.v,o[1]]]))})}}
  rec(a.map(function(v){return {v:v}}),[]);return res}
function gen(){for(var k=0;k<400;k++){var a=[];for(var i=0;i<ST.cnt;i++)a.push(1+R(ST.max));var s=solve(a,ST.tgt);if(s)return {a:a,s:s}}return {a:[ST.tgt],s:[]}}
function start(){P={done:0,pen:0,set:null,items:[],hist2:0};newSet()}
function newSet(){var g=gen();P.set=g;P.items=g.a.slice();pick=-1;op=null;K.hist=[];render()}
function fmt(v){return Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):(Math.round(v*100)/100).toString()}
function render(){var h='<div id="kmsg">Make <b style="font-size:1.4em;color:#ffd75e">'+ST.tgt+'</b></div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:360px">';
  P.items.forEach(function(v,i){h+='<div class="tl'+(pick===i?' sel':'')+'" data-a="n" data-i="'+i+'" style="width:78px;height:78px;font-size:'+(String(fmt(v)).length>4?20:32)+'px;border-radius:16px">'+fmt(v)+'</div>'});
  h+='</div><div style="display:flex;gap:10px;margin-top:18px">';['+','−','×','÷'].forEach(function(o){h+='<button data-a="op" data-o="'+o+'" style="width:60px;height:60px;border-radius:50%;border:0;font:900 28px Roboto,Arial,sans-serif;cursor:pointer;background:'+(op===o?'#ffd75e':'rgba(255,255,255,.2)')+';color:'+(op===o?'#2a1d00':'#fff')+'">'+o+'</button>'});
  h+='</div>';K_set(h);K_hud([['Puzzle',(P.done+1)+'/'+ST.sets],['Time','0:00','tm'],['Penalty','+'+P.pen+'s']]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint'],['skip','⏭️','Skip']])}
function act(d){if(d.a==='n'){var i=+d.i;if(pick>=0&&op&&i!==pick){K_push({items:P.items.slice(),p:P.done});var A=P.items[pick],B=P.items[i],r=op==='+'?A+B:op==='−'?A-B:op==='×'?A*B:A/B;if(op==='÷'&&Math.abs(B)<1e-9){toast('Cannot divide by zero');return}
      var rest=P.items.filter(function(_,k){return k!==pick&&k!==i});rest.push(r);P.items=rest;pick=-1;op=null;render();
      if(P.items.length===1){if(Math.abs(P.items[0]-ST.tgt)<1e-6){P.done++;if(P.done>=ST.sets){var t=Math.round(K_time()+P.pen);K_end('All '+ST.sets+' solved! 🎉','Time '+K_fmt(t),true,t)}else{toast('Solved! Next puzzle');setTimeout(newSet,350)}}else{toast('That makes '+fmt(P.items[0])+' — undo and retry')}}return}
    pick=pick===i?-1:i;render()}
  else if(d.a==='op'){op=op===d.o?null:d.o;render()}
  else if(d.a==='undo'){var o=K_pop();if(o){P.items=o.items;pick=-1;op=null;render()}}
  else if(d.a==='hint'){var s=solve(P.items,ST.tgt);if(s&&s.length){P.pen+=15;toast('Try '+fmt(s[0][0])+' '+s[0][1]+' '+fmt(s[0][2])+' (+15s)');render()}else{toast('Undo — this path cannot reach the target')}}
  else if(d.a==='skip'){P.pen+=30;newSet()}}
function K_hist_dummy(){}
K_run(G);
