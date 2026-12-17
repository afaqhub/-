/* «نظيف ولامع»: ثلاث جولات من العناية اليومية — غسل الأسنان، غسل اليدين، والاستحمام.
   كل جولة أربع خطوات حقيقية: معجون يُعصر على الفرشاة، فرك تزول به البقع من مكان الإصبع، شطف بالماء، ثم لمعان أو تنشيف.
   المحاكاة تتبع الإصبع: البقعة لا تزول إلا حيث تمرّ الفرشاة أو الصابون. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, art = K.art, inner = K.inner, clamp = K.clamp;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, U = KA.U, sh = KA.sh, hl = KA.hl;
  var NS = 'http://www.w3.org/2000/svg';

  /* ═════════ الرسوم ═════════ */
  A.toothbrush = function (paste) {
    var br = '', i;
    for (i = 0; i < 10; i++) br += Rc(122 + i * 6.8, 6, 5, 30, 2.5, i % 2 ? '#FFFFFF' : '#9ED8FF');
    return svg('0 0 200 70', sh(100, 64, 84, 4, .14) +
      P('M10 46Q10 38 20 38H124V58H20Q10 58 10 50Z', '#3D8BFD', S('#2467C4', 1.6)) + P('M22 43H116', '', S('#fff', 3, ' opacity=".5"')) + C(26, 49, 4, '#FFD34E') +
      Rc(116, 32, 78, 26, 10, '#2467C4') + Rc(120, 34, 70, 8, 4, '#4C97FF') + br +
      (paste ? '<g class="paste">' + Rc(119, 0, 74, 17, 8.5, '#F7FFFD', S('#9FD9C8', 1.4)) + P('M126 8.5H186', '', S('#3D8BFD', 3, ' opacity=".7"')) + C(135, 4.5, 3, '#fff') + '</g>' : ''));
  };
  A.tube = function () {
    return svg('0 0 70 130', sh(35, 124, 22, 4, .14) + Rc(6, 2, 58, 12, 3, '#C9D2E6', S('#9AA6BC', 1.2)) +
      P('M8 12H62L56 84Q50 98 35 98Q20 98 14 84Z', '#FFFFFF', S('#C9D2E6', 1.6)) + P('M10 32Q35 38 60 32', '', S('#3D8BFD', 7)) + P('M11 47Q35 53 59 47', '', S('#F2658E', 5)) +
      Rc(24, 96, 22, 24, 6, '#3D8BFD', S('#2467C4', 1.4)) + Rc(28, 100, 5, 16, 2.5, '#fff', ' opacity=".5"') + hl(22, 56, 5, 26, 12, .5));
  };
  A.rinseCup = function () {
    return svg('0 0 90 90', sh(40, 85, 26, 4, .14) + P('M68 28Q88 30 86 50Q84 64 63 62', '', S('#7FB6E6', 5)) +
      P('M12 14H68L62 76Q61 82 54 82H26Q19 82 18 76Z', '#E4F4FF', S('#7FB6E6', 1.8)) + P('M15 36H65L61 74Q60 78 54 78H26Q20 78 19 74Z', '#7CCBFF', ' opacity=".9"') +
      E(40, 36, 25, 4.5, '#BFE8FF') + E(40, 14, 28, 5, '#fff', S('#7FB6E6', 1.6)) + P('M20 24L26 70', '', S('#fff', 4, ' opacity=".6"')));
  };
  A.pump = function () {
    return svg('0 0 70 120', sh(35, 116, 24, 3.4) + '<g class="phead">' + Rc(26, 12, 6, 24, 3, '#9AA6BC') + P('M12 6H50Q58 6 58 12V16H36V24H30V12Q30 8 12 8Z', '#E9EEF6', S('#9AA6BC', 1.4)) + '</g>' +
      Rc(28, 34, 14, 14, 3, '#fff', S('#9AA6BC', 1.2)) + P('M12 56Q12 46 22 46H48Q58 46 58 56V104Q58 114 48 114H22Q12 114 12 104Z', '#58C7DE', S('#2E9DB8', 1.6)) +
      Rc(19, 62, 32, 34, 8, '#fff', ' opacity=".92"') + P('M35 66Q27 78 27 83Q27 90 35 90Q43 90 43 83Q43 78 35 66Z', '#7CCBFF') + P('M20 54Q18 82 21 106', '', S('#fff', 3, ' opacity=".45"')));
  };
  A.soapBar = function () {
    return svg('0 0 100 60', sh(50, 54, 40, 4, .14) + Rc(8, 10, 84, 40, 16, '#9BE0F5', S('#4FB8D8', 1.6)) + Rc(14, 14, 60, 10, 5, '#fff', ' opacity=".5"') + C(26, 30, 4, '#fff', ' opacity=".7"') + C(70, 36, 3, '#fff', ' opacity=".7"') + P('M36 36Q50 42 64 34', '', S('#4FB8D8', 1.6, ' opacity=".5"')));
  };
  A.showerHead = function () {
    var dots = ''; for (var i = 0; i < 9; i++) dots += C(24 + (i % 3) * 26 + (Math.floor(i / 3) % 2) * 6, 62 + Math.floor(i / 3) * 5, 2.2, '#8A97B0');
    return svg('0 0 100 100', sh(50, 96, 30, 3, .12) + Rc(44, 0, 12, 34, 5, '#B8C2D6', S('#8A97B0', 1.4)) +
      P('M14 52Q50 26 86 52L90 68Q50 82 10 68Z', U('steelv'), S('#7A869D', 1.8)) + E(50, 66, 38, 9, '#6E7A92', ' opacity=".35"') + dots + hl(34, 50, 14, 4, -10, .6));
  };
  A.faucet = function () {
    return svg('0 0 120 90', Rc(96, 18, 20, 30, 6, '#B8C2D6', S('#8A97B0', 1.4)) + P('M104 24H54Q30 24 30 46V66H52V48Q52 42 58 42H104Z', U('steel'), S('#7A869D', 1.6)) +
      E(41, 67, 11, 4, '#5B6780') + Rc(60, 4, 14, 22, 4, '#E8434F', S('#A92336', 1.2)) + Rc(48, 0, 38, 8, 4, '#E8434F', S('#A92336', 1.2)) + P('M34 30Q32 44 34 60', '', S('#fff', 3, ' opacity=".5"')));
  };
  A.clTooth = function () {
    return svg('0 0 100 100', sh(50, 92, 28, 4, .14) + P('M24 26Q24 12 40 14Q50 18 60 14Q76 12 76 26Q78 44 70 56Q68 76 62 86Q58 92 54 84Q52 70 50 70Q48 70 46 84Q42 92 38 86Q32 76 30 56Q22 44 24 26Z', '#FFFFFF', S('#C9D2E6', 2)) + P('M34 24Q36 38 36 48', '', S('#C9D2E6', 3, ' opacity=".6"')) + hl(38, 30, 5, 9, 12, .9));
  };
  A.clTub = function () {
    return svg('0 0 100 100', sh(50, 90, 40, 5, .14) + Rc(10, 44, 80, 36, 16, '#FFFFFF', S('#B7C2D9', 2)) + Rc(6, 38, 88, 12, 6, '#F1F4FA', S('#B7C2D9', 2)) + P('M16 56H84', '', S('#7CCBFF', 8, ' opacity=".7"')) + C(30, 34, 8, '#fff', S('#CFE3F5', 1.6)) + C(46, 26, 11, '#fff', S('#CFE3F5', 1.6)) + C(62, 32, 7, '#fff', S('#CFE3F5', 1.6)) + Rc(18, 80, 10, 8, 3, '#B7C2D9') + Rc(72, 80, 10, 8, 3, '#B7C2D9'));
  };
  A.clHands = function () {
    return svg('0 0 100 100', sh(50, 92, 36, 4, .12) + '<g transform="translate(10 12) scale(.5)">' + inner(handSvg('#F6C9A0', '#C98F5C')) + '</g><g transform="translate(90 12) scale(-.5 .5)">' + inner(handSvg('#F6C9A0', '#C98F5C')) + '</g>' + C(50, 48, 8, '#fff', S('#CFE3F5', 1.4)) + C(40, 30, 5, '#fff') + C(60, 30, 5, '#fff'));
  };

  /* يد كرتونية (مربع ١٠٠×١٣٠): أصابع وإبهام وكف */
  var HF = [[18, 14, 17, 60], [36, 4, 17, 70], [54, 12, 17, 62], [72, 30, 15, 46]];
  var THUMB = 'M16 96Q-6 88 -6 66Q-6 56 5 58Q14 60 30 84Z';
  function handSvg(col, dark) {
    var o = '';
    HF.forEach(function (f) { o += Rc(f[0], f[1], f[2], f[3], 8, col, S(dark, 1.6)); });
    o += P(THUMB, col, S(dark, 1.6)) + Rc(14, 56, 76, 70, 28, col, S(dark, 1.6)) + Rc(18, 58, 68, 30, 14, col);
    HF.forEach(function (f) { o += Rc(f[0] + 3, f[1] + 3, f[2] - 6, 7, 3.5, '#fff', ' opacity=".4"'); });
    o += P('M30 94Q50 104 74 94', '', S(dark, 1.8, ' opacity=".4"')) + hl(28, 74, 7, 15, 8, .3);
    return svg('-10 0 110 130', o);
  }
  function handClip(tx, ty, sx, sy) {
    var t = ' transform="translate(' + tx + ' ' + ty + ') scale(' + sx + ' ' + sy + ')"', o = '';
    HF.forEach(function (f) { o += '<rect x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" rx="8"' + t + '/>'; });
    return o + '<rect x="14" y="56" width="76" height="70" rx="28"' + t + '/><path d="' + THUMB + '"' + t + '/>';
  }

  /* ——— وجه الحيوان بفمٍ مفتوح (٢٠٠×٢٠٠) ——— */
  var MX = 100, MY = 124, MRX = 80, MRY = 54;
  var FACE = {
    hippo: { skin: '#8EA2E6', dark: '#6D80C9', musc: '#B2C0F4' },
    lion: { skin: '#F4B347', dark: '#D88A1E', musc: '#FFD58A', mane: '#C26A1A' },
    croc: { skin: '#5CC46B', dark: '#3B9B4C', musc: '#98E69A' },
    bear: { skin: '#B98251', dark: '#8F5C34', musc: '#E8C9A0' }
  };
  function edge(x) { var u = (x - MX) / MRX; return MRY * Math.sqrt(Math.max(0, 1 - u * u)); }
  function teethGeom(n) {
    var out = [], x0 = 34, x1 = 166, w = (x1 - x0) / n;
    for (var row = 0; row < 2; row++) for (var i = 0; i < n; i++) {
      var cx = x0 + w * (i + .5), e = edge(cx), th = 28;
      out.push({ row: row, cx: cx, w: w - 3.4, y: row ? MY + e - th : MY - e - 8, h: th + 8, cy: row ? MY + e - th / 2 : MY - e + th / 2 - 2 });
    }
    return out;
  }
  var faceN = 0;
  function faceSvg(kind, geom) {
    var f = FACE[kind], id = 'clm' + (++faceN), o = '';
    if (kind === 'lion') o += C(100, 104, 98, f.mane, S('#9C4F10', 2)) + C(100, 104, 86, '#D98427', ' opacity=".6"');
    if (kind === 'croc') o += E(56, 34, 24, 22, f.skin, S(f.dark, 2.2)) + E(144, 34, 24, 22, f.skin, S(f.dark, 2.2));
    else o += C(34, 34, 20, f.dark) + C(34, 34, 11, f.musc) + C(166, 34, 20, f.dark) + C(166, 34, 11, f.musc);
    o += E(100, 106, 92, 86, f.skin, S(f.dark, 2.6)) + E(100, 98, 70, 56, f.musc, ' opacity=".5"');
    var ey = kind === 'croc' ? 34 : 46;
    [[kind === 'croc' ? 56 : 66, ey], [kind === 'croc' ? 144 : 134, ey]].forEach(function (p) { o += C(p[0], p[1], 12, '#fff', S('#7A869D', 1)) + C(p[0], p[1] + 1, 6.5, '#2A2433') + C(p[0] - 2, p[1] - 2, 2.4, '#fff'); });
    o += E(88, 66, kind === 'hippo' ? 6 : 3.4, 3.6, f.dark) + E(112, 66, kind === 'hippo' ? 6 : 3.4, 3.6, f.dark) + C(24, 92, 10, '#FF9AA8', ' opacity=".5"') + C(176, 92, 10, '#FF9AA8', ' opacity=".5"');
    o += E(MX, MY, MRX + 5, MRY + 5, '#C25468', S('#8F3047', 1.6)) + E(MX, MY, MRX, MRY, '#7A1F3A');
    o += '<defs><clipPath id="' + id + '"><ellipse cx="' + MX + '" cy="' + MY + '" rx="' + MRX + '" ry="' + MRY + '"/></clipPath></defs><g clip-path="url(#' + id + ')">';
    o += E(100, 176, 52, 30, '#F2788C') + P('M100 150V168', '', S('#D4546C', 2.4, ' opacity=".6"')) + hl(84, 160, 14, 5, -10, .35);
    geom.forEach(function (t) { o += Rc((t.cx - t.w / 2).toFixed(1), t.y.toFixed(1), t.w.toFixed(1), t.h, 9, '#FDFEFF', S('#CBD6E6', 1.2)) + Rc((t.cx - t.w / 2 + 3).toFixed(1), (t.y + (t.row ? 8 : 10)).toFixed(1), 3.2, t.h - 20, 1.6, '#fff', ' opacity=".9"'); });
    o += '</g>';
    return { html: o, clip: '<ellipse cx="' + MX + '" cy="' + MY + '" rx="' + MRX + '" ry="' + MRY + '"/>' };
  }

  /* مشهد مربع ٢٠٠×٢٠٠ داخل المحطة */
  function sceneHost(st, inner2) {
    var host = h('div', { class: 'cl-host' });
    host.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="cl-scene" aria-hidden="true">' + inner2 + '</svg>';
    st.appendChild(host);
    return host;
  }
  function zone(parent, x, y, w, hh, cls) { var z = Pl.it(parent, '', x, y, w, 'cl-zone ' + (cls || '')); z.style.height = hh + '%'; return z; }
  function ic(name, arg) { return { icon: name, arg: arg }; }
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  var shelf = '<rect x="0" y="168" width="200" height="32" fill="#E9D3AE"/><rect x="0" y="166" width="200" height="5" fill="#F8E7C6"/><path d="M0 168H200" stroke="#C9A878" stroke-width="1.4" opacity=".5"/>';

  /* ═════════ جولة الأسنان ═════════ */
  /* —— ١) عصر المعجون على الفرشاة —— */
  async function pasteStep(S2) {
    var st = S2.show('paste', null);
    var host = sceneHost(st, shelf + '<g transform="translate(14 118) scale(.82)">' + inner(A.toothbrush(false)) + '</g>' +
      '<g class="cl-tubeg" style="transform-origin:141px -6px"><g transform="translate(113 -6) scale(.8)">' + inner(A.tube()) + '</g></g>' +
      '<rect class="rib" x="138" y="90" width="6" height="0" rx="3" fill="#F7FFFD" stroke="#9FD9C8" stroke-width="1" opacity="0"/>' +
      '<rect class="pbar" x="112" y="116" width="0" height="15" rx="7.5" fill="#F7FFFD" stroke="#9FD9C8" stroke-width="1.4"/>');
    var tubeG = host.querySelector('.cl-tubeg'), rib = host.querySelector('.rib'), bar = host.querySelector('.pbar');
    var hot = zone(host, 70.5, 22, 30, 52, 'kt-hot'); K.popIn(hot);
    var loop = null;
    function prog(f) {
      var sq = 1 - 0.3 * f, ny = -6 + 96 * sq;
      tubeG.style.transform = 'scaleY(' + sq.toFixed(3) + ')';
      rib.setAttribute('y', ny.toFixed(1)); rib.setAttribute('height', Math.max(0, 117 - ny).toFixed(1));
      bar.setAttribute('width', (58 * f).toFixed(1));
      if (loop) loop.set(f);
    }
    await Pl.holdTask(S2, {
      name: 'paste', src: hot, secs: 1.8,
      begin: function () { rib.setAttribute('opacity', '1'); rib.style.animation = 'clWob .25s linear infinite'; loop = S2.loop('pour'); },
      stop: function () { rib.setAttribute('opacity', '0'); if (loop) { loop.stop(); loop = null; } },
      progress: prog,
      done: function () { rib.setAttribute('opacity', '0'); snd('bloop'); Pl.glint(S2, bar.parentNode.parentNode.parentNode, 6); }
    });
  }

  /* —— ٢) غسل الأسنان بالفرشاة —— */
  async function brushStep(S2, F) {
    var C2 = F.C, st = F.st, zoneEl = F.mouth;
    var brush = Pl.follow(st, art('toothbrush', true), 44, 0, -38, [0.31, -0.2]);
    var r0 = st.getBoundingClientRect(); brush.park(70, 88); K.popIn(brush.el);
    var lastS = 0, lastF = 0;
    await Pl.dragTask(S2, {
      name: 'brush', area: zoneEl, tool: brush,
      hint: function (t) { var p = C2.nearDirt() || { x: 100, y: 110 }, s = C2.toScreen(p.x, p.y); return S2.hint.path(t, [{ x: s.x - 28, y: s.y }, { x: s.x + 28, y: s.y - 6 }, { x: s.x - 28, y: s.y + 6 }, { x: s.x + 28, y: s.y }]); },
      move: function (e) {
        var l = C2.toLocal(e.clientX, e.clientY), now = performance.now();
        if (Math.pow((l.x - MX) / (MRX + 10), 2) + Math.pow((l.y - MY) / (MRY + 10), 2) > 1) return;
        C2.clean(l.x, l.y, 0.12, 12);
        if (now - lastF > 70) { lastF = now; C2.foam(l.x + rand(-6, 6), l.y + rand(-5, 5), rand(4, 8)); }
        if (now - lastS > 150) { lastS = now; snd(Math.random() < .25 ? 'squeak' : 'brush'); }
      },
      test: function () { return C2.dirtLeft() < 0.07; },
      solve: async function () { for (var i = 1; i <= 10; i++) { C2.cleanAll(i / 10); for (var k = 0; k < 3; k++) C2.foam(rand(40, 160), rand(84, 164), rand(4, 8)); await S2.sleep(110); } },
      done: function () { C2.cleanAll(1); snd('sparkle'); }
    });
    brush.hide();
  }

  /* —— ٣) المضمضة بكوب الماء —— */
  async function rinseStep(S2, F) {
    var C2 = F.C, st = F.st;
    var cup = Pl.it(st, art('rinseCup'), 84, 88, 24, 'kt-hot cl-cup'); K.popIn(cup);
    var stream = h('div', { class: 'kt-stream cl-stream' }); st.appendChild(stream);
    var loop = null, lastD = 0;
    function begin() { cup.classList.add('pour'); S2.sleep(260).then(function () { if (cup.classList.contains('pour')) stream.classList.add('on'); }); loop = S2.loop('pour'); }
    function stop() { cup.classList.remove('pour'); stream.classList.remove('on'); if (loop) { loop.stop(); loop = null; } }
    await Pl.holdTask(S2, {
      name: 'rinse', src: cup, secs: 2.2, begin: begin, stop: stop,
      progress: function (f) {
        C2.foamLevel(f); if (loop) loop.set(f);
        var now = performance.now(); if (now - lastD > 120) { lastD = now; C2.drop(rand(40, 160), rand(88, 150)); var d = C2.drops(); if (d.length > 14) d[0].remove(); }
      },
      done: function () { C2.clearFoam(); C2.drops().forEach(function (d) { d.remove(); }); snd('drip'); }
    });
    stop(); stream.remove(); cup.classList.add('away'); S2.sleep(500).then(function () { cup.remove(); });
  }

  /* —— ٤) لمعان الأسنان: يلمس الطفل اللمعات —— */
  async function glintStep(S2, F, n) {
    var picks = kit.shuffle(F.geom.slice()).slice(0, n), els = [];
    picks.forEach(function (t, i) {
      var s = Pl.it(F.host, art('shineStar'), t.cx / 2, t.cy / 2, 15, 'cl-star kt-hot'); K.popIn(s, i * 150); els.push(s);
    });
    var got = 0;
    await Pl.tapTask(S2, {
      name: 'glint', els: els, wait: 900,
      onTap: function (el) { got++; el.style.pointerEvents = 'none'; snd(got % 2 ? 'squeak' : 'sparkle'); UI.anim(el, [{ transform: 'scale(1) rotate(0)', opacity: 1 }, { transform: 'scale(2.4) rotate(120deg)', opacity: 0 }], { dur: 520, fill: 'forwards' }); Pl.glint(S2, el, 8); },
      onEach: function () { if (got >= n) F.C.sweep(); }
    });
    els.forEach(function (s) { s.remove(); });
  }

  async function teethRound(S2, L) {
    var kind = kit.pick(['hippo', 'lion', 'croc', 'bear']), n = [4, 4, 5, 6, 6][L - 1], nSt = [3, 4, 5, 6, 8][L - 1], nGl = L <= 2 ? 2 : 3;
    S2.setSteps([ic('tube'), ic('toothbrush', true), ic('rinseCup'), ic('clTooth')]);
    var go = await Pl.stepper(S2);
    await go(function () { return pasteStep(S2); });
    var st = S2.show('teeth', null), geom = teethGeom(n);
    var f = faceSvg(kind, geom), host = sceneHost(st, '<g class="cl-face">' + f.html + '</g>');
    var faceEl = host.querySelector('.cl-face');
    var pool = kit.shuffle(geom.map(function (t, i) { return i; })).slice(0, nSt);
    var spots = pool.map(function (i) { var t = geom[i]; return { x: t.cx + rand(-2, 2), y: t.cy + (t.row ? -3 : 3), r: Math.min(10, t.w * .42), col: kit.pick(['#C9A533', '#B88A2B', '#A9822A']) }; });
    var C2 = Pl.cleanable(host, { clip: f.clip, spots: spots });
    var mouth = zone(host, 50, 62, 92, 70, 'cl-mouth');
    K.popIn(host);
    var F = { C: C2, st: st, host: host, mouth: mouth, geom: geom };
    await go(function () { return brushStep(S2, F); });
    await go(function () { return rinseStep(S2, F); });
    await go(function () { return glintStep(S2, F, nGl); });
    UI.anim(faceEl, [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-4deg) scale(1.05)' }, { transform: 'rotate(4deg) scale(1.05)' }, { transform: 'none' }], { dur: 900, easing: UI.SPRING, transformOrigin: '100px 110px' });
    snd('cheer'); S2.hearts(host, 7); var c = kit.center(host, S2.stage); UI.burst(S2.stage, c.x, c.y, { n: 20, spread: 130, dur: 1300 });
    S2.allDone(); await S2.sleep(1500);
  }

  /* ═════════ جولة اليدين ═════════ */
  var ACOL = { rabbit: '#F3ECE6', bear: '#C08A58', fox: '#F59A47', cat: '#BCC0CF', duck: '#FFD84A', lamb: '#F6F1E7', frog: '#7BD274' };
  var HSPOT = [[50, 98], [30, 90], [70, 92], [52, 78], [28, 40], [45, 30], [64, 38], [44, 112], [78, 56], [60, 108]];
  var DIRTS = ['#8A6236', '#C8344F', '#4F7FE0', '#6B4226', '#4FAE5A'];
  async function handsRound(S2, L) {
    var animal = Pl.pickAnimal(), col = ACOL[animal], dark = K.mixHex(col, '#000000', 0.28), nSp = [3, 4, 5, 6, 7][L - 1], long = L >= 3;
    var steps = [ic('pump'), ic('clHands'), ic('faucet'), ic('towel')]; if (!long) steps.pop();
    S2.setSteps(steps);
    var go = await Pl.stepper(S2);
    var st = S2.show('hands', null);
    var hs = '<g class="cl-hl" style="transform-origin:54px 130px"><g transform="translate(14 78) scale(.8)">' + inner(handSvg(col, dark)) + '</g></g>' +
      '<g class="cl-hr" style="transform-origin:146px 130px"><g transform="translate(186 78) scale(-.8 .8)">' + inner(handSvg(col, dark)) + '</g></g>';
    var host = sceneHost(st, '<rect x="0" y="0" width="200" height="200" fill="none"/>' + hs);
    var buddy = Pl.buddy(host, animal, 14, 17, 22); buddy.look(host, 2000);
    var faucet = Pl.it(host, art('faucet'), 54.75, 14, 30, 'cl-faucet kt-hot');
    var spots = kit.shuffle(HSPOT).slice(0, nSp).map(function (p, i) {
      var left = i % 2 === 0, gx = left ? 14 + .8 * p[0] : 186 - .8 * p[0], gy = 78 + .8 * p[1];
      return { x: gx, y: gy, r: rand(8, 11), col: kit.pick(DIRTS) };
    });
    var C2 = Pl.cleanable(host, { clip: handClip(14, 78, .8, .8) + handClip(186, 78, -.8, .8), spots: spots });
    var pump = Pl.it(host, art('pump'), 86, 22, 18, 'kt-hot cl-pump'); K.popIn(pump); K.popIn(faucet);
    var hl2 = host.querySelector('.cl-hl'), hr2 = host.querySelector('.cl-hr');
    var area = zone(host, 50, 66, 94, 62, 'cl-rub');
    // ١) صابون من المضخّة (نقرتان)
    await go(function () {
      return Pl.tapTask(S2, { name: 'soap', els: [pump], n: 2, wait: 500,
        onTap: function (el, i, k) {
          var hd = el.querySelector('.phead'); if (hd) UI.anim(hd, [{ transform: 'translateY(0)' }, { transform: 'translateY(9px)' }, { transform: 'translateY(0)' }], { dur: 260, fill: 'none' });
          snd('squeak'); snd('bloop');
          for (var j = 0; j < 2; j++) C2.foam(100 + rand(-14, 14), 118 + rand(-6, 8), rand(8, 12));
          var gl = h('div', { class: 'cl-gel' }); gl.style.left = '80%'; gl.style.top = '34%'; host.appendChild(gl);
          UI.anim(gl, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(-34cqw,36cqh) scale(.7)', opacity: .9 }], { dur: 520, easing: 'ease-in', fill: 'forwards' }).then(function () { gl.remove(); });
        } });
    });
    pump.style.pointerEvents = 'none'; UI.anim(pump, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, fill: 'forwards' });
    // ٢) فرك اليدين معاً
    var lastS = 0, lastF = 0, rub = 0;
    await go(function () {
      return Pl.dragTask(S2, { name: 'rub', area: area,
        hint: function (t) { var p = C2.nearDirt() || { x: 100, y: 120 }, s = C2.toScreen(p.x, p.y); return S2.hint.path(t, [{ x: s.x - 26, y: s.y }, { x: s.x + 26, y: s.y - 6 }, { x: s.x - 26, y: s.y + 6 }, { x: s.x + 26, y: s.y }]); },
        down: function () { hl2.classList.add('rubbing'); hr2.classList.add('rubbing'); },
        up: function () { hl2.classList.remove('rubbing'); hr2.classList.remove('rubbing'); },
        move: function (e) {
          var l = C2.toLocal(e.clientX, e.clientY), now = performance.now();
          rub = Math.min(1, rub + .006);
          C2.clean(l.x, l.y, 0.13, 14); C2.cleanAll(rub * .6);
          if (now - lastF > 60 && l.y > 80 && l.y < 178) { lastF = now; C2.foam(clamp(l.x + rand(-8, 8), 22, 178), clamp(l.y + rand(-8, 8), 86, 172), rand(4, 9)); }
          if (now - lastS > 150) { lastS = now; snd(Math.random() < .3 ? 'squeak' : 'scrub'); }
        },
        test: function () { return C2.dirtLeft() < 0.07; },
        solve: async function () { for (var i = 1; i <= 10; i++) { C2.cleanAll(i / 10); for (var k = 0; k < 4; k++) C2.foam(rand(24, 176), rand(90, 170), rand(4, 9)); await S2.sleep(100); } },
        done: function () { hl2.classList.remove('rubbing'); hr2.classList.remove('rubbing'); C2.cleanAll(1); snd('bloop'); }
      });
    });
    // ٣) شطف تحت الصنبور
    var stream = h('div', { class: 'kt-stream cl-tapstream' }); host.appendChild(stream);
    var loop = null, lastD = 0;
    await go(function () {
      return Pl.holdTask(S2, { name: 'rinse', src: faucet, secs: 2.4,
        begin: function () { faucet.classList.add('on'); stream.classList.add('on'); loop = S2.loop('spray'); },
        stop: function () { faucet.classList.remove('on'); stream.classList.remove('on'); if (loop) { loop.stop(); loop = null; } },
        progress: function (f) {
          C2.foamLevel(f); if (loop) loop.set(f);
          var now = performance.now(); if (now - lastD > 90) { lastD = now; C2.drop(rand(22, 178), rand(84, 170)); var d = C2.drops(); if (d.length > 30) d[0].remove(); }
        },
        done: function () { C2.clearFoam(); snd('drip'); }
      });
    });
    stream.remove();
    // ٤) التنشيف بالمنشفة
    if (long) {
      var tw = Pl.follow(host, art('towel'), 30, 0, 0); tw.park(84, 26); K.popIn(tw.el);
      for (var q = C2.drops().length; q < 26; q++) C2.drop(rand(22, 178), rand(88, 170));
      await go(function () {
        return Pl.dragTask(S2, { name: 'dry', area: area, tool: tw,
          hint: function (t) { var s = C2.toScreen(100, 126); return S2.hint.path(t, [{ x: s.x - 60, y: s.y }, { x: s.x + 60, y: s.y - 14 }, { x: s.x - 50, y: s.y + 20 }]); },
          move: function (e) {
            var l = C2.toLocal(e.clientX, e.clientY), now = performance.now();
            C2.drops().forEach(function (g) { var el = g.firstChild; if (Math.hypot(+el.getAttribute('cx') - l.x, (+el.getAttribute('cy') - l.y) * 1.1) < 22) g.remove(); });
            if (now - lastS > 200) { lastS = now; snd('scrub'); }
          },
          test: function () { return C2.drops().length <= 2; },
          solve: async function () { var ds = C2.drops(); for (var i = 0; i < ds.length; i++) { ds[i].remove(); if (i % 4 === 0) await S2.sleep(40); } },
          done: function () { C2.drops().forEach(function (g) { g.remove(); }); C2.sweep(); snd('squeak'); }
        });
      });
      tw.hide();
    } else C2.drops().forEach(function (g) { g.remove(); });
    C2.sweep(); await Pl.cheer(S2, host, { buddy: buddy, ms: 1400 });
    UI.anim(hl2, [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { dur: 700 });
    S2.allDone();
  }

  /* ═════════ جولة الاستحمام ═════════ */
  var MUD = [[70, 74], [130, 70], [100, 104], [62, 124], [140, 122], [100, 144], [84, 50], [118, 48]];
  async function bathRound(S2, L) {
    var animal = Pl.pickAnimal(), nSp = [3, 4, 5, 6, 7][L - 1], long = L >= 3;
    var steps = [ic('faucet'), ic('soapBar'), ic('showerHead'), ic('towel')]; if (!long) steps.pop();
    S2.setSteps(steps);
    var go = await Pl.stepper(S2);
    var st = S2.show('bath', null);
    var host = sceneHost(st, '');
    var pic = h('div', { class: 'cl-animal', html: B.pics.draw(animal, 'pic') }); host.appendChild(pic);
    var water = h('div', { class: 'cl-water' }); host.appendChild(water);
    var hd = h('div', { class: 'cl-animal cl-headhost' }); host.appendChild(hd);
    var tub = h('div', { class: 'cl-tub', html: svg('0 0 200 100', '<defs><linearGradient id="clt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#DDE5F2" stop-opacity=".62"/></linearGradient></defs>' +
      P('M12 24H188V58Q188 90 150 90H50Q12 90 12 58Z', 'url(#clt)', S('#B7C2D9', 2.4)) + P('M24 36Q22 60 36 78', '', S('#fff', 6, ' opacity=".6"')) + Rc(26, 88, 16, 8, 4, '#B7C2D9') + Rc(158, 88, 16, 8, 4, '#B7C2D9') + Rc(4, 8, 192, 20, 10, '#F7F9FD', S('#B7C2D9', 2.2))) });
    host.appendChild(tub);
    var duck = h('div', { class: 'cl-duck', html: B.pics.draw('duck', 'pic') }); host.appendChild(duck);
    var faucet = Pl.it(host, art('faucet'), 84, 13, 30, 'cl-faucet kt-hot'); K.popIn(faucet);
    var spots = kit.shuffle(MUD).slice(0, nSp).map(function (p) { return { x: p[0], y: p[1], r: rand(11, 15), col: kit.pick(['#8A6236', '#6B4226', '#7A8F3A']) }; });
    var C2 = Pl.cleanable(hd, { clip: '<ellipse cx="100" cy="104" rx="84" ry="82"/>', spots: spots });
    var loop = null;
    function setWater(f) { water.style.height = (27 * f) + '%'; duck.style.bottom = (9 + 27 * f - 3) + '%'; duck.classList.toggle('float', f > .2); }
    setWater(0);
    // ١) ملء البانيو
    var stream0 = h('div', { class: 'kt-stream cl-tapstream2' }); host.appendChild(stream0);
    await go(function () {
      return Pl.holdTask(S2, { name: 'fill', src: faucet, secs: 2.8,
        begin: function () { faucet.classList.add('on'); stream0.classList.add('on'); loop = S2.loop('pour'); },
        stop: function () { faucet.classList.remove('on'); stream0.classList.remove('on'); if (loop) { loop.stop(); loop = null; } },
        progress: function (f) { setWater(f); if (loop) loop.set(f); },
        done: function () { snd('splash'); }
      });
    });
    stream0.remove();
    // ٢) فرك بالصابون
    var soap = Pl.follow(host, art('soapBar'), 22, 0, -12, [0, 0]); soap.park(84, 56); K.popIn(soap.el);
    var area = zone(host, 50, 38, 62, 62, 'cl-rub'), lastS = 0, lastF = 0;
    await go(function () {
      return Pl.dragTask(S2, { name: 'scrub', area: area, tool: soap,
        hint: function (t) { var p = C2.nearDirt() || { x: 100, y: 100 }, s = C2.toScreen(p.x, p.y); return S2.hint.path(t, [{ x: s.x - 26, y: s.y }, { x: s.x + 26, y: s.y - 6 }, { x: s.x - 26, y: s.y + 6 }, { x: s.x + 26, y: s.y }]); },
        move: function (e) {
          var l = C2.toLocal(e.clientX, e.clientY), now = performance.now();
          if (l.x < 14 || l.x > 186 || l.y < 14 || l.y > 190) return;
          C2.clean(l.x, l.y, 0.13, 16);
          if (now - lastF > 60) { lastF = now; C2.foam(l.x + rand(-8, 8), l.y + rand(-8, 8), rand(6, 12)); }
          if (now - lastS > 160) { lastS = now; snd(Math.random() < .3 ? 'squeak' : 'scrub'); }
        },
        test: function () { return C2.dirtLeft() < 0.07; },
        solve: async function () { for (var i = 1; i <= 10; i++) { C2.cleanAll(i / 10); for (var k = 0; k < 4; k++) C2.foam(rand(30, 170), rand(30, 170), rand(6, 12)); await S2.sleep(100); } },
        done: function () { C2.cleanAll(1); snd('bloop'); }
      });
    });
    soap.hide();
    // ٣) شطف بالدشّ
    var shower = Pl.it(host, art('showerHead'), 22, 13, 22, 'kt-hot cl-shower'); K.popIn(shower);
    var rain = h('div', { class: 'cl-rain' }); host.appendChild(rain);
    var lastD = 0;
    await go(function () {
      return Pl.holdTask(S2, { name: 'rinse', src: shower, secs: 2.4,
        begin: function () { shower.classList.add('on'); rain.classList.add('on'); loop = S2.loop('rain'); },
        stop: function () { shower.classList.remove('on'); rain.classList.remove('on'); if (loop) { loop.stop(); loop = null; } },
        progress: function (f) { C2.foamLevel(f); if (loop) loop.set(f); var now = performance.now(); if (now - lastD > 90) { lastD = now; C2.drop(rand(30, 170), rand(30, 170)); var d = C2.drops(); if (d.length > 24) d[0].remove(); } },
        done: function () { C2.clearFoam(); snd('drip'); }
      });
    });
    rain.remove(); shower.remove();
    // ٤) التنشيف
    if (long) {
      var tw = Pl.follow(host, art('towel'), 30, 0, 0); tw.park(84, 60); K.popIn(tw.el);
      for (var q = C2.drops().length; q < 24; q++) C2.drop(rand(30, 170), rand(30, 170));
      await go(function () {
        return Pl.dragTask(S2, { name: 'dry', area: area, tool: tw,
          hint: function (t) { var s = C2.toScreen(100, 100); return S2.hint.path(t, [{ x: s.x - 50, y: s.y }, { x: s.x + 50, y: s.y - 14 }, { x: s.x - 40, y: s.y + 20 }]); },
          move: function (e) {
            var l = C2.toLocal(e.clientX, e.clientY), now = performance.now();
            C2.drops().forEach(function (g) { var el = g.firstChild; if (Math.hypot(+el.getAttribute('cx') - l.x, (+el.getAttribute('cy') - l.y) * 1.1) < 28) g.remove(); });
            if (now - lastS > 200) { lastS = now; snd('scrub'); }
          },
          test: function () { return C2.drops().length <= 2; },
          solve: async function () { var ds = C2.drops(); for (var i = 0; i < ds.length; i++) { ds[i].remove(); if (i % 4 === 0) await S2.sleep(40); } },
          done: function () { C2.drops().forEach(function (g) { g.remove(); }); C2.sweep(); snd('squeak'); }
        });
      });
      tw.hide();
    } else C2.drops().forEach(function (g) { g.remove(); });
    C2.sweep();
    pic.firstChild.outerHTML = B.pics.draw(animal, 'pic', 'joy');
    UI.anim(pic, [{ transform: 'translateX(-50%) rotate(0)' }, { transform: 'translateX(-50%) rotate(-6deg)' }, { transform: 'translateX(-50%) rotate(6deg)' }, { transform: 'translateX(-50%)' }], { dur: 800 });
    duck.classList.add('hop');
    await Pl.cheer(S2, pic, { ms: 1500 });
    S2.allDone();
  }

  var offset = 0;
  Pl.make('clean', { cls: 'kt-clean', sleeper: 'bear', demoSteps: 3,
    round: async function (S2, L, i, demo) {
      if (demo) return teethRound(S2, 1);
      if (i === 0) offset = Math.floor(Math.random() * 3);
      var k = (i + offset) % 3;
      if (k === 0) return teethRound(S2, L);
      if (k === 1) return handsRound(S2, L);
      return bathRound(S2, L);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.clean = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#D6F2F4"/><rect x="6" y="70" width="88" height="24" rx="12" fill="#E9D3AE"/>' +
        '<g transform="translate(14 14) scale(.62)">' + inner(A.clTooth()) + '</g>' +
        '<g transform="translate(38 30) rotate(-30 50 40) scale(.5)">' + inner(A.toothbrush(true)) + '</g>' +
        '<circle cx="74" cy="26" r="9" fill="#fff" opacity=".95"/><circle cx="82" cy="40" r="6" fill="#fff" opacity=".95"/><circle cx="66" cy="42" r="5" fill="#E3F2FF"/><path d="M18 78L21 85L28 88L21 91L18 98L15 91L8 88L15 85Z" fill="#FFE066" transform="translate(4 -14) scale(.8)"/>';
    };
  }
})();
