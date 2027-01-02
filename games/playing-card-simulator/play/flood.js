var P=null;
var CO=['#ff5d6c','#4aa3ff','#4cd07a','#ffd75e','#b58cff','#ff9f43'];
var G={id:'flood',name:'Flood Fill',emoji:'🌊',tag:'Flood the whole board with one colour within the move limit.',
 opts:[{g:'Variant',k:'size',l:'Board',v:[[8,'8×8'],[12,'12×12'],[16,'16×16']],def:12},{g:'Variant',k:'cols',l:'Colours',v:[[4,'4'],[5,'5'],[6,'6']],def:5},{g:'Variant',k:'start',l:'Start from',v:[['corner','Corner'],['center','Centre']],def:'corner'},{g:'Settings',k:'lim',l:'Move limit',v:[[1.25,'Generous'],[1,'Normal'],[.85,'Tight']],def:1}],
 key:function(s){return s.size+'x'+s.size+' '+s.cols+'c '+s.start+(s.lim<1?' tight':s.lim>1?' easy':'')},unit:'moves',low:true,
 how:'<p>You control the flooded area that starts from the corner (or the centre). Tap a colour to flood your whole area with it; it swallows every touching square of that colour. Make the entire board one colour before the move limit runs out.</p>',start:start,act:act};
function start(){var n=ST.size,g=[];for(var i=0;i<n*n;i++)g.push(R(ST.cols));var o=ST.start==='corner'?0:Math.floor(n/2)*n+Math.floor(n/2);
  P={n:n,g:g,o:o,moves:0,lim:Math.round((n*ST.cols*.9+n)*.5*ST.lim*(ST.start==='center'?.75:1))};if(allSame())start();else render()}
function allSame(){return P.g.every(function(v){return v===P.g[0]})}
function region(){var n=P.n,c=P.g[P.o],seen={},st=[P.o];seen[P.o]=1;while(st.length){var x=st.pop(),r=Math.floor(x/n),cc=x%n;[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(function(p){if(p[0]<0||p[1]<0||p[0]>=n||p[1]>=n)return;var y=p[0]*n+p[1];if(!seen[y]&&P.g[y]===c){seen[y]=1;st.push(y)}})}return seen}
function render(){var n=P.n,s=K_fit(n,12,130),reg=region(),h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px;gap:0;border-radius:8px;overflow:hidden">';
  for(var i=0;i<n*n;i++)h+='<div style="width:'+s+'px;height:'+s+'px;background:'+CO[P.g[i]]+(i===P.o?';box-shadow:inset 0 0 0 3px rgba(255,255,255,.9)':'')+'"></div>';
  h+='</div><div style="display:flex;gap:10px;margin-top:14px">';for(var c=0;c<ST.cols;c++)h+='<button data-a="col" data-i="'+c+'" style="width:44px;height:44px;border-radius:50%;border:3px solid '+(P.g[P.o]===c?'#fff':'rgba(255,255,255,.25)')+';background:'+CO[c]+'"></button>';
  K_set(h+'</div>');K_hud([['Moves',P.moves+' / '+P.lim],['Flooded',Object.keys(reg).length+'/'+n*n],['Time','0:00','tm']]);K_ctl([['undo','↶','Undo',!K.hist.length]])}
function act(d){if(d.a==='col'){var c=+d.i;if(c===P.g[P.o])return;K_push(P);var reg=region();for(var k in reg)P.g[k]=c;P.moves++;render();if(allSame())K_end('Flooded! 🌊','Moves '+P.moves+' of '+P.lim,true,P.moves);else if(P.moves>=P.lim)K_end('Out of moves','The board is not fully flooded.',false)}
  else if(d.a==='undo'){var o=K_pop();if(o){P=o;render()}}}
K_run(G);
