/* عدّة الألعاب الجديدة (حياتي اليومية، التفكير، المعرفة): تبني على محرك المطبخ لكن بلا شباك زبون.
   المشهد: شريط خطوات (اختياري) + لوحة عمل بنسبة قابلة للضبط (--ar) + صينية سفلية.
   نفس الإطار: مهام بتلميحات (٥/١١/١٧ ثانية) وحلّ تلقائي بعد ٢٤ ثانية، وعرض توضيحي مختصر. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, CK = K.cooking;
  var Pl = (B.play = {});
  var NS = 'http://www.w3.org/2000/svg';

  Pl.pickAnimal = CK.pickAnimal;
  Pl.icon = CK.icon;
  Pl.stepper = CK.stepper;
  Pl.art = K.art;
  Pl.clamp = K.clamp;
  Pl.smooth = function (x, a, b) { x = K.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  Pl.lerp = function (a, b, t) { return a + (b - a) * t; };
  Pl.svgEl = function (name, attrs) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* لعبة بلا زبون: صنف kt-solo وصنف اللعبة (يضبط --ar للوحة) */
  Pl.make = function (id, cfg) { cfg.cls = 'kt-solo ' + cfg.cls; return K.make(id, cfg); };

  /* عنصر في محطة بنسب مئوية من المحطة: x,y المركز، w العرض (٪ من عرض المحطة) */
  Pl.it = function (parent, html, x, y, w, cls) {
    var e = h('div', { class: 'kt-it' + (cls ? ' ' + cls : ''), html: html || '' });
    e.style.left = x + '%'; e.style.top = y + '%'; if (w != null) e.style.width = w + '%';
    if (parent) parent.appendChild(e);
    return e;
  };
  Pl.at = function (e, x, y) { e.style.left = x + '%'; e.style.top = y + '%'; };

  /* أداة تتبع الإصبع داخل المحطة (فرشاة، إسفنجة...). tip=[fx,fy]: طرف الأداة بالنسبة لمركزها (كسر من العرض/الارتفاع قبل التدوير) فيقع الطرف تحت الإصبع */
  Pl.follow = function (st, html, w, off, rot, tip) {
    var el = h('div', { class: 'kt-follow', html: html, style: { width: w + '%', left: '50%', top: '10%' } });
    if (rot) el.firstChild.style.transform = 'rotate(' + rot + 'deg)';
    st.appendChild(el);
    function shift() {
      if (!tip) return { x: 0, y: (el.offsetHeight || 40) * (off == null ? 0.3 : off) };
      var tw = el.offsetWidth || 40, th = el.offsetHeight || 40, a = (rot || 0) * Math.PI / 180, vx = tip[0] * tw, vy = tip[1] * th;
      return { x: vx * Math.cos(a) - vy * Math.sin(a), y: vx * Math.sin(a) + vy * Math.cos(a) };
    }
    return {
      el: el,
      move: function (x, y) {
        var r = st.getBoundingClientRect(), v = shift();
        el.style.left = ((x - r.left - v.x) / r.width * 100) + '%'; el.style.top = ((y - r.top - v.y) / r.height * 100) + '%';
      },
      park: function (xp, yp) { el.style.left = xp + '%'; el.style.top = yp + '%'; },
      hide: function () { UI.anim(el, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { el.remove(); }); }
    };
  };

  /* صديق حيّ (حيوان بجسم كامل) داخل عنصر: يرمش وينظر ويتفاعل */
  Pl.buddy = function (parent, animal, x, y, w, cls) {
    var rig = B.rig.html(animal, '', B.pics.draw(animal, 'pic'));
    var el = h('div', { class: 'pl-buddy ' + (cls || ''), html: rig });
    el.style.left = x + '%'; el.style.top = y + '%'; el.style.width = w + '%';
    if (parent) parent.appendChild(el);
    var rg = el.firstChild;
    return {
      el: el, rg: rg, animal: animal,
      act: function (a, ms) { try { B.rig.act(rg, a, ms || 700); } catch (e) { } },
      express: function (e, ms) { try { B.rig.express(rg, e, ms || 1600); } catch (er) { } },
      look: function (target, ms) { try { B.rig.lookAt(rg, target, ms || 1800); } catch (e) { } }
    };
  };

  /* فرح ختام الجولة: قلوب وألعاب وتصفيق، وحركة فرح للصديق */
  Pl.cheer = async function (S, el, o) {
    o = o || {};
    if (o.buddy) { o.buddy.express('joy', 3000); o.buddy.act('cheer', 2400); }
    if (el) { S.hearts(el, o.hearts || 6); var c = kit.center(el, S.stage); UI.burst(S.stage, c.x, c.y, { n: 18, spread: 130, dur: 1300 }); }
    if (B.audio) B.audio.play('cheer');
    await S.sleep(o.ms || 1500);
  };

  /* لمعة صغيرة دائرية (بلا نجوم صليبية) */
  Pl.glint = function (S, el, n) {
    var c = kit.center(el, S.stage);
    UI.burst(S.stage, c.x, c.y, { n: n || 8, spread: 50, dur: 700, colors: ['#FFFFFF', '#FFF3B0', '#BDE8FF'] });
  };

  /* موضع إصبع/مؤشر بإحداثيات محلية لعنصر (٠–١) */
  Pl.local = function (el, e) { var r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };

  /* تحريك قيمة بسلاسة (rAF) مع احترام تسريع الاختبار */
  Pl.tween = function (S, ms, fn) {
    return new Promise(function (res) {
      var t0 = performance.now(), D = ms / (UI.ts || 1);
      (function f(t) { var k = Math.min(1, (t - t0) / D); fn(k * k * (3 - 2 * k), k); if (k < 1 && !S.dead && S.alive()) requestAnimationFrame(f); else res(); })(t0);
    });
  };

  /* مؤشّر سحب خفيف على الشاشة كلها لمنطقة: يستدعي o.down/move/up بإحداثيات المنطقة */
  Pl.pointer = function (S, area, o) {
    var down = false;
    area.style.touchAction = 'none';
    area.addEventListener('pointerdown', function (e) { down = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } S.touch(); if (o.down) o.down(e); });
    area.addEventListener('pointermove', function (e) { if (!down) return; S.touch(); if (o.move) o.move(e); });
    function up(e) { if (!down) return; down = false; if (o.up) o.up(e); }
    area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
    return { isDown: function () { return down; } };
  };

  /* قفزة فرح لعنصر */
  Pl.hop = function (el) { return UI.anim(el, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.06,.96)' }, { transform: 'translateY(0) scale(1)' }], { dur: 480, easing: UI.SPRING, fill: 'none' }); };

  /* ═════════ طبقة التنظيف: بقع تزول من مكان الإصبع نفسه، ورغوة، وقطرات ═════════
     host عنصر يغطي الموضوع، وإحداثيات الطبقة بوحدات viewBox [w,h] (افتراضياً ٢٠٠×٢٠٠).
     o.clip = رسم القصّ (يحدّ البقع والرغوة)، o.spots = [{x,y,r,col}] */
  var cid = 0;
  function blob(x, y, r, k) {
    var d = '', n = 9;
    for (var a = 0; a <= n; a++) {
      var an = a / n * Math.PI * 2, rr = r * (0.74 + ((k * 7 + a * 5) % 6) * 0.075);
      d += (a ? 'L' : 'M') + (x + Math.cos(an) * rr * 1.1).toFixed(1) + ' ' + (y + Math.sin(an) * rr * 0.86).toFixed(1);
    }
    return d + 'Z';
  }
  Pl.cleanable = function (host, o) {
    var W = o.w || 200, H = o.h || 200, id = 'cln' + (++cid), spots = [], dirt = '';
    (o.spots || []).forEach(function (p, i) {
      var col = p.col || o.col || '#8A6236', dk = K.mixHex(col, '#000000', 0.25);
      dirt += '<g class="pl-spot" data-i="' + i + '"><path d="' + blob(p.x, p.y, p.r, i) + '" fill="' + col + '" opacity=".92"/>' +
        '<circle cx="' + (p.x + p.r * .35).toFixed(1) + '" cy="' + (p.y + p.r * .3).toFixed(1) + '" r="' + (p.r * .22).toFixed(1) + '" fill="' + dk + '"/>' +
        '<circle cx="' + (p.x - p.r * .4).toFixed(1) + '" cy="' + (p.y - p.r * .25).toFixed(1) + '" r="' + (p.r * .14).toFixed(1) + '" fill="' + dk + '"/></g>';
      spots.push({ x: p.x, y: p.y, r: p.r, c: 1 });
    });
    var el = document.createElementNS(NS, 'svg');
    el.setAttribute('viewBox', '0 0 ' + W + ' ' + H); el.setAttribute('class', 'pl-over'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<defs><clipPath id="' + id + '">' + (o.clip || '<rect width="' + W + '" height="' + H + '"/>') + '</clipPath></defs>' +
      '<g clip-path="url(#' + id + ')"><g class="dirt">' + dirt + '</g><g class="foam"></g><g class="drops"></g>' +
      '<rect class="sweep" x="-80" y="0" width="46" height="' + H + '" fill="#fff" opacity="0" transform="skewX(-20)"/></g>';
    host.appendChild(el);
    var q = function (s) { return el.querySelector(s); }, gEls = [].slice.call(el.querySelectorAll('.pl-spot'));
    var C = { el: el, spots: spots, W: W, H: H };
    function paint(i) {
      var p = spots[i], g = gEls[i], s = 0.55 + 0.45 * p.c;
      g.setAttribute('opacity', Math.min(1, p.c * 1.25).toFixed(2));
      g.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') scale(' + s.toFixed(2) + ') translate(' + (-p.x) + ' ' + (-p.y) + ')');
    }
    C.toLocal = function (cx, cy) { var r = host.getBoundingClientRect(); return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H }; };
    C.toScreen = function (x, y) { var r = host.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + y / H * r.height }; };
    C.clean = function (x, y, amt, reach) {
      var any = false; reach = reach == null ? 14 : reach;
      spots.forEach(function (p, i) {
        if (p.c <= 0) return;
        var d = Math.hypot(x - p.x, (y - p.y) * 1.1);
        if (d < p.r + reach) { p.c = Math.max(0, p.c - amt * (1 - d / (p.r + reach + 4))); paint(i); any = true; }
      });
      return any;
    };
    C.cleanAll = function (f) { spots.forEach(function (p, i) { p.c = Math.min(p.c, 1 - f); paint(i); }); };
    C.dirtLeft = function () { return spots.reduce(function (s, p) { return s + p.c; }, 0) / Math.max(1, spots.length); };
    C.nearDirt = function () { var b = null; spots.forEach(function (p) { if (p.c > .12 && (!b || p.c > b.c)) b = p; }); return b; };
    C.foam = function (x, y, r) {
      var g = document.createElementNS(NS, 'g'); r = r || 8;
      g.innerHTML = '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#fff" opacity=".95"/><circle cx="' + (x - r * .3).toFixed(1) + '" cy="' + (y - r * .3).toFixed(1) + '" r="' + (r * .38).toFixed(1) + '" fill="#DDEFFF"/><circle cx="' + (x + r * .55).toFixed(1) + '" cy="' + (y + r * .45).toFixed(1) + '" r="' + (r * .3).toFixed(1) + '" fill="#fff" opacity=".9"/>';
      g.setAttribute('data-x', x.toFixed(0));
      q('.foam').appendChild(g);
      if (q('.foam').children.length > 150) q('.foam').removeChild(q('.foam').firstChild);
      return g;
    };
    C.foams = function () { return [].slice.call(q('.foam').children); };
    C.foamLevel = function (f) { q('.foam').style.opacity = String(Math.max(0, 1 - f)); };
    C.clearFoam = function () { q('.foam').innerHTML = ''; q('.foam').style.opacity = ''; };
    C.drop = function (x, y) {
      var g = document.createElementNS(NS, 'g');
      g.innerHTML = '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="3.4" ry="4.8" fill="#BFE6FF" opacity=".92"/><ellipse cx="' + (x - 1).toFixed(1) + '" cy="' + (y - 1.8).toFixed(1) + '" rx="1" ry="1.5" fill="#fff"/>';
      q('.drops').appendChild(g); return g;
    };
    C.drops = function () { return [].slice.call(q('.drops').children); };
    C.sweep = function () {
      var s = q('.sweep'); s.setAttribute('opacity', '.6');
      var a = s.animate([{ transform: 'skewX(-20deg) translateX(0)' }, { transform: 'skewX(-20deg) translateX(' + (W + 140) + 'px)' }], { duration: 900 / (UI.ts || 1), easing: 'ease-in-out' });
      a.onfinish = function () { s.setAttribute('opacity', '0'); };
    };
    return C;
  };

  /* ═════════ مهام جاهزة (تلميحات وحلّ تلقائي مضمّنة) ═════════ */
  /* ضغط مستمر على o.src (صنبور، أنبوب...): o.begin/stop/progress(f)/done، وتنتهي بعد o.wait */
  Pl.holdTask = function (S, o) {
    var hold = null;
    return S.task({
      name: o.name,
      hint: function (t) { return S.hint.hold(t, o.src); },
      solve: async function () { if (o.begin) o.begin(); for (var i = 1; i <= 10; i++) { if (hold) hold.set(i / 10); o.progress(i / 10); await S.sleep(110); } if (hold) hold.finish(); },
      setup: function () {
        hold = K.bindHold(S, o.src, { secs: o.secs || 2.4, begin: o.begin, stop: o.stop, progress: o.progress,
          done: function () { if (o.done) o.done(); S.sleep(o.wait || 450).then(function () { if (S.cur) S.cur.finish(); }); } });
      }
    });
  };
  /* سحب الإصبع على منطقة o.area (فرك، تنشيف...): o.tool أداة تتبّع، o.move(e)، o.test() يعيد true عند الاكتمال */
  Pl.dragTask = function (S, o) {
    var fin = false, myT = null;
    function finish() { if (fin) return; fin = true; if (o.done) o.done(); S.sleep(o.wait || 500).then(function () { if (myT) myT.finish(); }); }
    return S.task({
      name: o.name, hint: o.hint,
      solve: async function () { if (o.solve) await o.solve(); finish(); },
      setup: function (t) {
        myT = t;
        Pl.pointer(S, o.area, {
          down: function (e) { if (fin) return; if (o.tool) o.tool.move(e.clientX, e.clientY); if (o.down) o.down(e); },
          move: function (e) { if (fin) return; if (o.tool) o.tool.move(e.clientX, e.clientY); if (o.move) o.move(e); if (o.test && o.test()) finish(); },
          up: function (e) { if (o.up) o.up(e); }
        });
      }
    });
  };
  /* نقر عناصر o.els (كلٌّ o.n مرة): o.onTap(el,i,k) ثم o.onEach(el,i) ثم النهاية */
  Pl.tapTask = function (S, o) {
    var got = 0;
    return S.task({
      name: o.name,
      hint: async function (t) { var el = o.els.filter(function (e) { return !e._done; })[0]; if (el) await S.hint.tap(t, el); },
      solve: async function () { var el; while ((el = o.els.filter(function (e) { return !e._done; })[0])) { el._tapNow(); await S.sleep(o.gap || 320); } },
      setup: function () {
        o.els.forEach(function (el, i) {
          K.bindTaps(S, el, o.n || 1, {
            onTap: function (e, k) { if (o.onTap) o.onTap(e, i, k); },
            onDone: function () { got++; if (o.onEach) o.onEach(el, i); if (got >= o.els.length) S.sleep(o.wait || 600).then(function () { if (S.cur) S.cur.finish(); }); }
          });
        });
      }
    });
  };

  /* ═════════ مشهد SVG بنسبة اللوحة: host يغطي المحطة، وإحداثيات بوحدات viewBox ═════════ */
  Pl.host = function (st, W, H, inner, cls) {
    var host = h('div', { class: 'cl-host ' + (cls || '') });
    host.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" class="cl-scene" aria-hidden="true">' + inner + '</svg>';
    st.appendChild(host);
    host.W = W; host.H = H; host.svg = host.firstChild;
    host.toLocal = function (cx, cy) { var r = host.getBoundingClientRect(); return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H }; };
    host.toScreen = function (x, y) { var r = host.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + y / H * r.height }; };
    /* عنصر HTML في المشهد بوحدات viewBox (المركز والعرض) */
    host.put = function (html, cx, cy, w, cls) { return Pl.it(host, html, cx / W * 100, cy / H * 100, w == null ? null : w / W * 100, cls); };
    host.zone = function (x, y, w, hh, cls) { var z = Pl.it(host, '', x / W * 100, y / H * 100, w / W * 100, 'cl-zone ' + (cls || '')); z.style.height = (hh / H * 100) + '%'; return z; };
    host.move = function (el, cx, cy) { el.style.left = (cx / W * 100) + '%'; el.style.top = (cy / H * 100) + '%'; };
    return host;
  };
  /* حلقة rAF تتوقف مع الجولة */
  Pl.raf = function (S, fn) {
    var al = S.alive, stop = false, last = performance.now();
    (function f(t) { if (stop || S.dead || !al()) return; var dt = Math.min(0.05, (t - last) / 1000); last = t; fn(dt); requestAnimationFrame(f); })(last);
    return { stop: function () { stop = true; } };
  };
  /* حبّات (رمل/قطرات) تتطاير من نقطة إلى نقطة داخل المشهد */
  Pl.grains = function (S, host, x0, y0, x1, y1, n, o) {
    o = o || {};
    for (var i = 0; i < n; i++) (function (i) {
      var g = h('div', { class: 'pl-grain' }); g.style.background = o.color || '#D9A94E';
      var sz = (o.size || 1.5) * (0.7 + Math.random() * .7); g.style.width = sz + '%'; g.style.left = (x0 + (Math.random() - .5) * (o.spread || 6)) / host.W * 100 + '%'; g.style.top = y0 / host.H * 100 + '%';
      host.appendChild(g);
      var dx = (x1 - x0 + (Math.random() - .5) * (o.spread || 6)) / host.W * 100, dy = (y1 - y0 + (Math.random() - .5) * 4) / host.H * 100;
      var cw = host.getBoundingClientRect(), px = cw.width / 100, py = cw.height / 100;
      UI.anim(g, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx * px * .5 + 'px,' + (dy * py * .35) + 'px)', opacity: 1, offset: .4 }, { transform: 'translate(' + dx * px + 'px,' + dy * py + 'px)', opacity: .9 }], { dur: (o.ms || 700) * (0.8 + Math.random() * .5), delay: i * ((o.ms || 700) / Math.max(1, n)) * .6, easing: 'cubic-bezier(.4,0,.9,.7)', fill: 'backwards' }).then(function () { g.remove(); });
    })(i);
  };
})();
