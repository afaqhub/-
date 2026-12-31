/* ركن الوالدين (مبسّط في المرحلة ١): إحصاءات، حدّ «وحدي»، الصوت، النسخ الاحتياطي، إعادة الضبط.
   لا يظهر له أثر للطفل: لا زر ولا إشارة؛ يُفتح بضغطة مطولة ٣ ثوانٍ على زاوية الشعار.
   النصوص كلها عربية؛ ولا يُعرض نص JSON أبداً (النسخ عبر الحافظة أو ملف). */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {});
  var UI = B.UI, h = UI.h;

  var overlay = null;

  function copyText(text) {
    function fallback() {
      // نسخ احتياطي بحقل مخفي (لا يظهر نص لاتيني)
      var ta = h('textarea', { style: { position: 'fixed', left: '-9999px', top: '0', opacity: '0' }, 'aria-hidden': 'true' });
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  function build() {
    var S = B.S, P = S.parent, st = B.storage;
    var msg = h('div', { class: 'p-msg', role: 'status' });
    function say(t) {
      msg.textContent = t;
      UI.anim(msg, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { dur: 300, fill: 'both' });
    }

    /* الإحصاءات */
    var played = B.catalog.filter(function (c) { return !c.free; }).map(function (c) { return { id: c.id, g: st.game(c.id) }; });
    var fav = played.slice().sort(function (a, b) { return b.g.rounds - a.g.rounds; })[0];
    var sug = played.filter(function (x) { return !B.games[x.id] ? false : true; }).sort(function (a, b) { return a.g.rounds - b.g.rounds; })[0];
    var SM = S.summary, totalS = played.reduce(function (s, x) { return s + x.g.sessions; }, 0);
    var summary = h('section', { class: 'p-sec' }, h('h3', { text: SM.title }),
      h('div', { class: 'p-line', text: SM.sessionsAll + ': ' + UI.num(totalS) + ' — ' + SM.planted + ': ' + UI.num(st.data().garden.length) }),
      h('div', { class: 'p-line', text: SM.favorite + ': ' + (fav && fav.g.rounds ? S.games[fav.id] : SM.none) }),
      h('div', { class: 'p-line', text: SM.suggest + ': ' + (sug ? S.games[sug.id] : SM.none) }));
    var rows = B.catalog.filter(function (c) { return !c.free; }).map(function (c) {
      var g = st.game(c.id), built = !!B.games[c.id];
      return h('div', { class: 'p-row' },
        h('div', { class: 'p-game', text: S.games[c.id] }),
        built
          ? h('div', { class: 'p-nums' },
              h('span', { text: P.sessions + ': ' + UI.num(g.sessions) }),
              h('span', { text: P.rounds + ': ' + UI.num(g.rounds) }),
              h('span', { text: P.level + ': ' + UI.num(g.level) }))
          : h('div', { class: 'p-nums muted', text: P.notBuilt })
      );
    });

    /* آخر ٧ أيام */
    var days = st.lastDays(7);
    var maxR = Math.max.apply(null, days.map(function (d) { return d.rounds; }).concat([1]));
    var chart = h('div', { class: 'p-chart' }, days.map(function (d) {
      var hgt = d.rounds ? Math.max(8, Math.round((d.rounds / maxR) * 72)) : 3;
      return h('div', { class: 'p-day' },
        h('div', { class: 'p-day-n', text: d.rounds ? UI.num(d.rounds) : '' }),
        h('div', { class: 'p-bar', style: { height: hgt + 'px' } }),
        h('div', { class: 'p-day-l', text: P.daysShort[d.date.getDay()] })
      );
    }));

    /* حدّ «وحدي» */
    var limitVal = h('span', { class: 'p-limit-n', text: UI.num(st.data().settings.soloLimit) });
    function setLimit(d) {
      var s = st.data().settings;
      s.soloLimit = Math.max(1, Math.min(9, s.soloLimit + d));
      limitVal.textContent = UI.num(s.soloLimit);
      st.save();
    }
    var minus = h('button', { class: 'p-btn p-step', type: 'button', text: '−', 'aria-label': '−' });
    var plus = h('button', { class: 'p-btn p-step', type: 'button', text: '+', 'aria-label': '+' });
    minus.addEventListener('click', function () { setLimit(-1); });
    plus.addEventListener('click', function () { setLimit(1); });

    var limBtn = h('button', { class: 'p-btn', type: 'button', 'data-act': 'limit-toggle' });
    function refreshLim() { limBtn.textContent = st.data().settings.soloLimitOn ? P.limitOffBtn : P.limitOnBtn; }
    limBtn.addEventListener('click', function () { var s = st.data().settings; s.soloLimitOn = !s.soloLimitOn; st.save(); refreshLim(); });
    refreshLim();
    var openBtn = h('button', { class: 'p-btn', type: 'button', 'data-act': 'open-solo' });
    function refreshOpen() {
      var opened = st.data().lock.soloOpenDate === st.todayKey();
      openBtn.textContent = opened ? P.soloOpened : P.openSolo;
      openBtn.disabled = opened;
    }
    openBtn.addEventListener('click', function () { st.openSoloToday(); refreshOpen(); });
    refreshOpen();

    /* رابط الأسبوع (جسر الروابط): ٠ = حسب المستوى */
    var weekBtns = [P.weeklyAuto].concat(P.connectors).map(function (label, i) {
      var b = h('button', { class: 'p-btn p-week', type: 'button', 'data-week': i, text: label });
      b.addEventListener('click', function () { st.data().settings.weeklyConnector = i; st.save(); refreshWeek(); });
      return b;
    });
    function refreshWeek() {
      var w = st.data().settings.weeklyConnector | 0;
      weekBtns.forEach(function (b, i) { b.classList.toggle('off', i !== w); });
    }
    refreshWeek();

    /* الصوت */
    var soundBtn = h('button', { class: 'p-btn', type: 'button', 'data-act': 'sound' });
    function refreshSound() {
      var on = st.data().settings.soundOn;
      soundBtn.textContent = on ? P.soundOn : P.soundOff;
      soundBtn.classList.toggle('on', on);
    }
    soundBtn.addEventListener('click', function () {
      var s = st.data().settings; s.soundOn = !s.soundOn; st.save(); refreshSound();
      if (s.soundOn) { B.audio.unlock(); B.audio.play('chime'); }
    });
    refreshSound();

    /* النسخ الاحتياطي */
    var copyBtn = h('button', { class: 'p-btn', type: 'button', text: P.copy, 'data-act': 'copy' });
    copyBtn.addEventListener('click', function () {
      copyText(st.exportJSON()).then(function (ok) { say(ok ? P.copied : P.restoreFail); });
    });
    var fileBtn = h('button', { class: 'p-btn', type: 'button', text: P.saveFile, 'data-act': 'save-file' });
    fileBtn.addEventListener('click', function () {
      try {
        var blob = new Blob([st.exportJSON()], { type: 'application/json' });
        var a = h('a', { href: URL.createObjectURL(blob), download: 'bustan-progress.json' });
        document.body.appendChild(a); a.click(); a.remove();
        say(P.copied);
      } catch (e) { say(P.restoreFail); }
    });
    var ta = h('textarea', { class: 'p-ta', placeholder: P.restorePlaceholder, rows: 2, dir: 'ltr' });
    var restoreBtn = h('button', { class: 'p-btn', type: 'button', text: P.restore, 'data-act': 'restore' });
    function afterRestore(ok) {
      say(ok ? P.restored : P.restoreFail);
      if (ok) { ta.value = ''; close(); B.home.show(); }
    }
    restoreBtn.addEventListener('click', function () { afterRestore(st.importJSON(ta.value)); });
    var picker = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    picker.addEventListener('change', function () {
      var f = picker.files && picker.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { afterRestore(st.importJSON(String(rd.result))); };
      rd.onerror = function () { say(P.restoreFail); };
      rd.readAsText(f);
    });
    var restoreFileBtn = h('button', { class: 'p-btn', type: 'button', text: P.restoreFile });
    restoreFileBtn.addEventListener('click', function () { picker.click(); });

    /* إعادة ضبط لعبة (ضغطتان للتأكيد) */
    var resetBtns = B.catalog.filter(function (c) { return !!B.games[c.id]; }).map(function (c) {
      var armed = false, t = null;
      var b = h('button', { class: 'p-btn warn', type: 'button', 'data-reset': c.id, text: P.resetGame + ' — ' + S.games[c.id] });
      b.addEventListener('click', function () {
        if (!armed) {
          armed = true; b.textContent = P.resetConfirm;
          t = setTimeout(function () { armed = false; b.textContent = P.resetGame + ' — ' + S.games[c.id]; }, 4000);
        } else {
          clearTimeout(t); armed = false;
          st.resetGame(c.id);
          b.textContent = P.resetGame + ' — ' + S.games[c.id];
          say(P.resetDone);
        }
      });
      return b;
    });

    /* كتابة الأرقام («أرنوب والأرقام») */
    var arBox = h('section', { class: 'p-sec', 'data-sec': 'arnoob' });
    function drawAr() {
      var A = S.arnoob, D = B.arnoob.data(), d, need = [], big, any = false;
      arBox.innerHTML = ''; arBox.appendChild(h('h3', { text: A.title }));
      var list = [];
      for (d = 0; d < 10; d++) {
        var x = D.digits[d]; if (x.n) any = true; if (B.arnoob.trouble(x) >= 1) need.push(d);
        list.push(h('div', { class: 'p-row' + (B.arnoob.trouble(x) >= 1 ? ' need' : '') }, h('b', { text: UI.num(d) }), h('span', { text: UI.num(x.n) }), h('span', { text: UI.num(x.start) }), h('span', { text: UI.num(x.off) })));
      }
      if (!any) { arBox.appendChild(h('div', { class: 'p-line muted', text: A.empty })); if (!D.houses.some(function (q) { return q.length; })) return; }
      need.sort(function (a, b) { return B.arnoob.trouble(D.digits[b]) - B.arnoob.trouble(D.digits[a]); });
      big = Object.keys(D.big).filter(function (n) { return D.big[n].slip >= D.big[n].n; }).sort(function (a, b) { return D.big[b].slip / D.big[b].n - D.big[a].slip / D.big[a].n; }).slice(0, 8);
      arBox.appendChild(h('div', { class: 'p-line', text: A.need + ': ' + (need.length ? need.map(UI.num).join('، ') : A.none) }));
      if (big.length) arBox.appendChild(h('div', { class: 'p-line', text: A.needBig + ': ' + big.map(UI.num).join('، ') }));
      arBox.appendChild(h('div', { class: 'ab-table' }, h('div', { class: 'ab-th' }, h('span', { text: A.digit }), h('span', { text: A.tries }), h('span', { text: A.start }), h('span', { text: A.off })), list));
      var armed = false, b = h('button', { class: 'p-btn warn', type: 'button', text: A.clear, 'data-act': 'clear-arnoob' });
      b.addEventListener('click', function () {
        if (!armed) { armed = true; b.textContent = P.resetConfirm; setTimeout(function () { armed = false; b.textContent = A.clear; }, 4000); return; }
        B.arnoob.clear(); say(P.resetDone); drawAr();
      });
      arBox.appendChild(b);
    }
    drawAr();

    var galBtn = h('button', { class: 'p-btn warn', type: 'button', text: S.parent.clearGallery, 'data-act': 'clear-gallery' });
    var wipeBtn = h('button', { class: 'p-btn warn', type: 'button', text: S.parent.wipeAll, 'data-act': 'wipe-all' }), wipeArmed = false;
    wipeBtn.addEventListener('click', function () {
      if (!wipeArmed) { wipeArmed = true; wipeBtn.textContent = S.parent.wipeConfirm; return; }
      try { localStorage.removeItem('bustan.progress'); localStorage.removeItem('bustan.arnoob'); } catch (e) { }
      location.reload();
    });
    var galArmed = false;
    galBtn.addEventListener('click', function () {
      if (!galArmed) { galArmed = true; galBtn.textContent = P.resetConfirm; setTimeout(function () { galArmed = false; galBtn.textContent = P.clearGallery; }, 4000); }
      else { B.gallery.clear(); galArmed = false; galBtn.textContent = P.clearGallery; say(P.resetDone); }
    });
    var demoBtn = h('button', { class: 'p-btn', type: 'button', text: P.replayDemo, 'data-act': 'replay-demo' });
    demoBtn.addEventListener('click', function () {
      st.data().demoSeen = {}; st.save(); say(P.replayDemoDone);
    });

    var closeBtn = h('button', { class: 'p-close', type: 'button', 'aria-label': S.buttons.close, text: '✕' });
    closeBtn.addEventListener('click', function () { close(); B.home.show(); });

    var updBtn = h('button', { class: 'p-btn', type: 'button', 'data-act': 'update', text: S.update.now });
    updBtn.addEventListener('click', function () {
      if (B.update && B.update.apply) { updBtn.textContent = S.update.checking; B.update.apply(); } else { say(S.update.latest); }
    });
    var tourBtn = h('button', { class: 'p-btn', type: 'button', 'data-act': 'show-welcome', text: 'شرح المنصة (جولة تعريفية)' });
    tourBtn.addEventListener('click', function () { close(); B.home.welcome(); });
    var more = h('details', { class: 'p-more' }, h('summary', { text: S.more }),
      summary,
      h('section', { class: 'p-sec' }, rows),
      h('section', { class: 'p-sec' }, h('h3', { text: P.lastDays }), chart),
      h('section', { class: 'p-sec' },
        h('h3', { text: P.dailyLimit }),
        limBtn,
        h('div', { class: 'p-limit' }, minus, limitVal, plus),
        h('div', { class: 'p-line', text: P.todaySessions + ': ' + UI.num(st.soloSessionsToday()) }),
        openBtn
      ),
      h('section', { class: 'p-sec' }, h('h3', { text: P.weekly }), h('div', { class: 'p-wrap' }, weekBtns)),
      h('section', { class: 'p-sec' },
        h('h3', { text: P.backup }),
        h('div', { class: 'p-wrap' }, copyBtn, fileBtn),
        ta, h('div', { class: 'p-wrap' }, restoreBtn, restoreFileBtn), picker
      ),
      h('section', { class: 'p-sec' }, demoBtn, galBtn, wipeBtn, resetBtns)
    );
    var body = h('div', { class: 'p-body scrollable' },
      !st.isPersistent() ? h('div', { class: 'p-warn', text: P.storageWarn }) : null,
      timerSection(say),
      pinSection(say),
      h('section', { class: 'p-sec' }, h('h3', { text: P.sound }), soundBtn, h('div', { class: 'p-line muted', text: P.soundNote })),
      h('section', { class: 'p-sec' }, updBtn, h('div', { class: 'p-line muted', text: S.update.version + ': ' + (window.__BUSTAN_VERSION__ ? UI.num(window.__BUSTAN_VERSION__.replace(/\./g, '٫')) : '') })),
      h('section', { class: 'p-sec' }, tourBtn),
      arBox,
      more,
      msg
    );

    return h('div', { class: 'parent-overlay', role: 'dialog' },
      h('div', { class: 'p-card' },
        h('header', { class: 'p-head' }, h('h2', { text: P.title }), closeBtn),
        body
      )
    );
  }

  function open() {
    if (overlay) return;
    var pin = B.storage.data().settings.pin;
    if (pin && !open._ok) { askPin(B.S.pin.enter, function (code) { return hashPin(code).then(function (x) { return x === pin; }); }, function () { open._ok = true; open(); open._ok = false; }); return; }
    overlay = build();
    document.body.appendChild(overlay);
    UI.anim(overlay, [{ opacity: 0 }, { opacity: 1 }], { dur: 260 });
  }
  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    B.storage.save();
  }

  /* نافذة الاقتراحات (من الرئيسية): نص + وسيلة تواصل اختيارية، والإرسال عبر mailto إلى بريد صاحب المشروع */
  var fbOverlay = null;
  function openFeedback() {
    if (fbOverlay) return;
    var F = B.S.feedback;
    var ta = h('textarea', { class: 'p-ta', rows: 5, placeholder: F.text });
    var ct = h('input', { class: 'p-ta', type: 'text', placeholder: F.contact, style: { minHeight: '48px' } });
    var send = h('button', { class: 'p-btn', type: 'button', text: F.send });
    var close = h('button', { class: 'p-close', type: 'button', text: '✕', 'aria-label': B.S.buttons.close });
    function shut() { fbOverlay.remove(); fbOverlay = null; }
    close.addEventListener('click', shut);
    send.addEventListener('click', function () {
      if (!ta.value.trim()) { ta.focus(); return; }
      var to = ''; try { to = atob(B.S.feedbackMail); } catch (e) {}
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(F.subject) +
        '&body=' + encodeURIComponent(ta.value + (ct.value.trim() ? '\n\n' + ct.value.trim() : ''));
    });
    fbOverlay = h('div', { class: 'parent-overlay', role: 'dialog' },
      h('div', { class: 'p-card' },
        h('header', { class: 'p-head' }, h('h2', { text: F.title }), close),
        h('div', { class: 'p-body scrollable' }, h('div', { class: 'p-line', text: F.note }), ta, ct, send)));
    document.body.appendChild(fbOverlay);
  }
  B.feedback = { open: openFeedback };

  /* لوحة الإدارة: كلمة سر (للتنظيم فقط، لا سرّ فيها) ثم أرقام الاستعمال */
  var adOverlay = null;
  function sha(s) { // تجزئة بسيطة كي لا تظهر كلمة السر نصاً في الكود
    return window.crypto && crypto.subtle ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }) : Promise.resolve(s);
  }
  var ADMIN_HASH = 'bd2b80301c06f0463c086066d5d67f1633331da53416d15db5d847c033350fe3';
  function openAdmin() {
    if (adOverlay) return;
    var A = B.S.admin, S = B.S;
    var body = h('div', { class: 'p-body scrollable' });
    var close = h('button', { class: 'p-close', type: 'button', text: '✕', 'aria-label': S.buttons.close });
    close.addEventListener('click', function () { adOverlay.remove(); adOverlay = null; });
    adOverlay = h('div', { class: 'parent-overlay', role: 'dialog' }, h('div', { class: 'p-card' }, h('header', { class: 'p-head' }, h('h2', { text: A.title }), close), body));
    document.body.appendChild(adOverlay);
    var pw = h('input', { class: 'p-ta', type: 'password', placeholder: A.pass, style: { minHeight: '48px' }, inputmode: 'numeric' });
    var go = h('button', { class: 'p-btn', type: 'button', text: A.enter });
    var msg = h('div', { class: 'p-msg' });
    body.appendChild(pw); body.appendChild(go); body.appendChild(msg);
    function stat(label, n) { return h('div', { class: 'p-row' }, h('div', { class: 'p-game', text: label }), h('div', { class: 'p-nums', text: UI.num(n || 0) })); }
    function show(key) {
      body.innerHTML = '';
      if (!B.stats.enabled()) { body.appendChild(h('div', { class: 'p-warn', text: A.off })); return; }
      var sTab = h('button', { class: 'p-btn p-chip on', type: 'button', text: A.tabStats }), cTab = h('button', { class: 'p-btn p-chip', type: 'button', text: A.tabControl });
      var statsBox = h('div'), ctrlBox = h('div', { style: { display: 'none' } });
      sTab.addEventListener('click', function () { statsBox.style.display = ''; ctrlBox.style.display = 'none'; sTab.classList.add('on'); cTab.classList.remove('on'); });
      cTab.addEventListener('click', function () { statsBox.style.display = 'none'; ctrlBox.style.display = ''; cTab.classList.add('on'); sTab.classList.remove('on'); });
      body.appendChild(h('div', { class: 'p-wrap' }, sTab, cTab)); body.appendChild(statsBox); body.appendChild(ctrlBox);

      /* ═══ الإحصاءات بالتواريخ ═══ */
      var data = null, out = h('div', { class: 'p-sec' }), nowK = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
      function addDays(k, n) { var p = k.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
      var fromI = h('input', { class: 'p-ta', type: 'date', style: { minHeight: '48px' } }), toI = h('input', { class: 'p-ta', type: 'date', style: { minHeight: '48px' } });
      toI.value = nowK(); fromI.value = addDays(nowK(), -6);
      function render(all) {
        out.innerHTML = '';
        if (!data) return;
        var from = fromI.value, to = toI.value, tot = { open: 0, nw: 0, pl: 0 }, plays = {}, dones = {}, rows = [];
        if (all) {
          var ev = data.events || {}, dv = data.devices || {}; tot = { open: ev.open || 0, nw: dv['new'] || 0, pl: dv.player || 0 }; plays = data.play || {}; dones = data.done || {};
        } else {
          Object.keys(data.days || {}).sort().reverse().forEach(function (k) {
            if (k < from || k > to) return;
            var d = data.days[k], ev2 = d.events || {}, dv2 = d.devices || {};
            tot.open += ev2.open || 0; tot.nw += dv2['new'] || 0; tot.pl += dv2.player || 0;
            Object.keys(d.play || {}).forEach(function (g) { plays[g] = (plays[g] || 0) + d.play[g]; });
            Object.keys(d.done || {}).forEach(function (g) { dones[g] = (dones[g] || 0) + d.done[g]; });
            rows.push([k, ev2.open || 0, dv2['new'] || 0, dv2.player || 0]);
          });
          out.appendChild(h('div', { class: 'p-line muted', text: UI.num(from) + ' ← ' + UI.num(to) }));
        }
        out.appendChild(stat(A.visitors, tot.nw)); out.appendChild(stat(A.players, tot.pl)); out.appendChild(stat(A.opens, tot.open));
        if (rows.length) {
          out.appendChild(h('h3', { text: A.daily }));
          rows.forEach(function (r) { out.appendChild(h('div', { class: 'p-row' }, h('div', { class: 'p-game', text: UI.num(r[0]) }), h('div', { class: 'p-nums' }, h('span', { text: A.opens + ': ' + UI.num(r[1]) }), h('span', { text: A.visitors + ': ' + UI.num(r[2]) }), h('span', { text: A.players + ': ' + UI.num(r[3]) })))); });
        }
        out.appendChild(h('h3', { text: A.games }));
        B.catalog.forEach(function (c) {
          if (!(plays[c.id] || dones[c.id])) return;
          out.appendChild(h('div', { class: 'p-row' }, h('div', { class: 'p-game', text: S.games[c.id] }),
            h('div', { class: 'p-nums' }, h('span', { text: A.started + ': ' + UI.num(plays[c.id] || 0) }), c.free ? null : h('span', { text: A.finished + ': ' + UI.num(dones[c.id] || 0) }))));
        });
        if (!all) out.appendChild(h('div', { class: 'p-line muted', text: A.dailyNote }));
      }
      function load(then) { out.innerHTML = ''; B.stats.read().then(function (d) { data = d || {}; then(); }).catch(function () { out.appendChild(h('div', { class: 'p-warn', text: A.fail })); }); }
      function chip(label, fn) { var b2 = h('button', { class: 'p-btn p-chip', type: 'button', text: label }); b2.addEventListener('click', function () { fn(); }); return b2; }
      var chips = h('div', { class: 'p-wrap' },
        chip(A.today, function () { fromI.value = toI.value = nowK(); render(false); }),
        chip(A.d7, function () { toI.value = nowK(); fromI.value = addDays(nowK(), -6); render(false); }),
        chip(A.d30, function () { toI.value = nowK(); fromI.value = addDays(nowK(), -29); render(false); }),
        chip(A.all, function () { render(true); }));
      var showB = h('button', { class: 'p-btn', type: 'button', text: A.show }); showB.addEventListener('click', function () { render(false); });
      var rf = h('button', { class: 'p-btn', type: 'button', text: A.refresh }); rf.addEventListener('click', function () { load(function () { render(false); }); });
      statsBox.appendChild(chips);
      statsBox.appendChild(h('div', { class: 'p-line', text: A.from })); statsBox.appendChild(fromI);
      statsBox.appendChild(h('div', { class: 'p-line', text: A.to })); statsBox.appendChild(toI);
      statsBox.appendChild(h('div', { class: 'p-wrap' }, showB, rf)); statsBox.appendChild(out);
      load(function () { render(false); });

      /* ═══ التحكم بالمنصة عن بعد ═══ */
      var cfg = { off: B.config.off, msg: B.config.msg, hidden: Object.assign({}, B.config.hidden) };
      var offBtn = h('button', { class: 'p-btn', type: 'button' }), msgI = h('input', { class: 'p-ta', type: 'text', placeholder: A.msgPh, style: { minHeight: '48px' } });
      msgI.value = cfg.msg || '';
      function paintOff() { offBtn.textContent = A.platform + ': ' + (cfg.off ? A.platformOffT : A.platformOn); offBtn.classList.toggle('warn', !!cfg.off); }
      offBtn.addEventListener('click', function () { cfg.off = !cfg.off; paintOff(); });
      var list = h('div'), savedMsg = h('div', { class: 'p-msg' });
      function gameRow(id, label) {
        var b3 = h('button', { class: 'p-btn p-chip', type: 'button', 'data-gid': id });
        function paint() { var hid = !!cfg.hidden[id]; b3.textContent = hid ? A.gamesHidden : A.gamesShown; b3.classList.toggle('on', !hid); b3.classList.toggle('warn', hid); }
        b3.addEventListener('click', function () { if (cfg.hidden[id]) delete cfg.hidden[id]; else cfg.hidden[id] = true; paint(); });
        paint();
        return h('div', { class: 'p-row' }, h('div', { class: 'p-game', text: label }), b3);
      }
      B.catalog.forEach(function (c) { if (!c.hidden) list.appendChild(gameRow(c.id, S.games[c.id])); });
      list.appendChild(gameRow('stories', A.storiesTab));
      var saveB = h('button', { class: 'p-btn', type: 'button', text: A.save });
      saveB.addEventListener('click', function () {
        cfg.msg = msgI.value.trim();
        B.config.save(cfg, key).then(function () { B.config._set(cfg); try { localStorage.setItem('bustan.config', JSON.stringify(cfg)); } catch (e) {} savedMsg.textContent = A.saved; }).catch(function () { savedMsg.textContent = A.saveFail; });
      });
      ctrlBox.appendChild(h('div', { class: 'p-line muted', text: A.ctrlNote })); ctrlBox.appendChild(offBtn); ctrlBox.appendChild(msgI); ctrlBox.appendChild(list); ctrlBox.appendChild(saveB); ctrlBox.appendChild(savedMsg);
      paintOff();
      B.config.readRemote().then(function (rc) { cfg.off = !!rc.off; cfg.msg = rc.msg || ''; cfg.hidden = rc.hidden || {}; msgI.value = cfg.msg; paintOff(); list.innerHTML = ''; B.catalog.forEach(function (c) { if (!c.hidden) list.appendChild(gameRow(c.id, S.games[c.id])); }); list.appendChild(gameRow('stories', A.storiesTab)); }).catch(function () {});
    }
    go.addEventListener('click', function () {
      sha(pw.value).then(function (x) { if (x === ADMIN_HASH) show(pw.value); else msg.textContent = A.bad; });
    });
  }
  B.admin = { open: openAdmin };


  /* ═════════ كلمة مرور الوالدين + لوحة أرقام ═════════ */
  function hashPin(code) { return sha('bustan-parent:' + code); }
  /* لوحة أرقام كبيرة: check(code) تُرجع وعداً بـ true/false؛ عند الصحة onOk(code) */
  function askPin(title, check, onOk, onCancel) {
    var P = B.S.pin, code = '';
    var dots = h('div', { class: 'pin-dots' }, [0, 1, 2, 3].map(function () { return h('i'); }));
    var note = h('div', { class: 'pin-note', text: '' });
    var lay = h('div', { class: 'pin-overlay', role: 'dialog' });
    function paint() { dots.childNodes.forEach(function (d, i) { d.className = i < code.length ? 'on' : ''; }); }
    function shut(ok) { lay.remove(); if (ok !== true && onCancel) onCancel(); }
    function press(d) {
      if (code.length >= 4) return;
      code += d; paint(); if (B.audio) B.audio.play('pick');
      if (code.length === 4) {
        Promise.resolve(check(code)).then(function (ok) {
          if (ok) { var c = code; shut(true); onOk(c); }
          else { note.textContent = P.bad; UI.anim(dots, [{ transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(0)' }], { dur: 350 }); code = ''; setTimeout(paint, 250); }
        });
      }
    }
    var keys = h('div', { class: 'pin-keys' });
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { var b = h('button', { class: 'pin-key', type: 'button', text: UI.num(n) }); b.addEventListener('click', function () { press(String(n)); }); keys.appendChild(b); });
    var del = h('button', { class: 'pin-key alt', type: 'button', text: '⌫', 'aria-label': 'حذف' }); del.addEventListener('click', function () { code = code.slice(0, -1); paint(); });
    var zero = h('button', { class: 'pin-key', type: 'button', text: UI.num(0) }); zero.addEventListener('click', function () { press('0'); });
    var x = h('button', { class: 'pin-key alt', type: 'button', text: '✕', 'aria-label': B.S.buttons.close }); x.addEventListener('click', function () { shut(false); });
    keys.appendChild(x); keys.appendChild(zero); keys.appendChild(del);
    lay.appendChild(h('div', { class: 'pin-card' }, h('h2', { text: title }), dots, note, keys));
    document.body.appendChild(lay);
    UI.anim(lay.firstChild, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { dur: 250 });
  }

  function pinSection(say) {
    var P = B.S.pin, st = B.storage, sec = h('section', { class: 'p-sec' }, h('h3', { text: P.title })), line = h('div', { class: 'p-line muted', text: P.note }), box = h('div', { class: 'p-wrap' });
    function paint() {
      box.innerHTML = '';
      var has = !!st.data().settings.pin;
      line.textContent = has ? P.isSet + ' — ' + P.forgot : P.note;
      function setNew() {
        askPin(P.newOne, function () { return true; }, function (c1) {
          askPin(P.again, function (c2) { return c2 === c1; }, function () {
            hashPin(c1).then(function (hx) { st.data().settings.pin = hx; st.save(); say(P.saved); paint(); });
          });
        });
      }
      var b1 = h('button', { class: 'p-btn', type: 'button', 'data-act': 'pin-set', text: has ? P.change : P.set }); b1.addEventListener('click', setNew); box.appendChild(b1);
      if (has) { var b2 = h('button', { class: 'p-btn warn', type: 'button', 'data-act': 'pin-remove', text: P.remove }); b2.addEventListener('click', function () { st.data().settings.pin = ''; st.save(); say(P.removed); paint(); }); box.appendChild(b2); }
    }
    paint(); sec.appendChild(line); sec.appendChild(box);
    return sec;
  }

  /* ═════════ مؤقّت وقت اللعب ═════════ */
  var restLay = null, tickN = 0, warned = false;
  function tkey() { return B.storage.todayKey(); }
  function tdata() {
    var d = B.storage.data(); d.timer = d.timer || { date: '', usedMs: 0, extraMs: 0, locked: false };
    if (d.timer.date !== tkey()) { d.timer.date = tkey(); d.timer.usedMs = 0; d.timer.extraMs = 0; d.timer.locked = false; warned = false; }
    return d.timer;
  }
  function leftMs() { var s = B.storage.data().settings, T = tdata(); return s.timerMin ? s.timerMin * 60000 + T.extraMs - T.usedMs : Infinity; }
  function toast(txt) {
    var t = h('div', { class: 'timer-toast', text: txt }); document.body.appendChild(t);
    UI.anim(t, [{ opacity: 0, transform: 'translate(-50%,20px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { dur: 350, fill: 'forwards' });
    setTimeout(function () { t.remove(); }, 5000);
  }
  function showRest() {
    if (restLay) return;
    var Tm = B.S.timer, T = B.storage.data().timer;
    if (B.free && B.session && B.session.pause) { try { B.session.pause(); } catch (e) {} }
    var bearSleep = h('div', { class: 'rest-bear', html: B.art.animal('bear', { sleep: true }) });
    var zone = h('div', { class: 'rest-zone' });
    restLay = h('div', { class: 'rest-overlay', role: 'dialog' }, h('div', { class: 'rest-card' }, bearSleep, h('h2', { text: Tm.restTitle }), h('p', { text: Tm.restText }), zone));
    document.body.appendChild(restLay);
    function parentFlow() {
      var pin = B.storage.data().settings.pin;
      function choices() {
        zone.innerHTML = '';
        [[10, Tm.more10], [15, Tm.more15], [30, Tm.more30]].forEach(function (x) {
          var b = h('button', { class: 'rest-btn', type: 'button', text: x[1] }); b.addEventListener('click', function () { extend(x[0]); }); zone.appendChild(b);
        });
        var f = h('button', { class: 'rest-btn alt', type: 'button', text: Tm.fresh2 }); f.addEventListener('click', function () { fresh(); }); zone.appendChild(f);
      }
      if (pin) { askPin(B.S.pin.enter, function (c) { return hashPin(c).then(function (x) { return x === pin; }); }, choices, home); return; }   // الإغلاق بـ ✕ يُبقي زر «للوالدين» ليُفتح لوحة الرمز ثانيةً
      // بلا كلمة مرور: ضغط مطوّل ٣ ثوانٍ
      zone.innerHTML = '';
      var hold = h('button', { class: 'rest-btn hold', type: 'button' }, h('b', { text: Tm.holdNote }), h('i', { class: 'pb-fill' }));
      var tm = null;
      // بوّابة الكبار: ضغط مطوّل ثم مسألة ضرب عشوائية (لا يحلّها طفل دون الثامنة غالبًا)؛ الخطأ يعيد من البداية بهدوء
      function gate() {
        var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), ans = a * b, opts = [ans];
        while (opts.length < 4) { var w = ans + (Math.floor(Math.random() * 9) - 4) * (Math.random() < .5 ? 1 : 2); if (w > 0 && opts.indexOf(w) < 0) opts.push(w); }
        opts.sort(function () { return Math.random() - .5; });
        zone.innerHTML = '';
        zone.appendChild(h('p', { class: 'rest-q', text: Tm.gateQ + ' ' + UI.num(a) + ' × ' + UI.num(b) + '؟' }));
        var row = h('div', { class: 'rest-opts' });
        opts.forEach(function (o) {
          var bt = h('button', { class: 'rest-btn', type: 'button', text: UI.num(o) });
          bt.addEventListener('click', function () { if (o === ans) choices(); else parentFlow(); });
          row.appendChild(bt);
        });
        zone.appendChild(row);
      }
      hold.addEventListener('pointerdown', function () { hold.classList.add('holding'); tm = setTimeout(gate, 3000); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { hold.addEventListener(ev, function () { clearTimeout(tm); hold.classList.remove('holding'); }); });
      zone.innerHTML = ''; zone.appendChild(hold);
    }
    var pb = h('button', { class: 'rest-btn', type: 'button', text: Tm.parentBtn }); pb.addEventListener('click', parentFlow);
    function home() { zone.innerHTML = ''; zone.appendChild(pb); }
    home();
  }
  function hideRest() { if (restLay) { restLay.remove(); restLay = null; } if (B.session && B.session.resume) { try { B.session.resume(); } catch (e) {} } }
  function extend(min) { var T = tdata(); T.extraMs += min * 60000; T.locked = false; warned = false; B.storage.save(); hideRest(); }
  function fresh() { var T = tdata(); T.usedMs = 0; T.extraMs = 0; T.locked = false; warned = false; B.storage.save(); hideRest(); }
  var graceAt = null, graceRounds = 0;
  function roundsTotal() { var g = B.storage.data().games || {}, n = 0; for (var k in g) n += (g[k] && g[k].rounds) | 0; return n; }
  function tick() {
    var s = B.storage.data().settings, T = tdata();
    if (!s.timerMin) { if (T.locked) { T.locked = false; hideRest(); } return; }
    if (T.locked) { showRest(); return; }
    if (document.hidden || overlay) return;
    T.usedMs += 1000;
    if (++tickN % 5 === 0) B.storage.save();
    var left = leftMs();
    if (left <= 60000 && !warned && s.timerMin >= 3) { warned = true; toast(B.S.timer.warn); }
    if (left <= 0) {
      /* مهلة لطيفة: إن كان الطفل وسط جولة ننتظر حتى تكتمل (حتى دقيقة ونصف) ثم شاشة الراحة */
      var act = B.session && B.session.active && B.session.active(), rounds = roundsTotal();
      if (act && !act.free && !act.ending) {
        if (graceAt == null) { graceAt = Date.now(); graceRounds = rounds; }
        if (rounds === graceRounds && Date.now() - graceAt < 90000) return;
      }
      graceAt = null; T.locked = true; B.storage.save(); showRest();
    }
  }
  function timerSection(say) {
    var Tm = B.S.timer, st = B.storage, sec = h('section', { class: 'p-sec' }, h('h3', { text: Tm.title })), wrap = h('div', { class: 'p-wrap' }), status = h('div', { class: 'p-line', text: '' });
    var VALS = [0, 10, 15, 20, 30, 45, 60];
    function paint() {
      var cur = st.data().settings.timerMin | 0;
      wrap.innerHTML = '';
      VALS.forEach(function (v) {
        var b = h('button', { class: 'p-btn p-chip' + (v === cur ? ' on' : ''), type: 'button', 'data-timer': v, text: v ? UI.num(v) + ' ' + Tm.min : Tm.off });
        b.addEventListener('click', function () {
          var s = st.data().settings; s.timerMin = v; var T = tdata(); T.usedMs = 0; T.extraMs = 0; T.locked = false; warned = false; st.save(); paint();
        });
        wrap.appendChild(b);
      });
      var L = leftMs();
      status.textContent = cur ? Tm.left + ': ' + UI.num(Math.max(0, Math.ceil(L / 60000))) + ' ' + Tm.min : Tm.none;
    }
    var fr = h('button', { class: 'p-btn', type: 'button', 'data-act': 'timer-fresh', text: Tm.fresh }); fr.addEventListener('click', function () { fresh(); paint(); });
    paint(); sec.appendChild(wrap); sec.appendChild(status); sec.appendChild(fr);
    return sec;
  }
  B.timer = { start: function () { setInterval(tick, 1000); if (B.storage.data().settings.timerMin && tdata().locked) showRest(); }, left: leftMs, _tick: tick, _rest: function () { return !!restLay; } };

  B.parent = { open: open, close: close, isOpen: function () { return !!overlay; } };
})();
