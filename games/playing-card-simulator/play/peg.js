var P=null;
var BO={eng:'English cross',eur:'European',tri:'Triangle',plus:'Small plus',diam:'Diamond'};
var G={id:'peg',name:'Peg Solitaire',emoji:'📍',tag:'Jump pegs over each other and leave just one standing.',
 opts:[{g:'Variant',k:'board',l:'Board',v:[['eng','English cross'],['eur','European'],['tri','Triangle'],['plus','Small plus'],['diam','Diamond']],def:'eng'},{g:'Variant',k:'diag',l:'Jumps',v:[[false,'Straight only'],[true,'Diagonals too']],def:false},{g:'Settings',k:'hints',l:'Hint button',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.board+(s.diag?' diag':'')},unit:'pegs',low:true,
 how:'<p>Tap a peg, then tap an empty hole two steps away to jump over the peg between them and remove it. Keep jumping until no jumps are left. Finish with <b>one</b> peg for a perfect game — in the English and European boards, ending in the centre is the classic challenge.</p><p>Fewer pegs left is better. <b>Hint</b> shows a legal jump.</p>',start:start,act:act};
function shape(){var b=ST.board,m=[],i,j;
  if(b==='eng'||b==='eur'||b==='plus'){var n=b==='plus'?5:7;for(i=0;i<n;i++){m.push([]);for(j=0;j<n;j++){var k=b==='plus'?1:2,c=(i<k||i>=n-k)&&(j<k||j>=n-k);if(b==='eur'){var cn=(i===0||i===n-1)&&(j<2||j>=n-2)||(j===0||j===n-1)&&(i<2||i>=n-2);m[i].push(cn?0:1)}else m[i].push(c?0:1)}}
    if(b==='plus'){m=[[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]]}return {m:m,c:[Math.floor(n/2),Math.floor(n/2)]}}
  if(b==='tri'){for(i=0;i<5;i++){m.push([]);for(j=0;j<5;j++)m[i].push(j<=i?1:0)}return {m:m,c:[2,1]}}
  for(i=0;i<7;i++){m.push([]);for(j=0;j<7;j++)m[i].push(Math.abs(i-3)+Math.abs(j-3)<=3?1:0)}return {m:m,c:[3,3]}}
function start(){var s=shape(),g=s.m.map(function(r){return r.map(function(v){return v?1:-1})});g[s.c[0]][s.c[1]]=0;P={g:g,sel:null,hint:null};render()}
function dirs(){var d=[[0,1],[1,0],[0,-1],[-1,0]];if(ST.board==='tri'||ST.diag){d=d.concat(ST.board==='tri'?[[1,1],[-1,-1]]:[[1,1],[1,-1],[-1,1],[-1,-1]])}return d}
function jumps(r,c){var o=[],g=P.g;if(g[r][c]!==1)return o;dirs().forEach(function(d){var a=r+d[0],b=c+d[1],r2=r+2*d[0],c2=c+2*d[1];if(g[a]&&g[a][b]===1&&g[r2]&&g[r2][c2]===0)o.push([r2,c2,a,b])});return o}
function all(){var o=[];P.g.forEach(function(row,r){row.forEach(function(v,c){jumps(r,c).forEach(function(j){o.push([r,c,j])})})});return o}
function left(){var n=0;P.g.forEach(function(r){r.forEach(function(v){if(v===1)n++})});return n}
function render(){var R_=P.g.length,C=P.g[0].length,s=K_fit(Math.max(R_,C),16,70),tri=ST.board==='tri',h='<div class="tg" style="grid-template-columns:repeat('+C+',var(--s));--s:'+s+'px;gap:3px">';
  var tg=P.sel?jumps(P.sel[0],P.sel[1]).map(function(j){return j[0]+','+j[1]}):[];
  P.g.forEach(function(row,r){row.forEach(function(v,c){if(v<0){h+='<div style="width:'+s+'px;height:'+s+'px"></div>';return}
    var isSel=P.sel&&P.sel[0]===r&&P.sel[1]===c,isT=tg.indexOf(r+','+c)>=0,hn=P.hint&&(P.hint[0]===r&&P.hint[1]===c||P.hint[2][0]===r&&P.hint[2][1]===c);
    h+='<div data-a="c" data-r="'+r+'" data-c="'+c+'" class="tl" style="width:'+s+'px;height:'+s+'px;border-radius:50%;padding:0;'+(isT?'box-shadow:0 0 0 3px #7dffb0;':hn?'box-shadow:0 0 0 3px #ffd75e;':'')+'">'+(v===1?'<span style="display:block;width:70%;height:70%;margin:15%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e0953a);'+(isSel?'transform:scale(1.15);box-shadow:0 0 0 3px #fff':'')+'"></span>':'')+'</div>'})});
  K_set(h+'</div>');K_hud([['Pegs left',left()],['Moves',P.mv||0],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length],['hint','💡','Hint',!ST.hints]])}
function endChk(){if(all().length)return;var l=left(),c=shape().c,ctr=P.g[c[0]][c[1]]===1&&l===1;K_end(l===1?(ctr?'Perfect — centre! 🏆':'One peg left! 🎉'):'No more jumps',l+' peg'+(l===1?'':'s')+' left',l===1,l,null,true)}
function act(d){if(d.a==='c'){var r=+d.r,c=+d.c,g=P.g;P.hint=null;
    if(g[r][c]===1){P.sel=jumps(r,c).length?[r,c]:null;render();return}
    if(g[r][c]===0&&P.sel){var j=jumps(P.sel[0],P.sel[1]).filter(function(x){return x[0]===r&&x[1]===c})[0];if(j){K_push(P);g[P.sel[0]][P.sel[1]]=0;g[j[2]][j[3]]=0;g[r][c]=1;P.sel=null;P.mv=(P.mv||0)+1;render();endChk();return}}
    P.sel=null;render()}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}
  else if(d.a==='hint'){var a=all();if(a.length){var x=a[R(a.length)];P.hint=[x[0],x[1],[x[2][0],x[2][1]]];P.sel=null;render()}}}
K_run(G);
