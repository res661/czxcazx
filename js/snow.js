/* Falling snow. Fixed canvas, ignored by pointer events.
   Off when the user prefers reduced motion. Paused while the tab is hidden. */
(function () {
  var canvas = document.getElementById("snowCanvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.remove();
    return;
  }
  var ctx = canvas.getContext("2d");
  var W = 0;
  var H = 0;
  var flakes = [];
  var running = true;
  var last = 0;

  function mk(init) {
    var depth = Math.random();
    var near = depth > 0.86;
    return {
      x: Math.random() * W,
      y: init ? Math.random() * H : -10,
      r: near ? 2.2 + Math.random() * 2.2 : 0.6 + depth * 1.6,
      a: near ? 0.22 + Math.random() * 0.2 : 0.25 + depth * 0.5,
      vy: (8 + depth * 26) * (near ? 1.4 : 1),
      sw: Math.random() * 6.28,
      swA: 0.3 + Math.random() * 0.9,
      swS: 0.4 + Math.random() * 0.8,
      blur: near
    };
  }

  function size() {
    W = window.innerWidth;
    H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round((W * H) / (W < 600 ? 9000 : 13000));
    n = Math.max(24, Math.min(n, 220));
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push(mk(true));
  }

  function draw(f) {
    if (f.blur) {
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
      g.addColorStop(0, "rgba(255,255,255," + f.a + ")");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 2.2, 0, 6.283);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(235,242,255," + f.a + ")";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fill();
    }
  }

  function tick(t) {
    if (!running) return;
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sw += f.swS * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.sw) * f.swA * 12 * dt;
      if (f.y > H + 10) {
        var next = mk(false);
        f.x = next.x;
        f.y = next.y;
        f.r = next.r;
        f.a = next.a;
        f.vy = next.vy;
        f.sw = next.sw;
        f.swA = next.swA;
        f.swS = next.swS;
        f.blur = next.blur;
      }
      if (f.x < -20) f.x = W + 10;
      if (f.x > W + 20) f.x = -10;
      draw(f);
    }
    requestAnimationFrame(tick);
  }

  size();
  last = performance.now();
  requestAnimationFrame(tick);
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
    } else if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
  });
})();
