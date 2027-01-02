var G={id:'mirror',name:'Mirror Match',emoji:'🪞',tag:'Rotate in your head: spot the turned shape or the mirror image.',
 opts:[{g:'Variant',k:'task',l:'Task',v:[['rot','Find the rotation'],['mir','Find the mirror'],['odd','Odd one out']],def:'rot'},
 {g:'Variant',k:'n',l:'Grid',h:'Bigger grids hold bigger shapes',v:[[3,'3×3'],[4,'4×4'],[5,'5×5']],def:4},
 {g:'Settings',k:'len',l:'Length',v:[[10,'10 rounds'],[20,'20 rounds'],[0,'Timed 60 s']],def:10},
 {g:'Settings',k:'hint',l:'Wrong answer',v:[['next','Show answer, move on'],['pen','Lose 3 s']],def:'next'}],
 key:function(s){return s.task+' '+s.n+'x'+s.n+' '+s.len},fmt:function(v){return v+' correct'},
 how:'<p><b>Find the rotation:</b> one of the four shapes is the target turned around. The others are mirror images, which no amount of turning will match. <b>Find the mirror:</b> pick the shape that is the target flipped like in a mirror. <b>Odd one out:</b> three shapes are the same turned around, one is a mirror image: tap it.</p><p>Score is the number you get right in the round limit, or in 60 seconds.</p>',start:start,act:act};
function nm(c){var mr=1e9,mc=1e9;c.forEach(function(x){mr=Math.min(mr,x[0]);mc=Math.min(mc,x[1])});return c.map(function(x){return (x[0]-mr)+','+(x[1]-mc)}).sort().join(';')}
function rot(c,n){return c.map(function(x){return [x[1],n-1-x[0]]})}
function mir(c,n){return c.map(function(x){return [x[0],n-1-x[1]]})}
function rotk(c,n,k){for(var i=0;i<k;i++)c=rot(c,n);return c}
function shape(n){var k={3:5,4:7,5:9}[n];for(var at=0;at<200;at++){var c=[[R(n),R(n)]],set={};set[c[0].join()]=1;while(c.length<k){var b=pick(c),d=pick([[1,0],[-1,0],[0,1],[0,-1]]),r=b[0]+d[0],q=b[1]+d[1];if(r<0||q<0||r>=n||q>=n||set[r+','+q])continue;set[r+','+q]=1;c.push([r,q])}
  var m=nm(mir(c,n)),ok=true;for(var i=0;i<4;i++)if(nm(rotk(c,n,i))===m)ok=false;if(ok)return c}
  return [[0,0],[1,0],[2,0],[2,1],[1,2]].filter(function(x){return x[0]<n&&x[1]<n})}
function start(){P={r:0,ok:0,wr:0,left:60000,q:null,fb:null,el:0};next();loop(function(dt){P.el+=dt;if(ST.len===0){P.left-=dt;if(P.left<=0){P.left=0;hud();fin();return}}hud()})}
function hud(){K_hud([['Round',ST.len?Math.min(P.r+1,ST.len)+'/'+ST.len:P.r+1],ST.len?['Time',tsec(P.el)]:['Time',Math.ceil(P.left/1000)+'s'],['Correct',P.ok]])}
function next(){var n=ST.n,T=shape(n),opts=[],ci;
  if(ST.task==='rot'){opts=[rotk(T,n,1+R(3))];for(var i=0;i<3;i++)opts.push(rotk(mir(T,n),n,R(4)));}
  else if(ST.task==='mir'){opts=[rotk(mir(T,n),n,R(4))];for(var j=0;j<3;j++)opts.push(rotk(T,n,R(4)))}
  else{opts=[rotk(mir(T,n),n,R(4))];for(var k=0;k<3;k++)opts.push(rotk(T,n,R(4)))}
  var idx=[0,1,2,3];shuf(idx);P.q={T:T,o:idx.map(function(i){return opts[i]}),ans:idx.indexOf(0)};P.fb=null;P.busy=false;draw()}
function grid(c,n,s,col){var set={};c.forEach(function(x){set[x[0]+','+x[1]]=1});var h='<div style="display:grid;grid-template-columns:repeat('+n+','+s+'px);gap:2px;background:rgba(255,255,255,.08);padding:3px;border-radius:8px">';for(var r=0;r<n;r++)for(var q=0;q<n;q++)h+='<div style="width:'+s+'px;height:'+s+'px;border-radius:3px;background:'+(set[r+','+q]?col:'rgba(255,255,255,.05)')+'"></div>';return h+'</div>'}
function draw(){var n=ST.n,q=P.q,T=$('table'),Wt=T.clientWidth,Ht=T.clientHeight,tgt=ST.task!=='odd',side=Math.min((Wt-34)/2-22,(Ht-(tgt?150:50))/2-22),s2=Math.max(10,Math.min(40,Math.floor(side/n)-2)),s1=Math.max(10,Math.min(30,Math.floor(95/n))),h='<div id="kmsg" style="font-size:15px">'+(ST.task==='rot'?'Which one is the target, turned?':ST.task==='mir'?'Which one is the mirror image?':'Which one is the odd one out (mirrored)?')+'</div>';
  if(ST.task!=='odd')h+='<div style="margin:6px 0 4px;text-align:center"><small style="opacity:.7;display:block;margin-bottom:3px">TARGET</small>'+grid(q.T,n,s1+4,'#ffd75e')+'</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">';
  q.o.forEach(function(c,i){var st=P.fb?(i===q.ans?'#4cd07a':i===P.fb.pick?'#ff5d6c':'transparent'):'transparent';h+='<div data-a="o" data-i="'+i+'" style="display:flex;justify-content:center;padding:8px;background:rgba(255,255,255,.1);border-radius:12px;border:3px solid '+st+'">'+grid(c,n,s2,'#7dc7ff')+'</div>'});
  K_set(h+'</div>');hud();K_ctl([])}
function act(d){if(d.a!=='o'||P.busy||P.over)return;var i=+d.i;P.busy=true;P.r++;
  if(i===P.q.ans){P.ok++;P.fb={pick:i};draw();later(250,adv)}else{P.wr++;P.fb={pick:i};if(ST.hint==='pen')P.left-=3000;draw();later(900,adv)}}
function adv(){if(ST.len&&P.r>=ST.len){fin();return}next()}
function fin(){P.over=1;K_end(ST.len?'Finished!':'Time!',P.ok+' correct · '+P.wr+' wrong · '+tsec(P.el),true,P.ok,200,true)}
K_run(G);
