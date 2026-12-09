(function(){
  var MAP = window.__IQ3 || {};
  function fix(img){
    try{
      var s = img.getAttribute('src') || '';
      var m = s.match(/(\d+-c(\d{3}))\.(png|jpg|jpeg|webp)/i);
      if(!m) return;
      var k = 'c' + m[2];
      if(MAP[k] && img.getAttribute('src') !== MAP[k]){ img.setAttribute('src', MAP[k]); }
    }catch(e){}
  }
  function scan(root){
    var imgs = (root.querySelectorAll ? root.querySelectorAll('img') : []);
    for(var i=0;i<imgs.length;i++) fix(imgs[i]);
  }
  scan(document);
  try{
    new MutationObserver(function(muts){
      for(var i=0;i<muts.length;i++){
        var t = muts[i].target;
        if(t && t.tagName === 'IMG') fix(t);
        else if(t) scan(t.nodeType===1?t:document);
        var added = muts[i].addedNodes||[];
        for(var j=0;j<added.length;j++) if(added[j].nodeType===1) scan(added[j]);
      }
    }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
  }catch(e){}
})();
