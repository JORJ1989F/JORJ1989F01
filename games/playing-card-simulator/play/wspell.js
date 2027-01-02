var P=null;
var G={id:'wspell',name:'Spelling Check',emoji:'✏️',tag:'Which spelling is right? Spot the correct word — or the mistake.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','Survival (3 lives)'],['race','Race 10 words']],def:'timed'},
 {g:'Variant',k:'task',l:'Task',v:[['right','Pick the correct spelling'],['wrong','Spot the misspelling']],def:'right'},
 {g:'Board',k:'opts',l:'Choices',v:[[2,'2'],[3,'3'],[4,'4']],def:3},
 {g:'Settings',k:'len',l:'Word length',v:[['m','6-7'],['l','8-10'],['a','Any (5-10)']],def:'a'}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.task+' '+s.opts+s.len},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' words'},
 how:'<p>One of the spellings is right and the rest have typical slips — swapped letters, a wrong vowel, a missing or doubled letter. In <b>Spot the misspelling</b> mode three words are right and one is wrong.</p><p><b>Timed</b>: 60 seconds. <b>Survival</b>: 3 lives. <b>Race</b>: 10 words, each miss adds 5 s.</p>',start:start,act:act};
function mis(w){var o=[],n=w.length,i,v='aeiou';
 if(/([^aeiou])\1/.test(w))o.push(w.replace(/([^aeiou])\1/,'$1'));
 for(i=1;i<n-1;i++){if(v.indexOf(w[i])<0&&v.indexOf(w[i-1])>=0)o.push(w.slice(0,i+1)+w[i]+w.slice(i+1))}
 for(i=1;i<n-2;i++){if(w[i]!==w[i+1])o.push(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2))}
 for(i=1;i<n;i++)if(v.indexOf(w[i])>=0){v.split('').forEach(function(x){if(x!==w[i])o.push(w.slice(0,i)+x+w.slice(i+1))})}
 for(i=1;i<n-1;i++)o.push(w.slice(0,i)+w.slice(i+1));
 return o.filter(function(x){return x!==w&&!isW(x)})}
function start(){P={s:0,miss:0,over:0,seen:{},t0:Date.now(),pen:0};nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000&&!P.over){P.over=1;K_end('Time!',P.s+' words · '+P.miss+' missed',true,P.s,300,true)}})}
function nw(){var r=ST.len==='m'?[6,7]:ST.len==='l'?[8,10]:[5,10],pl=ALLW.filter(function(w){return w.length>=r[0]&&w.length<=r[1]&&!P.seen[w]}),w,m;
 for(var t=0;t<200;t++){w=pick(pl);m=mis(w);if(m.length>=ST.opts)break}
 P.seen[w]=1;shuf(m);var n=ST.opts,o;
 if(ST.task==='right'){o=[w].concat(m.slice(0,n-1));P.ans=w}else{var ok=[w],tr=0;while(ok.length<n-1&&tr<200){var x=pick(pl);if(ok.indexOf(x)<0)ok.push(x);tr++}o=ok.concat([m[0]]);P.ans=m[0]}
 P.o=shuf(o);P.w=w;draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Word',(P.s+1)+'/10']:['Solved',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:['Time',K_fmt(t)],['Missed',P.miss]])}
function draw(){var h='<div class="tc" id="kmsg" style="margin:14px 0 10px;font-weight:800;font-size:17px">'+(ST.task==='right'?'Which one is spelled correctly?':'Which one is spelled WRONG?')+'</div><div style="display:grid;grid-template-columns:1fr;gap:10px;margin:6px 10px">'+P.o.map(function(o){return '<button class="wbtn" data-a="o" data-v="'+o+'" style="font-size:24px;min-height:58px;letter-spacing:.04em">'+o+'</button>'}).join('')+'</div>';
 K_set('<div style="height:100%">'+h+'</div>');hudu();K_ctl([])}
function bad(){P.miss++;if(ST.mode==='race')P.pen+=5;if(ST.mode==='lives'&&P.miss>=3){P.over=1;K_end('Game over','Words: '+P.s,P.s>0,P.s,300,true);return false}return true}
function act(d){if(P.over||K.busy||d.a!=='o')return;
 if(d.v===P.ans){P.s++;if(ST.mode==='race'&&P.s>=10){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! ✏️','10 words in '+K_fmt(t),true,t,300);return}toast('✔ '+P.w.toUpperCase());lock(300,nw)}
 else{toast('✖ '+(ST.task==='right'?'Correct: ':'Misspelled: ')+P.ans.toUpperCase());if(bad())lock(900,nw)}}
K_run(G);
