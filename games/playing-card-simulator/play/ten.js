var P=null,sel=-1;
var G={id:'ten',name:'Ten Pairs',emoji:'🔟',tag:'Clear the number grid by matching pairs that sum to ten or are equal.',
 opts:[{g:'Variant',k:'rule',l:'Pairs match when',v:[['both','Equal or sum to 10'],['sum','Sum to 10'],['eq','Equal']],def:'both'},{g:'Variant',k:'rows',l:'Start rows',v:[[4,'4'],[6,'6'],[8,'8']],def:6},{g:'Settings',k:'adds',l:'Add-row refills',v:[[3,'3'],[5,'5'],[99,'Unlimited']],def:5},{g:'Settings',k:'wrap',l:'Reading-order links',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.rule+' '+s.rows+'r '+(s.adds>9?'inf':s.adds)+'a'+(s.wrap?'':' nw')},unit:'time',low:true,
 how:'<p>Pick two numbers that match: they are <b>equal</b> or add up to <b>10</b> (depending on the variant). They must be next to each other, or in the same row or column with only cleared squares between them. With reading-order links on, the end of one row also links to the start of the next.</p><p>Out of moves? <b>Add rows</b> copies the numbers still on the board to the bottom (limited uses). Clear everything to win.</p>',start:start,act:act};
var W=9;
function start(){var g=[];for(var i=0;i<ST.rows*W;i++)g.push(1+R(9));P={g:g,adds:ST.adds,hint:null};sel=-1;render()}
function match(a,b){if(!a||!b)return false;var s=a+b===10,e=a===b;return ST.rule==='sum'?s:ST.rule==='eq'?e:(s||e)}
function linked(i,j){if(i===j)return false;var g=P.g,r1=Math.floor(i/W),r2=Math.floor(j/W),c1=i%W,c2=j%W;
  if(r1===r2){var a=Math.min(c1,c2),b=Math.max(c1,c2);for(var c=a+1;c<b;c++)if(g[r1*W+c])return false;return true}
  if(c1===c2){a=Math.min(r1,r2);b=Math.max(r1,r2);for(var r=a+1;r<b;r++)if(g[r*W+c1])return false;return true}
  if(ST.wrap){a=Math.min(i,j);b=Math.max(i,j);for(var k=a+1;k<b;k++)if(g[k])return false;return true}return false}
function moves(){var g=P.g,o=[];for(var i=0;i<g.length;i++){if(!g[i])continue;for(var j=i+1;j<g.length;j++){if(g[j]&&match(g[i],g[j])&&linked(i,j))o.push([i,j])}}return o}
function trim(){while(P.g.length>=W&&P.g.slice(-W).every(function(v){return !v}))P.g.length-=W}
function render(){var rows=Math.ceil(P.g.length/W),t=$('table'),s=Math.max(26,Math.min(48,Math.floor((t.clientWidth-20)/W)-3,Math.floor((t.clientHeight-30)/Math.max(rows,8))-3)),h='<div style="display:grid;grid-template-columns:repeat('+W+','+s+'px);gap:3px;max-height:'+(t.clientHeight-20)+'px;overflow-y:auto;touch-action:pan-y;padding:4px;scrollbar-width:none">';
  for(var i=0;i<rows*W;i++){var v=P.g[i];h+='<div class="tl'+(sel===i?' sel':'')+(P.hint&&(P.hint[0]===i||P.hint[1]===i)?' hint':'')+'" data-a="c" data-i="'+i+'" style="width:'+s+'px;height:'+s+'px;font-size:'+Math.round(s*.55)+'px;'+(v?'':'background:transparent;box-shadow:none;')+'">'+(v||'')+'</div>'}
  var left=P.g.filter(Boolean).length;K_set(h+'</div>');K_hud([['Left',left],['Refills',P.adds>9?'∞':P.adds],['Time','0:00','tm']]);K_ctl([['add','➕','Add rows',P.adds<=0],['hint','💡','Hint']])}
function fin(){var left=P.g.filter(Boolean).length;if(!left)return K_end('Board cleared! 🎉','Time '+K_fmt(K_time()),true,Math.round(K_time()));if(!moves().length&&P.adds<=0)K_end('No moves left','Numbers remaining: '+left,false)}
function act(d){if(d.a==='c'){var i=+d.i;P.hint=null;if(!P.g[i]){sel=-1;render();return}if(sel<0||sel===i){sel=sel===i?-1:i;render();return}
    if(match(P.g[sel],P.g[i])&&linked(sel,i)){K_push(P);P.g[sel]=0;P.g[i]=0;sel=-1;trim();render();fin()}else{sel=i;render()}}
  else if(d.a==='add'&&P.adds>0){K_push(P);var add=P.g.filter(Boolean);P.g=P.g.concat(add);if(P.g.length%W){for(var k=P.g.length%W;k<W;k++)P.g.push(0)}if(P.adds<99)P.adds--;sel=-1;render()}
  else if(d.a==='hint'){var m=moves();if(m.length){P.hint=m[R(m.length)];sel=-1;render()}else toast(P.adds>0?'No moves — try Add rows':'No moves left')}}
K_run(G);
