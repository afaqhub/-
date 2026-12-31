/* نطق عربي قصير بصوت الجهاز نفسه (لا ملفات ولا إنترنت في الأصل). طلبه ولي الأمر للأرقام وحدها،
   فلا يُستعمل إلا في «أرنوب والأرقام». إن لم يكن في الجهاز صوت عربي سكت، والمكتوب والعدّ يكفيان.
   B.say(نص) يعيد وعداً ينتهي بانتهاء الكلام (أو فوراً إن تعذّر). */
(function () {
  'use strict';
  var B = (window.Bustan = window.Bustan || {}), syn = window.speechSynthesis, cur = null;
  function voices() { try { return syn.getVoices() || []; } catch (e) { return []; } }
  function arabic() {
    var a = voices().filter(function (v) { return /^ar\b/i.test((v.lang || '').replace('_', '-')); });
    function rank(v) { return (v.localService ? 4 : 0) + (/enhanced|premium|محسّن/i.test(v.name) ? 2 : 0) + (/^ar-(SA|001)/i.test(v.lang.replace('_', '-')) ? 1 : 0); }
    return a.sort(function (x, y) { return rank(y) - rank(x); })[0] || null;
  }
  function stop() { var c = cur; cur = null; if (c) { try { syn.cancel(); } catch (e) { } c(); } }
  function say(text, rate) {
    stop();
    if (!syn || !window.SpeechSynthesisUtterance || !text || !B.storage.data().settings.soundOn) return Promise.resolve(false);
    var v = arabic(); if (!v && voices().length) return Promise.resolve(false); // أصوات غير عربية فقط: السكوت أولى من نطق أعجمي
    return new Promise(function (res) {
      var u = new SpeechSynthesisUtterance(text), t;
      function end() { clearTimeout(t); if (cur === end) cur = null; res(true); }
      cur = end; u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = rate || .8; u.onend = u.onerror = end;
      t = setTimeout(end, 1200 + text.length * 130); // بعض الأجهزة لا تُعلم بانتهاء الكلام
      say._u = u; // مرجع باقٍ كي لا يُحذف الكلام قبل تمامه في بعض المتصفحات
      try { syn.speak(u); } catch (e) { end(); }
    });
  }
  say.stop = stop; say.ready = function () { return !!(syn && arabic()); };
  if (syn) voices(); // يبدأ تحميل قائمة الأصوات
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  B.say = say;
})();
