var P=null,EP=0;
var CO=['#ff5d6c','#4aa3ff','#4cd07a','#ffd75e','#b58cff','#ff9f43','#40d8d0','#ff7ac8','#9aa7b8'];
var G={id:'echo',name:'Pattern Echo',emoji:'🎹',tag:'Watch the pads light up, then repeat the pattern from memory.',
 opts:[{g:'Variant',k:'pads',l:'Pads',v:[[4,'4'],[6,'6'],[9,'9']],def:4},{g:'Variant',k:'mode',l:'Mode',v:[['grow','Growing'],['rev','Reverse'],['fresh','Fresh each round']],def:'grow'},{g:'Settings',k:'speed',l:'Speed',v:[[700,'Slow'],[480,'Normal'],[300,'Fast']],def:480},{g:'Settings',k:'lives',l:'Mistakes allowed',v:[[0,'None'],[2,'2'],[4,'4']],def:0}],
 key:function(s){return s.pads+' pads '+s.mode},unit:'points',
 how:'<p>Watch the pads flash in order, then tap them back in the same order. Each round adds one more step.</p><p><b>Reverse</b> asks for the sequence backwards. <b>Fresh</b> shows a brand new pattern every round. With mistakes allowed, a wrong tap replays the pattern instead of ending the game. Your score is the longest pattern you completed.</p>',start:start,act:act};
function sl(ms){var e=EP;return new Promise(function(r){setTimeout(function(){r(e===EP)},ms)})}
function start(){EP++;P={seq:[],in:0,show:false,lit:-1,round:0,lives:ST.lives,best:0,msg:''};render();next(true)}
function next(first){var n=ST.pads;if(ST.mode==='fresh'){P.seq=[];for(var i=0;i<P.round+1;i++)P.seq.push(R(n))}else P.seq.push(R(n));P.round++;P.in=0;play()}
async function play(){var e=EP;P.show=true;P.msg='Watch…';render();if(!await sl(600))return;for(var i=0;i<P.seq.length;i++){P.lit=P.seq[i];flash();if(!await sl(ST.speed*.7))return;P.lit=-1;flash();if(!await sl(ST.speed*.3))return}P.show=false;P.msg=ST.mode==='rev'?'Your turn — backwards!':'Your turn';render()}
function flash(){document.querySelectorAll('.ep').forEach(function(el,i){el.style.filter=i===P.lit?'brightness(1.8) saturate(1.3)':'';el.style.transform=i===P.lit?'scale(1.06)':''})}
function render(){var n=ST.pads,c=n===4?2:3,s=K_fit(c,20,150),h='<div id="kmsg">'+P.msg+'</div><div class="tg" style="grid-template-columns:repeat('+c+',var(--s));--s:'+Math.min(s,110)+'px;gap:10px">';
  for(var i=0;i<n;i++)h+='<div class="tl ep" data-a="pad" data-i="'+i+'" style="background:'+CO[i]+';border-radius:18px;transition:filter .1s,transform .1s"></div>';
  K_set(h+'</div>');K_hud([['Round',P.round],['Best',P.best],['Lives',ST.lives?P.lives+1:'—']]);K_ctl([['replay','🔁','Replay',P.show||K.over]])}
function need(){return ST.mode==='rev'?P.seq[P.seq.length-1-P.in]:P.seq[P.in]}
async function act(d){if(d.a==='replay'){if(!P.show)play();return}if(d.a!=='pad'||P.show||K.over)return;var i=+d.i;P.lit=i;flash();var e=EP;setTimeout(function(){P.lit=-1;if(e===EP)flash()},160);
  if(i===need()){P.in++;if(P.in===P.seq.length){P.best=P.round;P.msg='Nice! ✔';render();P.show=true;if(!await sl(700))return;next()}}
  else{if(P.lives>0){P.lives--;P.msg='Oops! Replaying…';P.in=0;P.show=true;render();if(!await sl(900))return;play()}else{var sc=P.round-1;K_end('Game over','You completed '+sc+' round'+(sc===1?'':'s'),sc>0,sc,null,true)}}}
K_run(G);
