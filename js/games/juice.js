/* «محل العصير»: يجمع الطفل الفاكهة ويغسلها ويقطّعها، ثم يضعها في الخلاط مع الحليب والثلج،
   ويضغط زر الخلاط مطوّلاً فيدور ويختلط اللون، ثم يصبّ العصير في كأس ويزيّنه بالشفاطة وشريحة فاكهة ويقدّمه. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, ST = K.steps, CK = K.cooking;
  var A = KA.raw, art = K.art, inner = K.inner, clamp = K.clamp, VEG = K.VEG;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, U = KA.U, sh = KA.sh, hl = KA.hl;

  /* ——— رسوم الفاكهة والأدوات ——— */
  A.orange = function () {
    var d = ''; for (var i = 0; i < 14; i++) d += C(30 + (i * 23) % 44, 36 + (i * 17) % 40, 1.2, '#E07B12', ' opacity=".5"');
    return svg('0 0 100 100', sh(50, 90, 32, 4) + C(50, 56, 36, '#FF9F1C', S('#D9770A', 1.6)) + d + hl(36, 42, 11, 6, -30, 0.5) + P('M50 22Q52 14 58 12', '', S('#6A4A1A', 3)) + P('M52 20Q66 8 76 16Q66 24 52 20Z', '#43B84D', S('#2A8A34', 1.2)));
  };
  A.sliceOrange = function () {
    var s = ''; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += P('M50 50L' + (50 + 29 * Math.cos(a - .34)).toFixed(1) + ' ' + (50 + 29 * Math.sin(a - .34)).toFixed(1) + 'A29 29 0 0 1 ' + (50 + 29 * Math.cos(a + .34)).toFixed(1) + ' ' + (50 + 29 * Math.sin(a + .34)).toFixed(1) + 'Z', '#FFC04D', S('#FFF0D0', 1.6)); }
    return svg('0 0 100 100', sh(50, 88, 34, 4, 0.1) + C(50, 50, 37, '#FF9F1C') + C(50, 50, 33, '#FFF0D0') + s + C(50, 50, 3, '#FFF6E2') + hl(36, 34, 10, 4, -30, 0.45));
  };
  A.sliceBanana = function () { return svg('0 0 100 100', sh(50, 86, 32, 4, 0.1) + C(50, 50, 34, '#FFE07A', S('#E5C24A', 2)) + C(50, 50, 28, '#FFF4C8') + C(50, 50, 9, '#F2DB8A', ' opacity=".7"') + C(46, 46, 1.6, '#B8964A') + C(54, 48, 1.6, '#B8964A') + C(50, 55, 1.6, '#B8964A')); };
  A.sliceStrawberry = function () {
    var s = ''; for (var i = 0; i < 8; i++) s += E(32 + (i * 13) % 36, 34 + (i * 19) % 38, 1.4, 2.4, '#FFE6A0');
    return svg('0 0 100 100', sh(50, 90, 30, 4, 0.1) + P('M50 92C26 82 14 56 16 40C18 28 32 24 50 30C68 24 82 28 84 40C86 56 74 82 50 92Z', '#E5283C') + P('M50 84C32 76 24 56 26 44C28 36 38 34 50 38C62 34 72 36 74 44C76 56 68 76 50 84Z', '#FF8FA0') + P('M50 40V78', '', S('#FFD2DA', 3)) + s);
  };
  A.ice = function () { return svg('0 0 100 100', P('M22 30L60 18L82 44L70 80L30 84L14 56Z', '#E6F6FF', S('#9CCFF0', 2.4)) + P('M22 30L60 18L82 44L46 52Z', '#FFFFFF', ' opacity=".7"') + P('M30 40L44 36', '', S('#fff', 4)) + P('M46 52L30 84M46 52L70 80', '', S('#BFE3FA', 1.6))); };
  A.iceBucket = function () {
    var cubes = '<g transform="translate(18 0) scale(.3)">' + inner(A.ice()) + '</g><g transform="translate(44 -4) scale(.28) rotate(20 50 50)">' + inner(A.ice()) + '</g><g transform="translate(30 8) scale(.26)">' + inner(A.ice()) + '</g>';
    return svg('0 0 100 100', sh(50, 92, 34, 4) + cubes + P('M14 28H86L78 86Q77 92 70 92H30Q23 92 22 86Z', U('steel'), S('#7A869D', 1.6)) + E(50, 28, 36, 8, U('steelv'), S('#7A869D', 1.6)) + P('M24 40Q26 70 30 84', '', S('#fff', 4, ' opacity=".5"')) + C(16, 40, 5, 'none', S('#7A869D', 3)) + C(84, 40, 5, 'none', S('#7A869D', 3)));
  };
  A.straw = function () { return svg('0 0 60 140', P('M30 136V30Q30 10 48 6', '', S('#F2658E', 9)) + P('M30 120V100M30 80V60M30 40V30', '', S('#fff', 9))); };
  A.blenderIcon = function () { return svg('0 0 140 200', jarInner('#F57A9A', 0.6) + baseInner()); };
  A.glassIcon = function () { return svg('0 0 100 150', glassInner('#F57A9A', 0.8, true, 'sliceOrange')); };

  /* ——— الخلاط: إبريق زجاجي شفّاف يُرى السائل من جانبه، والقطع تهبط إلى القاع ——— */
  var JAR = 'M24 22H116L106 168Q104 180 92 180H48Q36 180 34 168Z';
  function jarInner(col, lvl, id) {
    var sy = 176 - 140 * (lvl || 0);
    return '<defs><clipPath id="jc-' + (id || 'i') + '"><path d="' + JAR + '"/></clipPath></defs>' +
      P('M116 50Q140 54 138 96Q136 132 108 134', '', S('#9AA6BC', 9)) +
      P(JAR, 'rgba(225,242,255,.55)', S('#9AB6D2', 2.4)) +
      '<g clip-path="url(#jc-' + (id || 'i') + ')"><rect class="jl" x="0" y="' + sy + '" width="140" height="' + (200 - sy) + '" fill="' + col + '"/><ellipse class="js" cx="70" cy="' + sy + '" rx="44" ry="6" fill="#fff" opacity=".35"/><g class="jp"></g><g class="jb"></g></g>' +
      P('M34 34Q38 110 44 166', '', S('#fff', 5, ' opacity=".6"')) + P('M100 40L96 150', '', S('#fff', 3, ' opacity=".35"')) +
      Rc(18, 8, 104, 18, 6, '#3A4258', S('#262A36', 1.4)) + Rc(56, 0, 28, 10, 4, '#3A4258') +
      '<g class="blade" style="transform-origin:70px 172px">' + P('M50 172H90M70 164V180', '', S('#C5CEDC', 4)) + '</g>';
  }
  function baseInner() { return '<g transform="translate(0 176)">' + Rc(22, 0, 96, 22, 8, '#E8434F', S('#A92336', 1.6)) + '</g>'; }
  function makeBlender() {
    var V = { pieces: [], level: 0, G: { vb: '0 0 140 200', open: [70, 22, 44, 8] } };
    V.el = h('div', { class: 'kt-ves jb-jar', html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 200" class="kt-vsvg" aria-hidden="true">' + jarInner('#FFF6E8', 0, 'b' + Math.round(Math.random() * 1e6)) + '</svg>' });
    var rect = V.el.querySelector('.jl'), surf = V.el.querySelector('.js'), pg = V.el.querySelector('.jp');
    V.liqY = function () { return 176 - 140 * V.level; };
    V.setLevel = function (f) { V.level = clamp(f, 0, 1); var y = V.liqY(); rect.setAttribute('y', y); rect.setAttribute('height', 200 - y); surf.setAttribute('cy', y); surf.setAttribute('opacity', V.level > 0.02 ? '.35' : '0'); };
    V.setColor = function (c) { rect.style.fill = c; };
    V.addPiece = function (name, o) {
      o = o || {}; var s = o.s || .26, g = document.createElementNS(NS, 'g');
      var x = 44 + Math.random() * 52, y = 150 - Math.min(5, V.pieces.length) * 9 - Math.random() * 10;
      g.innerHTML = '<g transform="translate(' + (x - 50 * s).toFixed(1) + ' ' + (y - 50 * s).toFixed(1) + ') rotate(' + Math.round(Math.random() * 360) + ' ' + (50 * s) + ' ' + (50 * s) + ') scale(' + s + ')">' + inner(art(name, o.arg)) + '</g>';
      pg.appendChild(g); V.pieces.push({ g: g, x: x, y: y });
      g.animate([{ transform: 'translateY(-150px)' }, { transform: 'translateY(0)' }], { duration: 450 / UI.ts, easing: 'cubic-bezier(.4,0,.9,1)' });
      return g;
    };
    V.clearPieces = function () { pg.innerHTML = ''; V.pieces = []; };
    V.spin = function (on) { V.el.classList.toggle('blending', !!on); };
    V.mash = function (f) { V.pieces.forEach(function (p, i) { p.g.style.transformOrigin = p.x + 'px ' + p.y + 'px'; p.g.style.transform = 'rotate(' + Math.round(f * 900 + i * 40) + 'deg) scale(' + Math.max(0.05, 1 - f).toFixed(2) + ')'; }); };
    V.boil = function () { }; V.steam = function () { };
    return V;
  }

  /* ——— الكأس ——— */
  var GL = 'M18 12H82L74 136Q73 144 64 144H36Q27 144 26 136Z';
  function glassInner(col, lvl, straw, garnish, id) {
    var sy = 140 - 120 * (lvl || 0), cid = 'gc-' + (id || 'i');
    return '<defs><clipPath id="' + cid + '"><path d="' + GL + '"/></clipPath></defs>' + sh(50, 146, 30, 3, 0.2) +
      '<g class="gs"' + (straw ? '' : ' opacity="0"') + '><path d="M58 120V20Q58 4 74 0" stroke="#F2658E" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M58 100V86M58 66V52M58 32V22" stroke="#fff" stroke-width="7" stroke-linecap="butt"/></g>' +
      P(GL, 'rgba(225,242,255,.5)', S('#9AB6D2', 2)) +
      '<g clip-path="url(#' + cid + ')"><rect class="gl" x="0" y="' + sy + '" width="100" height="' + (160 - sy) + '" fill="' + col + '"/><ellipse class="gf" cx="50" cy="' + sy + '" rx="34" ry="4" fill="#fff" opacity="' + (lvl > .02 ? '.55' : '0') + '"/></g>' +
      P('M24 20Q28 80 32 132', '', S('#fff', 4, ' opacity=".7"')) + P(GL, 'none', S('#B9CFE6', 1.4)) +
      '<g class="gg"' + (garnish ? '' : ' opacity="0"') + '><g transform="translate(64 -6) scale(.36)">' + (garnish ? inner(art(garnish)) : '') + '</g></g>';
  }
  function makeGlass() {
    var Gl = { level: 0, G: { vb: '0 0 100 150' } };
    Gl.el = h('div', { class: 'kt-ves jb-glass', html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" class="kt-vsvg" aria-hidden="true">' + glassInner('#FFF', 0, false, null, 'g' + Math.round(Math.random() * 1e6)) + '</svg>' });
    Gl.el._G = Gl;
    var r = Gl.el.querySelector('.gl'), f = Gl.el.querySelector('.gf');
    Gl.fill = function (v) { Gl.level = clamp(v, 0, 1); var y = 140 - 120 * Gl.level; r.setAttribute('y', y); r.setAttribute('height', 160 - y); f.setAttribute('cy', y); f.setAttribute('opacity', Gl.level > .02 ? '.55' : '0'); };
    Gl.setColor = function (c) { r.style.fill = c; };
    Gl.straw = function () { var s = Gl.el.querySelector('.gs'); s.setAttribute('opacity', '1'); s.animate([{ transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 400 / UI.ts, easing: 'cubic-bezier(.3,1.4,.6,1)' }); };
    Gl.garnish = function (name) { var g = Gl.el.querySelector('.gg'); g.firstChild.innerHTML = inner(art(name)); g.setAttribute('opacity', '1'); g.animate([{ transform: 'translateY(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400 / UI.ts, easing: 'cubic-bezier(.3,1.4,.6,1)' }); };
    return Gl;
  }

  /* الفاكهة ضمن قاموس الخضار (للجمع والغسل والتقطيع) */
  VEG.strawberry = { art: 'strawberry', slice: 'sliceStrawberry', pieces: 3 };
  VEG.banana = { art: 'banana', slice: 'sliceBanana', pieces: 4 };
  VEG.orange = { art: 'orange', slice: 'sliceOrange', pieces: 4 };
  var FRUIT_COL = { strawberry: '#F57A9A', banana: '#F7DE7E', orange: '#FFB347' };
  var FRUITS = ['strawberry', 'banana', 'orange'];

  /* —— الثلج: نقرات على الدلو فتسقط مكعبات في الخلاط —— */
  async function iceStep(S2, st, jar, n) {
    var bucket = K.it(st, art('iceBucket'), 86, 54, 22, 'kt-hot jb-bucket'); K.popIn(bucket);
    await S2.task({ name: 'ice',
      hint: function (t) { return S2.hint.tap(t, bucket); },
      solve: async function () { for (var i = 0; i < n; i++) { if (!bucket._tapNow()) break; await S2.sleep(420); } },
      setup: function (t) {
        K.bindTaps(S2, bucket, n, {
          onTap: function () {
            var cube = h('div', { class: 'kt-shell', html: art('ice'), style: { width: '7%', zIndex: 30 } }); st.appendChild(cube);
            var br = bucket.getBoundingClientRect(), sr = st.getBoundingClientRect(), jr = jar.el.getBoundingClientRect();
            cube.style.left = ((br.left + br.width * .5 - sr.left) / sr.width * 100) + '%'; cube.style.top = ((br.top - sr.top) / sr.height * 100) + '%';
            var dx = jr.left + jr.width * (.35 + Math.random() * .3) - (br.left + br.width * .5), dy = jr.top + jr.height * .2 - br.top;
            UI.anim(bucket, [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(0)' }], { dur: 360, fill: 'none' });
            S2.anim(cube, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy - 60) + 'px) rotate(180deg)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(360deg)' }], { dur: 560, easing: 'ease-in' }).then(function () {
              cube.remove(); jar.addPiece('ice', { s: .24 }); if (B.audio) B.audio.play('clink');
            });
          },
          onDone: function () { S2.sleep(900).then(t.finish); }
        });
      }
    });
    UI.anim(bucket, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' }).then(function () { bucket.remove(); });
  }

  /* —— الخلط: ضغط مستمر على زر الخلاط —— */
  async function blendStep(S2, st, jar, btn, toCol) {
    var loop = null, hold, from = '#FFF6E8';
    function upd(f) { jar.mash(f); jar.setColor(K.mixHex(from, toCol, Math.min(1, f * 1.3))); if (loop) loop.set(f); }
    function begin() { jar.spin(true); btn.classList.add('on'); loop = S2.loop('blend'); }
    function stop() { jar.spin(false); btn.classList.remove('on'); if (loop) { loop.stop(); loop = null; } }
    await S2.task({ name: 'blend',
      hint: function (t) { return S2.hint.hold(t, btn); },
      solve: async function () { begin(); for (var i = 1; i <= 10; i++) { hold.set(i / 10); upd(i / 10); await S2.sleep(120); } hold.finish(); },
      setup: function (t) { hold = K.bindHold(S2, btn, { secs: 2.6, begin: begin, stop: stop, progress: upd, done: function () { stop(); jar.clearPieces(); jar.setColor(toCol); if (B.audio) B.audio.play('sparkle'); S2.sleep(500).then(t.finish); } }); }
    });
  }

  /* —— تزيين الكأس: شفاطة وشريحة فاكهة —— */
  async function garnishStep(S2, st, glass, fruitSlice) {
    var need = { straw: 1, slice: 1 }, got = 0;
    var chips = [h('div', { class: 'kt-chip', html: art('straw') }), h('div', { class: 'kt-chip', html: art(fruitSlice) })];
    chips[0]._k = 'straw'; chips[1]._k = 'slice';
    S2.setTray(chips);
    function put(c) { if (!need[c._k]) return false; need[c._k] = 0; got++; c.classList.add('gone'); if (c._k === 'straw') glass.straw(); else glass.garnish(fruitSlice); if (B.audio) B.audio.play(c._k === 'straw' ? 'pop' : 'plop'); if (got >= 2 && S2.cur) { var t = S2.cur; S2.sleep(600).then(function () { t.finish(); }); } return true; }
    await S2.task({ name: 'garnish',
      hint: async function (t) { var c = chips.filter(function (c) { return need[c._k]; })[0]; if (c) await S2.hint.drag(t, c, glass.el); },
      solve: async function () { var c; while ((c = chips.filter(function (c) { return need[c._k]; })[0])) { await K.flyTo(S2, c, glass.el, { scale: .6 }); put(c); await S2.sleep(250); } },
      setup: function () {
        chips.forEach(function (c) { K.bindDrag(S2, c, { drop: function (el, x, y) { if (!K.hit(glass.el, x, y, 30)) return false; return put(el); }, tap: function (el) { K.flyTo(S2, el, glass.el, { scale: .6 }).then(function () { put(el); }); } }); });
      }
    });
    S2.setTray([]);
  }

  /* ═════════ الجولة ═════════ */
  async function round(S2, L) {
    var Cu = K.customer(S2, CK.pickAnimal());
    var types = L <= 2 ? 1 : 2, ks = kit.shuffle(FRUITS).slice(0, types), total = [2, 2, 3, 3, 4][L - 1], need = [], left = total;
    ks.forEach(function (k, i) { var n = i === ks.length - 1 ? left : Math.max(1, Math.floor(left / (ks.length - i))); need.push({ k: k, n: n }); left -= n; });
    var extra = kit.shuffle(FRUITS.filter(function (k) { return ks.indexOf(k) < 0; }).concat(['tomato', 'carrot'])).slice(0, [0, 1, 1, 2, 2][L - 1]);
    var col = ks.length === 1 ? FRUIT_COL[ks[0]] : K.mixHex(FRUIT_COL[ks[0]], FRUIT_COL[ks[1]], 0.5), garn = VEG[ks[0]].slice, long = L >= 3;
    await Cu.arrive();
    Cu.order(svg('0 0 100 150', glassInner(col, 0.85, true, garn, 'o' + Math.round(Math.random() * 1e6))), 'عصير طازج');
    var steps = [CK.icon(VEG[ks[0]].art)];
    if (long) steps.push(CK.icon('drop'));
    steps.push(CK.icon('knife'), CK.icon('blenderIcon'), CK.icon('milk'), CK.icon('ice'), CK.icon('blenderIcon'), CK.icon('glassIcon'), CK.icon('straw'), CK.icon('glassIcon'));
    S2.setSteps(steps);
    var go = await CK.stepper(S2);
    var got = await go(function () { return ST.gather(S2, { need: need, extra: extra }); });
    if (long) await go(function () { return ST.wash(S2, got); });
    var pieces = await go(function () { return ST.chop(S2, got, L <= 2 ? 2 : 3); });
    var st = S2.show('blender', null);
    var base = K.it(st, svg('0 0 140 60', Rc(14, 6, 112, 46, 12, '#E8434F', S('#A92336', 1.6)) + Rc(22, 2, 96, 10, 5, '#3A4258') + P('M24 18Q70 12 116 18', '', S('#fff', 3, ' opacity=".35"'))), 50, 66, 34, 'bare jb-base');
    var btn = K.it(st, svg('0 0 60 60', C(30, 30, 26, '#FFF', S('#C9D2E6', 2)) + C(30, 30, 19, '#2DBE7E', S('#1C8F5C', 2)) + P('M24 22L38 30L24 38Z', '#fff')), 50, 68, 13, 'kt-hot jb-btn');
    var jar = makeBlender(); jar.el.style.left = '50%'; jar.el.style.top = (37 / 0.75) + '%'; jar.el.style.width = '30%'; st.appendChild(jar.el);
    K.popIn(jar.el); K.popIn(base);
    await go(function () { return ST.addPile(S2, { st: st, vessel: jar, pieces: pieces, x: 80, y: 58 }); });
    await go(function () { return ST.pour(S2, { st: st, vessel: jar, jx: 68, jy: 10, jw: 15, art: 'milk', from: 0, to: 0.62, color: '#FFF6E8', secs: 2.0, spout: .1 }); });
    await go(function () { return iceStep(S2, st, jar, L <= 2 ? 2 : 3); });
    await go(function () { return blendStep(S2, st, jar, btn, col); });
    // الصبّ في الكأس
    var glass = makeGlass(); glass.setColor(col); glass.el.style.left = '17%'; glass.el.style.top = (50 / 0.75) + '%'; glass.el.style.width = '20%'; st.appendChild(glass.el); K.popIn(glass.el);
    jar.el.style.zIndex = 8;
    await go(function () { return ST.pourBowl(S2, { st: st, bowlEl: jar.el, target: glass, fill: function (f) { glass.fill(f * 0.86); }, source: jar, sourceLevel: jar.level, color: col, hitY: 0.3 }); });
    btn.remove(); base.remove();
    await go(function () { return garnishStep(S2, st, glass, garn); });
    await go(function () { return ST.deliver(S2, { el: glass.el, sound: 'slurp' }); });
    S2.allDone(); await Cu.leave();
  }
  K.make('juice', { cls: 'kt-juice', sleeper: 'duck', demoSteps: 3, round: async function (S2, L, i, demo) { await round(S2, demo ? 1 : L); } });
})();
