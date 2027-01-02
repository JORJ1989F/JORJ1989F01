var P=null;
var G={id:'walpha',name:'Alphabet Order',emoji:'🔡',tag:'Tap the words in alphabetical order.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['race','Race 10 rounds'],['zen','Relaxed']],def:'timed'},
 {g:'Variant',k:'dir',l:'Order',v:[['az','A → Z'],['za','Z → A']],def:'az'},
 {g:'Board',k:'n',l:'Words per round',v:[[4,'4'],[5,'5'],[6,'6'],[8,'8']],def:5},
 {g:'Settings',k:'diff',l:'Words',v:[['e','Different starts'],['h','Same first letters']],def:'e'}],
 get low(){return ST.mode==='race'},key:function(s){return s.mode+' '+s.dir+' '+s.n+' '+s.diff},fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' rounds'},
 how:'<p>Tap the words one by one in dictionary order (or reverse order). A wrong tap costs time. In <b>Same first letters</b> the words share their first one or two letters, so look further along each word.</p><p><b>Timed</b>: 60 s. <b>Race</b>: 10 rounds, mistakes add 3 s. <b>Relaxed</b>: no clock.</p>',start:start,act:act};
function start(){P={s:0,miss:0,over:0,t0:Date.now(),pen:0};nw();loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000-P.pen*1000&&!P.over){P.over=1;K_end('Time!',P.s+' rounds · '+P.miss+' mistakes',true,P.s,300,true)}})}
function nw(){var n=ST.n,a;
 if(ST.diff==='h'){for(var t=0;t<200;t++){var w=pick(cr(4,9)),p=w.slice(0,t<100?2:1),g=cr(4,9).filter(function(x){return x.indexOf(p)===0&&x.slice(0,3)!==w.slice(0,3)||x===w});if(g.length>=n){a=shuf(g).slice(0,n);break}}}
 if(!a){a=[];while(a.length<n){var x=pick(cr(4,8));if(a.map(function(y){return y[0]}).indexOf(x[0])<0)a.push(x)}}
 P.w=shuf(a.slice());P.ord=a.slice().sort();if(ST.dir==='za')P.ord.reverse();P.k=0;P.dn=[];draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Round',(P.s+1)+'/10']:['Rounds',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:['Time',K_fmt(t)],['Mistakes',P.miss]])}
function draw(){var h='<div class="tc" id="kmsg" style="margin:12px 0 10px;font-weight:800">Tap in order: '+(ST.dir==='az'?'A → Z':'Z → A')+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 10px">'+P.w.map(function(w){var k=P.dn.indexOf(w);return '<button class="wbtn'+(k>=0?' sel':'')+'" data-a="o" data-v="'+w+'" style="font-size:20px;min-height:56px;'+(k>=0?'opacity:.55':'')+'">'+(k>=0?(k+1)+'. ':'')+w+'</button>'}).join('')+'</div>';
 K_set('<div style="height:100%">'+h+'</div>');hudu();K_ctl([])}
function act(d){if(P.over||K.busy||d.a!=='o')return;if(P.dn.indexOf(d.v)>=0)return;
 if(d.v===P.ord[P.k]){P.dn.push(d.v);P.k++;draw();if(P.k>=P.ord.length){P.s++;if(ST.mode==='race'&&P.s>=10){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen;K_end('Done! 🔡','10 rounds in '+K_fmt(t),true,t,300);return}lock(300,nw)}}
 else{P.miss++;P.pen+=ST.mode==='zen'?0:3;toast('✖ Next is '+(ST.dir==='az'?'earlier':'later')+' in the alphabet');shk('.wbtn')}}
K_run(G);
