/* خطوات الطبخ الجاهزة: كل خطوة تبني محطتها وتنتظر لمس الطفل (سحب/نقر/ضغط/فرك) وتُظهر اليد عند التردد
   ويمكن إنجازها آلياً (للعرض الأول وللاختبار). تستعملها وصفات الألعاب في cooking.js. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen;
  var art = K.art, inner = K.inner, clamp = K.clamp;
  var ST = (K.steps = {});

  /* خضار: اسم الرسمة، رسمة الشرائح، عدد القطع */
  var VEG = {
    tomato: { art: 'tomato', slice: 'sliceTomato', pieces: 4 },
    carrot: { art: 'carrot', slice: 'sliceCarrot', pieces: 5 },
    potato: { art: 'potato', slice: 'slicePotato', pieces: 4 },
    onion: { art: 'onion', slice: 'sliceOnion', pieces: 3 },
    cucumber: { art: 'cucumber', slice: 'sliceCucumber', pieces: 5 },
    pepper: { art: 'pepper', arg: 'r', slice: 'slicePepper', sliceArg: 'r', pieces: 4 },
    mushroom: { art: 'mushroom', slice: 'sliceMushroom', pieces: 3 }
  };
  K.VEG = VEG;
  function vArt(k) { return art(VEG[k].art, VEG[k].arg); }

  function mixHex(a, b, f) {
    function p(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
    var x = p(a), y = p(b), r = [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * f); });
    return '#' + r.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  K.mixHex = mixHex;
  function relPct(el, x, y) { var r = el.getBoundingClientRect(); return { x: (x - r.left) / r.width * 100, y: (y - r.top) / r.height * 100, r: r }; }
  K.relPct = relPct;
  function sparkleAt(S, st, x, y, n) {
    for (var i = 0; i < (n || 3); i++) {
      var s = h('div', { class: 'kt-sparkle', html: B.art.sparkle('#FFFFFF'), style: { left: x + (Math.random() - .5) * 8 + '%', top: y / 0.75 + (Math.random() - .5) * 6 + '%' } });
      st.appendChild(s);
      S.anim(s, [{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: .5 }, { transform: 'scale(0) rotate(180deg)', opacity: 0 }], { dur: 900, delay: i * 120 }).then((function (e) { return function () { e.remove(); }; })(s));
    }
  }
  K.sparkleAt = sparkleAt;

  /* ═════════ جمع المكوّنات في السلة ═════════ */
  ST.gather = async function (S, spec) {
    var need = {}, total = 0, got = [];
    spec.need.forEach(function (n) { need[n.k] = n.n; total += n.n; });
    S.state.need = need;
    var st = S.show('gather', null);
    var basket = K.it(st, art('basket'), 50, 44, 50, 'kt-basket bare');
    var row = h('div', { class: 'kt-need' }); st.appendChild(row);
    var nds = {};
    spec.need.forEach(function (n) { nds[n.k] = []; for (var i = 0; i < n.n; i++) { var d = h('div', { class: 'kt-nd', html: vArt(n.k) }); row.appendChild(d); nds[n.k].push(d); } });
    var list = [];
    spec.need.forEach(function (n) { for (var i = 0; i < n.n; i++) list.push(n.k); });
    (spec.extra || []).forEach(function (k) { list.push(k); });
    list = kit.shuffle(list);
    var chips = list.map(function (k) { var c = h('div', { class: 'kt-chip', html: vArt(k) }); c._k = k; return c; });
    S.setTray(chips);
    UI.anim(basket, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { dur: 480, easing: UI.SPRING, fill: 'backwards' });

    await S.task({ name: 'gather',
      hint: async function (t) { var c = chips.filter(function (c) { return !c._used && need[c._k] > 0; })[0]; if (c) await S.hint.drag(t, c, basket); },
      solve: async function (finish) {
        var c;
        while ((c = chips.filter(function (c) { return !c._used && need[c._k] > 0; })[0])) { await K.flyTo(S, c, basket, { scale: 0.7 }); place(c); await S.sleep(260); }
        await S.sleep(300); finish();
      },
      setup: function (t) {
        chips.forEach(function (c) {
          K.bindDrag(S, c, {
            drop: function (el, x, y) { if (!K.hit(basket, x, y, 34)) return false; if (!place(el)) { K.oops(S, null, false); return false; } return true; },
            tap: function (el) { if (!need[el._k] || el._used) { K.oops(S, el, true); return; } K.flyTo(S, el, basket, { scale: 0.7 }).then(function () { place(el); }); }
          });
        });
        t._place = place;
      }
    });
    function place(c) {
      var k = c._k;
      if (c._used || !(need[k] > 0)) return false;
      need[k]--; c._used = true; c.classList.add('gone'); c.style.transform = '';
      var nd = nds[k].shift(); if (nd) { nd.classList.add('got'); UI.anim(nd, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { dur: 420, easing: UI.SPRING, fill: 'none' }); }
      var idx = got.length; got.push(k);
      var mini = K.it(st, vArt(k), 40 + (idx % 4) * 7 + K.ang() * 1.2, 36 - Math.floor(idx / 4) * 4, 14);
      K.popIn(mini); if (B.audio) B.audio.play('plop');
      if (got.length >= total && S.cur) { var t = S.cur; S.sleep(500).then(function () { t.finish(); }); }
      return true;
    }
    S.setTray([]);
    return got;
  };

  /* ═════════ غسل الخضار تحت الحنفية (فرك) ═════════ */
  ST.wash = async function (S, kinds) {
    var st = S.show('sink', null);
    var sink = K.it(st, art('sink'), 50, 37, 90, 'bare');
    var n = kinds.length, xs = n === 1 ? [50] : n === 2 ? [38, 62] : [30, 50, 70];
    var items = kinds.map(function (k, i) { var e = K.it(st, vArt(k), xs[i % xs.length], 42, 20, 'kt-wb'); e.style.animation = 'ktBob 2.4s ease-in-out infinite'; e.style.animationDelay = (-i * 0.7) + 's'; K.popIn(e, i * 120); return e; });
    var area = K.it(st, '', 50, 42, 62, 'kt-rub'); area.style.height = (26 / 0.75) + '%'; area.style.zIndex = 20;
    var stream = h('div', { class: 'kt-stream', style: { left: '59.8%', top: (17 / 0.75) + '%', width: '2.9%', height: (26 / 0.75) + '%' } }); st.appendChild(stream);
    UI.anim(stream, [{ transform: 'scaleY(0)', transformOrigin: '50% 0' }, { transform: 'scaleY(1)', transformOrigin: '50% 0' }], { dur: 500, fill: 'backwards' });
    if (B.audio) B.audio.play('splash');
    var foams = [], rub;
    await S.task({ name: 'wash',
      hint: function (t) { return S.hint.rub(t, area); },
      solve: async function (finish) { for (var i = 1; i <= 6; i++) { onMove(0, 0, i / 6, 0, true); await S.sleep(160); } rub.finish(); },
      setup: function (t) {
        rub = K.bindRub(S, area, {
          need: 2.6, sound: 'scrub',
          onMove: onMove,
          onDone: function () {
            foams.forEach(function (f) { UI.anim(f, [{ opacity: 1 }, { opacity: 0, transform: 'scale(1.5)' }], { dur: 700 }).then(function () { f.remove(); }); });
            items.forEach(function (e, i) { var c = (function () { return { x: parseFloat(e.style.left), y: parseFloat(e.style.top) * 0.75 }; })(); sparkleAt(S, st, c.x, c.y, 3); K.popIn(e, i * 100, 380); });
            stream.remove(); if (B.audio) { B.audio.play('splash'); B.audio.play('sparkle'); }
            S.sleep(900).then(t.finish);
          }
        });
      }
    });
    function onMove(x, y, f, d, auto) {
      if (foams.length < 46 && (auto || Math.random() < 0.55)) {
        var p = auto ? { x: 30 + Math.random() * 40, y: 46 + Math.random() * 20 } : (function () { var q = relPct(st, x, y); return { x: q.x, y: q.y }; })();
        var fo = h('div', { class: 'kt-foam', style: { left: p.x + '%', top: p.y + '%', transform: 'scale(' + (0.6 + Math.random() * 0.8) + ')' } });
        st.appendChild(fo); foams.push(fo);
      }
    }
  };

  /* ═════════ تقطيع على اللوح (نقرات) ═════════ */
  ST.chop = async function (S, kinds, taps) {
    var st = S.show('board', null);
    st.appendChild(K.it(null, art('board'), 50, 44, 90, 'bare'));
    var n = kinds.length, xs = n === 1 ? [50] : n === 2 ? [36, 64] : [26, 50, 74];
    var knife = K.it(st, art('knife'), 80, 16, 36, 'kt-knife');
    var pieces = [], doneN = 0, els = [];
    UI.anim(knife, [{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 420, fill: 'backwards' });
    kinds.forEach(function (k, i) { var e = K.it(st, vArt(k), xs[i], 43, 24, 'kt-hot kt-chopme'); e._k = k; e._i = i; K.popIn(e, i * 120); els.push(e); });
    await S.task({ name: 'chop',
      hint: async function (t) { var e = els.filter(function (e) { return !e._done; })[0]; if (e) await S.hint.tap(t, e); },
      solve: async function (finish) { var e; while ((e = els.filter(function (e) { return !e._done; })[0])) { for (var k = 0; k < taps; k++) { if (!e._tapNow()) break; await S.sleep(330); } await S.sleep(250); } },
      setup: function (t) {
        els.forEach(function (e) {
          K.bindTaps(S, e, taps, {
            onTap: function (el, k) { cut(el, k); },
            onDone: function (el) {
              S.sleep(260).then(function () {
                var x = parseFloat(el.style.left), y = parseFloat(el.style.top) * 0.75, v = VEG[el._k];
                el.remove();
                for (var i = 0; i < v.pieces; i++) {
                  var ang = (i / v.pieces) * Math.PI * 2 + 0.4, pe = K.it(st, art(v.slice, v.sliceArg), x + Math.cos(ang) * 6.5, y + Math.sin(ang) * 4 + 3, 12, 'kt-pc');
                  pe.style.transform = 'rotate(' + Math.round(Math.random() * 120 - 60) + 'deg)'; K.popIn(pe, i * 70);
                  pieces.push({ k: el._k, slice: v.slice, arg: v.sliceArg });
                }
                if (B.audio) B.audio.play('plop');
                doneN++; if (doneN >= kinds.length) S.sleep(700).then(t.finish);
              });
            }
          });
        });
      }
    });
    function cut(el, k) {
      var x = parseFloat(el.style.left), y = parseFloat(el.style.top) * 0.75;
      K.at(knife, x + 6, y - 12);
      S.sleep(150).then(function () {
        knife.classList.add('chop'); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
        if (B.audio) B.audio.play('chop');
        var ln = h('div', { class: 'kt-cutline', style: { left: (x - 8) + '%', top: ((y + (k - 2) * 1.6) / 0.75) + '%', width: '16%', transform: 'rotate(' + (-8 + k * 5) + 'deg)', background: 'rgba(120,60,20,.5)', boxShadow: 'none', height: '2px' } });
        st.appendChild(ln);
        S.sleep(130).then(function () { knife.classList.remove('chop'); });
      });
    }
    S.setTray([]);
    return pieces;
  };

  /* ═════════ طبق القطع (يُسحب إلى القدر) ═════════ */
  function pileHtml(pieces) {
    var o = inner(art('plate')), n = Math.min(pieces.length, 11);
    for (var i = 0; i < n; i++) {
      var a = i * 2.4, rr = 0.25 + (i % 4) * 0.17, x = 120 + Math.cos(a) * rr * 56, y = 49 + Math.sin(a) * rr * 14;
      o += '<g transform="translate(' + (x - 11).toFixed(1) + ' ' + (y - 11 - 3).toFixed(1) + ') rotate(' + (i * 53 % 90) + ' 11 11) scale(.22)">' + inner(art(pieces[i].slice, pieces[i].arg)) + '</g>';
    }
    return KA.svg('0 0 240 100', o);
  }
  K.pileHtml = pileHtml;
  ST.addPile = async function (S, o) {
    var pile = K.it(o.st, pileHtml(o.pieces), o.x || 18, o.y || 60, 30, 'kt-hot kt-pile');
    K.popIn(pile);
    var vessel = o.vessel, added = false;
    await S.task({ name: 'addPile',
      hint: function (t) { return S.hint.drag(t, pile, vessel.el); },
      solve: async function (finish) { await K.flyTo(S, pile, vessel.el, { scale: .8, dy: -30 }); await drop(); },
      setup: function (t) {
        K.bindDrag(S, pile, { drop: function (el, x, y) { if (!K.hit(vessel.el, x, y, 26)) return false; drop(); return true; }, tap: function () { K.flyTo(S, pile, vessel.el, { scale: .8, dy: -30 }).then(drop); } });
        t._drop = drop;
      }
    });
    async function drop() {
      if (added) return; added = true;
      var t = S.cur;
      UI.anim(pile, [{ transform: pile.style.transform || 'none' }, { transform: (pile.style.transform || '') + ' rotate(-30deg)' }], { dur: 300, fill: 'forwards' });
      for (var i = 0; i < o.pieces.length; i++) { vessel.addPiece(o.pieces[i].slice, { arg: o.pieces[i].arg, s: .2 }); if (B.audio) B.audio.play('plop'); await S.sleep(150); }
      UI.anim(pile, [{ opacity: 1 }, { opacity: 0 }], { dur: 400, fill: 'forwards' });
      await S.sleep(500); if (t) t.finish();
    }
  };

  /* ═════════ سكب سائل بالضغط المستمر ═════════ */
  ST.pour = async function (S, o) {
    var jug = K.it(o.st, art(o.art || 'jug'), o.jx, o.jy, o.jw || 26, 'kt-hot kt-jug'), V = o.vessel, f0 = o.from || 0, f1 = o.to || 0.8, stream = null, loop = null, hold;
    K.popIn(jug);
    var col = o.color || '#6EC6FF';
    function mk() {
      if (stream) return;
      var jr = jug.getBoundingClientRect(), vr = V.el.getBoundingClientRect(), sr = S.stage.getBoundingClientRect(), svb = V.G.vb.split(' ');
      var spoutX = jr.left + jr.width * (o.spout != null ? o.spout : 0.08), top = jr.top + jr.height * 0.5;
      var y1 = vr.top + vr.height * (V.liqY() / (+svb[3])) - 2;
      spoutX = clamp(spoutX, vr.left + vr.width * .25, vr.right - vr.width * .25);
      stream = h('div', { class: 'kt-pour', style: { left: (spoutX - sr.left - 5) + 'px', top: (top - sr.top) + 'px', height: Math.max(10, y1 - top) + 'px', width: '10px', '--pc': col } });
      S.stage.appendChild(stream);
      UI.anim(stream, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { dur: 220, fill: 'backwards' });
    }
    function upd(f) {
      V.setLevel(f0 + (f1 - f0) * f);
      if (stream && o.vessel.liqY) { var sr = S.stage.getBoundingClientRect(), vr = V.el.getBoundingClientRect(), svb = V.G.vb.split(' '); var y1 = vr.top + vr.height * (V.liqY() / (+svb[3])) - 2, top = parseFloat(stream.style.top) + sr.top; stream.style.height = Math.max(10, y1 - top) + 'px'; }
      if (loop) loop.set(f);
      if (o.onProgress) o.onProgress(f);
    }
    function begin() { jug.classList.add('pouring'); if (o.color) V.setColor(o.color, o.sheen); loop = S.loop('pour'); setTimeout(function () { if (hold && hold.get() < 1 && jug.classList.contains('pouring')) mk(); }, 260); }
    function stop() { jug.classList.remove('pouring'); if (loop) { loop.stop(); loop = null; } if (stream) { var s = stream; stream = null; UI.anim(s, [{ opacity: .95 }, { opacity: 0 }], { dur: 250 }).then(function () { s.remove(); }); } }
    await S.task({ name: 'pour',
      hint: function (t) { return S.hint.hold(t, jug); },
      solve: async function (finish) { begin(); await S.sleep(300); for (var i = 1; i <= 8; i++) { hold.set(i / 8); upd(i / 8); await S.sleep(140); } hold.finish(); },
      setup: function (t) {
        hold = K.bindHold(S, jug, { secs: o.secs || 2.4, start: 0, begin: begin, stop: stop, progress: upd, done: function () { stop(); S.sleep(450).then(t.finish); } });
      }
    });
    jug.classList.remove('pouring'); UI.anim(jug, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { jug.remove(); });
  };

  /* ═════════ صبّ محتوى وعاء في وعاء آخر: يضغط الطفل على الوعاء فيميل ويصبّ ═════════ */
  ST.pourBowl = async function (S, o) {
    var bowlEl = o.bowlEl, target = o.target, stream = null, loop = null, hold;
    bowlEl.classList.add('kt-hot', 'kt-jug2');
    function mk() {
      if (stream) return; var br = bowlEl.getBoundingClientRect(), pr = target.el.getBoundingClientRect(), sr = S.stage.getBoundingClientRect();
      var x = clamp(br.left + br.width * 0.12, pr.left + pr.width * .3, pr.right - pr.width * .3), top = br.top + br.height * 0.55, y1 = pr.top + pr.height * (o.hitY || 0.5);
      stream = h('div', { class: 'kt-pour', style: { left: (x - sr.left - 5) + 'px', top: (top - sr.top) + 'px', height: Math.max(10, y1 - top) + 'px', width: '10px', '--pc': o.color || '#FFD94A' } });
      S.stage.appendChild(stream);
      UI.anim(stream, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { dur: 220, fill: 'backwards' });
    }
    function upd(f) { if (o.fill) o.fill(f); if (o.source) o.source.setLevel(Math.max(0, (o.sourceLevel != null ? o.sourceLevel : 0.55) * (1 - f))); if (loop) loop.set(f); }
    function begin() { bowlEl.classList.add('tilt'); loop = S.loop('pour'); setTimeout(function () { if (hold && !hold.isDone() && bowlEl.classList.contains('tilt')) mk(); }, 400); }
    function stop() { bowlEl.classList.remove('tilt'); if (loop) { loop.stop(); loop = null; } if (stream) { var s = stream; stream = null; s.remove(); } }
    await S.task({ name: 'pourBowl',
      hint: function (t) { return S.hint.hold(t, bowlEl); },
      solve: async function () { begin(); await S.sleep(420); for (var i = 1; i <= 8; i++) { hold.set(i / 8); upd(i / 8); await S.sleep(140); } hold.finish(); },
      setup: function (t) { hold = K.bindHold(S, bowlEl, { secs: o.secs || 2.2, begin: begin, stop: stop, progress: upd, done: function () { stop(); if (o.source) { o.source.setLevel(0); o.source.clearPieces(); } S.sleep(500).then(t.finish); } }); }
    });
    bowlEl.classList.remove('kt-hot', 'tilt'); UI.anim(bowlEl, [{ opacity: 1 }, { opacity: 0 }], { dur: 350, fill: 'forwards' }).then(function () { bowlEl.remove(); });
  };

  /* ═════════ اللهب: إشعال، غليان مع شريط وقت، ثم إطفاء ═════════ */
  function flamesHtml(n) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="kt-fl">' + art('flame') + '</div>'; return s; }
  K.flamesHtml = flamesHtml;
  ST.heat = async function (S, o) {
    var knob = K.it(o.st, art('knob', 0), o.kx, o.ky, 22, 'kt-hot kt-knob'), V = o.vessel, phase = 0, loopF = null, loopB = null;
    var fl = o.flames || K.it(o.st, flamesHtml(7), o.fx, o.fy, o.fw || 40, 'kt-flames');
    var bar = K.it(o.st, '<i></i>', 50, 5.5, 54, 'kt-bar'); bar.style.opacity = '0'; var barI = bar.firstChild;
    K.popIn(knob);
    function setKnob(on) { knob.innerHTML = art('knob', on ? 1 : 0); }
    async function ignite() {
      phase = 1; setKnob(true); fl.classList.add('on'); V.boil(true); V.steam(true);
      if (B.audio) B.audio.play('ignite'); loopF = S.loop('fire'); loopB = S.loop('boil');
      bar.style.opacity = '1';
      var secs = o.secs || 3.6, steps = 24;
      for (var i = 1; i <= steps; i++) { await S.sleep(secs * 1000 / steps); barI.style.width = (i / steps * 100) + '%'; if (o.onCook) o.onCook(i / steps); }
      phase = 2; knob.classList.add('ready'); if (B.audio) B.audio.play('ding');
      if (S.cur) S.cur.touch();
    }
    async function off() {
      phase = 3; knob.classList.remove('ready'); setKnob(false); fl.classList.remove('on');
      if (loopF) loopF.stop(); if (loopB) loopB.stop(); V.boil(false);
      bar.style.opacity = '0'; if (B.audio) B.audio.play('soft');
      await S.sleep(700); V.steam(false);
      var t = S.cur; if (t) t.finish();
    }
    await S.task({ name: 'heat',
      hint: async function (t) { if (phase === 0 || phase === 2) await S.hint.tap(t, knob); },
      solve: async function (finish) { if (phase === 0) { ignite(); } while (phase < 2) await S.sleep(200); await S.sleep(300); await off(); },
      setup: function (t) {
        knob.addEventListener('pointerdown', function () { t.touch(); if (phase === 0) ignite(); else if (phase === 2) off(); });
      }
    });
    knob.remove(); bar.remove();
  };

  /* ═════════ تحريك بملعقة (دوائر) ═════════ */
  ST.stir = async function (S, o) {
    var V = o.vessel, st = o.st, tool = o.tool || 'spoon', sw = o.toolW || 10, down = false;
    var sp = h('div', { class: 'kt-follow kt-tool', html: art(tool), style: { width: sw + '%' } });
    if (tool === 'spoon') sp.firstChild.style.transform = 'rotate(180deg)';
    st.appendChild(sp);
    function setTool(px, py) {
      var r = st.getBoundingClientRect(), vr = V.el.getBoundingClientRect(), vb = V.G.vb.split(' ').map(Number);
      var cx = vr.left + vr.width / 2, cy = vr.top + vr.height * V.G.open[1] / vb[3];
      var rx = vr.width * V.G.open[2] / vb[2] * 0.5, ry = vr.height * V.G.open[3] / vb[3] * 0.5;
      var x = cx + clamp(px - cx, -rx, rx), y = cy + clamp(py - cy, -ry, ry), th = sp.offsetHeight || sw / 100 * r.width * 2.5;
      sp.style.left = ((x - r.left) / r.width * 100) + '%'; sp.style.top = ((y - r.top - th * 0.3) / r.height * 100) + '%';
    }
    (function rest() { var vr = V.el.getBoundingClientRect(); setTool(vr.left + vr.width * 0.58, vr.top + vr.height * 0.3); })();
    K.popIn(sp);
    var loop = null, rub;
    await S.task({ name: 'stir',
      hint: function (t) { return S.hint.circle(t, V.el); },
      solve: async function (finish) { for (var i = 1; i <= 10; i++) { V.swirl(0.7); onMove(0, 0, i / 10, 0, true); await S.sleep(120); } rub.finish(); },
      setup: function (t) {
        rub = K.bindRub(S, V.el, {
          need: o.need || 3.2,
          onStart: function (e) { setTool(e.clientX, e.clientY); loop = S.loop(o.sound || 'stir'); },
          onEnd: function () { if (loop) { loop.stop(); loop = null; } },
          onMove: function (x, y, f, d, auto) { if (!auto) setTool(x, y); onMove(x, y, f, d, auto); },
          onDone: function () { if (loop) { loop.stop(); loop = null; } if (B.audio) B.audio.play('sparkle'); S.sleep(500).then(t.finish); }
        });
        V.el.style.touchAction = 'none';
      }
    });
    function onMove(x, y, f, d, auto) {
      if (!auto) V.swirl(d / 90);
      if (o.onProgress) o.onProgress(f);
    }
    UI.anim(sp, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { sp.remove(); });
  };

  /* ═════════ رشّ الملح (نقرات) ═════════ */
  ST.season = async function (S, o) {
    var st = o.st, V = o.vessel, shaker = K.it(st, art('salt'), o.sx, o.sy, 17, 'kt-hot kt-shaker');
    K.popIn(shaker);
    var n = o.n || 3;
    await S.task({ name: 'season',
      hint: function (t) { return S.hint.tap(t, shaker); },
      solve: async function (finish) { for (var i = 0; i < n; i++) { if (!shaker._tapNow()) break; await S.sleep(520); } },
      setup: function (t) {
        K.bindTaps(S, shaker, n, {
          onTap: function () {
            if (B.audio) B.audio.play('shake');
            UI.anim(shaker, [{ transform: 'rotate(0)' }, { transform: 'rotate(-70deg) translate(-4px,0)' }, { transform: 'rotate(-60deg)' }, { transform: 'rotate(0)' }], { dur: 520, fill: 'none' });
            var sr = st.getBoundingClientRect(), r = shaker.getBoundingClientRect(), vr = V.el.getBoundingClientRect();
            for (var i = 0; i < 12; i++) {
              var g = h('div', { class: 'kt-grain', style: { left: (r.left - sr.left + r.width * 0.2 + Math.random() * 8) + 'px', top: (r.top - sr.top + r.height * 0.45) + 'px' } });
              st.appendChild(g);
              var dx = (vr.left + vr.width * (0.3 + Math.random() * 0.4)) - r.left - r.width * 0.2, dy = (vr.top + vr.height * 0.3) - r.top - r.height * 0.45;
              S.anim(g, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1, offset: .8 }, { transform: 'translate(' + dx + 'px,' + (dy + 6) + 'px)', opacity: 0 }], { dur: 600 + Math.random() * 300, delay: 160 + i * 25, easing: 'ease-in' }).then((function (e) { return function () { e.remove(); }; })(g));
            }
          },
          onDone: function () { S.sleep(900).then(t.finish); }
        });
      }
    });
    UI.anim(shaker, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { shaker.remove(); });
  };

  /* ═════════ الغرف بالمغرفة من القدر إلى الوعاء ═════════ */
  ST.ladle = async function (S, o) {
    var st = o.st, pot = o.pot, bowl = o.bowl, scoops = o.scoops || 2, done = 0, scooped = false;
    var lhtml = art('ladle').replace('</svg>', '<ellipse class="lsoup" cx="44" cy="97" rx="24" ry="5" fill="' + (o.color || '#EE9A2C') + '" opacity="0"/></svg>');
    var ladle = K.it(st, lhtml, o.lx, o.ly, 13, 'kt-hot kt-ladle');
    K.popIn(ladle);
    var soupEl = ladle.querySelector('.lsoup');
    await S.task({ name: 'ladle',
      hint: async function (t) {
        var a = kit.center(ladle, S.stage), b = kit.center(pot.el, S.stage), c = kit.center(bowl.el, S.stage);
        await S.hint.path(t, [{ x: a.x, y: a.y }, { x: b.x, y: b.y }, { x: c.x, y: c.y }]);
      },
      solve: async function (finish) {
        while (done < scoops) {
          await K.flyTo(S, ladle, pot.el, { scale: .9 }); mark(true); await S.sleep(260);
          await K.flyTo(S, ladle, bowl.el, { scale: .9, dy: -20 }); give(); await S.sleep(300);
          ladle.style.transform = '';
        }
      },
      setup: function (t) {
        K.bindDrag(S, ladle, {
          move: function (el, e) { if (K.hit(pot.el, e.clientX, e.clientY, 0) && !scooped) mark(true); },
          drop: function (el, x, y) {
            if (K.hit(bowl.el, x, y, 20) && scooped) { give(); return false; }
            if (K.hit(bowl.el, x, y, 20) && !scooped) { K.oops(S, null, false); return false; }
            return false;
          },
          tap: function () { K.oops(S, ladle, true); }
        });
      }
    });
    function mark(on) { scooped = on; soupEl.setAttribute('opacity', on ? '1' : '0'); if (on) { if (B.audio) B.audio.play('splash'); pot.setLevel(Math.max(.35, pot.level - 0.1)); } }
    function give() {
      if (!scooped) return; mark(false); done++;
      bowl.setLevel(done / scoops * 0.8); if (B.audio) B.audio.play('plop');
      if (o.onScoop) o.onScoop(done / scoops);
      if (done >= scoops && S.cur) { var t = S.cur; S.sleep(600).then(function () { t.finish(); }); }
    }
    UI.anim(ladle, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { ladle.remove(); });
  };

  /* ═════════ تقديم الطبق للزبون (سحب) ═════════ */
  ST.deliver = async function (S, o) {
    var el = o.el, C = S.customer, ok = false; S.state.deliverEl = el;
    el.classList.add('kt-hot'); el.style.zIndex = 40;
    el.classList.add('kt-hint-glow');
    await S.task({ name: 'deliver',
      hint: function (t) { return S.hint.drag(t, el, C.person); },
      solve: async function (finish) { await K.flyTo(S, el, C.person, { scale: .55, dy: 10, dur: 800 }); accept(); },
      setup: function (t) {
        K.bindDrag(S, el, { drop: function (e2, x, y) { if (!K.hit(S.cust, x, y, 10)) return false; flyIn(e2); return true; }, tap: function () { K.flyTo(S, el, C.person, { scale: .55, dy: 10, dur: 800 }).then(accept); } });
      }
    });
    function flyIn() { accept(); }
    function accept() {
      if (ok) return; ok = true; var t = S.cur;
      if (t) t.touch();
      C.eat(el, o.sound, o.bite).then(function () { if (t) t.finish(); });
    }
  };

  /* ═════════ كسر البيض في وعاء ═════════ */
  ST.crack = async function (S, o) {
    var st = S.show('crack', null), V = o.vessel, n = o.n, xs = n === 1 ? [50] : n === 2 ? [34, 66] : [24, 50, 76];
    V.el.style.left = '50%'; V.el.style.top = (50 / 0.75) + '%'; V.el.style.width = '54%'; st.appendChild(V.el);
    var eggs = [], cracked = 0;
    for (var i = 0; i < n; i++) { var e = K.it(st, art('egg', i % 2 === 1), xs[i], 17, 17, 'kt-hot kt-egg'); K.popIn(e, i * 130); eggs.push(e); }
    await S.task({ name: 'crack',
      hint: async function (t) { var e = eggs.filter(function (e) { return !e._done; })[0]; if (e) await S.hint.tap(t, e); },
      solve: async function (finish) { var e; while ((e = eggs.filter(function (e) { return !e._done; })[0])) { e._tapNow(); await S.sleep(450); e._tapNow(); await S.sleep(900); } },
      setup: function (t) {
        eggs.forEach(function (e, i) {
          K.bindTaps(S, e, 2, {
            onTap: function (el, k) {
              if (B.audio) B.audio.play('crack');
              if (k === 1) { el.innerHTML = art('eggCracked'); UI.anim(el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { dur: 360, fill: 'none' }); }
              else split(el, i);
            },
            onDone: function () { }
          });
        });
        t._eggs = eggs;
      }
    });
    function split(el, i) {
      var x = parseFloat(el.style.left), y = parseFloat(el.style.top) * 0.75;
      var top = K.it(st, art('eggShellTop'), x - 3, y - 4, 14, 'kt-shell'), bot = K.it(st, art('eggShellBottom'), x + 3, y + 4, 14, 'kt-shell');
      el.innerHTML = ''; el._done = true;
      S.anim(top, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(-30px,-26px) rotate(-40deg)', opacity: 0 }], { dur: 700 }).then(function () { top.remove(); });
      S.anim(bot, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(30px,10px) rotate(40deg)', opacity: 0 }], { dur: 700 }).then(function () { bot.remove(); });
      var yo = h('div', { class: 'kt-shell', html: art('yolk'), style: { left: x + '%', top: (y / 0.75) + '%', width: '10%', zIndex: 30 } });
      st.appendChild(yo);
      var vr = V.el.getBoundingClientRect(), sr = st.getBoundingClientRect(), yr = yo.getBoundingClientRect();
      var dy = (vr.top + vr.height * .4) - (yr.top + yr.height / 2), dx = (vr.left + vr.width * (0.35 + 0.3 * Math.random())) - (yr.left + yr.width / 2);
      S.anim(yo, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + dy * .4 + 'px)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1 }], { dur: 620, delay: 200, easing: 'cubic-bezier(.4,0,.8,1)' }).then(function () {
        yo.remove(); V.addPiece('yolk', { s: .34 }); V.setLevel(Math.min(0.55, V.level + 0.16)); if (B.audio) B.audio.play('plop');
      });
      cracked++;
      if (cracked >= n && S.cur) { var t = S.cur; S.sleep(1400).then(function () { t.finish(); }); }
    }
    S.setTray([]);
  };

  /* ═════════ خفق (تحريك سريع بالمضرب) ═════════ */
  ST.whisk = async function (S, o) {
    var V = o.vessel, st = o.st;
    var wk = h('div', { class: 'kt-follow', html: art('whisk'), style: { width: '13%' } }); st.appendChild(wk);
    function setTool(px, py) {
      var r = st.getBoundingClientRect(), vr = V.el.getBoundingClientRect(), svb = V.G.vb.split(' ');
      var cx = vr.left + vr.width / 2, cy = vr.top + vr.height * (V.G.open[1] / (+svb[3]));
      var rx = vr.width * (V.G.open[2] / (+svb[2])) * .5, ry = vr.height * (V.G.open[3] / (+svb[3])) * .5;
      var dx = clamp(px - cx, -rx, rx), dy = clamp(py - cy, -ry, ry);
      wk.style.left = ((cx + dx - r.left) / r.width * 100) + '%'; wk.style.top = ((cy + dy - r.top - (wk.offsetHeight || 60) * 0.3) / r.height * 100) + '%';
    }
    (function () { var vr = V.el.getBoundingClientRect(); setTool(vr.left + vr.width * .6, vr.top + vr.height * .3); })();
    K.popIn(wk);
    var loop = null, rub;
    await S.task({ name: 'whisk',
      hint: function (t) { return S.hint.circle(t, V.el); },
      solve: async function (finish) { for (var i = 1; i <= 10; i++) { prog(i / 10, true); await S.sleep(110); } rub.finish(); },
      setup: function (t) {
        rub = K.bindRub(S, V.el, {
          need: 3.4,
          onStart: function (e) { setTool(e.clientX, e.clientY); loop = S.loop('whisk'); },
          onEnd: function () { if (loop) { loop.stop(); loop = null; } },
          onMove: function (x, y, f, d, auto) { if (!auto) setTool(x, y); prog(f, auto); },
          onDone: function () { if (loop) { loop.stop(); loop = null; } prog(1, true); if (B.audio) B.audio.play('sparkle'); S.sleep(600).then(t.finish); }
        });
        V.el.style.touchAction = 'none';
      }
    });
    function prog(f, auto) {
      V.setColor(mixHex(o.from || '#FFF4D6', o.to || '#FFD35A', f));
      if (f > .5 && V.pieces.length) V.clearPieces();
      V.swirl(0.15);
    }
    UI.anim(wk, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { wk.remove(); });
  };

  /* ═════════ نقل شيء من مكان إلى آخر بالسحب (عام) ═════════ */
  ST.moveTo = async function (S, o) {
    var el = o.el, target = o.target, moved = false;
    el.classList.add('kt-hot');
    await S.task({ name: 'moveTo',
      hint: function (t) { return S.hint.drag(t, el, target); },
      solve: async function (finish) { await K.flyTo(S, el, target, { scale: o.scale || .9, dur: 650 }); land(); },
      setup: function (t) {
        K.bindDrag(S, el, { drop: function (e2, x, y) { if (!K.hit(target, x, y, 26)) return false; land(true); return true; }, tap: function () { K.flyTo(S, el, target, { scale: o.scale || .9, dur: 650 }).then(function () { land(); }); } });
      }
    });
    function land(manual) {
      if (moved) return; moved = true; var t = S.cur;
      if (o.onLand) o.onLand(el, manual);
      if (B.audio) B.audio.play('place');
      S.sleep(o.wait || 500).then(function () { if (t) t.finish(); });
    }
  };
})();
