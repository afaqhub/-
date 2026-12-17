/* «مصنع الألوان»: سير ناقل يحمل الأشياء من القادوس إلى مصباح الفرز، فيقف السير ويسحب الطفل القطعة إلى السلّة المناسبة.
   أربع جولات بمعايير مختلفة: اللون، الشكل، الحجم، والنوع (طعام أو ألعاب). كلّ قطعة تقعد في سلّتها فتمتلئ السلال أمام عينيه. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 200, PX = 120, BY = 88;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ أشكال الألعاب ═════════ */
  A.fcBall = function (col) {
    var d = K.mixHex(col, '#000000', .3), l = K.mixHex(col, '#ffffff', .55);
    return svg('0 0 60 60', '<ellipse cx="30" cy="55" rx="17" ry="3.4" fill="#000" opacity=".16"/>' + C(30, 30, 23, col, S(d, 1.8)) + P('M14 30Q16 16 30 12', '', S(l, 4, ' opacity=".7"')) + C(38, 40, 8, d, ' opacity=".12"'));
  };
  A.fcCube = function (col) {
    var d = K.mixHex(col, '#000000', .3), l = K.mixHex(col, '#ffffff', .5);
    return svg('0 0 60 60', '<ellipse cx="30" cy="55" rx="19" ry="3.4" fill="#000" opacity=".16"/>' + Rc(9, 9, 42, 42, 9, col, S(d, 1.8)) + Rc(13, 12, 34, 10, 5, l, ' opacity=".6"') + P('M14 46H46', '', S(d, 2, ' opacity=".3"')));
  };
  A.fcCone = function (col) {
    var d = K.mixHex(col, '#000000', .3), l = K.mixHex(col, '#ffffff', .5);
    return svg('0 0 60 60', '<ellipse cx="30" cy="55" rx="21" ry="3.4" fill="#000" opacity=".16"/>' + P('M30 7L54 50H6Z', col, S(d, 1.8)) + P('M30 14L19 38', '', S(l, 4, ' opacity=".7"')) + P('M12 44H48', '', S(d, 2, ' opacity=".25"')));
  };
  var TOY = { ball: 'fcBall', cube: 'fcCube', cone: 'fcCone' };
  function toySvg(type, col) { return A[TOY[type]](col); }
  A.fcIc = function (arg) {
    var a = String(arg || 'ball|#E8434F').split('|');
    if (a[0] === 'pic') return B.pics.draw(a[1], 'pic');
    return toySvg(a[0], a[1]);
  };
  /* بطاقة السلّة: ما يدلّ على نوع ما يُلقى فيها */
  function labelSvg(crit, key, col) {
    if (crit === 'color') return svg('0 0 60 60', C(30, 30, 22, col, S(K.mixHex(col, '#000000', .3), 2)) + P('M16 28Q18 16 30 13', '', S('#fff', 4, ' opacity=".6"')));
    if (crit === 'shape') {
      var g = '#5A6478';
      return svg('0 0 60 60', key === 'ball' ? C(30, 30, 21, g) : key === 'cube' ? Rc(10, 10, 40, 40, 8, g) : P('M30 8L53 50H7Z', g, S(g, 3)));
    }
    if (crit === 'size') return svg('0 0 60 60', key === 'big' ? C(30, 30, 25, '#6B8FB8', S('#3E5F77', 2)) : C(30, 30, 10, '#6B8FB8', S('#3E5F77', 2)));
    return key === 'food' ? B.pics.draw('apple', 'pic') : B.pics.draw('ball', 'pic');
  }
  A.fcBin = function (col) {
    var d = K.mixHex(col, '#000000', .3), l = K.mixHex(col, '#ffffff', .4);
    return svg('0 0 100 80', '<ellipse cx="50" cy="76" rx="42" ry="4" fill="#000" opacity=".16"/>' + P('M6 22H94L86 72Q85 77 79 77H21Q15 77 14 72Z', col, S(d, 2)) + P('M10 34H90', '', S(d, 2, ' opacity=".3"')) + Rc(2, 14, 96, 12, 5, l, S(d, 2)) + Rc(4, 15, 92, 4, 2, '#fff', ' opacity=".45"') + Rc(26, 38, 48, 32, 7, '#fff', S(d, 1.6)));
  };
  A.fcLamp = function () {
    return svg('0 0 60 50', Rc(27, 0, 6, 12, 2, '#6B7285') + P('M10 44Q10 14 30 12Q50 14 50 44Z', '#F5A623', S('#B8730A', 1.8)) + Rc(8, 42, 44, 6, 3, '#6B7285') + P('M17 38Q18 24 28 19', '', S('#fff', 3, ' opacity=".5"')));
  };
  A.fcHopper = function () {
    return svg('0 0 70 90', '<ellipse cx="35" cy="86" rx="28" ry="3.4" fill="#000" opacity=".14"/>' + Rc(8, 32, 54, 46, 8, '#3D8BFD', S('#1F5BB0', 2)) + P('M2 8H68L50 36H20Z', '#6FB1FF', S('#1F5BB0', 2)) + P('M12 12H58', '', S('#fff', 3, ' opacity=".5"')) + Rc(26, 70, 18, 14, 3, '#1F5BB0') + C(22, 54, 7, '#FFD34E', S('#B8860B', 1.6)) + C(44, 54, 5, '#fff', S('#1F5BB0', 1.4)) + P('M18 62H48', '', S('#fff', 2.6, ' opacity=".4"')));
  };
  A.fcGear = function (col) {
    var t = ''; for (var i = 0; i < 8; i++) t += Rc(-3, -17, 6, 8, 1.5, col, ' transform="rotate(' + i * 45 + ')"');
    return svg('-20 -20 40 40', t + C(0, 0, 13, col) + C(0, 0, 5, '#fff', ' opacity=".7"'));
  };

  /* ═════════ المصنع ═════════ */
  function bgFactory() {
    var bricks = ''; for (var r = 0; r < 6; r++) for (var c = 0; c < 9; c++) bricks += Rc(c * 28 + (r % 2 ? -14 : 0) + 1, r * 14 + 2, 26, 12, 2, '#fff', ' opacity=".18"');
    var tread = ''; for (var i = -2; i < 26; i++) tread += Rc(i * 10, BY + 3, 3, 7, 1, '#2D3748', ' opacity=".7"');
    return Rc(0, 0, W, 122, 0, '#CFEFE0') + bricks + Rc(0, 114, W, 8, 0, '#9FC9B6') + Rc(0, 122, W, 78, 0, '#E3D2B2') + P('M0 122H240', '', S('#B79F78', 2, ' opacity=".5"')) +
      '<g class="fc-tread-g">' + Rc(-20, BY, W + 40, 14, 6, '#4A5568', S('#2D3748', 1.4)) + '<g class="fc-tread">' + tread + '</g></g>' + Rc(0, BY - 1, W, 3, 1, '#718096') +
      Rc(36, BY + 14, 6, 22, 2, '#718096') + Rc(118, BY + 14, 6, 22, 2, '#718096') + Rc(198, BY + 14, 6, 22, 2, '#718096') + C(8, BY + 7, 9, '#718096', S('#2D3748', 1.4)) + C(232, BY + 7, 9, '#718096', S('#2D3748', 1.4)) +
      Rc(14, 12, 40, 26, 4, '#fff', S('#9FC9B6', 2)) + P('M34 12V38M14 25H54', '', S('#9FC9B6', 1.6)) + Rc(80, 8, 80, 8, 4, '#9FC9B6') + P('M80 12H160', '', S('#7FB39B', 2, ' opacity=".6"'));
  }
  function gearsHtml(host) {
    var g1 = host.put(A.fcGear('#8FA3BD'), 60, 52, 24, 'bare fc-gear'), g2 = host.put(A.fcGear('#F5A623'), 80, 40, 16, 'bare fc-gear fc-rev'); g1.style.zIndex = g2.style.zIndex = 1;
  }

  /* ═════════ تعريف الجولات ═════════ */
  var COLS = { red: '#E8434F', yellow: '#FFC81E', blue: '#3D8BFD', green: '#2DBE7E', orange: '#F5812A', purple: '#8E5CF0' };
  var FOOD = ['apple', 'banana', 'carrot', 'milk'], TOYS = ['ball', 'car', 'bear', 'duck', 'rocket', 'balloon'];
  function roundDef(crit, L) {
    var n = [4, 5, 6, 7, 8][L - 1], bins = [], items = [], i;
    if (crit === 'color') {
      var nb = [2, 2, 3, 3, 4][L - 1], keys = kit.shuffle(Object.keys(COLS)).slice(0, nb), shapes = L < 3 ? ['ball'] : ['ball', 'cube', 'cone'];
      bins = keys.map(function (k) { return { key: k, col: COLS[k], label: labelSvg('color', k, COLS[k]), body: COLS[k] }; });
      for (i = 0; i < n; i++) { var k = keys[i % nb]; items.push({ type: kit.pick(shapes), col: COLS[k], bin: k, ic: kit.pick(shapes) }); }
    } else if (crit === 'shape') {
      var nb2 = [2, 3, 3, 3, 3][L - 1], ks = kit.shuffle(['ball', 'cube', 'cone']).slice(0, nb2), pal = kit.shuffle(Object.keys(COLS)).map(function (c) { return COLS[c]; });
      bins = ks.map(function (k) { return { key: k, label: labelSvg('shape', k), body: '#C9A06A' }; });
      for (i = 0; i < n; i++) items.push({ type: ks[i % nb2], col: L < 2 ? pal[0] : pal[i % pal.length], bin: ks[i % nb2] });
    } else if (crit === 'size') {
      bins = [{ key: 'big', label: labelSvg('size', 'big'), body: '#C9A06A' }, { key: 'small', label: labelSvg('size', 'small'), body: '#C9A06A' }];
      var pal2 = kit.shuffle(Object.keys(COLS)).map(function (c) { return COLS[c]; });
      for (i = 0; i < n; i++) { var big = i % 2 === 0; items.push({ type: L < 3 ? 'ball' : kit.pick(['ball', 'cube']), col: L < 3 ? pal2[0] : pal2[i % pal2.length], size: big ? 1 : .5, bin: big ? 'big' : 'small' }); }
    } else {
      bins = [{ key: 'food', label: labelSvg('cat', 'food'), body: '#E6A24C' }, { key: 'toy', label: labelSvg('cat', 'toy'), body: '#6FA8E8' }];
      var fo = kit.shuffle(FOOD.slice()), to = kit.shuffle(TOYS.slice());
      for (i = 0; i < n; i++) { var food = i % 2 === 0; items.push({ type: 'pic', pic: food ? fo[(i >> 1) % fo.length] : to[(i >> 1) % to.length], bin: food ? 'food' : 'toy' }); }
    }
    items = kit.shuffle(items);
    for (i = 1; i < items.length; i++) if (i > 1 && items[i].bin === items[i - 1].bin && items[i].bin === items[i - 2].bin) { var j = items.findIndex(function (x, q) { return q > i && x.bin !== items[i].bin; }); if (j > 0) { var t = items[i]; items[i] = items[j]; items[j] = t; } }
    return { bins: bins, items: items };
  }
  function itemHtml(it) { return it.type === 'pic' ? B.pics.draw(it.pic, 'pic') : toySvg(it.type, it.col); }
  function itemIcon(it) { return it.type === 'pic' ? 'pic|' + it.pic : it.type + '|' + it.col; }

  /* ═════════ الجولة ═════════ */
  async function beltRound(S2, L, crit) {
    var D = roundDef(crit, L), N = D.items.length, nb = D.bins.length;
    S2.setSteps(D.items.map(function (it) { return ic('fcIc', itemIcon(it)); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('belt', null);
    var host = Pl.host(st, W, H, bgFactory(), 'fc-host');
    gearsHtml(host);
    var hop = host.put(A.fcHopper(), 206, 56, 34, 'bare'); hop.style.zIndex = 2;
    var lamp = host.put(A.fcLamp(), PX, 22, 24, 'bare'); lamp.style.zIndex = 2;
    var beam = host.put('', PX, 62, 40, 'fc-beam'); beam.style.height = (70 / H * 100) + '%'; beam.style.zIndex = 1;
    var buddy = Pl.buddy(host, Pl.pickAnimal(), 11, 36, 16); buddy.el.style.zIndex = 2; K.popIn(buddy.el, 200); buddy.look(host, 3000);
    // السلال
    var bw = nb <= 2 ? 64 : nb === 3 ? 58 : 50, bins = D.bins.map(function (b, i) {
      var cx = (i + .5) * (W / nb), el = host.put(A.fcBin(b.body), cx, 160, bw, 'fc-bin bare'); el.style.zIndex = 3;
      var lab = h('div', { class: 'fc-lab', html: b.label }); el.appendChild(lab);
      K.popIn(el, 120 + i * 120);
      return { b: b, el: el, cx: cx, n: 0 };
    });
    var cur = null;
    function binOf(key) { return bins.filter(function (x) { return x.b.key === key; })[0]; }
    function binAt(x, y) { var best = null; bins.forEach(function (b) { if (K.hit(b.el, x, y, 24)) best = b; }); return best; }
    function setRun(on) { host.classList.toggle('fc-run', !!on); }
    // وضع قطعة في سلّتها (مصغّرة تبرز فوق الحافة)
    function drop(it, el, bin, quick) {
      var a = kit.center(el, S2.stage), tgt = bin.el.querySelector('.fc-lab') || bin.el, b = kit.center(bin.el, S2.stage);
      var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform || ''), tx = m ? +m[1] : 0, ty = m ? +m[2] : 0;
      var nx = tx + (b.x - a.x), ny = ty + (b.y - a.y - b.h * .2);
      el.classList.remove('kt-drag'); el._lock = true; el.classList.add('fc-fly');
      UI.anim(el, [{ transform: el.style.transform || 'none' }, { transform: 'translate(' + nx + 'px,' + (ny - 22) + 'px) scale(.6)', offset: .6 }, { transform: 'translate(' + nx + 'px,' + ny + 'px) scale(.42)' }], { dur: quick ? 300 : 380, easing: 'ease-in', fill: 'forwards' }).then(function () {
        el.remove();
        var k = bin.n++, row = Math.floor(k / 4), col = k % 4, cnt = Math.min(4, bin.n - row * 4 + (row ? 0 : 0));
        var mini = h('div', { class: 'fc-mini', html: itemHtml(it) });
        mini.style.left = (50 + (col - 1.5) * 21) + '%'; mini.style.top = (4 - row * 16) + '%'; mini.style.width = (it.size ? 26 * it.size + 12 : 34) + '%'; mini.style.zIndex = 2;
        bin.el.appendChild(mini);
        UI.anim(mini, [{ transform: 'translateY(-8px) scale(.4)' }, { transform: 'none' }], { dur: 300, easing: UI.SPRING });
        snd('plop'); UI.anim(bin.el, [{ transform: 'scale(1)' }, { transform: 'scale(1.07,.93)' }, { transform: 'scale(1)' }], { dur: 340, easing: UI.SPRING });
        Pl.glint(S2, bin.el, 5); snd('chime', bin.n);
      });
    }
    S2.stepAt(0);
    for (var i = 0; i < N; i++) {
      var it = D.items[i], bin = binOf(it.bin), el = h('div', { class: 'fc-it', html: '<div class="fc-art">' + itemHtml(it) + '</div>' });
      el.firstChild.style.width = (it.size ? it.size * 100 : 100) + '%';
      el.style.left = (206 / W * 100) + '%'; el.style.top = (40 / H * 100) + '%'; el.style.width = (34 / W * 100) + '%'; el.style.zIndex = 5; host.appendChild(el);
      // يسقط من القادوس ويسير على السير إلى مصباح الفرز
      snd('plop'); await Pl.tween(S2, 380, function (k) { el.style.top = ((40 + (BY - 17 - 40) * k * k) / H * 100) + '%'; });
      UI.anim(el, [{ transform: 'scale(1.1,.9)' }, { transform: 'none' }], { dur: 240 });
      setRun(true); var bl = S2.loop('belt');
      await Pl.tween(S2, 1500, function (k) { el.style.left = ((206 + (PX - 206) * k) / W * 100) + '%'; });
      bl.stop(); setRun(false); snd('tick');
      el.classList.add('fc-pick'); el.style.width = (56 / W * 100) + '%'; el.style.top = ((BY - 30) / H * 100) + '%'; beam.classList.add('on'); snd('pop');
      var wrongs = 0, over = null; host._cur = { bin: bin, el: el, bins: bins };
      await go(function () {
        return S2.task({ name: 'sort' + (i + 1),
          hint: async function (t) { bin.el.classList.add('hot'); await S2.hint.drag(t, el, bin.el); bin.el.classList.remove('hot'); },
          solve: async function () { snd('pick'); await S2.sleep(260); drop(it, el, bin, true); await S2.sleep(560); if (S2.cur) S2.cur.finish(); },
          setup: function (t) {
            K.bindDrag(S2, el, {
              move: function (e, ev) { var b = binAt(ev.clientX, ev.clientY); if (b !== over) { if (over) over.el.classList.remove('over'); over = b; if (b) b.el.classList.add('over'); } },
              drop: function (e, x, y) {
                if (over) over.el.classList.remove('over'); over = null;
                var b = binAt(x, y); if (!b) return false;
                if (b !== bin) {
                  wrongs++; K.oops(S2, null, false); buddy.express('think', 1400);
                  UI.anim(b.el, [{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { dur: 360 });
                  if (wrongs >= 2) bin.el.classList.add('hot');
                  return false;
                }
                bin.el.classList.remove('hot'); drop(it, el, bin); S2.sleep(520).then(function () { if (S2.cur) S2.cur.finish(); }); return true;
              },
              tap: function () { bin.el.classList.add('hot'); buddy.express('think', 1000); S2.sleep(1400).then(function () { bin.el.classList.remove('hot'); }); }
            });
          } });
      });
      beam.classList.remove('on'); bin.el.classList.remove('hot');
      S2.stepAt(i + 1);
    }
    // ختام: المصباح يومض والمصنع يفرح
    setRun(true); host.classList.add('fc-party'); var bl2 = S2.loop('belt');
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1800 });
    bl2.stop(); setRun(false); host.classList.remove('fc-party');
    S2.allDone();
  }

  var plan = [];
  Pl.make('belt', { cls: 'kt-belt', sleeper: 'fox', demoSteps: 3,
    round: async function (S2, L, i, demo) {
      var k = B.__force && B.__force.belt ? B.__force.belt : null;
      if (!k) { if (demo) k = 'color'; else { if (i === 0 || !plan.length) plan = kit.shuffle(['color', 'shape', 'size', 'cat']); k = plan[i % 4]; } }
      return beltRound(S2, demo ? 1 : L, k);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.belt = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#CFEFE0"/><rect x="6" y="52" width="88" height="14" rx="6" fill="#4A5568"/>' +
        '<g transform="translate(14 22) scale(.5)">' + inner(A.fcBall('#E8434F')) + '</g><g transform="translate(40 22) scale(.5)">' + inner(A.fcCube('#FFC81E')) + '</g><g transform="translate(64 22) scale(.5)">' + inner(A.fcCone('#3D8BFD')) + '</g>' +
        '<g transform="translate(8 66) scale(.34)">' + inner(A.fcBin('#E8434F')) + '</g><g transform="translate(38 66) scale(.34)">' + inner(A.fcBin('#FFC81E')) + '</g><g transform="translate(64 66) scale(.34)">' + inner(A.fcBin('#3D8BFD')) + '</g>';
    };
  }
})();
