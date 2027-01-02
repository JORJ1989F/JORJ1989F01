var P=null;
var G={id:'hanoi',name:'Tower of Hanoi',emoji:'🗼',tag:'Move the whole stack to the last peg. Never put a big disc on a small one.',
 opts:[{g:'Variant',k:'discs',l:'Discs',v:[[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7'],[8,'8']],def:4},{g:'Variant',k:'pegs',l:'Pegs',v:[[3,'3'],[4,'4']],def:3},{g:'Variant',k:'rule',l:'Rule',v:[['free','Classic'],['adj','Adjacent pegs only']],def:'free'},{g:'Settings',k:'hints',l:'Hints',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.discs+' discs '+s.pegs+' pegs '+s.rule},unit:'moves',low:true,
 how:'<p>Move all the discs from the first peg to the last. You can move only the top disc of a peg, and never place a larger disc on a smaller one. Tap a peg to pick up its top disc, then tap where it should go.</p><p>The <b>Adjacent pegs</b> variant only allows moves between neighbouring pegs. <b>Hint</b> shows the best next move.</p>',start:start,act:act};
function start(){var p=[];for(var i=0;i<ST.pegs;i++)p.push([]);for(var d=ST.discs;d>=1;d--)p[0].push(d);P={p:p,sel:-1,moves:0,hint:null};render()}
function ok(p,a,b){if(a===b||!p[a].length)return false;if(ST.rule==='adj'&&Math.abs(a-b)!==1)return false;var t=p[b][p[b].length-1];return !t||p[a][p[a].length-1]<t}
function enc(p){var s=new Array(ST.discs+1).fill(0);p.forEach(function(a,i){a.forEach(function(d){s[d]=i})});return s.slice(1).join('')}
function hintMove(){var N=ST.discs,Pg=ST.pegs,start=enc(P.p),goal=new Array(N).fill(Pg-1).join('');if(start===goal)return null;
  var prev={},q=[start];prev[start]=null;
  function mvs(s){var top=[];for(var k=0;k<Pg;k++)top.push(99);for(var d=N;d>=1;d--)top[+s[d-1]]=d;var out=[];for(var a=0;a<Pg;a++){if(top[a]===99)continue;for(var b=0;b<Pg;b++){if(a===b)continue;if(ST.rule==='adj'&&Math.abs(a-b)!==1)continue;if(top[b]>top[a]){var t=s.split('');t[top[a]-1]=b;out.push([t.join(''),a,b])}}}return out}
  for(var qi=0;qi<q.length;qi++){var s=q[qi];if(s===goal)break;mvs(s).forEach(function(m){if(!(m[0] in prev)){prev[m[0]]=[s,m[1],m[2]];q.push(m[0])}})}
  var cur=goal,last=null;while(prev[cur]){last=prev[cur];cur=last[0]}
  var x=goal,step=null;while(prev[x]&&prev[x][0]!==start){x=prev[x][0]}step=prev[x];return step?[step[1],step[2]]:null}
function render(){var N=ST.discs,h='<div id="kmsg">'+(P.sel>=0?'Pick a destination':'Tap a peg to lift its top disc')+'</div><div style="display:flex;gap:6px;justify-content:center;width:100%;max-width:440px">',W=Math.min(130,Math.floor(($('table').clientWidth-30)/ST.pegs)),H=Math.min($('table').clientHeight-80,N*26+50);
  P.p.forEach(function(a,i){h+='<div data-a="peg" data-i="'+i+'" style="width:'+W+'px;height:'+H+'px;position:relative;cursor:pointer;'+(P.sel===i?'background:rgba(255,215,94,.18);':P.hint&&P.hint[1]===i?'background:rgba(125,255,176,.2);':'')+'border-radius:10px"><div style="position:absolute;left:50%;bottom:0;width:8px;height:'+(H-6)+'px;margin-left:-4px;background:#c9b48a;border-radius:4px"></div><div style="position:absolute;left:8%;right:8%;bottom:0;height:8px;background:#8c7448;border-radius:4px"></div>';
    a.forEach(function(d,k){var w=22+(W-34)*d/N,sel=P.sel===i&&k===a.length-1;h+='<div style="position:absolute;bottom:'+(8+k*22)+'px;left:50%;width:'+w+'px;margin-left:'+(-w/2)+'px;height:20px;border-radius:10px;background:hsl('+Math.round(d/N*300)+',75%,55%);box-shadow:0 2px 0 rgba(0,0,0,.35)'+(sel?';transform:translateY(-10px);outline:3px solid #ffd75e':'')+(P.hint&&P.hint[0]===i&&k===a.length-1?';outline:3px solid #7dffb0':'')+'"></div>'});
    h+='</div>'});
  var min=ST.pegs===3&&ST.rule==='free'?Math.pow(2,N)-1:'—';
  K_set(h+'</div>');K_hud([['Moves',P.moves],['Time','0:00','tm'],['Minimum',min]]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint',!ST.hints]])}
function act(d){if(d.a==='peg'){var i=+d.i;P.hint=null;if(P.sel<0){if(P.p[i].length){P.sel=i;render()}return}
    if(P.sel===i){P.sel=-1;render();return}if(ok(P.p,P.sel,i)){K_push(P);P.p[i].push(P.p[P.sel].pop());P.sel=-1;P.moves++;render();if(P.p[ST.pegs-1].length===ST.discs)K_end('Tower moved! 🎉','Moves '+P.moves+' · Time '+K_fmt(K_time()),true,P.moves)}else{toast('Not allowed');P.sel=-1;render()}}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;P.sel=-1;render()}}else if(d.a==='hint'){P.hint=hintMove();P.sel=-1;render()}}
K_run(G);
