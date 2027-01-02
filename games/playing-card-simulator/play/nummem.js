var G={id:'nummem',name:'Number Memory',emoji:'🔢',tag:'Memorise the string before it vanishes, then type it back.',
 opts:[{g:'Variant',k:'kind',l:'Characters',v:[['digits','Digits'],['letters','Letters'],['mixed','Digits + letters']],def:'digits'},
 {g:'Variant',k:'start',l:'Start length',v:[[3,'3'],[5,'5'],[7,'7']],def:3},
 {g:'Settings',k:'speed',l:'Show time',h:'Per character',v:[[500,'Quick'],[800,'Normal'],[1200,'Relaxed']],def:800},
 {g:'Settings',k:'lives',l:'Lives',v:[[1,'1'],[3,'3']],def:3}],
 key:function(s){return s.kind+' '+s.start+' s'+s.speed+' l'+s.lives},fmt:function(v){return v+' chars'},
 how:'<p>A string of characters flashes on screen. When it disappears, type it back from memory. Every success adds one character to the next string.</p><p>A wrong answer costs a life and shows you the right string. Your score is the longest string you got right.</p>',start:start,act:act};
var AL='ABCDEFGHJKLMNPQRSTUVWXYZ';
function pool(){return ST.kind==='digits'?'0123456789':ST.kind==='letters'?AL:'0123456789'+AL}
function start(){P={len:ST.start,seq:'',inp:'',ph:'show',lives:ST.lives,best:0};round()}
function round(){var p=pool(),s='';for(var i=0;i<P.len;i++)s+=p[R(p.length)];P.seq=s;P.inp='';P.ph='show';draw();var d=Math.max(1500,P.len*ST.speed);later(60,function(){var b=$('nbar');if(b){b.style.transition='width '+d+'ms linear';b.style.width='0%'}});later(d,function(){P.ph='in';draw()})}
function hud(){K_hud([['Length',P.len],['Lives',ST.lives>1?'❤'.repeat(Math.max(0,P.lives)):(P.lives?'❤':'—')],['Best',P.best||'—']])}
function draw(){var h='<div id="kmsg">'+(P.ph==='show'?'Memorise it!':P.ph==='in'?'Type what you saw':P.msg||'')+'</div>';
  if(P.ph==='show')h+='<div style="font-size:'+Math.min(60,Math.floor(340/P.len*1.35))+'px;font-weight:900;letter-spacing:.12em;margin:26px 0;color:#ffd75e;word-break:break-all;text-align:center;padding:0 10px">'+P.seq+'</div><div style="width:70%;height:8px;background:#fff3;border-radius:5px;overflow:hidden"><div id="nbar" style="height:100%;width:100%;background:#ffd75e"></div></div>';
  else{var sl='';for(var i=0;i<P.len;i++)sl+='<span style="display:inline-block;min-width:'+Math.min(34,Math.floor(330/P.len)-6)+'px;border-bottom:4px solid '+(P.ph==='fb'?(P.inp[i]===P.seq[i]?'#4cd07a':'#ff5d6c'):'#fff8')+';margin:0 3px;font-size:'+Math.min(34,Math.floor(330/P.len)+2)+'px;font-weight:900;text-align:center;height:1.3em;line-height:1.3em">'+(P.ph==='fb'?P.seq[i]:(P.inp[i]||''))+'</span>';
    h+='<div style="margin:22px 0;text-align:center;display:flex;flex-wrap:wrap;justify-content:center;max-width:360px">'+sl+'</div>';
    if(P.ph==='in'){var ks=pool().split('').map(function(c){return [c,c]});var cols=ST.kind==='digits'?5:8;ks.push(['<','⌫','neg']);h+=keypad(ks,cols)}}
  K_set(h);hud();K_ctl([])}
function act(d){if(d.a!=='k'||P.ph!=='in')return;if(d.v==='<'){P.inp=P.inp.slice(0,-1);draw();return}P.inp+=d.v;
  if(P.inp.length>=P.len){var ok=P.inp===P.seq;if(ok){P.best=P.len;P.len++;P.ph='fb';P.msg='Correct! ✔';draw();later(600,round)}
   else{P.lives--;P.ph='fb';P.msg='It was shown above';draw();if(P.lives<=0){K_end('Game over','Longest string: '+P.best+' characters',P.best>0,P.best,900,true)}else later(1700,round)}}else draw()}
K_run(G);
