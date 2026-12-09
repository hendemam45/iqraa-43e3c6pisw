(function(){
  if(window.__IQSWAP===4) return;
  window.__IQSWAP = 4;
  function MAP(){ return window.__IQ4 || window.__IQ3 || {}; }
  function resolve(v){
    var s = String(v == null ? '' : v);
    var m = s.match(/(\d+)-(c\d{3})\.(png|jpg|jpeg|webp)/i);
    if(!m) return null;
    var map = MAP(), k = m[2];
    return map[k] ? map[k] : null;
  }
  function fix(img){
    try{
      var r = resolve(img.getAttribute('src'));
      if(r && img.getAttribute('src') !== r) img.setAttribute('src', r);
    }catch(e){}
  }
  function scan(root){
    try{
      var imgs = (root && root.querySelectorAll) ? root.querySelectorAll('img') : [];
      for(var i=0;i<imgs.length;i++) fix(imgs[i]);
    }catch(e){}
  }
  try{
    var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if(d && d.set){
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        configurable:true, enumerable:d.enumerable,
        get:function(){ return d.get.call(this); },
        set:function(v){ var r = resolve(v); d.set.call(this, r || v); }
      });
    }
  }catch(e){}
  try{
    var sa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(n, v){
      if(this && this.tagName === 'IMG' && String(n).toLowerCase() === 'src'){
        var r = resolve(v); if(r) v = r;
      }
      return sa.call(this, n, v);
    };
  }catch(e){}
  scan(document);
  setInterval(function(){ scan(document); }, 700);
  document.addEventListener('click', function(){ setTimeout(function(){ scan(document); }, 150); }, true);
})();
