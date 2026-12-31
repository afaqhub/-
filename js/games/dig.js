/* «الحفّارة والشاحنة»: ورشة بناء بآلات حقيقية الحركة.
   ١) الحفّارة: ذراع بمفصلين يتبع الإصبع (حركة عكسية)، تغرف الرمل ثم تفرغه في الشاحنة، والشاحنة تتراجع إلى الحفرة وتفرغ، والدحّالة تسوّي الأرض.
   ٢) الجرّافة: تدفع أكوام الرمل إلى الحفرة ثم تسوّي سطحها، ويضع الطفل مخاريط الأمان.
   ٣) الرافعة: خطّاف يتدلّى بحبل فيلتقط الصناديق ويضعها في الشاحنة، ثم تسير الشاحنة. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, art = K.art, inner = K.inner, clamp = K.clamp;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, sh = KA.sh, hl = KA.hl;
  var W = 240, H = 200, GY = 150;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }
  var YEL = '#F5B91F', YD = '#C68A0C', SAND = '#E8C27A', SD = '#B98A3A';

  /* ═════════ الرسوم ═════════ */
  function wheel(x, y, r) {
    return '<g class="wheel" style="transform-origin:' + x + 'px ' + y + 'px">' + C(x, y, r, '#2B2F3A') + C(x, y, r * .55, '#B8C2D6', S('#7A869D', 1.2)) + P('M' + x + ' ' + (y - r * .5) + 'V' + (y + r * .5) + 'M' + (x - r * .5) + ' ' + y + 'H' + (x + r * .5), '', S('#7A869D', 1.6)) + C(x, y, r * .2, '#5B6780') + '</g>';
  }
  A.dgTruck = function () {
    return svg('0 0 130 80', sh(66, 78, 58, 3.4, .2) +
      '<g class="bed" style="transform-origin:8px 56px">' + P('M6 20H80L74 56H6Z', '#F2A33A', S('#B46E0E', 1.8)) +
      '<g class="bsand" style="transform-origin:42px 54px;transform:scaleY(0)">' + P('M8 54Q22 26 42 32Q62 24 74 54Z', SAND, S(SD, 1.2)) + C(30, 44, 2, SD) + C(52, 40, 2, SD) + '</g>' +
      P('M4 20H82', '', S('#C9811D', 4)) + P('M13 26L11 52', '', S('#fff', 3, ' opacity=".35"')) + '</g>' +
      P('M4 56H118V64H4Z', '#4A5063', S('#2B2F3A', 1.2)) +
      P('M84 24H104Q112 24 116 34L124 50V58H84Z', '#E8434F', S('#A92336', 1.6)) + P('M90 29H104Q109 29 111 36L114 45H90Z', '#BFE6FF', S('#7FA6C8', 1.2)) + Rc(119, 52, 8, 7, 2, '#FFD34E') + P('M88 50H112', '', S('#A92336', 1.6)) +
      wheel(22, 66, 12) + wheel(50, 66, 12) + wheel(100, 66, 12));
  };
  A.dgTipper = function () {
    return svg('0 0 100 100', sh(50, 92, 40, 4, .14) + '<g transform="rotate(-18 14 66)">' + P('M10 30H64L58 66H10Z', '#F2A33A', S('#B46E0E', 1.8)) + P('M14 52Q26 36 38 42Q50 34 58 52Z', SAND) + '</g>' + P('M6 66H88V74H6Z', '#4A5063') + P('M68 36H80Q86 36 90 44L96 62V70H68Z', '#E8434F', S('#A92336', 1.4)) + P('M72 40H80Q84 40 86 46L88 54H72Z', '#BFE6FF') + C(24, 78, 10, '#2B2F3A') + C(24, 78, 5, '#B8C2D6') + C(78, 78, 10, '#2B2F3A') + C(78, 78, 5, '#B8C2D6') + P('M8 72Q4 80 6 88', '', S(SAND, 5)));
  };
  A.dgExc = function () {
    return svg('0 0 120 100', sh(60, 94, 46, 4, .16) + Rc(22, 74, 76, 20, 10, '#3A4258', S('#232838', 1.6)) + C(36, 84, 7, '#5B6780') + C(60, 84, 7, '#5B6780') + C(84, 84, 7, '#5B6780') +
      Rc(28, 50, 52, 28, 7, YEL, S(YD, 1.6)) + P('M34 50V34Q34 30 38 30H58Q62 30 64 34L68 50Z', YEL, S(YD, 1.6)) + P('M39 36H57L60 47H39Z', '#BFE6FF') + Rc(74, 56, 14, 20, 5, '#6B7285') +
      P('M30 54L10 24', '', S(YEL, 9)) + P('M10 24L2 52', '', S(YD, 7)) + P('M-2 50Q-4 66 10 68Q18 68 22 62L14 50Z', '#8A97B0', S('#5B6780', 1.6)));
  };
  A.dgRoller = function () {
    return svg('0 0 120 76', sh(60, 72, 50, 3.6, .18) + C(30, 52, 22, '#8A97B0', S('#5B6780', 2)) + C(30, 52, 12, '#B8C2D6', S('#5B6780', 1.4)) + C(30, 52, 4, '#5B6780') + P('M16 40Q30 34 44 40', '', S('#fff', 3, ' opacity=".5"')) +
      Rc(44, 30, 62, 28, 7, YEL, S(YD, 1.6)) + P('M60 30V14Q60 10 64 10H88Q92 10 94 14L96 30Z', YEL, S(YD, 1.6)) + P('M65 16H88L91 27H65Z', '#BFE6FF') + P('M44 50H34', '', S(YD, 6)) + C(84, 60, 14, '#2B2F3A') + C(84, 60, 7, '#B8C2D6'));
  };
  A.dgDozer = function () {
    return svg('0 0 120 70', sh(58, 68, 48, 3.4, .18) + Rc(10, 48, 84, 18, 9, '#3A4258', S('#232838', 1.6)) + C(26, 57, 6, '#5B6780') + C(52, 57, 6, '#5B6780') + C(78, 57, 6, '#5B6780') +
      Rc(24, 24, 60, 28, 7, YEL, S(YD, 1.6)) + P('M44 24V10Q44 6 48 6H66Q70 6 72 10L76 24Z', YEL, S(YD, 1.6)) + P('M49 11H66L69 21H49Z', '#BFE6FF') + Rc(30, 8, 5, 18, 2.5, '#6B7285') +
      P('M84 38H100', '', S(YD, 6)) + P('M96 14H110V62H96Z', '#E39E12', S(YD, 1.6)) + P('M99 18V58', '', S('#fff', 3, ' opacity=".4"')));
  };
  A.dgHeap = function () { return svg('0 0 60 34', sh(30, 31, 24, 2.6, .14) + P('M2 32Q10 30 16 20Q24 4 30 4Q38 4 44 20Q50 30 58 32Z', SAND, S(SD, 1.4)) + C(22, 22, 1.8, SD) + C(34, 18, 1.8, SD) + C(40, 26, 1.6, SD) + C(14, 28, 1.5, SD)); };
  A.dgCone = function () { return svg('0 0 50 60', sh(25, 56, 20, 3, .16) + Rc(4, 50, 42, 7, 3, '#2B2F3A') + P('M17 8Q25 2 33 8L42 50H8Z', '#FF8A3D', S('#C45A10', 1.4)) + P('M13 24H37L39 33H11Z', '#fff') + P('M18 10Q16 28 12 46', '', S('#fff', 2.4, ' opacity=".4"'))); };
  A.dgCrate = function () { return svg('0 0 50 50', sh(25, 48, 22, 2.4, .14) + Rc(3, 3, 44, 44, 4, '#D9A05A', S('#8F5A2A', 2)) + P('M3 3L47 47M47 3L3 47', '', S('#8F5A2A', 2.6)) + Rc(3, 3, 44, 8, 3, '#E8B676') + P('M7 14H43', '', S('#fff', 2, ' opacity=".35"'))); };
  A.dgCrane = function () { return svg('0 0 100 100', sh(50, 94, 34, 3.6, .14) + Rc(40, 28, 10, 64, 2, YEL, S(YD, 1.4)) + P('M42 36L48 44L42 52L48 60L42 68L48 76L42 84', '', S(YD, 1.6)) + Rc(8, 18, 84, 10, 3, YEL, S(YD, 1.4)) + Rc(78, 26, 12, 14, 3, '#6B7285') + P('M30 28V64', '', S('#2B2F3A', 1.6)) + Rc(22, 64, 16, 10, 3, '#E8434F') + Rc(30, 90, 40, 6, 3, '#6B7285')); };

  function cloud(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + E(0, 0, 22, 8, '#fff') + E(-12, -5, 12, 8, '#fff') + E(8, -8, 14, 10, '#fff') + '</g>'; }
  function bgSvg() {
    var specks = ''; for (var i = 0; i < 22; i++) specks += C((i * 53) % 240, 160 + (i * 37) % 38, 1 + (i % 3) * .5, '#8E6234', ' opacity=".4"');
    return '<defs><linearGradient id="dgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3F4"/><stop offset="1" stop-color="#E2F5FF"/></linearGradient><linearGradient id="dgsoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDB57E"/><stop offset="1" stop-color="#A97A46"/></linearGradient></defs>' +
      Rc(0, 0, 240, 200, 0, 'url(#dgsky)') + C(206, 26, 24, '#FFE46B', ' opacity=".28"') + C(206, 26, 15, '#FFE46B') + cloud(36, 32, 1) + cloud(128, 20, .7) +
      P('M0 150Q30 108 74 128T156 118T240 132V152H0Z', '#A8D98C') + P('M0 152Q50 128 112 140T240 146V152H0Z', '#8CC96F') +
      Rc(0, GY, 240, 50, 0, 'url(#dgsoil)') + Rc(0, GY, 240, 5, 0, '#EBCB98') + specks;
  }
  var pitN = 0;
  function pitSvg(x0, x1) {
    var id = 'dgp' + (++pitN), mid = (x0 + x1) / 2;
    return '<defs><clipPath id="' + id + '"><rect x="' + x0 + '" y="60" width="' + (x1 - x0) + '" height="120"/></clipPath></defs>' +
      P('M' + x0 + ' ' + GY + 'H' + x1 + 'V176Q' + x1 + ' 180 ' + (x1 - 5) + ' 180H' + (x0 + 5) + 'Q' + x0 + ' 180 ' + x0 + ' 176Z', '#6B4524', S('#4A2F16', 1.6)) +
      P('M' + (x0 + 3) + ' ' + (GY + 3) + 'H' + (x1 - 3) + 'V' + (GY + 8) + 'H' + (x0 + 3) + 'Z', '#5A381C', ' opacity=".6"') +
      '<g clip-path="url(#' + id + ')"><g class="pfill" style="transform-origin:' + mid + 'px 180px;transform:scaleY(0)">' + Rc(x0, GY, x1 - x0, 30, 0, SAND) + P('M' + x0 + ' ' + (GY + 6) + 'H' + x1 + '', '', S(SD, 1.4, ' opacity=".5"')) + '</g>' +
      '<g class="pmound" style="transform-origin:' + mid + 'px ' + GY + 'px;transform:scaleY(0)">' + P('M' + x0 + ' ' + (GY + 1) + 'Q' + (x0 + 8) + ' ' + (GY - 10) + ' ' + mid + ' ' + (GY - 12) + 'Q' + (x1 - 8) + ' ' + (GY - 10) + ' ' + x1 + ' ' + (GY + 1) + 'Z', SAND, S(SD, 1.2)) + '</g></g>' +
      Rc(x0 - 3, GY - 3, 5, 6, 2, '#C9A268') + Rc(x1 - 2, GY - 3, 5, 6, 2, '#C9A268');
  }
  function fillPit(host, f) {
    var a = host.querySelector('.pfill'), m = host.querySelector('.pmound');
    a.style.transform = 'scaleY(' + clamp(f / .7, 0, 1).toFixed(3) + ')'; m.style.transform = 'scaleY(' + clamp((f - .7) / .3, 0, 1).toFixed(3) + ')';
  }

  /* حركة الشاحنة بسحب الإصبع (ذهاباً أو تراجعاً) */
  function driveTruck(S2, host, truck, o) {
    var cx = o.x0, tx = o.x0, loop = null, beepT = 0, fin = false, lastMove = 0, myT = null, r;
    var area = host.zone(120, 100, 240, 200, 'dg-area'); var marker = host.put('', o.goal, 134, 90, 'dg-park'); marker.style.height = (64 / H * 100) + '%'; K.popIn(marker);
    return S2.task({ name: o.name,
      hint: function (t) { var a = host.toScreen(cx, 134), b = host.toScreen(o.goal, 134); return S2.hint.path(t, [{ x: a.x, y: a.y + 8 }, { x: b.x, y: b.y + 8 }]); },
      solve: async function () { await Pl.tween(S2, 1500, function (k) { tx = cx + (o.goal - cx) * k; }); },
      setup: function (t) {
        myT = t;
        Pl.pointer(S2, area, { move: function (e) { var l = host.toLocal(e.clientX, e.clientY); tx = clamp(l.x, Math.min(o.x0, o.goal), Math.max(o.x0, o.goal)); lastMove = performance.now(); }, down: function (e) { var l = host.toLocal(e.clientX, e.clientY); tx = clamp(l.x, Math.min(o.x0, o.goal), Math.max(o.x0, o.goal)); lastMove = performance.now(); } });
        r = Pl.raf(S2, function (dt) {
          var old = cx; cx += (tx - cx) * (1 - Math.pow(.004, dt));
          host.move(truck, cx, truck._cy || 131); var v = Math.abs(cx - old) / Math.max(dt, .001);
          var moving = v > 6; truck.classList.toggle('dg-spin', moving); truck.classList.toggle('dg-rev', o.rev && true);
          if (moving && !loop) loop = S2.loop('engine'); else if (!moving && loop) { loop.stop(); loop = null; }
          if (loop) loop.set(clamp(v / 80, 0, 1));
          if (moving && o.rev && performance.now() - beepT > 520) { beepT = performance.now(); snd('beep'); }
          if (!fin && Math.abs(cx - o.goal) < 2.5) { fin = true; tx = o.goal; truck.classList.remove('dg-spin'); if (loop) { loop.stop(); loop = null; } snd(o.rev ? 'bump' : 'toot'); S2.sleep(500).then(function () { if (myT) myT.finish(); }); }
        });
      } }).then(function () { if (r) r.stop(); if (loop) loop.stop(); truck.classList.remove('dg-spin'); area.remove(); marker.remove(); });
  }

  /* ═════════ الجولة ١: الحفّارة والشاحنة ═════════ */
  var L1 = 56, L2 = 44, PV = { x: 122, y: 126 };
  function boomArt() { return P('M-4 -7Q' + (L1 / 2) + ' -18 ' + L1 + ' -6V7Q' + (L1 / 2) + ' -1 -4 8Z', YEL, S(YD, 1.5)) + P('M4 6Q' + (L1 / 2) + ' 10 ' + (L1 - 6) + ' 3', '', S('#8A97B0', 3.2)) + C(0, 0, 6.5, '#7A869D', S('#5B6780', 1.2)) + C(L1, 0, 5, '#7A869D', S('#5B6780', 1.2)); }
  function stickArt() { return P('M-3 -6L' + L2 + ' -4V5L-3 7Z', '#E39E12', S(YD, 1.5)) + P('M2 -2H' + (L2 - 6), '', S('#fff', 2, ' opacity=".35"')) + C(L2, 0, 4, '#7A869D', S('#5B6780', 1.2)); }
  function bucketArt() { return P('M-5 -4Q-9 16 6 25Q18 30 30 23L26 12L12 3Z', '#8A97B0', S('#5B6780', 1.6)) + P('M26 12L31 22M20 5L26 12', '', S('#5B6780', 2)) + P('M26 24l2 5l3-4l3 3l1-6', '#D8DEE9', S('#5B6780', 1)) + '<path class="dg-bsand" d="M-1 6Q8 -4 16 4Q24 0 26 12L12 8Z" fill="' + SAND + '" stroke="' + SD + '" stroke-width="1" opacity="0"/>'; }
  function excStatic() {
    return Rc(92, 142, 60, 18, 9, '#3A4258', S('#232838', 1.6)) + C(106, 151, 6, '#5B6780') + C(122, 151, 6, '#5B6780') + C(138, 151, 6, '#5B6780') + Rc(96, 144, 52, 4, 2, '#fff', ' opacity=".14"') +
      '<g class="dg-cab" style="transform-origin:122px 120px;transition:transform .25s">' + Rc(98, 112, 48, 30, 7, YEL, S(YD, 1.6)) + P('M104 112V98Q104 93 109 93H128Q132 93 134 98L138 112Z', YEL, S(YD, 1.6)) + P('M109 99H127L130 109H109Z', '#BFE6FF') + Rc(139, 118, 13, 22, 5, '#6B7285') + Rc(100, 114, 8, 3, 1.5, '#fff', ' opacity=".4"') + '</g>';
  }
  function armGroups() { return '<g class="dg-boom">' + boomArt() + '</g><g class="dg-stick">' + stickArt() + '</g><g class="dg-bucket">' + bucketArt() + '</g><circle class="dg-ring" r="14" fill="rgba(255,200,60,.18)" stroke="#FFC83D" stroke-width="2.4" stroke-dasharray="5 4"/>'; }
  function Arm(host) {
    var q = function (s) { return host.querySelector(s); }, boom = q('.dg-boom'), stick = q('.dg-stick'), buck = q('.dg-bucket'), ring = q('.dg-ring'), cab = q('.dg-cab'), bsand = q('.dg-bsand');
    var a = { tx: 80, ty: 100, cx: 80, cy: 100, side: -1, blend: -1, curl: 10, curlT: 10, full: false, wx: 0, wy: 0 };
    a.frame = function (dt) {
      var k = 1 - Math.pow(.0012, dt); a.cx += (a.tx - a.cx) * k; a.cy += (a.ty - a.cy) * k; a.curl += (a.curlT - a.curl) * (1 - Math.pow(.002, dt));
      var dx = a.cx - PV.x, dy = a.cy - PV.y;
      if (dx > 22) a.side = 1; else if (dx < -22) a.side = -1;
      a.blend += (a.side - a.blend) * (1 - Math.pow(.003, dt));
      var ddx = a.side * Math.max(Math.abs(dx), 20), d = Math.hypot(ddx, dy), dd = clamp(d, Math.abs(L1 - L2) + 4, L1 + L2 - 1);
      var ang = Math.atan2(dy, ddx), Aa = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1));
      var t1 = ang - Aa * a.blend, ex = PV.x + L1 * Math.cos(t1), ey = PV.y + L1 * Math.sin(t1);
      var Tx = PV.x + ddx * (dd / d), Ty = PV.y + dy * (dd / d), t2 = Math.atan2(Ty - ey, Tx - ex);
      a.wx = ex + L2 * Math.cos(t2); a.wy = ey + L2 * Math.sin(t2);
      var sg = a.blend >= 0 ? 1 : -1, D = 180 / Math.PI;
      boom.setAttribute('transform', 'translate(' + PV.x + ' ' + PV.y + ') rotate(' + (t1 * D).toFixed(1) + ') scale(1 ' + sg + ')');
      stick.setAttribute('transform', 'translate(' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ') rotate(' + (t2 * D).toFixed(1) + ') scale(1 ' + sg + ')');
      buck.setAttribute('transform', 'translate(' + a.wx.toFixed(1) + ' ' + a.wy.toFixed(1) + ') rotate(' + (t2 * D).toFixed(1) + ') scale(1 ' + sg + ') rotate(' + a.curl.toFixed(1) + ')');
      ring.setAttribute('cx', a.wx.toFixed(1)); ring.setAttribute('cy', (a.wy + 6).toFixed(1));
      cab.style.transform = 'scaleX(' + (a.side > 0 ? -1 : 1) + ')';
    };
    a.setSand = function (on) { bsand.setAttribute('opacity', on ? 1 : 0); };
    a.hideRing = function () { ring.style.display = 'none'; };
    a.frame(.5);
    return a;
  }
  var PILE = { x: 52, w: 41, h: 40 };
  function pileTop(scale, x) { var u = (x - PILE.x) / PILE.w; return GY - PILE.h * scale * Math.pow(Math.max(0, 1 - u * u), .8); }

  async function scoopStep(S2, host, arm, truck, N) {
    var scoops = 0, acc = 0, dwell = 0, busy = false, scale = 1, px = 0, py = 0, sloop = null, myT = null, pile = host.querySelector('.dg-pile');
    var area = host.zone(120, 100, 240, 200, 'dg-area');
    function setT(e) { var l = host.toLocal(e.clientX, e.clientY); arm.tx = clamp(l.x, 8, 232); arm.ty = clamp(l.y, 44, 150); arm.hideRing(); }
    function inBed() { return arm.wx > 150 && arm.wx < 200 && arm.wy < 132; }
    async function fill() {
      arm.full = true; arm.curlT = -50; arm.setSand(true); snd('scoop');
      scale = Math.max(.28, 1 - (scoops + 1) * .72 / N); pile.style.transform = 'scaleY(' + scale + ')';
      Pl.grains(S2, host, arm.wx, GY - 6, arm.wx, arm.wy - 4, 6, { spread: 10, ms: 450, size: 1.3 });
    }
    async function dump() {
      if (busy) return; busy = true; dwell = 0;
      arm.curlT = 88; await S2.sleep(340); snd('dump');
      Pl.grains(S2, host, arm.wx, arm.wy + 4, arm.wx - 3, 126, 12, { spread: 8, ms: 520, size: 1.5 });
      await S2.sleep(420); scoops++; arm.setSand(false); truck.querySelector('.bsand').style.transform = 'scaleY(' + (scoops / N).toFixed(2) + ')';
      await S2.sleep(300); arm.curlT = 10; arm.full = false; acc = 0; busy = false;
      if (scoops >= N) { await S2.sleep(500); if (myT) myT.finish(); }
    }
    function go(x, y, ms) { var x0 = arm.tx, y0 = arm.ty; return Pl.tween(S2, ms, function (k) { arm.tx = x0 + (x - x0) * k; arm.ty = y0 + (y - y0) * k; }); }
    var r;
    await S2.task({ name: 'scoop',
      hint: function (t) {
        var pts = arm.full ? [[arm.wx, arm.wy], [150, 96], [176, 104]] : [[44, 112], [48, 140], [72, 140], [112, 104]];
        return S2.hint.path(t, pts.map(function (p) { var s = host.toScreen(p[0], p[1]); return { x: s.x, y: s.y }; }));
      },
      solve: async function () {
        var guard = 0;
        while (scoops < N && guard++ < 60) {
          if (!arm.full && !busy) { await go(46, 118, 450); await go(46, 142, 500); await go(76, 142, 450); await go(70, 132, 300); }
          if (arm.full && !busy) { await go(118, 92, 600); await go(176, 104, 600); }
          await S2.sleep(900);
        }
      },
      setup: function (t) {
        myT = t;
        Pl.pointer(S2, area, { down: setT, move: setT, up: function () { if (arm.full && inBed()) dump(); } });
        r = Pl.raf(S2, function (dt) {
          arm.frame(dt);
          var inside = !arm.full && !busy && Math.abs(arm.wx - PILE.x) < PILE.w && arm.wy > pileTop(scale, arm.wx) - 3 && arm.wy < GY + 6;
          if (inside) { acc += Math.hypot(arm.wx - px, arm.wy - py); if (!sloop) sloop = S2.loop('sand'); }
          else if (sloop) { sloop.stop(); sloop = null; }
          px = arm.wx; py = arm.wy;
          if (inside && acc >= 52) { if (sloop) { sloop.stop(); sloop = null; } fill(); }
          if (arm.full && !busy && inBed()) { dwell += dt * (UI.ts || 1); if (dwell > .4) dump(); } else if (!inBed()) dwell = 0;
        });
      } });
    r.stop(); if (sloop) sloop.stop(); area.remove();
  }

  async function round1(S2, L) {
    var N = [2, 3, 3, 4, 5][L - 1], long = L >= 3;
    var steps = [ic('dgExc'), ic('dgTruck'), ic('dgTipper')]; if (long) steps.push(ic('dgRoller'));
    S2.setSteps(steps);
    var go = await Pl.stepper(S2);
    var st = S2.show('dig1', null);
    var host = Pl.host(st, W, H, bgSvg() + '<g class="dg-pile" style="transform-origin:52px 152px">' + P('M10 153Q30 150 40 128Q50 104 62 126Q74 150 96 153Z', SAND, S(SD, 1.6)) + P('M24 148Q34 136 42 132', '', S('#fff', 3, ' opacity=".3"')) + C(34, 142, 2, SD) + C(58, 136, 2, SD) + C(70, 146, 2, SD) + C(46, 120, 1.8, SD) + '</g>' + excStatic() + armGroups());
    var truck = host.put(art('dgTruck'), 188, 131, 85, 'dg-truck'); truck._cy = 131; K.popIn(truck);
    var arm = Arm(host);
    await go(function () { return scoopStep(S2, host, arm, truck, N); });
    arm.tx = 96; arm.ty = 92; arm.curlT = 10;
    // قيادة الشاحنة (تراجع) إلى الحفرة
    var st2 = S2.show('dig2', null);
    var host2 = Pl.host(st2, W, H, bgSvg() + Rc(0, GY, 240, 24, 0, '#6B7285') + P('M0 172H240', '', S('#fff', 1.6, ' stroke-dasharray="10 8" opacity=".7"')) + pitSvg(12, 66));
    var tk = host2.put(art('dgTruck'), 188, 131, 85, 'dg-truck'); tk._cy = 131; tk.querySelector('.bsand').style.transform = 'scaleY(' + (1).toFixed(2) + ')';
    await go(function () { return driveTruck(S2, host2, tk, { name: 'reverse', x0: 188, goal: 104, rev: true }); });
    // الإفراغ
    var lever = h('div', { class: 'dg-lever kt-hot', html: art('dgTipper') }); tk.appendChild(lever);
    var bed = tk.querySelector('.bed'), bs = tk.querySelector('.bsand'), lastG = 0, lloop = null;
    await go(function () {
      return Pl.holdTask(S2, { name: 'tip', src: lever, secs: 2.8,
        begin: function () { lloop = S2.loop('sand'); }, stop: function () { if (lloop) { lloop.stop(); lloop = null; } },
        progress: function (f) {
          bed.style.transform = 'rotate(-' + (38 * f).toFixed(1) + 'deg)';
          var d = clamp((f - .2) / .8, 0, 1); bs.style.transform = 'scaleY(' + (1 - d).toFixed(3) + ')'; fillPit(host2, d);
          var now = performance.now(); if (f > .2 && now - lastG > 110) { lastG = now; Pl.grains(S2, host2, 66, 128, 44, 160, 3, { spread: 6, ms: 480, size: 1.4 }); }
          if (lloop) lloop.set(f);
        },
        done: function () { snd('dump'); S2.sleep(700).then(function () { UI.anim(bed, [{ transform: bed.style.transform }, { transform: 'rotate(0deg)' }], { dur: 700, fill: 'forwards' }); }); },
        wait: 1500 });
    });
    lever.remove(); bed.style.transform = 'rotate(0deg)';
    // دحل الأرض
    if (long) {
      var roller = Pl.follow(host2, art('dgRoller'), 26, 0, 0); roller.park(70, 66); K.popIn(roller.el);
      var area = host2.zone(40, 130, 90, 60, 'dg-area'), prog = 0, lx = null, mound = host2.querySelector('.pmound');
      await go(function () {
        return Pl.dragTask(S2, { name: 'roll', area: area, tool: roller,
          hint: function (t) { var a = host2.toScreen(24, 150), b = host2.toScreen(60, 150); return S2.hint.path(t, [a, b, a, b]); },
          move: function (e) {
            var l = host2.toLocal(e.clientX, e.clientY); if (lx != null && l.x > 8 && l.x < 72) { prog = Math.min(1, prog + Math.abs(l.x - lx) / 150); mound.style.transform = 'scaleY(' + (1 - prog).toFixed(3) + ')'; if (performance.now() % 3 < 1) snd('thud'); } lx = l.x;
          },
          up: function () { lx = null; },
          test: function () { return prog >= 1; },
          solve: async function () { await Pl.tween(S2, 900, function (k) { mound.style.transform = 'scaleY(' + (1 - k).toFixed(3) + ')'; }); },
          done: function () { mound.style.transform = 'scaleY(0)'; snd('sparkle'); } });
      });
      roller.hide();
    } else { mound = host2.querySelector('.pmound'); mound.style.transform = 'scaleY(0)'; }
    await Pl.cheer(S2, host2.querySelector('.pfill').ownerSVGElement ? host2 : host2, { ms: 1300 });
    S2.allDone();
  }

  /* ═════════ الجولة ٢: الجرّافة ═════════ */
  async function round2(S2, L) {
    var N = [2, 3, 3, 4, 5][L - 1], long = L >= 3, PIT0 = 150, PIT1 = 216, DW = 50;
    var steps = [ic('dgDozer'), ic('dgRoller'), ic('dgCone')]; S2.setSteps(steps);
    var go = await Pl.stepper(S2);
    var st = S2.show('dig3', null);
    var host = Pl.host(st, W, H, bgSvg() + pitSvg(PIT0, PIT1));
    var dozer = host.put(art('dgDozer'), 26, 138, DW, 'dg-dozer');
    var heaps = []; for (var i = 0; i < N; i++) { var e = host.put(art('dgHeap'), 58 + i * 17, 143, 23, 'dg-heap'); e.style.zIndex = 3; heaps.push({ x: 58 + i * 17, el: e, in: false }); }
    dozer.style.zIndex = 4; K.popIn(dozer); heaps.forEach(function (p, i) { K.popIn(p.el, i * 100); });
    var D = { x: 26, tx: 26, max: 131, into: 0, prog: 0, lx: null, mode: 'push' }, loop = null, fillN = 0;
    var r = Pl.raf(S2, function (dt) {
      var old = D.x; D.x += (D.tx - D.x) * (1 - Math.pow(.004, dt)); D.x = Math.min(D.x, D.max);
      host.move(dozer, D.x, 138);
      var v = Math.abs(D.x - old) / Math.max(dt, .001), moving = v > 5;
      dozer.classList.toggle('dg-spin', moving);
      if (moving && !loop) loop = S2.loop('engine'); else if (!moving && loop) { loop.stop(); loop = null; } if (loop) loop.set(clamp(v / 70, 0, 1));
      var lim = D.x + 18.5 + 4, pushing = false;
      heaps.forEach(function (p) {
        if (p.in) return; if (p.x < lim) { p.x = lim; pushing = true; } lim = p.x + 13;
        host.move(p.el, p.x, 143);
        if (p.x >= PIT0 + 2) {
          p.in = true; fillN++; snd('dump'); var el = p.el;
          UI.anim(el, [{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(60%) scale(.6)', opacity: .8, offset: .6 }, { transform: 'translateY(120%) scale(.2)', opacity: 0 }], { dur: 650, fill: 'forwards' }).then(function () { el.remove(); });
          Pl.grains(S2, host, p.x, 146, p.x + 4, 168, 6, { spread: 6, ms: 500, size: 1.4 });
          Pl.tween(S2, 600, (function (a) { return function (k) { fillPit(host, a + (fillN / N - a) * k); }; })(fillPit.cur || 0)); fillPit.cur = fillN / N;
        }
      });
      if (pushing && moving && Math.random() < .08) snd('scoop');
    });
    // ١) دفع الرمل إلى الحفرة
    var area = host.zone(120, 140, 240, 120, 'dg-area');
    await go(function () {
      return Pl.dragTask(S2, { name: 'push', area: area, wait: 700,
        hint: function (t) { var a = host.toScreen(dozerX(), 140), b = host.toScreen(138, 140); return S2.hint.path(t, [a, b]); },
        down: function (e) { D.tx = host.toLocal(e.clientX, e.clientY).x; }, move: function (e) { D.tx = host.toLocal(e.clientX, e.clientY).x; },
        test: function () { return fillN >= N; },
        solve: async function () { while (fillN < N) { var x0 = D.tx; await Pl.tween(S2, 900, function (k) { D.tx = x0 + (140 - x0) * k; }); await S2.sleep(300); } } });
    });
    function dozerX() { return D.x; }
    area.remove(); D.max = 200;
    // ٢) تسوية سطح الحفرة
    var mound = host.querySelector('.pmound'), area2 = host.zone(120, 140, 240, 120, 'dg-area'), lx = null;
    await go(function () {
      return Pl.dragTask(S2, { name: 'flatten', area: area2, wait: 600,
        hint: function (t) { var a = host.toScreen(150, 140), b = host.toScreen(206, 140); return S2.hint.path(t, [a, b, a, b]); },
        down: function (e) { D.tx = host.toLocal(e.clientX, e.clientY).x; },
        move: function (e) { var l = host.toLocal(e.clientX, e.clientY); D.tx = l.x; var bx = D.x + 18; if (lx != null && bx > PIT0 && bx < PIT1 + 10) { D.prog = Math.min(1, D.prog + Math.abs(D.x - lx) / 150); mound.style.transform = 'scaleY(' + (1 - D.prog).toFixed(3) + ')'; } lx = D.x; },
        up: function () { lx = null; },
        test: function () { return D.prog >= 1; },
        solve: async function () { var x0 = D.tx; await Pl.tween(S2, 900, function (k) { D.tx = x0 + (210 - x0) * k; mound.style.transform = 'scaleY(' + (1 - k).toFixed(3) + ')'; D.prog = k; }); },
        done: function () { mound.style.transform = 'scaleY(0)'; snd('sparkle'); } });
    });
    area2.remove(); D.tx = 30;
    // ٣) مخاريط الأمان
    var cones = [168, 192, 214].slice(0, long ? 3 : 2).map(function (x, i) { var c = host.put(art('dgCone'), x, 138, 12, 'kt-hot dg-cone'); K.popIn(c, i * 180); return c; });
    await go(function () {
      return Pl.tapTask(S2, { name: 'cones', els: cones, wait: 900,
        onTap: function (el) { el.style.pointerEvents = 'none'; snd('pop'); UI.anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.3,.8)' }, { transform: 'scale(1)' }], { dur: 360 }); Pl.glint(S2, el, 6); } });
    });
    r.stop(); if (loop) loop.stop();
    await Pl.cheer(S2, dozer, { ms: 1300 });
    S2.allDone();
  }

  /* ═════════ الجولة ٣: الرافعة ═════════ */
  async function round3(S2, L) {
    var N = [2, 2, 3, 3, 4][L - 1];
    S2.setSteps([ic('dgCrane'), ic('dgCrate'), ic('dgTruck')]);
    var go = await Pl.stepper(S2);
    var st = S2.show('dig4', null);
    var JY = 34;
    var host = Pl.host(st, W, H, bgSvg() + Rc(66, JY, 8, GY - JY, 2, YEL, S(YD, 1.4)) + P('M68 44L72 52L68 60L72 68L68 76L72 84L68 92L72 100L68 108L72 116L68 124L72 132L68 140L72 148', '', S(YD, 1.4)) +
      Rc(22, JY - 8, 190, 9, 3, YEL, S(YD, 1.4)) + P('M24 JY'.replace('JY', JY - 3) + 'L190 ' + (JY - 3), '', S(YD, 1)) + Rc(8, JY - 12, 14, 18, 3, '#6B7285') + Rc(56, JY - 18, 28, 10, 3, '#E8434F') + Rc(56, GY - 6, 28, 8, 3, '#6B7285') +
      '<line class="cr-rope" x1="120" y1="' + (JY + 2) + '" x2="120" y2="90" stroke="#2B2F3A" stroke-width="1.6"/><g class="cr-trolley">' + Rc(-7, JY - 1, 14, 7, 2, '#2B2F3A') + '</g>');
    var truck = host.put(art('dgTruck'), 188, 131, 85, 'dg-truck'); truck._cy = 131; K.popIn(truck);
    var crates = [], slots = [[160, 138], [184, 138], [160, 118], [184, 118]], got = 0;
    kit.shuffle([24, 44, 98, 112, 12]).slice(0, N).forEach(function (x, i) {
      var c = host.put(art('dgCrate'), x, GY - 11, 22, 'dg-crate'); K.popIn(c, i * 120); crates.push({ el: c, x: x, y: GY - 11, in: false });
    });
    // خطّاف
    var hook = host.put(svg('0 0 40 50', P('M20 2V16', '', S('#2B2F3A', 2.2)) + Rc(12, 14, 16, 8, 3, '#E8434F', S('#A92336', 1.2)) + P('M20 22V32Q20 42 12 42Q6 42 8 35', '', S('#8A97B0', 3.6)) + C(20, 22, 3, '#6B7285')), 120, 80, 12, 'dg-hook bare');
    hook.style.zIndex = 6;
    var ring = host.put('', 120, 80, 20, 'dg-ringh'); ring.style.height = (20 / H * 100) + '%';
    var rope = host.querySelector('.cr-rope'), trolley = host.querySelector('.cr-trolley');
    var C3 = { x: 120, y: 80, tx: 120, ty: 80, carry: null, dwell: 0, vx: 0, sway: 0 };
    var area = host.zone(120, 100, 240, 200, 'dg-area'), myT = null, r;
    function setT(e) { var l = host.toLocal(e.clientX, e.clientY); C3.tx = clamp(l.x, 20, 220); C3.ty = clamp(l.y, JY + 20, GY - 6); ring.style.display = 'none'; }
    function overBed() { return C3.x > 150 && C3.x < 205 && C3.y < 128; }
    async function release() {
      var c = C3.carry; if (!c) return; C3.carry = null; C3.dwell = 0; c.busy = true;
      var into = c.x > 148 && c.x < 206, slot = slots[got], tx = into ? slot[0] : c.x, ty = into ? slot[1] : GY - 11, y0 = c.y, x0 = c.x;
      if (into) got++;
      await Pl.tween(S2, 520, function (k) { c.x = x0 + (tx - x0) * k; c.y = y0 + (ty - y0) * k * k; host.move(c.el, c.x, c.y); });
      snd('thud'); UI.anim(c.el, [{ transform: 'scaleY(1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { dur: 260 });
      c.busy = false; if (into) { c.in = true; if (got >= N) S2.sleep(700).then(function () { if (myT) myT.finish(); }); }
    }
    function goT(x, y, ms) { var x0 = C3.tx, y0 = C3.ty; return Pl.tween(S2, ms, function (k) { C3.tx = x0 + (x - x0) * k; C3.ty = y0 + (y - y0) * k; }); }
    await go(function () {
      return S2.task({ name: 'lift',
        hint: function (t) {
          var c = C3.carry ? null : crates.filter(function (c) { return !c.in; })[0];
          var pts = c ? [[c.x, 70], [c.x, c.y - 10], [c.x, 80], [176, 90]] : [[C3.x, C3.y], [176, 96]];
          return S2.hint.path(t, pts.map(function (p) { var s = host.toScreen(p[0], p[1]); return { x: s.x, y: s.y }; }));
        },
        solve: async function () {
          var guard = 0;
          while (got < N && guard++ < 30) {
            var c = crates.filter(function (c) { return !c.in && c !== C3.carry; })[0]; if (!c) break;
            await goT(c.x, 76, 600); await goT(c.x, c.y - 12, 600); await S2.sleep(250); await goT(c.x, 70, 600); await goT(178, 80, 800); await goT(178, 90, 300); await S2.sleep(900);
          }
        },
        setup: function (t) {
          myT = t;
          Pl.pointer(S2, area, { down: setT, move: setT, up: function () { if (C3.carry && overBed()) release(); } });
          r = Pl.raf(S2, function (dt) {
            var ox = C3.x, k = 1 - Math.pow(.003, dt); C3.x += (C3.tx - C3.x) * k; C3.y += (C3.ty - C3.y) * k;
            C3.vx += (((C3.x - ox) / Math.max(dt, .001)) - C3.vx) * .25; C3.sway += ((-C3.vx * .06) - C3.sway) * (1 - Math.pow(.02, dt));
            host.move(hook, C3.x, C3.y + 12); host.move(ring, C3.x, C3.y + 22); hook.style.transform = 'rotate(' + clamp(C3.sway, -14, 14).toFixed(1) + 'deg)';
            rope.setAttribute('x1', C3.x.toFixed(1)); rope.setAttribute('x2', C3.x.toFixed(1)); rope.setAttribute('y2', (C3.y - 2).toFixed(1)); trolley.setAttribute('transform', 'translate(' + C3.x.toFixed(1) + ' 0)');
            if (!C3.carry) {
              crates.forEach(function (c) { if (!C3.carry && !c.in && !c.busy && Math.abs(C3.x - c.x) < 14 && Math.abs((C3.y + 17) - c.y) < 20) { C3.carry = c; snd('clink'); UI.anim(c.el, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { dur: 280 }); } });
            } else {
              C3.carry.x = C3.x; C3.carry.y = C3.y + 30; host.move(C3.carry.el, C3.carry.x, C3.carry.y); C3.carry.el.style.transform = 'rotate(' + clamp(C3.sway * .8, -12, 12).toFixed(1) + 'deg)';
              if (overBed()) { C3.dwell += dt * (UI.ts || 1); if (C3.dwell > .55) release(); } else C3.dwell = 0;
            }
          });
        } });
    });
    r.stop(); area.remove(); hook.remove(); ring.remove(); rope.setAttribute('opacity', 0);
    // سير الشاحنة
    var st5 = S2.show('dig5', null);
    var host5 = Pl.host(st5, W, H, bgSvg() + Rc(0, GY, 240, 24, 0, '#6B7285') + P('M0 172H240', '', S('#fff', 1.6, ' stroke-dasharray="10 8" opacity=".7"')) + P('M200 150V126Q200 118 208 118H232V150Z', '#BDE3A8', S('#6FA85A', 1.2)) + Rc(214, 104, 3, 46, 1, '#8F5A2A') + C(215, 100, 14, '#58B84A', S('#2E8A34', 1.4)));
    var tk = host5.put(art('dgTruck'), 60, 131, 85, 'dg-truck'); tk._cy = 131;
    var sandBox = tk.querySelector('.bed'); slots.slice(0, N).forEach(function (s, i) { var cx = (s[0] - 148) / 85 * 130 - 0, cy = (s[1] - 105) / 52.3 * 80; var cr = '<g transform="translate(' + (cx - 10) + ' ' + (cy - 14) + ') scale(.4)">' + inner(art('dgCrate')) + '</g>'; sandBox.insertAdjacentHTML('beforeend', cr); });
    await go(function () { return driveTruck(S2, host5, tk, { name: 'drive', x0: 60, goal: 170, rev: false }); });
    await Pl.cheer(S2, tk, { ms: 1300 });
    S2.allDone();
  }

  var offset = 0;
  Pl.make('dig', { cls: 'kt-dig', sleeper: 'fox', demoSteps: 3,
    round: async function (S2, L, i, demo) {
      if (demo) return round1(S2, 1);
      if (i === 0) offset = Math.floor(Math.random() * 3);
      var k = B.__force && B.__force.dig != null ? B.__force.dig : (i + offset) % 3;
      return k === 0 ? round1(S2, L) : k === 1 ? round2(S2, L) : round3(S2, L);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.dig = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#D8F0FB"/><rect x="6" y="70" width="88" height="24" rx="12" fill="#C99A5E"/>' +
        '<g transform="translate(4 12) scale(.62)">' + inner(A.dgExc()) + '</g><g transform="translate(46 44) scale(.34)">' + inner(A.dgTruck()) + '</g>' +
        '<path d="M10 82Q26 66 40 82Z" fill="#E8C27A"/><circle cx="82" cy="20" r="8" fill="#FFE46B"/>';
    };
  }
})();
