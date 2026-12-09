(function(){
  function MAP(){ return window.__IQ3 || {}; }
  function fix(img){
    try{
      var s = img.getAttribute('src') || '';
      var m = s.match(/(\d+-c(\d{3}))\.(png|jpg|jpeg|webp)/i);
      if(!m) return;
      var k = 'c' + m[2], map = MAP();
      if(map[k] && img.getAttribute('src') !== map[k]){ img.setAttribute('src', map[k]); }
    }catch(e){}
  }
  function scan(root){
    try{
      var imgs = (root && root.querySelectorAll) ? root.querySelectorAll('img') : [];
      for(var i=0;i<imgs.length;i++) fix(imgs[i]);
    }catch(e){}
  }
  var obs = null;
  function attach(){
    try{
      if(obs) obs.disconnect();
      obs = new MutationObserver(function(muts){
        for(var i=0;i<muts.length;i++){
          var t = muts[i].target;
          if(t && t.tagName === 'IMG') fix(t);
          var added = muts[i].addedNodes || [];
          for(var j=0;j<added.length;j++) if(added[j].nodeType === 1) scan(added[j]);
        }
      });
      obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
    }catch(e){}
  }
  attach();
  setInterval(function(){ scan(document); }, 500);
  document.addEventListener('click', function(){ setTimeout(function(){ scan(document); }, 120); }, true);
  window.__IQSWAP = 1;
})();
