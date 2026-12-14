/* ألعاب الطبخ: «مطبخ الصغار» (شوربة وسلطة وعجّة)، «صانع البيتزا»، «مخبز الكعك».
   كل لعبة ثلاث جولات: زبون (حيوان) يطلب طبقاً، والطفل يطبخه خطوة خطوة ثم يقدّمه فيفرح الزبون. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, ST = K.steps;
  var art = K.art, inner = K.inner, VEG = K.VEG;
  var ANIMALS = ['rabbit', 'bear', 'fox', 'cat', 'duck', 'lamb', 'frog'];
  var lastAnimal = '';
  function pickAnimal() { var a; do { a = kit.pick(ANIMALS); } while (a === lastAnimal); lastAnimal = a; return a; }
  var VEGS = ['tomato', 'carrot', 'potato', 'onion', 'cucumber', 'pepper'];
  var SOUPV = ['tomato', 'carrot', 'potato', 'onion', 'pepper'];
  var SALADV = ['tomato', 'cucumber', 'carrot', 'pepper', 'onion'];

  /* يختار المطلوب: n حبّات من نوع أو نوعين، ومشتتات حسب المستوى */
  function pickNeed(pool, L) {
    var total = [2, 2, 3, 3, 4][L - 1], types = L <= 2 ? 1 : 2, ks = kit.shuffle(pool).slice(0, types), need = [], left = total;
    ks.forEach(function (k, i) { var n = i === ks.length - 1 ? left : Math.max(1, Math.floor(left / (ks.length - i))); need.push({ k: k, n: n }); left -= n; });
    var extra = kit.shuffle(VEGS.filter(function (k) { return ks.indexOf(k) < 0; })).slice(0, [0, 1, 2, 2, 3][L - 1]);
    return { need: need, extra: extra, total: total };
  }
  function sliceNames(need) { var s = []; need.forEach(function (n) { for (var i = 0; i < Math.min(2, n.n); i++) s.push(VEG[n.k].slice); }); return s; }
  function icon(name, arg) { return { icon: name, arg: arg }; }

  /* محطة الموقد: موقد + لهب + قدر (أو مقلاة) */
  function stoveStation(S, o) {
    o = o || {};
    var st = S.show('stove', null);
    K.it(st, art('burner'), 50, 57, 70, 'bare');
    var fl = K.it(st, K.flamesHtml(7), 50, 52, 46, 'kt-flames');
    var V = K.vessel(o.type || 'pot', { color: o.color || '#6EC6FF' });
    V.el.style.left = (o.x || 50) + '%'; V.el.style.top = ((o.y || 33) / 0.75) + '%'; V.el.style.width = (o.w || 46) + '%';
    st.appendChild(V.el);
    if (o.type === 'pan') fl.style.left = '40%';
    return { st: st, V: V, fl: fl };
  }
  async function stepper(S) {
    var si = 0;
    return function (fn) { S.stepGate(); S.stepAt(si++); return fn(); };
  }

  /* ═════════ شوربة الخضار ═════════ */
  async function soupRound(S, L) {
    var C = K.customer(S, pickAnimal()), cfg = pickNeed(SOUPV, L), pcs = sliceNames(cfg.need);
    await C.arrive();
    C.order(art('dishSoup', '#EE9A2C', pcs), 'شوربة الخضار');
    var long = L >= 3;
    var steps = [icon(VEG[cfg.need[0].k].art, VEG[cfg.need[0].k].arg)];
    if (long) steps.push(icon('drop'));
    steps.push(icon('knife'), icon('pot'), icon('jug'), icon('flame'), icon('spoon'));
    if (long) steps.push(icon('salt'));
    steps.push(icon('ladle'), icon('soupBowl'));
    S.setSteps(steps);
    var go = await stepper(S);

    var got = await go(function () { return ST.gather(S, { need: cfg.need, extra: cfg.extra }); });
    if (long) await go(function () { return ST.wash(S, got); });
    var pieces = await go(function () { return ST.chop(S, got, L <= 2 ? 2 : 3); });
    var sv = stoveStation(S, { color: '#8FD3FF' }), V = sv.V;
    await go(function () { return ST.addPile(S, { st: sv.st, vessel: V, pieces: pieces, x: 20, y: 60 }); });
    await go(function () { return ST.pour(S, { st: sv.st, vessel: V, jx: 68, jy: 14, jw: 26, from: 0, to: 0.78, color: '#8FD3FF', secs: 2.2 }); });
    await go(function () { return ST.heat(S, { st: sv.st, vessel: V, kx: 50, ky: 66.5, flames: sv.fl, secs: 3.4, onCook: function (f) { V.setColor(K.mixHex('#8FD3FF', '#F2A944', Math.min(1, f * 1.2))); } }); });
    await go(function () { return ST.stir(S, { st: sv.st, vessel: V, need: 3.0 }); });
    if (long) await go(function () { return ST.season(S, { st: sv.st, vessel: V, sx: 82, sy: 24, n: 3 }); });
    var bowl = K.vessel('soup', { color: '#EE9A2C' }); bowl.setLevel(0);
    bowl.el.style.left = '82%'; bowl.el.style.top = (57 / 0.75) + '%'; bowl.el.style.width = '34%'; sv.st.appendChild(bowl.el); K.popIn(bowl.el);
    await go(function () { return ST.ladle(S, { st: sv.st, pot: V, bowl: bowl, lx: 88, ly: 28, scoops: 2, color: '#EE9A2C' }); });
    pcs.forEach(function (n, i) { if (i < 3) bowl.addPiece(n, { s: .18, drop: false, arg: n === 'slicePepper' ? 'r' : undefined }); });
    await go(function () { return ST.deliver(S, { el: bowl.el, bite: '#EE9A2C' }); });
    S.allDone(); await C.leave();
  }

  /* ═════════ سلطة الخضار ═════════ */
  async function saladRound(S, L) {
    var C = K.customer(S, pickAnimal()), cfg = pickNeed(SALADV, L), pcs = sliceNames(cfg.need);
    await C.arrive();
    C.order(art('dishSalad', pcs.length ? pcs : undefined), 'سلطة الخضار');
    var long = L >= 3, steps = [icon(VEG[cfg.need[0].k].art, VEG[cfg.need[0].k].arg)];
    if (long) steps.push(icon('drop'));
    steps.push(icon('knife'), icon('bowl'));
    if (long) steps.push(icon('salt'));
    steps.push(icon('spoon'), icon('dishSalad'));
    S.setSteps(steps);
    var go = await stepper(S);
    var got = await go(function () { return ST.gather(S, { need: cfg.need, extra: cfg.extra }); });
    if (long) await go(function () { return ST.wash(S, got); });
    var pieces = await go(function () { return ST.chop(S, got, L <= 2 ? 2 : 3); });
    var st = S.show('table', null);
    var bowl = K.vessel('bowl', { color: '#7CCB62' }); bowl.setLevel(0.55);
    bowl.el.style.left = '54%'; bowl.el.style.top = (38 / 0.75) + '%'; bowl.el.style.width = '58%'; st.appendChild(bowl.el);
    await go(function () { return ST.addPile(S, { st: st, vessel: bowl, pieces: pieces, x: 20, y: 60 }); });
    if (long) await go(function () { return ST.season(S, { st: st, vessel: bowl, sx: 86, sy: 18, n: 3 }); });
    await go(function () { return ST.stir(S, { st: st, vessel: bowl, tool: 'spoon', need: 3.0, toolW: 10 }); });
    await go(function () { return ST.deliver(S, { el: bowl.el, bite: '#7CCB62' }); });
    S.allDone(); await C.leave();
  }

  /* ═════════ عجّة البيض ═════════ */
  function omeletteArt(side) {
    var c1 = side ? '#F2B230' : '#FFE27A', c2 = side ? '#C8861A' : '#F1C94A';
    return KA.svg('0 0 200 120', KA.P('M14 62C12 28 70 8 108 10C158 12 190 36 184 68C178 100 120 112 84 108C44 104 16 92 14 62Z', c1, KA.S(c2, 3)) + KA.P('M34 50C52 30 96 24 130 28', '', KA.S('#fff', 6, ' opacity=".45"')) + (side ? KA.P('M120 66C140 80 168 82 178 74', '', KA.S('#B8731A', 3, ' opacity=".5"')) + KA.C(80, 70, 3, '#B8731A', ' opacity=".5"') + KA.C(110, 54, 3, '#B8731A', ' opacity=".5"') : ''));
  }
  async function omeletteRound(S, L) {
    var C = K.customer(S, pickAnimal()), n = L <= 2 ? 2 : 3;
    await C.arrive();
    C.order(art('dishOmelette'), 'عجّة البيض');
    S.setSteps([icon('egg'), icon('whisk'), icon('mixBowl'), icon('flame'), icon('spatula'), icon('plate'), icon('dishOmelette')]);
    var go = await stepper(S);
    var mix = K.vessel('mix', { color: '#FFF2CC' }); mix.setLevel(0);
    await go(function () { return ST.crack(S, { vessel: mix, n: n }); });
    await go(function () { return ST.whisk(S, { st: S.stEl, vessel: mix, from: '#FFF2CC', to: '#FFD24A' }); });
    // الصبّ في المقلاة: وعاء الخليط يميل فوق المقلاة
    var sv = stoveStation(S, { type: 'pan', x: 50, y: 40, w: 66 }), pan = sv.V;
    var eggE = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    eggE.setAttribute('cx', 110); eggE.setAttribute('cy', 88); eggE.setAttribute('rx', 0); eggE.setAttribute('ry', 0); eggE.setAttribute('fill', '#FFD94A'); eggE.style.transition = 'fill .8s';
    pan.el.querySelector('.pcs').appendChild(eggE);
    function panFill(f) { f = Math.max(0, Math.min(1, f)); eggE.setAttribute('rx', 80 * f); eggE.setAttribute('ry', 34 * f); }
    var bowlEl = mix.el; bowlEl.style.left = '66%'; bowlEl.style.top = (16 / 0.75) + '%'; bowlEl.style.width = '40%'; sv.st.appendChild(bowlEl); K.popIn(bowlEl);
    await go(function () { return ST.pourBowl(S, { st: sv.st, bowlEl: bowlEl, target: pan, fill: panFill, source: mix, sourceLevel: mix.level, color: '#FFD94A', hitY: 0.55 }); });
    await go(function () { return ST.heat(S, { st: sv.st, vessel: pan, kx: 50, ky: 66.5, flames: sv.fl, secs: 3.4, onCook: function (f) { eggE.setAttribute('fill', K.mixHex('#FFD94A', '#F2B63A', f)); } }); });
    // قلب العجّة
    panFill(0);
    var omel = K.it(sv.st, omeletteArt(0), 40, 40, 32, 'kt-hot kt-omel'); K.popIn(omel);
    await go(function () { return flipStep(S, omel); });
    // نقلها إلى الطبق
    var plate = K.it(sv.st, art('plate'), 22, 62, 36, 'kt-plate'); K.popIn(plate);
    await go(function () { return ST.moveTo(S, { el: omel, target: plate, scale: .78, onLand: function (el) { el.style.zIndex = 5; } }); });
    var dish = K.it(sv.st, art('dishOmelette'), 22, 62, 36, 'kt-hot kt-dish2');
    omel.remove(); plate.remove(); dish.style.zIndex = 20;
    await go(function () { return ST.deliver(S, { el: dish, bite: '#FFD046' }); });
    S.allDone(); await C.leave();
  }
  async function flipStep(S, omel) {
    var done = false;
    await S.task({ name: 'flip',
      hint: function (t) { return S.hint.tap(t, omel); },
      solve: async function () { omel._tapNow(); },
      setup: function (t) {
        K.bindTaps(S, omel, 1, {
          onTap: function (el) {
            if (B.audio) B.audio.play('flip');
            S.anim(el, [{ transform: 'translateY(0) rotate(0) scale(1)' }, { transform: 'translateY(-90px) rotate(180deg) scale(1.15)', offset: .5 }, { transform: 'translateY(0) rotate(360deg) scale(1)' }], { dur: 900, easing: 'ease-in-out', fill: 'none' }).then(function () { if (B.audio) B.audio.play('sizzle'); S.hearts(el, 3); S.sleep(500).then(t.finish); });
            setTimeout(function () { el.innerHTML = omeletteArt(1); }, 420 / UI.ts);
          }
        });
      }
    });
  }

  /* ═════════ تسجيل «مطبخ الصغار» ═════════ */
  var RECIPES = [soupRound, saladRound, omeletteRound];
  var order = [];
  K.make('kitchen', {
    cls: 'kt-kitchen', sleeper: 'bear', demoSteps: 3,
    round: async function (S, L, i, demo) {
      if (demo) { await soupRound(S, 1); return; }
      if (K.forceOrder != null) { await RECIPES[K.forceOrder](S, L); return; }
      if (i === 0 || !order.length) order = kit.shuffle([0, 1, 2]);
      await RECIPES[order[i % 3]](S, L);
    }
  });

  K.cooking = { pickAnimal: pickAnimal, pickNeed: pickNeed, icon: icon, stepper: stepper, stoveStation: stoveStation };
})();
