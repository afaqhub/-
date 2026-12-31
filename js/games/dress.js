/* «ألبس حسب الطقس»: طقس اليوم يظهر حيّاً خلف الصديق (شمس مشرقة، مطر ينهمر، ثلج يتساقط، رياح تهبّ).
   يسحب الطفل الملابس المناسبة من الصينية ليلبسها صديقه: قبعة وشال ومعطف ومظلة وحذاء...
   وما لا يناسب الطقس يعود إلى الصينية بلطف. وحين يكتمل اللباس يخرج الصديق فرحاً إلى الطقس. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, art = K.art, inner = K.inner, clamp = K.clamp;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, sh = KA.sh, hl = KA.hl;
  var W = 200, H = 236;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ الملابس ═════════ */
  A.dsSunHat = function () { return svg('0 0 100 60', sh(50, 56, 40, 3, .14) + E(50, 40, 48, 14, '#F6D58A', S('#C99A3A', 1.6)) + P('M26 40Q26 8 50 8Q74 8 74 40Z', '#F6D58A', S('#C99A3A', 1.6)) + Rc(26, 28, 48, 9, 3, '#E8434F') + P('M30 16Q40 10 52 12', '', S('#fff', 3, ' opacity=".5"'))); };
  A.dsBeanie = function () { return svg('0 0 100 70', sh(50, 66, 36, 3, .14) + P('M16 56Q12 14 50 12Q88 14 84 56Z', '#E8434F', S('#A92336', 1.6)) + P('M26 50Q24 24 40 18M60 18Q76 24 74 50', '', S('#C22C3D', 2.4, ' opacity=".6"')) + Rc(12, 46, 76, 16, 7, '#FFF', S('#C9D2E6', 1.6)) + P('M18 54H82', '', S('#E8434F', 3, ' stroke-dasharray="5 5"')) + C(50, 10, 9, '#fff', S('#C9D2E6', 1.4))); };
  A.dsGlasses = function () { return svg('0 0 100 40', C(28, 22, 17, '#2B2F3A', S('#111', 1.6)) + C(72, 22, 17, '#2B2F3A', S('#111', 1.6)) + P('M45 20Q50 14 55 20', '', S('#111', 3.4)) + P('M11 18L2 14M89 18L98 14', '', S('#111', 3)) + P('M20 14Q26 10 32 14', '', S('#fff', 3, ' opacity=".6"')) + P('M64 14Q70 10 76 14', '', S('#fff', 3, ' opacity=".6"'))); };
  A.dsScarf = function () { return svg('0 0 100 80', sh(50, 76, 36, 3, .12) + P('M8 14Q50 38 92 14V34Q50 58 8 34Z', '#F2658E', S('#C23C69', 1.6)) + P('M60 40L76 74L62 78L50 46Z', '#F2658E', S('#C23C69', 1.6)) + P('M14 22Q50 44 86 22M14 28Q50 50 86 28', '', S('#fff', 2.6, ' opacity=".5"')) + P('M62 56L70 70M58 50L66 66', '', S('#fff', 2.4, ' opacity=".5"'))); };
  function coat(c, hood) {
    var d = K.mixHex(c, '#000000', .25);
    return svg('0 0 100 90', sh(50, 86, 34, 3, .14) + (hood ? P('M30 10Q50 -4 70 10L66 22Q50 14 34 22Z', K.mixHex(c, '#ffffff', .15), S(d, 1.6)) : '') + P('M30 10L6 26L8 72L24 74L28 86H72L76 74L92 72L94 26L70 10Q50 22 30 10Z', c, S(d, 1.8)) + P('M50 18V86', '', S(d, 2)) + Rc(32, 56, 16, 14, 3, d, ' opacity=".35"') + Rc(52, 56, 16, 14, 3, d, ' opacity=".35"') + C(50, 30, 2.6, '#FFD34E') + C(50, 44, 2.6, '#FFD34E') + P('M14 34L16 66', '', S('#fff', 3, ' opacity=".35"')));
  }
  A.dsCoat = function () { return coat('#3D8BFD'); }; A.dsRain = function () { return coat('#FFD34E', true); }; A.dsJacket = function () { return coat('#2DBE7E', true); };
  A.dsTee = function () { return svg('0 0 100 70', sh(50, 66, 30, 3, .12) + P('M30 6L8 20L18 36L30 30V64H70V30L82 36L92 20L70 6Q50 18 30 6Z', '#FFB02E', S('#C98010', 1.6)) + P('M38 10Q50 22 62 10', '', S('#C98010', 2)) + C(50, 44, 8, '#fff', ' opacity=".8"')); };
  A.dsShorts = function () { return svg('0 0 100 60', sh(50, 56, 32, 3, .12) + P('M22 8H78L84 50H56L50 24L44 50H16Z', '#4F7FE0', S('#2C4C9E', 1.6)) + P('M22 14H78', '', S('#2C4C9E', 2.4)) + C(50, 18, 2.4, '#FFD34E')); };
  A.dsBoots = function () { return svg('0 0 100 60', sh(50, 56, 40, 3, .14) + P('M10 4H40V34Q40 44 52 46V54H10Z', '#3D8BFD', S('#2467C4', 1.6)) + P('M60 4H90V54H48V46Q60 44 60 34Z', '#3D8BFD', S('#2467C4', 1.6)) + Rc(8, 4, 34, 8, 3, '#FFD34E') + Rc(58, 4, 34, 8, 3, '#FFD34E') + P('M14 20L16 44M64 20L66 44', '', S('#fff', 3, ' opacity=".4"'))); };
  A.dsSandals = function () { return svg('0 0 100 40', sh(50, 36, 38, 2.6, .12) + Rc(8, 24, 34, 9, 4.5, '#C98B45', S('#8F5A2A', 1.4)) + Rc(58, 24, 34, 9, 4.5, '#C98B45', S('#8F5A2A', 1.4)) + P('M14 24Q24 6 36 24M64 24Q74 6 86 24', '', S('#F2658E', 4))); };
  A.dsGlove = function () { return svg('0 0 80 100', sh(40, 94, 24, 3, .12) + Rc(18, 54, 44, 34, 8, '#E8434F', S('#A92336', 1.6)) + P('M22 58V22Q22 14 28 14T34 22V50M36 50V10Q36 2 42 2T48 10V50M50 50V16Q50 8 56 8T62 16V52', '#E8434F', S('#A92336', 1.4)) + Rc(18, 80, 44, 10, 3, '#fff', S('#C9D2E6', 1.2)) + P('M16 66Q4 62 6 50Q8 44 14 48L22 60Z', '#E8434F', S('#A92336', 1.4))); };
  A.dsUmb = function () { return svg('0 0 100 100', P('M50 40V84Q50 96 40 94', '', S('#6B7285', 3.4)) + P('M4 46Q50 -14 96 46Q80 38 66 46Q50 36 34 46Q20 38 4 46Z', '#E8434F', S('#A92336', 1.8)) + P('M50 6V40M26 22L34 44M74 22L66 44', '', S('#A92336', 1.4, ' opacity=".6"')) + P('M18 30Q30 16 44 12', '', S('#fff', 3, ' opacity=".45"')) + C(50, 6, 2.4, '#6B7285')); };
  A.dsHanger = function () { return svg('0 0 100 100', P('M50 30Q50 20 56 18Q64 16 62 8Q60 2 52 4', '', S('#8A97B0', 4)) + P('M50 30L10 62Q6 68 14 68H86Q94 68 90 62Z', '', S('#8A97B0', 4.4)) + C(50, 30, 3, '#8A97B0')); };
  A.dsTherm = function (f, col) {
    return svg('0 0 40 110', Rc(14, 6, 12, 74, 6, '#fff', S('#9AA6BC', 2)) + C(20, 90, 14, col, S('#9AA6BC', 2)) + Rc(17, 80 - 70 * f, 6, 10 + 70 * f, 3, col) + P('M30 22H34M30 40H34M30 58H34', '', S('#9AA6BC', 2)) + C(15, 88, 4, '#fff', ' opacity=".5"'));
  };

  /* مواضع الملابس على الصديق: x,y مركز العنصر، w عرضه — كنسب مئوية من عرض الشخصية (الرأس مربع) */
  var SLOT = {
    dsSunHat: { x: 50, y: 4, w: 78, z: 6 }, dsBeanie: { x: 50, y: 6, w: 66, z: 6 }, dsGlasses: { x: 50, y: 44, w: 50, z: 7 },
    dsScarf: { x: 50, y: 82, w: 48, z: 7 }, dsCoat: { x: 50, y: 98, w: 62, z: 5 }, dsRain: { x: 50, y: 97, w: 64, z: 5 }, dsJacket: { x: 50, y: 97, w: 64, z: 5 },
    dsTee: { x: 50, y: 98, w: 54, z: 5 }, dsShorts: { x: 50, y: 110, w: 38, z: 4 }, dsBoots: { x: 50, y: 112, w: 38, z: 4 }, dsSandals: { x: 50, y: 116, w: 38, z: 4 },
    dsGloves: { x: 50, y: 103, w: 20, z: 5 }, dsUmb: { x: 91, y: 70, w: 68, z: 8 }
  };
  var SUN = ['dsSunHat', 'dsGlasses', 'dsTee', 'dsShorts', 'dsSandals'], RAIN = ['dsRain', 'dsBoots', 'dsUmb'], SNOW = ['dsCoat', 'dsScarf', 'dsGloves', 'dsBeanie', 'dsBoots'], WIND = ['dsJacket', 'dsScarf', 'dsBeanie', 'dsBoots'];
  var WEATHER = {
    sun: { good: SUN, bad: ['dsCoat', 'dsScarf', 'dsGloves', 'dsBeanie', 'dsUmb'], t: [.9, '#E8434F'], sky: ['#6EC6FF', '#CDEFFF'], ground: '#9BD66E', gd: '#79B94E' },
    rain: { good: RAIN, bad: ['dsGlasses', 'dsShorts', 'dsSandals', 'dsSunHat', 'dsGloves'], t: [.5, '#7A8FD0'], sky: ['#8E9DB4', '#C7D1DE'], ground: '#6FB46A', gd: '#5A9A56' },
    snow: { good: SNOW, bad: ['dsShorts', 'dsSandals', 'dsGlasses', 'dsSunHat', 'dsTee'], t: [.12, '#3D8BFD'], sky: ['#B8CCE4', '#EAF2FA'], ground: '#F7FBFF', gd: '#D9E6F2' },
    wind: { good: WIND, bad: ['dsUmb', 'dsSunHat', 'dsShorts', 'dsSandals', 'dsGlasses'], t: [.38, '#4FB8D8'], sky: ['#7CCBF0', '#D6F0FF'], ground: '#9BD66E', gd: '#79B94E' }
  };

  function scene(kind) {
    var Wt = WEATHER[kind], g = '';
    g += '<defs><linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + Wt.sky[0] + '"/><stop offset="1" stop-color="' + Wt.sky[1] + '"/></linearGradient></defs>' + Rc(0, 0, W, H, 0, 'url(#dsk)');
    if (kind === 'sun') {
      var rays = ''; for (var i = 0; i < 12; i++) rays += P('M0 -34L4 -48L-4 -48Z', '#FFE46B', ' transform="rotate(' + i * 30 + ')"');
      g += '<g transform="translate(160 44)"><g class="ds-rays">' + rays + '</g>' + C(0, 0, 26, '#FFE46B', ' opacity=".3"') + C(0, 0, 20, '#FFD21F') + C(-6, -6, 6, '#fff', ' opacity=".5"') + '</g>';
    } else {
      var dark = kind === 'rain' ? '#9AA6BA' : '#fff';
      g += '<g class="ds-cl1">' + E(50, 36, 34, 12, dark) + E(38, 28, 18, 12, dark) + E(66, 26, 20, 14, dark) + '</g><g class="ds-cl2">' + E(150, 52, 30, 10, dark, ' opacity=".9"') + E(140, 46, 16, 10, dark, ' opacity=".9"') + E(162, 44, 16, 11, dark, ' opacity=".9"') + '</g>';
    }
    g += P('M0 170Q40 146 90 160T200 154V180H0Z', Wt.gd, ' opacity=".8"') + Rc(0, 176, W, 60, 0, Wt.ground) + P('M0 176H200', '', S(Wt.gd, 2, ' opacity=".5"'));
    if (kind === 'rain') for (var p = 0; p < 3; p++) g += '<g class="ds-pud" style="transform-origin:' + (30 + p * 70) + 'px ' + (206 + p * 8) + 'px">' + E(30 + p * 70, 206 + p * 8, 20, 5, '#7FA6D6', ' opacity=".7"') + '</g>';
    if (kind === 'snow') g += P('M0 176Q30 168 60 176T130 176T200 174V182H0Z', '#fff');
    if (kind === 'wind') g += '<g class="ds-tree" style="transform-origin:26px 178px">' + Rc(22, 120, 8, 58, 3, '#8F5A2A') + C(26, 112, 24, '#58B84A', S('#2E8A34', 1.6)) + C(14, 124, 14, '#6BCB5C') + C(40, 122, 14, '#4FAE44') + '</g>';
    return g;
  }
  function weatherFx(host, kind) {
    var fx = h('div', { class: 'ds-fx ds-' + kind }); host.appendChild(fx);
    if (kind === 'rain') { fx.innerHTML = '<i class="ds-r1"></i><i class="ds-r2"></i>'; }
    if (kind === 'snow') { var s = ''; for (var i = 0; i < 28; i++) s += '<b style="left:' + rand(0, 100).toFixed(1) + '%;width:' + rand(1.4, 3.2).toFixed(1) + '%;animation-duration:' + rand(5, 10).toFixed(1) + 's;animation-delay:-' + rand(0, 9).toFixed(1) + 's"></b>'; fx.innerHTML = s; }
    if (kind === 'wind') {
      var w = ''; for (var j = 0; j < 6; j++) w += '<u style="top:' + (14 + j * 12) + '%;animation-delay:-' + (j * .5).toFixed(1) + 's;width:' + (22 + (j % 3) * 8) + '%"></u>';
      for (var k = 0; k < 5; k++) w += '<s style="top:' + rand(20, 70).toFixed(0) + '%;animation-delay:-' + (k * 1.1).toFixed(1) + 's;background:' + ['#E8A23A', '#7ABF4D', '#D9742A'][k % 3] + '"></s>';
      fx.innerHTML = w;
    }
    return fx;
  }

  /* ═════════ الجولة ═════════ */
  var lastWeather = '', plan = [];
  function nextWeather(i) {
    if (i === 0 || !plan.length) { plan = kit.shuffle(['sun', 'rain', 'snow', 'wind']); plan.push(kit.pick(['sun', 'rain', 'snow', 'wind'].filter(function (k) { return k !== plan[3]; }))); }
    return plan[i % 5];
  }
  async function dressRound(S2, L, kind) {
    var Wt = WEATHER[kind], nNeed = Math.min([2, 3, 3, 4, 4][L - 1], Wt.good.length), nBad = [1, 2, 2, 2, 3][L - 1];
    var need = kit.shuffle(Wt.good.slice()).slice(0, nNeed), bad = kit.shuffle(Wt.bad.slice()).slice(0, nBad);
    S2.setSteps(need.map(function () { return ic('dsHanger'); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('dress', null);
    var host = Pl.host(st, W, H, scene(kind), 'ds-k-' + kind);
    var fx = weatherFx(host, kind); fx.style.zIndex = 9;
    var therm = host.put(A.dsTherm(Wt.t[0], Wt.t[1]), 22, 78, 16, 'bare'); therm.style.zIndex = 3;
    var animal = Pl.pickAnimal(), buddy = Pl.buddy(host, animal, 50, 51.7, 50); buddy.el.style.zIndex = 4; K.popIn(buddy.el);
    buddy.look(host, 3000);
    var chips = kit.shuffle(need.concat(bad)).map(function (k) { var e = h('div', { class: 'kt-chip', html: k === 'dsGloves' ? A.dsGlove() : art(k) }); e._k = k; e._good = need.indexOf(k) >= 0; return e; });
    S2.setTray(chips);
    var worn = 0;
    function wear(chip, quick) {
      if (chip._used) return false; chip._used = true; chip.classList.add('gone'); chip.style.transform = '';
      var sl = SLOT[chip._k], rg = buddy.rg, els = [];
      (chip._k === 'dsGloves' ? [[22, 'l'], [78, 'r']] : [[sl.x, '']]).forEach(function (p) {
        var o = h('div', { class: 'ds-on ds-on-' + chip._k, html: chip._k === 'dsGloves' ? A.dsGlove() : art(chip._k) });
        o.style.left = p[0] + '%'; o.style.top = sl.y + '%'; o.style.width = sl.w + '%'; o.style.zIndex = sl.z; rg.appendChild(o); els.push(o);
      });
      var a = kit.center(chip, S2.stage);
      els.forEach(function (o) {
        var b = kit.center(o, S2.stage), dx = a.x - b.x, dy = a.y - b.y;
        UI.anim(o, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.w / Math.max(1, b.w)) + ')', opacity: 1 }, { transform: 'translate(' + dx * .35 + 'px,' + (dy * .35 - 30) + 'px) scale(1.2)', offset: .55 }, { transform: 'none' }], { dur: quick ? 420 : 560, easing: 'ease-in-out', fill: 'backwards' });
      });
      snd('plop'); S2.sleep(500).then(function () { snd('chime', worn); Pl.glint(S2, buddy.el, 5); buddy.act('hop', 600); });
      var d = S2.dots && S2.dots[worn]; worn++; if (d) { d.classList.add('done'); d.classList.remove('on'); }
      if (worn >= need.length && S2.cur) { var t = S2.cur; S2.sleep(900).then(function () { t.finish(); }); }
      return true;
    }
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: 'dress',
        hint: async function (t) { var c = chips.filter(function (c) { return !c._used && c._good; })[0]; if (c) await S2.hint.drag(t, c, buddy.el); },
        solve: async function () { var c; while ((c = chips.filter(function (c) { return !c._used && c._good; })[0])) { await K.flyTo(S2, c, buddy.el, { scale: .6 }); wear(c, true); await S2.sleep(320); } },
        setup: function () {
          chips.forEach(function (chip) {
            K.bindDrag(S2, chip, {
              drop: function (el, x, y) {
                if (!K.hit(buddy.el, x, y, 36)) return false;
                if (!el._good) { K.oops(S2, null, false); buddy.express('think', 1400); return false; }
                wear(el); return true;
              },
              tap: function (el) { if (!el._good) { K.oops(S2, el, true); buddy.express('think', 1200); return; } K.flyTo(S2, el, buddy.el, { scale: .6 }).then(function () { wear(el, true); }); }
            });
          });
        } });
    });
    S2.setTray([]);
    // يخرج الصديق إلى الطقس
    buddy.express('joy', 3200); buddy.act('walk', 1600);
    await UI.anim(buddy.el, [{ transform: 'translateX(0)' }, { transform: 'translateX(-14%)' }, { transform: 'translateX(14%)' }, { transform: 'translateX(0)' }], { dur: 1600, easing: 'ease-in-out' });
    if (kind === 'rain') { snd('splash'); host.querySelectorAll('.ds-pud').forEach(function (p) { UI.anim(p, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { dur: 700 }); }); }
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1300 });
    S2.allDone();
  }

  Pl.make('dress', { cls: 'kt-dress', sleeper: 'duck', demoSteps: 1,
    round: async function (S2, L, i, demo) {
      var k = B.__force && B.__force.dress ? B.__force.dress : demo ? 'rain' : nextWeather(i);
      return dressRound(S2, demo ? 1 : L, k);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.dress = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#CFEAFB"/><circle cx="76" cy="24" r="11" fill="#FFD21F"/><path d="M14 40Q22 30 34 34Q40 24 52 32Q62 30 60 42Z" fill="#fff"/>' +
        '<g transform="translate(24 36) scale(.34)">' + inner(A.dsUmb()) + '</g><g transform="translate(40 52) scale(.36)">' + inner(A.dsBoots()) + '</g><g transform="translate(54 40) scale(.3)">' + inner(A.dsBeanie()) + '</g>' +
        '<path d="M16 62l2 6M26 58l2 6M60 62l2 6" stroke="#5BA8E8" stroke-width="2" stroke-linecap="round"/>';
    };
  }
})();
