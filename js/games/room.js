/* «رتّب غرفتي»: ثلاث غرف (اللعب، المطبخ بعد الغداء، غرفة النوم). تتناثر الأشياء في الصينية، ويسحب الطفل كل شيء إلى مكانه:
   الألعاب في الصندوق، والكتب على الرف، والملابس في السلة... تقف الأشياء في أماكنها داخل الأثاث فتصير الغرفة مرتّبة أمام عينيه. */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h, kit = B.kit, KA = B.kart, K = B.kitchen, Pl = B.play;
  var A = KA.raw, art = K.art, inner = K.inner, clamp = K.clamp;
  var svg = KA.svg, E = KA.E, C = KA.C, P = KA.P, Rc = KA.Rc, S = KA.S, sh = KA.sh, hl = KA.hl;
  var W = 240, H = 200;
  function snd(n, a) { if (B.audio) B.audio.play(n, a); }
  function ic(name, arg) { return { icon: name, arg: arg }; }

  /* ═════════ أثاث الغرف ═════════ */
  A.rmBox = function () {
    return svg('0 0 120 90', sh(60, 86, 52, 4, .18) + P('M10 32L20 8H100L110 32Z', '#B7773A', S('#7A4A1E', 1.8)) + P('M18 30L26 14H94L102 30Z', '#7A4A1E') +
      Rc(8, 30, 104, 54, 8, '#E39B4A', S('#9A5A1E', 2)) + Rc(8, 30, 104, 12, 5, '#F2B466') + P('M8 56H112', '', S('#9A5A1E', 2, ' opacity=".5"')) + Rc(52, 40, 16, 14, 4, '#FFD34E', S('#B8860B', 1.4)) + C(60, 47, 2.4, '#B8860B') + P('M16 46Q14 70 18 80', '', S('#fff', 3, ' opacity=".4"')));
  };
  A.rmShelf = function () {
    return svg('0 0 120 110', sh(60, 106, 50, 3.6, .14) + Rc(8, 4, 104, 100, 6, '#E8B676', S('#9A5A1E', 2)) + Rc(14, 10, 92, 38, 3, '#F8E2BC') + Rc(14, 56, 92, 38, 3, '#F8E2BC') + Rc(8, 47, 104, 8, 2, '#C98B45', S('#9A5A1E', 1.4)) + Rc(8, 95, 104, 8, 2, '#C98B45', S('#9A5A1E', 1.4)) + P('M16 14H104', '', S('#fff', 2, ' opacity=".5"')));
  };
  A.rmBasket = function () {
    var w = ''; for (var i = 0; i < 6; i++) w += P('M' + (14 + i * 18) + ' 28V70', '', S('#B58045', 2.6, ' opacity=".5"'));
    return svg('0 0 110 90', sh(55, 86, 44, 4, .18) + P('M8 24H102L94 78Q92 84 84 84H26Q18 84 16 78Z', '#E3B26A', S('#9A6A2E', 1.8)) + w + P('M12 40H98M14 56H96', '', S('#9A6A2E', 2, ' opacity=".5"')) + E(55, 24, 47, 8, '#C98F45', S('#9A6A2E', 1.8)) + E(55, 26, 40, 5.4, '#8A5A24') + P('M12 30Q4 38 12 42', '', S('#9A6A2E', 3)) + P('M98 30Q106 38 98 42', '', S('#9A6A2E', 3)));
  };
  A.rmFridge = function () {
    return svg('0 0 100 150', sh(50, 146, 40, 3.6, .16) + Rc(8, 4, 84, 138, 8, '#EAF3FA', S('#9FB3C8', 2)) + Rc(15, 12, 70, 122, 4, '#F7FCFF') + Rc(15, 46, 70, 4, 1, '#BFD6EA') + Rc(15, 84, 70, 4, 1, '#BFD6EA') + Rc(15, 118, 70, 4, 1, '#BFD6EA') + P('M20 16H80', '', S('#fff', 2, ' opacity=".8"')) + Rc(8, 142, 12, 6, 2, '#9FB3C8') + Rc(80, 142, 12, 6, 2, '#9FB3C8') + C(50, 8, 1.6, '#6BC7E8'));
  };
  A.rmCupboard = function () {
    return svg('0 0 130 100', sh(65, 96, 54, 3.4, .14) + Rc(6, 4, 118, 90, 6, '#E8B676', S('#9A5A1E', 2)) + Rc(12, 10, 106, 36, 3, '#FBEBCF') + Rc(12, 52, 106, 36, 3, '#FBEBCF') + Rc(6, 46, 118, 6, 2, '#C98B45', S('#9A5A1E', 1.4)) + P('M14 14H116', '', S('#fff', 2, ' opacity=".6"')));
  };
  A.rmBin = function () {
    return svg('0 0 80 100', sh(40, 96, 30, 3.4, .18) + P('M10 30H70L64 90Q63 96 56 96H24Q17 96 16 90Z', '#6B8FA8', S('#3E5F77', 1.8)) + E(40, 30, 31, 7, '#8AB0C8', S('#3E5F77', 1.8)) + E(40, 31, 25, 4.4, '#2D4456') + P('M24 40L28 88M40 40V90M56 40L52 88', '', S('#3E5F77', 2.4, ' opacity=".6"')) + hl(22, 56, 3, 14, 4, .35) + P('M30 16Q40 4 50 16', '', S('#3E5F77', 3)));
  };
  A.rmBed = function () {
    return svg('0 0 170 100', sh(85, 96, 78, 4, .16) + Rc(4, 28, 12, 66, 4, '#B7773A', S('#7A4A1E', 1.6)) + Rc(154, 40, 12, 54, 4, '#B7773A', S('#7A4A1E', 1.6)) + Rc(10, 62, 150, 22, 6, '#D9A05A', S('#7A4A1E', 1.6)) + Rc(14, 46, 142, 26, 8, '#FFFFFF', S('#C9D2E6', 1.6)) + Rc(14, 52, 142, 20, 8, '#9BD3F2') + P('M20 60Q40 52 60 60T100 60T150 60', '', S('#fff', 2.4, ' opacity=".5"')) + Rc(10, 82, 10, 12, 3, '#7A4A1E') + Rc(150, 82, 10, 12, 3, '#7A4A1E'));
  };
  A.rmWard = function () {
    return svg('0 0 100 150', sh(50, 146, 40, 3.6, .16) + Rc(6, 4, 88, 138, 6, '#E8B676', S('#9A5A1E', 2)) + Rc(13, 12, 74, 124, 3, '#FBEBCF') + P('M14 28H86', '', S('#8A97B0', 3.6)) + Rc(13, 100, 74, 4, 1, '#C98B45') + Rc(8, 142, 12, 6, 2, '#7A4A1E') + Rc(80, 142, 12, 6, 2, '#7A4A1E') + P('M16 16H84', '', S('#fff', 2, ' opacity=".6"')));
  };

  /* ═════════ الأشياء ═════════ */
  function book(c) { var d = K.mixHex(c, '#000000', .25); return svg('0 0 60 80', sh(30, 76, 20, 2.6, .16) + Rc(8, 6, 44, 68, 4, c, S(d, 1.6)) + Rc(8, 6, 8, 68, 3, d) + Rc(22, 18, 24, 6, 2, '#fff', ' opacity=".85"') + Rc(22, 30, 18, 4, 2, '#fff', ' opacity=".6"') + C(36, 56, 7, '#FFD34E', S('#B8860B', 1))); }
  A.rmBookR = function () { return book('#E8434F'); }; A.rmBookB = function () { return book('#3D8BFD'); }; A.rmBookG = function () { return book('#2DBE7E'); }; A.rmBookY = function () { return book('#F5A623'); };
  A.rmShirt = function (c) { c = c || '#3D8BFD'; var d = K.mixHex(c, '#000000', .25); return svg('0 0 100 100', sh(50, 92, 30, 3, .14) + P('M30 14L10 30L22 44L30 38V88H70V38L78 44L90 30L70 14Q60 24 50 24Q40 24 30 14Z', c, S(d, 1.8)) + P('M38 14Q50 28 62 14', '', S(d, 2)) + Rc(40, 50, 20, 6, 3, '#fff', ' opacity=".6"') + Rc(40, 62, 14, 6, 3, '#fff', ' opacity=".4"')); };
  A.rmSock = function (c) { c = c || '#F2658E'; var d = K.mixHex(c, '#000000', .25); return svg('0 0 80 100', sh(40, 94, 26, 3, .14) + P('M24 8H50V50Q50 60 62 68Q74 78 60 88Q40 96 24 82Q18 70 24 56Z', c, S(d, 1.8)) + Rc(22, 6, 30, 14, 3, '#fff', S(d, 1.4)) + P('M26 30H48M26 40H48', '', S('#fff', 3, ' opacity=".5"'))); };
  A.rmPants = function (c) { c = c || '#4F7FE0'; var d = K.mixHex(c, '#000000', .28); return svg('0 0 100 100', sh(50, 94, 28, 3, .14) + P('M26 10H74L80 90H58L50 40L42 90H20Z', c, S(d, 1.8)) + P('M26 18H74', '', S(d, 2.4)) + C(50, 24, 3, '#FFD34E') + P('M30 30L26 84', '', S('#fff', 2.4, ' opacity=".35"'))); };
  A.rmHat = function (c) { c = c || '#F2B230'; var d = K.mixHex(c, '#000000', .25); return svg('0 0 100 80', sh(50, 74, 34, 3, .14) + P('M24 52Q22 18 50 16Q78 18 76 52Z', c, S(d, 1.8)) + P('M10 56Q50 66 90 56Q92 50 76 50H24Q8 50 10 56Z', d, S(d, 1.4)) + C(50, 14, 5, '#fff', S(d, 1.2)) + P('M30 40Q50 34 70 40', '', S('#fff', 3, ' opacity=".45"'))); };
  A.rmPillow = function () { return svg('0 0 100 80', sh(50, 74, 36, 3, .14) + P('M10 26Q10 12 24 12H76Q90 12 90 26V54Q90 68 76 68H24Q10 68 10 54Z', '#FFE3EC', S('#E8A0BC', 1.8)) + P('M18 24H82M18 40H82M18 56H82', '', S('#F2A0C0', 2, ' opacity=".5"')) + C(14, 16, 3, '#F2A0C0') + C(86, 64, 3, '#F2A0C0')); };
  A.rmBlanket = function () { return svg('0 0 110 70', sh(55, 66, 44, 3, .14) + Rc(8, 10, 94, 50, 8, '#9BD3F2', S('#4F9FD0', 1.8)) + P('M8 24H102M8 36H102M8 48H102', '', S('#fff', 3, ' opacity=".5"')) + C(22, 24, 3, '#fff') + C(52, 36, 3, '#fff') + C(84, 48, 3, '#fff') + P('M14 14Q50 22 96 12', '', S('#fff', 2.4, ' opacity=".5"'))); };
  A.rmPaper = function () { return svg('0 0 80 80', sh(40, 74, 26, 3, .14) + P('M14 36Q10 18 28 14Q36 6 50 12Q70 10 68 30Q74 48 58 58Q50 70 34 62Q16 62 14 36Z', '#F4F1E8', S('#BDB8A5', 1.8)) + P('M22 28L40 36L34 52M44 20L50 40L62 36M26 48L46 44', '', S('#BDB8A5', 1.8, ' opacity=".8"'))); };
  A.rmPeel = function () { return svg('0 0 100 80', sh(50, 74, 34, 3, .14) + P('M16 52Q8 30 30 22Q36 12 48 24Q60 10 70 26Q92 28 86 52Q76 66 60 56Q48 64 34 58Q22 62 16 52Z', '#FFD84A', S('#C99A10', 1.8)) + P('M30 40Q50 32 70 42', '', S('#fff', 3, ' opacity=".5"')) + P('M44 26Q48 12 56 8', '', S('#8A5A24', 3.6))); };
  A.rmCan = function () { return svg('0 0 70 90', sh(35, 86, 22, 3, .16) + Rc(12, 14, 46, 66, 6, '#C9D2E6', S('#7A869D', 1.8)) + E(35, 14, 23, 5, '#E9EEF6', S('#7A869D', 1.6)) + Rc(12, 30, 46, 28, 2, '#E8434F') + P('M18 40Q35 34 52 40', '', S('#fff', 3, ' opacity=".7"')) + P('M18 20L18 76', '', S('#fff', 3, ' opacity=".5"'))); };
  A.rmGlass = function () { return svg('0 0 70 90', sh(35, 86, 22, 3, .16) + P('M14 12H56L52 80Q51 86 45 86H25Q19 86 18 80Z', '#E4F4FF', S('#7FB6E6', 1.8)) + P('M17 36H53L51 78Q50 82 45 82H25Q20 82 19 78Z', '#9ED8FF', ' opacity=".85"') + P('M22 16L26 72', '', S('#fff', 3, ' opacity=".7"'))); };

  var ITEM = {
    ball: function () { return B.pics.draw('ball', 'pic'); }, car: function () { return B.pics.draw('car', 'pic'); }, teddy: function () { return B.pics.draw('bear', 'pic'); },
    duck: function () { return B.pics.draw('duck', 'pic'); }, rocket: function () { return B.pics.draw('rocket', 'pic'); }, balloon: function () { return B.pics.draw('balloon', 'pic'); },
    milk: function () { return art('milk'); }, carrot: function () { return art('carrot'); }, tomato: function () { return art('tomato'); }, cheese: function () { return art('cheeseBlock'); },
    plate: function () { return art('plate'); }, bowl: function () { return art('bowl'); }, glass: function () { return svg('0 0 70 90', '') && A.rmGlass(); }
  };
  function itemHtml(k) { return ITEM[k] ? ITEM[k]() : art(k); }
  var SHIRTS = ['#3D8BFD', '#F2658E', '#2DBE7E', '#F5A623'];
  function itemHtmlC(k, i) { if (k === 'rmShirt') return A.rmShirt(SHIRTS[i % 4]); if (k === 'rmSock') return A.rmSock(SHIRTS[(i + 1) % 4]); if (k === 'rmPants') return A.rmPants(['#4F7FE0', '#8E5CF0'][i % 2]); if (k === 'rmHat') return A.rmHat(['#F2B230', '#E8434F'][i % 2]); return itemHtml(k); }

  /* ═════════ الغرف: الحاويات (مكانها ومواضع الأشياء داخلها) ═════════ */
  var ROOMS = {
    play: { name: 'غرفة اللعب', wall: '#CDEBFF', wall2: '#B8DFF7', floor: '#EBCB98',
      cons: [
        { id: 'box', ar: .75, mw: 22, art: 'rmBox', x: 186, y: 138, w: 64, icon: 'rmBox', slots: [[-16, -12], [0, -16], [16, -12], [-6, -4], [8, -2]], clip: true, items: ['ball', 'car', 'teddy', 'duck', 'rocket', 'balloon'] },
        { id: 'shelf', ar: .917, mw: 16, art: 'rmShelf', x: 62, y: 62, w: 80, icon: 'rmBookR', slots: [[-30, -17], [-10, -17], [10, -17], [30, -17], [-30, 24], [-10, 24], [10, 24], [30, 24]], items: ['rmBookR', 'rmBookB', 'rmBookG', 'rmBookY'] },
        { id: 'basket', ar: .818, mw: 22, art: 'rmBasket', x: 64, y: 150, w: 54, icon: 'rmShirt', slots: [[-12, -8], [10, -10], [0, -2], [-14, 4], [12, 2]], clip: true, items: ['rmShirt', 'rmSock', 'rmPants', 'rmHat'] }
      ] },
    kitchen: { name: 'المطبخ', wall: '#FFF1CC', wall2: '#FFE2A0', floor: '#E8D2B0',
      cons: [
        { id: 'fridge', ar: 1.5, mw: 18, art: 'rmFridge', x: 40, y: 78, w: 50, icon: 'milk', slots: [[-12, -30], [12, -30], [-12, 6], [12, 6], [0, 42]], items: ['milk', 'carrot', 'tomato', 'cheese'] },
        { id: 'cupboard', ar: .77, mw: 17, art: 'rmCupboard', x: 140, y: 52, w: 84, icon: 'plate', slots: [[-30, -4], [-10, -4], [10, -4], [30, -4], [-30, 36], [-10, 36], [10, 36]], items: ['plate', 'bowl', 'glass'] },
        { id: 'bin', ar: 1.25, mw: 20, art: 'rmBin', x: 206, y: 144, w: 40, icon: 'rmBin', slots: [[-5, -12], [6, -14], [0, -6], [-8, -4]], clip: true, items: ['rmPaper', 'rmPeel', 'rmCan'] }
      ] },
    bed: { name: 'غرفة النوم', wall: '#E7DAFB', wall2: '#D6C6F5', floor: '#E5C79A',
      cons: [
        { id: 'bed', ar: .588, mw: 26, art: 'rmBed', x: 82, y: 132, w: 112, icon: 'rmPillow', slots: [[-34, -14], [-4, -10], [30, -12], [-18, 2]], items: ['rmPillow', 'teddy', 'rmBlanket'] },
        { id: 'ward', ar: 1.5, mw: 22, art: 'rmWard', x: 196, y: 84, w: 54, icon: 'rmShirt', slots: [[-14, -16], [0, -16], [14, -16], [-8, 18], [8, 18]], items: ['rmShirt', 'rmPants', 'rmHat', 'rmSock'] },
        { id: 'shelf', ar: .917, mw: 14, art: 'rmShelf', x: 66, y: 46, w: 64, icon: 'rmBookR', slots: [[-24, -14], [-8, -14], [8, -14], [24, -14], [-24, 20], [-8, 20], [8, 20], [24, 20]], items: ['rmBookR', 'rmBookB', 'rmBookG'] }
      ] }
  };

  function roomBg(R) {
    var stripes = ''; for (var i = 0; i < 12; i++) stripes += Rc(i * 20, 0, 10, 124, 0, R.wall2, ' opacity=".35"');
    var planks = ''; for (var j = 0; j < 7; j++) planks += P('M' + (j * 36) + ' 126V200', '', S('#B58650', 1.2, ' opacity=".35"'));
    return Rc(0, 0, 240, 126, 0, R.wall) + stripes + Rc(0, 116, 240, 10, 0, '#fff', ' opacity=".7"') + Rc(0, 126, 240, 74, 0, R.floor) + planks + P('M0 126H240', '', S('#B58650', 1.6, ' opacity=".5"')) +
      Rc(150, 10, 46, 52, 5, '#fff', S('#C9D2E6', 2)) + Rc(155, 15, 36, 42, 3, '#BFE6FF') + P('M173 15V57M155 36H191', '', S('#fff', 2)) + C(182, 26, 6, '#FFE46B') + P('M150 10Q146 36 152 60M196 10Q200 36 194 60', '', S('#F2658E', 5, ' opacity=".6"')) +
      E(120, 176, 64, 14, '#fff', ' opacity=".35"');
  }

  /* ═════════ الجولة ═════════ */
  async function roomRound(S2, L, key) {
    var R = ROOMS[key], nTypes = [2, 2, 3, 3, 3][L - 1], per = [[2, 2], [3, 3], [2, 2, 2], [3, 3, 2], [3, 3, 3]][L - 1];
    var cons = kit.shuffle(R.cons.slice()).slice(0, nTypes);
    S2.setSteps(cons.map(function (c) { return ic(c.icon, c.icon === 'rmShirt' ? '#3D8BFD' : undefined); }));
    var go = await Pl.stepper(S2);
    var st = S2.show('room', null);
    var host = Pl.host(st, W, H, roomBg(R));
    cons.forEach(function (c, i) {
      var wrap = host.put('', c.x, c.y, c.w, 'rm-con'); wrap.style.zIndex = 2;
      wrap.innerHTML = art(c.art); c.el = wrap; c.inEl = h('div', { class: 'rm-in' }); wrap.appendChild(c.inEl); c.n = 0; c.done = 0; c.need = per[i];
      K.popIn(wrap, i * 130);
    });
    var buddy = Pl.buddy(host, Pl.pickAnimal(), 50, 78, 17); buddy.el.style.zIndex = 1; K.popIn(buddy.el, 300);
    var chips = [];
    cons.forEach(function (c, i) { kit.shuffle(c.items.slice()).slice(0, per[i]).forEach(function (k, j) { var e = h('div', { class: 'kt-chip', html: itemHtmlC(k, j) }); e._k = k; e._c = c; chips.push(e); }); });
    chips = kit.shuffle(chips);
    S2.setTray(chips);
    var total = chips.length, placed = 0, overC = null;
    function conUnder(x, y) { var best = null; cons.forEach(function (c) { if (K.hit(c.el, x, y, 20)) best = c; }); return best; }
    function place(chip, quick) {
      var c = chip._c; if (chip._used) return false; chip._used = true; chip.classList.add('gone'); chip.style.transform = '';
      var slot = c.slots[c.n++ % c.slots.length];
      var mini = h('div', { class: 'rm-mini', html: itemHtmlC(chip._k, c.n) });
      mini.style.width = (c.mw / c.w * 100) + '%'; mini.style.left = (50 + slot[0] / c.w * 100) + '%'; mini.style.top = (50 + slot[1] / (c.w * c.ar) * 100) + '%';
      c.inEl.appendChild(mini);
      var a = kit.center(chip, S2.stage), b = kit.center(mini, S2.stage), dx = a.x - b.x, dy = a.y - b.y;
      UI.anim(mini, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.w / Math.max(1, b.w)) + ')', opacity: 1 }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 40) + 'px) scale(1.15)', offset: .5 }, { transform: 'none' }], { dur: quick ? 420 : 560, easing: 'ease-in-out', fill: 'backwards' });
      snd('plop'); S2.sleep(520).then(function () { snd('place'); UI.anim(c.el, [{ transform: 'scale(1)' }, { transform: 'scale(1.06,.94)' }, { transform: 'scale(1)' }], { dur: 340, easing: UI.SPRING }); Pl.glint(S2, c.el, 5); });
      placed++; c.done++;
      if (c.done >= c.need) { var i = cons.indexOf(c), d = S2.dots && S2.dots[i]; if (d) { d.classList.add('done'); d.classList.remove('on'); } }
      if (placed >= total && S2.cur) { var t = S2.cur; S2.sleep(800).then(function () { t.finish(); }); }
      return true;
    }
    S2.stepAt(0);
    await S2.task({ name: 'tidy',
      hint: async function (t) { var c = chips.filter(function (c) { return !c._used; })[0]; if (c) await S2.hint.drag(t, c, c._c.el); },
      solve: async function () {
        var c; while ((c = chips.filter(function (c) { return !c._used; })[0])) { await K.flyTo(S2, c, c._c.el, { scale: .7 }); place(c, true); await S2.sleep(300); }
      },
      setup: function () {
        chips.forEach(function (chip) {
          K.bindDrag(S2, chip, {
            move: function (el, e) { var c = conUnder(e.clientX, e.clientY); if (c !== overC) { if (overC) overC.el.classList.remove('rm-over'); overC = c; if (c) c.el.classList.add('rm-over'); } },
            drop: function (el, x, y) {
              if (overC) overC.el.classList.remove('rm-over'); overC = null;
              var c = conUnder(x, y); if (!c) return false;
              if (c !== el._c) { K.oops(S2, null, false); UI.anim(c.el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { dur: 360 }); return false; }
              place(el); return true;
            },
            tap: function (el) { K.flyTo(S2, el, el._c.el, { scale: .7 }).then(function () { place(el, true); }); }
          });
        });
      } });
    S2.setTray([]);
    cons.forEach(function (c) { c.el.classList.remove('rm-over'); });
    await Pl.cheer(S2, host, { buddy: buddy, ms: 1300 });
    Pl.glint(S2, host, 14);
    S2.allDone();
  }

  var order = null;
  Pl.make('room', { cls: 'kt-room', sleeper: 'rabbit', demoSteps: 1,
    round: async function (S2, L, i, demo) {
      if (demo) return roomRound(S2, 1, 'play');
      if (i === 0 || !order) order = kit.shuffle(['play', 'kitchen', 'bed']);
      return roomRound(S2, L, order[i % 3]);
    }
  });

  if (B.art) {
    var EI = (B.art.extraIcons = B.art.extraIcons || {});
    EI.room = function () {
      return '<rect x="6" y="6" width="88" height="88" rx="18" fill="#E7DAFB"/><rect x="6" y="66" width="88" height="28" rx="12" fill="#EBCB98"/>' +
        '<g transform="translate(8 16) scale(.48)">' + inner(A.rmShelf()) + '</g><g transform="translate(40 42) scale(.46)">' + inner(A.rmBox()) + '</g>' +
        '<g transform="translate(58 14) scale(.3)">' + inner(A.rmBookR()) + '</g><g transform="translate(20 62) scale(.3)">' + inner(B.pics.draw('ball', 'pic')) + '</g>';
    };
  }
})();
