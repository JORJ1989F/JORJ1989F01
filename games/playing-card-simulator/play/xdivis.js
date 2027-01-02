function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xdivis',name:'Divisibility Rules',emoji:'✅',tag:'Divisible by 2, 3, 4, 5, 6, 9, 10 or 11?',
 opts:[{g:'Variant',k:'d',l:'Divisor',v:[['s','2, 5, 10'],['m','3, 4, 6, 9'],['a','All incl. 11'],['3','3 only'],['9','9 only']],def:'s'},{g:'Variant',k:'t',l:'Question',v:[['y','Yes or no'],['w','Which is divisible?']],def:'y'},{g:'Board',k:'x',l:'Number size',v:[[3,'3-digit'],[4,'4-digit'],[5,'5-digit']],def:3}],
 how:'<p>2: even. 3: digit sum divisible by 3. 4: last two digits divisible by 4. 5: ends 0/5. 6: even and by 3. 9: digit sum divisible by 9. 10: ends 0. 11: alternating digit sum divisible by 11.</p>',
 gen:function(){var ds=ST.d==='s'?[2,5,10]:ST.d==='m'?[3,4,6,9]:ST.d==='a'?[2,3,4,5,6,9,10,11]:ST.d==='3'?[3]:[9],d=pick(ds),lo=Math.pow(10,ST.x-1),hi=Math.pow(10,ST.x)-1,gen=function(yes){var n,t=0;do{n=ri(lo,hi);if(yes)n-=n%d;t++}while(((n%d===0)!==yes||n<lo)&&t<200);return n};
  if(ST.t==='y'){var yes=R(2)===1,n=gen(yes);return {p:'Is it divisible by '+d+'?',q:String(n),fs:46,o:['Yes','No'],a:(n%d===0)?'Yes':'No',keep:1,cols:2}}
  var ok=gen(true),o=[String(ok)];while(o.length<4){var v=gen(false);if(o.indexOf(String(v))<0)o.push(String(v))}return {p:'Which number is divisible by '+d+'?',q:'÷ '+d,fs:44,o:o,a:String(ok),cols:2}}});
