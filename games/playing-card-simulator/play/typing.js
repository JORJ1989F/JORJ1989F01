var W1='cat dog sun sky run map red box cup hat pen jam fox owl bat ice fire lake rain wind moon star tree fish bird cake milk rice book door road king play jump walk talk song gold blue snow farm ship'.split(' ');
var W2='apple tiger green river cloud storm bread plant house chair table music dream light sleep happy smile ocean beach forest garden window bridge pencil planet rocket castle purple yellow orange silver market summer winter flower animal button'.split(' ');
var W3='elephant mountain umbrella calendar notebook keyboard adventure chocolate blueberry butterfly dinosaur telescope firework treasure sandwich lightning waterfall rainbow strawberry basketball'.split(' ');
var PH=['the quick brown fox jumps over the lazy dog','a journey of a thousand miles begins with one step','practice makes perfect every single day','bright stars shine over the quiet sleeping town','fresh bread and warm soup on a cold winter night','she sells sea shells by the sea shore','keep your eyes on the road and your hands steady','small steps every day lead to big changes','the early bird catches the juiciest worm','light rain tapped softly on the window glass'];
var G={id:'typing',name:'Speed Typist',emoji:'⌨️',tag:'Type words, phrases or letters on the on-screen keyboard.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['words','Words (timed)'],['phrase','Phrases'],['letters','Letter drill']],def:'words'},
 {g:'Variant',k:'len',l:'Word length',h:'Words mode',v:[[1,'Short'],[2,'Medium'],[3,'Long']],def:2},
 {g:'Settings',k:'time',l:'Time',h:'Words mode',v:[[30,'30 s'],[60,'60 s'],[90,'90 s']],def:60},
 {g:'Settings',k:'count',l:'Length',h:'Phrases or letter-drill length',v:[[3,'Short'],[5,'Medium'],[8,'Long']],def:5}],
 get low(){return ST.mode==='letters'},key:function(s){return s.mode+' '+(s.mode==='words'?s.len+' '+s.time:s.count)},fmt:function(v){return ST.mode==='letters'?tsec(v):v+' WPM'},
 how:'<p>Tap the keys to type what you see. A wrong key is ignored and counts as an error. <b>Words</b> gives you a stream of words against the clock. <b>Phrases</b> asks you to type full sentences, spaces included. <b>Letter drill</b> flashes one letter at a time: hit them as fast as you can.</p><p>Words and Phrases score <b>WPM</b> (characters ÷ 5 per minute), higher is better. Letter drill scores your time, lower is better.</p>',start:start,act:act};
var ROWS=['qwertyuiop','asdfghjkl','zxcvbnm'];
function kb(){var h='<div id="kbd" style="width:100%;max-width:420px;margin:6px auto 0">';ROWS.forEach(function(r,i){h+='<div style="display:flex;gap:4px;justify-content:center;margin-top:5px">'+r.split('').map(function(c){return '<button data-a="k" data-v="'+c+'" style="flex:1;max-width:38px;height:44px;border:0;border-radius:8px;background:rgba(255,255,255,.2);color:#fff;font:800 18px Roboto,Arial,sans-serif;text-transform:uppercase;padding:0">'+c+'</button>'}).join('')+'</div>'});
  return h+'<div style="display:flex;justify-content:center;margin-top:5px"><button data-a="k" data-v=" " style="width:70%;height:44px;border:0;border-radius:8px;background:rgba(255,255,255,.2);color:#fff;font:800 14px Roboto,Arial,sans-serif">space</button></div></div>'}
function start(){var pool=ST.len===1?W1:ST.len===2?W2:W3;P={ch:0,err:0,el:0,t0:0,words:0,run:false,cur:'',pos:0,q:[],idx:0,done:0};
  if(ST.mode==='words'){for(var i=0;i<80;i++)P.q.push(pick(pool))}
  else if(ST.mode==='phrase'){var n=[3,5,8][ST.count===3?0:ST.count===5?1:2];P.q=shuf(PH.slice()).slice(0,n)}
  else{var L='abcdefghijklmnopqrstuvwxyz'.split('');for(var j=0;j<ST.count*6;j++)P.q.push(pick(L))}
  P.cur=P.q[0];P.pos=0;draw();loop(function(dt){if(P.run){P.el+=dt;hud()}})}
function total(){return ST.mode==='letters'?ST.count*6:ST.mode==='phrase'?P.q.length:0}
function hud(){var m=P.el/60000,wpm=m>0.02?Math.round(P.ch/5/m):0,acc=P.ch+P.err?Math.round(100*P.ch/(P.ch+P.err)):100;
  K_hud([ST.mode==='words'?['Time',Math.max(0,Math.ceil(ST.time-P.el/1000))+'s']:['Time',tsec(P.el)],ST.mode==='letters'?['Left',total()-P.idx]:['WPM',wpm],['Accuracy',acc+'%']])}
function draw(){var c=P.cur,h='<div id="kmsg">'+(P.run?'':'Start typing — the clock starts on your first key')+'</div><div style="font-size:'+(ST.mode==='phrase'?'24px':ST.mode==='letters'?'110px':'46px')+';font-weight:900;margin:14px 8px;text-align:center;line-height:1.25;min-height:'+(ST.mode==='letters'?'130px':'70px')+';letter-spacing:.02em">';
  if(ST.mode==='letters')h+='<span style="color:#ffd75e;text-transform:uppercase">'+c+'</span>';else h+='<span style="color:#4cd07a">'+c.slice(0,P.pos).replace(/ /g,'&nbsp;')+'</span><span style="color:#ffd75e;border-bottom:3px solid #ffd75e">'+(c[P.pos]===' '?'&nbsp;':c[P.pos]||'')+'</span><span>'+c.slice(P.pos+1)+'</span>';
  h+='</div>';if(ST.mode==='words')h+='<div style="opacity:.55;font-size:18px;font-weight:800;margin-bottom:6px">'+P.q.slice(P.idx+1,P.idx+4).join('  ')+'</div>';
  K_set(h+kb());hud();K_ctl([])}
function act(d){if(d.a!=='k'||P.over)return;if(!P.run){P.run=true}var c=P.cur;
  if(d.v===c[P.pos]){P.ch++;P.pos++;if(P.pos>=c.length){P.idx++;P.pos=0;if(ST.mode==='words'){P.cur=P.q[P.idx];P.words++}else{if(P.idx>=P.q.length){fin();return}P.cur=P.q[P.idx]}}}
  else{P.err++;var e=$('kmsg');if(e){e.textContent='✗ wrong key';}}
  draw()}
function fin(){P.over=1;P.run=false;var m=P.el/60000,wpm=Math.round(P.ch/5/Math.max(.05,m)),acc=Math.round(100*P.ch/Math.max(1,P.ch+P.err));
  if(ST.mode==='letters')K_end('Done!','Time '+tsec(P.el)+' · '+acc+'% accuracy',true,Math.round(P.el+P.err*500),300,true);else K_end(ST.mode==='words'?'Time!':'Finished!',wpm+' WPM · '+acc+'% accuracy · '+P.ch+' characters',true,wpm,300,true)}
var _hud=hud;hud=function(){_hud();if(ST.mode==='words'&&P&&P.run&&P.el>=ST.time*1000&&!P.over)fin()};
K_run(G);
