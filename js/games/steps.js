/* «خطوة خطوة»: مدخل لطيف إلى التفكير البرمجي. نحلة على شبكة تريد الوصول إلى الزهرة، والطفل يرتّب لها بطاقات الأسهم
   (فوق، تحت، يمين، يسار) في شريط البرنامج ثم يضغط زرّ التشغيل فتنفّذ النحلة الخطوات واحدة واحدة وتُضاء بطاقة كلّ خطوة وقت تنفيذها.
   في المستويات الأعلى صخور في الطريق، وقطرات عسل تُجمع في الطريق، وبطاقة «كرّر ثلاثاً» تختصر البرنامج. لا إخفاق: إن لم تصل عادت النحلة وجرّب من جديد. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, inner = K.inner;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S;
  var W = 240, H = 212, MAXS = 8, SL = 26;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ الرسوم ═════════ */
  var DIRS = { u: { dx: 0, dy: -1, ang: -90, col: '#2DBE7E' }, d: { dx: 0, dy: 1, ang: 90, col: '#F5812A' }, l: { dx: -1, dy: 0, ang: 180, col: '#8E5CF0' }, r: { dx: 1, dy: 0, ang: 0, col: '#3D8BFD' } };
  A.stArrow = function (d) {
    var D = DIRS[d || 'r'], dk = K.mixHex(D.col, '#000000', .3);
    return svg('0 0 60 60', '<g transform="rotate(' + D.ang + ' 30 30)">' + P('M9 23H33V10L55 30L33 50V37H9Z', D.col, S(dk, 2.4)) + P('M13 26H31V16', '', S('#fff', 3, ' opacity=".5"')) + '</g>');
  };
  A.stRepeat = function () {
    return svg('0 0 60 60', P('M12 28Q12 12 30 12H40', '', S('#8E5CF0', 5)) + P('M36 4L46 12L36 20Z', '#8E5CF0') + P('M48 32Q48 48 30 48H20', '', S('#8E5CF0', 5)) + P('M24 40L14 48L24 56Z', '#8E5CF0') +
      '<text x="30" y="36" font-size="19" font-weight="900" text-anchor="middle" fill="#5B3AC0">×' + UI.num(3) + '</text>');
  };
  A.stUndo = function () { return svg('0 0 60 60', P('M22 18L10 30L22 42', '', S('#F5812A', 6)) + P('M12 30H36Q50 30 50 44', '', S('#F5812A', 6))); };
  A.stPlay = function () { return svg('0 0 60 60', C(30, 30, 25, '#2DBE7E', S('#157A52', 2.4)) + P('M24 17L44 30L24 43Z', '#fff') + P('M13 22Q18 12 30 10', '', S('#fff', 3, ' opacity=".5"'))); };
  A.stBee = function () {
    return svg('0 0 60 60', '<ellipse cx="30" cy="56" rx="14" ry="2.6" fill="#000" opacity=".15"/><g class="st-wing"><ellipse cx="24" cy="18" rx="8" ry="12" fill="#CFEFFF" opacity=".85" stroke="#8FC9E8" stroke-width="1.4" transform="rotate(-20 24 18)"/><ellipse cx="34" cy="16" rx="7" ry="11" fill="#CFEFFF" opacity=".8" stroke="#8FC9E8" stroke-width="1.4" transform="rotate(10 34 16)"/></g>' +
      E(28, 34, 19, 14, '#FFD21F', S('#8A5A00', 2)) + P('M20 22Q18 34 21 46', '', S('#2B2F3A', 5)) + P('M30 21Q28 34 30 47', '', S('#2B2F3A', 5)) + C(44, 31, 10, '#FFD21F', S('#8A5A00', 2)) + C(47, 29, 2.6, '#2B2F3A') + C(48, 28.2, .8, '#fff') + P('M44 36Q47 38 50 35', '', S('#8A5A00', 1.6)) + C(42, 36, 2.4, '#FF9FB5', ' opacity=".7"') + P('M44 22Q44 14 50 12', '', S('#2B2F3A', 1.8)) + C(50.4, 11.6, 1.8, '#2B2F3A') + P('M8 34L2 36L8 38Z', '#2B2F3A'));
  };
  A.stFlower = function () {
    var pet = ''; for (var i = 0; i < 6; i++) pet += E(30, 14, 7.6, 12, '#FF7FB0', S('#C93F7C', 1.4) + ' transform="rotate(' + i * 60 + ' 30 28)"');
    return svg('0 0 60 60', '<ellipse cx="30" cy="56" rx="14" ry="2.6" fill="#000" opacity=".15"/>' + P('M30 40V54', '', S('#3E8E3A', 4)) + P('M30 48Q20 44 18 38Q28 38 30 46Z', '#58B84A', S('#2E8A34', 1.2)) + '<g class="st-bloom">' + pet + C(30, 28, 8, '#FFD21F', S('#B8860B', 1.6)) + C(27, 25, 2.4, '#fff', ' opacity=".6"') + '</g>');
  };
  A.stRock = function () { return svg('0 0 60 60', '<ellipse cx="30" cy="52" rx="22" ry="4" fill="#000" opacity=".16"/>' + P('M8 48Q4 30 18 20Q24 10 38 14Q54 18 52 38Q54 48 44 50Z', '#9AA6BA', S('#5B6678', 2)) + P('M16 34Q18 24 28 20', '', S('#fff', 3.4, ' opacity=".55"')) + P('M34 38L42 44M26 44L32 48', '', S('#5B6678', 1.8, ' opacity=".5"'))); };
  A.stHoney = function () { return svg('0 0 60 60', '<ellipse cx="30" cy="54" rx="10" ry="2.4" fill="#000" opacity=".14"/>' + P('M30 8Q46 30 46 38Q46 52 30 52Q14 52 14 38Q14 30 30 8Z', '#FFB81F', S('#B87400', 2)) + P('M22 36Q22 28 28 22', '', S('#fff', 3.6, ' opacity=".6"')) + C(36, 42, 3, '#FFD777', ' opacity=".8"')); };

  /* ═════════ توليد اللغز ═════════ */
  var LV = [
    { c: 3, r: 3, len: 2, rocks: 0, honey: 0, rep: false }, { c: 4, r: 3, len: 3, rocks: 0, honey: 0, rep: false },
    { c: 4, r: 4, len: 4, rocks: 2, honey: 0, rep: false }, { c: 5, r: 4, len: 5, rocks: 3, honey: 1, rep: false }, { c: 5, r: 4, len: 6, rocks: 3, honey: 2, rep: true }
  ];
  function makePuzzle(L) {
    var P_ = LV[L - 1], tries = 0, best = null;
    while (tries++ < 400) {
      var sx = Math.floor(Math.random() * P_.c), sy = Math.floor(Math.random() * P_.r), x = sx, y = sy, seen = {}, path = [[x, y]], dirs = [], ok = true;
      seen[x + ',' + y] = 1;
      for (var i = 0; i < P_.len && ok; i++) {
        var opts = kit.shuffle(['u', 'd', 'l', 'r']).filter(function (d) { var nx = x + DIRS[d].dx, ny = y + DIRS[d].dy; return nx >= 0 && ny >= 0 && nx < P_.c && ny < P_.r && !seen[nx + ',' + ny]; });
        if (P_.rep && dirs.length && i < 5) { var prev = dirs[dirs.length - 1]; opts.sort(function (a, b) { return (b === prev) - (a === prev); }); if (Math.random() < .75) opts = opts.slice(0, 1).concat(opts.slice(1)); }
        if (!opts.length) { ok = false; break; }
        var d = opts[0]; dirs.push(d); x += DIRS[d].dx; y += DIRS[d].dy; seen[x + ',' + y] = 1; path.push([x, y]);
      }
      if (!ok || dirs.length < P_.len) continue;
      if (P_.rep && !/(.)\1\1/.test(dirs.join(''))) { best = best || { path: path, dirs: dirs, seen: seen }; continue; }
      best = { path: path, dirs: dirs, seen: seen }; break;
    }
    var free = []; for (var yy = 0; yy < P_.r; yy++) for (var xx = 0; xx < P_.c; xx++) if (!best.seen[xx + ',' + yy]) free.push([xx, yy]);
    var rocks = kit.shuffle(free).slice(0, P_.rocks);
    var mid = best.path.slice(1, -1), honey = kit.shuffle(mid).slice(0, P_.honey);
    return { cols: P_.c, rows: P_.r, start: best.path[0], goal: best.path[best.path.length - 1], dirs: best.dirs, rocks: rocks, honey: honey, rep: P_.rep };
  }
  function tokensOf(dirs, rep) {
    var out = [], i = 0;
    while (i < dirs.length) { var n = 1; while (i + n < dirs.length && dirs[i + n] === dirs[i]) n++; if (rep && n >= 3) { out.push({ d: dirs[i], n: 3 }); i += 3; } else { out.push({ d: dirs[i], n: 1 }); i++; } }
    return out;
  }

  /* ═════════ الجولة ═════════ */
  async function stepsRound(S2, L) {
    var Z = makePuzzle(L), cs = Math.min(52, Math.floor(216 / Z.cols), Math.floor(158 / Z.rows)), ox = (W - Z.cols * cs) / 2, oy = 6 + (158 - Z.rows * cs) / 2;
    function cc(x, y) { return [ox + (x + .5) * cs, oy + (y + .5) * cs]; }
    var objs = [ic('stFlower')]; Z.honey.forEach(function () { objs.push(ic('stHoney')); });
    S2.setSteps(objs);
    var go = await Pl.stepper(S2);
    var st = S2.show('steps', null);
    var bg = Rc(0, 0, W, H, 0, '#CDEFFF') + Rc(ox - 6, oy - 6, Z.cols * cs + 12, Z.rows * cs + 12, 12, '#6FBF4A', S('#4A9A2E', 2));
    for (var yy = 0; yy < Z.rows; yy++) for (var xx = 0; xx < Z.cols; xx++) bg += Rc(ox + xx * cs + .6, oy + yy * cs + .6, cs - 1.2, cs - 1.2, 4, (xx + yy) % 2 ? '#A6E07A' : '#9AD76C');
    bg += Rc(3, 171, W - 6, 38, 12, '#fff', S('#C9D2E6', 2)) + Rc(3, 171, W - 6, 38, 12, '#EAF3FF', ' opacity=".6"');
    var host = Pl.host(st, W, H, bg, 'st-host');
    var flower = host.put(A.stFlower(), cc(Z.goal[0], Z.goal[1])[0], cc(Z.goal[0], Z.goal[1])[1] - cs * .06, cs * .86, 'bare st-obj'); flower.style.zIndex = 2;
    var rocks = Z.rocks.map(function (r, i) { var e = host.put(A.stRock(), cc(r[0], r[1])[0], cc(r[0], r[1])[1], cs * .86, 'st-obj'); e.style.zIndex = 2; K.popIn(e, i * 90); return e; });
    var honeys = Z.honey.map(function (r, i) { var e = host.put(A.stHoney(), cc(r[0], r[1])[0], cc(r[0], r[1])[1], cs * .6, 'bare st-obj st-honey'); e.style.zIndex = 2; e._got = false; K.popIn(e, 200 + i * 90); return e; });
    var bee = host.put(A.stBee(), cc(Z.start[0], Z.start[1])[0], cc(Z.start[0], Z.start[1])[1] - 1, cs * .84, 'bare st-bee'); bee.style.zIndex = 5; K.popIn(bee, 100);
    // شريط البرنامج
    var slots = [], sx0 = (W - (MAXS * SL + (MAXS - 1) * 3)) / 2 + SL / 2;
    for (var q = 0; q < MAXS; q++) { var sl = host.put('', sx0 + q * (SL + 3), 190, SL, 'st-slot'); sl.style.zIndex = 3; slots.push(sl); }
    var prog = [], pendRep = false, running = false, fails = 0, honeyGot = 0, myT = null, done = false;
    function renderSlots() {
      slots.forEach(function (s, i) {
        var t = prog[i]; s.className = 'kt-it st-slot' + (t ? ' on' : '') + (i === prog.length && !running ? ' nxt' : '');
        s.innerHTML = t ? A.stArrow(t.d) + (t.n > 1 ? '<i class="st-bd">×' + UI.num(t.n) + '</i>' : '') : '';
      });
      playChip.classList.toggle('dim', !prog.length || running); undoChip.classList.toggle('dim', !prog.length || running);
      repChip && repChip.classList.toggle('on', pendRep);
    }
    // البطاقات
    var arrows = ['u', 'l', 'r', 'd'].map(function (d) { var e = h('div', { class: 'kt-chip', html: A.stArrow(d) }); e._d = d; return e; });
    var repChip = Z.rep ? h('div', { class: 'kt-chip st-rep', html: A.stRepeat() }) : null;
    var undoChip = h('div', { class: 'kt-chip st-undo dim', html: A.stUndo() }), playChip = h('div', { class: 'kt-chip st-play dim', html: A.stPlay() });
    S2.setTray(arrows.concat(repChip ? [repChip] : [], [undoChip, playChip]));
    function bindTap(el, fn) { el.classList.add('kt-grab'); el.style.touchAction = 'manipulation'; el.addEventListener('pointerdown', function (e) { S2.touch(); UI.anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { dur: 220 }); fn(e); }); }
    function lock() { return running || done; }
    function addTok(d) {
      if (lock()) return false;
      if (prog.length >= MAXS) { UI.anim(slots[MAXS - 1], [{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { dur: 300 }); return false; }
      var n = pendRep ? 3 : 1; pendRep = false; prog.push({ d: d, n: n }); snd('tick'); renderSlots();
      var s = slots[prog.length - 1]; UI.anim(s, [{ scale: '.5' }, { scale: '1.15' }, { scale: '1' }], { dur: 320, easing: UI.SPRING });
      markHot(false); return true;
    }
    function undo() { if (lock() || !prog.length) return false; prog.pop(); pendRep = false; snd('plop'); renderSlots(); markHot(false); return true; }
    arrows.forEach(function (c) { bindTap(c, function () { addTok(c._d); }); });
    if (repChip) bindTap(repChip, function () { if (lock()) return; pendRep = !pendRep; snd('tick'); renderSlots(); });
    bindTap(undoChip, undo);
    slots.forEach(function (s, i) { s.addEventListener('pointerdown', function () { if (lock() || i >= prog.length) return; prog.splice(i, 1); snd('plop'); renderSlots(); }); });
    // أين يصل البرنامج الحالي من الحل (لتلميحٍ ذكيّ)
    var sol = tokensOf(Z.dirs, Z.rep);
    function nextChip() {
      var i = 0;
      for (; i < prog.length; i++) if (!sol[i] || sol[i].d !== prog[i].d || sol[i].n !== prog[i].n) return undoChip;
      if (i < sol.length) { var t = sol[i]; if (t.n > 1 && !pendRep) return repChip; return arrows.filter(function (a) { return a._d === t.d; })[0]; }
      return playChip;
    }
    function markHot(on) { [].concat(arrows, repChip ? [repChip] : [], [undoChip, playChip]).forEach(function (c) { c.classList.remove('hot'); }); if (on) { var c = nextChip(); if (c) c.classList.add('hot'); } }
    function isRock(x, y) { return Z.rocks.some(function (r) { return r[0] === x && r[1] === y; }); }
    function reset() {
      var p = cc(Z.start[0], Z.start[1]); host.move(bee, p[0], p[1] - 1); bee.style.transform = '';
      honeys.forEach(function (e) { if (e._got) { e._got = false; e.style.visibility = ''; K.popIn(e, 0); } }); honeyGot = 0;
      (S2.dots || []).forEach(function (d, i) { if (i > 0) d.classList.remove('done'); });
    }
    async function run() {
      if (lock() || !prog.length) return;
      running = true; markHot(false); renderSlots(); snd('toot');
      var x = Z.start[0], y = Z.start[1], status = 'ok', moves = [];
      prog.forEach(function (t, ti) { for (var k = 0; k < t.n; k++) moves.push({ d: t.d, ti: ti }); });
      bee.classList.add('fly');
      for (var m = 0; m < moves.length && status === 'ok'; m++) {
        var mv = moves[m], D = DIRS[mv.d]; slots.forEach(function (s, i) { s.classList.toggle('run', i === mv.ti); });
        var nx = x + D.dx, ny = y + D.dy, a = cc(x, y), b = cc(nx, ny);
        if (D.dx) bee.firstChild.style.transform = 'scaleX(' + (D.dx < 0 ? -1 : 1) + ')';
        if (nx < 0 || ny < 0 || nx >= Z.cols || ny >= Z.rows || isRock(nx, ny)) {
          snd('bump'); await Pl.tween(S2, 260, function (k) { var f = Math.sin(k * Math.PI) * .42; host.move(bee, a[0] + (b[0] - a[0]) * f, a[1] - 1 + (b[1] - a[1]) * f); });
          status = 'bonk'; break;
        }
        snd('whoosh');
        await Pl.tween(S2, 480, function (k) { host.move(bee, a[0] + (b[0] - a[0]) * k, a[1] - 1 + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 4); });
        x = nx; y = ny;
        honeys.forEach(function (e, i) { if (!e._got && Z.honey[i][0] === x && Z.honey[i][1] === y) { e._got = true; e.style.visibility = 'hidden'; honeyGot++; snd('sparkle'); Pl.glint(S2, bee, 7); var d = S2.dots && S2.dots[1 + i]; if (d) d.classList.add('done'); } });
        await S2.sleep(90);
      }
      slots.forEach(function (s) { s.classList.remove('run'); }); bee.classList.remove('fly');
      var win = status === 'ok' && x === Z.goal[0] && y === Z.goal[1] && honeyGot === honeys.length;
      if (win) {
        done = true; running = false; renderSlots();
        snd('cheer'); flower.classList.add('st-bloomed'); UI.anim(flower, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { dur: 700, easing: UI.SPRING });
        S2.hearts(bee, 6); Pl.glint(S2, flower, 10);
        await Pl.tween(S2, 900, function (k, lin) { var c = cc(Z.goal[0], Z.goal[1]); var an = lin * Math.PI * 2; host.move(bee, c[0] + Math.sin(an) * cs * .32, c[1] - cs * .3 - (1 - Math.cos(an)) * cs * .16); });
        await S2.sleep(700); if (myT) myT.finish();
        return;
      }
      // لم تصل: تعود النحلة إلى بدايتها بلطف ويجرّب من جديد
      fails++; if (fails === 2) S2.errors++;
      await S2.sleep(260); snd('whoosh');
      var cur = (function () { var l = bee.style.left, t = bee.style.top; return [parseFloat(l) / 100 * W, parseFloat(t) / 100 * H]; })(), home = cc(Z.start[0], Z.start[1]);
      await Pl.tween(S2, 700, function (k) { host.move(bee, cur[0] + (home[0] - cur[0]) * k, cur[1] + (home[1] - 1 - cur[1]) * k - Math.sin(k * Math.PI) * 10); });
      reset(); running = false; renderSlots(); buddyHint();
    }
    function buddyHint() { if (fails >= 2) markHot(true); }
    bindTap(playChip, function () { run(); });
    renderSlots();
    S2.stepAt(0);
    await go(function () {
      return S2.task({ name: 'program',
        hint: async function (t) { var c = nextChip(); if (c) { c.classList.add('hot'); await S2.hint.tap(t, c); c.classList.remove('hot'); } },
        solve: async function () {
          while (running) await S2.sleep(200);
          if (prog.length) { while (prog.length) { prog.pop(); } pendRep = false; renderSlots(); await S2.sleep(300); }
          for (var i = 0; i < sol.length; i++) {
            var t = sol[i]; if (t.n > 1 && repChip) { repChip.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await S2.sleep(300); }
            var c = arrows.filter(function (a) { return a._d === t.d; })[0]; c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await S2.sleep(420);
          }
          await S2.sleep(300); playChip.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          while (!done) await S2.sleep(300);
        },
        setup: function (t) { myT = t; }
      });
    });
    S2.setTray([]);
    await Pl.cheer(S2, host, { ms: 1200 });
    S2.allDone();
  }

  Pl.make('steps', { cls: 'kt-steps', sleeper: 'bear', demoSteps: 1,
    round: async function (S2, L, i, demo) { return stepsRound(S2, demo ? 1 : L); }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.steps = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#CDEFFF"/><rect x="12" y="12" width="76" height="52" rx="10" fill="#9AD76C"/>' +
        '<g transform="translate(14 28) scale(.34)">' + inner(A.stBee()) + '</g><g transform="translate(62 14) scale(.36)">' + inner(A.stFlower()) + '</g><g transform="translate(36 22) scale(.28)">' + inner(A.stRock()) + '</g>' +
        '<g transform="translate(12 68) scale(.26)">' + inner(A.stArrow('r')) + '</g><g transform="translate(34 68) scale(.26)">' + inner(A.stArrow('d')) + '</g><g transform="translate(56 68) scale(.26)">' + inner(A.stArrow('r')) + '</g>';
    };
  }
})();
