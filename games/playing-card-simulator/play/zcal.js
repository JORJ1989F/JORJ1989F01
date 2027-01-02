var MN=['January','February','March','April','May','June','July','August','September','October','November','December'],DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function leap(y){return y%4===0&&(y%100!==0||y%400===0)}
function dim(m,y){return [31,leap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m]}
QG({id:'zcal',name:'Calendar Whiz',emoji:'📅',tag:'Weekdays, leap years and month lengths.',
 opts:[{g:'Variant',k:'t',l:'Question',v:[['w','Day of the week'],['l','Leap year?'],['m','Days in month'],['x','Mixed']],def:'w'},{g:'Board',k:'e',l:'Era',v:[['m','1990–2030'],['w','1900–2100'],['f','Far (1600–2400)']],def:'m'}],
 how:'<p><b>Day of the week</b>: name the weekday of the date. <b>Leap year</b>: divisible by 4, except centuries unless divisible by 400. <b>Days in month</b>: includes February in leap years.</p>',
 gen:function(){var r=ST.e==='m'?[1990,2030]:ST.e==='w'?[1900,2100]:[1600,2400],y=ri(r[0],r[1]),t=ST.t==='x'?pick(['w','l','m']):ST.t;
  if(t==='w'){var m=R(12),d=ri(1,dim(m,y)),w=new Date(Date.UTC(2000,0,1));w.setUTCFullYear(y,m,d);var a=DN[w.getUTCDay()];return {p:'What day of the week?',q:MN[m]+' '+d+', '+y,fs:26,o:DN.slice(),a:a,keep:1,cols:2,oh:46}}
  if(t==='l'){if(Math.random()<.5)y=pick([1700,1800,1900,2000,2100,2400,1600,2200].filter(function(x){return x>=r[0]&&x<=r[1]}).concat([y]));return {p:'Is it a leap year?',q:String(y),fs:44,o:['Leap year','Not a leap year'],a:leap(y)?'Leap year':'Not a leap year',keep:1,cols:2}}
  var m2=R(12),a2=String(dim(m2,y));return {p:'How many days?',q:MN[m2]+' '+(m2===1?y:''),fs:28,o:['28','29','30','31'],a:a2,keep:1,cols:4}}});
