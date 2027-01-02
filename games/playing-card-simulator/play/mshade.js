MG({id:'mshade',name:'Colour Shade',emoji:'🌈',tag:'Remember the exact shade, then find it again.',
 opts:[{g:'Board',k:'o',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4},{g:'Variant',k:'t',l:'Colours',v:[['h','Any hue'],['g','Greys'],['w','Warm tones'],['c','Cool tones']],def:'h'}],
 how:'<p>A colour is shown for a moment. Pick the identical shade from similar ones. Higher levels use closer shades.</p>',
 gen:function(L){var h0=ST.t==='w'?R(60):ST.t==='c'?170+R(80):R(360),sat=ST.t==='g'?0:ri(45,90),li=ri(35,65),step=Math.max(4,16-L),mk=function(h,l){return 'hsl('+((h%360+360)%360)+','+sat+'%,'+Math.max(15,Math.min(85,l))+'%)'},base=mk(h0,li),o=[base],t=0;
  while(o.length<ST.o&&t<60){t++;var dh=ST.t==='g'?0:(R(2)?1:-1)*ri(1,2)*step*.7,dl=(R(2)?1:-1)*ri(1,2)*step*.6,c=mk(h0+dh,li+dl);if(o.indexOf(c)<0)o.push(c)}
  var sw=function(c){return '<div style="width:100%;height:44px;border-radius:8px;background:'+c+'"></div>'};
  return {t:'opt',show:'<div style="width:170px;height:110px;border-radius:16px;margin:24px auto;background:'+base+';border:3px solid rgba(255,255,255,.6)"></div>',ms:2200,p:'Which was the colour?',o:o.map(sw),a:sw(base),cols:ST.o===3?3:2,rv:'Not that shade'}}});
