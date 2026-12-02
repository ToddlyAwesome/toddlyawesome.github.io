/* Hero dot grid: faint static grid that lights up lime near the cursor.
   Self-contained. Keep <script src="hero-animation.js" defer></script> in index.html. */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero) return;

  var css = document.createElement('style');
  css.textContent = '.hero > .hero-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}';
  document.head.appendChild(css);

  var cv = document.createElement('canvas');
  cv.className = 'hero-canvas';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');

  var LIME = '198,249,31', R = 170;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, gap = 44, dots = [];
  var m = { x: 0, y: 0, sx: 0, sy: 0, on: false, k: 0 }; // k = glow strength 0..1
  var running = false;

  function resize() {
    var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gap = W < 700 ? 34 : 44;
    dots = [];
    for (var y = gap / 2; y < H; y += gap)
      for (var x = gap / 2; x < W; x += gap) dots.push([x, y]);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], dx = d[0] - m.sx, dy = d[1] - m.sy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var near = m.k > 0.01 && dist < R ? (1 - dist / R) * m.k : 0;
      var a = (.09 + near * .75).toFixed(3);
      ctx.fillStyle = near > .02 ? 'rgba(' + LIME + ',' + a + ')' : 'rgba(255,255,255,' + a + ')';
      ctx.beginPath();
      ctx.arc(d[0], d[1], 1.2 + near * 2.4, 0, 6.2832);
      ctx.fill();
    }
  }

  function loop() {
    var ease = reduce ? 1 : .14;
    m.sx += (m.x - m.sx) * ease;
    m.sy += (m.y - m.sy) * ease;
    m.k += ((m.on ? 1 : 0) - m.k) * (reduce ? 1 : .12);
    draw();
    var settled = !m.on && m.k < .01;
    if (settled) { m.k = 0; draw(); running = false; return; }
    requestAnimationFrame(loop);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }

  hero.addEventListener('mousemove', function (e) {
    var r = hero.getBoundingClientRect();
    m.x = e.clientX - r.left; m.y = e.clientY - r.top;
    if (!m.on && m.k < .01) { m.sx = m.x; m.sy = m.y; }
    m.on = true; wake();
  });
  hero.addEventListener('mouseleave', function () { m.on = false; wake(); });

  window.addEventListener('resize', resize);
  resize();
})();
