/* «حافلة الأعداد»: حافلة تقف عند المحطّة وفي نوافذها ركّاب. يصعد ركّاب جدد (ضمّ) أو ينزل بعضهم (طرح)، ويضغط الطفل على بطاقات الركّاب ليصعدوا أو ينزلوا،
   ثم تسأله اللعبة: كم راكباً في الحافلة الآن؟ فيختار الرقم الصحيح (٣ أرقام)، فتدور العجلات وتنطلق الحافلة. في المستوى الأعلى محطّتان (ينزل ثم يصعد). */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, sh = KA.sh;
  var W = 240, H = 200, BX = 140, BY = 102, BW = 170, SC = BW / 160, BH = BW * 100 / 160;
  var FACES = ['duck', 'bear', 'lamb', 'cat', 'frog', 'rabbit'];
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  A.bsBus = function () {
    var win = '', r, c;
    for (r = 0; r < 2; r++) for (c = 0; c < 4; c++) win += Rc(26 + c * 32, 16 + r * 26, 28, 22, 6, '#7FC0F2', S('#2E6BA8', 1.6)) + P('M' + (30 + c * 32) + ' ' + (22 + r * 26) + 'L' + (38 + c * 32) + ' ' + (19 + r * 26), '', S('#fff', 2.4, ' opacity=".7"'));
    return svg('0 0 160 100', sh(80, 96, 70, 4, .2) + Rc(4, 6, 152, 80, 16, '#F5A623', S('#B8730A', 2)) + Rc(4, 6, 152, 9, 8, '#FFC95E') + Rc(4, 70, 152, 14, 6, '#E08A10') + Rc(8, 16, 16, 58, 6, '#7FC0F2', S('#2E6BA8', 1.6)) + P('M16 18V72', '', S('#2E6BA8', 1.4)) + win +
      C(6, 66, 4, '#FFF3B0', S('#B8730A', 1.2)) + Rc(2, 76, 12, 6, 3, '#6B7285') + '<g class="wheel">' + C(40, 86, 11, '#2B2F3A') + C(40, 86, 5, '#C9D2E6') + P('M40 80V92M34 86H46', '', S('#7A869D', 1.6)) + '</g><g class="wheel">' + C(124, 86, 11, '#2B2F3A') + C(124, 86, 5, '#C9D2E6') + P('M124 80V92M118 86H130', '', S('#7A869D', 1.6)) + '</g>');
  };
  A.bsSign = function () { return svg('0 0 50 100', Rc(22, 28, 6, 70, 2, '#6B7285') + C(25, 22, 19, '#2F7BEF', S('#1F5BB0', 2.4)) + Rc(13, 14, 24, 14, 4, '#fff') + C(18, 31, 2.4, '#fff') + C(32, 31, 2.4, '#fff') + P('M13 21H37', '', S('#2F7BEF', 1.6))); };
  A.bsUp = function () { return svg('0 0 60 60', C(30, 30, 25, '#2DBE7E', S('#157A52', 2.4)) + P('M30 14V46M16 28L30 14L44 28', '', S('#fff', 6))); };
  A.bsDown = function () { return svg('0 0 60 60', C(30, 30, 25, '#F5812A', S('#B8540A', 2.4)) + P('M30 14V46M16 32L30 46L44 32', '', S('#fff', 6))); };
  A.bsQ = function () { return svg('0 0 60 60', C(30, 30, 25, '#8E5CF0', S('#5B3AC0', 2.4)) + '<text x="30" y="43" font-size="34" font-weight="900" text-anchor="middle" fill="#fff">؟</text>'); };
  A.bsNum = function (n) { return svg('0 0 60 60', '<text x="30" y="46" font-size="46" font-weight="900" text-anchor="middle" fill="#3A4A8C">' + UI.num(n) + '</text>'); };

  function bg() {
    var b = '', i;
    var cols = ['#F7D9B4', '#CDE6F5', '#E9D5F5', '#D5F0DC', '#FBE3A8'];
    for (i = 0; i < 6; i++) { var bw = 30 + (i * 13) % 18, bh = 34 + (i * 29) % 36; b += Rc(8 + i * 40, 128 - bh, bw, bh, 3, cols[i % 5], S('#fff', 1.2, ' opacity=".5"')) + Rc(14 + i * 40, 134 - bh, 8, 8, 1.5, '#fff', ' opacity=".7"') + Rc(14 + i * 40 + 12, 134 - bh, 8, 8, 1.5, '#fff', ' opacity=".7"'); }
    return '<defs><linearGradient id="bss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9BD4F5"/><stop offset="1" stop-color="#E6F6FF"/></linearGradient></defs>' + Rc(0, 0, W, H, 0, 'url(#bss)') + E(40, 24, 22, 7, '#fff', ' opacity=".9"') + E(34, 20, 12, 7, '#fff', ' opacity=".9"') + E(190, 36, 20, 6, '#fff', ' opacity=".85"') +
      b + Rc(0, 128, W, 14, 0, '#D3D8E2') + Rc(0, 140, W, 60, 0, '#6B7285') + P('M0 141H240', '', S('#fff', 2, ' opacity=".5"')) + P('M0 176H240', '', S('#fff', 2.4, ' stroke-dasharray="14 10" opacity=".7"'));
  }

  /* ═════════ تعريف الجولة حسب المستوى ═════════ */
  function plan(L) {
    var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, a, b, c, ops = [];
    if (L === 1) { a = R(1, 2); b = R(1, 2); ops = [['add', b]]; }
    else if (L === 2) { a = R(2, 4); b = R(1, Math.min(3, 6 - a)); ops = [['add', b]]; }
    else if (L === 3) { a = R(3, 6); b = R(1, Math.min(3, a - 1)); ops = [['sub', b]]; }
    else if (L === 4) { a = R(2, 5); b = R(1, Math.min(3, 8 - a)); c = R(1, Math.min(3, a + b - 1)); ops = [['add', b], ['sub', c]]; }
    else { a = R(3, 6); b = R(1, Math.min(3, a - 1)); c = R(1, Math.min(3, 8 - (a - b))); ops = [['sub', b], ['add', c]]; }
    var total = a; ops.forEach(function (o) { total += o[0] === 'add' ? o[1] : -o[1]; });
    return { a: a, ops: ops, total: total };
  }
  function slotXY(i) { var col = 3 - (i % 4), row = Math.floor(i / 4); return { x: BX - BW / 2 + (26 + col * 32 + 14) * SC, y: BY - BH / 2 + (27 + row * 26) * SC }; }

  /* ═════════ الجولة ═════════ */
  async function busRound(S2, L) {
    var Pn = plan(L), steps = Pn.ops.map(function (o) { return ic(o[0] === 'add' ? 'bsUp' : 'bsDown'); }).concat([ic('bsQ')]);
    S2.setSteps(steps);
    var go = await Pl.stepper(S2);
    var st = S2.show('bus', null);
    var host = Pl.host(st, W, H, bg(), 'bs-host');
    var sign = host.put(A.bsSign(), 18, 106, 20, 'bare'); sign.style.zIndex = 2;
    var bus = host.put(A.bsBus(), BX, BY, BW, 'bare bs-bus'); bus.style.zIndex = 4;
    var disp = host.put('<div class="bs-disp">؟</div>', BX, BY - BH / 2 - 8, 42, 'bs-dp'); disp.style.zIndex = 5;
    var faces = kit.shuffle(FACES.slice()), fi = 0; function nextFace() { return faces[(fi++) % faces.length]; }
    var occ = []; for (var q = 0; q < 8; q++) occ.push(null);
    function head(animal, x, y, w) { var e = host.put(B.pics.draw(animal, 'pic'), x, y, w, 'bs-head bare'); e.style.zIndex = 6; return e; }
    function emptySlot() { for (var i = 0; i < 8; i++) if (!occ[i]) return i; return -1; }
    function count() { return occ.filter(function (o) { return o; }).length; }
    // الركّاب الأوّلون
    for (var i = 0; i < Pn.a; i++) { var an = nextFace(), p = slotXY(i), e = head(an, p.x, p.y, 24); occ[i] = { animal: an, el: e }; K.popIn(e, 120 + i * 90); }
    var curGo = null;
    function fly(el, x1, y1, w1, ms) {
      var x0 = parseFloat(el.style.left) / 100 * W, y0 = parseFloat(el.style.top) / 100 * H, w0 = parseFloat(el.style.width) / 100 * W;
      return Pl.tween(S2, ms, function (k) { host.move(el, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 16); el.style.width = ((w0 + (w1 - w0) * k) / W * 100) + '%'; });
    }
    function bump() { UI.anim(bus, [{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { dur: 260 }); }
    var waitSpots = [[13, 128], [29, 128], [45, 128]];
    async function stop(op, idx) {
      var kind = op[0], n = op[1], chips = [], items = [];
      if (kind === 'add') {
        for (var k = 0; k < n; k++) { var an2 = nextFace(), w = head(an2, waitSpots[k][0], waitSpots[k][1], 21); K.popIn(w, k * 120); items.push({ animal: an2, el: w, chip: null }); }
      } else {
        var occIdx = kit.shuffle(occ.map(function (o, i) { return o ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, n);
        occIdx.forEach(function (i) { occ[i].el.classList.add('bs-out'); items.push({ animal: occ[i].animal, el: occ[i].el, slot: i, chip: null }); });
      }
      chips = items.map(function (it) { var e = h('div', { class: 'kt-chip bs-chip', html: B.pics.draw(it.animal, 'pic') }); e.appendChild(h('i', { class: 'bs-bd', html: kind === 'add' ? A.bsUp() : A.bsDown() })); e._it = it; it.chip = e; return e; });
      S2.setTray(chips); S2.stepAt(idx);
      var moved = 0;
      async function act(chip) {
        var it = chip._it; if (it.done) return; it.done = true; chip.classList.add('gone'); moved++;
        if (kind === 'add') {
          var si = emptySlot(), p = slotXY(si); occ[si] = { animal: it.animal, el: it.el }; snd('plop'); await fly(it.el, p.x, p.y, 24, 620); bump(); snd('chime', count());
        } else {
          occ[it.slot] = null; it.el.classList.remove('bs-out'); var sp = waitSpots[moved - 1]; snd('plop'); await fly(it.el, sp[0], sp[1], 21, 620); bump(); snd('chime', n - moved);
        }
        Pl.glint(S2, it.el, 4);
        if (moved >= n && S2.cur) { var t = S2.cur; S2.sleep(500).then(function () { t.finish(); }); }
      }
      await go(function () {
        return S2.task({ name: 'go' + (idx + 1),
          hint: async function (t) { var c = chips.filter(function (c) { return !c._it.done; })[0]; if (c) { c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); } },
          solve: async function () { var c; while ((c = chips.filter(function (c) { return !c._it.done; })[0])) { act(c); await S2.sleep(780); } await S2.sleep(300); },
          setup: function () { chips.forEach(function (c) { c.classList.add('kt-grab'); c.style.touchAction = 'manipulation'; c.addEventListener('pointerdown', function () { S2.touch(); act(c); }); }); }
        });
      });
      items.forEach(function (it) { if (kind === 'sub') { UI.anim(it.el, [{ opacity: 1 }, { opacity: 0 }], { dur: 500, delay: 400, fill: 'forwards' }).then(function () { it.el.remove(); }); } });
    }
    for (var s = 0; s < Pn.ops.length; s++) { await stop(Pn.ops[s], s); await S2.sleep(250); }
    // السؤال: كم راكباً الآن؟
    var total = count(), cands = [total];
    kit.shuffle([-2, -1, 1, 2]).forEach(function (d) { var v = total + d; if (v >= 0 && v <= 9 && cands.length < 3) cands.push(v); });
    var nums = kit.shuffle(cands).map(function (v) { var e = h('div', { class: 'kt-chip bs-num', html: '<b>' + UI.num(v) + '</b>' }); e._v = v; return e; });
    S2.setTray(nums); S2.stepAt(Pn.ops.length); disp.classList.add('ask'); var wrong = 0, ok = false;
    await go(function () {
      return S2.task({ name: 'count',
        hint: async function (t) { var c = nums.filter(function (c) { return c._v === total; })[0]; c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); },
        solve: async function () { var c = nums.filter(function (c) { return c._v === total; })[0]; c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await S2.sleep(900); },
        setup: function () {
          nums.forEach(function (c) {
            c.classList.add('kt-grab'); c.style.touchAction = 'manipulation';
            c.addEventListener('pointerdown', function () {
              if (ok) return; S2.touch();
              if (c._v === total) { ok = true; c.classList.add('right'); snd('chime', 4); disp.firstChild.textContent = UI.num(total); disp.classList.remove('ask'); disp.classList.add('ok'); Pl.glint(S2, disp, 8); S2.sleep(900).then(function () { if (S2.cur) S2.cur.finish(); }); }
              else { wrong++; snd('bump'); UI.anim(c, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { dur: 300 }); c.classList.add('dim'); if (wrong >= 2) { var r = nums.filter(function (x) { return x._v === total; })[0]; r.classList.add('hot'); S2.errors++; } }
            });
          });
        } });
    });
    S2.setTray([]);
    // تنطلق الحافلة
    bus.classList.add('bs-spin'); var bl = S2.loop('engine'); snd('toot');
    var kids = occ.filter(function (o) { return o; }).map(function (o) { return o.el; });
    await Pl.tween(S2, 1900, function (k) { var dx = -(k * k) * 250; host.move(bus, BX + dx, BY); kids.forEach(function (e, i) { var p = slotXY(occ.findIndex(function (o) { return o && o.el === e; })); host.move(e, p.x + dx, p.y); }); disp.style.left = ((BX + dx) / W * 100) + '%'; });
    bl.stop(); bus.classList.remove('bs-spin');
    await Pl.cheer(S2, host, { ms: 1000 });
    S2.allDone();
  }

  Pl.make('bus', { cls: 'kt-bus', sleeper: 'bear', demoSteps: 2,
    round: async function (S2, L, i, demo) { return busRound(S2, demo ? 1 : L); }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.bus = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#BFE6FF"/><rect x="6" y="66" width="88" height="28" rx="12" fill="#6B7285"/>' +
        '<g transform="translate(6 20) scale(.55)">' + inner(A.bsBus()) + '</g><rect x="34" y="12" width="32" height="18" rx="6" fill="#fff" stroke="#8E5CF0" stroke-width="2.4"/><text x="50" y="27" font-size="16" font-weight="900" text-anchor="middle" fill="#5B3AC0">' + UI.num(3) + '</text>';
    };
  }
})();
