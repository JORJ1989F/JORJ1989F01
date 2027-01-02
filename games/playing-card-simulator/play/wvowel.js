var P=null;
var G={id:'wvowel',name:'Missing Vowels',emoji:'🤐',tag:'The vowels have vanished — can you still read the word?',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','Survival (3 lives)'],['race','Race 10 words']],def:'timed'},
 {g:'Variant',k:'ans',l:'Answer',v:[['type','Type it'],['pick','Pick from 4']],def:'type'},
 {g:'Settings',k:'theme',l:'Theme',v:[['all','Mixed'],['Animals','Animals'],['Food','Food'],['Countries','Countries'],['Sports','Sports'],['Jobs','Jobs'],['Nature','Nature']],def:'all'},
 {g:'Settings',k:'hint',l:'Show length',v:[[true,'Yes'],[false,'No']],def:true}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.ans+' '+s.theme+(s.hint?' h':'')},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' words'},
 how:'<p>A word is shown with all its vowels removed (A E I O U). Work out the word! In <b>Type it</b> mode, any real word that has exactly those consonants in that order is accepted. In <b>Pick from 4</b> choose the right one.</p><p><b>Timed</b> scores words in 60 s. <b>Survival</b> ends after 3 mistakes. <b>Race</b> measures your time for 10 words.</p>',start:start,act:act};
function sk(w){return w.replace(/[aeiou]/g,'')}
function pool(){return (ST.theme==='all'?cr(4,9):TH0[ST.theme]).filter(function(w){return sk(w).length>=2&&w.length>=4})}
function start(){P={s:0,miss:0,cur:'',seen:{},over:0,t0:Date.now(),pen:0};physKey(function(k){act({a:'k',v:k})});nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000&&!P.over){P.over=1;K_end('Time!',P.s+' words · '+P.miss+' missed',true,P.s,300,true)}})}
function nw(){var p=pool().filter(function(w){return !P.seen[w]});if(!p.length){P.seen={};p=pool()}P.w=pick(p);P.seen[P.w]=1;P.k=sk(P.w);P.cur='';P.msg='';
 if(ST.ans==='pick'){var o=[P.w],sks={};sks[P.k]=1;var pl=pool();for(var t=0;t<300&&o.length<4;t++){var x=pick(pl);if(o.indexOf(x)<0&&!sks[sk(x)]){o.push(x);sks[sk(x)]=1}}
  var dec=[];for(t=0;t<300&&dec.length<3;t++){var y=pick(pl);if(sk(y)!==P.k&&dec.indexOf(y)<0)dec.push(y)}P.opts=shuf([P.w].concat(dec.map(function(y){return y})));
  /* make decoys look close: change a vowel */P.opts=shuf([P.w].concat(dec))}draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Word',(P.s+1)+'/10']:['Solved',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:['Time',K_fmt(t)],['Missed',P.miss]])}
function draw(){var T=$('table'),h='<div class="tc" style="margin:10px 0 4px;opacity:.8">'+(ST.theme==='all'?'What word is this?':'Theme: '+ST.theme)+(ST.hint?' · '+P.w.length+' letters':'')+'</div><div class="wrow" style="margin:10px 0;flex-wrap:wrap">'+P.k.split('').map(function(c){return tl(c,Math.min(44,Math.floor((T.clientWidth-20)/Math.max(P.k.length,5))-5),'f')}).join('')+'</div><div class="tc" id="kmsg" style="min-height:22px;color:#ffd75e;font-weight:800">'+P.msg+'</div>';
 if(ST.ans==='pick')h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 6px">'+P.opts.map(function(o){return '<button class="wbtn" data-a="o" data-v="'+o+'" style="font-size:20px;min-height:56px">'+o+'</button>'}).join('')+'</div>';
 else h+='<div class="tc" style="height:40px;font:900 28px Roboto;letter-spacing:.06em">'+esc(wup(P.cur))+'<span style="opacity:.4">|</span></div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+(ST.ans==='type'?kbd({}):'')+'</div>');hudu();K_ctl([['skip','⏭','Skip']])}
function ok(){P.s++;toast('✔ '+P.w.toUpperCase());if(ST.mode==='race'&&P.s>=10){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🤐','10 words in '+K_fmt(t),true,t,300);return}lock(350,nw)}
function bad(){P.miss++;if(ST.mode==='race')P.pen+=5;if(ST.mode==='lives'&&P.miss>=3){P.over=1;K_end('Game over','Words: '+P.s,P.s>0,P.s,300,true);return false}return true}
function act(d){if(P.over||K.busy)return;
 if(d.a==='skip'){toast('It was '+P.w.toUpperCase());if(bad())nw();return}
 if(d.a==='o'){if(d.v===P.w)ok();else{toast('Not quite');if(bad())draw()}return}
 if(d.a!=='k')return;var v=d.v;if(ST.ans!=='type')return;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){if(sk(P.cur)===P.k&&isW(P.cur)){P.w=P.cur;ok()}else{toast(isW(P.cur)?'Wrong consonants':'Not a word');if(bad()){P.cur='';draw()}}}
 else if(P.cur.length<14){P.cur+=v;draw()}}
K_run(G);
