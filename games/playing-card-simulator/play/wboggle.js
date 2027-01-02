var P=null,PFX=null;
var G={id:'wboggle',name:'Letter Grid',emoji:'🔠',tag:'Swipe across neighbouring letters to spell as many words as you can.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Classic'],['target','Score target'],['hunt','Hidden long word']],def:'classic'},
 {g:'Board',k:'size',l:'Grid size',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},
 {g:'Settings',k:'time',l:'Time',v:[[90,'1:30'],[180,'3:00'],[300,'5:00'],[0,'None']],def:180},
 {g:'Settings',k:'min',l:'Shortest word',v:[[3,'3'],[4,'4'],[5,'5']],def:4}],
 get low(){return false},key:function(s){return s.mode+' '+s.size+' '+s.time+' '+s.min},fmt:function(v){return v+' pts'},
 how:'<p>Drag your finger across touching letters (sideways, up, down or diagonal) to spell a word, then let go. You can also tap letters one by one and press ✔. Each letter can be used once per word.</p><p><b>Classic</b> scores points by length. <b>Score target</b> asks for a points goal. <b>Hidden long word</b> plants a long word somewhere on the grid — find it to win. The grid is always checked to contain plenty of words.</p>',start:start,act:act};
var LW='eeeeeeeeeeeeaaaaaaaaaiiiiiiiiioooooooonnnnnnrrrrrrttttttllllssssuuuuddddgggbbccmmppffhhvvwwyykjxqz';
function pf(){if(PFX)return;PFX={};ALLW.forEach(function(w){for(var i=1;i<=w.length;i++)PFX[w.slice(0,i)]=PFX[w.slice(0,i)]||(i===w.length?2:1);if(w.length)PFX[w]=2})}
function solve(g,n,min){pf();var res={};function d(r,c,s,u){var l=g[r*n+c];if(l==='q')l='q';s+=l;var f=PFX[s];if(!f)return;if(f===2&&s.length>=min)res[s]=1;u[r*n+c]=1;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=r+a,cc=c+b;if((a||b)&&rr>=0&&rr<n&&cc>=0&&cc<n&&!u[rr*n+cc])d(rr,cc,s,u)}u[r*n+c]=0}
 for(var r=0;r<n;r++)for(var c=0;c<n;c++)d(r,c,'',{});return res}
function plant(g,n,w){var path=[];function d(i,r,c,u){if(g[r*n+c]!==undefined&&g[r*n+c]!==null&&g[r*n+c]!==w[i]&&u.f)return false;return false}
 for(var t=0;t<40;t++){var r=R(n),c=R(n),u={},p=[[r,c]];u[r*n+c]=1;var ok=true;for(var i=1;i<w.length;i++){var nb=[];for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=p[i-1][0]+a,cc=p[i-1][1]+b;if((a||b)&&rr>=0&&rr<n&&cc>=0&&cc<n&&!u[rr*n+cc])nb.push([rr,cc])}if(!nb.length){ok=false;break}var q=pick(nb);p.push(q);u[q[0]*n+q[1]]=1}
  if(ok){p.forEach(function(q,i){g[q[0]*n+q[1]]=w[i]});return true}}return false}
function start(){var n=ST.size,need=n===3?8:n===4?30:n===5?60:90,g,sol,hw=null,tries=0;
 do{g=[];for(var i=0;i<n*n;i++)g.push(LW[R(LW.length)]);hw=null;if(ST.mode==='hunt'){var L=Math.min(n*n,n===3?6:n===4?7:n===5?8:9),cands=cl(L).filter(function(w){return w.indexOf('q')<0});hw=pick(cands);plant(g,n,hw)}sol=solve(g,n,ST.min);tries++}while((Object.keys(sol).length<need||(hw&&!sol[hw]))&&tries<60);
 var tot=0;Object.keys(sol).forEach(function(w){tot+=pts(w.length)});var tgt=Math.max(10,Math.round(tot*.4/5)*5);
 P={n:n,g:g,sol:sol,tot:tot,tgt:tgt,hw:hw,found:[],pts:0,path:[],over:0,t0:Date.now(),tap:false};draw();
 loop(function(){hudu();if(ST.time&&Date.now()-P.t0>=ST.time*1000&&!P.over)fin()})}
function hudu(){var tl2=ST.time?K_fmt(Math.max(0,ST.time-Math.floor((Date.now()-P.t0)/1000))):K_fmt((Date.now()-P.t0)/1000);K_hud([['Score',P.pts+(ST.mode==='target'?'/'+P.tgt:'')],['Words',P.found.length+'/'+Object.keys(P.sol).length],[ST.time?'Left':'Time',tl2]])}
function draw(){var T=$('table'),n=P.n,bs=Math.min(T.clientWidth-16,Math.floor(T.clientHeight*.62)),cs=Math.floor(bs/n),h='<div id="cw" class="tc" style="height:30px;font:900 22px Roboto;margin:2px 0;color:#ffd75e;letter-spacing:.06em"></div><div id="gb" style="position:relative;width:'+cs*n+'px;height:'+cs*n+'px;margin:0 auto;touch-action:none">';
 P.g.forEach(function(l,i){var r=Math.floor(i/n),c=i%n;h+='<div class="wt f" data-i="'+i+'" style="position:absolute;left:'+c*cs+'px;top:'+r*cs+'px;width:'+(cs-6)+'px;height:'+(cs-6)+'px;margin:3px;font-size:'+Math.round(cs*.5)+'px">'+l+'</div>'});
 h+='</div><div id="fl" class="wlist" style="margin-top:6px;gap:3px;flex:1;overflow:auto;align-content:flex-start"></div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%">'+h+'</div>');K_ctl([['ok','✔','Submit'],['clr','✖','Clear'],['fin','🏁','Finish']]);hudu();fl();bind()}
function fl(){var e=$('fl');if(e)e.innerHTML=P.found.slice().reverse().map(function(w){return '<span class="chip">'+w+'</span>'}).join('')}
function cellAt(e){var b=$('gb').getBoundingClientRect(),cs=b.width/P.n,x=(e.clientX-b.left)/cs,y=(e.clientY-b.top)/cs;if(x<0||y<0||x>=P.n||y>=P.n)return -1;var fx=x%1,fy=y%1;if(fx<.15||fx>.85||fy<.15||fy>.85)return -2;return Math.floor(y)*P.n+Math.floor(x)}
function adj(a,b){var n=P.n,ra=Math.floor(a/n),ca=a%n,rb=Math.floor(b/n),cb=b%n;return a!==b&&Math.abs(ra-rb)<=1&&Math.abs(ca-cb)<=1}
function hl(){document.querySelectorAll('#gb .wt').forEach(function(e){var i=+e.dataset.i,k=P.path.indexOf(i);e.className='wt '+(k>=0?'s':'f')});var w=P.path.map(function(i){return P.g[i]}).join('').toUpperCase();var e=$('cw');if(e)e.textContent=w}
function bind(){var T=$('table'),down=false,start0=0;T.onpointerdown=function(e){if(menuOpen||modalOpen||K.over||P.over)return;var i=cellAt(e);if(i<0)return;down=true;start0=P.path.length;
  var k=P.path.indexOf(i);if(P.tap&&P.path.length&&adj(P.path[P.path.length-1],i)&&k<0)P.path.push(i);else if(P.tap&&k>=0&&k===P.path.length-1){P.path.pop()}else{P.path=[i];P.tap=false}hl()};
 T.onpointermove=function(e){if(!down||P.over)return;var i=cellAt(e);if(i<0)return;var l=P.path[P.path.length-1];if(i===l)return;var k=P.path.indexOf(i);if(k>=0&&k===P.path.length-2){P.path.pop();hl();return}if(k<0&&adj(l,i)){P.path.push(i);P.tap=false;hl()}};
 T.onpointerup=function(e){if(!down)return;down=false;if(P.over)return;if(P.path.length>1&&!P.tap&&P.moved!==0){P.mv=1}
  if(P.path.length<=1||(start0&&P.tap)){P.tap=true;return}if(P.path.length>=2){var wasTap=P.tap;if(!wasTap)submit()}}}
function submit(){var w=P.path.map(function(i){return P.g[i]}).join('');P.path=[];P.tap=false;hl();if(w.length<ST.min){if(w.length>1)toast('Too short');return}if(P.found.indexOf(w)>=0){toast('Already found');return}
 if(P.sol[w]){P.found.push(w);var p=pts(w.length);P.pts+=p;toast('+'+p+' '+w.toUpperCase());fl();hudu();
  if(ST.mode==='hunt'&&w===P.hw){fin(true)}else if(ST.mode==='target'&&P.pts>=P.tgt)fin(true)}
 else{toast(isW(w)?'Word not on this grid path':'Not a word')}}
function act(d){if(P.over)return;if(d.a==='ok'){if(P.path.length>1)submit()}else if(d.a==='clr'){P.path=[];P.tap=false;hl()}else if(d.a==='fin')fin()}
function fin(w){P.over=1;var miss=Object.keys(P.sol).filter(function(x){return P.found.indexOf(x)<0}).sort(function(a,b){return b.length-a.length}).slice(0,6).map(wup).join(', ');
 var win=ST.mode==='classic'?true:!!w;K_end(win?'Time!':'Time up',ST.mode==='hunt'?(w?'You found '+P.hw.toUpperCase()+'!':'The hidden word was '+P.hw.toUpperCase()):P.pts+' pts · '+P.found.length+' words'+(miss?'<br>Missed: '+miss:''),ST.mode==='classic'||w,P.pts,400,true)}
K_run(G);
