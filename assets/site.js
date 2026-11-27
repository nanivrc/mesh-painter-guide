(function(){
  var body=document.body, btn=document.getElementById('menu-btn'), side=document.getElementById('side'), bd=document.getElementById('side-backdrop');
  var cur=side&&side.querySelector('a[aria-current]');
  function scrollCur(){ if(cur){ var r=cur.getBoundingClientRect(), sr=side.getBoundingClientRect(); if(r.bottom>sr.bottom-40||r.top<sr.top){ side.scrollTop+=r.top-sr.top-sr.height/3; } } }
  scrollCur();
  function closeSide(){ if(!body.classList.contains('side-open'))return; body.classList.remove('side-open'); btn.setAttribute('aria-expanded','false'); btn.focus(); }
  if(btn&&side){
    btn.addEventListener('click',function(){ body.classList.add('side-open'); btn.setAttribute('aria-expanded','true'); scrollCur(); (cur||side.querySelector('a')).focus({preventScroll:true}); });
    document.getElementById('side-close').addEventListener('click',closeSide);
    bd.addEventListener('click',closeSide);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape')closeSide(); });
  }
  var lb=document.getElementById('lightbox');
  document.addEventListener('click',function(e){
    var a=e.target.closest('.zoom-link');
    if(a){e.preventDefault();lb.querySelector('img').src=a.getAttribute('href');lb.hidden=false;return;}
    if(!lb.hidden&&e.target.closest('#lightbox')){lb.hidden=true;}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true;});
  function snapImages(){
    var dpr=window.devicePixelRatio||1;
    [].forEach.call(document.querySelectorAll('article img'),function(img){
      img.style.marginBottom='';
      var h=img.getBoundingClientRect().height*dpr;
      var pad=(Math.ceil(h-0.01)-h)/dpr;
      if(pad>0.005){img.style.marginBottom=pad+'px';}
    });
  }
  snapImages();
  window.addEventListener('load',snapImages);
  window.addEventListener('resize',snapImages);
  document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG')snapImages();},true);
  var map=document.getElementById('screen-map');
  if(map){
    var cur=null;
    var picks={};
    [].forEach.call(document.querySelectorAll('.map-pick'),function(b){picks[b.getAttribute('data-pop')]=b;});
    function spotOf(id){return map.querySelector('.spot[data-pop="'+id+'"]');}
    function closePop(){
      if(!cur)return;
      cur.pop.hidden=true;cur.spot.classList.remove('on');cur.spot.setAttribute('aria-expanded','false');
      var pk=picks[cur.spot.getAttribute('data-pop')];if(pk){pk.classList.remove('on');pk.setAttribute('aria-pressed','false');}
      cur=null;
    }
    function openPop(spot){
      var id=spot.getAttribute('data-pop'),pop=document.getElementById(id);
      if(cur&&cur.spot===spot){closePop();return;}
      closePop();
      pop.hidden=false;spot.classList.add('on');spot.setAttribute('aria-expanded','true');cur={pop:pop,spot:spot};
      var pk=picks[id];if(pk){pk.classList.add('on');pk.setAttribute('aria-pressed','true');}
      var mr=map.getBoundingClientRect(),sr=spot.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
      var sl=sr.left-mr.left,st=sr.top-mr.top,left,top=st;
      if(sl+sr.width+8+pw<=mr.width-8){left=sl+sr.width+8;}
      else if(sl-8-pw>=8){left=sl-8-pw;}
      else{left=Math.min(Math.max(8,sl),mr.width-pw-8);top=(st+sr.height+8+ph<=mr.height-8)?st+sr.height+8:st-ph-8;}
      if(top+ph>mr.height-8)top=mr.height-ph-8;
      if(top<8)top=8;
      pop.style.left=Math.round(left)+'px';pop.style.top=Math.round(top)+'px';
    }
    [].forEach.call(map.querySelectorAll('.pop'),function(p){
      var b=document.createElement('button');b.type='button';b.className='pop-close';b.setAttribute('aria-label','閉じる');b.textContent='×';
      b.addEventListener('click',function(e){e.stopPropagation();var s=cur&&cur.spot;closePop();if(s)s.focus();});p.appendChild(b);
    });
    [].forEach.call(map.querySelectorAll('.spot'),function(spot){
      var pk=picks[spot.getAttribute('data-pop')];
      spot.setAttribute('aria-expanded','false');
      spot.addEventListener('click',function(e){e.stopPropagation();openPop(spot);});
      if(pk){
        spot.addEventListener('mouseenter',function(){pk.classList.add('hint');});
        spot.addEventListener('mouseleave',function(){pk.classList.remove('hint');});
      }
    });
    Object.keys(picks).forEach(function(id){
      var b=picks[id],spot=spotOf(id);if(!spot)return;
      b.setAttribute('aria-pressed','false');
      function hint(on){spot.classList.toggle('hint',on);}
      b.addEventListener('mouseenter',function(){hint(true);});
      b.addEventListener('mouseleave',function(){hint(false);});
      b.addEventListener('focus',function(){hint(true);});
      b.addEventListener('blur',function(){hint(false);});
      b.addEventListener('click',function(e){
        e.stopPropagation();
        var r=map.getBoundingClientRect();
        if(r.top<0||r.bottom>window.innerHeight)map.scrollIntoView({block:'start'});
        openPop(spot);
      });
    });
    document.addEventListener('click',function(e){if(cur&&!e.target.closest('.pop'))closePop();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var s=cur.spot;closePop();s.focus();}});
    function openArea(){
      var m=/^#area-(\d+)$/.exec(location.hash),s=m&&spotOf('pop-'+m[1]);if(!s)return;
      map.scrollIntoView({block:'start'});if(!(cur&&cur.spot===s))openPop(s);
    }
    window.addEventListener('hashchange',openArea);
    if(location.hash)setTimeout(openArea,50);
  }
  function openTarget(){
    var id=decodeURIComponent(location.hash.slice(1)); if(!id)return;
    var el=document.getElementById(id); if(!el)return;
    for(var d=el;d;d=d.parentElement){ if(d.tagName==='DETAILS') d.open=true; }
    var dd=el.querySelector&&el.tagName==='DETAILS'?el:null; if(dd) dd.open=true;
    el.scrollIntoView();
  }
  window.addEventListener('hashchange',openTarget);
  if(location.hash) setTimeout(openTarget,0);
  var links=[].slice.call(document.querySelectorAll('.toc a'));
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){a.classList.remove('on');});var a=map[en.target.id];if(a)a.classList.add('on');}});},{rootMargin:'-70px 0px -70% 0px'});
    Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el);});
  }
})();
