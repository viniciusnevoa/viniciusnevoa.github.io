/* The swirling mist in the top corner of every page.

   A small fluid simulation (Jos Stam's "stable fluids") runs on a coarse
   grid, and the browser stretches it into soft mist. Two springs breathe
   mist out, two slow breezes drift through and curl it into wisps, and the
   cursor stirs it the same way as it passes through. It pauses while it is scrolled out
   of sight or the tab is hidden, and holds still for visitors whose device
   asks for less motion.

   Turn it off with  mist: false  in _config.yml. */
(function () {
  "use strict";

  var canvas = document.querySelector(".mist");
  var ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (!ctx || !window.Float32Array) return;

  // On phones the corner is small, so a coarser grid and half the frame
  // rate look the same and save the battery.
  var small = canvas.getBoundingClientRect().width < 480;

  var N = small ? 56 : 80,  // grid cells along each side
      W = N + 2,      // the same, with a one-cell wall all round
      EVERY = small ? 30 : 15,  // milliseconds between steps, at least
      DT = 1 / 60,    // seconds per step
      FADE = 0.995,   // how fast the mist thins out (per step)
      DRAG = 0.992,   // how fast the motion dies down (per step)
      BREEZE = 0.035, // how strongly the breezes drag the mist along
      CURL = 1.5,     // how much the small swirls are kept alive
      FEED = 0.045,   // how much mist each spring breathes out (per step)
      PUSH = 40;      // how hard the cursor stirs

  var size = W * W,
      u = new Float32Array(size), v = new Float32Array(size),     // velocity
      u0 = new Float32Array(size), v0 = new Float32Array(size),
      d = new Float32Array(size), d0 = new Float32Array(size),    // mist
      p = new Float32Array(size), div = new Float32Array(size),
      curl = new Float32Array(size);

  canvas.width = N;
  canvas.height = N;
  var image = ctx.createImageData(N, N), px = image.data;

  // Cell (i, j) lives at i + W * j. At the walls, motion bounces back.
  function walls(b, x) {
    for (var i = 1; i <= N; i++) {
      x[i * W] = b === 1 ? -x[1 + i * W] : x[1 + i * W];
      x[N + 1 + i * W] = b === 1 ? -x[N + i * W] : x[N + i * W];
      x[i] = b === 2 ? -x[i + W] : x[i + W];
      x[i + (N + 1) * W] = b === 2 ? -x[i + N * W] : x[i + N * W];
    }
    x[0] = 0.5 * (x[1] + x[W]);
    x[N + 1] = 0.5 * (x[N] + x[N + 1 + W]);
    x[(N + 1) * W] = 0.5 * (x[1 + (N + 1) * W] + x[N * W]);
    x[N + 1 + (N + 1) * W] = 0.5 * (x[N + (N + 1) * W] + x[N + 1 + N * W]);
  }

  // Carry a field along the flow, by looking back along the velocity.
  function advect(b, dst, src, vx, vy) {
    for (var j = 1; j <= N; j++) {
      for (var i = 1; i <= N; i++) {
        var k = i + W * j, x = i - DT * vx[k], y = j - DT * vy[k];
        if (x < 0.5) x = 0.5; else if (x > N + 0.5) x = N + 0.5;
        if (y < 0.5) y = 0.5; else if (y > N + 0.5) y = N + 0.5;
        var i0 = x | 0, j0 = y | 0, s = x - i0, t = y - j0, a = i0 + W * j0;
        dst[k] = (1 - s) * ((1 - t) * src[a] + t * src[a + W]) +
                 s * ((1 - t) * src[a + 1] + t * src[a + 1 + W]);
      }
    }
    walls(b, dst);
  }

  // Let the flow swirl instead of piling up: remove its divergence.
  function project() {
    var i, j, k, n;
    for (j = 1; j <= N; j++) {
      for (i = 1; i <= N; i++) {
        k = i + W * j;
        div[k] = -0.5 * (u[k + 1] - u[k - 1] + v[k + W] - v[k - W]);
      }
    }
    walls(0, div);
    for (n = 0; n < 10; n++) {
      for (j = 1; j <= N; j++) {
        for (i = 1; i <= N; i++) {
          k = i + W * j;
          p[k] = (div[k] + p[k - 1] + p[k + 1] + p[k - W] + p[k + W]) * 0.25;
        }
      }
      walls(0, p);
    }
    for (j = 1; j <= N; j++) {
      for (i = 1; i <= N; i++) {
        k = i + W * j;
        u[k] -= 0.5 * (p[k + 1] - p[k - 1]);
        v[k] -= 0.5 * (p[k + W] - p[k - W]);
      }
    }
    walls(1, u);
    walls(2, v);
  }

  // Keep small swirls turning ("vorticity confinement"), so the mist curls
  // into wisps instead of smoothing out.
  function confine() {
    var i, j, k, gx, gy, len;
    for (j = 1; j <= N; j++) {
      for (i = 1; i <= N; i++) {
        k = i + W * j;
        curl[k] = 0.5 * (v[k + 1] - v[k - 1] - u[k + W] + u[k - W]);
      }
    }
    for (j = 2; j < N; j++) {
      for (i = 2; i < N; i++) {
        k = i + W * j;
        gx = Math.abs(curl[k + 1]) - Math.abs(curl[k - 1]);
        gy = Math.abs(curl[k + W]) - Math.abs(curl[k - W]);
        len = Math.sqrt(gx * gx + gy * gy) + 1e-5;
        u[k] += CURL * DT * (gy / len) * curl[k];
        v[k] -= CURL * DT * (gx / len) * curl[k];
      }
    }
  }

  // Stir a round patch: push it by (fx, fy), turn it, and breathe in mist.
  function stir(cx, cy, r, fx, fy, turn, mist) {
    var i0 = Math.max(1, (cx - 2 * r) | 0), i1 = Math.min(N, (cx + 2 * r) | 0),
        j0 = Math.max(1, (cy - 2 * r) | 0), j1 = Math.min(N, (cy + 2 * r) | 0);
    for (var j = j0; j <= j1; j++) {
      for (var i = i0; i <= i1; i++) {
        var dx = i - cx, dy = j - cy, k = i + W * j,
            w = Math.exp(-(dx * dx + dy * dy) / (r * r));
        u[k] += (fx - turn * dy) * w;
        v[k] += (fy + turn * dx) * w;
        d[k] += mist * w;
      }
    }
  }

  // Springs and breezes wander about the corner on slow loops. Each is
  // [x, y, reach x, reach y, loops a second in x, in y, phase], as
  // fractions of the corner's size.
  var springs = [
    [0.80, 0.22, 0.06, 0.05, 0.023, 0.031, 0.0],
    [0.60, 0.36, 0.07, 0.06, 0.019, 0.027, 2.6]
  ];
  var breezes = [
    [0.66, 0.34, 0.20, 0.16, 0.071, 0.053, 1.0],
    [0.74, 0.30, 0.16, 0.20, 0.047, 0.067, 4.0]
  ];
  var time = 0, moves = [];

  function step() {
    var e, q, k;
    time += DT;
    for (e = 0; e < springs.length; e++) {
      q = springs[e];
      stir(1 + N * (q[0] + q[2] * Math.sin(6.2832 * q[4] * time + q[6])),
           1 + N * (q[1] + q[3] * Math.cos(6.2832 * q[5] * time + q[6])),
           3.5, 0, 0, 0, FEED);
    }
    for (e = 0; e < breezes.length; e++) {
      q = breezes[e];
      var ax = 6.2832 * q[4] * time + q[6], ay = 6.2832 * q[5] * time + q[6];
      stir(1 + N * (q[0] + q[2] * Math.sin(ax)), 1 + N * (q[1] + q[3] * Math.cos(ay)), 5,
           BREEZE * N * q[2] * 6.2832 * q[4] * Math.cos(ax),
           -BREEZE * N * q[3] * 6.2832 * q[5] * Math.sin(ay), 0, 0);
    }
    for (e = 0; e < moves.length; e++) {
      q = moves[e];
      stir(q[0], q[1], 4, q[2] * PUSH, q[3] * PUSH, 0, 0.03);
    }
    moves.length = 0;

    confine();
    u0.set(u);
    v0.set(v);
    advect(1, u, u0, u0, v0);
    advect(2, v, v0, u0, v0);
    project();
    d0.set(d);
    advect(0, d, d0, u, v);
    for (k = 0; k < size; k++) {
      d[k] *= FADE;
      u[k] *= DRAG;
      v[k] *= DRAG;
    }
  }

  // White where thick, lit from the top right, a little blue in the shadows.
  function draw() {
    for (var j = 1, o = 0; j <= N; j++) {
      for (var i = 1; i <= N; i++, o += 4) {
        var k = i + W * j, m = d[k], l = 0.5 + 2 * (m - d[k + 1 - W]),
            a = 1 - Math.exp(-1.5 * (m > 0.03 ? m - 0.03 : 0));
        l = l < 0 ? 0 : l > 1 ? 1 : l;
        px[o] = 218 + 37 * l;
        px[o + 1] = 230 + 25 * l;
        px[o + 2] = 246 + 9 * l;
        px[o + 3] = 240 * a;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  // Let the mist gather before anyone sees it.
  for (var n = 0; n < 150; n++) step();
  draw();

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // The cursor (or a finger) stirs the mist as it passes through.
  var lastX = -1, lastY = -1;
  function track(cx, cy) {
    var r = canvas.getBoundingClientRect();
    var x = 1 + (cx - r.left) / r.width * N, y = 1 + (cy - r.top) / r.height * N;
    if (!(x >= 1 && y >= 1 && x <= N && y <= N)) { lastX = -1; return; }
    var dx = x - lastX, dy = y - lastY;
    if (lastX >= 0 && Math.abs(dx) + Math.abs(dy) < 12 && moves.length < 16) moves.push([x, y, dx, dy]);
    lastX = x;
    lastY = y;
  }
  window.addEventListener("pointermove", function (ev) { track(ev.clientX, ev.clientY); }, { passive: true });
  window.addEventListener("touchmove", function (ev) {
    if (ev.touches[0]) track(ev.touches[0].clientX, ev.touches[0].clientY);
  }, { passive: true });

  // About sixty steps a second (thirty on phones), and none while the mist
  // is out of sight.
  var visible = true, running = false, last = 0;
  function frame(now) {
    if (!visible) { running = false; return; }
    if (now - last >= EVERY) {
      last = now;
      step();
      draw();
    }
    window.requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true;
    window.requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) start();
    }).observe(canvas);
  } else {
    start();
  }
})();
