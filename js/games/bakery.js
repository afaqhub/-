/* «صانع البيتزا» و«مخبز الكعك»: عجين يُفرد، صلصة وجبن ومكوّنات تُوضع باللمس، فرن بمؤقّت، تقطيع، كريمة وتزيين. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, ST = K.steps, CK = K.cooking;
  var art = K.art, inner = K.inner, clamp = K.clamp, icon = CK.icon, stepper = CK.stepper;
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(name, attrs) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function smooth(x, a, b) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  /* أداة تتبع الإصبع (زجاجة صلصة، مضرب...) داخل المحطة */
  function follow(S, st, html, w, off, rot) {
    var el = h('div', { class: 'kt-follow', html: html, style: { width: w + '%', left: '50%', top: '10%' } });
    if (rot) el.firstChild.style.transform = 'rotate(' + rot + 'deg)';
    st.appendChild(el);
    return {
      el: el,
      move: function (x, y) {
        var r = st.getBoundingClientRect(), th = el.offsetHeight || 40;
        el.style.left = ((x - r.left) / r.width * 100) + '%'; el.style.top = ((y - r.top - th * (off == null ? 0.3 : off)) / r.height * 100) + '%';
      },
      rest: function (x, y) { this.move(x, y); },
      hide: function () { UI.anim(el, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { el.remove(); }); }
    };
  }

  /* ═════════════════ البيتزا ═════════════════ */
  var pzId = 0;
  function makePizza() {
    var id = 'pzc' + (++pzId), P = {};
    var spots = '';
    for (var i = 0; i < 9; i++) spots += KA.E((100 + Math.cos(i * 2.1) * (20 + (i * 17) % 50)).toFixed(1), (96 + Math.sin(i * 2.1) * (18 + (i * 13) % 52)).toFixed(1), 8 + (i % 3) * 3, 5 + (i % 2) * 3, '#C98A2C', ' opacity=".5"');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="pz-svg" aria-hidden="true"><defs><clipPath id="' + id + '"><circle cx="100" cy="96" r="80"/></clipPath></defs>' + KA.sh(100, 178, 82, 9, 0.2) +
      '<g class="pz-crust">' + KA.C(100, 96, 90, '#E7B86A', KA.S('#C98F3E', 2)) + KA.C(100, 96, 84, '#F3CD88') + KA.C(100, 96, 76, 'none', KA.S('#F8DEA8', 6, ' opacity=".8"')) + KA.P('M30 60C44 36 76 22 108 22', '', KA.S('#fff', 5, ' opacity=".35"')) + '</g>' +
      '<g class="pz-crustb" opacity="0">' + KA.C(100, 96, 90, '#B8762E', KA.S('#8E5420', 2)) + KA.C(100, 96, 84, '#D99A4B') + KA.C(100, 96, 76, 'none', KA.S('#E8B86E', 6, ' opacity=".7"')) + '</g>' +
      '<g clip-path="url(#' + id + ')"><g class="pz-sauce"></g><circle class="pz-sf" cx="100" cy="96" r="80" fill="' + KA.U('sauce') + '" opacity="0"/><g class="pz-cheese"></g><circle class="pz-melt" cx="100" cy="96" r="80" fill="' + KA.U('cheese') + '" opacity="0"/><g class="pz-spots" opacity="0">' + spots + '</g></g>' +
      '<g class="pz-top"></g></svg>';
    P.el = h('div', { class: 'kt-pz', html: svg });
    var q = function (c) { return P.el.querySelector(c); };
    P.px = function (nx, ny) { return { x: 100 + nx * 80, y: 96 + ny * 80 }; };
    P.paintSauce = function (nx, ny) { var p = P.px(nx, ny); q('.pz-sauce').appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: 15, fill: KA.U('sauce') })); };
    P.sauceDone = function () { q('.pz-sf').style.transition = 'opacity .5s'; q('.pz-sf').setAttribute('opacity', '1'); };
    P.shred = function (nx, ny) {
      var p = P.px(nx, ny), a = Math.round(Math.random() * 180), col = Math.random() < .5 ? '#FFD24A' : '#FFE88A';
      q('.pz-cheese').appendChild(svgEl('path', { d: 'M' + (p.x - 5) + ' ' + p.y + 'q5 -5 10 0', stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', transform: 'rotate(' + a + ' ' + p.x + ' ' + p.y + ')' }));
    };
    P.cheeseDone = function () { q('.pz-cheese').style.opacity = '1'; };
    P.addTopping = function (kind, nx, ny) {
      var p = P.px(nx, ny), g = svgEl('g', {}), sc = kind === 'olive' ? .3 : kind === 'corn' ? .3 : .3;
      g.innerHTML = '<g transform="translate(' + (p.x - 50 * sc).toFixed(1) + ' ' + (p.y - 50 * sc).toFixed(1) + ') rotate(' + Math.round(Math.random() * 360) + ' ' + (50 * sc) + ' ' + (50 * sc) + ') scale(' + sc + ')">' + inner(art(TOP[kind].art, TOP[kind].arg)) + '</g>';
      q('.pz-top').appendChild(g);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      UI.anim(g, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { dur: 320, easing: UI.SPRING, fill: 'backwards' });
      return g;
    };
    /* خبز: f من ٠ إلى ١ */
    P.bake = function (f) {
      q('.pz-crustb').setAttribute('opacity', (smooth(f, 0.1, 1) * 0.95).toFixed(2));
      q('.pz-melt').setAttribute('opacity', (smooth(f, 0, 0.8) * 0.85).toFixed(2));
      q('.pz-cheese').style.opacity = String(1 - smooth(f, 0.2, 0.9));
      q('.pz-spots').setAttribute('opacity', (smooth(f, 0.4, 1) * 0.9).toFixed(2));
    };
    P.html = function () { return P.el.innerHTML; };
    return P;
  }
  var TOP = {
    olive: { art: 'olive' }, mushroom: { art: 'sliceMushroom' }, pepper: { art: 'slicePepper', arg: 'r' },
    tomato: { art: 'sliceTomato' }, corn: { art: 'corn' }
  };
  /* صورة البيتزا المطلوبة لفقاعة الزبون */
  function orderPizzaHtml(need) {
    var P = makePizza(); P.sauceDone(); P.cheeseDone(); P.bake(1);
    var pos = [[-.45, -.35], [.4, -.4], [.5, .25], [-.1, .52], [-.55, .22], [.0, -.05], [-.25, -.62], [.1, .2]], k = 0;
    need.forEach(function (n) { for (var i = 0; i < n.n; i++) { var p = pos[k++ % pos.length]; P.addTopping(n.k, p[0], p[1]); } });
    return P.el.innerHTML.replace('class="pz-svg"', 'class="pz-svg"');
  }

  /* —— فرد العجين بالنشّابة —— */
  ST.roll = async function (S, o) {
    var st = o.st, P = o.P, dough = K.it(st, art('dough'), 50, 40, 50, 'kt-hot kt-dough');
    var pin = follow(S, st, art('rollingPin'), 36, 0, 0); pin.move(st.getBoundingClientRect().left + st.getBoundingClientRect().width * .5, st.getBoundingClientRect().top + st.getBoundingClientRect().height * .22);
    P.el.style.left = '50%'; P.el.style.top = (40 / 0.75) + '%'; P.el.style.width = '56%'; P.el.style.opacity = '0'; st.appendChild(P.el);
    K.popIn(dough); K.popIn(pin.el);
    var rub, zoneEl = h('div', { class: 'kt-rollzone', style: { position: 'absolute', inset: 0, zIndex: 12, touchAction: 'none' } });
    st.appendChild(zoneEl); pin.el.style.zIndex = 31;
    await S.task({ name: 'roll',
      hint: function (t) { return S.hint.rub(t, dough); },
      solve: async function (finish) { for (var i = 1; i <= 8; i++) { prog(i / 8); await S.sleep(120); } rub.finish(); },
      setup: function (t) {
        rub = K.bindRub(S, zoneEl, {
          need: 2.8, sound: 'scrub', zone: function () { return dough.getBoundingClientRect(); },
          onStart: function (e) { pin.move(e.clientX, e.clientY); },
          onMove: function (x, y, f, d, auto) { if (!auto) pin.move(x, y); prog(f); },
          onDone: function () { prog(1); if (B.audio) B.audio.play('sparkle'); S.sleep(500).then(t.finish); }
        });
        // الفرّادة تتبع الإصبع أينما لمس الطاولة حتى لو خرج عن العجين
        zoneEl.addEventListener('pointermove', function (e) { if (e.buttons || e.pressure > 0) pin.move(e.clientX, e.clientY); });
      }
    });
    zoneEl.remove();
    function prog(f) {
      dough.style.transform = 'scale(' + (1 + f * 0.35) + ',' + (1 + f * 0.12) + ')'; dough.style.opacity = String(1 - smooth(f, 0.45, 0.85));
      P.el.style.opacity = String(smooth(f, 0.4, 0.9)); P.el.style.transform = 'scale(' + (0.62 + 0.38 * f) + ')';
    }
    dough.remove(); pin.hide(); P.el.style.opacity = '1'; P.el.style.transform = '';
  };

  /* —— دهن/رشّ على القرص (صلصة، جبن) —— */
  ST.paint = async function (S, o) {
    var st = o.st, P = o.P, area = h('div', { class: 'kt-paintarea', style: { position: 'absolute', left: '10%', top: '8%', width: '80%', height: '80%', borderRadius: '50%', zIndex: 5, touchAction: 'none' } });
    P.el.appendChild(area); area.classList.add('kt-grab');
    var tool = follow(S, st, art(o.tool), o.toolW, o.off, o.rot);
    var r0 = st.getBoundingClientRect(); tool.move(r0.left + r0.width * .82, r0.top + r0.height * .22); K.popIn(tool.el);
    var pt;
    await S.task({ name: 'paint',
      hint: function (t) { return S.hint.path(t, (function () { var c = kit.center(area, S.stage), R = c.w * .28; return [{ x: c.x - R, y: c.y - R * .6 }, { x: c.x + R, y: c.y - R * .3 }, { x: c.x - R * .6, y: c.y + R * .2 }, { x: c.x + R, y: c.y + R * .5 }, { x: c.x - R * .3, y: c.y + R * .7 }]; })()); },
      solve: async function (finish) { for (var i = 0; i < 26; i++) { var a = i * 0.9, rr = 0.25 + (i % 7) * 0.1; o.paint(Math.cos(a) * rr, Math.sin(a) * rr); if (i % 3 === 0) await S.sleep(40); } pt.finish(); },
      setup: function (t) {
        pt = K.bindPaint(S, area, {
          need: o.need || 0.7, cells: 7,
          paint: function (nx, ny) { o.paint(nx, ny); },
          onDone: function () { if (o.done) o.done(); if (B.audio) B.audio.play('sparkle'); S.sleep(550).then(t.finish); }
        });
        area.addEventListener('pointerdown', function (e) { tool.move(e.clientX, e.clientY); if (o.sound) o.loop = S.loop(o.sound); });
        area.addEventListener('pointermove', function (e) { if (e.buttons || e.pressure > 0) tool.move(e.clientX, e.clientY); });
        ['pointerup', 'pointercancel'].forEach(function (ev) { area.addEventListener(ev, function () { if (o.loop) { o.loop.stop(); o.loop = null; } }); });
      }
    });
    area.remove(); tool.hide();
  };

  /* —— وضع المكوّنات على البيتزا (سحب من الصينية) —— */
  ST.toppings = async function (S, o) {
    var st = o.st, P = o.P, need = {}, total = 0, placed = 0, nds = {};
    o.need.forEach(function (n) { need[n.k] = n.n; total += n.n; }); S.state.need = need;
    var row = h('div', { class: 'kt-need' }); st.appendChild(row);
    o.need.forEach(function (n) { nds[n.k] = []; for (var i = 0; i < n.n; i++) { var d = h('div', { class: 'kt-nd', html: art(TOP[n.k].art, TOP[n.k].arg) }); row.appendChild(d); nds[n.k].push(d); } });
    var kinds = o.need.map(function (n) { return n.k; }).concat(o.extra || []);
    var chips = kit.shuffle(kinds).map(function (k) { var c = h('div', { class: 'kt-chip', html: art(TOP[k].art, TOP[k].arg) }); c._k = k; return c; });
    S.setTray(chips);
    function inside(x, y) { var r = P.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .48, R = r.width * .4; return Math.hypot(x - cx, y - cy) <= R; }
    function nrm(x, y) { var r = P.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .48, R = r.width * .4; return { x: clamp((x - cx) / R, -.9, .9), y: clamp((y - cy) / R, -.9, .9) }; }
    function put(k, x, y) {
      if (!(need[k] > 0)) return false;
      need[k]--; placed++; P.addTopping(k, x, y); if (B.audio) B.audio.play('plop');
      if (need[k] <= 0) chips.forEach(function (c) { if (c._k === k) { c.style.pointerEvents = 'none'; UI.anim(c, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6)' }], { dur: 420, delay: 250, fill: 'forwards' }); } });   // اكتمل هذا المكوّن: يختفي من الصينية فلا يلتبس على الطفل
      var nd = nds[k].shift(); if (nd) { nd.classList.add('got'); UI.anim(nd, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { dur: 420, easing: UI.SPRING, fill: 'none' }); }
      if (placed >= total && S.cur) { var t = S.cur; S.sleep(600).then(function () { t.finish(); }); }
      return true;
    }
    var slots = [[-.45, -.35], [.4, -.4], [.5, .25], [-.1, .52], [-.55, .22], [.0, -.05], [-.25, -.62], [.2, .2], [.6, -.05], [-.5, -.05]], si = 0;
    await S.task({ name: 'toppings',
      hint: async function (t) { var c = chips.filter(function (c) { return need[c._k] > 0; })[0]; if (c) await S.hint.drag(t, c, P.el); },
      solve: async function (finish) {
        var c; while ((c = chips.filter(function (c) { return need[c._k] > 0; })[0])) { await K.flyTo(S, c, P.el, { scale: .6, dur: 560 }); var s = slots[si++ % slots.length]; put(c._k, s[0], s[1]); c.style.transform = ''; await S.sleep(240); }
      },
      setup: function (t) {
        chips.forEach(function (c) {
          K.bindDrag(S, c, {
            drop: function (el, x, y) { if (!inside(x, y)) return false; var p = nrm(x, y); if (!put(el._k, p.x, p.y)) K.oops(S, null, false); return false; },
            tap: function (el) { var s = slots[si++ % slots.length]; if (!put(el._k, s[0], s[1])) K.oops(S, el, true); }
          });
        });
      }
    });
    S.setTray([]); row.remove();
  };

  /* —— الفرن: يُسحب العنصر إلى نافذة الفرن، ينتظر، ثم يُفتح الباب —— */
  ST.bake = async function (S, o) {
    var st = S.show('oven', null), item = o.item, phase = 0;
    K.it(st, art('oven'), 50, 36, 66, 'bare');
    var win = h('div', { class: 'kt-ovenwin', style: { left: '50%', top: (40 / 0.75) + '%', width: '49.5%', height: (24.8 / 0.75) + '%' } });
    var glow = h('div', { class: 'kt-oven-glow' }); win.appendChild(glow); st.appendChild(win);
    var door = h('div', { class: 'kt-door', style: { position: 'absolute', inset: 0, borderRadius: '10px', background: 'linear-gradient(180deg, rgba(40,44,60,.35), rgba(20,22,30,.55))', opacity: '0', transition: 'opacity .35s' } }); win.appendChild(door);
    var bar = K.it(st, '<i></i>', 50, 67, 50, 'kt-bar'); bar.style.opacity = '0'; var barI = bar.firstChild;
    item.style.left = '50%'; item.style.top = (o.y0 || 60) / 0.75 + '%'; item.style.width = (o.w0 || 30) + '%'; item.style.opacity = '1'; item.style.transform = '';
    st.appendChild(item); K.popIn(item); item.classList.add('kt-hot');
    var loop = null, taken = false;
    async function enter() {
      if (phase !== 0) return; phase = 1; item.style.pointerEvents = 'none';
      var t = S.cur; if (t) t.touch();
      item.style.transition = 'all .5s cubic-bezier(.3,1.2,.5,1)'; item.style.left = '50%'; item.style.top = (41 / 0.75) + '%'; item.style.width = (o.w1 || 22) + '%'; item.style.zIndex = '3';
      if (B.audio) B.audio.play('place');
      await S.sleep(600); door.style.opacity = '1'; glow.classList.add('on'); if (B.audio) B.audio.play('close');
      loop = S.loop('fire'); bar.style.opacity = '1';
      var secs = o.secs || 3.6, steps = 24;
      for (var i = 1; i <= steps; i++) { await S.sleep(secs * 1000 / steps); barI.style.width = (i / steps * 100) + '%'; if (o.onBake) o.onBake(i / steps); }
      if (loop) { loop.stop(); loop = null; }
      phase = 2; if (B.audio) B.audio.play('ding'); win.classList.add('ready'); glow.style.animation = 'ktGlow .9s ease-in-out infinite'; win.style.cursor = 'pointer';
      if (S.cur) S.cur.touch();
    }
    async function take() {
      if (phase !== 2 || taken) return; taken = true; phase = 3;
      door.style.opacity = '0'; glow.classList.remove('on'); bar.style.opacity = '0'; if (B.audio) B.audio.play('open');
      await S.sleep(350);
      item.style.top = ((o.y0 || 60) / 0.75) + '%'; item.style.width = (o.w0 || 30) + '%'; item.style.zIndex = '8'; item.style.pointerEvents = '';
      if (B.audio) B.audio.play('sparkle');
      if (o.onTaken) o.onTaken(item);
      await S.sleep(900); item.style.transition = ''; var t = S.cur; if (t) t.finish();
    }
    await S.task({ name: 'bake',
      hint: async function (t) { if (phase === 0) await S.hint.drag(t, item, win); else if (phase === 2) await S.hint.tap(t, win); },
      solve: async function (finish) { if (phase === 0) await enter(); while (phase < 2) await S.sleep(200); await S.sleep(300); await take(); },
      setup: function (t) {
        K.bindDrag(S, item, { drop: function (el, x, y) { if (!K.hit(win, x, y, 30)) return false; el.style.transform = ''; enter(); return true; }, tap: function () { enter(); } });
        win.addEventListener('pointerdown', function () { t.touch(); if (phase === 2) take(); });
        st.addEventListener('pointerdown', function () { if (phase === 2) { t.touch(); take(); } });   // بعد النضج تكفي لمسة في أي مكان من الفرن
      }
    });
    item.style.transition = '';
  };

  /* —— تقطيع بالسحب —— */
  ST.slice = async function (S, o) {
    var P = o.P, el = P.el, n = o.n, cuts = [], lines = [], sw;
    el.classList.add('kt-grab');
    var cutter = follow(S, o.st, art('pizzaCutter'), 17, 0.28, 0); var r0 = o.st.getBoundingClientRect(); cutter.move(r0.left + r0.width * .86, r0.top + r0.height * .3); K.popIn(cutter.el);
    function line(a) {
      var ln = h('div', { class: 'kt-cutline', style: { left: '50%', top: '48%', width: '90%', transform: 'translate(-50%,-50%) rotate(' + a + 'deg)', transformOrigin: '50% 50%' } });
      ln.style.height = '3px'; el.appendChild(ln); UI.anim(ln, [{ opacity: 0, scale: '0.2 1' }, { opacity: 1, scale: '1 1' }], { dur: 280, fill: 'backwards' }); lines.push(ln);
    }
    await S.task({ name: 'slice',
      hint: async function (t) { var c = kit.center(el, S.stage), R = c.w * .38, a = [20, 100, 60, 140][cuts.length % 4] * Math.PI / 180; await S.hint.swipe(t, { x: c.x - Math.cos(a) * R, y: c.y - Math.sin(a) * R }, { x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R }); },
      solve: async function (finish) { var ang = [90, 0, 45, 135]; for (var i = cuts.length; i < n; i++) { if (B.audio) B.audio.play('sweep'); cuts.push(ang[i]); line(ang[i]); await S.sleep(420); } sw.finish(); },
      setup: function (t) {
        sw = K.bindSwipe(S, el, {
          n: n,
          onCut: function (a) { if (B.audio) B.audio.play('sweep'); line(a); cutter.move(kit.center(el, S.stage).x + kit.center(el, S.stage).w * .1, kit.center(el, S.stage).y); },
          onDone: function () { S.sleep(500).then(function () { split(); t.finish(); }); }
        });
        cuts = sw.cuts;
      }
    });
    cutter.hide();
    function split() {
      var bs = cuts.concat(cuts.map(function (a) { return a + 180; })).sort(function (a, b) { return a - b; }), svg = el.innerHTML, wedges = [];
      el.style.height = el.getBoundingClientRect().height + 'px';
      el.innerHTML = '';
      el.style.position = 'absolute';
      for (var i = 0; i < bs.length; i++) {
        var a0 = bs[i], a1 = i + 1 < bs.length ? bs[i + 1] : bs[0] + 360, pts = ['50% 48%'];
        for (var a = a0; a <= a1 + 0.1; a += Math.max(8, (a1 - a0) / 4)) { var rr = a * Math.PI / 180; pts.push((50 + 70 * Math.cos(rr)).toFixed(1) + '% ' + (48 + 70 * Math.sin(rr)).toFixed(1) + '%'); }
        var w = h('div', { class: 'kt-wedge', html: svg }); w.style.clipPath = 'polygon(' + pts.join(',') + ')'; w.style.webkitClipPath = w.style.clipPath;
        el.appendChild(w); wedges.push({ w: w, mid: (a0 + a1) / 2 });
      }
      wedges.forEach(function (o2) { var rr = o2.mid * Math.PI / 180; setTimeout(function () { o2.w.style.transform = 'translate(' + (Math.cos(rr) * 5).toFixed(1) + '%,' + (Math.sin(rr) * 5).toFixed(1) + '%)'; }, 30); });
      if (B.audio) B.audio.play('pop');
    }
  };

  /* ═════════ لعبة صانع البيتزا ═════════ */
  var TOPK = ['olive', 'mushroom', 'pepper', 'tomato', 'corn'];
  async function pizzaRound(S, L) {
    var C = K.customer(S, CK.pickAnimal());
    var types = [1, 2, 2, 3, 3][L - 1], per = L <= 1 ? 2 : [2, 3, 2, 3][L - 2] || 2;
    var ks = kit.shuffle(TOPK).slice(0, types), need = ks.map(function (k) { return { k: k, n: per }; });
    var extra = kit.shuffle(TOPK.filter(function (k) { return ks.indexOf(k) < 0; })).slice(0, [0, 0, 1, 1, 2][L - 1]);
    await C.arrive();
    C.order(KA.svg('0 0 200 200', orderPizzaHtml(need).replace(/^<svg[^>]*>|<\/svg>$/g, '')), 'بيتزا شهية');
    S.setSteps([icon('rollingPin'), icon('sauceBottle'), icon('cheeseBlock'), icon(TOP[ks[0]].art, TOP[ks[0]].arg), icon('ovenIcon'), icon('pizzaCutter'), icon('pizza')]);
    var go = await stepper(S);
    var P = makePizza();
    var st = S.show('table', null);
    st.appendChild(K.it(null, art('board'), 50, 47, 86, 'bare'));
    await go(function () { return ST.roll(S, { st: st, P: P }); });
    await go(function () { return ST.paint(S, { st: st, P: P, tool: 'sauceBottle', toolW: 12, off: 0.35, rot: 150, paint: function (x, y) { P.paintSauce(x, y); }, done: function () { P.sauceDone(); }, need: .58, sound: null }); });
    await go(function () { return ST.paint(S, { st: st, P: P, tool: 'cheeseBlock', toolW: 20, off: 0.3, rot: 0, paint: function (x, y) { P.shred(x, y); P.shred(x + .06, y + .05); }, done: function () { P.cheeseDone(); }, need: .52 }); });
    await go(function () { return ST.toppings(S, { st: st, P: P, need: need, extra: extra }); });
    P.el.style.transform = '';
    await go(function () { return ST.bake(S, { item: P.el, w0: 34, w1: 21, y0: 58, secs: 3.6, onBake: function (f) { P.bake(f); } }); });
    var st2 = S.show('table', null);
    st2.appendChild(K.it(null, art('board'), 50, 47, 86, 'bare'));
    P.el.style.left = '50%'; P.el.style.top = (42 / 0.75) + '%'; P.el.style.width = '56%'; P.el.style.transition = ''; P.el.style.zIndex = ''; st2.appendChild(P.el);
    await go(function () { return ST.slice(S, { st: st2, P: P, n: [1, 2, 2, 3, 3][L - 1] }); });
    await go(function () { return ST.deliver(S, { el: P.el, bite: '#E8543A' }); });
    S.allDone(); await C.leave();
  }
  K.make('pizza', { cls: 'kt-pizza', sleeper: 'rabbit', demoSteps: 3, round: async function (S, L, i, demo) { await pizzaRound(S, demo ? 1 : L); } });

  /* ═════════════════ الكعكة ═════════════════ */
  var cakeId = 0;
  function makeCake() {
    var id = 'ckc' + (++cakeId), C = {};
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" class="ck-svg" aria-hidden="true"><defs><clipPath id="' + id + '"><ellipse cx="120" cy="90" rx="90" ry="26"/></clipPath></defs>' + KA.sh(120, 190, 100, 9, 0.2) +
      KA.E(120, 152, 102, 28, '#F2F4FA', KA.S('#C9D2E6', 1.6)) +
      '<g class="food">' + KA.P('M30 90V146C30 166 76 176 120 176C164 176 210 166 210 146V90Z', KA.U('sponge'), KA.S('#C98F3E', 1.6)) +
      KA.P('M30 118C30 138 76 148 120 148C164 148 210 138 210 118', '', KA.S('#FFFFFF', 12, ' opacity=".75"')) +
      KA.E(120, 90, 90, 26, '#F4D58E', KA.S('#C98F3E', 1.4)) + KA.E(120, 88, 80, 20, '#F8E3A8', ' opacity=".6"') +
      '<g clip-path="url(#' + id + ')"><g class="ck-frost"></g></g><ellipse class="ck-ff" cx="120" cy="90" rx="90" ry="26" fill="#F59AC0" opacity="0"/><path class="ck-drip" d="M30 90C30 104 40 104 44 94C48 108 62 110 66 96C72 112 86 114 90 98C96 114 112 116 116 100C122 116 136 116 142 100C148 114 162 112 166 98C172 110 184 108 188 94C192 104 210 104 210 90" fill="#F59AC0" opacity="0"/><g class="ck-top"></g></g></svg>';
    C.el = h('div', { class: 'kt-pz', html: svg });
    var q = function (c) { return C.el.querySelector(c); };
    C.color = '#F59AC0';
    C.setColor = function (c) { C.color = c; q('.ck-ff').setAttribute('fill', c); q('.ck-drip').setAttribute('fill', c); };
    C.paint = function (nx, ny) { q('.ck-frost').appendChild(svgEl('ellipse', { cx: 120 + nx * 90, cy: 90 + ny * 26, rx: 20, ry: 9, fill: C.color })); };
    C.frostDone = function () { var f = q('.ck-ff'), d = q('.ck-drip'); f.style.transition = d.style.transition = 'opacity .5s'; f.setAttribute('opacity', '1'); d.setAttribute('opacity', '1'); };
    C.addTop = function (kind, nx, ny) {
      var g = svgEl('g', {}), sc = .24;
      if (kind === 'sprinkles') { g.innerHTML = ''; var cols = ['#F2658E', '#3D8BFD', '#FFD34E', '#2DBE7E', '#8E5CF0']; for (var i = 0; i < 9; i++) { var x = 120 + (nx + (Math.random() - .5) * .5) * 90, y = 90 + (ny + (Math.random() - .5) * .5) * 24; g.appendChild(svgEl('rect', { x: x - 4, y: y - 1.5, width: 8, height: 3, rx: 1.5, fill: cols[(i + Math.floor(Math.random() * 5)) % 5], transform: 'rotate(' + Math.round(Math.random() * 180) + ' ' + x + ' ' + y + ')' })); } }
      else { var x2 = 120 + nx * 90, y2 = 90 + ny * 26; g.innerHTML = '<g transform="translate(' + (x2 - 50 * sc).toFixed(1) + ' ' + (y2 - 50 * sc - 6).toFixed(1) + ') scale(' + sc + ')">' + inner(art(kind)) + '</g>'; }
      q('.ck-top').appendChild(g); g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center bottom';
      UI.anim(g, [{ transform: 'translateY(-26px) scale(1.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 340, easing: UI.SPRING, fill: 'backwards' });
    };
    return C;
  }
  var CAKECOL = { pink: '#F59AC0', choc: '#8A5236', cream: '#FFF1D8', lemon: '#FBE36A' };
  var CAKETOP = ['strawberry', 'blueberry', 'cherry', 'sprinkles'];
  function orderCakeHtml(color, top, n) {
    var C = makeCake(); C.setColor(color); C.frostDone();
    var pos = [[-.5, -.1], [.0, .25], [.5, -.1], [-.2, -.35], [.3, -.4]];
    if (top === 'sprinkles') for (var i = 0; i < 3; i++) C.addTop(top, pos[i][0], pos[i][1]); else for (var k = 0; k < n; k++) C.addTop(top, pos[k][0], pos[k][1]);
    return C.el.innerHTML.replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" class="ck-svg">');
  }

  /* —— وضع الزينة على الكعكة (سحب أو نقر) —— */
  ST.decorate = async function (S, o) {
    var C = o.C, kind = o.kind, n = o.n, got = 0; S.state.kind = kind; var _u = 0, st = o.st, row = h('div', { class: 'kt-need' }); st.appendChild(row);
    var nds = []; for (var i = 0; i < n; i++) { var d = h('div', { class: 'kt-nd', html: art(kind) }); row.appendChild(d); nds.push(d); }
    var chips = [kind].concat(o.extra || []).map(function (k) { var c = h('div', { class: 'kt-chip', html: art(k) }); c._k = k; return c; });
    S.setTray(kit.shuffle(chips));
    function topRect() { var r = C.el.getBoundingClientRect(); return { x: r.left + r.width * .5, y: r.top + r.height * .45, rx: r.width * .36, ry: r.height * .2 }; }
    function nrm(x, y) { var t = topRect(); return { x: clamp((x - t.x) / t.rx, -.85, .85), y: clamp((y - t.y) / t.ry, -.8, .8) }; }
    function inside(x, y) { var t = topRect(); return Math.pow((x - t.x) / (t.rx * 1.25), 2) + Math.pow((y - t.y) / (t.ry * 1.8), 2) <= 1; }
    var slots = [[-.5, -.1], [.5, -.1], [0, .3], [-.25, -.4], [.3, -.4]], si = 0;
    function put(k, x, y) {
      if (k !== kind || got >= n) return false;
      got++; C.addTop(k, x, y); if (B.audio) B.audio.play(k === 'sprinkles' ? 'shake' : 'plop');
      var nd = nds[got - 1]; if (nd) { nd.classList.add('got'); UI.anim(nd, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { dur: 420, easing: UI.SPRING, fill: 'none' }); }
      if (got >= n && S.cur) { var t = S.cur; S.sleep(700).then(function () { t.finish(); }); }
      return true;
    }
    await S.task({ name: 'decorate',
      hint: async function (t) { var c = chips.filter(function (c) { return c._k === kind; })[0]; if (c) await S.hint.drag(t, c, C.el); },
      solve: async function (finish) { var c = chips.filter(function (c) { return c._k === kind; })[0]; while (got < n) { await K.flyTo(S, c, C.el, { scale: .6, dur: 520 }); var s = slots[si++ % slots.length]; put(kind, s[0], s[1]); c.style.transform = ''; await S.sleep(260); } },
      setup: function (t) {
        chips.forEach(function (c) {
          K.bindDrag(S, c, {
            drop: function (el, x, y) { if (!inside(x, y)) return false; var p = nrm(x, y); if (!put(el._k, p.x, p.y)) K.oops(S, null, false); return false; },
            tap: function (el) { var s = slots[si++ % slots.length]; if (!put(el._k, s[0], s[1])) K.oops(S, el, true); }
          });
        });
      }
    });
    S.setTray([]); row.remove();
  };

  async function cakeRound(S, L) {
    var C0 = K.customer(S, CK.pickAnimal());
    var colKey = kit.pick(Object.keys(CAKECOL)), color = CAKECOL[colKey], top = kit.pick(CAKETOP), n = top === 'sprinkles' ? 3 : [2, 2, 3, 3, 4][L - 1];
    var long = L >= 3;
    await C0.arrive();
    C0.order(KA.svg('0 0 240 200', orderCakeHtml(color, top, n).replace(/^<svg[^>]*>|<\/svg>$/g, '')), 'كعكة لذيذة');
    var steps = [icon('egg'), icon('flour')];
    if (long) steps.push(icon('milk'));
    steps.push(icon('whisk'), icon('tin'), icon('ovenIcon'), icon('cake'), icon(top === 'sprinkles' ? 'sprinkles' : top), icon('dishCake'));
    S.setSteps(steps);
    var go = await stepper(S);
    var mix = K.vessel('mix', { color: '#FFF3DC' }); mix.setLevel(0);
    await go(function () { return ST.crack(S, { vessel: mix, n: 2 }); });
    var st = S.stEl;
    await go(function () { return ST.pour(S, { st: st, vessel: mix, jx: 76, jy: 14, jw: 24, art: 'flour', from: mix.level, to: 0.7, color: '#FFF3DC', secs: 2.0, spout: .12 }); });
    if (long) await go(function () { return ST.pour(S, { st: st, vessel: mix, jx: 80, jy: 14, jw: 16, art: 'milk', from: mix.level, to: 0.82, color: '#FBEFD2', secs: 1.8, spout: .1 }); });
    await go(function () { return ST.whisk(S, { st: st, vessel: mix, from: '#FBEFD2', to: '#F6D58A' }); });
    // الصبّ في قالب الخبز
    var st1 = S.show('tin', null);
    var tin = K.vessel('tin', { color: '#F6D58A' }); tin.setLevel(0);
    tin.el.style.left = '50%'; tin.el.style.top = (52 / 0.75) + '%'; tin.el.style.width = '58%'; st1.appendChild(tin.el);
    var mixEl = mix.el; mixEl.style.left = '62%'; mixEl.style.top = (17 / 0.75) + '%'; mixEl.style.width = '42%'; mixEl.style.opacity = '1'; mixEl.style.transform = ''; st1.appendChild(mixEl);
    await go(function () { return ST.pourBowl(S, { st: st1, bowlEl: mixEl, target: tin, fill: function (f) { tin.setLevel(f * 0.8); }, source: mix, sourceLevel: Math.max(.5, mix.level), color: '#F6D58A', hitY: 0.5 }); });
    // الخبز
    await go(function () { return ST.bake(S, { item: tin.el, w0: 40, w1: 24, y0: 60, secs: 3.6, onBake: function (f) { tin.setColor(K.mixHex('#F6D58A', '#D9963C', f)); } }); });
    // الكعكة الجاهزة: كريمة ثم زينة
    var cake = makeCake(); cake.setColor(color);
    var st2 = S.show('cake', null);
    cake.el.style.left = '50%'; cake.el.style.top = (40 / 0.75) + '%'; cake.el.style.width = '64%'; st2.appendChild(cake.el); K.popIn(cake.el);
    await go(function () {
      var area = h('div', { class: 'kt-paintarea', style: { position: 'absolute', left: '12.5%', top: '32%', width: '75%', height: '26%', borderRadius: '50%', zIndex: 5, touchAction: 'none' } });
      cake.el.appendChild(area);
      var tool = follow(S, st2, art('spatula'), 11, 0.3, 160); var r0 = st2.getBoundingClientRect(); tool.move(r0.left + r0.width * .86, r0.top + r0.height * .25); K.popIn(tool.el);
      var pt;
      return S.task({ name: 'frost',
        hint: function (t) { var c = kit.center(area, S.stage), R = c.w * .3; return S.hint.path(t, [{ x: c.x - R, y: c.y - c.h * .15 }, { x: c.x + R, y: c.y - c.h * .1 }, { x: c.x - R * .6, y: c.y + c.h * .15 }, { x: c.x + R, y: c.y + c.h * .2 }]); },
        solve: async function (finish) { for (var i = 0; i < 30; i++) { var a = i * .8; cake.paint(Math.cos(a) * (.25 + (i % 6) * .12), Math.sin(a) * (.25 + (i % 6) * .12)); if (i % 3 === 0) await S.sleep(40); } pt.finish(); },
        setup: function (t) {
          pt = K.bindPaint(S, area, {
            need: .52, cells: 8,
            paint: function (nx, ny) { cake.paint(nx, ny); },
            progress: function (f) { S.state.pf = f; },
            onDone: function () { cake.frostDone(); if (B.audio) B.audio.play('sparkle'); S.sleep(600).then(function () { area.remove(); tool.hide(); t.finish(); }); }
          });
          area.classList.add('kt-grab');
          area.addEventListener('pointerdown', function (e) { tool.move(e.clientX, e.clientY); });
          area.addEventListener('pointermove', function (e) { if (e.buttons || e.pressure > 0) tool.move(e.clientX, e.clientY); });
        }
      });
    });
    var extras = kit.shuffle(CAKETOP.filter(function (k) { return k !== top; })).slice(0, [0, 0, 1, 1, 2][L - 1]);
    await go(function () { return ST.decorate(S, { st: st2, C: cake, kind: top, n: n, extra: extras }); });
    await go(function () { return ST.deliver(S, { el: cake.el, bite: color }); });
    S.allDone(); await C0.leave();
  }
  K.make('cake', { cls: 'kt-cake', sleeper: 'cat', demoSteps: 3, round: async function (S, L, i, demo) { await cakeRound(S, demo ? 1 : L); } });
})();
