/* «مغسلة السيارات»: سيارة متّسخة تدخل المغسلة؛ يرشّها الطفل بالماء ويرغّيها بالصابون،
   ثم يفرك فيزول الطين من مكان الإسفنجة نفسه، ويشطف فيذهب الرغو مع اتجاه الماء، وينشّف القطرات بالمنشفة، ويلمّعها.
   المحاكاة واقعية: كل أثر يزول حيث يمرّ الإصبع، لا دفعة واحدة. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, ST = K.steps, CK = K.cooking;
  var A = KA.raw, art = K.art, clamp = K.clamp;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, U = KA.U, sh = KA.sh, hl = KA.hl;

  /* ——— رسوم المغسلة ——— */
  A.gun = function () {
    return svg('0 0 120 90', sh(60, 86, 40, 3, 0.14) +
      P('M96 70Q118 80 116 90', '', S('#2B2F3A', 6)) +
      Rc(40, 30, 60, 22, 10, '#F2C230', S('#B88A0E', 1.6)) + P('M72 50L86 80Q88 86 82 86H74Q70 86 70 80L64 52Z', '#F2C230', S('#B88A0E', 1.6)) +
      P('M66 54Q60 66 66 72', '', S('#2B2F3A', 4)) + Rc(2, 36, 42, 10, 5, U('steel'), S('#7A869D', 1.4)) + Rc(0, 34, 8, 14, 3, '#2B2F3A') + Rc(48, 34, 40, 4, 2, '#fff', ' opacity=".45"'));
  };
  A.sponge = function () {
    var holes = ''; for (var i = 0; i < 9; i++) holes += E(22 + (i * 23) % 60, 36 + (i * 17) % 28, 3, 2, '#E3A82A', ' opacity=".7"');
    return svg('0 0 100 80', sh(50, 74, 38, 4, 0.14) + Rc(10, 24, 80, 46, 14, '#FFD449', S('#E3A82A', 1.6)) + Rc(10, 16, 80, 16, 8, '#4FC77A', S('#2E9B57', 1.4)) + holes + hl(34, 34, 14, 4, -8, 0.45));
  };
  A.towel = function () {
    return svg('0 0 100 80', sh(50, 74, 38, 4, 0.14) + P('M12 22Q50 12 88 22V64Q50 74 12 64Z', '#7CC6F5', S('#3F8FCB', 1.6)) + P('M12 30Q50 20 88 30M12 56Q50 66 88 56', '', S('#fff', 3, ' opacity=".7"')) + P('M24 40Q50 34 76 40', '', S('#3F8FCB', 1.6, ' opacity=".4"')));
  };
  A.soapBottle = function () {
    return svg('0 0 70 120', sh(35, 116, 24, 3.4) + Rc(26, 4, 18, 16, 5, '#2B2F3A') + P('M28 20H42L46 34H24Z', '#E9EEF6', S('#9AA6BC', 1.2)) +
      P('M14 40Q14 34 22 34H48Q56 34 56 40V104Q56 114 46 114H24Q14 114 14 104Z', '#F2658E', S('#C23C69', 1.6)) + Rc(20, 56, 30, 34, 6, '#fff', ' opacity=".9"') + C(30, 70, 6, '#BCE3FF') + C(40, 78, 4, '#BCE3FF') + C(32, 82, 3, '#BCE3FF') + P('M20 44Q18 70 20 100', '', S('#fff', 3, ' opacity=".45"')));
  };
  A.carIcon = function (col) { return svg('0 0 240 130', carInner(col || '#3D8BFD', 'ic', 0)); };
  A.shineStar = function () { return svg('0 0 60 60', P('M30 2L36 24L58 30L36 36L30 58L24 36L2 30L24 24Z', '#FFF7C2', S('#FFC83D', 2))); };

  /* السيارة: جسم بلونين، نوافذ، أضواء، إطارات تدور، وطبقات للطين والرغو والقطرات واللمعان */
  var BODY = 'M14 84Q14 64 34 60L70 56L96 30Q104 22 118 22H168Q180 22 188 32L206 56Q228 60 230 78V92Q230 100 222 100H18Q14 100 14 92Z';
  function carInner(col, id, dirt) {
    var d1 = K.mixHex(col, '#FFFFFF', 0.35), d2 = K.mixHex(col, '#000000', 0.28);
    var g = '<defs><linearGradient id="cw-' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + d1 + '"/><stop offset=".55" stop-color="' + col + '"/><stop offset="1" stop-color="' + d2 + '"/></linearGradient><clipPath id="cwc-' + id + '"><path d="' + BODY + '"/></clipPath></defs>';
    var wheel = function (x) { return '<g class="cw-wheel" style="transform-origin:' + x + 'px 100px">' + C(x, 100, 21, '#2B2F3A') + C(x, 100, 12, U('steelv'), S('#7A869D', 1.4)) + P('M' + x + ' 89V111M' + (x - 11) + ' 100H' + (x + 11), '', S('#7A869D', 2.4)) + C(x, 100, 4, '#5B6780') + '</g>'; };
    return g + sh(120, 122, 102, 7, 0.22) +
      P(BODY, 'url(#cw-' + id + ')', S(d2, 1.8)) +
      P('M100 34Q106 28 114 28H140V56H84Z', '#BFE6FF', S(d2, 1.6)) + P('M146 28H166Q174 28 180 36L196 56H146Z', '#BFE6FF', S(d2, 1.6)) +
      P('M106 50L122 32M152 50L164 34', '', S('#fff', 4, ' opacity=".7"')) +
      P('M143 58V96M84 60V96', '', S(d2, 1.6, ' opacity=".5"')) + Rc(118, 66, 16, 4, 2, d2, ' opacity=".7"') + Rc(160, 66, 16, 4, 2, d2, ' opacity=".7"') +
      P('M30 66Q60 60 96 60', '', S('#fff', 4, ' opacity=".4"')) +
      E(222, 72, 6, 8, '#FFF3A0', S('#D9A90E', 1.2)) + Rc(14, 70, 7, 12, 3, '#F0485A') + Rc(16, 88, 212, 8, 4, '#3A4258', ' opacity=".85"') +
      wheel(64) + wheel(184) +
      '<g clip-path="url(#cwc-' + id + ')"><g class="cw-dirt">' + (dirt || '') + '</g><g class="cw-foam"></g><g class="cw-drops"></g><rect class="cw-sweep" x="-60" y="10" width="40" height="100" fill="#fff" opacity="0" transform="skewX(-20)"/></g>';
  }
  var carN = 0;
  function makeCar(col, nSpots) {
    var id = 'c' + (++carN), spots = [], dirt = '';
    var pos = kit.shuffle([[44, 74], [74, 70], [104, 78], [134, 72], [164, 80], [194, 74], [214, 84], [30, 86], [120, 90], [160, 44], [126, 44]]).slice(0, nSpots);
    pos.forEach(function (p, i) {
      var r = 10 + (i % 3) * 3, d = 'M' + (p[0] - r) + ' ' + p[1];
      for (var a = 0; a <= 7; a++) { var an = a / 7 * Math.PI * 2, rr = r * (0.75 + ((i * 7 + a * 3) % 5) * 0.09); d += 'L' + (p[0] + Math.cos(an) * rr * 1.25).toFixed(1) + ' ' + (p[1] + Math.sin(an) * rr * 0.8).toFixed(1); }
      dirt += '<path class="cw-spot" d="' + d + 'Z" fill="#8A6236" opacity=".88"/>' + E(p[0] + r * .5, p[1] + r * .5, 3, 2, '#6E4A26', ' class="cw-spot" opacity=".88"');
      spots.push({ x: p[0], y: p[1], r: r * 1.4, c: 1 });
    });
    var el = h('div', { class: 'cw-car', html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 130" class="cw-svg" aria-hidden="true">' + carInner(col, id, dirt) + '</svg>' });
    var Car = { el: el, spots: spots, col: col };
    var q = function (s) { return el.querySelector(s); };
    var spotEls = [].slice.call(el.querySelectorAll('.cw-spot'));
    Car.toLocal = function (x, y) { var r = el.getBoundingClientRect(); return { x: (x - r.left) / r.width * 240, y: (y - r.top) / r.height * 130 }; };
    Car.inBody = function (lx, ly) { return lx > 14 && lx < 230 && ly > 24 && ly < 100; };
    Car.dirtLeft = function () { return spots.reduce(function (s, p) { return s + p.c; }, 0) / Math.max(1, spots.length); };
    Car.clean = function (lx, ly, amt) {
      spots.forEach(function (p, i) { var d = Math.hypot(lx - p.x, (ly - p.y) * 1.3); if (d < p.r + 16) { p.c = Math.max(0, p.c - amt * (1 - d / (p.r + 20))); spotEls[i * 2].setAttribute('opacity', (p.c * 0.88).toFixed(2)); spotEls[i * 2 + 1].setAttribute('opacity', (p.c * 0.88).toFixed(2)); } });
    };
    Car.cleanAll = function (f) { spots.forEach(function (p, i) { p.c = Math.min(p.c, 1 - f); spotEls[i * 2].setAttribute('opacity', (p.c * .88).toFixed(2)); spotEls[i * 2 + 1].setAttribute('opacity', (p.c * .88).toFixed(2)); }); };
    Car.wetDirt = function (on) { spotEls.forEach(function (s) { s.setAttribute('fill', on ? '#6E4A26' : '#8A6236'); }); };
    Car.foam = function (lx, ly, r) { var g = document.createElementNS(NS, 'g'); g.innerHTML = '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="' + (r || 9) + '" fill="#fff" opacity=".93"/><circle cx="' + (lx - 3).toFixed(1) + '" cy="' + (ly - 3).toFixed(1) + '" r="' + ((r || 9) * .35).toFixed(1) + '" fill="#E3F2FF"/>'; g.setAttribute('data-x', lx.toFixed(0)); q('.cw-foam').appendChild(g); return g; };
    Car.foams = function () { return [].slice.call(q('.cw-foam').children); };
    Car.drop = function (lx, ly) { var g = document.createElementNS(NS, 'g'); g.innerHTML = '<ellipse cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" rx="3.2" ry="4.4" fill="#BFE6FF" opacity=".9"/><ellipse cx="' + (lx - 1).toFixed(1) + '" cy="' + (ly - 1.6).toFixed(1) + '" rx="1" ry="1.4" fill="#fff"/>'; q('.cw-drops').appendChild(g); return g; };
    Car.drops = function () { return [].slice.call(q('.cw-drops').children); };
    Car.sweep = function () { var s = q('.cw-sweep'); s.setAttribute('opacity', '.55'); s.animate([{ transform: 'skewX(-20deg) translateX(0)' }, { transform: 'skewX(-20deg) translateX(330px)' }], { duration: 900 / UI.ts, easing: 'ease-in-out' }).onfinish = function () { s.setAttribute('opacity', '0'); }; };
    Car.drive = function (on) { el.classList.toggle('drive', !!on); };
    return Car;
  }

  /* نقطة من السيارة بإحداثياتها إلى إحداثيات الشاشة */
  function carPt(Car, lx, ly) { var r = Car.el.getBoundingClientRect(); return { x: r.left + lx / 240 * r.width, y: r.top + ly / 130 * r.height }; }

  /* أداة تتبع الإصبع */
  function follow(st, html, w, off) {
    var el = h('div', { class: 'kt-follow', html: html, style: { width: w + '%' } }); st.appendChild(el);
    return { el: el, move: function (x, y) { var r = st.getBoundingClientRect(), th = el.offsetHeight || 40; el.style.left = ((x - r.left) / r.width * 100) + '%'; el.style.top = ((y - r.top - th * (off || 0)) / r.height * 100) + '%'; }, hide: function () { UI.anim(el, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { el.remove(); }); } };
  }

  /* —— رشّ الماء بالمسدّس: ضغط مستمر، والماء يمسح السيارة من اليسار لليمين —— */
  async function spray(S2, st, Car, mode) {
    var gun = K.it(st, art('gun'), 90, 16, 22, 'kt-hot cw-gun'), jet = h('div', { class: 'cw-jet' }); st.appendChild(jet);
    K.popIn(gun);
    var loop = null, hold, lastDrop = 0;
    function aim(f) {
      var sr = st.getBoundingClientRect(), gr = gun.getBoundingClientRect();
      var nx = gr.left + gr.width * 0.02, ny = gr.top + gr.height * 0.45;
      var tp = carPt(Car, 30 + f * 190, 46 + Math.sin(f * 12) * 18), dx = tp.x - nx, dy = tp.y - ny;
      jet.style.left = (nx - sr.left) + 'px'; jet.style.top = (ny - sr.top) + 'px'; jet.style.width = Math.hypot(dx, dy) + 'px'; jet.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)';
      return tp;
    }
    function upd(f) {
      var tp = aim(f), lx = 30 + f * 190;
      if (mode === 'wet') { Car.wetDirt(true); if (performance.now() - lastDrop > 60) { lastDrop = performance.now(); Car.drop(lx + (Math.random() - .5) * 30, 34 + Math.random() * 60); } }
      else { Car.foams().forEach(function (g) { if (+g.getAttribute('data-x') < lx + 10) { g.style.transition = 'opacity .4s'; g.style.opacity = '0'; } }); if (performance.now() - lastDrop > 80) { lastDrop = performance.now(); Car.drop(lx - 10 + (Math.random() - .5) * 20, 34 + Math.random() * 60); } }
      if (loop) loop.set(f);
    }
    function begin() { jet.classList.add('on'); gun.classList.add('firing'); loop = S2.loop('spray'); }
    function stop() { jet.classList.remove('on'); gun.classList.remove('firing'); if (loop) { loop.stop(); loop = null; } }
    await S2.task({ name: mode === 'wet' ? 'spray' : 'rinse',
      hint: function (t) { return S2.hint.hold(t, gun); },
      solve: async function () { begin(); for (var i = 1; i <= 10; i++) { hold.set(i / 10); upd(i / 10); await S2.sleep(110); } hold.finish(); },
      setup: function (t) { hold = K.bindHold(S2, gun, { secs: 2.6, begin: begin, stop: stop, progress: upd, done: function () { stop(); if (mode !== 'wet') Car.foams().forEach(function (g) { g.remove(); }); if (B.audio) B.audio.play('drip'); S2.sleep(450).then(t.finish); } }); }
    });
    jet.remove(); UI.anim(gun, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { gun.remove(); });
  }

  /* —— صابون: يرسم الطفل الرغو على جسم السيارة —— */
  async function soap(S2, st, Car) {
    var bottle = follow(st, art('soapBottle'), 11, 0.4);
    var r0 = st.getBoundingClientRect(); bottle.move(r0.left + r0.width * .88, r0.top + r0.height * .2); K.popIn(bottle.el);
    var area = h('div', { class: 'cw-area' }); Car.el.appendChild(area);
    var pt;
    await S2.task({ name: 'soap',
      hint: function (t) { var c = kit.center(area, S2.stage); return S2.hint.path(t, [{ x: c.x - c.w * .35, y: c.y - c.h * .2 }, { x: c.x + c.w * .35, y: c.y - c.h * .1 }, { x: c.x - c.w * .3, y: c.y + c.h * .2 }, { x: c.x + c.w * .35, y: c.y + c.h * .25 }]); },
      solve: async function () { for (var i = 0; i < 34; i++) { Car.foam(24 + (i * 37) % 200, 36 + (i * 23) % 60, 8 + i % 5); if (i % 4 === 0) await S2.sleep(30); } pt.finish(); },
      setup: function (t) {
        pt = K.bindPaint(S2, area, {
          need: .55, cells: 8,
          paint: function (nx, ny) { var lx = 122 + nx * 108, ly = 62 + ny * 38; if (Car.inBody(lx, ly)) Car.foam(lx + (Math.random() - .5) * 6, ly + (Math.random() - .5) * 6, 7 + Math.random() * 5); },
          onDone: function () { if (B.audio) B.audio.play('bloop'); S2.sleep(500).then(t.finish); }
        });
        area.addEventListener('pointerdown', function (e) { bottle.move(e.clientX, e.clientY); if (B.audio) B.audio.play('bloop'); });
        area.addEventListener('pointermove', function (e) { if (e.buttons || e.pressure > 0) { bottle.move(e.clientX, e.clientY); } });
      }
    });
    area.remove(); bottle.hide();
  }

  /* —— فرك بالإسفنجة: الطين يزول حيث تمرّ الإسفنجة —— */
  async function scrub(S2, st, Car) {
    var sp = follow(st, art('sponge'), 15, 0.2), area = h('div', { class: 'cw-area' }); Car.el.appendChild(area);
    var r0 = st.getBoundingClientRect(); sp.move(r0.left + r0.width * .86, r0.top + r0.height * .2); K.popIn(sp.el);
    var down = false, lastS = 0;
    await S2.task({ name: 'scrub',
      hint: function (t) { var s = Car.spots.filter(function (p) { return p.c > .15; })[0]; if (!s) return; var p = carPt(Car, s.x, s.y); return S2.hint.path(t, [{ x: p.x - 30, y: p.y }, { x: p.x + 30, y: p.y - 6 }, { x: p.x - 30, y: p.y + 6 }, { x: p.x + 30, y: p.y }]); },
      solve: async function () { for (var i = 1; i <= 10; i++) { Car.cleanAll(i / 10); await S2.sleep(90); } check(true); },
      setup: function (t) {
        area.addEventListener('pointerdown', function (e) { down = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } S2.touch(); sp.move(e.clientX, e.clientY); });
        area.addEventListener('pointermove', function (e) {
          if (!down) return; S2.touch(); sp.move(e.clientX, e.clientY);
          var l = Car.toLocal(e.clientX, e.clientY); Car.clean(l.x, l.y, 0.09);
          if (Car.inBody(l.x, l.y) && Math.random() < .35) Car.foam(l.x + (Math.random() - .5) * 14, l.y + (Math.random() - .5) * 10, 5 + Math.random() * 5);
          var now = performance.now(); if (now - lastS > 160 && B.audio) { lastS = now; B.audio.play(Math.random() < .3 ? 'squeak' : 'brush'); }
          check();
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) { area.addEventListener(ev, function () { down = false; }); });
      }
    });
    function check(force) {
      if (!force && Car.dirtLeft() > 0.06) return;
      if (Car._clean) return; Car._clean = true; Car.cleanAll(1);
      if (B.audio) B.audio.play('sparkle');
      var t = S2.cur; S2.sleep(500).then(function () { if (t) t.finish(); });
    }
    area.remove(); sp.hide();
  }

  /* —— تنشيف بالمنشفة: القطرات تختفي حيث تمرّ المنشفة —— */
  async function dry(S2, st, Car) {
    var tw = follow(st, art('towel'), 16, 0.2), area = h('div', { class: 'cw-area' }); Car.el.appendChild(area);
    for (var i = Car.drops().length; i < 26; i++) Car.drop(24 + Math.random() * 196, 32 + Math.random() * 64);
    var r0 = st.getBoundingClientRect(); tw.move(r0.left + r0.width * .86, r0.top + r0.height * .2); K.popIn(tw.el);
    var down = false, lastS = 0, done = false;
    await S2.task({ name: 'dry',
      hint: function (t) { var c = kit.center(area, S2.stage); return S2.hint.path(t, [{ x: c.x - c.w * .4, y: c.y }, { x: c.x + c.w * .4, y: c.y - c.h * .1 }, { x: c.x - c.w * .3, y: c.y + c.h * .15 }]); },
      solve: async function () { var ds = Car.drops(); for (var i = 0; i < ds.length; i++) { ds[i].remove(); if (i % 4 === 0) await S2.sleep(40); } fin(); },
      setup: function (t) {
        area.addEventListener('pointerdown', function (e) { down = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } S2.touch(); tw.move(e.clientX, e.clientY); });
        area.addEventListener('pointermove', function (e) {
          if (!down) return; S2.touch(); tw.move(e.clientX, e.clientY);
          var l = Car.toLocal(e.clientX, e.clientY);
          Car.drops().forEach(function (g) { var el = g.firstChild, dx = +el.getAttribute('cx') - l.x, dy = +el.getAttribute('cy') - l.y; if (Math.hypot(dx, dy * 1.2) < 26) g.remove(); });
          var now = performance.now(); if (now - lastS > 200 && B.audio) { lastS = now; B.audio.play('brush'); }
          if (Car.drops().length <= 2) fin();
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) { area.addEventListener(ev, function () { down = false; }); });
      }
    });
    function fin() { if (done) return; done = true; Car.drops().forEach(function (g) { g.remove(); }); Car.sweep(); if (B.audio) B.audio.play('squeak'); var t = S2.cur; S2.sleep(800).then(function () { if (t) t.finish(); }); }
    area.remove(); tw.hide();
  }

  /* —— تلميع: نجوم لمعان تظهر على السيارة، يلمسها الطفل واحدة واحدة —— */
  async function polish(S2, st, Car, n) {
    var spots = kit.shuffle([[54, 72], [124, 42], [196, 76]]).concat([[110, 82]]).slice(0, n), stars = [];
    spots.forEach(function (p, i) {
      var s = h('div', { class: 'cw-star kt-hot', html: art('shineStar') }); Car.el.appendChild(s);
      s.style.left = (p[0] / 240 * 100) + '%'; s.style.top = (p[1] / 130 * 100) + '%'; K.popIn(s, i * 150); stars.push(s);
    });
    var got = 0;
    await S2.task({ name: 'polish',
      hint: async function (t) { var s = stars.filter(function (s) { return !s._done; })[0]; if (s) await S2.hint.tap(t, s); },
      solve: async function () { var s; while ((s = stars.filter(function (s) { return !s._done; })[0])) { s._tapNow(); await S2.sleep(300); } },
      setup: function (t) {
        stars.forEach(function (s) {
          K.bindTaps(S2, s, 1, {
            onTap: function (el) {
              got++; el.style.pointerEvents = 'none'; if (B.audio) B.audio.play(got % 2 ? 'squeak' : 'sparkle');
              UI.anim(el, [{ transform: 'scale(1) rotate(0)', opacity: 1 }, { transform: 'scale(2.2) rotate(120deg)', opacity: 0 }], { dur: 500, fill: 'forwards' });
              var c = kit.center(el, S2.stage); UI.burst(S2.stage, c.x, c.y, { n: 8, spread: 50, dur: 700, colors: ['#FFF7C2', '#FFD34E', '#FFFFFF'] });
              if (got >= n) { Car.sweep(); S2.sleep(900).then(t.finish); }
            }
          });
        });
      }
    });
    stars.forEach(function (s) { s.remove(); });
  }

  /* —— قيادة السيارة: سحبها إلى مكان معلّم —— */
  async function driveTo(S2, st, Car, target, name, x, y, w) {
    var engine = null, myT = null;
    Car.el._lock = false;
    await S2.task({ name: name,
      hint: function (t) { return S2.hint.drag(t, Car.el, target); },
      solve: async function () { go(); },
      setup: function (t) {
        myT = t;
        K.bindDrag(S2, Car.el, {
          start: function () { if (t.done) return; Car.drive(true); if (!engine) engine = S2.loop('engine'); },
          cancel: function () { if (t.done) return; Car.drive(false); if (engine) { engine.stop(); engine = null; } },
          drop: function (el, px, py) { if (t.done) return false; if (!K.hit(target, px, py, 40)) { Car.drive(false); if (engine) { engine.stop(); engine = null; } return false; } go(); return true; },
          tap: function () { if (!t.done) go(); }
        });
      }
    });
    Car.el._lock = true;
    async function go() {
      if (Car._going || !myT || myT.done) return; Car._going = true; var t = myT;
      Car.drive(true); if (!engine) engine = S2.loop('engine');
      Car.el.style.transform = '';
      Car.el.style.transition = 'left .9s cubic-bezier(.3,.9,.4,1), top .9s cubic-bezier(.3,.9,.4,1), width .9s ease';
      K.at(Car.el, x, y); Car.el.style.width = w + '%';
      await S2.sleep(950);
      Car.el.style.transition = ''; Car.drive(false); if (engine) { engine.stop(); engine = null; }
      if (B.audio) B.audio.play('beep');
      Car._going = false; t.finish();
    }
  }

  /* ═════════ الجولة ═════════ */
  var COLS = ['#E8434F', '#3D8BFD', '#2DBE7E', '#F2B230', '#8E5CF0', '#FF8A3D'];
  async function round(S2, L) {
    var col = kit.pick(COLS), nSpots = [3, 4, 5, 6, 7][L - 1], nStars = L <= 2 ? 2 : 3, long = L >= 2;
    var Cu = K.customer(S2, CK.pickAnimal());
    await Cu.arrive();
    Cu.order(svg('0 0 240 130', carInner(col, 'o' + (++carN), '') + '<g transform="translate(150 6)">' + A.shineStar().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>'), 'سيارة نظيفة لامعة');
    var steps = [CK.icon('carIcon', col), CK.icon('gun'), CK.icon('soapBottle'), CK.icon('sponge'), CK.icon('gun')];
    if (long) steps.push(CK.icon('towel'));
    steps.push(CK.icon('shineStar'), CK.icon('carIcon', col));
    S2.setSteps(steps);
    var go = await CK.stepper(S2);
    var st = S2.show('bay', null);
    var bay = K.it(st, '', 50, 46, 76, 'cw-bay'); bay.style.height = (34 / 0.75) + '%';
    var exit = K.it(st, '', 92, 46, 16, 'cw-exit'); exit.style.height = (30 / 0.75) + '%';
    var Car = makeCar(col, nSpots);
    Car.el.style.width = '46%'; K.at(Car.el, 22, 50); st.appendChild(Car.el); Car.el.classList.add('kt-hot');
    UI.anim(Car.el, [{ transform: 'translateX(-60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 700, easing: 'ease-out', fill: 'backwards' });
    await go(function () { return driveTo(S2, st, Car, bay, 'drive', 50, 44, 76); });
    Car.el.classList.remove('kt-hot', 'kt-grab');
    await go(function () { return spray(S2, st, Car, 'wet'); });
    await go(function () { return soap(S2, st, Car); });
    await go(function () { return scrub(S2, st, Car); });
    await go(function () { return spray(S2, st, Car, 'rinse'); });
    if (long) await go(function () { return dry(S2, st, Car); });
    else { Car.drops().forEach(function (g) { g.remove(); }); }
    await go(function () { return polish(S2, st, Car, nStars); });
    Car.el.classList.add('kt-hot');
    await go(function () { return driveTo(S2, st, Car, exit, 'driveOut', 112, 44, 76); });
    await Cu.thanks();
    S2.allDone(); await Cu.leave();
  }
  K.make('carwash', { cls: 'kt-carwash', sleeper: 'fox', demoSteps: 3, round: async function (S2, L, i, demo) { await round(S2, demo ? 1 : L); } });
})();
