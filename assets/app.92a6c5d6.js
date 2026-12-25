/* ===== bahasa, salin, tema ===== */
(function(){
  var lang='id';
  try{ if(localStorage.getItem('mi-lang')==='en') lang='en'; }catch(e){}
  var nodes=document.querySelectorAll('[data-en]');
  nodes.forEach(function(n){ n.setAttribute('data-id', n.innerHTML); });
  var img=document.querySelector('[data-en-alt]'); if(img) img.setAttribute('data-id-alt', img.alt);
  var btn=document.getElementById('langBtn');
  var say=document.createElement('span'); say.className='sr'; say.setAttribute('role','status'); document.body.appendChild(say);
  function labelFor(b){ return lang==='en' ? b.getAttribute('data-label-en') : b.getAttribute('data-label'); }
  function show(b,t,ok){ var l=b.querySelector('.copy-lbl'); if(l) l.textContent=t; b.classList.toggle('ok', !!ok); }
  function apply(){
    document.documentElement.lang=lang;
    nodes.forEach(function(n){ n.innerHTML = lang==='en' ? n.getAttribute('data-en') : n.getAttribute('data-id'); });
    if(img) img.alt = lang==='en' ? img.getAttribute('data-en-alt') : img.getAttribute('data-id-alt');
    document.querySelectorAll('[data-copy]').forEach(function(b){ clearTimeout(b._t); show(b,labelFor(b),false); });
    btn.textContent = lang==='en' ? 'ID' : 'EN';
  }
  btn.addEventListener('click', function(){
    lang = lang==='en' ? 'id' : 'en';
    try{ localStorage.setItem('mi-lang', lang); }catch(e){}
    apply();
  });
  document.querySelectorAll('[data-copy]').forEach(function(b){
    show(b,labelFor(b),false);
    b.addEventListener('click', function(){
      var v=b.getAttribute('data-copy');
      function finish(ok){
        var t = ok ? (lang==='en'?'Copied':'Tersalin') : (lang==='en'?'Failed':'Gagal');
        clearTimeout(b._t); show(b,t,ok);
        say.textContent = ok ? t : (lang==='en'?'Copy failed. The text is selected, copy it manually.':'Gagal menyalin. Teksnya sudah dipilih, salin manual.');
        if(!ok){ var r=document.createRange(); r.selectNodeContents(b.parentNode.firstElementChild); var s=getSelection(); s.removeAllRanges(); s.addRange(r); }
        b._t=setTimeout(function(){ show(b,labelFor(b),false); say.textContent=''; }, 1500);
      }
      function fallback(){
        var t=document.createElement('textarea'), ok=false; t.value=v; t.style.position='fixed'; t.style.opacity='0';
        document.body.appendChild(t); t.select();
        try{ ok=document.execCommand('copy'); }catch(e){}
        document.body.removeChild(t); b.focus(); finish(ok);
      }
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(function(){ finish(true); }, fallback); } else fallback();
    });
  });
  if(lang==='en') apply();

  var root=document.documentElement, tb=document.getElementById('themeBtn'), swap=document.querySelector('.ico-swap');
  function isDark(){ var a=root.getAttribute('data-theme'); if(a) return a==='dark'; return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function paint(){ var d=isDark(); if(swap) swap.setAttribute('data-state', d ? 'sun' : 'moon'); tb.setAttribute('aria-label', d ? (lang==='en'?'Switch to light theme':'Ganti ke tema terang') : (lang==='en'?'Switch to dark theme':'Ganti ke tema gelap')); }
  try{ var st=localStorage.getItem('mi-theme'); if(st==='dark'||st==='light') root.setAttribute('data-theme', st); }catch(e){}
  tb.addEventListener('click', function(){
    var next = isDark() ? 'light' : 'dark';
    root.classList.add('no-tr');
    root.setAttribute('data-theme', next);
    void root.offsetWidth;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.remove('no-tr'); }); });
    try{ localStorage.setItem('mi-theme', next); }catch(e){}
    paint();
  });
  paint();
  btn.addEventListener('click', paint);
})();

/* ===== navigasi: tandai bagian yang sedang terlihat ===== */
(function(){
  var links={}; document.querySelectorAll('.nav-r a').forEach(function(a){ var h=a.getAttribute('href')||''; if(h.charAt(0)==='#') links[h.slice(1)]=a; });
  var keys=Object.keys(links); if(!('IntersectionObserver' in window)||!keys.length) return;
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ keys.forEach(function(k){ links[k].removeAttribute('aria-current'); }); if(links[e.target.id]) links[e.target.id].setAttribute('aria-current','true'); } }); },{rootMargin:'-30% 0px -60% 0px'});
  keys.forEach(function(k){ var s=document.getElementById(k); if(s) io.observe(s); });
})();

/* ===== jam ===== */
(function(){
  var el=document.getElementById('clock'); if(!el) return;
  function tick(){
    try{
      var en=document.documentElement.lang==='en';
      var f=new Intl.DateTimeFormat(en?'en-GB':'id-ID',{timeZone:'Asia/Jakarta',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false});
      var p={}; f.formatToParts(new Date()).forEach(function(x){ p[x.type]=x.value; });
      el.textContent=p.weekday+' '+p.hour+':'+p.minute+' · Asia/Jakarta';
    }catch(e){ el.textContent='Asia/Jakarta'; }
  }
  tick(); setInterval(tick,30000);
  var lb=document.getElementById('langBtn'); if(lb) lb.addEventListener('click',tick);
})();

/* ===== kartu ===== */
(function(){
  var c=document.querySelector('.cards4'); if(!c) return;
  if('IntersectionObserver' in window) new IntersectionObserver(function(es,o){ if(es[0].isIntersecting){ c.classList.add('in'); o.disconnect(); } },{threshold:.2}).observe(c);
  else c.classList.add('in');
})();

/* ===== reveal judul ===== */
(function(){
  if(!('IntersectionObserver' in window)) return;
  var els=[].slice.call(document.querySelectorAll('h2'));
  function split(el){
    var i=0;
    (function walk(n){
      [].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function(p){
            if(!p) return;
            if(/^\s+$/.test(p)){ f.appendChild(document.createTextNode(p)); return; }
            var w=document.createElement('span'); w.className='tr-w'; w.style.setProperty('--i',Math.min(i++,14)); w.textContent=p; f.appendChild(w);
          });
          n.replaceChild(f,c);
        } else if(c.nodeType===1){ walk(c); }
      });
    })(el);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.35, rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el){ split(el); el.classList.add('tr'); io.observe(el); });
  var lb=document.getElementById('langBtn');
  if(lb) lb.addEventListener('click',function(){
    els.forEach(function(el){ split(el); if(el.classList.contains('in')) el.classList.add('static'); });
  });
})();

/* ===== ilustrasi tiga bidang ===== */
(function(){
  var fig=document.getElementById('at'); if(!fig) return;
  fig.classList.add('js');
  var box=fig.querySelector('.at-in'), txt=document.getElementById('atTxt');
  function en(){ return document.documentElement.lang==='en'; }
  function full(){ return en()?'Law, product, engineering':'Hukum, product, engineering'; }
  var state='idle', timers=[];
  function setPhase(p){ state=p; box.setAttribute('data-phase',p); }
  function finish(){ timers.forEach(clearTimeout); timers=[]; txt.textContent=full(); setPhase('done'); }
  function run(){
    var t=full(), i=0;
    function type(){ if(i<=t.length){ txt.textContent=t.slice(0,i++); timers.push(setTimeout(type,22)); } else { timers.push(setTimeout(send,300)); } }
    function send(){ setPhase('sent'); timers.push(setTimeout(function(){ setPhase('team'); timers.push(setTimeout(function(){ setPhase('done'); },900)); },420)); }
    setPhase('typing'); timers.push(setTimeout(type,500));
  }
  var reduce=window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(reduce || !('IntersectionObserver' in window)){ finish(); }
  else { var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ io.disconnect(); run(); } },{threshold:.35}); io.observe(fig); }
  var lb=document.getElementById('langBtn');
  if(lb) lb.addEventListener('click',function(){ setTimeout(function(){
    if(state==='done'||state==='idle'){ txt.textContent=full(); } else { finish(); }
  },0); });
})();
