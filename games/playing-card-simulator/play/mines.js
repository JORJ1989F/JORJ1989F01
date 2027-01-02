var P=null,flagMode=false,lpT=null;
var G={id:'mines',name:'Minesweeper',emoji:'💣',tag:'Clear the field without touching a mine. Flags, chords and lives included.',
 opts:[{g:'Variant',k:'size',l:'Field',v:[[8,'8×8'],[10,'10×10'],[12,'12×12']],def:8},{g:'Variant',k:'den',l:'Mines',v:[[.12,'Few'],[.16,'Normal'],[.21,'Many']],def:.16},{g:'Variant',k:'lives',l:'Lives',v:[[1,'1'],[3,'3']],def:1},{g:'Settings',k:'safe',l:'First tap',v:[[true,'Always safe'],[false,'Random']],def:true},{g:'Settings',k:'chord',l:'Chording',h:'',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.size+'x'+s.size+' '+Math.round(s.den*100)+'% '+s.lives+'L'},unit:'time',low:true,
 how:'<p>Tap a square to open it. A number counts the mines in the eight squares around it. Flag squares you think hide a mine: switch the <b>Flag</b> button on, or <b>press and hold</b> a square. Tap an opened number that has enough flags around it to open the rest (chording). Open every safe square to win.</p><p>With 3 lives a mine costs a life and gets flagged for you. <b>Hint</b> opens a safe square (+10 seconds).</p>',start:start,act:act};
function start(){var n=ST.size;P={n:n,mines:Math.round(n*n*ST.den),m:null,o:[],f:[],lives:ST.lives,pen:0,first:true,boom:-1};for(var i=0;i<n*n;i++){P.o.push(0);P.f.push(0)}flagMode=false;render()}
function nb(i){var n=P.n,r=Math.floor(i/n),c=i%n,o=[];for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){if(!a&&!b)continue;var rr=r+a,cc=c+b;if(rr>=0&&rr<n&&cc>=0&&cc<n)o.push(rr*n+cc)}return o}
function place(safe){var n=P.n,bad={};if(ST.safe){bad[safe]=1;nb(safe).forEach(function(x){bad[x]=1})}var pool=[];for(var i=0;i<n*n;i++)if(!bad[i])pool.push(i);shuf(pool);var m=[];for(i=0;i<n*n;i++)m.push(0);pool.slice(0,P.mines).forEach(function(x){m[x]=1});P.m=m;P.cnt=m.map(function(v,i){return nb(i).reduce(function(s,x){return s+m[x]},0)})}
function open(i){if(P.o[i]||P.f[i])return;var st=[i];while(st.length){var x=st.pop();if(P.o[x]||P.f[x]&&x!==i)continue;P.o[x]=1;if(P.m[x])continue;if(!P.cnt[x])nb(x).forEach(function(y){if(!P.o[y])st.push(y)})}}
function tap(i){if(P.o[i]){if(ST.chord&&P.cnt[i]){var ns=nb(i),fl=ns.filter(function(x){return P.f[x]}).length;if(fl===P.cnt[i])ns.forEach(function(x){hit(x)})}check();return}
  if(flagMode){P.f[i]=P.f[i]?0:1;render();return}hit(i);check()}
function hit(i){if(P.f[i]||P.o[i])return;if(P.first){P.first=false;place(i)}if(P.m[i]){P.o[i]=1;P.lives--;P.boom=i;P.f[i]=0;if(P.lives>0){P.o[i]=0;P.f[i]=1;toast('Boom! Lives left: '+P.lives)}else{lose();return}}else open(i)}
function check(){if(!P.m){render();return}var n=P.n,ok=true;for(var i=0;i<n*n;i++)if(!P.m[i]&&!P.o[i])ok=false;render();if(ok&&!K.over){var t=Math.round(K_time()+P.pen);K_end('Field cleared! 🎉','Time '+K_fmt(t),true,t)}}
function lose(){for(var i=0;i<P.n*P.n;i++)if(P.m[i])P.o[i]=1;render();K_end('Boom! 💥','You hit a mine.',false)}
function render(){var n=P.n,s=K_fit(n,12,60),h='<div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+s+'px">';
  var cl=['','#4aa3ff','#4cd07a','#ff6b6b','#b58cff','#ffb04a','#40d8d0','#ddd','#999'];
  for(var i=0;i<n*n;i++){var t='',c='tl';if(P.o[i]){c+=P.m&&P.m[i]?' bad':' ok';t=P.m&&P.m[i]?'💣':(P.cnt[i]?'<span style="color:'+cl[P.cnt[i]]+'">'+P.cnt[i]+'</span>':'');c=c.replace(' ok','');if(!(P.m&&P.m[i]))c+=' op'}else if(P.f[i])t='🚩';
    h+='<div class="'+c+'" data-a="t" data-i="'+i+'" style="'+(P.o[i]&&!(P.m&&P.m[i])?'background:rgba(255,255,255,.06);box-shadow:none;':'')+'font-size:calc(var(--s)*.52)">'+t+'</div>'}
  K_set(h+'</div>');var fl=P.f.reduce(function(a,b){return a+b},0);K_hud([['Mines',P.mines-fl],['Time','0:00','tm'],['Lives',P.lives]]);
  K_ctl([['flag','🚩','Flag '+(flagMode?'ON':'off'),0,flagMode],['hint','💡','Hint',P.first||K.over]])}
function act(d,t){if(d.a==='t'){if(lpT==='fired'){lpT=null;return}tap(+d.i)}else if(d.a==='flag'){flagMode=!flagMode;render()}
  else if(d.a==='hint'&&P.m){var c=[];for(var i=0;i<P.n*P.n;i++)if(!P.m[i]&&!P.o[i])c.push(i);if(c.length){c.sort(function(a,b){return P.cnt[a]-P.cnt[b]});P.f[c[0]]=0;P.pen+=10;open(c[0]);toast('Safe square opened (+10s)');check()}}}
$('table').addEventListener('pointerdown',function(e){var t=e.target.closest('[data-a=t]');if(!t||K.over||menuOpen)return;clearTimeout(lpT);var i=+t.dataset.i;lpT=setTimeout(function(){if(P&&!P.o[i]){P.f[i]=P.f[i]?0:1;lpT='fired';try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}render()}},420)});
window.addEventListener('pointerup',function(){if(lpT&&lpT!=='fired'){clearTimeout(lpT);lpT=null}});
window.addEventListener('pointermove',function(){});
K_run(G);
