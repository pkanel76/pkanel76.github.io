/* P. Kanellopoulos — pointer ring
   A thin ring trails the mouse, widens over links and buttons and
   tightens on click; a soft glow drifts after it; buttons (.btn or
   [data-magnetic]) lean slightly toward the pointer.
   Runs only with a mouse/trackpad on screens wider than 900px, and
   never with prefers-reduced-motion. The normal system cursor stays.
   Colours come from --accent and --glow, so the workspace turns it red.
   Styles: "pointer ring" block in style.css. */
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce || window.innerWidth <= 900) return;

  var body = document.body;
  var HOVER = 'a,button,summary,label,select,input,textarea,[role="button"],[role="tab"]';

  function make(cls) {
    var el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    body.appendChild(el);
    return el;
  }
  var glow = make('cursor-glow');
  var ring = make('cursor-ring');

  /* target (t), ring (r) and glow (g) positions; ring follows quickly, glow lazily */
  var tx = 0, ty = 0, rx = 0, ry = 0, gx = 0, gy = 0;
  var seen = false, running = false;

  function frame() {
    rx += (tx - rx) * 0.25; ry += (ty - ry) * 0.25;
    gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
    ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
    glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
    /* stop the loop once everything has caught up, so an idle page costs nothing */
    if (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) requestAnimationFrame(frame);
    else running = false;
  }
  function show() { body.classList.add('has-cursor'); }
  function hide() { body.classList.remove('has-cursor'); }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') { hide(); return; }
    tx = e.clientX; ty = e.clientY;
    if (!seen) { rx = gx = tx; ry = gy = ty; seen = true; }
    if (window.innerWidth > 900) show();
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: true });

  document.addEventListener('pointerover', function (e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest('iframe')) { hide(); return; }   /* the ring can't follow inside an iframe */
    ring.classList.toggle('is-hover', !!t.closest(HOVER));
  });
  document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
  document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) hide(); });
  window.addEventListener('blur', hide);
  window.addEventListener('resize', function () { if (window.innerWidth <= 900) hide(); });

  /* magnetic buttons */
  Array.prototype.forEach.call(document.querySelectorAll('.btn, [data-magnetic]'), function (el) {
    var base = 'background .15s ease, color .15s ease, border-color .15s ease';
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) * 0.2;
      var dy = (e.clientY - r.top - r.height / 2) * 0.3;
      el.style.transition = 'transform .15s ease-out, ' + base;
      el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    });
    el.addEventListener('pointerleave', function () {
      el.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), ' + base;
      el.style.transform = '';
    });
  });
})();
