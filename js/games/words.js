/* «مصنع الكلمات»: صورة في إطار الآلة وتحتها خانات الحروف. يسحب الطفل بطاقات الحروف إلى خاناتها (من اليمين إلى اليسار كما نكتب)،
   وعند اكتمال الكلمة تنضمّ الحروف في شريط واحد متّصل ويهبط الختم على الصورة. في المستويات الأولى بعض الحروف موضوعة، ثم تزداد الحروف الناقصة وتكثر المشتّتات المتشابهة شكلاً. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 200;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  A.wdIc = function (ch) { return svg('0 0 60 60', '<text x="30" y="45" font-size="42" font-weight="900" text-anchor="middle" fill="#3A4A8C">' + (ch || '') + '</text>'); };
  A.wdStamp = function () {
    return svg('0 0 70 80', Rc(26, 2, 18, 30, 8, '#8E5CF0', S('#5B3AC0', 2)) + Rc(22, 28, 26, 8, 3, '#6B7285', S('#4E586C', 1.6)) + Rc(6, 34, 58, 34, 8, '#E8434F', S('#A92336', 2)) + Rc(10, 38, 50, 8, 4, '#fff', ' opacity=".4"') + Rc(10, 62, 50, 8, 3, '#A92336', ' opacity=".5"'));
  };
  A.wdGear = function (col) {
    var t = ''; for (var i = 0; i < 8; i++) t += Rc(-3, -17, 6, 8, 1.5, col, ' transform="rotate(' + i * 45 + ')"');
    return svg('-20 -20 40 40', t + C(0, 0, 13, col) + C(0, 0, 5, '#fff', ' opacity=".7"'));
  };

  /* ═════════ اختيار الكلمة ═════════ */
  var DEFERRED = 'ثذظضق', LOOK = ['بتثني', 'جحخ', 'دذ', 'رز', 'سشصض', 'عغ', 'فق', 'طظ', 'كل', 'همو'];
  var used = [];
  function words() { var g = B.games && B.games.firstsound; return (g && g.WORDS) || [['ball', 'كرة'], ['door', 'باب'], ['bear', 'دب'], ['duck', 'بطة'], ['house', 'بيت']]; }
  function chooseWord(L) {
    var len = [[2, 3], [3, 3], [3, 4], [4, 4], [4, 5]][L - 1], all = words(), easy = L < 4;
    var pool = all.filter(function (w) { var n = w[1].length; return n >= len[0] && n <= len[1] && w[1].indexOf(' ') < 0 && (!easy || !new RegExp('[' + DEFERRED + ']').test(w[1])) && used.indexOf(w[0]) < 0; });
    if (!pool.length) { used = []; pool = all.filter(function (w) { return w[1].length >= len[0] && w[1].length <= len[1]; }); }
    if (!pool.length) pool = all;
    var w = kit.pick(pool); used.push(w[0]); if (used.length > 24) used.shift(); return w;
  }
  function near(ch, avoid, n) {
    var out = [], grp = LOOK.filter(function (g) { return g.indexOf(ch) >= 0; })[0] || '';
    kit.shuffle(grp.split('')).forEach(function (c) { if (c !== ch && avoid.indexOf(c) < 0 && out.indexOf(c) < 0 && out.length < n) out.push(c); });
    return out;
  }

  /* ═════════ المشهد ═════════ */
  function bg() {
    var dots = ''; for (var i = 0; i < 14; i++) dots += C(10 + (i * 37) % 230, 8 + (i * 53) % 110, 2.2, '#fff', ' opacity=".5"');
    return Rc(0, 0, W, H, 0, '#FFF1CC') + dots + Rc(0, 176, W, 24, 0, '#E8D2A6') + P('M0 176H240', '', S('#C9A877', 2, ' opacity=".5"')) +
      Rc(66, 12, 108, 108, 22, '#E8C46A', S('#B8860B', 2)) + Rc(72, 18, 96, 96, 17, '#fff', S('#E2A21B', 3)) + Rc(72, 18, 96, 96, 17, '#FFF8E4', ' opacity=".7"') +
      Rc(14, 122, 212, 52, 16, '#E8D2A6', S('#C9A877', 2)) + Rc(14, 122, 212, 8, 6, '#fff', ' opacity=".5"');
  }

  /* ═════════ الجولة ═════════ */
  async function wordRound(S2, L) {
    var pick = chooseWord(L), key = pick[0], word = pick[1], n = word.length, letters = word.split('');
    var nMiss = L === 1 ? 1 : L === 2 ? Math.min(2, n - 1) : n, nDis = [2, 1, 1, 2, 3][L - 1];
    var idx = kit.shuffle(letters.map(function (c, i) { return i; })), miss = idx.slice(0, nMiss).sort(function (a, b) { return a - b; });
    S2.setSteps(miss.map(function (i) { return ic('wdIc', letters[i]); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('words', null);
    var host = Pl.host(st, W, H, bg(), 'wd-host');
    var g1 = host.put(A.wdGear('#8FA3BD'), 30, 70, 30, 'bare wd-gear'), g2 = host.put(A.wdGear('#F5A623'), 208, 56, 26, 'bare wd-gear wd-rev'); g1.style.zIndex = g2.style.zIndex = 1;
    var pic = host.put(B.pics.draw(key, 'pic'), 120, 66, 78, 'wd-pic'); pic.style.zIndex = 2; K.popIn(pic);
    var buddy = Pl.buddy(host, Pl.pickAnimal(), 11, 90, 15); buddy.el.style.zIndex = 2; K.popIn(buddy.el, 250); buddy.look(host, 2500);
    var pitch = Math.min(38, 200 / n), sz = pitch - 4, slots = letters.map(function (c, i) {
      var cx = 120 + ((n - 1) / 2 - i) * pitch, el = host.put('', cx, 148, sz, 'wd-slot'); el.style.zIndex = 3;
      var s = { i: i, c: c, el: el, filled: miss.indexOf(i) < 0 };
      if (s.filled) { el.classList.add('pre'); el.innerHTML = '<b>' + c + '</b>'; }
      return s;
    });
    var tiles = miss.map(function (i) { return letters[i]; });
    var avoid = letters.slice(); kit.shuffle(miss.slice()).forEach(function (i) { near(letters[i], avoid, 1).forEach(function (d) { if (tiles.length < nMiss + nDis) { tiles.push(d); avoid.push(d); } }); });
    var EASY = 'بمسفلتجحخدرزشصطعكنهوي';
    while (tiles.length < nMiss + nDis) { var r = kit.pick(EASY.split('')); if (avoid.indexOf(r) < 0) { tiles.push(r); avoid.push(r); } }
    var chips = kit.shuffle(tiles.map(function (c) { var e = h('div', { class: 'kt-chip wd-tile' }, h('b', { text: c })); e._c = c; return e; }));
    S2.setTray(chips);
    var placed = 0;
    function emptySlots() { return slots.filter(function (s) { return !s.filled; }); }
    function slotAt(x, y) {
      var best = null, bd = 1e9;
      emptySlots().forEach(function (s) { if (!K.hit(s.el, x, y, 30)) return; var r = s.el.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = s; } });
      return best;
    }
    function put(chip, s, quick) {
      if (s.filled || chip._used) return false;
      s.filled = true; chip._used = true; chip.classList.add('gone'); chip.style.transform = '';
      s.el.innerHTML = '<b>' + s.c + '</b>'; s.el.classList.add('ok');
      var a = kit.center(chip, S2.stage), b = kit.center(s.el, S2.stage), dx = a.x - b.x, dy = a.y - b.y, bb = s.el.firstChild;
      UI.anim(bb, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.3)', opacity: 1 }, { transform: 'translate(' + dx * .3 + 'px,' + (dy * .3 - 26) + 'px) scale(1.2)', offset: .55 }, { transform: 'none' }], { dur: quick ? 380 : 500, easing: 'ease-in-out', fill: 'backwards' });
      snd('plop'); S2.sleep(quick ? 380 : 500).then(function () { snd('chime', placed); UI.anim(s.el, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { dur: 360, easing: UI.SPRING }); Pl.glint(S2, s.el, 5); });
      placed++; S2.stepAt(placed);
      if (placed >= nMiss && S2.cur) { var t = S2.cur; S2.sleep(900).then(function () { t.finish(); }); }
      return true;
    }
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: 'build',
        hint: async function (t) { var s = emptySlots()[0], c = s && chips.filter(function (c) { return !c._used && c._c === s.c; })[0]; if (c) await S2.hint.drag(t, c, s.el); },
        solve: async function () { var s; while ((s = emptySlots()[0])) { var c = chips.filter(function (c) { return !c._used && c._c === s.c; })[0]; if (!c) break; await K.flyTo(S2, c, s.el, { scale: .7 }); put(c, s, true); await S2.sleep(320); } },
        setup: function () {
          chips.forEach(function (chip) {
            K.bindDrag(S2, chip, {
              move: function (el, e) { var s = slotAt(e.clientX, e.clientY); slots.forEach(function (q) { q.el.classList.toggle('hot', q === s); }); },
              drop: function (el, x, y) {
                slots.forEach(function (q) { q.el.classList.remove('hot'); });
                var s = slotAt(x, y); if (!s) return false;
                if (s.c !== el._c) { snd('bump'); buddy.express('think', 1400); UI.anim(s.el, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { dur: 340 }); return false; }
                put(el, s); return true;
              },
              tap: function (el) { var s = emptySlots().filter(function (q) { return q.c === el._c; })[0]; if (!s) { K.oops(S2, el, true); return; } K.flyTo(S2, el, s.el, { scale: .7 }).then(function () { put(el, s, true); }); }
            });
          });
        } });
    });
    S2.setTray([]);
    // تنضمّ الحروف في شريط واحد متّصل ويهبط الختم
    snd('whoosh');
    slots.forEach(function (s, i) { UI.anim(s.el, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + ((i - (n - 1) / 2) * 0) + 'px) scale(.2)', opacity: 0 }], { dur: 420, fill: 'forwards' }); });
    var rib = host.put('<div class="wd-word">' + word + '</div>', 120, 148, 196, 'wd-rib'); rib.style.zIndex = 4; K.popIn(rib, 300);
    var stamp = host.put(A.wdStamp(), 120, -24, 38, 'bare wd-stamp'); stamp.style.zIndex = 6;
    await S2.sleep(500);
    await Pl.tween(S2, 420, function (k) { host.move(stamp, 120, -24 + 66 * k); });
    snd('thud'); UI.anim(pic, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.86)' }, { transform: 'scale(1)' }], { dur: 400, easing: UI.SPRING }); Pl.glint(S2, pic, 10);
    host.classList.add('wd-done');
    await Pl.tween(S2, 420, function (k) { host.move(stamp, 120, 42 - 66 * k); });
    stamp.remove();
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1600 });
    S2.allDone();
  }

  Pl.make('words', { cls: 'kt-words', sleeper: 'duck', demoSteps: 1,
    round: async function (S2, L, i, demo) { return wordRound(S2, demo ? 1 : L); }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.words = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#FFF1CC"/><rect x="26" y="12" width="48" height="40" rx="10" fill="#fff" stroke="#E2A21B" stroke-width="3"/>' +
        '<g transform="translate(34 16) scale(.5)">' + inner(B.pics.draw('duck', 'pic')) + '</g><rect x="12" y="60" width="22" height="26" rx="6" fill="#fff" stroke="#8FA0D8" stroke-width="2.4"/><rect x="39" y="60" width="22" height="26" rx="6" fill="#fff" stroke="#8FA0D8" stroke-width="2.4"/><rect x="66" y="60" width="22" height="26" rx="6" fill="#fff" stroke="#8FA0D8" stroke-width="2.4"/>' +
        '<text x="77" y="80" font-size="20" font-weight="900" text-anchor="middle" fill="#3A4A8C">ب</text><text x="50" y="80" font-size="20" font-weight="900" text-anchor="middle" fill="#3A4A8C">ط</text><text x="23" y="80" font-size="20" font-weight="900" text-anchor="middle" fill="#3A4A8C">ة</text>';
    };
  }
})();
