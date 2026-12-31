/* «أرنوب والأرقام»: كتابة الأرقام (من أين نبدأ، وفي أي اتجاه، والبقاء على الخط)، لا التعريف بها.
   أربع مراحل مفتوحة كلها: أتتبّع — أكتب وحدي — أعدّ وأكتب — الأعداد الكبيرة. الجلسة ٣ أرقام،
   ولكل رقم ثلاث قطع مغناطيسية يبني بها الطفل بيت أرنوب، ثم ينام أرنوب.
   لا نطق آلي في المنصة: يحلّ محلّ السماع عدّ الفواكه، وحِزم العشرات والآحاد من الجزر.
   التقدّم في مفتاح مستقل: bustan.arnoob */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit;

  /* ═════════ مسارات الأرقام: الموضع الوحيد لتغيير اتجاه أي رقم ═════════
     لوحة ١٠٠×١٤٠، وترتيب النقاط هو اتجاه الكتابة. straight: خطوط مستقيمة بين النقاط. الصفر نقطة تُلمس. */
  var DIGITS = {
    0: { pts: [[50, 70]], dot: true },
    1: { straight: true, pts: [[48, 22], [53, 70], [55, 118]] },
    2: { pts: [[76, 22], [68, 43], [53, 48], [38, 38], [30, 22], [43, 60], [48, 118]] },
    3: { pts: [[82, 22], [78, 40], [68, 43], [58, 37], [55, 23], [53, 39], [44, 44], [34, 37], [27, 22], [41, 62], [47, 118]] },
    4: { pts: [[70, 21], [48, 27], [35, 42], [42, 57], [62, 62], [42, 69], [30, 89], [37, 110], [55, 118], [75, 108]] },
    5: { pts: [[50, 24], [34, 38], [24, 66], [24, 94], [34, 111], [50, 116], [66, 111], [76, 94], [76, 66], [66, 38], [50, 24]] },
    6: { straight: true, pts: [[22, 26], [42, 30], [66, 24], [68, 62], [76, 118]] },
    7: { straight: true, pts: [[23, 23], [41, 65], [50, 118], [59, 65], [77, 23]] },
    8: { straight: true, pts: [[23, 118], [41, 75], [50, 23], [59, 75], [77, 118]] },
    9: { pts: [[65, 56], [49, 66], [33, 58], [29, 42], [36, 27], [50, 22], [62, 30], [66, 48], [69, 80], [75, 118]] }
  };
  var TOL = 11;       // سماحية الخروج عن الخط بوحدات اللوحة
  var AHEAD = 16;     // أبعد ما يُقبل أمام آخر نقطة (فلا قفز إلى آخر الرقم)

  function hyp(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  /* نقاط متساوية البعد (وحدة واحدة) على المسار، والمنحنى ينعطف بنعومة إلا عند الزوايا الحادّة */
  function sample(def) {
    var p = def.pts, raw = [p[0]], n = p.length;
    if (def.dot) return [p[0]];
    var closed = hyp(p[0], p[n - 1]) < .5;
    function corner(i) {
      if (i <= 0 || i >= n - 1) return !closed;
      var a = p[i - 1], b = p[i], c = p[i + 1];
      return ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (hyp(a, b) * hyp(b, c)) < -.15;
    }
    for (var i = 0; i < n - 1; i++) {
      var a = p[i], b = p[i + 1];
      if (def.straight) { raw.push(b); continue; }
      var a0 = corner(i) ? a : (i ? p[i - 1] : p[n - 2]), b1 = corner(i + 1) ? b : (i + 2 < n ? p[i + 2] : p[1]);
      for (var s = 1; s <= 14; s++) {
        var t = s / 14, t2 = t * t, t3 = t2 * t;
        raw.push([0, 1].map(function (k) {
          return .5 * (2 * a[k] + (b[k] - a0[k]) * t + (2 * a0[k] - 5 * a[k] + 4 * b[k] - b1[k]) * t2 + (3 * a[k] - a0[k] - 3 * b[k] + b1[k]) * t3);
        }));
      }
    }
    var out = [raw[0]], need = 1;
    for (i = 1; i < raw.length; i++) {
      var u = raw[i - 1], v = raw[i], L = hyp(u, v), at = 0;
      while (L - at >= need) { at += need; out.push([u[0] + (v[0] - u[0]) * at / L, u[1] + (v[1] - u[1]) * at / L]); need = 1; }
      need -= L - at;
    }
    if (hyp(out[out.length - 1], raw[raw.length - 1]) > .2) out.push(raw[raw.length - 1]);
    return out;
  }

  /* متتبّع خالص (بلا DOM): لا يتقدّم إلا إلى الأمام وبالترتيب، وحركة الإصبع في اتجاه الكتابة */
  function Tracker(pts, tol) {
    var N = pts.length, prog = 0, last = null, off = false;
    function tan(i) { var a = pts[Math.max(0, i - 2)], b = pts[Math.min(N - 1, i + 2)], L = hyp(a, b) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
    function step(q, dir) {
      var best = -1, bd = 1e9, near = 1e9;
      for (var i = Math.max(0, prog - 5); i <= Math.min(N - 1, prog + AHEAD); i++) {
        var d = hyp(pts[i], q); if (d < near) near = d;
        if (i <= prog || d > tol || d >= bd) continue;
        var t = tan(i); if (t[0] * dir[0] + t[1] * dir[1] > .2) { best = i; bd = d; }
      }
      if (best > prog) prog = best;
      if (prog >= N - 9) prog = N - 1; // آخر الخط يكفيه الاقتراب، فاليد الصغيرة ترتجف
      if (near > tol + 5) { if (!off) { off = true; return true; } } else if (near <= tol) off = false;
      return false;
    }
    return {
      canStart: function (q) { return hyp(pts[prog], q) <= tol * 1.7; },
      down: function (q) { last = q; off = false; },
      /* يعيد true عند خروج جديد عن الخط */
      move: function (q) {
        if (!last) { last = q; return false; }
        var L = hyp(last, q); if (L < 1.2) return false;
        var dir = [(q[0] - last[0]) / L, (q[1] - last[1]) / L], n = Math.ceil(L / 2), out = false, a = last;
        for (var i = 1; i <= n && prog < N - 1; i++) out = step([a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n], dir) || out;
        last = q; return out;
      },
      tan: tan,
      prog: function () { return prog; },
      set: function (i) { prog = Math.max(0, Math.min(N - 1, i)); },
      done: function () { return prog >= N - 1; }
    };
  }

  /* ═════════ الحفظ ═════════ */
  var KEY = 'bustan.arnoob', mem = null;
  function int(v, lo, hi) { v = Math.floor(+v); return v >= lo ? Math.min(v, hi) : lo; }
  function clean(o) {
    o = o && typeof o === 'object' ? o : {};
    var d = { digits: {}, big: {}, bank: [], houses: [], cur: 0 }, i, x;
    for (i = 0; i < 10; i++) { x = (o.digits || {})[i] || {}; d.digits[i] = { n: int(x.n, 0, 1e6), start: int(x.start, 0, 1e6), off: int(x.off, 0, 1e6) }; }
    for (i = 10; i < 100; i++) { x = (o.big || {})[i]; if (x) d.big[i] = { n: int(x.n, 0, 1e6), slip: int(x.slip, 0, 1e6) }; }
    function pc(q) { q = q || {}; return { t: int(q.t, 0, 2), c: int(q.c, 0, 5), k: int(q.k, 0, 3) }; }
    if (Array.isArray(o.bank)) d.bank = o.bank.slice(0, 60).map(pc);
    (Array.isArray(o.houses) ? o.houses : []).slice(0, 12).forEach(function (hs) {
      if (!Array.isArray(hs)) return; var used = {};
      d.houses.push(hs.map(function (q) { var r = pc(q); r.x = int(q && q.x, 0, COLS - 1); r.y = int(q && q.y, 0, ROWS - 1); return r; }).filter(function (r) { var k = r.x + ',' + r.y; if (used[k]) return false; used[k] = 1; return true; }));
    });
    if (!d.houses.length) d.houses.push([]);
    d.cur = int(o.cur, 0, d.houses.length - 1);
    return d;
  }
  function data() { if (!mem) { try { mem = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { mem = clean(null); } } return mem; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data())); } catch (e) { } }
  function trouble(s) { return s.n ? (s.start + s.off) / s.n : 0; }

  /* ═════════ الرسوم ═════════ */
  var INK = ['#8E5CF0', '#F2658E', '#19B394', '#3D8BFD', '#C98B4A', '#19A7C9', '#F5812A', '#E8434F', '#7A6BF0', '#2DA35E'];
  /* أثر كل رقم على المسار */
  var TRAIL = [
    '<circle r="3.2" fill="#fff"/>',
    '<g><circle cx="0" cy="-2.6" r="2.1" fill="#FFD1E0"/><circle cx="2.5" cy="-.8" r="2.1" fill="#FFD1E0"/><circle cx="1.5" cy="2.1" r="2.1" fill="#FFD1E0"/><circle cx="-1.5" cy="2.1" r="2.1" fill="#FFD1E0"/><circle cx="-2.5" cy="-.8" r="2.1" fill="#FFD1E0"/><circle r="1.7" fill="#FFC81E"/></g>',
    '<path d="M-4 1Q-2 -4 4 -3Q4 3 -4 1Z" fill="#C8F29B"/><path d="M-3.4 .8L3 -2.4" stroke="#4E9A2E" stroke-width=".8"/>',
    '<path d="M0 -4.4Q4 .4 0 3.6Q-4 .4 0 -4.4Z" fill="#D6EEFF"/>',
    '<ellipse cy="1.4" rx="2.7" ry="2.2" fill="#FFE9C9"/><circle cx="-2.8" cy="-1.4" r="1.2" fill="#FFE9C9"/><circle cy="-2.6" r="1.2" fill="#FFE9C9"/><circle cx="2.8" cy="-1.4" r="1.2" fill="#FFE9C9"/>',
    '<circle r="3.3" fill="#E9FBFF" fill-opacity=".5" stroke="#fff" stroke-width=".9"/><circle cx="-1" cy="-1.2" r=".8" fill="#fff"/>',
    '<path d="M0 0Q-5 -5 -4.4 0Q-4.6 3.6 0 0Q5 -5 4.4 0Q4.6 3.6 0 0Z" fill="#FFE27A"/><path d="M0 -2V2" stroke="#7A4A1E" stroke-width="1"/>',
    '<path d="M0 3.6Q-5.4 -.4 -2.8 -3Q-.8 -4 0 -1.6Q.8 -4 2.8 -3Q5.4 -.4 0 3.6Z" fill="#FFD6DD"/>',
    '<path d="M-3.6 1.6Q-3.6 -3.4 0 -3.4Q3.6 -3.4 3.6 1.6Z" fill="#FFF0C2"/><path d="M-1.4 1.4L-.6 -3M1.4 1.4L.6 -3" stroke="#D9A94E" stroke-width=".7"/>',
    '<ellipse rx="3.6" ry="2.6" fill="#FFF6D6"/><ellipse cx="-.8" cy="-.8" rx="1.3" ry=".7" fill="#fff"/>'
  ];
  var CARROT = '<path d="M-3.4 -3.4Q0 -5 3.4 -3.4Q2.6 3 0 7Q-2.6 3 -3.4 -3.4Z" fill="#FF8A3D" stroke="#C95A12" stroke-width=".8"/><path d="M0 -4Q-4 -8 -3 -10M0 -4V-10M0 -4Q4 -8 3 -10" stroke="#3FA34D" stroke-width="1.7" stroke-linecap="round" fill="none"/>';

  /* أرنوب: القدمان عند (٠،٠)، وارتفاعه نحو ٨٠ */
  function rabbit(sleep) {
    var eye = sleep ? '<path d="M-14 -39Q-10 -35 -6 -39M6 -39Q10 -35 14 -39" fill="none" stroke="#4A3B52" stroke-width="2.4" stroke-linecap="round"/>'
      : '<g class="ab-eyes"><ellipse cx="-10" cy="-39" rx="3.6" ry="4.6" fill="#4A3B52"/><ellipse cx="10" cy="-39" rx="3.6" ry="4.6" fill="#4A3B52"/><circle cx="-8.8" cy="-41" r="1.3" fill="#fff"/><circle cx="11.2" cy="-41" r="1.3" fill="#fff"/></g>';
    return '<g class="ab"><g class="ab-ear l"><path d="M-6 -52C-20 -66 -20 -88 -11 -88C-3 -88 0 -68 -1 -52Z" fill="#F7E3C8" stroke="#B98A5E" stroke-width="2"/><path d="M-7 -56C-14 -68 -14 -81 -10.6 -81C-6 -81 -4.4 -68 -4.6 -56Z" fill="#FFB9A8"/></g>' +
      '<g class="ab-ear r"><path d="M6 -52C20 -66 20 -88 11 -88C3 -88 0 -68 1 -52Z" fill="#F7E3C8" stroke="#B98A5E" stroke-width="2"/><path d="M7 -56C14 -68 14 -81 10.6 -81C6 -81 4.4 -68 4.6 -56Z" fill="#FFB9A8"/></g>' +
      '<ellipse cx="-10" cy="-3" rx="9" ry="4.6" fill="#F7E3C8" stroke="#B98A5E" stroke-width="2"/><ellipse cx="10" cy="-3" rx="9" ry="4.6" fill="#F7E3C8" stroke="#B98A5E" stroke-width="2"/>' +
      '<path d="M-15 -5Q-17 -26 0 -26Q17 -26 15 -5Q0 0 -15 -5Z" fill="#19B394" stroke="#0E7A66" stroke-width="2"/><rect x="-6" y="-14" width="12" height="7" rx="2.5" fill="#FFD34E"/>' +
      '<path class="ab-arm" d="M-14 -20Q-22 -16 -19 -10M14 -20Q22 -16 19 -10" fill="none" stroke="#F0D6B4" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="ab-head"><ellipse cy="-39" rx="24" ry="19" fill="#FBEBD3" stroke="#B98A5E" stroke-width="2"/><ellipse cx="-16" cy="-31" rx="4.6" ry="3" fill="#FFB3A6" opacity=".8"/><ellipse cx="16" cy="-31" rx="4.6" ry="3" fill="#FFB3A6" opacity=".8"/>' + eye +
      '<path d="M-3 -34.6H3L0 -31.4Z" fill="#E8776A"/><path d="M-5 -28.6Q-2.4 -26 0 -29.6Q2.4 -26 5 -28.6" fill="none" stroke="#4A3B52" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -27.6H2.4V-24Q0 -23 -2.4 -24Z" fill="#fff" stroke="#D9C3A6" stroke-width=".7"/></g></g>';
  }
  function rabbitSvg(sleep) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -92 64 96" aria-hidden="true">' + rabbit(sleep) + '</svg>'; }
  function icon(inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }
  function pathD(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }
  function glyph(d, col, w, dash) { var p = sample(DIGITS[d]); return p.length < 2 ? '<circle cx="50" cy="70" r="' + w * .6 + '" fill="' + col + '"/>' : '<path d="' + pathD(p) + '" stroke="' + col + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  var IC = {
    menu: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="5" y="5" width="17" height="17" rx="5" fill="#8E5CF0"/><rect x="26" y="5" width="17" height="17" rx="5" fill="#3D8BFD"/><rect x="5" y="26" width="17" height="17" rx="5" fill="#F5812A"/><rect x="26" y="26" width="17" height="17" rx="5" fill="#F2658E"/></svg>'; },
    trace: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -10 150 150" fill="none">' + glyph(2, '#CFE0FF', 24) + glyph(2, '#3D8BFD', 7, '1 13') + '<circle cx="76" cy="22" r="10" fill="#2DBE7E"/><g transform="translate(94 122) scale(.72)">' + rabbit() + '</g></svg>'; },
    solo: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -10 150 150" fill="none"><circle cx="70" cy="21" r="11" fill="#2DBE7E"/><path d="M58 24L48 27Q35 34 35 42T62 62" stroke="#8E5CF0" stroke-width="14" stroke-linecap="round"/><g transform="translate(66 68) rotate(28)"><path d="M0 0L12 14V62H-12V14Z" fill="#FFD34E" stroke="#C99700" stroke-width="3" stroke-linejoin="round"/><path d="M0 0L6 7H-6Z" fill="#4A3B52"/><rect x="-12" y="54" width="24" height="12" rx="4" fill="#F2658E"/></g></svg>'; },
    count: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" fill="none"><g transform="translate(2 34)"><svg width="56" height="56" viewBox="0 0 100 100">' + art('apple') + '</svg></g><g transform="translate(34 70)"><svg width="56" height="56" viewBox="0 0 100 100">' + art('apple') + '</svg></g><g transform="translate(84 14) scale(.6)">' + glyph(2, '#F2658E', 17) + '</g></svg>'; },
    big: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" fill="none"><rect x="8" y="22" width="64" height="106" rx="14" fill="#E2EEFF" stroke="#3D8BFD" stroke-width="5"/><rect x="78" y="22" width="64" height="106" rx="14" fill="#FFEBDB" stroke="#F5812A" stroke-width="5"/><g transform="translate(15 34) scale(.5 .6)">' + glyph(2, '#3D8BFD', 18) + '</g><g transform="translate(85 34) scale(.5 .6)">' + glyph(5, '#F5812A', 18) + '</g></svg>'; },
    house: function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150"><g transform="translate(33 8) scale(.42)">' + tileInner({ t: 1, c: 0, k: 0 }) + '</g><g transform="translate(75 8) scale(.42)">' + tileInner({ t: 2, c: 1, k: 0 }) + '</g><g transform="translate(33 50) scale(.42)">' + tileInner({ t: 0, c: 3, k: 1 }) + '</g><g transform="translate(75 50) scale(.42)">' + tileInner({ t: 0, c: 1, k: 0 }) + '</g><g transform="translate(33 92) scale(.42)">' + tileInner({ t: 0, c: 4, k: 0 }) + '</g><g transform="translate(75 92) scale(.42)">' + tileInner({ t: 0, c: 2, k: 2 }) + '</g></svg>'; },
    again: function () { return icon('<path d="M48 30A18 18 0 1 1 41 15.6" stroke="#fff" stroke-width="7"/><path d="M31 15.5L43.5 17.5L42.5 5" stroke="#fff" stroke-width="7"/>'); },
    undo: function () { return icon('<path d="M20 12L9 23L20 34" stroke="#2B2F6B" stroke-width="7"/><path d="M11 23H34Q50 23 50 36T36 49H24" stroke="#2B2F6B" stroke-width="7"/>'); },
    snd: function (on) { return icon('<path d="M10 23H20L33 11V49L20 37H10Z" fill="#2B2F6B" stroke="#2B2F6B" stroke-width="4"/>' + (on ? '<path d="M41 22Q46 30 41 38M48 15Q57 30 48 45" stroke="#2B2F6B" stroke-width="5"/>' : '<path d="M41 23L54 37M54 23L41 37" stroke="#E8776A" stroke-width="5.5"/>')); },
    arrow: function (flip) { return icon('<path d="' + (flip ? 'M38 12L20 30L38 48' : 'M22 12L40 30L22 48') + '" stroke="#2B2F6B" stroke-width="8"/>'); },
    lot: function () { return icon('<path d="M8 28L30 10L52 28M14 26V50H34" stroke="#2B2F6B" stroke-width="5.5"/><path d="M47 38V56M38 47H56" stroke="#2DBE7E" stroke-width="7"/>'); }
  };
  function art(n) { return B.pics.draw(n).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); }

  /* قطع مغناطيسية شفافة: ٠ مربع (سادة/نافذة/باب)، ١ مثلث، ٢ مثلث قائم */
  var TC = ['#F2658E', '#FFC02E', '#2DBE7E', '#3D8BFD', '#8E5CF0', '#FF8A3D'];
  function tileInner(p) {
    var c = TC[p.c], s, mg = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#fff" fill-opacity=".9"/>'; };
    var st = ' fill="' + c + '" fill-opacity=".62" stroke="' + c + '" stroke-width="8" stroke-linejoin="round"';
    if (p.t === 0) {
      s = '<rect x="5" y="5" width="90" height="90" rx="7"' + st + '/><path d="M16 60L60 16H78L16 78Z" fill="#fff" opacity=".28"/>' + mg(50, 5) + mg(50, 95) + mg(5, 50) + mg(95, 50);
      if (p.k === 1) s += '<rect x="27" y="27" width="46" height="46" rx="6" fill="#DFF4FF" stroke="#fff" stroke-width="6"/><path d="M50 27V73M27 50H73" stroke="#fff" stroke-width="5"/>';
      if (p.k === 2) s += '<path d="M29 95V48Q29 26 50 26T71 48V95Z" fill="#A9693A" stroke="#fff" stroke-width="5"/><circle cx="62" cy="64" r="4" fill="#FFD34E"/>';
      return s;
    }
    s = p.t === 1 ? '<path d="M50 7L95 94H5Z"' + st + '/><path d="M50 28L64 56H30Z" fill="#fff" opacity=".28"/>' + mg(50, 94) + mg(27, 51) + mg(73, 51)
      : '<path d="M6 6L94 94H6Z"' + st + '/><path d="M18 34L40 56L18 60Z" fill="#fff" opacity=".28"/>' + mg(6, 50) + mg(50, 94) + mg(50, 50);
    return '<g transform="rotate(' + p.k * 90 + ' 50 50)">' + s + '</g>';
  }
  function tileSvg(p) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' + tileInner(p) + '</svg>'; }

  /* ═════════ أسماء الأعداد (للوالد الجالس بجانب الطفل) ═════════ */
  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  function words(n) { // [آحاد، عشرات]
    var u = n % 10, t = Math.floor(n / 10);
    if (!u) return ['', TENS[t]];
    if (t === 1) return [u === 1 ? 'أحد' : u === 2 ? 'اثنا' : ONES[u], 'عشر'];
    return [ONES[u], 'و' + TENS[t]];
  }

  /* الأسماء مشكولة لينطقها صوت الجهاز صحيحة */
  var V1 = ['صِفْر', 'وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة'],
    VU = ['', 'وَاحِدٌ', 'اِثْنَانِ', 'ثَلَاثَةٌ', 'أَرْبَعَةٌ', 'خَمْسَةٌ', 'سِتَّةٌ', 'سَبْعَةٌ', 'ثَمَانِيَةٌ', 'تِسْعَةٌ'],
    VT = ['', 'عَشَرَة', 'عِشْرُون', 'ثَلَاثُون', 'أَرْبَعُون', 'خَمْسُون', 'سِتُّون', 'سَبْعُون', 'ثَمَانُون', 'تِسْعُون'],
    VX = ['', 'أَحَدَ', 'اِثْنَا', 'ثَلَاثَةَ', 'أَرْبَعَةَ', 'خَمْسَةَ', 'سِتَّةَ', 'سَبْعَةَ', 'ثَمَانِيَةَ', 'تِسْعَةَ'];
  function voiced(n) { var u = n % 10, t = Math.floor(n / 10); return !t ? V1[u] : !u ? VT[t] : t === 1 ? VX[u] + ' عَشَرَ' : VU[u] + ' وَ' + VT[t]; }
  function say(t) { return B.say ? B.say(t) : Promise.resolve(false); }

  function snd(n) { if (B.audio) B.audio.play(n); }

  /* ═════════ لوحة كتابة رقم واحد ═════════
     o: guide (المسار ظاهر)، color، stamps، withRabbit. الأحداث: onSlip(kind)، onDone */
  function Writer(ctx, digit, o) {
    var def = DIGITS[digit], pts = sample(def), N = pts.length, col = o.color || INK[digit];
    var tr = null, ptr = null, done = false, shown = !!o.guide, slips = 0, self, demoOn = 0, lastHop = 0, penAt = 0, eaten = {};
    var stats = { start: 0, off: 0 };
    var el = h('div', { class: 'ab-board' });
    var body = def.dot
      ? '<circle class="ab-lane" cx="50" cy="70" r="17"/><circle class="ab-fill" cx="50" cy="70" r="13" fill="' + col + '" style="opacity:0"/>'
      : '<path class="ab-lane" d="' + pathD(pts) + '"/><path class="ab-mid" d="' + pathD(pts) + '"/><path class="ab-show" d="' + pathD(pts) + '" stroke="' + col + '"/><path class="ab-fill" d="' + pathD(pts) + '" stroke="' + col + '"/>';
    el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -10 128 150" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' + body +
      '<g class="ab-food"></g><g class="ab-trail"></g><g class="ab-dot"><circle class="ab-ring" r="11"/><circle r="8" fill="#2DBE7E" stroke="#fff" stroke-width="2"/>' + (def.dot ? '' : '<path class="ab-arrow" d="M11 0H23M18 -5L23.5 0L18 5" stroke="#1E8F5C" stroke-width="4"/>') + '</g>' +
      '<g class="ab-at"><g class="ab-size" transform="scale(.36)">' + rabbit() + '</g></g></svg>';
    var svg = el.firstChild, $ = function (s) { return svg.querySelector(s); };
    var fill = $('.ab-fill'), show = $('.ab-show'), dot = $('.ab-dot'), at = $('.ab-at'), size = $('.ab-size'), trail = $('.ab-trail'), food = $('.ab-food');
    tr = Tracker(pts, TOL);
    if (def.dot === undefined && o.guide) for (var f = 24; f < N - 6; f += 25) food.insertAdjacentHTML('beforeend', '<g data-i="' + f + '" transform="translate(' + pts[f][0].toFixed(1) + ' ' + pts[f][1].toFixed(1) + ') scale(.72)">' + CARROT + '</g>');
    if (o.guide === false) el.classList.add('no-lane');

    function dash(p, i) { if (!def.dot && p) { p.style.strokeDasharray = i > 0 ? i + ' 9999' : '0 9999'; p.style.opacity = i > 0 ? 1 : 0; } }
    /* أرنوب على موضع i: يقف على الخط أثناء الكتابة، وبجانبه عند الانتظار أو حين يصعد الخط كي لا يحجبه */
    function stand(i, on) {
      var p = pts[Math.round(i)] || pts[0], t = tr.tan(Math.round(i)), aside = !on || t[1] < -.25, x = p[0], y = p[1] + 2;
      if (aside) { x += (!on && Math.abs(t[0]) > .3 ? t[0] < 0 : x > 50) ? 19 : -19;  /* عند الانتظار: عكس جهة السهم */ if (x > 104) x = 104; if (x < -4) x = -4; y += 9; }
      if (def.dot) { x = 82; y = 98; }
      at.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    function hop(i) { size.style.transform = 'translateY(' + (-7 * Math.abs(Math.sin(i / 13 * Math.PI))).toFixed(1) + 'px) scale(.36)'; }
    function placeDot() {
      var i = tr.prog(), t = tr.tan(Math.min(N - 1, i + 3));
      dot.setAttribute('transform', 'translate(' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ') rotate(' + (Math.atan2(t[1], t[0]) * 180 / Math.PI).toFixed(0) + ')');
      dot.style.opacity = done ? 0 : 1;
    }
    function paint() {
      var i = tr.prog(); if (def.dot) return;
      dash(fill, i);
      while (trail.childNodes.length < Math.floor((i + 3) / 11)) { var k = trail.childNodes.length * 11 + 6; k = Math.min(k, N - 1); trail.insertAdjacentHTML('beforeend', '<g transform="translate(' + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1) + ')"><g class="ab-stamp">' + TRAIL[digit] + '</g></g>'); }
      Array.prototype.forEach.call(food.children, function (c) { var k = +c.getAttribute('data-i'); if (k <= i && !eaten[k]) { eaten[k] = 1; c.style.opacity = 0; snd('crunch'); } });
      if (i - lastHop >= 13) { lastHop = i; snd('hop'); }
    }
    function reveal() { if (shown) return; shown = true; el.classList.add('faint'); }
    function slip(kind) {
      stats[kind]++; slips++; if (o.onSlip) o.onSlip(kind);
      el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); snd('soft');
      if (slips >= 2) reveal();
    }
    function finish() {
      if (done) return; done = true; ptr = null; demoOn++; tr.set(N - 1); paint(); placeDot(); dash(show, 0);
      if (def.dot) fill.style.opacity = 1;
      el.classList.add('done'); el.classList.remove('hint'); snd('bloop');
      stand(N - 1, false); size.style.transform = ''; self.done = true; o.onDone(stats);
    }
    function local(e) { var m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; }
    /* راحة اليد: لمسة عريضة، أو لمسة إصبع بعد استعمال القلم مباشرة */
    function palm(e) { return e.pointerType === 'touch' && (Math.max(e.width || 0, e.height || 0) > 90 || performance.now() - penAt < 4000); }
    function lift(e) { if (e && e.pointerId !== ptr) return; ptr = null; if (done) return; stand(tr.prog(), false); size.style.transform = ''; placeDot(); }
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); if (e.pointerType === 'pen') penAt = performance.now();
      if (done || ctx.paused || ptr !== null || palm(e)) return;
      self.touch(); stopDemo();
      var q = local(e);
      if (def.dot) { if (hyp(q, pts[0]) <= 19) finish(); else slip('start'); return; }
      if (!tr.canStart(q)) {
        if (tr.prog() > 0) { el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint'); return; }
        // قد تكون راحة اليد سبقت الإصبع: لا نعدّها بداية من موضع آخر إن بدأت الكتابة الصحيحة فوراً
        setTimeout(function () { if (ptr === null && !done && ctx.alive && tr.prog() === 0) slip('start'); }, 260);
        return;
      }
      ptr = e.pointerId; try { el.setPointerCapture(ptr); } catch (x) { }
      tr.down(q); dot.style.opacity = 0; el.classList.remove('hint', 'no'); stand(tr.prog(), true);
    });
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'pen') penAt = performance.now();
      if (e.pointerId !== ptr || done || ctx.paused) return; self.touch();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [], before = tr.prog(); if (!list.length) list = [e];
      var out = false; list.forEach(function (x) { out = tr.move(local(x)) || out; });
      if (tr.prog() !== before) { paint(); stand(tr.prog(), true); hop(tr.prog()); }
      if (tr.done()) { finish(); return; }
      if (out) { slip('off'); placeDot(); }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (v) { el.addEventListener(v, lift); });

    function stopDemo() { if (!el.classList.contains('demo')) return; demoOn++; el.classList.remove('demo'); dash(show, 0); size.style.transform = ''; stand(tr.prog(), false); placeDot(); }
    self = {
      el: el, digit: digit, done: false, stats: stats, touch: function () { }, reveal: reveal, finish: finish, stopDemo: stopDemo,
      busy: function () { return ptr !== null; },
      hint: function () { el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint'); },
      /* أرنوب يقفز على المسار مرة ليُري الطريق (لا يكتب بدل الطفل) */
      demo: async function (hand) {
        if (done || el.classList.contains('demo')) return; var my = ++demoOn; el.classList.add('demo'); dot.style.opacity = 0;
        if (!def.dot) for (var i = tr.prog(); i < N; i += 2) {
          if (my !== demoOn) return; dash(show, i); stand(i, true); hop(i); if (hand) hand(self.screen(i)); if (i % 26 === 0) snd('hop');
          await ctx.sleep(26);
        } else { for (var k = 0; k < 14 && my === demoOn; k++) { hop(k); if (hand) hand(self.screen(0)); await ctx.sleep(50); } }
        if (my !== demoOn) return; await ctx.sleep(350); if (my !== demoOn) return; stopDemo();
      },
      screen: function (i) { var m = svg.getScreenCTM(), p = pts[Math.min(N - 1, i)]; return { x: p[0] * m.a + m.e, y: p[1] * m.d + m.f }; },
      _pts: pts, _tr: tr
    };
    stand(0, false); dash(fill, 0); dash(show, 0); placeDot();
    return self;
  }

  /* ═════════ حالة الجلسة ═════════ */
  var st = null, last = [];
  var MODES = ['trace', 'solo', 'count', 'big'];

  function weighted(pool, w) {
    var sum = 0, i; pool.forEach(function (x) { sum += w(x); });
    var r = Math.random() * sum; for (i = 0; i < pool.length; i++) { r -= w(pool[i]); if (r <= 0) return pool[i]; } return pool[pool.length - 1];
  }
  /* ثلاثة أرقام مختلفة، والأكثر تعثّراً أكثر ظهوراً، وما لم يُكتب بعد له نصيب */
  function plan(mode) {
    var D = data(), out = [], pool, w;
    if (mode === 'big') {
      pool = []; for (var n = 10; n < 100; n++) pool.push(n);
      w = function (n) { var b = D.big[n], base = (trouble(D.digits[n % 10]) + trouble(D.digits[Math.floor(n / 10)])) * .3; return 1 + base + (b && b.slip ? Math.min(20, 14 * b.slip / b.n) : 0); };
    } else {
      pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      w = function (d) { return (d === 0 ? .5 : 1) + Math.min(5, trouble(D.digits[d]) * 2) + (D.digits[d].n ? 0 : .6); };
    }
    var fresh = pool.filter(function (x) { return last.indexOf(x) < 0; });
    while (out.length < 3) { var x = weighted(fresh, w); fresh.splice(fresh.indexOf(x), 1); out.push(x); }
    last = out.slice(); return out;
  }

  function btn(cls, html, label, fn, text) {
    var b = h('button', { class: 'ab-btn ' + cls, type: 'button', 'aria-label': label, html: html }); if (text) b.appendChild(h('span', { text: text }));
    UI.bindPress(b, fn); return b;
  }
  function soundBtn() {
    var s = B.storage.data().settings, b = btn('snd', IC.snd(s.soundOn), B.S.parent.sound, function () { s.soundOn = !s.soundOn; B.storage.save(); b.innerHTML = IC.snd(s.soundOn); if (s.soundOn) { B.audio.unlock(); snd('pop'); } }); return b;
  }
  function menuBtn(fn) { var b = btn('menu', IC.menu(), B.S.arnoob.menu, fn, B.S.arnoob.menu); return b; }
  function clear() { st.root.innerHTML = ''; st.root.className = 'ab-root'; st.solve = null; }

  /* ───── اختيار المرحلة ───── */
  function picker(ctx) {
    clear(); st.root.classList.add('is-pick'); var T = B.S.arnoob;
    return new Promise(function (res) {
      function go(m) { if (st.solve) { st.solve = null; if (T.say[m]) st.intro = say(T.say[m]); res(m); } }
      var cards = h('div', { class: 'ab-cards' }, MODES.map(function (m) { var c = btn('card m-' + m, IC[m](), T.modes[m], function () { go(m); }, T.modes[m]); c.appendChild(h('small', { text: T.subs[m] })); return c; }));
      var bar = h('div', { class: 'ab-bar' }, soundBtn(), h('div', { class: 'ab-hello', html: rabbitSvg() }), btn('house', IC.house(), T.house, function () { go('house'); }));
      st.root.appendChild(cards); st.root.appendChild(bar);
      UI.anim(cards, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { dur: 350, easing: UI.SPRING, fill: 'none' });
      st.solve = function () { go((B.__force && B.__force.arnoob) || 'trace'); };
    });
  }

  /* ───── كتابة رقم (أو عدد من خانتين) ───── */
  function writeRound(ctx, mode, n, demo) {
    clear(); st.root.classList.add('is-write', 'w-' + mode);
    return new Promise(function (res) {
      var ws = [], idle = 0, over = false, counting = 0, groups = { u: [], t: [] }, cells = {}, wordEls = {};
      var guide = mode === 'trace', boards = h('div', { class: 'ab-boards' }), prompt = null;
      function touch() { idle = 0; }
      function add(d, key) {
        var w = Writer(ctx, d, { guide: guide, color: key === 't' ? '#3D8BFD' : key === 'u' ? '#F5812A' : null, onSlip: touch, onDone: one }); w.touch = touch;
        var c = h('div', { class: 'ab-cell' + (key ? ' ' + key : '') }, w.el); cells[key || 'u'] = c; ws.push(w); boards.appendChild(c);
      }
      if (mode === 'big') { add(Math.floor(n / 10), 't'); add(n % 10, 'u'); } else add(n);
      var T = B.S.arnoob, target = h('b', { class: 'ab-num' }), name = h('span', { class: 'ab-name', text: ONES[n] || 'صفر' });
      prompt = mode === 'count' ? fruitPanel() : mode === 'big' ? bundlePanel() : null;
      /* لوحة المطلوب: «نكتب ٥ خمسة»، وبلمسها يُنطق الرقم */
      var goal = h('button', { class: 'ab-goal', type: 'button', 'aria-label': T.hear }, h('small', { text: T.write }), target, mode === 'big' ? null : name, h('i', { class: 'ab-ear-ic', html: IC.snd(true) }));
      UI.bindPress(goal, function () { touch(); tell(); });
      var top = h('div', { class: 'ab-top' + (prompt ? ' has-p' : '') }, goal, prompt); st.root.appendChild(top);
      function known(on) { goal.classList.toggle('ask', !on); target.setAttribute('data-n', on ? n : ''); target.innerHTML = on ? drawn : '؟'; }
      // الرقم مرسوم بشكل الخط الذي يُكتب نفسه، لا بخط المنصة
      var drawn = String(n).split('').map(function (d, i, a) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 8 84 124" fill="none">' + glyph(+d, a.length === 1 ? INK[+d] : i ? '#F5812A' : '#3D8BFD', 17) + '</svg>'; }).join('');
      known(mode !== 'count');
      function pulse() { UI.anim(target, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { dur: 600, easing: UI.SPRING, fill: 'none' }); }
      function tell(bare) { known(true); pulse(); return say((bare ? '' : T.say.write + ' ') + voiced(n)); }
      /* يدٌ تُري الحركة: من النقطة الخضراء على طول الخط */
      async function show(w) {
        var hd = null, r = ctx.stage.getBoundingClientRect();
        await w.demo(function (p) { if (!hd) { hd = kit.hand(ctx.stage, 0, 0); hd.w = hd.el.offsetWidth; } hd.el.style.left = p.x - r.left - hd.w / 2 + 'px'; hd.el.style.top = p.y - r.top + 'px'; });
        if (hd) hd.el.remove();
      }
      st.root.appendChild(boards);
      var bar = h('div', { class: 'ab-bar' }, soundBtn(), demo ? null : menuBtn(function () { if (over) return; over = true; counting++; st.solve = null; res({ menu: true }); }), btn('again', IC.again(), B.S.buttons.replay, function () { touch(); if (over) return; if (prompt) recount(); else { tell(); show(ws[0]); } }));
      st.root.appendChild(bar); ctx.stage.classList.toggle('ab-two', mode === 'big');

      function fruitPanel() {
        var p = h('div', { class: 'ab-prompt fruit n' + (n > 5 ? 'b' : 's') }), k = kit.pick(['apple', 'strawberry', 'lemon', 'banana']);
        for (var i = 0; i < n; i++) (function () { var f = h('i', { html: B.pics.draw(k) }); f.addEventListener('pointerdown', function () { touch(); bounce(f); f.classList.toggle('on'); }); groups.u.push(f); p.appendChild(f); })();
        if (!n) p.appendChild(h('div', { class: 'ab-empty', html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 70"><path d="M12 24H108L96 62Q94 66 88 66H32Q26 66 24 62Z" fill="#D9A870" stroke="#8F5F2A" stroke-width="3"/><path d="M20 38H100M25 51H95M42 26L46 64M60 26V64M78 26L74 64" stroke="#8F5F2A" stroke-width="2" opacity=".5"/><ellipse cx="60" cy="24" rx="48" ry="9" fill="#8F5F2A" stroke="#8F5F2A" stroke-width="3"/></svg>' }));
        return p;
      }
      function bundlePanel() {
        var w = words(n), row = h('div', { class: 'ab-things' }), t = h('div', { class: 'ab-tens' }), u = h('div', { class: 'ab-ones' }), i, c = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -12 12 20" fill="none">' + CARROT + '</svg>';
        var ten = ''; for (i = 0; i < 10; i++) ten += '<g transform="translate(' + (8 + (i % 5) * 7.5) + ' ' + (14 + Math.floor(i / 5) * 9) + ')">' + CARROT + '</g>';
        for (i = 0; i < Math.floor(n / 10); i++) { var b = h('i', { html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 38" fill="none">' + ten + '<rect x="2" y="18" width="42" height="7" rx="3.5" fill="#3D8BFD"/></svg>' }); groups.t.push(b); t.appendChild(b); }
        for (i = 0; i < n % 10; i++) { var o = h('i', { html: c }); groups.u.push(o); u.appendChild(o); }
        row.appendChild(t); row.appendChild(u);
        wordEls.u = h('b', { class: 'u', text: w[0] }); wordEls.t = h('b', { class: 't', text: w[1] });
        return h('div', { class: 'ab-prompt big' }, h('div', { class: 'ab-word' }, w[0] ? wordEls.u : null, w[0] ? ' ' : null, wordEls.t), row);
      }
      function bounce(e) { snd('plop'); UI.anim(e, [{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.2)' }, { transform: 'none' }], { dur: 360, easing: UI.SPRING, fill: 'none' }); }
      /* العدّ بدل النطق: الآحاد أولاً وتضيء خانتها ثم العشرات، كترتيب نطق العدد العربي */
      async function recount() {
        var my = ++counting, ks = mode === 'big' ? ['u', 't'] : ['u'];
        Object.keys(cells).forEach(function (k) { cells[k].classList.remove('lit'); if (wordEls[k]) wordEls[k].classList.remove('lit'); });
        for (var a = 0; a < ks.length; a++) {
          var k = ks[a], g = groups[k]; if (mode === 'big') { cells[k].classList.add('lit'); if (wordEls[k]) wordEls[k].classList.add('lit'); }
          if (mode === 'count') { known(false); g.forEach(function (x) { x.removeAttribute('data-n'); }); }
          for (var i = 0; i < g.length; i++) {
            if (my !== counting || over) return; bounce(g[i]);
            if (mode === 'count') { g[i].setAttribute('data-n', UI.num(i + 1)); await Promise.all([ctx.sleep(520), say(voiced(i + 1))]); } else await ctx.sleep(260);
          }
          await ctx.sleep(450); if (my !== counting || over) return; cells[k].classList.remove('lit'); if (wordEls[k]) wordEls[k].classList.remove('lit');
        }
        if (!ctx.paused) await tell();
      }

      function one() { if (over || ws.some(function (w) { return !w.done; })) return; over = true; counting++; complete(); }
      async function complete() {
        var D = data(), slips = 0;
        if (!demo) {
          ws.forEach(function (w) { var s = D.digits[w.digit]; s.n++; s.start += w.stats.start; s.off += w.stats.off; slips += w.stats.start + w.stats.off; });
          if (mode === 'big') { var b = D.big[n] || (D.big[n] = { n: 0, slip: 0 }); b.n++; b.slip += slips; }
          var won = [0, 1, 2].map(function (i) { return { t: i === 0 ? 0 : kit.rand(3), c: kit.rand(6), k: 0 }; }); D.bank = D.bank.concat(won).slice(-60); save();
        }
        st.solve = null; st.root.classList.add('yay'); snd('cheer'); var said = tell(true);
        var c = kit.center(boards, ctx.stage); UI.burst(ctx.stage, c.x, c.y, { n: 20, spread: 150, dur: 1300 });
        if (won) {
          var row = h('div', { class: 'ab-won' }, won.map(function (p) { return h('i', { html: tileSvg(p) }); })); st.root.appendChild(row);
          Array.prototype.forEach.call(row.children, function (t, i) { UI.anim(t, [{ opacity: 0, transform: 'translateY(60px) scale(.2) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], { dur: 480, delay: 500 + i * 220, easing: UI.SPRING, fill: 'backwards' }); });
          for (var i = 0; i < 3; i++) { await ctx.sleep(i ? 220 : 750); snd('snap'); }
        }
        await Promise.all([ctx.sleep(1500), said]); res({ errors: demo ? 0 : Math.min(slips, 5) });
      }
      st.solve = function () { ws.forEach(function (w) { if (!w.done) w.finish(); }); };
      st.ws = ws;

      (async function begin() {
        UI.anim(boards, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { dur: 350, easing: UI.SPRING, fill: 'none' });
        await ctx.sleep(450);
        if (demo) {
          tell(); await show(ws[0]); if (!over) ws[0].finish(); return;
        }
        if (st.intro) { var it = st.intro; st.intro = null; await it; if (!ctx.alive || over) return; }
        if (prompt) await recount(); else { await tell(); if (!ctx.alive || over) return; if (mode === 'trace' && !ws[0].busy() && !ws[0]._tr.prog()) await show(ws[0]); }
        while (!over) {
          await ctx.sleep(1000); if (ctx.paused || over || ws.some(function (w) { return w.busy(); })) continue; idle++;
          var w = ws.filter(function (x) { return !x.done; })[0]; if (!w) break;
          if (idle === 6) { w.hint(); if (!prompt) tell(); }                       // يلتفت أرنوب ويلوّح، وتنبض النقطة الخضراء
          if (idle === 13) { if (prompt) recount(); else w.hint(); }
          if (idle >= 20) { idle = 0; w.reveal(); show(w); }
        }
      })();
    });
  }

  /* ───── بيت أرنوب: بناء حرّ بقطع تلتصق على شبكة ───── */
  var COLS = 7, ROWS = 6;
  function build(ctx, visit) {
    clear(); st.root.classList.add('is-build'); var D = data(), T = B.S.arnoob, hist = [], drag = null;
    return new Promise(function (res) {
      var lot = h('div', { class: 'ab-lot' }), wrap = h('div', { class: 'ab-lotwrap' }, lot), tray = h('div', { class: 'ab-tray' });
      var undo = btn('undo', IC.undo(), T.undo, function () { var s = hist.pop(); if (!s) return; s = JSON.parse(s); D.bank = s.bank; D.houses = s.houses; D.cur = s.cur; snd('whoosh'); draw(); save(); });
      var ok = btn('ok', B.art.check(), T.done, function () { if (!st.solve) return; st.solve = null; drop(null); res(); });
      var prev = btn('nav', IC.arrow(false), T.prev, function () { D.cur--; snd('page'); draw(); save(); }), next = btn('nav', IC.arrow(true), T.next, function () { D.cur++; snd('page'); draw(); save(); });
      var fresh = btn('new', IC.lot(), T.fresh, function () { keep(); D.houses.push([]); D.cur = D.houses.length - 1; snd('open'); draw(); save(); });
      st.root.appendChild(wrap); st.root.appendChild(tray); st.root.appendChild(h('div', { class: 'ab-bar' }, menuBtn(function () { if (!st.solve) return; st.solve = null; drop(null); res('menu'); }), undo, prev, fresh, next, visit ? null : ok));
      function house() { return D.houses[D.cur]; }
      function keep() { hist.push(JSON.stringify({ bank: D.bank, houses: D.houses, cur: D.cur })); if (hist.length > 40) hist.shift(); }
      function at(x, y) { return house().filter(function (p) { return p.x === x && p.y === y; })[0]; }
      function neighbours(x, y) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return !!at(x + d[0], y + d[1]); }); }
      function draw(pop) {
        lot.innerHTML = ''; tray.innerHTML = '';
        lot.appendChild(h('div', { class: 'ab-pet', html: rabbitSvg() }));
        house().forEach(function (p) {
          var e = h('div', { class: 'ab-tile' + (p === pop ? ' pop' : ''), html: tileSvg(p), style: { left: p.x / COLS * 100 + '%', top: p.y / ROWS * 100 + '%' } });
          e.addEventListener('pointerdown', function (ev) { lift(ev, p, e, true); }); lot.appendChild(e);
        });
        D.bank.forEach(function (p) { var e = h('div', { class: 'ab-chip', html: tileSvg(p) }); e.addEventListener('pointerdown', function (ev) { lift(ev, p, e, false); }); tray.appendChild(e); });
        tray.classList.toggle('empty', !D.bank.length);
        undo.disabled = !hist.length; prev.style.display = D.cur > 0 ? '' : 'none'; next.style.display = D.cur < D.houses.length - 1 ? '' : 'none';
        fresh.style.display = D.cur === D.houses.length - 1 && house().length >= 12 && D.houses.length < 12 ? '' : 'none';
      }
      function cell(e) { var r = lot.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * COLS), y = Math.floor((e.clientY - r.top) / r.height * ROWS); return x >= 0 && y >= 0 && x < COLS && y < ROWS ? [x, y] : null; }
      function lift(e, p, el, placed) {
        if (drag || ctx.paused) return; e.preventDefault();
        var r = lot.getBoundingClientRect(), s = r.width / COLS, g = h('div', { class: 'ab-ghost', html: tileSvg(p), style: { width: s + 'px', height: s + 'px' } });
        drag = { id: e.pointerId, p: p, el: el, placed: placed, g: g, x: e.clientX, y: e.clientY, moved: false, touch: e.pointerType === 'touch' ? s * .35 : 0, s: s };
        snd('pick');
      }
      function follow(e) {
        if (!drag || e.pointerId !== drag.id) return; var d = drag;
        if (!d.moved) {
          var dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) < 9) return;
          // في صينية طويلة: السحب بمحاذاتها يمرّرها، والسحب نحو البيت يرفع القطعة
          if (!d.placed) { var row = tray.scrollWidth > tray.clientWidth + 2, col = tray.scrollHeight > tray.clientHeight + 2; if ((row && Math.abs(dx) > Math.abs(dy) * 1.6) || (col && !row && Math.abs(dy) > Math.abs(dx) * 1.6)) d.scroll = true; }
          d.moved = true; if (!d.scroll) { document.body.appendChild(d.g); d.el.style.opacity = .25; }
        }
        if (d.scroll) { tray.scrollLeft -= e.clientX - d.x; tray.scrollTop -= e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; return; }
        d.g.style.transform = 'translate(' + (e.clientX - d.s / 2) + 'px,' + (e.clientY - d.s / 2 - d.touch) + 'px)';
      }
      function drop(e) {
        if (!drag || (e && e.pointerId !== drag.id)) return; var d = drag, p = d.p; drag = null; d.g.remove(); d.el.style.opacity = '';
        if (!e || e.type === 'pointercancel' || d.scroll) return;
        if (!d.moved) { // لمسة: المربع يصير نافذة ثم باباً، والمثلث يدور
          keep(); p.k = (p.k + 1) % (p.t === 0 ? 3 : 4); snd('tick'); draw(p); save(); return;
        }
        var c = cell({ clientX: e.clientX, clientY: e.clientY - d.touch });
        if (!c) { if (d.placed) { keep(); house().splice(house().indexOf(p), 1); D.bank.push({ t: p.t, c: p.c, k: p.k }); snd('plop'); draw(); save(); } return; }
        if (at(c[0], c[1]) && at(c[0], c[1]) !== p) { // خانة مشغولة: أقرب خانة فارغة ملاصقة
          var alt = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(function (v) { return [c[0] + v[0], c[1] + v[1]]; }).filter(function (v) { return v[0] >= 0 && v[1] >= 0 && v[0] < COLS && v[1] < ROWS && !at(v[0], v[1]); })[0];
          if (!alt) { snd('soft'); return; } c = alt;
        }
        keep();
        if (!d.placed) { D.bank.splice(D.bank.indexOf(p), 1); p = { t: p.t, c: p.c, k: p.k }; house().push(p); }
        p.x = c[0]; p.y = c[1]; snd(neighbours(p.x, p.y) ? 'snap' : 'place'); draw(p); save();
        if (house().length % 5 === 0) { var pet = lot.querySelector('.ab-pet'); pet.classList.add('joy'); }
      }
      st.root.addEventListener('pointermove', follow); st.root.addEventListener('pointerup', drop); st.root.addEventListener('pointercancel', drop);
      st.unbuild = function () { if (drag) drag.g.remove(); st.root.removeEventListener('pointermove', follow); st.root.removeEventListener('pointerup', drop); st.root.removeEventListener('pointercancel', drop); };
      st.solve = function () { st.solve = null; res(); };
      draw();
    }).then(function (r) { if (st.unbuild) st.unbuild(); st.unbuild = null; return r; });
  }

  B.games.arnoob = {
    id: 'arnoob', again: true,
    mount: function (ctx) { st = { ctx: ctx, mode: null, list: [] }; ctx.stage.classList.add('g-stage', 'ab-stage'); st.root = h('div', { class: 'ab-root' }); ctx.stage.appendChild(st.root); },
    demo: function (ctx) { return writeRound(ctx, 'trace', 2, true); },
    playRound: async function (ctx, level, i) {
      while (!st.mode) { var m = await picker(ctx); if (m === 'house') await build(ctx, true); else { st.mode = m; st.list = (B.__force && B.__force.arnoobList) || plan(m); } }
      return writeRound(ctx, st.mode, st.list[i]);
    },
    outro: async function (ctx) { if (await build(ctx) === 'menu') return { menu: true }; return kit.dusk(ctx); },
    pause: function () { if (B.say) B.say.stop(); },
    endArt: function () {
      var e = kit.endScene('bear'), s = e.querySelector('.end-sleeper > div'); if (s) s.innerHTML = rabbitSvg(true);
      e.appendChild(h('div', { class: 'ab-tired', text: B.S.arnoob.tired })); return e;
    },
    destroy: function () { if (B.say) B.say.stop(); if (st && st.unbuild) st.unbuild(); save(); st = null; },
    _digits: DIGITS, _sample: sample, _tracker: Tracker, _tol: TOL, _words: words, _voiced: voiced, _plan: plan,
    _writers: function () { return st && st.ws; },
    _solveStep: function () { var f = st && st.solve; if (!f) return false; f(); return true; }
  };
  B.arnoob = {
    data: data, trouble: trouble,
    clear: function () { mem = clean(null); try { localStorage.removeItem(KEY); } catch (e) { } },
    /* للنسخ الاحتياطي */
    importData: function (o) { mem = clean(o); save(); }
  };

  if (B.art) (B.art.extraIcons = B.art.extraIcons || {}).arnoob = function () {
    return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#E4F7EF"/><g transform="translate(8 8) scale(.6)">' + glyph(3, '#BFE3D3', 22) + glyph(3, '#19B394', 8) + '</g><circle cx="57" cy="21" r="5.5" fill="#2DBE7E" stroke="#fff" stroke-width="1.6"/><g transform="translate(66 90) scale(.6)">' + rabbit() + '</g>';
  };
})();
