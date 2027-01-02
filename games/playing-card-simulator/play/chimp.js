var G={id:'chimp',name:'Chimp Memory',emoji:'🐒',tag:'Numbers flash on the board. Tap them in order after they vanish.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Hide on first tap'],['flash','Flash then hide'],['letters','Letters']],def:'classic'},
 {g:'Variant',k:'board',l:'Board',v:[['5x7','5×7'],['6x8','6×8']],def:'5x7'},
 {g:'Settings',k:'start',l:'Start with',v:[[4,'4'],[5,'5'],[6,'6']],def:4},
 {g:'Settings',k:'strikes',l:'Strikes',v:[[1,'1'],[3,'3'],[5,'5']],def:3},
 {g:'Settings',k:'flash',l:'Flash time',h:'Flash mode only',v:[[1200,'1.2 s'],[2200,'2.2 s'],[3500,'3.5 s']],def:2200}],
 key:function(s){return s.mode+' '+s.board+' st'+s.start+' x'+s.strikes},fmt:function(v){return v+' items'},
 how:'<p>Some squares hold numbers. Tap them from 1 upwards. In <b>Hide on first tap</b> the rest of the numbers vanish as soon as you tap 1. In <b>Flash then hide</b> they disappear after a short time. <b>Letters</b> uses A, B, C… instead of numbers.</p><p>A wrong tap is a strike and gives you a fresh board of the same size. Finish a board and you get one more item. Your score is the biggest board you cleared.</p>',start:start,act:function(){}};
function lab(i){return ST.mode==='letters'?String.fromCharCode(64+i):String(i)}
function start(){var g=ST.board.split('x');P={c:+g[0],r:+g[1],n:ST.start,strikes:ST.strikes,best:0};board()}
function board(){var tot=P.c*P.r,cells=[];for(var i=0;i<tot;i++)cells.push(i);shuf(cells);P.pos=cells.slice(0,P.n);P.next=1;P.hid=false;P.dn={};draw();pd(tap);
  if(ST.mode==='flash')later(ST.flash,function(){P.hid=true;draw()})}
function draw(){var s=Math.min(70,K_fit(Math.max(P.c,P.r*.72),12,6)),w=Math.floor(Math.min($('table').clientWidth-10,$('table').clientHeight*P.c/P.r)/P.c)-4;s=Math.max(26,Math.min(70,w));
  var h='<div id="kmsg"></div><div style="display:grid;grid-template-columns:repeat('+P.c+','+s+'px);gap:4px">';
  for(var i=0;i<P.c*P.r;i++){var k=P.pos.indexOf(i),v=k+1;if(k<0||P.dn[v]){h+='<div style="width:'+s+'px;height:'+s+'px"></div>';continue}
    h+='<div class="big" data-v="'+v+'" style="width:'+s+'px;height:'+s+'px;border-radius:9px;font-size:'+Math.round(s*.55)+'px;'+(P.hid?'background:#fff;color:#fff':'background:rgba(255,255,255,.14);border:2px solid #fff;color:#fff')+'">'+(P.hid?'':lab(v))+'</div>'}
  K_set(h+'</div>');K_hud([['Items',P.n],['Next',lab(P.next)],['Strikes',P.strikes]]);K_ctl([])}
function tap(e){var t=e.target.closest('[data-v]');if(!t||P.fb)return;var v=+t.dataset.v;
  if(v===P.next){P.dn[v]=1;if(v===1&&ST.mode==='classic')P.hid=true;P.next++;
    if(P.next>P.n){P.best=P.n;P.n++;if(P.n>P.c*P.r-2){K_end('Perfect board!','You cleared '+P.best+' items',true,P.best,500,true);return}P.fb=1;P.hid=false;draw();later(500,function(){P.fb=0;board()});return}draw()}
  else{P.strikes--;if(P.strikes<=0){K_end('Out of strikes','Biggest board cleared: '+P.best,P.best>0,P.best,500,true);return}toast('Strike! New board');P.fb=1;later(700,function(){P.fb=0;board()})}}
K_run(G);
