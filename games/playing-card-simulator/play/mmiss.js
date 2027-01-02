MG({id:'mmiss',name:'Missing Item',emoji:'🕵️',tag:'Something vanished — what was it?',
 opts:[{g:'Board',k:'t',l:'Theme',v:[['all','Mixed'],['food','Food'],['animals','Animals'],['things','Things']],def:'all'},{g:'Variant',k:'m',l:'Missing',v:[[1,'1 item'],[2,'2 items']],def:1},{g:'Board',k:'o',l:'Choices (1 item)',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>A set of pictures is shown, then some vanish. Choose the missing picture (or pick both when two are missing).</p>',
 gen:function(L){var pool=EM[ST.t],k=Math.min(12,3+Math.ceil(L*.7)),items=sample(pool,k),m=+ST.m,gone=items.slice(0,m),rest=items.slice(m),dec=pool.filter(function(x){return items.indexOf(x)<0});
  var sh='<div class="tc" style="font-size:'+(k>8?34:42)+'px;margin:16px 6px;line-height:1.3">'+items.join(' ')+'</div>';
  if(m===1)return {t:'opt',show:sh,ms:700*k+700,p:'Which one is missing?',q:'<div style="font-size:'+(k>8?28:34)+'px;line-height:1.3">'+shuf(rest.slice()).join(' ')+'</div>',o:mix(gone[0],dec,ST.o),a:gone[0],cols:ST.o===6?3:2,ofs:30};
  var opts=shuf(gone.concat(sample(dec,4)));return {t:'set',show:sh,ms:700*k+700,p:'Tap the 2 that vanished',q:'<div style="font-size:'+(k>8?26:32)+'px;line-height:1.3">'+shuf(rest.slice()).join(' ')+'</div>',cells:opts,cols:3,set:[opts.indexOf(gone[0]),opts.indexOf(gone[1])],fs2:28,cs:70}}});
