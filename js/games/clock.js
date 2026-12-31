/* «ساعة اليوم»: ساعة كبيرة بعقربين وبطاقة نشاط من نشاطات اليوم (الفطور، المدرسة، الغداء، اللعب، النوم).
   جولات «اضبط الساعة»: يسحب الطفل العقرب القصير إلى الساعة المطلوبة، وفي المستويات الأعلى يسحب الطويل أيضاً ليختار «ونصف»،
   وتظهر الساعة الرقمية بالأرقام العربية تتغيّر معه. وجولات «اقرأ الساعة»: ساعة تعرض وقتاً فيختار الرقم الصحيح من ثلاثة. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 200, CX = 120, CY = 106, R = 54, HL = 32, ML = 47;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }
  function digi(hh, mm) { return UI.num(hh) + ':' + UI.num(mm < 10 ? '0' + mm : mm); }

  /* أنشطة اليوم: الصورة، الاسم، الساعة والدقيقة */
  var ACT = [
    { k: 'wake', pic: 'sun', name: 'وقت الاستيقاظ', t: [6, 30] }, { k: 'break', pic: 'milk', name: 'وقت الفطور', t: [7, 0] },
    { k: 'school', pic: 'book', name: 'وقت المدرسة', t: [8, 0] }, { k: 'lunch', pic: 'apple', name: 'وقت الغداء', t: [12, 0] },
    { k: 'play', pic: 'ball', name: 'وقت اللعب', t: [4, 0] }, { k: 'dinner', pic: 'carrot', name: 'وقت العشاء', t: [6, 0] },
    { k: 'sleep', pic: 'moon', name: 'وقت النوم', t: [9, 0] }
  ];
  function targetFor(L) {
    var pool = ACT.filter(function (a) { return recent.indexOf(a.k) < 0; });
    if (L >= 3) pool = pool.map(function (a) { return { k: a.k, pic: a.pic, name: a.name, t: [a.t[0], Math.random() < .55 ? 30 : a.t[1]] }; });
    else pool = pool.map(function (a) { return { k: a.k, pic: a.pic, name: a.name, t: [a.t[0], 0] }; });
    return kit.pick(pool);
  }
  A.ckIc = function (arg) { return svg('0 0 60 60', C(30, 30, 25, '#fff', S('#E8434F', 4)) + P('M30 30V14M30 30L42 36', '', S('#2B2F6B', 4))); };

  function faceSvg() {
    var s = '', i;
    for (i = 0; i < 12; i++) { var a = i * 30 * Math.PI / 180, x = CX + Math.sin(a) * (R - 12), y = CY - Math.cos(a) * (R - 12); s += '<text x="' + x.toFixed(1) + '" y="' + (y + 4.4).toFixed(1) + '" font-size="12" font-weight="900" text-anchor="middle" fill="#2B2F6B">' + UI.num(i === 0 ? 12 : i) + '</text>'; }
    for (i = 0; i < 60; i++) { var b = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = R - (big ? 3.4 : 1.6), r2 = R - .6; s += P('M' + (CX + Math.sin(b) * r1).toFixed(1) + ' ' + (CY - Math.cos(b) * r1).toFixed(1) + 'L' + (CX + Math.sin(b) * r2).toFixed(1) + ' ' + (CY - Math.cos(b) * r2).toFixed(1), '', S('#8A97B0', big ? 1.6 : .8)); }
    return '<ellipse cx="' + CX + '" cy="' + (CY + R + 8) + '" rx="' + (R * .8) + '" ry="4" fill="#000" opacity=".14"/>' + C(CX, CY, R + 8, '#E8434F', S('#A92336', 2.4)) + C(CX, CY, R + 2, '#fff', S('#C9D2E6', 1.6)) + C(CX, CY, R - 18, 'none', S('#EEF1F7', 1)) +
      '<g class="ck-eyes">' + C(CX - 16, CY - 8, 3.2, '#2B2F6B') + C(CX + 16, CY - 8, 3.2, '#2B2F6B') + '</g><path class="ck-smile" d="M' + (CX - 11) + ' ' + (CY + 14) + 'Q' + CX + ' ' + (CY + 22) + ' ' + (CX + 11) + ' ' + (CY + 14) + '" fill="none" stroke="#2B2F6B" stroke-width="2.4" stroke-linecap="round"/>' + C(CX - 26, CY + 6, 4.4, '#FF9FB5', ' opacity=".55"') + C(CX + 26, CY + 6, 4.4, '#FF9FB5', ' opacity=".55"') + s;
  }
  function bellsSvg() { return '<g class="ck-bells">' + C(CX - 34, CY - R - 8, 9, '#FFC81E', S('#B8860B', 1.8)) + C(CX + 34, CY - R - 8, 9, '#FFC81E', S('#B8860B', 1.8)) + P('M' + (CX - 38) + ' ' + (CY - R - 12) + 'Q' + (CX - 34) + ' ' + (CY - R - 18) + ' ' + (CX - 30) + ' ' + (CY - R - 12), '', S('#fff', 1.6, ' opacity=".7"')) + '</g>'; }
  function handsSvg(minuteDrag, hourDrag) {
    return '<g class="ck-mh" transform="rotate(0 ' + CX + ' ' + CY + ')">' + Rc(CX - 2.6, CY - ML, 5.2, ML + 6, 2.6, '#E8434F', S('#A92336', 1)) + (minuteDrag ? '<circle class="ck-ring" cx="' + CX + '" cy="' + (CY - ML + 3) + '" r="6" fill="#fff" fill-opacity=".85" stroke="#E8434F" stroke-width="2"/>' : '') + '</g>' +
      '<g class="ck-hh" transform="rotate(0 ' + CX + ' ' + CY + ')">' + Rc(CX - 4, CY - HL, 8, HL + 6, 4, '#2B2F6B', S('#1A1D4A', 1)) + (hourDrag ? '<circle class="ck-ring" cx="' + CX + '" cy="' + (CY - HL + 3) + '" r="6" fill="#fff" fill-opacity=".85" stroke="#2B2F6B" stroke-width="2"/>' : '') + '</g>' + C(CX, CY, 5.6, '#FFC81E', S('#B8860B', 1.6));
  }
  function angOf(hh, mm) { return { ha: (hh % 12) * 30 + mm * .5, ma: mm * 6 }; }

  /* ═════════ الجولة ═════════ */
  var recent = [];
  async function clockRound(S2, L, mode) {
    var T = targetFor(L); recent.push(T.k); if (recent.length > 3) recent.shift(); var th = T.t[0], tm = T.t[1];
    S2.setSteps([ic('ckIc')]);
    var go = await Pl.stepper(S2);
    var st = S2.show('clock', null);
    var minuteDrag = mode === 'set' && L >= 3, hourDrag = mode === 'set';
    var bg = '<defs><linearGradient id="cks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4F3FF"/><stop offset="1" stop-color="#FFF4DA"/></linearGradient></defs>' + Rc(0, 0, W, H, 0, 'url(#cks)') + Rc(0, 182, W, 18, 0, '#E8D2A6') + bellsSvg() + faceSvg() + handsSvg(minuteDrag, hourDrag);
    var host = Pl.host(st, W, H, bg, 'ck-host');
    var buddy = Pl.buddy(host, Pl.pickAnimal(), 10.5, 80, 17); buddy.el.style.zIndex = 3; K.popIn(buddy.el, 150); buddy.look(host, 2500);
    var hh = host.svg.querySelector('.ck-hh'), mh = host.svg.querySelector('.ck-mh'), rings = host.svg.querySelectorAll('.ck-ring');
    function setHands(ha, ma) { hh.setAttribute('transform', 'rotate(' + ha.toFixed(1) + ' ' + CX + ' ' + CY + ')'); mh.setAttribute('transform', 'rotate(' + ma.toFixed(1) + ' ' + CX + ' ' + CY + ')'); }
    // بطاقة النشاط
    var card = h('div', { class: 'ck-card' }, h('i', { html: B.pics.draw(T.pic, 'pic') }), h('b', { text: T.name }));
    if (mode === 'set') card.appendChild(h('em', { text: digi(th, tm) }));
    host.appendChild(card); K.popIn(card, 100);
    var live = h('div', { class: 'ck-live', text: '؟' }); host.appendChild(live);
    var h0 = th; if (mode === 'set') while (h0 === th) h0 = 1 + Math.floor(Math.random() * 12);
    var st_ = { h: h0, m: mode === 'set' ? 0 : tm };
    var a0 = angOf(st_.h, st_.m); setHands(a0.ha, a0.ma);
    function showLive() { live.textContent = digi(st_.h, st_.m); }
    if (mode === 'set') showLive();
    var done = false;
    function win() {
      if (done) return; done = true; host.classList.add('ck-ok'); snd('chime', 4); snd('beep'); Pl.glint(S2, card, 10); S2.hearts(card, 5);
      buddy.express('joy', 2200); buddy.act('cheer', 1400);
      S2.sleep(1100).then(function () { if (S2.cur) S2.cur.finish(); });
    }
    var chips = [];
    if (mode === 'read') {
      var ans = digi(th, tm), cands = [[th, tm]];
      var alt = [[th, tm === 0 ? 30 : 0], [th % 12 + 1, tm], [(th + 10) % 12 + 1, tm], [th % 12 + 1, tm === 0 ? 30 : 0]];
      kit.shuffle(alt).forEach(function (a) { if (cands.length < 3 && !cands.some(function (c) { return c[0] === a[0] && c[1] === a[1]; })) cands.push(a); });
      chips = kit.shuffle(cands).map(function (c) { var e = h('div', { class: 'kt-chip ck-num' }, h('b', { text: digi(c[0], c[1]) })); e._ok = c[0] === th && c[1] === tm; return e; });
      S2.setTray(chips);
    } else S2.setTray([]);
    // سحب العقارب
    var drag = null;
    function ctr() { return host.toScreen(CX, CY); }
    function tip(a, len) { var r = a * Math.PI / 180; return host.toScreen(CX + Math.sin(r) * len, CY - Math.cos(r) * len); }
    function stg(p) { var b = S2.stage.getBoundingClientRect(); return { x: p.x - b.left, y: p.y - b.top }; }
    function angleAt(e) { var c = ctr(); var a = Math.atan2(e.clientX - c.x, -(e.clientY - c.y)) * 180 / Math.PI; return (a + 360) % 360; }
    function snapDigits() { return digi(st_.h, st_.m); }
    function curAng() { return angOf(st_.h, st_.m); }
    var area = host.zone(CX, CY, 2 * (R + 12), 2 * (R + 12), 'ck-area'); area.style.borderRadius = '50%'; area.style.zIndex = 8;
    if (mode === 'set') Pl.pointer(S2, area, {
      down: function (e) {
        if (done) return; var a = curAng(), p = { x: e.clientX, y: e.clientY }, th_ = tip(a.ha, HL), tm_ = tip(a.ma, ML);
        var dh = Math.hypot(p.x - th_.x, p.y - th_.y), dm = Math.hypot(p.x - tm_.x, p.y - tm_.y);
        drag = (minuteDrag && dm < dh) ? 'm' : 'h'; snd('pick');
      },
      move: function (e) {
        if (!drag || done) return; var th2 = angleAt(e), a = curAng();
        if (drag === 'h') { var hv = Math.round((th2 - st_.m * .5) / 30); var hh2 = ((hv % 12) + 12) % 12 || 12; setHands(th2, a.ma); live.textContent = digi(hh2, st_.m); st_.pend = hh2; }
        else { var mv = (th2 >= 90 && th2 < 270) ? 30 : 0; setHands((st_.h % 12) * 30 + th2 / 12, th2); live.textContent = digi(st_.h, mv); st_.pend = mv; }
      },
      up: async function () {
        if (!drag || done) return; var d = drag; drag = null;
        if (d === 'h' && st_.pend) st_.h = st_.pend; if (d === 'm' && st_.pend != null) st_.m = st_.pend; st_.pend = null;
        var a = curAng(), cur = { h: parseFloat(hh.getAttribute('transform').split('(')[1]) || 0, m: parseFloat(mh.getAttribute('transform').split('(')[1]) || 0 };
        var da = ((a.ha - cur.h + 540) % 360) - 180, dm2 = ((a.ma - cur.m + 540) % 360) - 180; snd('tick');
        await Pl.tween(S2, 260, function (k) { setHands(cur.h + da * k, cur.m + dm2 * k); }); setHands(a.ha, a.ma); showLive();
        if (st_.h === th && st_.m === tm) win();
      }
    });
    host._dbg = { th: th, tm: tm, mode: mode, L: L, st: st_, tip: function (a, len) { return tip(a, len); }, HL: HL, ML: ML, okChip: function () { return chips.filter(function (c) { return c._ok; })[0]; }, bad: function () { return chips.filter(function (c) { return !c._ok; })[0]; } };
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: mode,
        hint: async function (t) {
          if (mode === 'read') { var c = chips.filter(function (c) { return c._ok; })[0]; c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); return; }
          var a = curAng(), g = angOf(th, tm), wrongH = st_.h !== th, from = stg(wrongH ? tip(a.ha, HL) : tip(a.ma, ML)), to = stg(wrongH ? tip(g.ha, HL) : tip(g.ma, ML));
          await S2.hint.path(t, [from, to]);
        },
        solve: async function () {
          if (mode === 'read') { var c = chips.filter(function (c) { return c._ok; })[0]; c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return; }
          var a = curAng(), g = angOf(th, tm), da = ((g.ha - a.ha + 540) % 360) - 180, dm = ((g.ma - a.ma + 540) % 360) - 180;
          await Pl.tween(S2, 900, function (k) { setHands(a.ha + da * k, a.ma + dm * k); });
          st_.h = th; st_.m = tm; showLive(); win(); while (!done) await S2.sleep(200);
        },
        setup: function () {
          chips.forEach(function (c) {
            c.classList.add('kt-grab'); c.style.touchAction = 'manipulation';
            c.addEventListener('pointerdown', function () {
              if (done) return; S2.touch();
              if (c._ok) { live.textContent = digi(th, tm); c.classList.add('right'); win(); }
              else { snd('bump'); UI.anim(c, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { dur: 300 }); c.classList.add('dim'); S2.errors++; }
            });
          });
        }
      });
    });
    S2.setTray([]);
    await Pl.cheer(S2, host, { ms: 1000 });
    S2.allDone();
  }

  Pl.make('clock', { cls: 'kt-hours', sleeper: 'owl', demoSteps: 1,
    round: async function (S2, L, i, demo) {
      var mode = demo ? 'set' : (i % 2 === 0 ? 'set' : 'read');
      return clockRound(S2, demo ? 1 : L, mode);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.clock = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#E4F3FF"/><circle cx="50" cy="54" r="34" fill="#E8434F"/><circle cx="50" cy="54" r="29" fill="#fff"/>' +
        '<path d="M50 54V32" stroke="#E8434F" stroke-width="4" stroke-linecap="round"/><path d="M50 54L64 62" stroke="#2B2F6B" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="54" r="4.4" fill="#FFC81E"/>' +
        '<circle cx="32" cy="18" r="8" fill="#FFC81E"/><circle cx="68" cy="18" r="8" fill="#FFC81E"/><circle cx="42" cy="48" r="2.4" fill="#2B2F6B"/><circle cx="58" cy="48" r="2.4" fill="#2B2F6B"/>';
    };
  }
})();
