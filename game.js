/* ===========================================================================
 *  NES17 engine prelude — shared by every game at build time.
 *  Vanilla JS, one canvas, no dependencies, no network.
 * ========================================================================= */
var NES = (function () {
  "use strict";

  var cvs = document.getElementById("game");
  var ctx = cvs.getContext("2d", { alpha: false });
  var W = 256, H = 240;
  ctx.imageSmoothingEnabled = false;

  var C = {
    black: "#0b0b10", white: "#f4f4f4", gray: "#8b8b93", dark: "#2a2a33",
    red: "#e04040", green: "#5ac45a", blue: "#4a6ee0", yellow: "#f2d24b",
    cyan: "#59d6d6", magenta: "#d05ad0", orange: "#e08a3c", brown: "#8a5a2b",
    navy: "#1a2340", sky: "#5c94fc", grass: "#4a9a3a", dirt: "#a06a3a"
  };

  /* ---------- input ---------- */
  var keymap = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down",
    KeyZ: "a", KeyX: "b", KeyJ: "a", KeyK: "b",
    Enter: "start", Space: "a"
  };
  var keys = { left: false, right: false, up: false, down: false, a: false, b: false, start: false };
  var pressed = {};

  function setKey(name, v) {
    if (!name) return;
    if (v && !keys[name]) pressed[name] = true;
    keys[name] = v;
  }

  function onDown(e) {
    var k = keymap[e.code];
    if (!k) return;
    e.preventDefault();
    unlock();
    setKey(k, true);
  }
  function onUp(e) {
    var k = keymap[e.code];
    if (!k) return;
    e.preventDefault();
    setKey(k, false);
  }
  addEventListener("keydown", onDown);
  addEventListener("keyup", onUp);
  addEventListener("blur", function () {
    for (var k in keys) keys[k] = false;
  });

  [].forEach.call(document.querySelectorAll("[data-key]"), function (b) {
    var k = b.getAttribute("data-key");
    var down = function (e) { e.preventDefault(); unlock(); setKey(k, true); b.classList.add("on"); };
    var up = function (e) { e.preventDefault(); setKey(k, false); b.classList.remove("on"); };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });

  function just(k) { return !!pressed[k]; }

  /* ---------- audio ---------- */
  var ac = null;
  function unlock() {
    if (ac) {
      try { if (ac.state === "suspended") ac.resume(); } catch (e) {}
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ac = new AC();
    } catch (e) {}
  }
  function tone(freq, dur, type, vol) {
    if (!ac) return;
    try {
      var t0 = ac.currentTime;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(vol == null ? 0.045 : vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(ac.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function noise(dur, vol) {
    if (!ac) return;
    try {
      var n = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, n, ac.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ac.createBufferSource(), g = ac.createGain();
      g.gain.value = vol == null ? 0.05 : vol;
      src.buffer = buf;
      src.connect(g).connect(ac.destination);
      src.start();
    } catch (e) {}
  }
  function jingle(kind) {
    var seqs = {
      start: [[523, 0.07], [659, 0.07], [784, 0.1], [1047, 0.14]],
      win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.25], [784, 0.1], [1047, 0.3]],
      lose: [[392, 0.12], [330, 0.12], [262, 0.2], [196, 0.3]],
      hit: [[180, 0.05], [120, 0.08]]
    };
    var seq = seqs[kind] || seqs.start;
    seq.forEach(function (s, i) {
      setTimeout(function () { tone(s[0], s[1], "square", 0.05); }, i * 90);
    });
  }

  /* ---------- drawing helpers ---------- */
  function text(str, x, y, color, size, align) {
    ctx.fillStyle = color || C.white;
    ctx.font = "bold " + (size || 8) + "px monospace";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "top";
    ctx.fillText(String(str), Math.round(x), Math.round(y));
  }
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color || C.white;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function strokeRect(x, y, w, h, color, lw) {
    ctx.strokeStyle = color || C.white;
    ctx.lineWidth = lw || 1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }
  function circle(x, y, r, color) {
    ctx.fillStyle = color || C.white;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function line(x1, y1, x2, y2, color, lw) {
    ctx.strokeStyle = color || C.white;
    ctx.lineWidth = lw || 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
    ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
    ctx.stroke();
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randi(a, b) { return Math.floor(rand(a, b + 1)); }
  function dist(x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  /* ---------- lifecycle ---------- */
  var mode = "title";
  var score = 0, lives = 3, t = 0, frameN = 0;
  var overMsg = "";
  var game = null;

  function startGame() {
    mode = "play";
    score = 0;
    lives = 3;
    t = 0;
    overMsg = "";
    if (game && game.start) game.start();
    jingle("start");
  }
  function end(win, msg) {
    if (mode !== "play") return;
    mode = win ? "win" : "over";
    overMsg = msg || (win ? "YOU WIN" : "GAME OVER");
    jingle(win ? "win" : "lose");
  }
  function addScore(n) { score += n | 0; }

  function drawHUD() {
    var label = "SCORE " + String(score).padStart(6, "0");
    text(label, 6, 5, C.white, 8);
    for (var i = 0; i < lives; i++) {
      rect(W - 10 - i * 10, 6, 6, 6, C.red);
    }
  }

  function drawTitle() {
    rect(0, 0, W, H, C.black);
    for (var i = 0; i < 60; i++) {
      var x = (i * 73 + frameN * (0.2 + (i % 3) * 0.1)) % W;
      var y = (i * 37) % H;
      rect(x, y, 1, 1, i % 4 ? "#23233a" : "#3c3c5a");
    }
    if (game && game.titleDraw) game.titleDraw(frameN);
    // title plate
    rect(10, 74, W - 20, 66, "rgba(8,8,14,0.86)");
    strokeRect(10, 74, W - 20, 66, C.gray, 1);
    text(game.title || "GAME", W / 2, 86, C.yellow, 18, "center");
    text(game.tagline || "", W / 2, 110, C.cyan, 8, "center");
    var blink = Math.floor(frameN / 24) % 2 === 0;
    if (blink) text("PRESS ENTER / TAP START", W / 2, 126, C.white, 8, "center");
    text(game.controls || "", W / 2, 162, C.gray, 8, "center");
    text("ORIGINAL 8-BIT HOMAGE", W / 2, 190, "#4a4a5e", 8, "center");
  }

  function drawOverlay() {
    rect(0, 0, W, H, "rgba(4,4,8,0.72)");
    var win = mode === "win";
    text(win ? "YOU WIN" : "GAME OVER", W / 2, 78, win ? C.yellow : C.red, 20, "center");
    if (overMsg) text(overMsg, W / 2, 108, C.white, 8, "center");
    text("SCORE " + String(score).padStart(6, "0"), W / 2, 126, C.cyan, 10, "center");
    if (Math.floor(frameN / 24) % 2 === 0) {
      text("PRESS ENTER TO PLAY AGAIN", W / 2, 156, C.white, 8, "center");
    }
  }

  function snapshot() {
    try {
      var d = ctx.getImageData(0, 0, W, H).data;
      var sum = 0, n = 0;
      for (var i = 0; i < d.length; i += 4 * 89) {
        sum += d[i] + d[i + 1] + d[i + 2];
        n++;
      }
      return n ? sum / n : 0;
    } catch (e) { return 0; }
  }

  function tick(dt) {
    frameN++;
    if (mode === "title") {
      if (pressed.start || pressed.a || pressed.b) startGame();
    } else if (mode === "play") {
      t += dt;
      if (game.update) game.update(dt);
    } else {
      if (pressed.start || pressed.a || pressed.b) startGame();
    }
    pressed = {};
  }

  function render() {
    if (mode === "title") {
      drawTitle();
      return;
    }
    rect(0, 0, W, H, C.black);
    if (game.draw) game.draw();
    drawHUD();
    if (mode === "over" || mode === "win") drawOverlay();
  }

  var last = 0, acc = 0;
  function loop(ts) {
    if (!last) last = ts;
    var elapsed = Math.min(120, ts - last);
    last = ts;
    acc += elapsed;
    var step = 1000 / 60;
    var guard = 0;
    while (acc >= step && guard++ < 5) {
      tick(step / 1000);
      acc -= step;
    }
    render();
    requestAnimationFrame(loop);
  }

  function boot(cfg) {
    game = cfg || {};
    requestAnimationFrame(loop);
  }

  var api = {
    W: W, H: H, ctx: ctx, cvs: cvs, C: C, keys: keys, just: just,
    sfx: tone, noise: noise, jingle: jingle,
    text: text, rect: rect, strokeRect: strokeRect, circle: circle, line: line,
    clamp: clamp, lerp: lerp, rand: rand, randi: randi, dist: dist, overlap: overlap,
    boot: boot, end: end, addScore: addScore,
    get score() { return score; }, set score(v) { score = v | 0; },
    get lives() { return lives; }, set lives(v) { lives = v | 0; },
    get time() { return t; },
    get frame() { return frameN; },
    get state() { return mode; },
    snapshot: snapshot,
    step: tick,
    paint: render
  };
  window.__NES = api;
  window.NES = api;
  return api;
})();


/* ===== game: ember-leap ===== */
/* Ember Leap — run the rooftops, keep the flame. */
(function () {
  var WORLD = 2000;
  var GROUND = [
    { x: 0, y: 212, w: 170 }, { x: 208, y: 212, w: 124 }, { x: 368, y: 212, w: 92 },
    { x: 500, y: 212, w: 150 }, { x: 688, y: 212, w: 112 }, { x: 838, y: 212, w: 202 },
    { x: 1078, y: 212, w: 122 }, { x: 1238, y: 212, w: 180 }, { x: 1458, y: 212, w: 122 },
    { x: 1618, y: 212, w: 382 }
  ];
  var FLOAT = [
    { x: 108, y: 168, w: 62 }, { x: 258, y: 158, w: 70 }, { x: 428, y: 148, w: 54 },
    { x: 556, y: 170, w: 62 }, { x: 716, y: 148, w: 62 }, { x: 896, y: 158, w: 72 },
    { x: 1116, y: 148, w: 62 }, { x: 1296, y: 164, w: 62 }, { x: 1496, y: 148, w: 62 },
    { x: 1712, y: 158, w: 62 }
  ];
  var px, py, vx, vy, onGround, embers, got, lives, cam, safeX, won;

  function reset() {
    px = 20; py = 180; vx = 0; vy = 0; onGround = false;
    got = 0; lives = 3; cam = 0; safeX = 20; won = false;
    embers = [];
    GROUND.forEach(function (g, i) { embers.push({ x: g.x + g.w / 2, y: g.y - 12, on: true }); });
    FLOAT.forEach(function (f) { embers.push({ x: f.x + f.w / 2, y: f.y - 12, on: true }); });
  }

  function platforms() { return GROUND.concat(FLOAT); }

  function respawn() {
    lives--;
    if (lives <= 0) { NES.end(false, "THE FLAME WENT OUT"); return; }
    px = safeX; py = 170; vx = 0; vy = 0;
    NES.sfx(220, 0.12);
  }

  function update(dt) {
    if (won) return;
    var dir = (NES.keys.right ? 1 : 0) - (NES.keys.left ? 1 : 0);
    vx = dir * 108;
    if (dir !== 0) { px += vx * dt; }

    if (NES.just("a") && onGround) {
      vy = -344;
      onGround = false;
      NES.sfx(420, 0.07, "square", 0.04);
    }

    vy += 950 * dt;
    var prevY = py;
    py += vy * dt;
    px = NES.clamp(px, 2, WORLD - 12);

    onGround = false;
    var plats = platforms();
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (px + 10 > p.x && px < p.x + p.w) {
        if (prevY + 14 <= p.y && py + 14 >= p.y && vy >= 0) {
          py = p.y - 14; vy = 0; onGround = true;
          if (p.w > 100) {
            safeX = NES.clamp(px, p.x + 6, p.x + p.w - 16);
            NES.addScore(0);
          }
        }
      }
    }

    if (py > 252) { respawn(); return; }

    for (var e = 0; e < embers.length; e++) {
      var em = embers[e];
      if (!em.on) continue;
      if (NES.dist(px + 5, py + 7, em.x, em.y) < 11) {
        em.on = false; got++;
        NES.addScore(25);
        NES.sfx(880, 0.05); NES.sfx(1175, 0.08, "square", 0.04);
      }
    }

    // beacon
    if (px > 1918 && py < 200) {
      won = true;
      NES.addScore(300 + got * 10);
      NES.end(true, "BEACON LIT");
    }
  }

  function draw() {
    // night sky
    NES.rect(0, 0, 256, 240, "#0d1424");
    for (var s = 0; s < 46; s++) {
      var sx = (s * 61 - cam * 0.15) % 256;
      if (sx < 0) sx += 256;
      NES.rect(sx, (s * 29) % 120, 1, 1, s % 3 ? "#2a3550" : "#4a5a80");
    }
    NES.circle(212 - cam * 0.05, 34, 15, "#dfe6f2");
    NES.circle(206 - cam * 0.05, 30, 12, "#0d1424");

    // skyline parallax
    for (var b = 0; b < 14; b++) {
      var bx = (b * 46 - cam * 0.35) % 320;
      if (bx < -40) bx += 320;
      var bh = 34 + (b * 17) % 44;
      NES.rect(bx, 212 - bh, 34, bh, "#141c2e");
      for (var w = 0; w < 4; w++) {
        if ((b + w) % 3 === 0) NES.rect(bx + 6 + w * 7, 212 - bh + 10, 3, 4, "#3a4a68");
      }
    }

    NES.ctx.save();
    NES.ctx.translate(-Math.round(cam), 0);

    // rooftops
    GROUND.forEach(function (g) {
      NES.rect(g.x, g.y, g.w, 28, "#2a2230");
      NES.rect(g.x, g.y, g.w, 4, "#4a3a4a");
      for (var t = 0; t < g.w; t += 12) NES.rect(g.x + t, g.y + 4, 1, 24, "#241c2a");
    });
    FLOAT.forEach(function (f) {
      NES.rect(f.x, f.y, f.w, 8, "#2a2230");
      NES.rect(f.x, f.y, f.w, 3, "#4a3a4a");
    });

    // embers
    embers.forEach(function (em) {
      if (!em.on) return;
      var fl = Math.sin(NES.time * 6 + em.x) * 1.5;
      NES.circle(em.x, em.y + fl, 3, "#f2d24b");
      NES.circle(em.x, em.y + fl, 1.5, "#fff4c0");
    });

    // beacon
    NES.rect(1926, 168, 6, 46, "#3a3a4a");
    NES.rect(1918, 158, 22, 12, "#5a4a2a");
    NES.circle(1929, 164, 5 + Math.sin(NES.time * 4) * 1.2, "#f2d24b");
    NES.text("EXIT", 1929, 148, "#f2d24b", 7, "center");

    // player
    var blink = lives === 1 && Math.floor(NES.time * 8) % 2 === 0;
    if (!blink) {
      NES.rect(px, py, 10, 14, "#3f4f6a");
      NES.rect(px + 1, py - 5, 8, 6, "#e8b88a");
      NES.rect(px - 1, py - 7, 12, 3, "#5a3a2a");
      NES.rect(px - 3, py + 2, 3, 8, "#bf6a2a");
      NES.circle(px - 5, py + 1, 2.4 + Math.sin(NES.time * 9), "#f2d24b");
    }

    NES.ctx.restore();

    NES.text("EMBERS " + got, 128, 5, "#f2d24b", 8, "center");
    if (py < 30 && !onGround) NES.text("A HOP", px - cam, py + 18, "#9aa0b8", 7, "center");
  }

  NES.boot({
    title: "EMBER LEAP",
    tagline: "RUN THE ROOFTOPS, KEEP THE FLAME.",
    controls: "LEFT/RIGHT RUN · A JUMP",
    start: reset,
    update: update,
    draw: draw
  });
})();
