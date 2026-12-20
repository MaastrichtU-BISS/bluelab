// The page is the sea. A sailboat sits on the surface at the top; the further
// down you scroll, the deeper and darker the water: fish, then a diver, then
// the lab submarine near the seabed. Text turns light where the water is dark.
(function () {
  var canvas = document.querySelector(".sea");
  var scene = document.querySelector(".scene");
  if (!canvas || !scene || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var css = getComputedStyle(document.documentElement);
  // fallback palette: if the stylesheet has not applied yet the custom properties read empty,
  // and an empty fillStyle leaves the canvas painting black
  var DEF = {"sky": "#e4f5fe", "sky-2": "#d8effc", "cloud": "#ffffff", "gull": "#5b7a99", "foam": "#f4fbff", "d0": "#cdeafa", "d1": "#ade0f7", "d2": "#74bbe6", "d3": "#1f5d93", "d4": "#184d7e", "d5": "#163f6b", "d6": "#0b2a4a", "hull": "#e8873a", "hull-2": "#b9622b", "rim": "#f6e2c4", "mast": "#8a5a2b", "sail": "#ffffff", "sail-2": "#dbe9f3", "fish-1": "#f29e6b", "fish-2": "#ffffff", "fish-3": "#f7d57a", "eye": "#1d1a1f", "bubble": "#eef9ff", "suit": "#14181f", "fin": "#f2c14e", "mask": "#bfe9ff", "skin": "#c98f62", "glow": "#7fd3ff", "sand": "#24364d", "sand-2": "#1b2b3f", "weed": "#2f6b66", "port": "#fff2c6", "port-rim": "#9b4f1f"};
  var P = {};
  ["sky", "sky-2", "cloud", "gull", "foam", "d0", "d1", "d2", "d3", "d4", "d5", "d6",
   "hull", "hull-2", "rim", "mast", "sail", "sail-2", "fish-1", "fish-2", "fish-3", "eye", "bubble",
   "suit", "fin", "mask", "skin", "glow", "sand", "sand-2", "weed", "port", "port-rim"].forEach(function (k) {
    P[k] = css.getPropertyValue("--px-" + k).trim() || DEF[k];
  });
  var ALL = ["d0", "d1", "d2", "d3", "d4", "d5", "d6"], BANDS = ALL, DEEP_FROM = 3;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var C = 4, W, H, yW, colL, colR, wide, bounds, seabed, seed;
  var clouds, schools, divers, glows, bubbles;

  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function sprite(rows, x, y, map, flip) {
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) {
      var ch = rows[j][flip ? rows[j].length - 1 - i : i];
      if (ch !== "." && map[ch]) px(x + i, y + j, map[ch]);
    }
  }

  var CLOUD = ["....wwww......", "..wwwwwwww....", ".wwwwwwwwwww..", "wwwwwwwwwwwwww"];
  var GULL = ["g...g", ".g.g.", "..g.."];
  var FISH = [".ff..f", "fffff.", "efff..", ".ff..f"];           // faces left
  var DIVER = [                                                  // faces right
    ["......yyyyyyy.......", "ff.ssssssssssssskk..", ".fssssssssssssskmm..", "ff.ssssssssssssskk..", "......ss....ss......"],
    ["......yyyyyyy.......", ".fsssssssssssssskk..", "ff.ssssssssssssskmm.", ".f.ssssssssssssskk..", ".......ss....ss....."],
  ];
  var SUB = [                                                    // faces left, propeller on the right
    "..............pp..............",
    "..............pp..............",
    "...........hhhhhhhh...........",
    "......hhhhhhhhhhhhhhhhhh......",
    "...hhhhhhhhhhhhhhhhhhhhhhhh...",
    "..hhhhRRhhhhhRRhhhhhRRhhhhhh..",
    ".hhhhRooRhhhRooRhhhRooRhhhhhhb",
    "hhhhhRooRhhhRooRhhhRooRhhhhhbb",
    "hhhhhhRRhhhhhRRhhhhhRRhhhhhhhb",
    ".dddddddddddddddddddddddddddd.",
    "...dddddddddddddddddddddddd...",
  ];

  // block elements of the page, top to bottom, so band edges can fall in the gaps between them
  function blocks() {
    var out = [];
    document.querySelectorAll("main > *").forEach(function (el) {
      if (el.matches("section")) el.querySelectorAll(":scope > *").forEach(function (c) { out.push(c); });
      else if (el.matches(".log")) el.querySelectorAll(":scope > li > *").forEach(function (c) { out.push(c); });
      else out.push(el);
    });
    var f = document.querySelector("footer"); if (f) out.push(f);
    return out.map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, top: (r.top + window.scrollY) / C, bottom: (r.bottom + window.scrollY) / C };
    });
  }

  function layout(pass) {
    canvas.style.height = "0px"; canvas.style.width = "0px";
    var de = document.documentElement;
    C = de.clientWidth >= 1100 ? 5 : 4;
    W = Math.ceil(de.clientWidth / C);
    H = Math.ceil(Math.max(document.body.scrollHeight, de.scrollHeight) / C);
    canvas.width = W; canvas.height = H;
    canvas.style.width = W * C + "px"; canvas.style.height = H * C + "px";
    yW = Math.round((scene.getBoundingClientRect().bottom + window.scrollY) / C);
    var m = document.querySelector("main").getBoundingClientRect();
    colL = Math.floor(m.left / C) - 3; colR = Math.ceil(m.right / C) + 3;
    wide = Math.min(colL, W - colR) >= 24;
    seabed = H - 24;

    // band edges: evenly spaced by depth, then moved to the nearest gap between blocks
    var B = blocks(), gaps = [];
    for (var i = 0; i + 1 < B.length; i++) if (!/^H[1-3]$/.test(B[i].el.tagName)) gaps.push({ y: Math.round((B[i].bottom + B[i + 1].top) / 2), next: B[i + 1].el });
    var open = [];
    for (var q = 0; q + 1 < B.length; q++) if (B[q + 1].top - B[q].bottom >= 10) open.push([B[q].bottom, B[q + 1].top]);
    bounds = [yW];
    var edged = [];
    // a page can name its own bands: an element with data-band="dN" opens band dN at the gap above it
    var marks = [].slice.call(document.querySelectorAll("main [data-band], footer[data-band]"));
    BANDS = marks.length ? ["d0"].concat(marks.map(function (m) { return m.getAttribute("data-band"); })) : ALL;
    marks.forEach(function (m) {
      var g = null; gaps.forEach(function (x) { if (x.next === m) g = x; });
      var y = g ? g.y : Math.round((m.getBoundingClientRect().top + window.scrollY) / C) - 4;
      bounds.push(Math.max(y, bounds[bounds.length - 1] + 6)); edged.push(m);
    });
    for (var k = marks.length ? BANDS.length : 1; k < BANDS.length; k++) {
      var target = yW + (H - yW) * k / BANDS.length, best = Math.round(target), dist = 1e9;
      var pick = null;
      gaps.forEach(function (g) { if (g.y > bounds[k - 1] + 6 && Math.abs(g.y - target) < dist) { dist = Math.abs(g.y - target); best = g.y; pick = g; } });
      if (pick) edged.push(pick.next);
      if (dist === 1e9) best = Math.min(H - 2, Math.max(Math.round(target), bounds[k - 1] + 6, Math.round(B[B.length - 1].bottom) + 2));
      bounds.push(best);
    }
    bounds.push(H);
    B.forEach(function (b) {
      b.el.classList.toggle("deep", depth(band(Math.round(b.top) + 1)) >= DEEP_FROM);
      b.el.classList.toggle("edge", edged.indexOf(b.el) >= 0);
    });
    // the classes above can change the page height (edge margins): measure again
    canvas.style.height = "0px";
    var H2 = Math.ceil(Math.max(document.body.scrollHeight, de.scrollHeight) / C);
    canvas.style.height = H * C + "px";
    if (H2 !== H) {
      if (!pass) return layout(1);
      H = H2; canvas.height = H; canvas.style.height = H * C + "px";
      bounds[bounds.length - 1] = H; seabed = H - 24;
    }

    // creatures by depth; in the margins on wide screens, across the page on narrow ones
    seed = 11; clouds = []; schools = []; divers = []; glows = []; bubbles = [];
    function lane() {
      if (!wide) return [2, W - 22];
      return rnd() < 0.5 ? [2, colL - 22] : [colR + 2, W - 22];
    }
    for (i = 0; i < 4; i++) clouds.push({ x: rnd() * W, y: 3 + rnd() * Math.max(4, yW - 24), s: 0.02 + rnd() * 0.03 });
    function slot(bd, hgt) {                         // a y for a creature of height hgt in band bd
      var y0 = bounds[bd] + 6, y1 = bounds[bd + 1] - hgt - 6;
      if (wide) return y1 > y0 ? y0 + rnd() * (y1 - y0) : null;
      var fits = open.filter(function (g) { return g[1] - g[0] >= hgt + 4 && g[0] >= y0 - 6 && g[1] <= bounds[bd + 1] + 2; });
      if (!fits.length) return null;
      var g = fits[Math.floor(rnd() * fits.length)];
      return Math.round((g[0] + g[1] - hgt) / 2);
    }
    [1, 2, 2, 3].forEach(function (bd) {
      var l = lane(), n = 3 + Math.floor(rnd() * 3), y = slot(at(bd), wide ? n * 5 : 4);
      if (y !== null) schools.push({ lo: l[0], hi: l[1] - (wide ? 0 : n * 8), x: rnd(), y: y, v: 0.06 + rnd() * 0.06, n: n, row: !wide, c: ["fish-1", "fish-2", "fish-3"][schools.length % 3] });
    });
    [3, 4].forEach(function (bd) {
      var l = lane(), y = slot(at(bd), 7);
      if (y !== null) divers.push({ lo: l[0], hi: l[1], x: rnd(), y: y, v: 0.05 });
    });
    for (i = 0; i < 40; i++) {
      var bd2 = at(5 + (i % 2)), gy0 = bounds[bd2], gy1 = Math.min(bounds[bd2 + 1], seabed);
      if (gy1 > gy0) glows.push({ x: wide ? lane()[0] + rnd() * 20 : (rnd() < 0.5 ? 1 + rnd() * 3 : W - 2 - rnd() * 3), y: gy0 + rnd() * (gy1 - gy0), p: rnd() * 40 });
    }
    for (i = 0; i < Math.round((H - yW) / 70); i++) bubbles.push({ x: wide ? lane()[0] + rnd() * 20 : (rnd() < 0.5 ? 1 + rnd() * 3 : W - 2 - rnd() * 3), y0: rnd(), v: 0.15 + rnd() * 0.2 });
  }

  function depth(i) { return i < 0 ? -1 : +BANDS[i].slice(1); }
  function at(d) { var r = 0; for (var i = 0; i < BANDS.length; i++) if (depth(i) <= d) r = i; return r; }
  function band(y) { for (var i = BANDS.length - 1; i >= 0; i--) if (y >= bounds[i]) return i; return -1; }
  function swim(o, t, span) {                       // ping-pong between lo and hi
    var p = (o.x * 2 * span + t * o.v) % (2 * span);
    return p < span ? { x: o.lo + p, right: true } : { x: o.lo + 2 * span - p, right: false };
  }

  function draw(t) {
    box(0, 0, W, yW, P.sky);
    box(0, yW - 6, W, 6, P["sky-2"]);
    for (var i = 0; i < BANDS.length; i++) {
      box(0, bounds[i], W, bounds[i + 1] - bounds[i], P[BANDS[i]]);
      if (i > 0) for (var x = (i % 2); x < W; x += 2) px(x, bounds[i] - 1, P[BANDS[i]]);   // dithered edge
    }
    clouds.forEach(function (c) { sprite(CLOUD, Math.round((c.x + t * c.s) % (W + 20)) - 14, Math.round(c.y), { w: P.cloud }); });
    var gx = Math.round((W * 0.2 + t * 0.15) % (W + 10)) - 5;
    var gy = Math.max(14, yW - 22);
    sprite(GULL, gx, gy + (Math.floor(t / 5) % 2), { g: P.gull });
    sprite(GULL, gx + 9, gy + 3, { g: P.gull });

    var shift = Math.floor(t * 0.4);
    for (x = 0; x < W; x++) {
      var xs = x + shift, h = (Math.floor(xs / 9) * 2654435761) % 7, k = xs % 9;
      if (k < 2 + (h % 3)) px(x, yW, P.foam);
      if (k === 1 && h > 3) px(x, yW - 1, P.foam);
    }
    if (!scene.classList.contains("port")) drawSailboat(t);

    schools.forEach(function (s) {
      var span = Math.max(1, s.hi - s.lo), sw = swim(s, t, span);
      for (var n = 0; n < s.n; n++) {
        var fx = s.row ? sw.x + n * 8 : sw.x + (n % 3) * 4, fy = s.row ? s.y : s.y + n * 5 + Math.sin(t / 8 + n);
        sprite(FISH, Math.round(fx), Math.round(fy), { f: P[s.c], e: P.eye }, sw.right);
      }
    });
    divers.forEach(function (d, j) {
      var span = Math.max(1, d.hi - d.lo), sw = swim(d, t, span), y = Math.round(d.y + Math.sin(t / 12 + j) * 1.5);
      sprite(DIVER[Math.floor(t / 4) % 2], Math.round(sw.x), y, { y: P.fin, f: P.fin, s: P.suit, k: P.skin, m: P.mask }, !sw.right);
      for (var b = 0; b < 3; b++) {
        var by = y - 2 - ((t * 0.5 + b * 7) % (wide ? 20 : 5));
        px(Math.round(sw.x) + (sw.right ? 16 : 3) + (b % 2), Math.round(by), P.bubble);
      }
    });
    bubbles.forEach(function (b) {
      var top = yW + 2, span = seabed - top, y = seabed - ((b.y0 * span + t * b.v) % span);
      if (depth(band(Math.round(y))) < 5) px(Math.round(b.x + Math.sin(t / 6 + b.y0 * 9)), Math.round(y), P.bubble);
    });
    glows.forEach(function (g) { if (still || Math.floor((t + g.p) / 6) % 3) px(Math.round(g.x), Math.round(g.y), P.glow); });

    // seabed, weed, and the lab submarine cruising above it
    for (x = 0; x < W; x++) {
      var top = seabed + (Math.sin(x / 7) > 0.6 ? -1 : 0);
      box(x, top, 1, H - top, P.sand);
      if ((x * 7) % 11 === 0) px(x, top + 3, P["sand-2"]);
    }
    for (x = 6; x < W; x += 17) {
      var sway = Math.floor(t / 10 + x) % 2;
      for (var hh = 0; hh < 5 + (x % 4); hh++) px(x + ((hh + sway) % 2), seabed - 1 - hh, P.weed);
    }
    var sx = still ? Math.round(W / 2 - 15) : Math.round(W - ((t * 0.12 + W / 2) % (W + 40))), sy = seabed - 16;
    sprite(SUB, sx, sy, { h: P.hull, d: P["hull-2"], R: P["port-rim"], o: P.port, p: P["hull-2"], b: P["hull-2"] });
    if (!still && Math.floor(t / 3) % 2) px(sx + 30, sy + 7, P["hull-2"]);
  }

  function drawSailboat(t) {
    var bw = 26, bx = W - colR >= bw + 6 ? colR - 14 : Math.round(W / 2 - bw / 2);
    var bob = still ? 0 : (Math.sin(t / 7) > 0 ? 0 : 1), g = yW - 2 + bob, top = g - 20;
    for (var y = top; y < g; y++) px(bx + 10, y, P.mast);                       // mast
    box(bx + 11, top, 3, 2, P.hull);                                            // pennant
    for (var r = 0; r < 17; r++) {                                              // mainsail, right of the mast
      var w = Math.floor(r * 0.75) + 1;
      box(bx + 11, top + 2 + r, w, 1, r % 5 === 4 ? P["sail-2"] : P.sail);
    }
    for (r = 0; r < 13; r++) {                                                  // jib, left of the mast
      var wj = Math.floor(r * 0.55) + 1;
      box(bx + 9 - wj + 1, top + 6 + r, wj, 1, P.sail);
    }
    box(bx, g, bw, 1, P.rim);
    for (r = 1; r <= 3; r++) box(bx + r, g + r, bw - r * 2 + 1, 1, r === 3 ? P["hull-2"] : P.hull);
    box(bx + bw, g - 1, 2, 1, P.rim);
  }

  var t = 0, last = 0, raf;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 110) return;
    last = now; t++; draw(t);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; }
    else if (!document.hidden && !still && !raf) raf = requestAnimationFrame(frame);
  });
  new ResizeObserver(function () { layout(); draw(t); }).observe(document.body);
  function relayout() { layout(); draw(t); }
  window.addEventListener("load", relayout);
  document.querySelectorAll("img").forEach(function (i) { if (!i.complete) i.addEventListener("load", relayout); });
  layout(); draw(t);
  if (document.fonts) document.fonts.ready.then(function () { layout(); draw(t); });
  if (!still) raf = requestAnimationFrame(frame);
})();
