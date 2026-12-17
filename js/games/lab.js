/* «يطفو أم يغوص؟»: حوض ماء كبير ومخلب يحمل شيئاً. يتوقّع الطفل: هل يطفو أم يغوص؟ ثم يُترك الشيء في الماء فيرى الجواب أمام عينيه:
   الطافي يغطس قليلاً ثم يعلو ويتمايل على السطح مع تموّجات، والغائص يهبط بين الفقاعات حتى القاع. يتدرّج من أشياء واضحة (كرة وحجر) إلى
   أشياء تخدع العين (صغير ثقيل وكبير خفيف). إن خالف الجواب توقّعه فلا عتاب: يفرح بالاكتشاف ويمضي إلى التالي. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, sh = KA.sh;
  var W = 240, H = 200, X0 = 48, X1 = 208, SURF = 98, BOT = 168, CX = (X0 + X1) / 2;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ الأشياء ═════════ */
  A.lbStone = function () { return svg('0 0 60 50', sh(30, 46, 22, 3, .16) + P('M6 38Q2 22 14 14Q22 4 36 8Q54 10 54 28Q58 40 46 44Q30 48 6 38Z', '#8F9BAE', S('#566074', 2)) + P('M14 22Q18 14 28 12', '', S('#fff', 3.4, ' opacity=".5"')) + P('M34 30L42 36M24 36L30 40', '', S('#566074', 1.6, ' opacity=".5"'))); };
  A.lbCoin = function () { return svg('0 0 50 50', sh(25, 46, 18, 2.6, .16) + C(25, 25, 20, '#FFC81E', S('#B8860B', 2.2)) + C(25, 25, 14, 'none', S('#E0A010', 2)) + P('M18 22Q20 16 28 15', '', S('#fff', 3, ' opacity=".7"')) + P('M20 29H30M25 21V29', '', S('#E0A010', 2.4))); };
  A.lbSpoon = function () { return svg('0 0 50 70', sh(25, 66, 14, 2.4, .14) + E(25, 18, 13, 16, '#D7DEE9', S('#7A869D', 2)) + E(25, 17, 9, 12, '#EEF2F8') + P('M23 32H27L28 64Q25 67 22 64Z', '#C9D2E6', S('#7A869D', 2)) + P('M20 12Q21 8 26 7', '', S('#fff', 3, ' opacity=".8"'))); };
  A.lbMarble = function () { return svg('0 0 50 50', sh(25, 46, 16, 2.6, .16) + C(25, 25, 19, '#4F9CF5', S('#1F5BB0', 2)) + P('M12 24Q20 14 32 20Q22 26 14 34', '#fff', ' opacity=".35"') + P('M16 18Q20 12 28 11', '', S('#fff', 3.4, ' opacity=".8"')) + C(32, 32, 5, '#1F5BB0', ' opacity=".25"')); };
  A.lbNail = function () { return svg('0 0 50 60', sh(25, 56, 14, 2.4, .14) + Rc(11, 6, 28, 7, 3.5, '#9AA6BC', S('#566074', 1.8)) + P('M22 13H28V50L25 56L22 50Z', '#B7C2D6', S('#566074', 1.8)) + P('M24 16V46', '', S('#fff', 2, ' opacity=".6"'))); };
  A.lbWood = function () { return svg('0 0 70 50', sh(35, 46, 28, 3, .16) + Rc(4, 8, 62, 34, 6, '#C98B4A', S('#7A4A1E', 2)) + Rc(4, 8, 62, 8, 5, '#E3A868') + P('M12 26Q30 22 46 27T62 25M12 34Q30 31 50 35', '', S('#7A4A1E', 1.6, ' opacity=".45"')) + C(52, 28, 3, '#7A4A1E', ' opacity=".4"')); };
  A.lbCork = function () { return svg('0 0 50 56', sh(25, 52, 17, 2.6, .15) + P('M9 12H41V46Q41 50 25 50Q9 50 9 46Z', '#D9A870', S('#8F5F2A', 2)) + E(25, 12, 16, 5, '#E9C08E', S('#8F5F2A', 1.8)) + C(18, 28, 1.8, '#8F5F2A', ' opacity=".5"') + C(31, 36, 2.2, '#8F5F2A', ' opacity=".5"') + C(23, 42, 1.6, '#8F5F2A', ' opacity=".5"') + P('M13 18V44', '', S('#fff', 3, ' opacity=".4"'))); };
  A.lbBoat = function () { return svg('0 0 80 70', sh(40, 66, 30, 3, .16) + P('M38 6V46', '', S('#6B4A2A', 2.4)) + P('M40 8Q64 24 66 44H40Z', '#fff', S('#B8C4DA', 1.8)) + P('M36 14Q16 28 14 44H36Z', '#FFE3EC', S('#E8A0BC', 1.8)) + P('M6 46H74L66 60Q64 64 58 64H22Q16 64 14 60Z', '#E8434F', S('#A92336', 2)) + P('M12 52H68', '', S('#fff', 2.4, ' opacity=".5"')) + P('M38 6L50 10L38 14Z', '#2DBE7E')); };
  A.lbFloat = function () { return svg('0 0 70 60', P('M2 38Q12 30 22 38T42 38T62 38', '', S('#3D8BFD', 3.4)) + P('M2 46Q12 38 22 46T42 46T62 46', '', S('#9BD0FF', 3, ' opacity=".8"')) + C(32, 24, 11, '#E8434F', S('#A92336', 2)) + P('M26 20Q28 15 34 14', '', S('#fff', 3, ' opacity=".6"')) + P('M54 12V2M50 7L54 2L58 7', '', S('#2DBE7E', 3.2)));
  };
  A.lbSink = function () { return svg('0 0 70 60', P('M2 16Q12 8 22 16T42 16T62 16', '', S('#3D8BFD', 3.4)) + Rc(2, 22, 66, 34, 4, '#9BD0FF', ' opacity=".4"') + C(32, 46, 9, '#8F9BAE', S('#566074', 2)) + P('M54 28V42M50 38L54 44L58 38', '', S('#F5812A', 3.2)) + C(46, 26, 2, '#fff', ' opacity=".8"') + C(24, 34, 1.6, '#fff', ' opacity=".8"'));
  };
  A.lbClaw = function () { return svg('0 0 40 50', Rc(18, 0, 4, 20, 2, '#6B7285') + Rc(10, 16, 20, 8, 4, '#8A97B0', S('#566074', 1.6)) + '<g class="lb-arm l"><path d="M12 22Q4 32 10 42" fill="none" stroke="#6B7285" stroke-width="3.4" stroke-linecap="round"/></g><g class="lb-arm r"><path d="M28 22Q36 32 30 42" fill="none" stroke="#6B7285" stroke-width="3.4" stroke-linecap="round"/></g>'); };
  function pic(n) { return function () { return B.pics.draw(n, 'pic'); }; }
  // [مفتاح، رسمة، يطفو؟، نسبة الغمر للطافي، العرض بوحدات المشهد]
  var OB = {
    ball: [pic('ball'), true, .55, 34], duck: [pic('duck'), true, .45, 34], apple: [pic('apple'), true, .55, 30], leaf: [pic('leaf'), true, .12, 28], feather: [pic('feather'), true, .1, 30], balloon: [pic('balloon'), true, .3, 30],
    wood: [A.lbWood, true, .6, 46], cork: [A.lbCork, true, .45, 24], boat: [A.lbBoat, true, .45, 46],
    stone: [A.lbStone, false, 0, 34], coin: [A.lbCoin, false, 0, 22], key: [pic('key'), false, 0, 30], spoon: [A.lbSpoon, false, 0, 26], marble: [A.lbMarble, false, 0, 24], nail: [A.lbNail, false, 0, 22], button: [pic('button'), false, 0, 26]
  };
  A.lbIc = function (k) { return OB[k] ? OB[k][0]() : ''; };
  var POOL = [
    { f: ['ball', 'duck'], s: ['stone', 'marble'] },
    { f: ['ball', 'duck', 'apple', 'leaf', 'balloon'], s: ['stone', 'marble', 'key', 'coin'] },
    { f: ['apple', 'leaf', 'cork', 'wood', 'balloon', 'feather'], s: ['key', 'coin', 'spoon', 'nail', 'stone', 'button'] },
    { f: ['wood', 'boat', 'leaf', 'cork', 'feather', 'apple'], s: ['coin', 'nail', 'marble', 'stone', 'spoon', 'key'] },
    { f: ['wood', 'boat', 'leaf', 'cork', 'feather', 'apple', 'balloon'], s: ['coin', 'nail', 'marble', 'stone', 'spoon', 'key', 'button'] }
  ];
  var lastKeys = [];

  function bg() {
    var weed = '';
    [[62, 1], [84, 2], [186, 1], [168, 2]].forEach(function (w) { weed += '<g class="lb-weed" style="animation-delay:-' + w[1] * .7 + 's;transform-origin:' + w[0] + 'px 172px">' + P('M' + w[0] + ' 172Q' + (w[0] - 6) + ' 156 ' + w[0] + ' 142Q' + (w[0] + 6) + ' 128 ' + w[0] + ' 116', '', S('#3E9E5A', 5)) + '</g>'; });
    var pebbles = ''; for (var i = 0; i < 12; i++) pebbles += E(54 + i * 13.4, 176 + (i % 3), 5 + i % 3, 3, ['#D9BE8C', '#C9A877', '#E6CF9F'][i % 3]);
    return Rc(0, 0, W, H, 0, '#FFF3DC') + Rc(0, 0, W, 120, 0, '#FFE9C2', ' opacity=".6"') + Rc(0, 184, W, 16, 0, '#C99A5E') + P('M0 184H240', '', S('#8F5F2A', 2, ' opacity=".5"')) + weed +
      Rc(X0, 56, X1 - X0, 128, 10, '#E8F6FF', ' opacity=".55"') + Rc(X0, 170, X1 - X0, 14, 6, '#E3CD9C') + pebbles +
      Rc(X0 - 3, 52, X1 - X0 + 6, 134, 12, 'none', S('#9FC6E0', 4)) + P('M' + (X0 + 8) + ' 64V160', '', S('#fff', 4, ' opacity=".7"')) + Rc(X0 - 6, 50, X1 - X0 + 12, 6, 3, '#9FC6E0');
  }
  function waterSvg() {
    var d = 'M-20 5'; for (var j = 0; j < 12; j++) d += 'Q' + (-10 + j * 20) + ' ' + (j % 2 ? 9 : 1) + ' ' + (j * 20) + ' 5'; d += 'T' + (12 * 20) + ' 5V200H-20Z';
    return svg('0 0 160 90', '<path class="lb-wv" d="' + d + '" fill="rgba(70,160,235,.46)"/><path class="lb-wv lb-wv2" d="' + d + '" fill="rgba(40,120,210,.28)" transform="translate(0 5)"/>').replace('class="k-svg"', 'class="k-svg" style="overflow:hidden"');
  }

  /* ═════════ الجولة ═════════ */
  async function labRound(S2, L) {
    var pool = POOL[L - 1], n = [2, 2, 3, 3, 3][L - 1], keys = [];
    var fk = kit.shuffle(pool.f.filter(function (k) { return lastKeys.indexOf(k) < 0; })), sk = kit.shuffle(pool.s.filter(function (k) { return lastKeys.indexOf(k) < 0; }));
    if (fk.length < 2) fk = kit.shuffle(pool.f.slice()); if (sk.length < 2) sk = kit.shuffle(pool.s.slice());
    keys.push(fk[0], sk[0]); if (n > 2) keys.push(Math.random() < .5 ? fk[1] : sk[1]);
    keys = kit.shuffle(keys); lastKeys = keys.slice();
    S2.setSteps(keys.map(function (k) { return ic('lbIc', k); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('lab', null);
    var host = Pl.host(st, W, H, bg(), 'lb-host');
    var buddy = Pl.buddy(host, Pl.pickAnimal(), 10.5, 66, 17); buddy.el.style.zIndex = 3; K.popIn(buddy.el, 150); buddy.look(host, 2500);
    var water = host.put(waterSvg(), CX, (SURF + 200) / 2, X1 - X0, 'bare lb-water'); water.style.zIndex = 6; water.style.top = (SURF / H * 100) + '%'; water.style.height = ((H - SURF - 28) / H * 100) + '%'; water.style.translate = '-50% 0';
    var res = h('div', { class: 'lb-res' }); host.appendChild(res);
    var btnF = h('div', { class: 'kt-chip lb-btn', html: A.lbFloat() }, h('span', { class: 'lb-t', text: 'يطفو' })), btnS = h('div', { class: 'kt-chip lb-btn', html: A.lbSink() }, h('span', { class: 'lb-t', text: 'يغوص' }));
    btnF._f = true; btnS._f = false;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], o = OB[k], isF = o[1], w = o[3];
      S2.stepAt(i);
      var claw = host.put(A.lbClaw(), CX, 20, 22, 'bare lb-claw'); claw.style.zIndex = 5;
      var obj = host.put(o[0](), CX, 46 + w * .26, w, 'lb-obj'); obj.style.zIndex = 4; K.popIn(obj); K.popIn(claw);
      var arms = claw.querySelectorAll('.lb-arm');
      S2.setTray([btnF, btnS]); btnF.classList.remove('gone', 'right', 'dim'); btnS.classList.remove('gone', 'right', 'dim');
      var picked = null, answered = false, wrongs = 0;
      async function drop(guessF) {
        answered = true; S2.setTray([]);
        arms.forEach(function (a, j) { UI.anim(a, [{ transform: 'rotate(0)' }, { transform: 'rotate(' + (j ? 24 : -24) + 'deg)' }], { dur: 260, fill: 'forwards' }); });
        snd('tick'); await S2.sleep(260);
        var y0 = 46 + w * .26;
        await Pl.tween(S2, 520, function (kq) { host.move(obj, CX, y0 + (SURF - (isF ? w * .25 : w * .1) - y0) * kq * kq); });
        snd('splash'); UI.burst(S2.stage, kit.center(obj, S2.stage).x, kit.center(obj, S2.stage).y + 6, { n: 14, spread: 80, dur: 900, colors: ['#BFE3FF', '#FFFFFF', '#7FC0F2'] });
        var rip = h('div', { class: 'lb-rip' }); rip.style.left = (CX / W * 100) + '%'; rip.style.top = (SURF / H * 100) + '%'; host.appendChild(rip); UI.anim(rip, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }], { dur: 900, easing: 'ease-out' }).then(function () { rip.remove(); });
        if (isF) {
          var sub = o[2], eq = SURF - w * (.5 - sub) * (L >= 3 ? 1 : .9), dip = SURF + w * .32;
          await Pl.tween(S2, 420, function (kq) { host.move(obj, CX, SURF - w * .25 + (dip - SURF + w * .25) * kq); });
          await Pl.tween(S2, 700, function (kq, lin) { host.move(obj, CX, dip + (eq - dip) * kq - Math.sin(lin * Math.PI * 2) * 3); });
          obj.classList.add('lb-bob');
        } else {
          var by = BOT - w * .35, sx = 0; snd('bloop');
          for (var b = 0; b < 6; b++) (function (b) {
            var bu = h('div', { class: 'lb-bub' }); bu.style.left = (CX + (Math.random() - .5) * w * .8) / W * 100 + '%'; bu.style.top = (SURF + 8) / H * 100 + '%'; bu.style.width = (1.2 + Math.random() * 1.4) + '%'; host.appendChild(bu); bu.style.zIndex = 7;
            UI.anim(bu, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(-14px)', opacity: .9, offset: .3 }, { transform: 'translateY(-' + (28 + Math.random() * 20) + 'px)', opacity: 0 }], { dur: 1500 + b * 130, delay: 200 + b * 190, easing: 'ease-out', fill: 'backwards' }).then(function () { bu.remove(); });
          })(b);
          await Pl.tween(S2, 1500, function (kq, lin) { host.move(obj, CX + Math.sin(lin * 9) * 4 * (1 - lin), SURF + (by - SURF) * kq); obj.style.transform = 'rotate(' + Math.sin(lin * 7) * 18 * (1 - lin) + 'deg)'; });
          obj.style.transform = ''; snd('thud'); UI.anim(obj, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'scale(1)' }], { dur: 340, easing: UI.SPRING });
          for (var pf = 0; pf < 4; pf++) (function (pf) { var d = h('div', { class: 'lb-sand' }); d.style.left = (CX + (pf - 1.5) * 7) / W * 100 + '%'; d.style.top = (BOT + 4) / H * 100 + '%'; host.appendChild(d); d.style.zIndex = 7; UI.anim(d, [{ transform: 'translateY(0) scale(.6)', opacity: .7 }, { transform: 'translateY(-8px) scale(1.4)', opacity: 0 }], { dur: 600, fill: 'forwards' }).then(function () { d.remove(); }); })(pf);
        }
        var ok = guessF === isF;
        res.textContent = isF ? 'يطفو' : 'يغوص'; res.className = 'lb-res on ' + (isF ? 'f' : 's'); snd(ok ? 'chime' : 'sparkle', 3);
        if (ok) { Pl.glint(S2, obj, 8); S2.hearts(obj, 4); buddy.express('joy', 2200); buddy.act('cheer', 1400); }
        else { buddy.express('think', 1800); S2.errors++; }
        await S2.sleep(1500); if (S2.cur) S2.cur.finish();
      }
      await go(function () {
        return S2.task({ name: 'pick' + (i + 1),
          hint: async function (t) { var c = isF ? btnF : btnS; c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); },
          solve: async function () { await drop(isF); },
          setup: function () {
            [btnF, btnS].forEach(function (c) {
              c.classList.add('kt-grab'); c.style.touchAction = 'manipulation';
              c.onpointerdown = function () { if (answered) return; S2.touch(); c.classList.add('right'); drop(c._f); };
            });
          } });
      });
      res.className = 'lb-res';
      (function (o2, c2) { UI.anim(o2, [{ opacity: 1 }, { opacity: 0 }], { dur: 400, fill: 'forwards' }).then(function () { o2.remove(); }); UI.anim(c2, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { c2.remove(); }); })(obj, claw);
      await S2.sleep(420);
    }
    S2.setTray([]);
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1100 });
    S2.allDone();
  }

  Pl.make('lab', { cls: 'kt-lab', sleeper: 'duck', demoSteps: 2,
    round: async function (S2, L, i, demo) { return labRound(S2, demo ? 1 : L); }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.lab = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#FFF3DC"/><rect x="18" y="26" width="64" height="58" rx="8" fill="#E8F6FF" stroke="#9FC6E0" stroke-width="3"/><rect x="20" y="42" width="60" height="40" rx="5" fill="#5BA8E8" opacity=".55"/>' +
        '<path d="M20 42Q28 36 36 42T52 42T68 42T80 42" fill="none" stroke="#fff" stroke-width="2.4" opacity=".8"/><g transform="translate(24 28) scale(.34)">' + inner(B.pics.draw('ball', 'pic')) + '</g><g transform="translate(50 56) scale(.3)">' + inner(A.lbStone()) + '</g>' +
        '<circle cx="64" cy="64" r="2" fill="#fff" opacity=".8"/><circle cx="58" cy="52" r="1.6" fill="#fff" opacity=".8"/>';
    };
  }
})();
