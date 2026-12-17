/* «مزج الألوان»: بطاقة عيّنة بلون مطلوب، وصحن مزج في الجانب. يضغط الطفل على قطّارات الأحمر والأصفر والأزرق والأبيض فتسقط القطرات في الصحن
   ويتغيّر لون السائل أمامه كما يحدث مع الأصباغ الحقيقية (أحمر وأصفر = برتقالي، أصفر وأزرق = أخضر، وإضافة الأبيض تفتّح اللون).
   إذا طابق اللون العيّنة مرّت الفرشاة على الشكل الرمادي فتلوّنه. في المستوى الأول والثاني تظهر الوصفة بالقطرات، ثم يترك له التجريب. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 200;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ مزج الأصباغ (أحمر/أصفر/أزرق) + الأبيض ═════════ */
  var DROP = { r: '#E8434F', y: '#FFC81E', b: '#2F7BEF', w: '#FFFFFF' };
  // زوايا مكعّب الأصباغ [r,y,b] ← لون
  var COR = { '000': [255, 255, 255], '100': [232, 67, 79], '010': [255, 205, 30], '001': [47, 123, 239], '110': [245, 130, 35], '101': [140, 75, 190], '011': [60, 175, 80], '111': [95, 60, 35] };
  function mixRGB(c) {
    var P_ = c.r + c.y + c.b, rgb = [255, 255, 255];
    if (P_ > 0) {
      var m = Math.max(c.r, c.y, c.b), r = c.r / m, y = c.y / m, b = c.b / m; rgb = [0, 0, 0];
      Object.keys(COR).forEach(function (k) {
        var wr = k[0] === '1' ? r : 1 - r, wy = k[1] === '1' ? y : 1 - y, wb = k[2] === '1' ? b : 1 - b, w = wr * wy * wb;
        for (var i = 0; i < 3; i++) rgb[i] += COR[k][i] * w;
      });
    }
    var f = c.w / (c.w + P_ || 1); if (!P_ && !c.w) f = 0;
    return rgb.map(function (v) { return Math.round(v * (1 - f) + 255 * f); });
  }
  function hex(rgb) { return '#' + rgb.map(function (v) { return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join(''); }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }

  /* ═════════ الرسوم ═════════ */
  A.pnDrop = function (c) {
    var col = DROP[c] || c, d = K.mixHex(col, '#000000', .3);
    return svg('0 0 60 60', '<ellipse cx="30" cy="55" rx="12" ry="2.4" fill="#000" opacity=".14"/>' + P('M30 6Q48 28 48 38Q48 54 30 54Q12 54 12 38Q12 28 30 6Z', col, S(c === 'w' ? '#9AA6BC' : d, 2.2)) + P('M21 38Q21 30 27 23', '', S('#fff', 4, ' opacity="' + (c === 'w' ? '.9' : '.6') + '"')) + (c === 'w' ? C(36, 44, 3, '#DCE3EE') : ''));
  };
  A.pnClear = function () { return svg('0 0 60 60', P('M12 24H48L44 52Q43 56 39 56H21Q17 56 16 52Z', '#8AB0C8', S('#3E5F77', 2.2)) + E(30, 24, 18, 5, '#BFE0F0', S('#3E5F77', 2)) + P('M20 34L22 50M30 34V52M40 34L38 50', '', S('#fff', 2.4, ' opacity=".5"')) + P('M18 18Q30 4 42 18', '', S('#3E5F77', 3.4)));
  };
  A.pnBowl = function () {
    return svg('0 0 120 84', '<ellipse cx="60" cy="78" rx="46" ry="4.4" fill="#000" opacity=".16"/>' + P('M6 26C6 66 30 78 60 78C90 78 114 66 114 26Z', '#FFFFFF', S('#B7C2D9', 2.2)) + P('M16 44C20 62 36 70 52 72', '', S('#DCE6F8', 6, ' opacity=".8"')) + E(60, 26, 54, 14, '#F7F9FD', S('#B7C2D9', 2.2)) + E(60, 28, 48, 10.5, '#DCE3F2') + Rc(36, 74, 48, 7, 3.5, '#C9D2E6', S('#B7C2D9', 1.4)));
  };
  A.pnCard = function (col) {
    var d = K.mixHex(col, '#000000', .25);
    return svg('0 0 100 60', '<ellipse cx="50" cy="56" rx="40" ry="3" fill="#000" opacity=".14"/>' + Rc(6, 4, 88, 50, 8, '#fff', S('#C9D2E6', 2)) + Rc(12, 10, 76, 28, 5, col, S(d, 1.6)) + P('M18 16Q30 12 44 14', '', S('#fff', 3, ' opacity=".5"')) + Rc(12, 43, 36, 4, 2, '#DCE3EE') + Rc(12, 49, 24, 3, 1.5, '#E8EDF5'));
  };
  A.pnBrush = function (col) {
    return svg('0 0 40 80', Rc(15, 2, 10, 40, 5, '#E8A23A', S('#9A5A1E', 1.6)) + Rc(13, 40, 14, 8, 2, '#C9D2E6', S('#7A869D', 1.4)) + P('M13 48H27L30 66Q20 76 10 66Z', col, S(K.mixHex(col, '#000000', .3), 1.6)) + P('M17 52L16 64', '', S('#fff', 2.4, ' opacity=".5"')));
  };
  /* أشكال تُلوَّن: col لونها، والأجزاء الثابتة بألوانها */
  var OBJ = {
    balloon: function (c) { var d = K.mixHex(c, '#000000', .3); return svg('0 0 100 100', P('M50 6C80 6 88 34 78 56C72 68 60 74 50 76C40 74 28 68 22 56C12 34 20 6 50 6Z', c, S(d, 2.4)) + P('M50 76L44 86H56Z', c, S(d, 1.8)) + P('M50 86Q42 92 52 98', '', S('#8A97B0', 1.8)) + P('M30 26Q34 16 44 14', '', S('#fff', 5, ' opacity=".55"'))); },
    ball: function (c) { var d = K.mixHex(c, '#000000', .3), l = K.mixHex(c, '#ffffff', .5); return svg('0 0 100 100', C(50, 50, 40, c, S(d, 2.4)) + P('M14 40Q50 24 86 40', '', S(l, 6, ' opacity=".8"')) + P('M14 62Q50 78 86 62', '', S(l, 6, ' opacity=".8"')) + P('M26 28Q32 20 42 16', '', S('#fff', 5, ' opacity=".6"'))); },
    car: function (c) { var d = K.mixHex(c, '#000000', .3); return svg('0 0 100 100', '<ellipse cx="50" cy="82" rx="38" ry="4" fill="#000" opacity=".15"/>' + P('M8 66Q8 54 20 52L30 36Q34 30 42 30H62Q70 30 74 36L82 52Q94 54 94 66V72H8Z', c, S(d, 2.4)) + P('M34 38L28 52H48V36H40Q36 36 34 38ZM54 36V52H76L68 38Q66 36 62 36Z', '#CFEFFF', S(d, 1.6)) + C(28, 72, 10, '#2B2F3A') + C(28, 72, 4, '#C9D2E6') + C(74, 72, 10, '#2B2F3A') + C(74, 72, 4, '#C9D2E6') + P('M10 62H20', '', S('#fff', 3, ' opacity=".5"'))); },
    house: function (c) { var d = K.mixHex(c, '#000000', .3), r = K.mixHex(c, '#000000', .15); return svg('0 0 100 100', '<ellipse cx="50" cy="90" rx="40" ry="4" fill="#000" opacity=".14"/>' + Rc(16, 46, 68, 44, 3, c, S(d, 2.4)) + P('M8 50L50 14L92 50Z', r, S(d, 2.4)) + P('M30 36L50 20', '', S('#fff', 4, ' opacity=".4"')) + Rc(42, 62, 16, 28, 4, '#8F5A2A', S('#5A3A1A', 1.6)) + C(54, 77, 1.6, '#FFD34E') + Rc(22, 56, 14, 14, 2, '#CFEFFF', S('#7A869D', 1.6)) + Rc(64, 56, 14, 14, 2, '#CFEFFF', S('#7A869D', 1.6)) + P('M29 56V70M22 63H36M71 56V70M64 63H78', '', S('#7A869D', 1.2))); },
    fish: function (c) { var d = K.mixHex(c, '#000000', .3); return svg('0 0 100 100', P('M78 50L96 34V66Z', c, S(d, 2)) + E(46, 50, 36, 24, c, S(d, 2.4)) + P('M38 28Q50 20 58 30Q48 34 38 28Z', d, ' opacity=".5"') + C(26, 44, 5, '#fff', S('#2B2F3A', 1.4)) + C(25, 44, 2.2, '#2B2F3A') + P('M60 36Q66 50 60 64', '', S(d, 2, ' opacity=".5"')) + P('M18 54Q22 58 28 56', '', S(d, 1.8)) + P('M30 36Q40 30 48 34', '', S('#fff', 4, ' opacity=".4"'))); }
  };
  var KINDS = Object.keys(OBJ);
  A.pnObj = function (arg) { var a = String(arg || 'ball|#E8434F').split('|'); return OBJ[a[0]](a[1] || '#E8434F'); };

  /* ═════════ الأهداف حسب المستوى ═════════ */
  var T = [
    [{ r: 1, y: 1 }, { y: 1, b: 1 }, { r: 1, b: 1 }],
    [{ r: 1, y: 1 }, { y: 1, b: 1 }, { r: 1, b: 1 }, { r: 1, w: 1 }, { b: 1, w: 1 }, { y: 1, w: 1 }],
    [{ r: 1, y: 2 }, { r: 2, y: 1 }, { y: 2, b: 1 }, { y: 1, b: 2 }, { r: 1, w: 1 }, { b: 1, w: 2 }],
    [{ r: 1, y: 1, w: 2 }, { y: 1, b: 1, w: 2 }, { r: 1, b: 1, w: 2 }, { r: 1, y: 2 }, { y: 2, b: 1 }],
    [{ r: 1, y: 1, b: 1 }, { b: 1, w: 3 }, { r: 1, w: 3 }, { r: 1, y: 1, w: 2 }, { y: 1, b: 2 }, { r: 2, b: 1 }]
  ];
  var lastT = '';

  /* ═════════ الجولة ═════════ */
  async function paintRound(S2, L) {
    var pool = T[L - 1].filter(function (t) { return JSON.stringify(t) !== lastT; }), rec = kit.pick(pool.length ? pool : T[L - 1]); lastT = JSON.stringify(rec);
    var need = { r: rec.r || 0, y: rec.y || 0, b: rec.b || 0, w: rec.w || 0 }, target = mixRGB(need), tcol = hex(target), kind = kit.pick(KINDS);
    var thr = L <= 2 ? 44 : 32, showRec = L <= 2, cnt = { r: 0, y: 0, b: 0, w: 0 }, order = [], total = 0, done = false, myT = null, fails = 0;
    S2.setSteps([ic('pnObj', kind + '|' + tcol)]);
    var go = await Pl.stepper(S2);
    var st = S2.show('paint', null);
    var bg = Rc(0, 0, W, H, 0, '#FDF0E0') + Rc(0, 176, W, 24, 0, '#EBCB98') + P('M0 176H240', '', S('#B58650', 1.6, ' opacity=".5"')) + Rc(10, 8, 104, 112, 18, '#fff', S('#E2C9A6', 3)) + Rc(10, 8, 104, 112, 18, '#FFF8EC', ' opacity=".6"');
    var host = Pl.host(st, W, H, bg, 'pn-host');
    var gray = host.put(OBJ[kind]('#C3CAD6'), 62, 62, 84, 'pn-obj'); gray.style.zIndex = 2;
    var colored = host.put(OBJ[kind](tcol), 62, 62, 84, 'pn-obj pn-col'); colored.style.zIndex = 3; colored.style.clipPath = 'inset(0 0 0 100%)';
    var card = host.put(A.pnCard(tcol), 62, 150, 84, 'bare'); card.style.zIndex = 2; K.popIn(card, 150);
    var recRow = null;
    function showRecipe() {
      if (recRow) return; recRow = h('div', { class: 'pn-rec' }); host.appendChild(recRow); recRow.style.left = (62 / W * 100) + '%'; recRow.style.top = (178 / H * 100) + '%';
      ['r', 'y', 'b', 'w'].forEach(function (c) { for (var i = 0; i < need[c]; i++) recRow.appendChild(h('i', { html: A.pnDrop(c) })); });
      K.popIn(recRow);
    }
    if (showRec) showRecipe();
    var bowl = host.put(A.pnBowl(), 174, 120, 104, 'bare pn-bowl'); bowl.style.zIndex = 3; K.popIn(bowl, 100);
    var liq = h('div', { class: 'pn-liq' }); bowl.appendChild(liq);
    var dots = h('div', { class: 'pn-dots' }); host.appendChild(dots);
    function setLiq() {
      if (!total) { liq.style.opacity = 0; return; }
      var rgb = mixRGB(cnt); liq.style.opacity = 1; liq.style.background = 'radial-gradient(ellipse at 38% 30%, ' + hex(rgb.map(function (v) { return Math.min(255, v + 34); })) + ', ' + hex(rgb) + ' 62%, ' + hex(rgb.map(function (v) { return Math.round(v * .86); })) + ')';
      liq.style.top = (24 - Math.min(6, total * .7)) + '%';
    }
    function setDots() { dots.innerHTML = ''; order.forEach(function (c) { dots.appendChild(h('i', { style: { background: DROP[c] }, class: c === 'w' ? 'w' : '' })); }); }
    var chips = ['r', 'y', 'b', 'w'].map(function (c) { var e = h('div', { class: 'kt-chip pn-chip', html: A.pnDrop(c) }); e._c = c; return e; });
    var clr = h('div', { class: 'kt-chip pn-clear dim', html: A.pnClear() }); chips.push(clr);
    S2.setTray(chips);
    function bindTap(el, fn) { el.classList.add('kt-grab'); el.style.touchAction = 'manipulation'; el.addEventListener('pointerdown', function () { S2.touch(); UI.anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { dur: 220 }); fn(); }); }
    function emptyBowl(quiet) {
      if (!total) return; cnt = { r: 0, y: 0, b: 0, w: 0 }; order = []; total = 0; snd(quiet ? 'drip' : 'splash');
      UI.anim(liq, [{ opacity: 1 }, { opacity: 0 }], { dur: 420 }).then(function () { setLiq(); }); liq.style.opacity = 0; setDots(); clr.classList.add('dim');
    }
    function match() { return total > 0 && dist(mixRGB(cnt), target) < thr; }
    async function addDrop(c) {
      if (done || total >= 9) return false;
      cnt[c]++; total++; order.push(c); setDots(); clr.classList.remove('dim');
      var chip = chips.filter(function (x) { return x._c === c; })[0], a = host.getBoundingClientRect(), bw = host.toScreen(174, 96);
      var d = h('div', { class: 'pn-fall', html: A.pnDrop(c) }); host.appendChild(d); d.style.left = (174 / W * 100) + '%'; d.style.width = (14 / W * 100) + '%'; d.style.zIndex = 6;
      snd('drip'); await Pl.tween(S2, 340, function (k) { d.style.top = ((44 + (92 - 44) * k * k) / H * 100) + '%'; });
      d.remove(); setLiq(); snd('splash');
      var rip = h('div', { class: 'pn-rip' }); bowl.appendChild(rip); UI.anim(rip, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { dur: 600, easing: 'ease-out' }).then(function () { rip.remove(); });
      UI.anim(bowl, [{ transform: 'scale(1)' }, { transform: 'scale(1.04,.96)' }, { transform: 'scale(1)' }], { dur: 300, easing: UI.SPRING });
      if (match()) { await win(); return true; }
      if (total >= 9) { fails++; if (fails >= 1) { S2.errors++; showRecipe(); } await S2.sleep(500); emptyBowl(); }
      return true;
    }
    async function win() {
      done = true; snd('chime', 3); Pl.glint(S2, bowl, 10); await S2.sleep(500);
      var br = host.put(A.pnBrush(tcol), 62, 42, 26, 'bare pn-brush'); br.style.zIndex = 8; K.popIn(br);
      snd('brush');
      await Pl.tween(S2, 1100, function (k) {
        colored.style.clipPath = 'inset(0 0 0 ' + ((1 - k) * 100) + '%)'; host.move(br, 22 + 80 * (1 - k), 62 + Math.sin(k * 14) * 8);
        br.style.transform = 'rotate(' + (-30 + Math.sin(k * 14) * 10) + 'deg)';
      });
      colored.style.clipPath = 'none'; br.remove(); S2.hearts(colored, 6); Pl.glint(S2, colored, 12); snd('cheer');
      UI.anim(colored, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { dur: 600, easing: UI.SPRING });
      UI.anim(gray, [{ opacity: 1 }, { opacity: 1 }], { dur: 1 });
      await S2.sleep(900); if (myT) myT.finish();
    }
    chips.slice(0, 4).forEach(function (c) { bindTap(c, function () { addDrop(c._c); }); });
    bindTap(clr, function () { if (!done) emptyBowl(true); });
    function nextChip() {
      var over = ['r', 'y', 'b', 'w'].some(function (c) { return cnt[c] > need[c]; });
      if (over) return clr;
      var c = ['r', 'y', 'b', 'w'].filter(function (c) { return cnt[c] < need[c]; })[0];
      return c ? chips.filter(function (x) { return x._c === c; })[0] : null;
    }
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: 'mix',
        hint: async function (t) { showRecipe(); var c = nextChip(); if (c) { c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); } },
        solve: async function () {
          if (total) { emptyBowl(true); await S2.sleep(500); }
          var seq = []; ['r', 'y', 'b', 'w'].forEach(function (c) { for (var i = 0; i < need[c]; i++) seq.push(c); });
          for (var i = 0; i < seq.length && !done; i++) { var chip = chips.filter(function (x) { return x._c === seq[i]; })[0]; chip.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await S2.sleep(900); }
          while (!done) await S2.sleep(300);
        },
        setup: function (t) { myT = t; }
      });
    });
    S2.setTray([]);
    await Pl.cheer(S2, host, { ms: 1100 });
    S2.allDone();
  }

  Pl.make('paint', { cls: 'kt-paint', sleeper: 'fox', demoSteps: 1,
    round: async function (S2, L, i, demo) { return paintRound(S2, demo ? 1 : L); }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.paint = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#FDF0E0"/><g transform="translate(26 40) scale(.5)">' + inner(A.pnBowl()) + '</g><ellipse cx="50" cy="53" rx="20" ry="5" fill="#F5812A"/>' +
        '<g transform="translate(8 8) scale(.36)">' + inner(A.pnDrop('r')) + '</g><g transform="translate(32 4) scale(.36)">' + inner(A.pnDrop('y')) + '</g><g transform="translate(56 8) scale(.36)">' + inner(A.pnDrop('b')) + '</g>';
    };
  }
})();
