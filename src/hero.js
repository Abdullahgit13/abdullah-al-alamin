/* Hero sculpture: one portrait cut into __N__ floating blocks. From one angle they tile into
   the exact picture, from any other they come apart. One buffer, one draw call.

   Hero = mount(canvas, {onSettle, onAngle})
     setAngle(v)  -1..1, 0 = aligned      intro()  swing in      destroy()
   Mounts itself on canvas#sculpture (options: window.HeroOptions) and keeps input#angle (-100..100) in sync.
   img#poster (same box, object-fit: contain) shows hero-poster.webp until the first real frame,
   and hero-still.webp if WebGL is missing or lost. data-src, data-still on the canvas override. */
(function () {
  'use strict';

  // x, y, width, height on a 48 x 60 grid, depth x10, thickness x10, colour (src/tiles.py).
  // Eyes and mouth each sit whole in one block.
  var T = [__T__];

  var CAM = 13;            // camera distance; the picture is 4 x 5 units
  var YAW = 0.87;          // 50 degrees at v = 1
  var PITCH = 0.3;         // slight view from above at v = 1
  var FIT = 0.84;          // picture height as a share of the stage
  var LAP = 0.012;         // fronts overlap by a hair, so no gap can ever show

  // Bottle, Leaf, white, pistachio: top, lit side, shaded side, underside
  var PAINT = [
    [0x1E5A47, 0x0F4434, 0x0C3A2D, 0x082A20],
    [0x4C9A77, 0x37896A, 0x2A7353, 0x1C5940],
    [0xFFFFFF, 0xF7FAF1, 0xDCE6CF, 0xBCCBAE],
    [0xF4F9E6, 0xC4D7A0, 0xB2C98A, 0x93AE6C]
  ];

  var VERT =
    'attribute vec3 p;attribute vec4 c;attribute vec2 t;' +
    'uniform vec4 r;uniform vec2 k;uniform float o;varying vec4 vc;varying vec2 vt;varying float vf;' +
    'void main(){' +
    // turn (r.xy = cos, sin), then tip forward (r.zw)
    'float x=p.x*r.x+p.z*r.y,z=p.z*r.x-p.x*r.y;' +
    'float y=p.y*r.z-z*r.w;z=p.y*r.w+z*r.z;' +
    'float w=1.-z/' + CAM + '.;' +
    'gl_Position=vec4(x*k.x,y*k.y,1.353*w-.706,w);' +
    // far blocks melt a little into the page ground, never when aligned
    'vf=o*clamp(.06-z*.075,0.,.34);vc=c;vt=t;}';

  var FRAG =
    '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'varying vec4 vc;varying vec2 vt;varying float vf;uniform sampler2D s;' +
    'void main(){vec3 a=mix(vc.rgb,texture2D(s,vt).rgb,vc.a);' +
    'gl_FragColor=vec4(mix(a,vec3(.867,.91,.769),vf),1.);}';

  function build() {
    var v = [], idx = [], n = 0;
    function quad(a, b, c, d, col, uv, dim) {
      [a, b, c, d].forEach(function (q, i) {
        var f = dim && i > 1 ? dim : 1;            // sides darken towards the back
        v.push(q[0], q[1], q[2], uv ? uv[i][0] : 0, uv ? uv[i][1] : 0);
        v.push((col >> 16) / 255 * f, (col >> 8 & 255) / 255 * f, (col & 255) / 255 * f, uv ? 1 : 0);
      });
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      n += 4;
    }
    for (var i = 0; i < T.length; i += 7) {
      var gx = T[i], gy = T[i + 1], gw = T[i + 2], gh = T[i + 3];
      var z = T[i + 4] / 10, zb = z - T[i + 5] / 10, pal = PAINT[T[i + 6]];
      // place in the finished picture, plus the overlap on inner edges
      var x0 = gx / 12 - 2 - (gx ? LAP : 0), x1 = (gx + gw) / 12 - 2 + (gx + gw < 48 ? LAP : 0);
      var y1 = 2.5 - gy / 12 + (gy ? LAP : 0), y0 = 2.5 - (gy + gh) / 12 - (gy + gh < 60 ? LAP : 0);
      // Slid along the line of sight and scaled to match.
      var s = 1 - z / CAM, sb = 1 - zb / CAM;
      // The back follows the same line, so it stays hidden behind the front.
      var dx = (x0 + x1) / 2 * (sb - s), dy = (y0 + y1) / 2 * (sb - s);
      var l = x0 * s, r = x1 * s, b = y0 * s, t = y1 * s;
      var A = [l, b, z], B = [r, b, z], C = [r, t, z], D = [l, t, z];
      var a = [l + dx, b + dy, zb], e = [r + dx, b + dy, zb], c = [r + dx, t + dy, zb], d = [l + dx, t + dy, zb];
      var U = function (X, Y) { return [(X + 2) / 4, (2.5 - Y) / 5]; };
      quad(A, B, C, D, 0, [U(x0, y0), U(x1, y0), U(x1, y1), U(x0, y1)]);
      quad(D, C, c, d, pal[0], 0, 0.97);
      quad(A, D, d, a, pal[1], 0, 0.9);
      quad(C, B, e, c, pal[2], 0, 0.86);
      quad(B, A, a, e, pal[3], 0, 0.8);
    }
    return { v: new Float32Array(v), i: new Uint16Array(idx) };
  }

  function mount(canvas, opt) {
    opt = opt || {};
    var doc = document, slider = doc.querySelector('input#angle[type=range]'), pic = doc.getElementById('poster');
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var src = canvas.getAttribute('data-src') || 'face.webp';
    var still = canvas.getAttribute('data-still') || 'hero-still.webp';
    var gl, U, count, img, ready = false, dead = false;
    var v = 0, vel = 0, spring = 0, grow = 0, open = 0;   // angle, speed, stiffness, its rise, scroll
    var raf = 0, last = 0, seen = false, wantIntro = !calm;
    var turn = null, side = 1, laps = 0, nap = 0, scale = 1, slow = 0, drag = null, W = 0, H = 0, shown = false;

    function start() {
      gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return false;
      var pr = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (q) {
        var sh = gl.createShader(q[0]);
        gl.shaderSource(sh, q[1]); gl.compileShader(sh); gl.attachShader(pr, sh);
      });
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
      gl.useProgram(pr);
      var g = build();
      count = g.i.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
      [['p', 3, 0], ['t', 2, 12], ['c', 4, 20]].forEach(function (q) {
        var l = gl.getAttribLocation(pr, q[0]);
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, 36, q[2]);
      });
      U = {};
      ['r', 'k', 'o'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return false; }
      var tex = function (k, x) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], x); };
      tex('WRAP_S', gl.CLAMP_TO_EDGE); tex('WRAP_T', gl.CLAMP_TO_EDGE);
      var two = !!gl.createVertexArray;   // WebGL 2 can mipmap any size
      if (two) gl.generateMipmap(gl.TEXTURE_2D);
      tex('MIN_FILTER', two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      return true;
    }

    // No WebGL, or it was lost: the finished picture, tilted a little by the slider.
    function fallback() {
      ready = false;
      if (pic) pic.src = still;
      show(false);
      tilt();
    }
    function tilt() { if (pic) pic.style.transform = v ? 'perspective(900px) rotateY(' + v * 35 + 'deg)' : ''; }
    // A lost canvas paints white, so make it clear.
    function show(live) {
      canvas.style.opacity = live ? 1 : 0;
      if (pic) pic.style.visibility = live ? 'hidden' : 'visible';
      shown = live;
    }

    function size(full) {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      if (!full) d = Math.max(Math.min(d, 1), d * scale);
      var w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (w !== W || h !== H) { canvas.width = W = w; canvas.height = H = h; gl.viewport(0, 0, w, h); }
      return w && h;
    }

    function draw(rest) {
      var a = Math.max(-1.15, Math.min(1.15, v + open));
      if (!ready) { tilt(); return report(a); }
      if (!size(rest)) return;
      var q = Math.min(1, a * a), yaw = a * YAW, tip = q * PITCH;
      // stage = largest 5:6 box in the canvas; the view widens as the blocks spread
      var px = Math.min(H, W * 1.2) * FIT / 5 * (1 - 0.24 * q);
      gl.uniform4f(U.r, Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip));
      gl.uniform2f(U.k, 2 * px / W, 2 * px / H);
      gl.uniform1f(U.o, Math.min(1, Math.abs(a) * 3));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      if (!shown) show(true);
      report(a);
    }
    function report(a) {
      if (slider) slider.value = Math.round(a * 100);
      if (opt.onAngle) opt.onAngle(a);
    }

    // Asks for another frame only while a spring is moving.
    function tick(now) {
      raf = 0;
      if (dead) return;
      var gap = last ? now - last : 16, dt = Math.min(gap, 50) / 1000;
      scrolled();
      if (turn) {                                  // idle sweep: out and back to his face
        turn.t += dt / 5.2;
        if (turn.t >= 1) { v = 0; turn = null; last = 0; draw(true); rest(2200); }
        else { var s = Math.sin(Math.PI * turn.t); v = turn.d * 0.66 * s * s; last = now; draw(false); ask(); }
      } else if (spring) {
        for (var n = Math.ceil(dt / 0.004), i = 0, h = dt / n; i < n; i++) {
          vel += (-spring * spring * v - 1.4 * spring * vel) * h;
          v += vel * h; spring += grow * h;
        }
        // three slow frames in a row: fewer pixels while moving, full sharpness at rest
        if (last && gap > 25) { if (++slow > 2) { scale = Math.max(0.5, scale * 0.75); slow = 0; } } else slow = 0;
        if (Math.abs(v) < 0.0012 && Math.abs(vel) < 0.012) {
          v = vel = spring = last = 0;
          draw(true); rest(2200);
          if (opt.onSettle) opt.onSettle();
        } else { last = now; draw(false); ask(); }
      } else { last = 0; draw(!v && !open); }
    }
    function ask() { if (!raf && !dead && seen && !doc.hidden) raf = requestAnimationFrame(tick); }
    // After a rest the blocks drift apart and line up again, a few times per visit.
    function rest(ms) {
      clearTimeout(nap);
      if (!calm) nap = setTimeout(function () {
        if (dead || !ready || drag || turn || !seen || doc.hidden || laps > 7) return;
        if (slider && slider.matches(':focus-visible')) return rest(4000);
        if (v) { vel = 0; spring = 1.4; grow = 2; return ask(); }
        laps++; side = -side; turn = { t: 0, d: side }; ask();
      }, ms);
    }
    function pause() { cancelAnimationFrame(raf); raf = last = 0; }
    // The picture opens a little as it leaves over the top.
    function scrolled() {
      if (calm) return;
      var b = canvas.getBoundingClientRect(), s = Math.max(0, Math.min(1, -b.top / b.height));
      open = s * s * 0.55;
    }

    function setAngle(x) {
      spring = vel = 0; wantIntro = false; turn = null; rest(4500);
      v = Math.max(-1, Math.min(1, +x || 0));
      if (ready) ask(); else draw();
    }
    function intro() {
      if (calm) return setAngle(0);
      wantIntro = true;
      if (!ready || !seen) return;
      wantIntro = false; turn = null; v = -1; vel = 0; ask();
      spring = 1.4; grow = 2;                       // soft start, firm finish
    }

    function down(e) {
      if (!ready || e.button) return;
      drag = { x: e.clientX, v: v, id: e.pointerId }; spring = 0; last = 0; wantIntro = false; turn = null;
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      v = Math.max(-1, Math.min(1, drag.v + (e.clientX - drag.x) / canvas.clientWidth * 1.7));
      ask();
    }
    function up() {
      if (!drag) return;
      drag = null; canvas.style.cursor = 'grab';
      if (calm) v = 0; else { vel = grow = 0; spring = 7; }
      ask();
    }
    function slid() {
      var x = slider.value / 100;
      drag = null;
      setAngle((Math.abs(x) < 0.04 ? 0 : x) - open); // easy to hit 0
    }
    function onScroll() { var o = open; if (seen) scrolled(); if (o !== open) ask(); }
    function onHide() { if (doc.hidden) pause(); else ask(); }
    function onLost(e) { e.preventDefault(); pause(); drag = null; spring = v = 0; W = H = 0; fallback(); }
    function onBack() { ready = start(); if (ready) ask(); else fallback(); }

    var on = [[canvas, 'pointerdown', down], [canvas, 'pointermove', move], [canvas, 'pointerup', up],
      [canvas, 'pointercancel', up], [canvas, 'webglcontextlost', onLost], [canvas, 'webglcontextrestored', onBack],
      [window, 'scroll', onScroll], [window, 'resize', ask], [doc, 'visibilitychange', onHide]];
    if (slider) on.push([slider, 'input', slid]);
    on.forEach(function (q) { q[0].addEventListener(q[1], q[2]); });
    if (calm && pic) pic.style.visibility = 'hidden';    // skip the scattered poster
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';

    var io = new IntersectionObserver(function (en) {
      var r = en[en.length - 1];
      seen = r.isIntersecting;
      if (!seen) { pause(); laps = 0; }
      else if (!wantIntro) { ask(); if (!turn && !spring) rest(900); }
      else if (r.intersectionRatio > 0.55) intro();
    }, { threshold: [0, 0.57] });

    img = new Image();
    img.onload = function () {
      if (dead) return;
      ready = start();
      if (!ready) fallback();
      io.observe(canvas);
    };
    img.onerror = fallback;
    img.src = src;

    return {
      setAngle: setAngle,
      intro: intro,
      destroy: function () {
        dead = true; pause(); io.disconnect();
        on.forEach(function (q) { q[0].removeEventListener(q[1], q[2]); });
        var x = gl && gl.getExtension('WEBGL_lose_context');
        if (x) x.loseContext();
      }
    };
  }

  var c = document.querySelector('canvas#sculpture');
  window.Hero = c ? mount(c, window.HeroOptions) : { mount: mount };
  window.Hero.mount = mount;
})();
