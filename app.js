/* Future Doctors — app.js | آخر تحديث: ديسمبر 2026
   منطق مشترك خفيف: نموذج الحجز (توليد رسالة تيليجرام محلياً فقط،
   بلا إرسال وبلا تخزين بيانات). أدوات tools.html لها سكربت خاص بها. */
(function () {
  'use strict';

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
})();
