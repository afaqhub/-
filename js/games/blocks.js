/* «برج المكعبات»: ثلاث جولات بناء بالمكعّبات — برج (الكبير في الأسفل وإلا مال وسقط)، وبيت (جدار وسقف وباب ونافذة ومدخنة)،
   وجسر (أعمدة في النهر ثم سطح ثم تعبر سيارة). ظلال الأشكال تدلّ على مكانها، ويسحب الطفل كل قطعة من الصينية إلى ظلّها. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 200, GY = 172;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ القطع ═════════ */
  function pieceInner(kind, col, w, h) {
    var d = K.mixHex(col, '#000000', .28), l = K.mixHex(col, '#ffffff', .45), mx = w / 2, o = '', i, t, y;
    switch (kind) {
      case 'box':
        o = Rc(.8, .8, w - 1.6, h - 1.6, Math.min(4, h * .22), col, S(d, 1.4)) + Rc(2.4, 2.4, w - 4.8, Math.max(3, h * .26), 2.4, l, ' opacity=".55"') +
          P('M' + (w * .14) + ' ' + (h - 3.4) + 'H' + (w * .86), '', S(d, 1.2, ' opacity=".35"'));
        if (w > 40) o += C(w * .16, h * .64, 1.5, d, ' opacity=".5"') + C(w * .84, h * .64, 1.5, d, ' opacity=".5"');
        if (w > 60 && h > 30) o += Rc(w * .3, h * .5, w * .4, h * .22, 2, l, ' opacity=".3"');
        return o;
      case 'roof':
        o = P('M1.5 ' + (h - 1) + 'L' + mx + ' 2L' + (w - 1.5) + ' ' + (h - 1) + 'Z', col, S(d, 1.6)) + P('M' + mx + ' 2L' + (w - 1.5) + ' ' + (h - 1) + 'H' + mx + 'Z', d, ' opacity=".2"');
        [.38, .68].forEach(function (t) { o += P('M' + (mx - mx * t + 1) + ' ' + (2 + (h - 3) * t) + 'H' + (mx + mx * t - 1), '', S(d, 1.2, ' opacity=".4"')); });
        return o + P('M' + (mx - 3) + ' 8L' + (w * .2) + ' ' + (h * .7), '', S('#fff', 2, ' opacity=".4"'));
      case 'door': {
        var r = w / 2;
        return P('M1 ' + (h - 1) + 'V' + (r + 1) + 'A' + (r - 1) + ' ' + (r - 1) + ' 0 0 1 ' + (w - 1) + ' ' + (r + 1) + 'V' + (h - 1) + 'Z', col, S(d, 1.4)) +
          Rc(w * .2, h * .42, w * .6, h * .22, 2, l, ' opacity=".35"') + Rc(w * .2, h * .7, w * .6, h * .2, 2, l, ' opacity=".25"') + C(w * .76, h * .58, 1.6, '#FFD34E', S('#B8860B', .6));
      }
      case 'win':
        return Rc(.8, .8, w - 1.6, h - 1.6, 2, '#fff', S('#B8C4DA', 1.2)) + '<rect class="bk-glass" x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="1" fill="#BFE6FF"/>' +
          P('M' + mx + ' 3V' + (h - 3) + 'M3 ' + h / 2 + 'H' + (w - 3), '', S('#fff', 1.6)) + P('M5 7L9 5', '', S('#fff', 1.4, ' opacity=".8"'));
      case 'chim':
        o = Rc(.8, 4, w - 1.6, h - 4.8, 1.5, col, S(d, 1.2));
        for (y = 9; y < h - 2; y += 5) o += P('M1 ' + y + 'H' + (w - 1), '', S(d, 1, ' opacity=".4"')) + P('M' + (mx + (y % 10 ? 2 : -2)) + ' ' + (y - 5) + 'V' + y, '', S(d, 1, ' opacity=".4"'));
        return o + Rc(-1.5, .6, w + 3, 5, 1.6, d);
      case 'pillar':
        o = Rc(1, 3, w - 2, h - 6, 2, col, S(d, 1.4)) + Rc(3, 3, (w - 2) * .28, h - 6, 2, l, ' opacity=".5"') + E(mx, h - 3.5, mx - 1, 2.6, d) + E(mx, 3.5, mx - 1, 2.6, l, S(d, 1.2));
        for (y = 12; y < h - 8; y += 10) o += P('M1 ' + y + 'H' + (w - 1), '', S(d, 1.2, ' opacity=".35"'));
        return o;
      case 'deck':
        return Rc(.8, .8, w - 1.6, h - 1.6, 3, '#7A869D', S('#4E586C', 1.4)) + Rc(.8, .8, w - 1.6, h * .32, 3, '#A7B2C6') + P('M' + (w * .06) + ' ' + (h * .66) + 'H' + (w * .94), '', S('#FFD34E', 1.6, ' stroke-dasharray="6 5"'));
      case 'rail':
        o = Rc(0, 0, w, 3.6, 1.8, col, S(d, 1)) + Rc(0, h * .5, w, 2.4, 1.2, col);
        for (i = 0; i < 5; i++) { var x = 3 + i * (w - 6) / 4; o += Rc(x - 1.5, 2, 3, h - 2, 1, col, S(d, .8)); }
        return o;
    }
    return '';
  }
  function pieceSvg(p) { return svg('0 0 ' + p.w + ' ' + p.h, pieceInner(p.kind, p.col, p.w, p.h)); }
  function chipSvg(p, fixed) {
    if (fixed) return svg('0 0 80 30', '<g transform="translate(' + ((80 - p.w) / 2) + ' ' + ((30 - p.h) / 2) + ')">' + pieceInner(p.kind, p.col, p.w, p.h) + '</g>');
    var d = CHD[p.kind] || [p.w, p.h], s = Math.max(d[0], d[1]) + 6, sc = d[0] / p.w, sy = d[1] / p.h;
    return svg('0 0 ' + s + ' ' + s, '<g transform="translate(' + ((s - d[0]) / 2) + ' ' + ((s - d[1]) / 2) + ') scale(' + sc + ' ' + sy + ')">' + pieceInner(p.kind, p.col, p.w, p.h) + '</g>');
  }
  var CHD = { pillar: [26, 56], deck: [88, 22], rail: [70, 24], chim: [22, 40], door: [26, 44] };
  var ICW = { box: [44, 26], roof: [50, 26], door: [22, 36], win: [28, 28], chim: [18, 32], pillar: [20, 40], deck: [56, 14], rail: [50, 18] };
  A.bkIc = function (arg) {
    var a = String(arg || 'box|#3D8BFD').split('|'), k = a[0], s = ICW[k] || ICW.box, sc = Math.min(1, 52 / s[0], 52 / s[1]);
    return svg('0 0 60 60', '<g transform="translate(' + (30 - s[0] * sc / 2) + ' ' + (30 - s[1] * sc / 2) + ') scale(' + sc + ')">' + pieceInner(k, a[1] || '#3D8BFD', s[0], s[1]) + '</g>');
  };
  A.bkFlag = function () {
    return svg('0 0 40 60', Rc(8, 6, 3, 52, 1.5, '#8A97B0') + C(9.5, 5, 3.4, '#FFD34E') + '<path class="bk-wave" d="M11 8L36 16L11 26Z" fill="#E8434F" stroke="#A92336" stroke-width="1.4" stroke-linejoin="round"/>');
  };

  /* ═════════ الخلفيات ═════════ */
  function sky(c1, c2) { return '<defs><linearGradient id="bks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' + Rc(0, 0, W, H, 0, 'url(#bks)'); }
  function clouds() { return '<g class="bk-cl1">' + E(44, 30, 24, 8, '#fff', ' opacity=".9"') + E(34, 25, 13, 8, '#fff', ' opacity=".9"') + E(56, 24, 14, 9, '#fff', ' opacity=".9"') + '</g><g class="bk-cl2">' + E(192, 44, 20, 7, '#fff', ' opacity=".85"') + E(184, 39, 11, 7, '#fff', ' opacity=".85"') + '</g>'; }
  function sun() { return C(206, 28, 16, '#FFE46B', ' opacity=".35"') + C(206, 28, 11, '#FFD21F'); }
  function grass(y) { return P('M0 ' + (y - 8) + 'Q60 ' + (y - 22) + ' 120 ' + (y - 10) + 'T240 ' + (y - 14) + 'V' + H + 'H0Z', '#9BD66E', ' opacity=".8"') + Rc(0, y, W, H - y, 0, '#82C95A') + P('M0 ' + y + 'H240', '', S('#5FA83E', 2, ' opacity=".5"')); }
  function flowers(xs, y) { return xs.map(function (x, i) { var c = ['#F2658E', '#FFD34E', '#fff'][i % 3]; return P('M' + x + ' ' + y + 'V' + (y - 7), '', S('#3E8E3A', 1.4)) + C(x, y - 8, 2.4, c) + C(x, y - 8, .9, '#FFD34E'); }).join(''); }
  function bgTower() { return sky('#8FD0F5', '#D6F1FF') + sun() + clouds() + grass(GY) + Rc(66, GY - 1, 148, 9, 3, '#B7773A', S('#7A4A1E', 1.4)) + Rc(66, GY - 1, 148, 3, 2, '#D9A05A') + flowers([20, 30, 212, 226], GY + 14); }
  function bgHouse() {
    var tree = Rc(206, 118, 6, 42, 2, '#8F5A2A') + C(209, 108, 19, '#58B84A', S('#2E8A34', 1.4)) + C(199, 118, 11, '#6BCB5C') + C(220, 116, 11, '#4FAE44');
    return sky('#8FD0F5', '#E3F5FF') + sun() + clouds() + grass(156) + tree + P('M112 200Q118 176 124 156H136Q134 176 140 200Z', '#E8D2A6', ' opacity=".9"') + flowers([40, 52, 66, 172, 184], 172);
  }
  function bgBridge() {
    var bank = function (x, w) { return Rc(x, 110, w, 90, 0, '#B98A52') + Rc(x, 110, w, 12, 0, '#82C95A') + Rc(x, 122, w, 3, 0, '#8F6A3A', ' opacity=".5"'); };
    var tr = Rc(14, 84, 5, 28, 2, '#8F5A2A') + C(16, 76, 14, '#58B84A', S('#2E8A34', 1.4)) + C(9, 84, 8, '#6BCB5C');
    return sky('#8FD0F5', '#D6F1FF') + sun() + clouds() + P('M0 112Q40 82 90 104T190 96T240 108V120H0Z', '#9BD66E', ' opacity=".7"') + Rc(52, 118, 136, 82, 0, '#4F9FD0') + Rc(52, 118, 136, 82, 0, '#2E78B8', ' opacity=".35"') +
      Rc(52, 178, 136, 22, 0, '#C9A877', ' opacity=".55"') + bank(0, 54) + bank(186, 54) + tr + Rc(0, 110, 54, 4, 0, '#6B7285') + Rc(186, 110, 54, 4, 0, '#6B7285');
  }
  function waterFront() {
    var w = ''; for (var i = 0; i < 9; i++) w += (i ? 'T' : 'M-20 6Q-10 0 0 6') + (i ? (i * 20 + 0) + ' 6' : '');
    var d = 'M-20 6'; for (var j = 0; j < 9; j++) d += 'Q' + (-10 + j * 20) + ' ' + (j % 2 ? 11 : 1) + ' ' + (j * 20) + ' 6'; d += 'T' + (9 * 20) + ' 6V60H-20Z';
    return svg('0 0 136 50', '<path class="bk-wv" d="' + d + '" fill="rgba(70,160,225,.55)"/><path class="bk-wv bk-wv2" d="' + d + '" fill="rgba(40,120,200,.35)" transform="translate(0 8)"/>').replace('class="k-svg"', 'class="k-svg" style="overflow:hidden"');
  }

  /* ═════════ الجولات (تعريف القطع) ═════════ */
  function towerParts(L) {
    var N = [3, 4, 4, 5, 6][L - 1], step = N <= 4 ? 14 : 9, hh = N > 5 ? 17 : 19, cols = kit.shuffle(['#E8434F', '#F5A623', '#2DBE7E', '#3D8BFD', '#8E5CF0', '#F2658E']), out = [];
    for (var i = 0; i < N; i++) out.push({ key: 't' + i, g: 't' + i, kind: 'box', col: cols[i], w: 76 - i * step, h: hh, x: 140, y: GY - 4 - hh * (i + .5), after: i ? ['t' + (i - 1)] : [], z: 2 });
    return out;
  }
  function houseParts(L) {
    var n = [4, 5, 5, 6, 6][L - 1], wall = kit.pick(['#F5C26B', '#9BD3F2', '#F2A0B8', '#B7E3A0']), roof = kit.pick(['#E8434F', '#8E5CF0', '#3D8BFD']), two = n >= 6;
    var ps = [
      { key: 'wall', g: 'wall', kind: 'box', col: wall, w: 72, h: 48, x: 120, y: 132, after: [], z: 2 },
      { key: 'roof', g: 'roof', kind: 'roof', col: roof, w: 94, h: 36, x: 120, y: 90, after: ['wall'], z: 3 },
      { key: 'door', g: 'door', kind: 'door', col: '#8F5A2A', w: 17, h: 29, x: two ? 120 : 136, y: 141.5, after: ['wall'], z: 4 },
      { key: 'win1', g: 'win', kind: 'win', col: '#BFE6FF', w: 19, h: 19, x: two ? 94 : 102, y: 126, after: ['wall'], z: 4 }
    ];
    if (n >= 5) ps.push({ key: 'chim', g: 'chim', kind: 'chim', col: '#C96A4A', w: 13, h: 24, x: 148, y: 82, after: ['roof'], z: 1 });
    if (two) ps.push({ key: 'win2', g: 'win', kind: 'win', col: '#BFE6FF', w: 19, h: 19, x: 146, y: 126, after: ['wall'], z: 4 });
    return ps;
  }
  function bridgeParts(L) {
    var three = L >= 4, xs = three ? [82, 120, 158] : [94, 146], out = [], pc = kit.pick(['#F5A623', '#F2658E', '#2DBE7E']);
    xs.forEach(function (x, i) { out.push({ key: 'p' + i, g: 'pil', kind: 'pillar', col: pc, w: 15, h: 62, x: x, y: 150, after: [], z: 2 }); });
    out.push({ key: 'deck', g: 'deck', kind: 'deck', col: '#7A869D', w: 156, h: 11, x: 120, y: 115.5, after: out.map(function (p) { return p.key; }), z: 3 });
    if (L >= 3) [[76, 'r0'], [164, 'r1']].forEach(function (a) { out.push({ key: a[1], g: 'rail', kind: 'rail', col: '#E8434F', w: 58, h: 14, x: a[0], y: 103, after: ['deck'], z: 4 }); });
    return out;
  }
  var KINDS = {
    tower: { parts: towerParts, bg: bgTower, fixed: true, buddy: [14, 71.5, 17], topple: true },
    house: { parts: houseParts, bg: bgHouse, buddy: [88, 64.5, 17] },
    bridge: { parts: bridgeParts, bg: bgBridge, buddy: [89, 41.5, 15], after: function (host) { var wf = host.put(waterFront(), 120, 175, 136, 'bare bk-wf'); wf.style.zIndex = 5; wf.style.pointerEvents = 'none'; } }
  };

  /* ═════════ الجولة ═════════ */
  async function buildRound(S2, L, kind) {
    var R = KINDS[kind], parts = R.parts(L), N = parts.length, placed = 0;
    S2.setSteps(parts.map(function (p) { return ic('bkIc', p.kind + '|' + p.col); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('blocks', null);
    var host = Pl.host(st, W, H, R.bg(), 'bk-' + kind);
    var grp = h('div', { class: 'bk-grp' }); host.appendChild(grp);
    var ghosts = parts.map(function (p, i) {
      var g = { p: p, i: i, filled: false };
      g.el = host.put(pieceSvg(p), p.x, p.y, p.w, 'bk-ghost bare'); g.el.style.zIndex = p.z; return g;
    });
    if (R.after) R.after(host);
    var buddy = Pl.buddy(host, Pl.pickAnimal(), R.buddy[0], R.buddy[1], R.buddy[2]); buddy.el.style.zIndex = 6; K.popIn(buddy.el); buddy.look(host, 3000);
    var chips = kit.shuffle(parts.map(function (p) { var e = h('div', { class: 'kt-chip', html: chipSvg(p, R.fixed) }); e._g = p.g; e._p = p; return e; }));
    S2.setTray(chips); host._dbg = { ghosts: ghosts, chips: chips };
    function byKey(k) { return ghosts.filter(function (g) { return g.p.key === k; })[0]; }
    function unlocked(g) { return g.p.after.every(function (k) { return byKey(k).filled; }); }
    function openGhosts() { return ghosts.filter(function (g) { return !g.filled && unlocked(g); }); }
    function mark() { ghosts.forEach(function (g) { g.el.classList.toggle('next', !g.filled && unlocked(g)); g.el.classList.remove('hot'); }); }
    mark();
    function dust(x, y) {
      for (var i = 0; i < 4; i++) (function (i) {
        var d = h('div', { class: 'bk-dust' }); d.style.left = ((x + (i - 1.5) * 9) / W * 100) + '%'; d.style.top = (y / H * 100) + '%'; d.style.width = '2.6%'; host.appendChild(d);
        UI.anim(d, [{ transform: 'translate(0,0) scale(.6)', opacity: .9 }, { transform: 'translate(' + (i - 1.5) * 8 + 'px,-12px) scale(1.5)', opacity: 0 }], { dur: 560, easing: 'ease-out', fill: 'forwards' }).then(function () { d.remove(); });
      })(i);
    }
    function place(g, chip, quick) {
      if (g.filled || chip._used) return false;
      var p = g.p; g.filled = true; chip._used = true; chip.classList.add('gone'); chip.style.transform = ''; g.el.remove();
      var el = Pl.it(grp, pieceSvg(p), p.x / W * 100, p.y / H * 100, p.w / W * 100, 'bk-pc'); el.style.zIndex = p.z; g.pc = el;
      var a = kit.center(chip, S2.stage), b = kit.center(el, S2.stage), dx = a.x - b.x, dy = a.y - b.y;
      UI.anim(el, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.w / Math.max(1, b.w)) + ')', opacity: 1 }, { transform: 'translate(' + dx * .35 + 'px,' + (dy * .35 - 36) + 'px) scale(1.12)', offset: .55 }, { transform: 'none' }], { dur: quick ? 420 : 560, easing: 'ease-in', fill: 'backwards' });
      snd('plop');
      S2.sleep(quick ? 420 : 560).then(function () {
        snd(kind === 'tower' ? 'thud' : 'place');
        UI.anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.06,.92)' }, { transform: 'scale(.99,1.03)' }, { transform: 'none' }], { dur: 380, easing: 'ease-out' });
        dust(p.x, p.y + p.h / 2); Pl.glint(S2, el, 5);
        if (kind === 'tower') UI.anim(grp, [{ transform: 'rotate(0)' }, { transform: 'rotate(' + (.7 + placed * .12) + 'deg)' }, { transform: 'rotate(-' + (.5 + placed * .08) + 'deg)' }, { transform: 'rotate(0)' }], { dur: 600, easing: 'ease-in-out' });
        buddy.act('hop', 600);
      });
      placed++; mark(); S2.stepAt(placed);
      if (placed >= N && S2.cur) { var t = S2.cur; S2.sleep(1000).then(function () { t.finish(); }); }
      return true;
    }
    /* قطعة في غير موضعها: في البرج تميل وتنزلق وتسقط برفق، وفي غيره تهتزّ الظلال */
    function wrong(chip, near) {
      buddy.express('think', 1500); snd('bump');
      if (R.topple && near) {
        var p = chip._p, nx = near.p, el = Pl.it(grp, pieceSvg(p), nx.x / W * 100, (nx.y + nx.h / 2 - p.h / 2) / H * 100, p.w / W * 100, 'bk-pc'), side = Math.random() < .5 ? -1 : 1;
        el.style.zIndex = 9; el.style.transformOrigin = side > 0 ? '100% 100%' : '0 100%';
        UI.anim(el, [{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .22 }, { transform: 'rotate(' + side * 4 + 'deg)', offset: .4 }, { transform: 'rotate(' + side * 14 + 'deg)', offset: .6 },
          { transform: 'translate(' + side * 90 + '%,' + 360 + '%) rotate(' + side * 80 + 'deg)', opacity: 1, offset: .88 }, { transform: 'translate(' + side * 100 + '%,' + 380 + '%) rotate(' + side * 90 + 'deg)', opacity: 0 }], { dur: 1250, easing: 'ease-in', fill: 'forwards' }).then(function () { el.remove(); });
        S2.sleep(1000).then(function () { snd('thud'); });
      } else { ghosts.forEach(function (g) { if (!g.filled && !g.el._shk) { g.el._shk = 1; UI.anim(g.el, [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { dur: 340 }).then(function () { g.el._shk = 0; }); } }); }
    }
    function pointerGhost(chip, x, y) {
      var best = null, bd = 1e9;
      openGhosts().forEach(function (g) {
        if (g.p.g !== chip._g) return;
        var r = g.el.getBoundingClientRect();
        if (!K.hit(g.el, x, y, 46)) return;
        var d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = g; }
      });
      return best;
    }
    function firstOpen() { return openGhosts()[0] || null; }
    function chipFor(g) { return chips.filter(function (c) { return !c._used && c._g === g.p.g; })[0]; }
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: 'build',
        hint: async function (t) { var g = firstOpen(), c = g && chipFor(g); if (c) await S2.hint.drag(t, c, g.el); },
        solve: async function () { var g; while ((g = firstOpen())) { var c = chipFor(g); if (!c) break; await K.flyTo(S2, c, g.el, { scale: .7 }); place(g, c, true); await S2.sleep(380); } },
        setup: function () {
          chips.forEach(function (chip) {
            K.bindDrag(S2, chip, {
              move: function (el, e) { var g = pointerGhost(el, e.clientX, e.clientY); ghosts.forEach(function (x) { x.el.classList.toggle('hot', x === g); }); },
              drop: function (el, x, y) {
                var g = pointerGhost(el, x, y); ghosts.forEach(function (q) { q.el.classList.remove('hot'); });
                if (g) { place(g, el); return true; }
                var any = ghosts.filter(function (q) { return !q.filled && K.hit(q.el, x, y, 46); })[0];
                if (any) { wrong(el, firstOpen()); }
                return false;
              },
              tap: function (el) {
                var g = openGhosts().filter(function (q) { return q.p.g === el._g; })[0];
                if (!g) { K.oops(S2, el, true); buddy.express('think', 1200); return; }
                K.flyTo(S2, el, g.el, { scale: .7 }).then(function () { place(g, el, true); });
              }
            });
          });
        } });
    });
    S2.setTray([]);
    // ختام كل جولة
    if (kind === 'tower') {
      var top = parts[N - 1], flag = host.put(A.bkFlag(), 140 + 4, top.y - top.h / 2 - 14, 20, 'bare'); flag.style.zIndex = 8; K.popIn(flag);
      grp.style.transformOrigin = '58% 86%'; snd('sparkle');
      UI.anim(grp, [{ transform: 'rotate(0)' }, { transform: 'rotate(1.8deg)' }, { transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1deg)' }, { transform: 'rotate(0)' }], { dur: 1500, easing: 'ease-in-out' });
    } else if (kind === 'house') {
      host.classList.add('bk-lit'); snd('sparkle');
      var ch = parts.filter(function (p) { return p.key === 'chim'; })[0];
      if (ch) for (var s = 0; s < 6; s++) (function (s) {
        var sm = h('div', { class: 'bk-smoke' }); sm.style.left = (ch.x / W * 100) + '%'; sm.style.top = ((ch.y - ch.h / 2) / H * 100) + '%'; sm.style.width = '4%'; sm.style.zIndex = 1; host.appendChild(sm);
        UI.anim(sm, [{ transform: 'translate(0,0) scale(.5)', opacity: .9 }, { transform: 'translate(' + (8 + s * 3) + 'px,-60px) scale(1.7)', opacity: 0 }], { dur: 1700, delay: s * 380, easing: 'ease-out', fill: 'both' }).then(function () { sm.remove(); });
      })(s);
    } else {
      var car = host.put(B.pics.draw('car', 'pic'), 14, 96, 30, 'bk-car'); car.style.zIndex = 7; K.popIn(car);
      await S2.sleep(500); snd('toot');
      await Pl.tween(S2, 2800, function (k, lin) { host.move(car, 14 + 212 * k, 96 + Math.sin(lin * 46) * .7); car.style.transform = 'rotate(' + Math.sin(lin * 46) * 1.5 + 'deg)'; });
      buddy.act('hop', 700);
    }
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1500 });
    S2.allDone();
  }

  var plan = [];
  Pl.make('blocks', { cls: 'kt-blocks', sleeper: 'bear', demoSteps: 1,
    round: async function (S2, L, i, demo) {
      var k = B.__force && B.__force.blocks ? B.__force.blocks : null;
      if (!k) { if (demo) k = 'tower'; else { if (i === 0 || !plan.length) plan = kit.shuffle(['tower', 'house', 'bridge']); k = plan[i % 3]; } }
      return buildRound(S2, demo ? 1 : L, k);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.blocks = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#D6F1FF"/><rect x="6" y="76" width="88" height="18" rx="9" fill="#82C95A"/>' +
        '<g transform="translate(20 62) scale(.5)">' + inner(svg('0 0 76 19', pieceInner('box', '#E8434F', 76, 19))) + '</g>' +
        '<g transform="translate(26 50) scale(.5)">' + inner(svg('0 0 62 19', pieceInner('box', '#F5A623', 62, 19))) + '</g>' +
        '<g transform="translate(32 38) scale(.5)">' + inner(svg('0 0 48 19', pieceInner('box', '#2DBE7E', 48, 19))) + '</g>' +
        '<g transform="translate(37 26) scale(.5)">' + inner(svg('0 0 34 19', pieceInner('box', '#3D8BFD', 34, 19))) + '</g>' +
        '<circle cx="80" cy="22" r="8" fill="#FFE46B"/>';
    };
  }
})();
