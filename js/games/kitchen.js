/* محرك ألعاب الطبخ: مشهد المطبخ (زبون + شريط الخطوات + طاولة العمل + صينية)، إطار المهام مع التلميحات
   واليد الكرتونية والحل التلقائي، وأدوات اللمس: سحب وإفلات، نقر متكرر، ضغط مستمر (سكب)، فرك/تحريك، رسم (دهن/رشّ)، سحب قاطع.
   كل لعبة طبخ تبني وصفتها من هذه الأدوات (cooking.js) وخطواتها الجاهزة (kitchen-steps.js). */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart;
  var K = (B.kitchen = {});
  var DEMO_END = { demoEnd: true };
  K.DEMO_END = DEMO_END;

  function art(n, a, b) { return KA.art(n, a, b); }
  function inner(s) { return s.replace(/^<svg[^>]*>|<\/svg>$/g, ''); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  K.art = art; K.inner = inner; K.clamp = clamp;

  /* عنصر مطلق في اللوحة: (cx,cy) مركزه بوحدات عرض اللوحة (x من ٠ إلى ١٠٠، y من ٠ إلى ٧٥) و w عرضه */
  K.it = function (parent, html, cx, cy, w, cls) {
    var e = h('div', { class: 'kt-it' + (cls ? ' ' + cls : ''), html: html || '' });
    e.style.left = cx + '%'; e.style.top = (cy / 0.75) + '%'; if (w != null) e.style.width = w + '%';
    if (parent) parent.appendChild(e);
    return e;
  };
  K.at = function (e, cx, cy) { e.style.left = cx + '%'; e.style.top = (cy / 0.75) + '%'; };
  K.popIn = function (el, delay, dur) {
    return UI.anim(el, [{ opacity: 0, transform: 'scale(.3) translateY(10px)' }, { opacity: 1, transform: 'scale(1.12)', offset: .6 }, { opacity: 1, transform: 'none' }], { dur: dur || 420, delay: delay || 0, easing: UI.SPRING, fill: 'backwards' });
  };
  K.ang = function () { return (Math.random() - 0.5) * 2; };

  /* ───────────────── المشهد ───────────────── */
  K.scene = function (ctx, cls) {
    KA.ensureDefs();
    var stage = ctx.stage;
    stage.classList.add.apply(stage.classList, ['g-stage', 'kt-stage'].concat(String(cls || '').split(/\s+/).filter(Boolean)));
    var S = { ctx: ctx, stage: stage, errors: 0, cur: null, state: {}, demo: false, tasks: 0, loops: [] };
    S.strip = h('div', { class: 'kt-strip' });
    S.cust = h('div', { class: 'kt-cust' });
    S.work = h('div', { class: 'kt-work' });
    S.canvas = h('div', { class: 'kt-canvas' });
    S.bg = h('div', { class: 'kt-bg' }, h('div', { class: 'kt-wallbg' }), h('div', { class: 'kt-topbg' }), h('div', { class: 'kt-deco kt-clock', html: art('clock') }), h('div', { class: 'kt-deco kt-rail', html: art('rail') }));
    S.canvas.appendChild(S.bg);
    S.work.appendChild(S.canvas);
    S.tray = h('div', { class: 'kt-tray is-empty' });
    stage.appendChild(S.strip); stage.appendChild(S.cust); stage.appendChild(S.work); stage.appendChild(S.tray);
    S.alive = function () { return true; };
    /* انتظار وحركة يتجمّدان إن أُلغيت الجولة (فلا تُكمل جولة قديمة على مشهد جديد) */
    S.sleep = function (ms) { var al = S.alive; return ctx.sleep(ms).then(function () { return al() ? undefined : new Promise(function () { }); }); };
    S.anim = function (el, kf, o) { var al = S.alive; return UI.anim(el, kf, o).then(function (v) { return al() ? v : new Promise(function () { }); }); };

    /* إعادة ضبط بين الجولات */
    S.reset = function () {
      S.endLoops();
      S.cur = null; S.errors = 0; S.state = {}; S.tasks = 0; S.dead = false;
      [].slice.call(S.canvas.children).forEach(function (c) { if (c !== S.bg) c.remove(); });
      S.stEl = null;
      S.tray.innerHTML = ''; S.tray.classList.add('is-empty');
      S.strip.innerHTML = ''; S.dots = [];
      S.stage.querySelectorAll('.kit-hand,.kt-fly,.kt-heart').forEach(function (x) { x.remove(); });
      S.cust.innerHTML = ''; S.customer = null;
    };
    S.endLoops = function () { S.loops.forEach(function (l) { try { l.stop(); } catch (e) { } }); S.loops = []; };
    S.loop = function (name) { var l = B.audio ? B.audio.hold(name) : { stop: function () { }, set: function () { } }; S.loops.push(l); return l; };
    S.touch = function () { if (S.cur) S.cur.touch(); };

    /* ——— محطات العمل ——— */
    S.show = function (name, build) {
      var old = S.stEl, el = h('div', { class: 'kt-st kt-st-' + name });
      S.canvas.appendChild(el); S.stEl = el;
      if (build) build(el);
      UI.anim(el, [{ opacity: 0, transform: 'translateX(36px) scale(.97)' }, { opacity: 1, transform: 'none' }], { dur: 420, easing: UI.SPRING, fill: 'none' });
      if (old) UI.anim(old, [{ opacity: 1 }, { opacity: 0, transform: 'translateX(-36px)' }], { dur: 260 }).then(function () { old.remove(); });
      if (B.audio) B.audio.play('whoosh');
      return el;
    };
    S.setTray = function (els) {
      S.tray.innerHTML = '';
      (els || []).forEach(function (e) { S.tray.appendChild(e); });
      S.tray.classList.toggle('is-empty', !els || !els.length);
    };

    /* ——— شريط الخطوات (أيقونات للصغار) ——— */
    S.setSteps = function (list) {
      S.strip.innerHTML = ''; S.dots = [];
      list.forEach(function (s) {
        var d = h('div', { class: 'kt-sd', html: art(s.icon, s.arg) }, h('i', { class: 'kt-ck', html: art('check') }));
        S.strip.appendChild(d); S.dots.push(d);
      });
    };
    S.stepAt = function (i) {
      (S.dots || []).forEach(function (d, j) { d.classList.toggle('on', j === i); d.classList.toggle('done', j < i); });
      var d = S.dots && S.dots[i], prev = S.dots && S.dots[i - 1];
      if (d) UI.anim(d, [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { dur: 460, easing: UI.SPRING, fill: 'none' });
      if (prev) { var c = kit.center(prev, S.stage); UI.burst(S.stage, c.x, c.y, { n: 8, spread: 55, dur: 800, colors: ['#FFD34E', '#2DBE7E', '#F2658E'] }); if (B.audio) B.audio.play('chime', i); }
    };
    S.allDone = function () { (S.dots || []).forEach(function (d) { d.classList.remove('on'); d.classList.add('done'); }); };

    /* ——— قلوب فرح ——— */
    S.hearts = function (el, n) {
      var c = kit.center(el, S.stage);
      for (var i = 0; i < (n || 5); i++) {
        var e = h('div', { class: 'kt-heart', html: art('hearts'), style: { left: c.x + (Math.random() - .5) * c.w * .6 + 'px', top: c.y - c.h * .2 + 'px' } });
        S.stage.appendChild(e);
        UI.anim(e, [{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { transform: 'translateY(-30px) scale(1)', opacity: 1, offset: .25 }, { transform: 'translateY(' + (-90 - Math.random() * 60) + 'px) scale(.9)', opacity: 0 }], { dur: 1500, delay: i * 130, easing: 'ease-out' }).then((function (x) { return function () { x.remove(); }; })(e));
      }
    };

    /* ═════════ إطار المهام والتلميحات ═════════ */
    S.hint = {
      tap: async function (t, el) {
        if (!el || !el.isConnected) return;
        var c = kit.center(el, S.stage); t.hd = kit.hand(S.stage, c.x, c.y + c.h * 0.15);
        await S.sleep(520); if (!t.hd) return; await t.hd.tap(); await S.sleep(260);
      },
      drag: async function (t, from, to) {
        if (!from || !from.isConnected || !to || !to.isConnected) return;
        var a = kit.center(from, S.stage), b = kit.center(to, S.stage);
        t.hd = kit.hand(S.stage, a.x, a.y + a.h * 0.12); await S.sleep(450); if (!t.hd) return;
        await t.hd.tap(); if (!t.hd) return;
        await t.hd.moveTo(b.x, b.y + b.h * 0.1); await S.sleep(250);
      },
      path: async function (t, pts) {
        var c0 = pts[0]; t.hd = kit.hand(S.stage, c0.x, c0.y); await S.sleep(450);
        for (var i = 1; i < pts.length; i++) { if (!t.hd) return; await t.hd.moveTo(pts[i].x, pts[i].y); }
        await S.sleep(200);
      },
      rub: async function (t, el) {
        if (!el || !el.isConnected) return; var c = kit.center(el, S.stage), w = c.w * 0.28;
        await S.hint.path(t, [{ x: c.x - w, y: c.y }, { x: c.x + w, y: c.y - c.h * 0.05 }, { x: c.x - w, y: c.y + c.h * 0.05 }, { x: c.x + w, y: c.y }]);
      },
      circle: async function (t, el) {
        if (!el || !el.isConnected) return; var c = kit.center(el, S.stage), r = Math.min(c.w, c.h) * 0.22;
        await S.hint.path(t, [{ x: c.x + r, y: c.y }, { x: c.x, y: c.y + r * .6 }, { x: c.x - r, y: c.y }, { x: c.x, y: c.y - r * .6 }, { x: c.x + r, y: c.y }]);
      },
      hold: async function (t, el) {
        if (!el || !el.isConnected) return; var c = kit.center(el, S.stage);
        t.hd = kit.hand(S.stage, c.x, c.y + c.h * 0.1); await S.sleep(500); if (!t.hd) return;
        await UI.anim(t.hd.el, [{ transform: 'scale(1)' }, { transform: 'scale(.9) translateY(-6px)' }, { transform: 'scale(.9) translateY(-6px)' }, { transform: 'scale(1)' }], { dur: 1500, fill: 'none' });
      },
      swipe: async function (t, a, b) { await S.hint.path(t, [a, b]); }
    };

    /* مهمة: تنتهي حين تستدعي المهمة finish(). o.hint(t) يعرض اليد، o.solve(finish,t) يُنجزها آلياً */
    S.task = function (o) {
      return new Promise(function (resolve) {
        var al = S.alive, t = { name: o.name, done: false, idle: 0, hd: null, solving: false, hinting: false, o: o };
        t.clearHint = function () { if (t.hd) { try { t.hd.el.remove(); } catch (e) { } t.hd = null; } };
        t.touch = function () { t.idle = 0; t.clearHint(); };
        t.finish = function () {
          if (t.done) return; t.done = true; if (S.cur === t) S.cur = null; t.clearHint();
          if (!al()) return;
          S.tasks++;
          if (S.demo && S.tasks >= (S.demoSteps || 3)) S.endDemo = true;
          resolve();
        };
        t.cancel = function () { t.done = true; t.clearHint(); };
        t.solve = function () {
          if (t.done || t.solving) return false; t.solving = true; t.touch();
          Promise.resolve(o.solve ? o.solve(t.finish, t) : t.finish()).catch(function (e) { console.error(e); });
          return true;
        };
        t.hintOnce = async function () {
          if (t.hinting || t.done || !o.hint) return; t.hinting = true;
          try { await o.hint(t); } catch (e) { }
          t.hinting = false; if (!t.done) t.clearHint();
        };
        S.cur = t;
        if (S.setCur) S.setCur({ cancel: t.cancel });
        if (o.setup) o.setup(t);
        (async function watch() {
          while (!t.done && S.ctx.alive && al()) {
            await S.sleep(1000);
            if (S.ctx.paused || t.done || t.solving) continue;
            t.idle++;
            if (S.demo) { if (t.idle >= 2) { await t.hintOnce(); if (!t.done) { t.clearHint(); t.solve(); } } continue; }
            if (t.idle === 5 || t.idle === 11 || t.idle === 17) await t.hintOnce();
            if (t.idle >= 24) { await t.hintOnce(); if (!t.done) { t.clearHint(); t.solve(); } }
          }
        })();
      });
    };
    S.stepGate = function () { if (S.endDemo) throw DEMO_END; };
    return S;
  };

  /* ═════════ الزبون ═════════ */
  K.customer = function (S, animal) {
    var C = { animal: animal };
    var rig = B.rig.html(animal, '', B.pics.draw(animal, 'pic'));
    C.person = h('div', { class: 'kt-person', html: rig });
    C.rg = C.person.firstChild;
    C.win = h('div', { class: 'kt-win' }, C.person);
    C.bubble = h('div', { class: 'kt-bubble is-hidden' });
    S.cust.innerHTML = '';
    S.cust.appendChild(h('div', { class: 'kt-awn', html: art('awning', animal === 'bear' ? '#3D8BFD' : animal === 'cat' ? '#19B394' : '#F2658E') }));
    S.cust.appendChild(C.win);
    S.cust.appendChild(h('div', { class: 'kt-sill' }));
    S.cust.appendChild(C.bubble);
    C.arrive = async function () {
      C.person.style.opacity = '0';
      await S.sleep(200);
      C.person.style.opacity = '';
      UI.anim(C.person, [{ transform: 'translateX(-120%)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { dur: 700, easing: UI.SPRING, fill: 'backwards' });
      if (B.audio) B.audio.play('whoosh');
      await S.sleep(450); B.rig.act(C.rg, 'hop', 700); await S.sleep(500);
    };
    C.order = function (dishHtml, name) {
      C.bubble.innerHTML = '';
      C.bubble.appendChild(h('div', { class: 'kt-dish', html: dishHtml }));
      if (name) C.bubble.appendChild(h('b', { class: 'kt-dname', text: name }));
      C.bubble.classList.remove('is-hidden');
      UI.anim(C.bubble, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.08)', offset: .65 }, { opacity: 1, transform: 'none' }], { dur: 520, easing: UI.SPRING, fill: 'backwards' });
      if (B.audio) B.audio.play('pop');
      B.rig.express(C.rg, 'think', 1800);
    };
    C.look = function (el, ms) { B.rig.lookAt(C.rg, el, ms || 2000); };
    /* الطبق يُوضع على الشباك أمام الزبون ويبقى بحجمه؛ والزبون يأخذ لقمات من الطعام وحده إلى فمه، فينقص الطعام لا الطبق */
    C.mouth = function () {
      var r = C.person.getBoundingClientRect(), cr = S.cust.getBoundingClientRect();
      return { x: r.left + r.width * .5 - cr.left, y: r.top + r.height * .66 - cr.top };
    };
    function crumb(color, from, to) {
      var d = h('div', { class: 'kt-crumb' }); d.style.background = 'radial-gradient(circle at 35% 30%, #fff8 0 14%, ' + color + ' 16%)';
      d.style.left = from.x + 'px'; d.style.top = from.y + 'px'; S.cust.appendChild(d);
      var dx = to.x - from.x, dy = to.y - from.y;
      return UI.anim(d, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 26) + 'px) scale(1.05)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: .9 }], { dur: 460, easing: 'ease-in-out', fill: 'forwards' }).then(function () { d.remove(); });
    }
    function tween(ms, fn) {
      return new Promise(function (res) {
        var t0 = performance.now(), D = ms / (UI.ts || 1);
        (function f(t) { var k = Math.min(1, (t - t0) / D); fn(k * k * (3 - 2 * k)); if (k < 1 && !S.dead) requestAnimationFrame(f); else res(); })(t0);
      });
    }
    var biteId = 0;
    /* يعيد {n, crumb, take(i)}: كيف ينقص الطعام في هذا الطبق دون أن يمسّ الطبق نفسه */
    function biter(dish) {
      var V = dish._V, G = dish._G, wedges = [].slice.call(dish.querySelectorAll('.kt-wedge'));
      if (V) {
        var L0 = V.level, ps = V.pieces.slice();
        return { n: 3, crumb: true, take: function (i, n) {
          var lo = Math.floor(i * ps.length / n), hi = i === n - 1 ? ps.length : Math.floor((i + 1) * ps.length / n);
          ps.slice(lo, hi).forEach(function (p) { p.g.style.transition = 'opacity .4s'; p.g.style.opacity = '0'; });
          var from = V.level, to = i === n - 1 ? 0 : L0 * (1 - (i + 1) / n);
          return tween(420, function (k) { V.setLevel(from + (to - from) * k); });
        } };
      }
      if (G) {
        var g0 = G.level;
        return { n: 4, crumb: false, take: function (i, n) {
          var from = G.level, to = i === n - 1 ? 0 : g0 * (1 - (i + 1) / n);
          return tween(520, function (k) { G.fill(from + (to - from) * k); });
        } };
      }
      if (wedges.length) {
        var n = Math.min(4, wedges.length), left = wedges.slice();
        return { n: n, crumb: true, take: function (i, nn) {
          var k = Math.ceil(left.length / (nn - i)), gone = left.splice(0, k);
          gone.forEach(function (w) { w.style.transition = 'opacity .45s, transform .45s'; w.style.opacity = '0'; w.style.transform = (w.style.transform || '') + ' scale(.6)'; });
          return Promise.resolve();
        } };
      }
      var svg = dish.querySelector('svg'), foods = svg ? [].slice.call(svg.querySelectorAll('.food')) : [];
      if (foods.length) {
        var NS = 'http://www.w3.org/2000/svg', id = 'kb' + (++biteId), defs = svg.querySelector('defs');
        if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild); }
        var m = document.createElementNS(NS, 'mask'); m.setAttribute('id', id); m.setAttribute('maskUnits', 'userSpaceOnUse');
        ['x', 'y'].forEach(function (a) { m.setAttribute(a, -200); }); ['width', 'height'].forEach(function (a) { m.setAttribute(a, 800); });
        m.innerHTML = '<rect x="-200" y="-200" width="800" height="800" fill="#fff"/>'; defs.appendChild(m);
        foods.forEach(function (f) { f.setAttribute('mask', 'url(#' + id + ')'); });
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        foods.forEach(function (f) { var b = f.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
        var W = x1 - x0, H = y1 - y0, R = Math.max(W, H);
        var spots = [[.86, .38, .27], [.14, .5, .27], [.5, .55, .66]];
        return { n: 3, crumb: true, take: function (i) {
          var sp = spots[Math.min(i, 2)], c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', x0 + W * sp[0]); c.setAttribute('cy', y0 + H * sp[1]); c.setAttribute('r', 0); c.setAttribute('fill', '#000'); m.appendChild(c);
          return tween(300, function (k) { c.setAttribute('r', R * sp[2] * k); });
        } };
      }
      return { n: 3, crumb: true, take: function (i) { dish.style.opacity = String(1 - (i + 1) / 3); return Promise.resolve(); } };
    }
    C.eat = async function (dish, snd, biteColor) {
      C.bubble.classList.add('is-hidden');
      if (dish === false) { for (var k = 0; k < 3; k++) { if (B.audio) B.audio.play('munch'); await S.sleep(600); } }
      else if (dish) {
        dish.getAnimations().forEach(function (a) { a.cancel(); });
        var dr = dish.getBoundingClientRect(), ar = dr.width && dr.height ? dr.width / dr.height : 1;
        dish.classList.remove('kt-hot', 'kt-grab', 'kt-hint-glow', 'kt-drag'); dish.style.cssText = ''; dish.style.aspectRatio = String(ar);
        dish.classList.add('kt-served'); S.cust.appendChild(dish);
        // أمام الزبون مباشرة (لا في منتصف الشباك)، وبحجمه الكامل
        var pr0 = C.person.getBoundingClientRect(), cr0 = S.cust.getBoundingClientRect();
        dish.style.setProperty('left', (pr0.left + pr0.width * .5 - cr0.left) + 'px', 'important');
        if (ar < .85) dish.style.setProperty('width', (cr0.height * .34 * ar) + 'px', 'important');   // الكأس الطويل لا يغطي وجه الزبون
        UI.anim(dish, [{ opacity: 0, transform: 'translateY(-30px) scale(.6)' }, { opacity: 1, transform: 'translateY(0) scale(1.08)', offset: .7 }, { opacity: 1, transform: 'none' }], { dur: 480, easing: UI.SPRING, fill: 'backwards' });
        if (B.audio) B.audio.play('place');
        await S.sleep(600);
        var bt = biter(dish), col = biteColor || dish.getAttribute('data-bite') || '#F2B63A';
        for (var i = 0; i < bt.n; i++) {
          var mo = C.mouth(), r = dish.getBoundingClientRect(), cr = S.cust.getBoundingClientRect();
          C.look(dish, 900);
          var fly = bt.crumb ? crumb(col, { x: r.left + r.width * (.35 + Math.random() * .3) - cr.left, y: r.top + r.height * .4 - cr.top }, mo) : Promise.resolve();
          var take = bt.take(i, bt.n);
          await Promise.all([fly, take]);
          if (B.audio) B.audio.play(snd || 'munch'); B.rig.act(C.rg, 'talk', 560);
          await S.sleep(520);
        }
        UI.anim(dish, [{ opacity: 1 }, { opacity: 0 }], { dur: 500, delay: 900, fill: 'forwards' });
      } else { for (var k2 = 0; k2 < 3; k2++) { if (B.audio) B.audio.play('munch'); await S.sleep(600); } }
      B.rig.express(C.rg, 'joy', 3200); B.rig.act(C.rg, 'cheer', 2600);
      S.hearts(C.person, 7);
      var c = kit.center(C.person, S.stage); UI.burst(S.stage, c.x, c.y, { n: 18, spread: 130, dur: 1300 });
      if (B.audio) B.audio.play('cheer');
      await S.sleep(1300);
    };
    C.thanks = function () { return C.eat(false); };
    C.leave = async function () {
      await UI.anim(C.person, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(120%)', opacity: 0 }], { dur: 520, easing: 'ease-in' });
    };
    S.customer = C;
    return C;
  };

  /* ═════════════════ أدوات اللمس ═════════════════ */
  function rectOf(el) { return el.getBoundingClientRect(); }
  function hit(el, x, y, pad) {
    var r = rectOf(el); pad = pad || 0;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }
  K.hit = hit;

  function springBack(el) {
    var cur = el.style.transform || 'none';
    var p = UI.anim(el, [{ transform: cur }, { transform: 'none' }], { dur: 380, easing: UI.SPRING, fill: 'none' });
    el.style.transform = '';
    return p;
  }
  K.springBack = springBack;

  /* سحب عنصر: o.drop(el,x,y)→true إن قُبل، o.tap(el) للنقر، o.start/move اختيارية */
  K.bindDrag = function (S, el, o) {
    var st = null;
    el.style.touchAction = 'none';
    el.classList.add('kt-grab');
    el.addEventListener('pointerdown', function (e) {
      if (el._lock) return;
      st = { sx: e.clientX, sy: e.clientY, moved: false, dx: 0, dy: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (x) { }
      S.touch();
      if (o.start) o.start(el, e);
    });
    el.addEventListener('pointermove', function (e) {
      if (!st) return;
      st.dx = e.clientX - st.sx; st.dy = e.clientY - st.sy;
      if (!st.moved && Math.hypot(st.dx, st.dy) > 9) { st.moved = true; el.classList.add('kt-drag'); S.touch(); if (B.audio) B.audio.play('pick'); }
      if (st.moved) {
        el.style.transform = 'translate(' + st.dx + 'px,' + st.dy + 'px) scale(1.1) rotate(' + clamp(st.dx * 0.04, -9, 9) + 'deg)';
        if (o.move) o.move(el, e, st);
      }
    });
    function end(e, cancel) {
      if (!st) return; var d = st; st = null; el.classList.remove('kt-drag');
      if (!d.moved) { el.style.transform = ''; if (!cancel && o.tap) o.tap(el); return; }
      var ok = !cancel && o.drop ? o.drop(el, e.clientX, e.clientY, d) : false;
      if (!ok) { springBack(el); if (o.cancel) o.cancel(el); }
    }
    el.addEventListener('pointerup', function (e) { end(e, false); });
    el.addEventListener('pointercancel', function (e) { end(e, true); });
    return el;
  };

  /* نقرات متكررة على عنصر: o.onTap(el, k) ثم o.onDone(el) بعد n نقرة */
  K.bindTaps = function (S, el, n, o) {
    var k = 0, lock = false;
    el.style.touchAction = 'manipulation'; el.classList.add('kt-grab');
    el.addEventListener('pointerdown', function (e) {
      if (lock || el._done) return;
      S.touch(); k++;
      var r = o.onTap ? o.onTap(el, k, e) : null;
      if (k >= n) { el._done = true; if (o.onDone) o.onDone(el); }
    });
    el._tapNow = function () { if (el._done) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; };
    return el;
  };

  /* ضغط مستمر: يزداد التقدّم ما دام الإصبع على العنصر (للسكب) */
  K.bindHold = function (S, el, o) {
    var down = false, last = 0, f = o.start || 0, raf = 0, done = false, pid = null;
    el.style.touchAction = 'none'; el.classList.add('kt-grab');
    function tick(ts) {
      if (!down || done) return;
      var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      if (!S.ctx.paused) f = Math.min(1, f + dt / o.secs);
      o.progress(f);
      if (f >= 1) { done = true; down = false; if (o.stop) o.stop(); if (o.done) o.done(); return; }
      raf = requestAnimationFrame(tick);
    }
    function begin(e) { if (done) return; down = true; last = 0; pid = e.pointerId; try { el.setPointerCapture(pid); } catch (x) { } S.touch(); if (o.begin) o.begin(); raf = requestAnimationFrame(tick); }
    function stop() { if (!down) return; down = false; cancelAnimationFrame(raf); if (o.stop) o.stop(); }
    el.addEventListener('pointerdown', begin);
    el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop); el.addEventListener('lostpointercapture', stop);
    var api = { get: function () { return f; }, set: function (v) { f = v; }, finish: function () { f = 1; down = false; cancelAnimationFrame(raf); if (!done) { done = true; o.progress(1); if (o.stop) o.stop(); if (o.done) o.done(); } }, isDone: function () { return done; } };
    el._hold = api;
    return api;
  };

  /* فرك/تحريك داخل منطقة: التقدّم من طول المسار. o.need = طول المسار اللازم كنسبة من عرض المنطقة */
  K.bindRub = function (S, area, o) {
    var down = false, lx = 0, ly = 0, total = 0, done = false, lastSnd = 0;
    area.style.touchAction = 'none';
    function zone() { return o.zone ? o.zone() : rectOf(area); }
    function need() { return zone().width * (o.need || 3); }
    function move(e) {
      if (!down || done) return;
      var dx = e.clientX - lx, dy = e.clientY - ly, d = Math.hypot(dx, dy);
      if (d < 1) return; lx = e.clientX; ly = e.clientY;
      var r = zone();
      if (o.inside !== false && !(e.clientX >= r.left - 20 && e.clientX <= r.right + 20 && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20)) return;
      total += d; S.touch();
      var f = Math.min(1, total / need());
      if (o.onMove) o.onMove(e.clientX, e.clientY, f, d);
      var now = performance.now(); if (o.sound && now - lastSnd > 130 && B.audio) { lastSnd = now; B.audio.play(o.sound); }
      if (f >= 1) { done = true; down = false; if (o.onDone) o.onDone(); }
    }
    area.addEventListener('pointerdown', function (e) { if (done) return; down = true; lx = e.clientX; ly = e.clientY; try { area.setPointerCapture(e.pointerId); } catch (x) { } S.touch(); if (o.onStart) o.onStart(e); });
    area.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach(function (ev) { area.addEventListener(ev, function () { down = false; if (o.onEnd) o.onEnd(); }); });
    return { finish: function () { if (done) return; done = true; if (o.onMove) o.onMove(0, 0, 1, 0, true); if (o.onDone) o.onDone(); }, isDone: function () { return done; }, get: function () { return Math.min(1, total / need()); } };
  };

  /* رسم/دهن على قرص: يغطّي الإصبع مساحة القرص. o.paint(px,py) نقطة نسبة لمركز القرص ونصف قطره 1، ويُنهى عند التغطية */
  K.bindPaint = function (S, area, o) {
    var down = false, lx = null, ly = null, done = false, N = o.cells || 7, cov = {}, count = 0, tot = 0, i, j;
    area.style.touchAction = 'none';
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var u = (i + .5) / N * 2 - 1, v = (j + .5) / N * 2 - 1; if (u * u + v * v <= 0.9) tot++; }
    function mark(px, py) {
      var i = Math.floor((px + 1) / 2 * N), j = Math.floor((py + 1) / 2 * N);
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
        var ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
        var u = (ii + .5) / N * 2 - 1, v = (jj + .5) / N * 2 - 1; if (u * u + v * v > 0.9) continue;
        if (Math.abs(a) + Math.abs(b) > 1) continue;
        var key = ii + ',' + jj; if (!cov[key]) { cov[key] = 1; count++; }
      }
    }
    function pt(e) { var r = rectOf(area), cx = r.left + r.width / 2, cy = r.top + r.height / 2, Rx = r.width / 2, Ry = r.height / 2; return { x: (e.clientX - cx) / Rx, y: (e.clientY - cy) / Ry, Rx: Rx, Ry: Ry }; }
    function at(p) { if (p.x * p.x + p.y * p.y > 1.15) return; mark(p.x, p.y); if (o.paint) o.paint(p.x, p.y, p.Rx, p.Ry); var f = Math.min(1, count / (tot * (o.need || .72))); if (o.progress) o.progress(f); if (f >= 1 && !done) { done = true; down = false; if (o.onDone) o.onDone(); } }
    area.addEventListener('pointerdown', function (e) { if (done) return; down = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } S.touch(); var p = pt(e); lx = p.x; ly = p.y; at(p); });
    area.addEventListener('pointermove', function (e) {
      if (!down || done) return; S.touch(); var p = pt(e);
      if (lx != null) { var steps = Math.ceil(Math.hypot(p.x - lx, p.y - ly) / 0.12); for (var k = 1; k < steps; k++) at({ x: lx + (p.x - lx) * k / steps, y: ly + (p.y - ly) * k / steps, Rx: p.Rx, Ry: p.Ry }); }
      at(p); lx = p.x; ly = p.y;
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { area.addEventListener(ev, function () { down = false; lx = ly = null; }); });
    return { finish: function () { if (done) return; done = true; if (o.progress) o.progress(1); if (o.onDone) o.onDone(); }, isDone: function () { return done; }, get: function () { return Math.min(1, count / (tot * (o.need || .72))); } };
  };

  /* سحبة قاطعة عبر قرص: كل سحبة تمرّ بالمنتصف تقريباً تُحسب قطعاً (زاويتها مهمة) */
  K.bindSwipe = function (S, area, o) {
    var st = null, cuts = [], done = false;
    area.style.touchAction = 'none';
    area.addEventListener('pointerdown', function (e) { if (done) return; st = { x: e.clientX, y: e.clientY }; try { area.setPointerCapture(e.pointerId); } catch (x) { } S.touch(); });
    function end(e) {
      if (!st || done) { st = null; return; }
      var r = rectOf(area), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = Math.min(r.width, r.height) / 2;
      var dx = e.clientX - st.x, dy = e.clientY - st.y, len = Math.hypot(dx, dy); var sx = st.x, sy = st.y; st = null;
      if (len < R * 0.9) return;
      // المسافة من المركز إلى المستقيم
      var dist = Math.abs(dx * (sy - cy) - (sx - cx) * dy) / len;
      if (dist > R * 0.5) return;
      var a = ((Math.atan2(dy, dx) * 180 / Math.PI) % 180 + 180) % 180;
      for (var i = 0; i < cuts.length; i++) { var d = Math.abs(cuts[i] - a); d = Math.min(d, 180 - d); if (d < 28) return; }
      cuts.push(a);
      if (o.onCut) o.onCut(a, cuts.length, { x: sx - cx, y: sy - cy, ex: e.clientX - cx, ey: e.clientY - cy, R: R });
      if (cuts.length >= o.n) { done = true; if (o.onDone) o.onDone(); }
    }
    area.addEventListener('pointerup', end); area.addEventListener('pointercancel', function () { st = null; });
    return { cuts: cuts, isDone: function () { return done; }, finish: function () { if (done) return; done = true; if (o.onDone) o.onDone(); } };
  };

  /* خطأ لطيف (اهتزاز وصوت) */
  K.oops = function (S, el, shake) { S.errors++; if (el && shake) kit.wrong(el); else if (B.audio) B.audio.play('wrong'); };

  /* طيران عنصر إلى وجهة (لتنفيذ آلي أو نقرة بديلة عن السحب) */
  K.flyTo = async function (S, el, target, o) {
    o = o || {};
    el.getAnimations().forEach(function (a) { if (a.playState === 'finished') a.cancel(); });
    el.style.transform = '';
    var a = kit.center(el, S.stage), b = kit.center(target, S.stage);
    var dx = b.x - a.x + (o.dx || 0), dy = b.y - a.y + (o.dy || 0);
    if (B.audio) B.audio.play('pick');
    await UI.anim(el, [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 40) + 'px) scale(1.15)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (o.scale || 0.8) + ')' }], { dur: o.dur || 620, easing: 'ease-in-out', fill: 'forwards' });
  };

  /* ═════════ وعاء: قدر / وعاء خلط / وعاء تقديم (سائل وقطع وفقاعات وبخار) ═════════ */
  var VES = {
    pot: {
      vb: '0 0 240 200', open: [120, 63, 86, 18], surf: [80, 15, 101, 68], w: 240, h: 200,
      back: function () { return KA.sh(120, 188, 100, 8, 0.2) + KA.Rc(2, 74, 32, 14, 7, KA.U('steelv'), KA.S('#7A869D', 1.4)) + KA.Rc(206, 74, 32, 14, 7, KA.U('steelv'), KA.S('#7A869D', 1.4)) + KA.P('M26 62L36 160Q38 174 54 174H186Q202 174 204 160L214 62Z', KA.U('red'), KA.S('#8A1B2B', 1.6)) + KA.P('M42 74L48 150', '', KA.S('#fff', 7, ' opacity=".28"')) + KA.P('M36 150H204', '', KA.S('#8A1B2B', 2, ' opacity=".35"')) + KA.E(120, 62, 96, 23, KA.U('steel'), KA.S('#7A869D', 1.5)) + KA.E(120, 63, 86, 18, '#3A4258') + KA.E(120, 64, 80, 14, '#2C3348'); },
      front: function () { return KA.E(120, 63, 87, 19, 'none', KA.S('#DCE3EE', 2.4, ' opacity=".9"')); }
    },
    mix: {
      vb: '0 0 240 150', open: [120, 54, 100, 20], surf: [93, 17, 80, 56], w: 240, h: 150,
      back: function () { return KA.sh(120, 142, 94, 8, 0.2) + KA.P('M10 52C10 108 56 138 120 138C184 138 230 108 230 52Z', KA.U('teal'), KA.S('#146A64', 1.8)) + KA.P('M30 84C44 110 78 126 112 128', '', KA.S('#fff', 5, ' opacity=".35"')) + KA.E(120, 52, 110, 26, '#2FBDB0', KA.S('#146A64', 1.8)) + KA.E(120, 54, 100, 20, '#E9F7F5') + KA.E(120, 58, 92, 15, '#DCEDEA') + KA.Rc(84, 132, 72, 9, 4, '#1F9A91', KA.S('#146A64', 1.2)); },
      front: function () { return KA.E(120, 54, 101, 21, 'none', KA.S('#7FE3D6', 2.4, ' opacity=".9"')); }
    },
    bowl: {
      vb: '0 0 220 140', open: [110, 48, 92, 19], surf: [86, 15, 74, 50], w: 220, h: 140,
      back: function () { return KA.sh(110, 130, 86, 8, 0.18) + KA.P('M12 48C12 100 52 126 110 126C168 126 208 100 208 48Z', KA.U('plate'), KA.S('#B7C2D9', 1.8)) + KA.P('M12 48C12 100 52 126 110 126C168 126 208 100 208 48Z', KA.U('glass'), ' opacity=".18"') + KA.E(110, 48, 98, 24, '#F7F9FD', KA.S('#B7C2D9', 1.8)) + KA.E(110, 50, 90, 19, '#DCE3F2') + KA.P('M30 70Q40 102 70 114', '', KA.S('#fff', 5, ' opacity=".7"')) + KA.Rc(80, 120, 60, 10, 5, '#C9D2E6', KA.S('#B7C2D9', 1.4)); },
      front: function () { return KA.E(110, 48, 93, 20, 'none', KA.S('#F7F9FD', 2.4, ' opacity=".9"')); }
    },
    soup: {
      vb: '0 0 200 130', open: [100, 46, 82, 17], surf: [78, 13, 70, 48], w: 200, h: 130,
      back: function () { return KA.sh(100, 122, 74, 7, 0.2) + KA.P('M10 46C10 96 46 118 100 118C154 118 190 96 190 46Z', '#F6C94E', KA.S('#C9971A', 1.6)) + KA.P('M10 46C10 96 46 118 100 118C154 118 190 96 190 46Z', KA.U('glass'), ' opacity=".12"') + KA.P('M22 70Q34 98 64 108', '', KA.S('#fff', 5, ' opacity=".5"')) + KA.E(100, 46, 90, 22, '#FFE189', KA.S('#C9971A', 1.6)) + KA.E(100, 48, 82, 17, '#B98419') + KA.Rc(66, 112, 68, 9, 4, '#E8B93C', KA.S('#C9971A', 1.2)); },
      front: function () { return KA.E(100, 46, 83, 18, 'none', KA.S('#FFE189', 2.4, ' opacity=".9"')); }
    },
    tin: {
      vb: '0 0 240 130', open: [120, 42, 92, 21], surf: [86, 18, 80, 46], w: 240, h: 130,
      back: function () { return KA.sh(120, 122, 100, 7, 0.2) + KA.P('M20 40V100Q20 118 120 118Q220 118 220 100V40Z', KA.U('steel'), KA.S('#7A869D', 1.6)) + KA.P('M34 60V98', '', KA.S('#fff', 5, ' opacity=".4"')) + KA.E(120, 40, 102, 26, KA.U('steelv'), KA.S('#7A869D', 1.6)) + KA.E(120, 42, 92, 21, '#7F8BA2'); },
      front: function () { return KA.E(120, 42, 93, 22, 'none', KA.S('#E8EDF5', 2.4, ' opacity=".9"')); }
    },
    pan: {
      vb: '0 0 320 160', open: [110, 86, 86, 38], surf: null, w: 320, h: 160,
      back: function () { return KA.sh(110, 146, 100, 8, 0.2) + KA.P('M196 76L300 88Q312 90 311 100Q310 110 298 110L196 100Z', KA.U('panv'), KA.S('#14161F', 1.4)) + KA.C(296, 99, 4, '#6A7390') + KA.E(110, 84, 104, 52, KA.U('pan'), KA.S('#14161F', 1.6)) + KA.E(110, 86, 94, 44, '#2C303D') + KA.E(110, 88, 86, 38, '#3A4054'); },
      front: function () { return KA.E(110, 86, 87, 39, 'none', KA.S('#8C94AB', 2, ' opacity=".6"')); }
    }
  };
  K.VES = VES;
  var vid = 0;
  /* K.vessel(type, o): {el, setLevel(f), setColor(c), addPiece(name,opts), swirl(d), boil(on), steam(on), clear()} */
  K.vessel = function (type, o) {
    o = o || {};
    var G = VES[type], id = 'kc-' + type + (++vid), op = G.open;
    var surf = G.surf, liq = '';
    if (surf) liq = '<ellipse class="liq" cx="' + op[0] + '" cy="' + surf[2] + '" rx="' + surf[0] + '" ry="' + surf[1] + '" fill="' + (o.color || '#6EC6FF') + '"/><ellipse class="sheen" cx="' + op[0] + '" cy="' + (surf[2] - 2) + '" rx="' + (surf[0] * .72) + '" ry="' + (surf[1] * .5) + '" fill="#fff" opacity=".22"/>';
    var bub = '';
    for (var i = 0; i < 7; i++) bub += '<circle class="bb" cx="' + (op[0] + (Math.random() * 1.4 - .7) * op[2] * .7).toFixed(1) + '" cy="' + (op[1] + (Math.random() * 1.2 - .3) * op[3] * .5).toFixed(1) + '" r="' + (3 + Math.random() * 3).toFixed(1) + '" fill="#fff" opacity="0" style="animation-delay:' + (i * 0.37).toFixed(2) + 's"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + G.vb + '" class="kt-vsvg" aria-hidden="true"><defs><clipPath id="' + id + '"><ellipse cx="' + op[0] + '" cy="' + op[1] + '" rx="' + op[2] + '" ry="' + op[3] + '"/></clipPath></defs>' +
      G.back(o) + '<g clip-path="url(#' + id + ')">' + liq + '<g class="pcs"></g><g class="bbs">' + bub + '</g></g>' + G.front(o) + '</svg>';
    var el = h('div', { class: 'kt-ves kt-v-' + type, html: svg });
    var steam = h('div', { class: 'kt-steam' }, h('i'), h('i'), h('i'));
    el.appendChild(steam);
    var V = { el: el, type: type, level: 0, G: G, pieces: [] };
    el._V = V;
    var liqEl = el.querySelector('.liq'), sheen = el.querySelector('.sheen'), pcs = el.querySelector('.pcs'), bbs = el.querySelector('.bbs');
    V.liqY = function () { return surf ? surf[2] - (surf[2] - surf[3]) * V.level : op[1]; };
    V.setLevel = function (f) {
      V.level = clamp(f, 0, 1);
      if (liqEl) { var y = V.liqY(); liqEl.setAttribute('cy', y); sheen.setAttribute('cy', y - 2); }
      V.place();
    };
    V.setColor = function (c, c2) { if (liqEl) liqEl.style.fill = c; if (sheen && c2) sheen.style.fill = c2; };
    V.place = function () {
      V.pieces.forEach(function (p) {
        var ry = surf ? surf[1] : op[3], rx = surf ? surf[0] : op[2];
        var x = op[0] + Math.cos(p.th) * p.rr * rx * .86, y = (surf ? V.liqY() : op[1]) + Math.sin(p.th) * p.rr * ry * .8 - 4;
        p.g.style.transform = 'translate(' + (x - p.s * 50).toFixed(1) + 'px,' + (y - p.s * 50).toFixed(1) + 'px)';
      });
      bbs.style.transform = 'translateY(' + (surf ? (V.liqY() - op[1] + 8) : 0) + 'px)';
    };
    V.addPiece = function (name, opt) {
      opt = opt || {};
      var s = (opt.s || 0.24), g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'pc');
      g.innerHTML = '<g class="pcb" style="animation-delay:' + (-Math.random() * 3).toFixed(2) + 's"><g transform="scale(' + s + ') rotate(' + Math.round(Math.random() * 360) + ' 50 50)">' + inner(art(name, opt.arg)) + '</g></g>';
      pcs.appendChild(g);
      var p = { g: g, th: Math.random() * Math.PI * 2, rr: .2 + Math.random() * .7, s: s, name: name };
      V.pieces.push(p); V.place();
      if (opt.drop !== false) UI.anim(g.firstChild, [{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { dur: 460, easing: 'cubic-bezier(.3,0,.8,1)', fill: 'backwards' });
      return p;
    };
    V.swirl = function (d) { V.pieces.forEach(function (p) { p.th += d * (0.6 + p.rr * 0.5); }); V.place(); };
    V.clearPieces = function () { pcs.innerHTML = ''; V.pieces = []; };
    V.boil = function (on) { el.classList.toggle('boil', !!on); };
    V.steam = function (on) { el.classList.toggle('hot', !!on); };
    V.setLevel(o.level || 0);
    return V;
  };

  K.rnd = kit.rand; K.pick = kit.pick; K.shuffle = kit.shuffle;

  /* ═════════ تسجيل لعبة طبخ ═════════
     cfg: {cls, animals[], round: async (S, level, i, demo) → {errors}, sleeper} */
  K.make = function (id, cfg) {
    var S = null, runner = kit.roundRunner();
    async function run(level, i, demo, alive, setCur) {
      S.reset();
      S.alive = alive; S.setCur = setCur; S.demo = !!demo; S.endDemo = false; S.demoSteps = cfg.demoSteps || 3;
      try { await cfg.round(S, level, i, !!demo); }
      catch (e) { if (e !== DEMO_END) throw e; }
      if (!alive()) return null;
      S.endLoops();
      return { errors: demo ? 0 : Math.min(S.errors, 4) };
    }
    B.games[id] = {
      id: id,
      mount: function (ctx) { S = K.scene(ctx, cfg.cls); K.__last = S; },
      demo: function (ctx) { return runner.run(function (alive, setCur) { return run(1, 0, true, alive, setCur); }); },
      playRound: function (ctx, level, i) { return runner.run(function (alive, setCur) { return run(level, i, false, alive, setCur); }); },
      cancelRound: function () { runner.cancel(); if (S) { S.dead = true; S.endLoops(); if (S.cur) S.cur.cancel(); S.reset(); } },
      outro: function (ctx) { return kit.dusk(ctx); },
      endArt: function () { return kit.endScene(cfg.sleeper || 'bear'); },
      destroy: function () { runner.stop(); if (S) { S.dead = true; S.endLoops(); } S = null; },
      _solveStep: function () { return !!(S && S.cur && S.cur.solve()); }
    };
    return B.games[id];
  };
})();
