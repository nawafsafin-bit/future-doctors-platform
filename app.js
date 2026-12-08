/* Future Doctors — app.js | آخر تحديث: ديسمبر 2026
   منطق مشترك خفيف، وكل شيء محلي في المتصفح فقط:
   - نموذج الحجز: توليد رسالة تيليجرام + حفظ نسخة محلية تظهر في لوحة المالك (admin.html).
   - عدّادات استخدام محلية (زيارات الصفحات والأدوات) للوحة المالك.
   - نموذجا الانضمام كمرشد والاستشارة المجانية: حفظ محلي + رسالة تيليجرام.
   لا يُرسل أي بيان إلى أي خادم. */
(function () {
  'use strict';

  /* عدّاد عام: fdCount('fd-usage-quiz') يزيد العدّاد المحلي */
  window.fdCount = function (key) {
    try {
      var n = parseInt(localStorage.getItem(key) || '0', 10) || 0;
      localStorage.setItem(key, String(n + 1));
    } catch (e) { /* التخزين المحلي غير متاح — تجاهل بصمت */ }
  };
  window.fdGetCount = function (key) {
    try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
  };
  function fdLoad(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; }
  }
  function fdSave(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); return true; } catch (e) { return false; }
  }
  window.fdLoadList = fdLoad;
  window.fdSaveList = fdSave;

  /* عدّاد زيارات الصفحة الحالية (مرة لكل تحميل صفحة) */
  try {
    var page = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
    window.fdCount('fd-visits-total');
    window.fdCount('fd-visits-' + page);
  } catch (e) {}

  /* توليد رسالة الحجز من نموذج services.html */
  window.buildBooking = function () {
    var name = (document.getElementById('bk-name') || {}).value || '';
    var stage = (document.getElementById('bk-stage') || {}).value || '';
    var country = (document.getElementById('bk-country') || {}).value || '';
    var service = (document.getElementById('bk-service') || {}).value || '';
    var notes = (document.getElementById('bk-notes') || {}).value || '';
    if (!name.trim()) {
      alert('من فضلك اكتب اسمك أولاً حتى نعرف من يراسلنا.');
      return;
    }
    var lines = [
      'مرحباً، أريد حجز خدمة في Future Doctors:',
      'الاسم: ' + name.trim(),
      'المرحلة: ' + stage,
      'الدولة المستهدفة: ' + country,
      'الخدمة: ' + service
    ];
    if (notes.trim()) lines.push('ملاحظة: ' + notes.trim());
    lines.push('— أُرسلت من موقع Future Doctors');
    var msg = lines.join('\n');
    var out = document.getElementById('booking-out');
    if (out) { out.textContent = msg; out.style.display = 'block'; }
    var tg = document.getElementById('booking-tg');
    if (tg) {
      tg.href = 'https://t.me/Medical_194_bot?text=' + encodeURIComponent(msg);
      tg.style.display = 'inline-block';
    }
    /* نسخة محلية في لوحة المالك — تُحفظ على جهاز المالك فقط عند فتحه اللوحة من نفس المتصفح */
    var list = fdLoad('fd-bookings');
    list.unshift({ id: 'B' + Date.now(), date: new Date().toISOString(), name: name.trim(), stage: stage, country: country, service: service, notes: notes.trim(), status: 'جديد' });
    fdSave('fd-bookings', list);
    window.fdCount('fd-usage-booking');
  };

  /* نسخ رسالة الحجز */
  window.copyBooking = function () {
    var out = document.getElementById('booking-out');
    if (!out || !out.textContent.trim()) {
      alert('ولّد رسالة الحجز أولاً بالضغط على زر "توليد رسالة الحجز".');
      return;
    }
    var done = function () { alert('تم نسخ الرسالة — الصقها في محادثة البوت على تيليجرام.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out.textContent).then(done, function () { fallbackCopy(out.textContent, done); });
    } else {
      fallbackCopy(out.textContent, done);
    }
  };

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { alert('تعذّر النسخ التلقائي — انسخ الرسالة يدوياً من المربع أعلاه.'); }
    document.body.removeChild(ta);
  }

  /* نموذج الانضمام كمرشد — حفظ محلي + رسالة تيليجرام */
  window.saveMentorApplication = function () {
    var name = (document.getElementById('mt-name') || {}).value || '';
    var country = (document.getElementById('mt-country') || {}).value || '';
    var exp = (document.getElementById('mt-exp') || {}).value || '';
    var handle = (document.getElementById('mt-handle') || {}).value || '';
    if (!name.trim()) { alert('من فضلك اكتب اسمك أولاً.'); return; }
    if (!exp.trim()) { alert('من فضلك اكتب نبذة قصيرة عن تجربتك.'); return; }
    var list = fdLoad('fd-mentors');
    list.unshift({ id: 'M' + Date.now(), date: new Date().toISOString(), name: name.trim(), country: country, exp: exp.trim(), handle: handle.trim(), status: 'جديد' });
    fdSave('fd-mentors', list);
    var msg = 'مرحباً، أريد الانضمام كمرشد في Future Doctors:\nالاسم: ' + name.trim() + '\nالدولة التي أعمل بها: ' + country + '\nتجربتي: ' + exp.trim() + (handle.trim() ? '\nمعرّفي على تيليجرام: ' + handle.trim() : '') + '\n— أُرسلت من موقع Future Doctors';
    var out = document.getElementById('mentor-out');
    if (out) { out.textContent = 'تم تسجيل طلبك محلياً. أرسله لنا أيضاً عبر تيليجرام ليصلنا فعلاً — النموذج وحده لا يرسل البيانات لأي خادم.'; out.style.display = 'block'; }
    var tg = document.getElementById('mentor-tg');
    if (tg) { tg.href = 'https://t.me/Medical_194_bot?text=' + encodeURIComponent(msg); tg.style.display = 'inline-block'; }
  };

  /* نموذج الاستشارة المجانية القصيرة — حفظ محلي + رسالة تيليجرام */
  window.saveFreeConsult = function () {
    var name = (document.getElementById('fc-name') || {}).value || '';
    var stage = (document.getElementById('fc-stage') || {}).value || '';
    var q = (document.getElementById('fc-q') || {}).value || '';
    if (!name.trim()) { alert('من فضلك اكتب اسمك أولاً.'); return; }
    if (!q.trim()) { alert('من فضلك اكتب سؤالك.'); return; }
    var list = fdLoad('fd-inquiries');
    list.unshift({ id: 'Q' + Date.now(), date: new Date().toISOString(), name: name.trim(), stage: stage, question: q.trim(), status: 'جديد' });
    fdSave('fd-inquiries', list);
    var msg = 'مرحباً، أريد استشارة مجانية قصيرة في Future Doctors:\nالاسم: ' + name.trim() + '\nالمرحلة: ' + stage + '\nسؤالي: ' + q.trim() + '\n— أُرسلت من موقع Future Doctors';
    var out = document.getElementById('fc-out');
    if (out) { out.textContent = 'تم تسجيل طلبك محلياً. أرسله لنا أيضاً عبر تيليجرام ليصلنا فعلاً — النموذج وحده لا يرسل البيانات لأي خادم، وسنرد خلال أيام عمل قليلة.'; out.style.display = 'block'; }
    var tg = document.getElementById('fc-tg');
    if (tg) { tg.href = 'https://t.me/Medical_194_bot?text=' + encodeURIComponent(msg); tg.style.display = 'inline-block'; }
  };

  /* نموذج طلب إعلان أو شراكة (advertise.html) — رسالة تيليجرام فقط، بلا إرسال لخادم */
  window.buildAdRequest = function () {
    var name = (document.getElementById('ad-name') || {}).value || '';
    var type = (document.getElementById('ad-type') || {}).value || '';
    var place = (document.getElementById('ad-place') || {}).value || '';
    var msg = (document.getElementById('ad-msg') || {}).value || '';
    if (!name.trim()) { alert('من فضلك اكتب اسم الجهة أو الشخص أولاً.'); return; }
    var lines = [
      'مرحباً، أريد تقديم طلب في Future Doctors:',
      'الجهة / الاسم: ' + name.trim(),
      'نوع الطلب: ' + type,
      'الموضع / المجال: ' + place
    ];
    if (msg.trim()) lines.push('نبذة: ' + msg.trim());
    lines.push('— أُرسلت من صفحة "أعلن معنا" في موقع Future Doctors');
    var text = lines.join('\n');
    var out = document.getElementById('ad-out');
    if (out) { out.textContent = text; out.style.display = 'block'; }
    var tg = document.getElementById('ad-tg');
    if (tg) { tg.href = 'https://t.me/Medical_194_bot?text=' + encodeURIComponent(text); tg.style.display = 'inline-block'; }
    window.fdCount('fd-usage-ad');
  };
})();
