  // The hero video plays on its own (muted, with controls to pause it), except for visitors who ask for reduced motion.
  // A button offers the narration: it restarts the video with sound and stops the loop.
  (function(){
    var v = document.getElementById('hero-video'), btn = document.getElementById('hero-sound');
    if (!v) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){ v.removeAttribute('autoplay'); v.pause(); }
    if (!btn) return;
    btn.hidden = false;
    btn.addEventListener('click', function(){
      v.muted = false; v.loop = false; v.currentTime = 0; btn.hidden = true;
      var p = v.play(); if (p && p.catch) p.catch(function(){});
    });
    v.addEventListener('volumechange', function(){ if (!v.muted && v.volume > 0) btn.hidden = true; });
  })();
  // Whereabout demonstrations: one player at a time, chosen with the switch.
  (function(){
    var seg = document.querySelector('#whereabout-demos .seg');
    if (!seg) return;
    var buttons = seg.querySelectorAll('button');
    function show(id){
      buttons.forEach(function(b){
        var on = b.dataset.demo === id;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var fig = document.getElementById(b.dataset.demo);
        if (!on){ var v = fig.querySelector('video'); if (v && !v.paused) v.pause(); }
        fig.hidden = !on;
      });
    }
    buttons.forEach(function(b){ b.addEventListener('click', function(){ show(b.dataset.demo); }); });
    seg.hidden = false;
    show('demo-spaces');
  })();
  // Preselect the contact topic from the link that brought the visitor here (contact/?topic=beta).
  (function(){
    var sel = document.getElementById('f-interest');
    if (!sel || !window.URLSearchParams) return;
    var topics = {beta: 'Joining the iOS beta', whereabout: 'Whereabout', pilot: 'Piloting at my organization', press: 'Press'};
    var t = new URLSearchParams(location.search).get('topic');
    if (t && topics[t]) sel.value = topics[t];
  })();
  // GitHub Pages has no form backend, so sending composes an email instead.
  // (On a *.netlify.app deploy, Netlify Forms handles the POST natively and this is skipped.)
  (function(){
    var form = document.querySelector('form[name="contact"]');
    if (!form) return;
    if (/\.netlify\.app$/.test(location.hostname)) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var v = function(id){ var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var subject = '[apex-ai.site] ' + (v('f-interest') || 'Message');
      var body = 'Name: ' + v('f-name') + '\nEmail: ' + v('f-email') + '\nInterested in: ' + v('f-interest') + '\n\n' + v('f-message');
      var note = document.getElementById('preview-note');
      if (note){
        note.style.display = 'block';
        note.textContent = 'Your email application will open with this message addressed to magedshoman@apex-ai.site.';
      }
      location.href = 'mailto:magedshoman@apex-ai.site?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  })();

  // Whereabout usage count: runs up from zero and draws the route when it first scrolls into view.
  (function(){
    var box = document.getElementById('wb-usage'); if (!box) return;
    var num = box.querySelector('.wb-count'), to = +num.getAttribute('data-to');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
    var fmt = function(n){ return Math.round(n).toLocaleString('en-US'); };
    box.classList.add('armed'); num.textContent = '0';
    var run = function(){
      box.classList.add('is-in');
      var t0 = null, D = 1700;
      var step = function(ts){
        if (t0 === null) t0 = ts;
        var f = Math.min(1, (ts - t0) / D), e = 1 - Math.pow(1 - f, 3);
        num.textContent = fmt(to * e);
        if (f < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting){ io.disconnect(); run(); } });
    }, { threshold: 0.45 });
    io.observe(box);
  })();

