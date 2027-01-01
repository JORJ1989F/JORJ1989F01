GKEY='bg_fox';
var GAME=(function(){var W=360,H=440,CS=44,X0=(360-6*44)/2,Y0=70;
var VALID=function(r,c){return r>=0&&r<7&&c>=0&&c<7&&!((r<2||r>4)&&(c<2||c>4))};
function pos(i){return[X0+(i%7)*CS,Y0+Math.floor(i/7)*CS]}
function ok(i){return VALID(Math.floor(i/7),i%7)}
function dirs(diag){var d=[[0,1],[0,-1],[1,0],[-1,0]];if(diag)d=d.concat([[1,1],[1,-1],[-1,1],[-1,-1]]);return d}
function diagOK(r,c){return (r+c)%2===0}
function nbrs(s,i){var r=Math.floor(i/7),c=i%7,o=[];dirs(s.diag).forEach(function(d){if(d[0]&&d[1]&&!diagOK(r,c))return;var rr=r+d[0],cc=c+d[1];if(VALID(rr,cc))o.push([rr*7+cc,d])});return o}
function jump(s,i){var r=Math.floor(i/7),c=i%7,o=[];dirs(s.diag).forEach(function(d){if(d[0]&&d[1]&&!diagOK(r,c))return;var r1=r+d[0],c1=c+d[1],r2=r+2*d[0],c2=c+2*d[1];if(VALID(r1,c1)&&VALID(r2,c2)&&s.b[r1*7+c1]===1&&s.b[r2*7+c2]<0)o.push([r1*7+c1,r2*7+c2])});return o}
return{id:'fox',name:'Fox & Geese',emoji:'🦊',tag:'A cunning fox against a flock of geese. Can the flock trap it?',sides:['Geese','Fox'],W:W,H:H,maxPly:200,capture:function(a,b){return b.g<a.g},
how:'<p>Asymmetric duel. The <b>Geese</b> (move first) slide one step forward or sideways — never backward — and win by trapping the fox so it cannot move.</p><p>The <b>Fox</b> slides any direction and can <b>jump</b> over a goose into an empty point to capture it (chain jumps allowed). The fox wins by capturing enough geese that they can no longer trap it.</p>',
opts:[{k:'geese',l:'Geese',h:'More geese = easier for the flock',v:[['13','13'],['15','15'],['17','17']],def:'15'},{k:'diag',l:'Lines',h:'Diagonal moves help the fox',v:[['n','Straight'],['y','With diagonals']],def:'n'}],
init:function(o){var G=+o.geese||15,b=new Array(49).fill(-1),k=0;for(var r=6;r>=0&&k<G;r--)for(var c=0;c<7&&k<G;c++){if(VALID(r,c)&&!(r===3&&c===3)){b[r*7+c]=1;k++}}var fox=3*7+3;/* put the fox in the middle-top */b[fox]=2;return{b:b,turn:0,diag:o.diag==='y',g:G,G:G,fox:fox,cont:-1,cnt:0,lim:G<=13?5:G<=15?6:8}},
moves:function(s){var R=[];if(s.turn===0){for(var i=0;i<49;i++)if(s.b[i]===1){var r=Math.floor(i/7);nbrs(s,i).forEach(function(n){var d=n[1];if(d[0]>0)return;if(s.b[n[0]]<0)R.push({f:i,to:n[0]})})}}
 else{if(s.cont>=0){jump(s,s.cont).forEach(function(j){R.push({f:s.cont,to:j[1],x:j[0]})});R.push({stop:1})}else{nbrs(s,s.fox).forEach(function(n){if(s.b[n[0]]<0)R.push({f:s.fox,to:n[0]})});jump(s,s.fox).forEach(function(j){R.push({f:s.fox,to:j[1],x:j[0]})})}}return R},
play:function(s,m){var b=s.b.slice(),t={b:b,turn:s.turn,diag:s.diag,g:s.g,G:s.G,fox:s.fox,cont:-1,cnt:s.cnt+1,lim:s.lim};if(m.stop){t.turn=0;return t}
 if(s.turn===0){b[m.f]=-1;b[m.to]=1;t.turn=1}else{b[m.f]=-1;b[m.to]=2;t.fox=m.to;if(m.x!==undefined){b[m.x]=-1;t.g--;if(jump(t,m.to).length){t.cont=m.to;t.turn=1}else t.turn=0}else t.turn=0}return t},
over:function(s){if(s.g<=s.lim)return{w:1,msg:'Too few geese left to trap the fox'};if(s.turn===1&&s.cont<0&&!this.moves(s).length)return{w:0,msg:'The fox is trapped!'};if(s.turn===0&&!this.moves(s).length)return{w:1,msg:'The geese are stuck'};if(s.cnt>=200)return{w:1,msg:'The fox escapes'};return null},
score:function(s){return['🪿'+s.g,'🦊']},
status:function(s){return s.cont>=0?'Fox: jump again or stop':null},
cells:function(s,m){if(m.stop)return[];var a=pos(m.to);return[[a[0],a[1],18]]},
legal:function(s,ui){var ms=this.moves(s),r=[];if(ui.sel>=0)ms.filter(function(m){return m.f===ui.sel}).forEach(function(m){var p=pos(m.to);r.push([p[0],p[1],5])});else{var seen={};ms.forEach(function(m){if(m.stop||seen[m.f])return;seen[m.f]=1;var p=pos(m.f);r.push([p[0],p[1],6])})}return r},
click:function(s,x,y,ui){var ms=this.moves(s),hit=-1,bd=20;for(var i=0;i<49;i++){if(!ok(i))continue;var p=pos(i),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;hit=i}}
 if(s.cont>=0&&y>Y0+7*CS-10){return ms.filter(function(m){return m.stop})[0]||null}
 if(hit<0)return null;if(ui.sel>=0){var mm=ms.filter(function(m){return m.f===ui.sel&&m.to===hit})[0];if(mm)return mm}
 if(s.cont>=0){var q=ms.filter(function(m){return m.to===hit&&m.f===s.cont})[0];return q||null}
 if(ms.some(function(m){return m.f===hit}))ui.sel=hit;else ui.sel=-1;return null},
draw:function(c,s,ui,B){U.felt(c,W,H,'#3b5a2e','#16260f');c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2.5;c.lineCap='round';for(var i=0;i<49;i++){if(!ok(i))continue;nbrs(s,i).forEach(function(n){if(n[0]>i){var a=pos(i),b=pos(n[0]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}})}
 for(var j=0;j<49;j++){if(!ok(j))continue;var p=pos(j);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(p[0],p[1],5,0,7);c.fill();var v=s.b[j];if(v===1)U.disc(c,p[0],p[1],15,'#f4f0e6','#9b917b');else if(v===2){U.disc(c,p[0],p[1],17,'#ff8a2a','#7a2e00');U.txt(c,'🦊',p[0],p[1]+7,20,'#fff')}if(ui.sel===j)U.ring(c,p[0],p[1],21,'#ffd166',3)}
 if(s.cont>=0)U.txt(c,'Tap here below to stop jumping',W/2,H-14,12,'#ffd166');
 U.txt(c,s.turn===0?'Geese: slide forward or sideways':'Fox: move or jump a goose',W/2,34,15,'#fff');U.txt(c,'Geese '+s.g+' · fox wins at '+(s.lim)+' or fewer',W/2,54,12,'rgba(255,255,255,.7)')}}})();

B.init();
