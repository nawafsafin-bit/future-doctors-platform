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


  /* نموذج طلب التدريس (teach.html) — حفظ محلي + رسالة تيليجرام */
  window.saveTeachApplication = function () {
    var name = (document.getElementById('tc-name') || {}).value || '';
    var topic = (document.getElementById('tc-topic') || {}).value || '';
    var aud = (document.getElementById('tc-aud') || {}).value || '';
    var exp = (document.getElementById('tc-exp') || {}).value || '';
    if (!name.trim()) { alert('من فضلك اكتب اسمك أولاً.'); return; }
    if (!topic.trim()) { alert('من فضلك اكتب موضوع الكورس المقترح.'); return; }
    var list = fdLoad('fd-teach');
    list.unshift({ id: 'T' + Date.now(), date: new Date().toISOString(), name: name.trim(), topic: topic.trim(), aud: aud, exp: exp.trim(), status: 'جديد' });
    fdSave('fd-teach', list);
    var msg = 'مرحباً، أريد التدريس على منصة Future Doctors:\nالاسم: ' + name.trim() + '\nموضوع الكورس: ' + topic.trim() + '\nلمن الكورس: ' + aud + '\nخبرتي في التدريس: ' + exp.trim() + '\n— أُرسلت من موقع Future Doctors';
    var out = document.getElementById('tc-out');
    if (out) { out.textContent = 'تم تسجيل طلبك محلياً. أرسله لنا أيضاً عبر تيليجرام ليصلنا فعلاً — النموذج وحده لا يرسل البيانات لأي خادم.'; out.style.display = 'block'; }
    var tg = document.getElementById('tc-tg');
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

/* ===== Site search (v4) — client-side index: pages + Cairo modules ===== */
(function () {
  'use strict';
  var FD_INDEX = window.FD_INDEX = [{"t":"الرئيسية | Future Doctors","u":"index.html","d":"من قبل الطب إلى الزمالة — قبول، دراسة، مسارات","k":"home رئيسية قبول طب admission medicine study pathways"},{"t":"من نحن | Future Doctors","u":"about.html","d":"من نحن والمجتمع منذ 2021","k":"about من نحن مجتمع about community mentors"},{"t":"المسارات والدول","u":"pathways.html","d":"بريطانيا، ألمانيا، أمريكا، الخليج، أيرلندا، كندا، أستراليا","k":"pathways PLAB USMLE FSP SMLE MCCQE AMC PRES مسارات دول pathways countries licensing"},{"t":"مكتبة المواد — منهج قصر العيني","u":"library.html","d":"31 موديولاً من السنة الأولى حتى الخامسة","k":"library مكتبة مواد موديولات قصر العيني Cairo modules anatomy modules cairo"},{"t":"البوت والمكتبة","u":"bot.html","d":"أوامر البوت وكيف تبحث عن مادة","k":"bot بوت تيليجرام search modules bot telegram"},{"t":"قنواتنا","u":"channels.html","d":"بوت تيليجرام، القناة الرئيسية، مجموعات الدفعات 196–200","k":"channels قنوات دفعات تيليجرام يوتيوب channels youtube batches"},{"t":"الأدوات المجانية","u":"tools.html","d":"اختبار المسار، حاسبة التكلفة، قائمة تحقق، بنك أسئلة، مخطط زمني","k":"tools أدوات اختبار حاسبة quiz calculator quiz calculator checklist timeline"},{"t":"الكورسات التعليمية","u":"courses.html","d":"بحث علمي، أخلاقيات، BLS، ACLS، OSCE، إنجليزية طبية","k":"courses كورسات BLS ACLS OSCE research courses research ethics osce"},{"t":"الأدلة العملية","u":"guides.html","d":"10 أدلة من اختيار الجامعة حتى عقد العمل","k":"guides أدلة جامعة سكن بحث إنجليزية guides university housing gulf"},{"t":"الخدمات والأسعار","u":"services.html","d":"باقة القبول $300–600، عضوية 3,200 جنيه/سنة، باقة مسار $400–900","k":"services أسعار باقات قبول عضوية prices admission pathway membership prices"},{"t":"الأسئلة الشائعة","u":"faq.html","d":"الأسئلة الشائعة بالإنجليزية مع شرح عربي مختصر","k":"faq أسئلة شائعة PLAB UKMLA SMLE questions questions admission exams"},{"t":"مسرد المصطلحات","u":"glossary.html","d":"PLAB وUKMLA وUSMLE وFSP وSMLE وغيرها","k":"glossary مسرد مصطلحات PLAB USMLE glossary terms exams"},{"t":"أعلن معنا والشراكات","u":"advertise.html","d":"مساحات إعلانية وشراكات باتفاق مكتوب","k":"advertise إعلان شراكة ads advertise partnership ads"},{"t":"Home | Future Doctors","u":"en/index.html","d":"From before medicine to fellowship — in English","k":"home english home english"},{"t":"Frequently Asked Questions | Future Doctors","u":"en/faq.html","d":"Frequently asked questions in English","k":"faq english questions faq english questions"},{"t":"سنة 1 | ISK-101 البنية الطبيعية لجسم الإنسان","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | ISK-101 البنية الطبيعية لجسم الإنسان تشريح anatomy هستولوجي histology أجنة embryology brachial plexus أعصاب طرفية"},{"t":"سنة 1 | INT-102 مدخل إلى العلوم الطبية الحيوية","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | INT-102 مدخل إلى العلوم الطبية الحيوية كيمياء حيوية biochemistry فسيولوجي physiology كربوهيدرات carbohydrate دهون lipid"},{"t":"سنة 1 | BMS-103 العلوم الطبية الحيوية والجهاز العضلي الهيكلي","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | BMS-103 العلوم الطبية الحيوية والجهاز العضلي الهيكلي عضلي هيكلي musculoskeletal عظام مفصل عضلة هيكل عظمي كسور fracture"},{"t":"سنة 1 | CPS-104 الجهاز القلبي التنفسي","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | CPS-104 الجهاز القلبي التنفسي تخطيط قلب ecg فسيولوجيا القلب cardiac physiology تشريح القلب فسيولوجيا التنفس respiratory physiology تشريح الصدر"},{"t":"سنة 1 | INT-108 آلية المرض والأساس الدوائي-1","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | INT-108 آلية المرض والأساس الدوائي-1 باثولوجي pathology فارماكولوجي pharmacology آلية المرض disease mechanism دواء drug"},{"t":"سنة 1 | رأسية: مصطلحات طبية / تواصل / تفكير نقدي / لقاء المريض","u":"library.html#year-1","d":"مكتبة المواد — السنة الأولى","k":"سنة 1 | رأسية: مصطلحات طبية / تواصل / تفكير نقدي / لقاء المريض مصطلحات طبية medical terminology تواصل communication تفكير نقدي critical thinking لقاء المريض early patient encounter"},{"t":"سنة 2 | آلية المرض والأساس الدوائي-2","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | آلية المرض والأساس الدوائي-2 أدوية drugs علاج دوائي pharmacotherapy"},{"t":"سنة 2 | Neuroscience علوم الأعصاب","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | Neuroscience علوم الأعصاب أعصاب neurology neuro مخ brain نخاع spinal cord سكتة"},{"t":"سنة 2 | الجهاز الهضمي والجهاز البولي","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | الجهاز الهضمي والجهاز البولي هضمي gastrointestinal digestive كبد liver كلى kidney renal"},{"t":"سنة 2 | الغدد الصماء والجهاز التناسلي","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | الغدد الصماء والجهاز التناسلي غدد صماء endocrine سكري diabetes غدة درقية thyroid تناسلي reproductive"},{"t":"سنة 2 | علم الأمراض الجهازي والعلاج-1","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | علم الأمراض الجهازي والعلاج-1 باثولوجيا جهازية systemic pathology علاج therapeutics التهاب inflammation"},{"t":"سنة 2 | رأسية: سلوكيات / أخلاقيات / بحث طبي / حاسب","u":"library.html#year-2","d":"مكتبة المواد — السنة الثانية","k":"سنة 2 | رأسية: سلوكيات / أخلاقيات / بحث طبي / حاسب سلوكيات behavioral أخلاقيات ethics بحث طبي medical research طب مبني على الدليل evidence based"},{"t":"سنة 3 | الأمراض المعدية والمناعة","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | الأمراض المعدية والمناعة معدية infectious مناعة immunology immune فيروس virus بكتيريا"},{"t":"سنة 3 | علم الأمراض الجهازي والعلاج-2","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | علم الأمراض الجهازي والعلاج-2 أورام oncology"},{"t":"سنة 3 | التغذية والطب الاستقصائي","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | التغذية والطب الاستقصائي تغذية nutrition فيتامين vitamin طب استقصائي investigative medicine تحاليل laboratory"},{"t":"سنة 3 | السموم الإكلينيكية","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | السموم الإكلينيكية سموم toxicology تسمم poisoning جرعة زائدة overdose"},{"t":"سنة 3 | أمراض العيون","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | أمراض العيون عيون ophthalmology eye نظر شبكية retina قرنية cornea"},{"t":"سنة 3 | الأنف والأذن والحنجرة","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | الأنف والأذن والحنجرة أنف أذن حنجرة ent nose ear throat جيوب أنفية"},{"t":"سنة 3 | الطب الشرعي","u":"library.html#year-3","d":"مكتبة المواد — السنة الثالثة","k":"سنة 3 | الطب الشرعي طب شرعي forensic legal medicine تشريح الجثة autopsy"},{"t":"سنة 4 | الباطنة-1","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | الباطنة-1 باطنة internal medicine طب باطني حالات باطنية تشخيص diagnosis"},{"t":"سنة 4 | الجراحة-1","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | الجراحة-1 جراحة surgery surgical عملية جراحية زائدة appendix نزيف bleeding"},{"t":"سنة 4 | صحة الأسرة-1","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | صحة الأسرة-1 صحة الأسرة family health طب أسرة family medicine رعاية أولية primary care"},{"t":"سنة 4 | الطب النفسي","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | الطب النفسي نفسي psychiatry psychiatric اكتئاب depression قلق anxiety صحة نفسية"},{"t":"سنة 4 | طب الأطفال","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | طب الأطفال أطفال pediatrics طفل حديثي الولادة neonate رضيع infant"},{"t":"سنة 4 | النساء والتوليد","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | النساء والتوليد نساء توليد obstetrics gynaecology حمل pregnancy ولادة delivery"},{"t":"سنة 4 | طب المجتمع","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | طب المجتمع طب مجتمع community medicine صحة عامة public health وبائيات epidemiology"},{"t":"سنة 4 | الطب التلطيفي والأورام","u":"library.html#year-4","d":"مكتبة المواد — السنة الرابعة","k":"سنة 4 | الطب التلطيفي والأورام تلطيفي palliative سرطان cancer"},{"t":"سنة 5 | الباطنة-2","u":"library.html#year-5","d":"مكتبة المواد — السنة الخامسة","k":"سنة 5 | الباطنة-2 قصور القلب heart failure احتشاء infarction جلطة فشل كلوي renal failure تليف كبد"},{"t":"سنة 5 | الجراحة-2","u":"library.html#year-5","d":"مكتبة المواد — السنة الخامسة","k":"سنة 5 | الجراحة-2 جراحة عامة general surgery طوارئ جراحية surgical emergency منظار laparoscopy جراحة عظام orthopedic"},{"t":"سنة 5 | رأسية: صحة الأسرة-2 / تواصل-3","u":"library.html#year-5","d":"مكتبة المواد — السنة الخامسة","k":"سنة 5 | رأسية: صحة الأسرة-2 / تواصل-3 تواصل سريري clinical communication مهارات سريرية clinical skills"} ,{"t":"قبل الوصول إلى مصر","u":"arrival.html","d":"الأوراق، التقديم، التأشيرة حسب جنسيتك، السكن، الاستقبال، تصريح الإقامة","k":"arrival قبل الوصول تأشيرة فيزا سكن استقبال إقامة visa housing arrival before arrival"},{"t":"ادرس في مصر — لماذا يأتي الطلاب إلينا؟","u":"study-in-egypt.html","d":"ما الذي تفعله البوابة الرسمية فعلاً وما الذي لا تفعله — مقارنة صادقة","k":"study in egypt ادرس في مصر بوابة رسمية مقارنة why pay official portal comparison"},{"t":"Studying Medicine in Egypt — Indian Students","u":"india.html","d":"NEET, NMC FMGL 2021, FMGE, visa, housing — in English","k":"india indian students NEET NMC FMGE india MBBS indian"},{"t":"آراء من المجتمع الطبي","u":"voices.html","d":"أطباء ينشرون آراءهم — كيف تشارك برأيك","k":"voices آراء مجتمع أطباء opinions community voices doctors"},{"t":"التدريب بعد الجامعة","u":"training.html","d":"مركز SCOPE لنقابة الأطباء، تجديد الترخيص 250 ساعة، الزمالة المصرية","k":"training تدريب نقابة SCOPE ترخيص ساعات زمالة syndicate CPD training"},{"t":"علّم معنا — أطباء يدرّسون على المنصة","u":"teach.html","d":"قدّم كورسك، نراجعه، ننشره باسمك — مشاركة إيراد","k":"teach تدريس أطباء يدرسون كورس ضيف teach doctors teach course"},{"t":"تحضير PLAB","u":"courses.html#course-plab","d":"تحضير امتحان PLAB — بريطانيا","k":"PLAB plab تحضير بريطانيا"},{"t":"تحضير USMLE","u":"courses.html#course-usmle","d":"تحضير امتحانات USMLE — أمريكا","k":"USMLE usmle تحضير أمريكا"},{"t":"تحضير MCCQE","u":"courses.html#course-mccqe","d":"تحضير امتحان MCCQE — كندا","k":"MCCQE canada تحضير كندا"},{"t":"تحضير SMLE","u":"courses.html#course-smle","d":"تحضير امتحان الترخيص السعودي SMLE","k":"SMLE smle السعودية ترخيص"},{"t":"تحضير FSP","u":"courses.html#course-fsp","d":"تحضير امتحان اللغة الطبية الألماني FSP","k":"FSP ألمانيا لغة طبية fsp german"}];

  window.fdSiteSearch = function (q) {
    q = (q || '').trim().toLowerCase();
    if (q.length < 2) return [];
    return FD_INDEX.filter(function (e) {
      return (e.t + ' ' + e.d + ' ' + e.k).toLowerCase().indexOf(q) > -1;
    }).slice(0, 8);
  };
  document.addEventListener('DOMContentLoaded', function () {
    var input = document.getElementById('site-search');
    if (!input) return;
    var out = document.getElementById('site-search-results');
    if (!out) return;
    /* بيانات البحث تُخزَّن بمسارات من جذر الموقع، وصفحة en/ تحتاج بادئة ../ */
    var root = input.getAttribute('data-root') || '';
    input.addEventListener('input', function () {
      var q = input.value.trim();
      if (q.length < 2) { out.innerHTML = ''; return; }
      var hits = window.fdSiteSearch(q);
      if (!hits.length) {
        out.innerHTML = '<p class="small">لا توجد نتائج مطابقة — جرّب كلمة أخرى، أو اسأل في البوت.</p>';
        return;
      }
      out.innerHTML = hits.map(function (e) {
        return '<a href="' + root + e.u + '">' + e.t + '<small>' + e.d + '</small></a>';
      }).join('');
    });
  });

  /* قائمة الهاتف: فتح/إغلاق مع حالات واضحة لقارئ الشاشة، وإغلاق بمفتاح Escape أو بالنقر خارجها */
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.menu-btn');
    var links = document.querySelector('.nav-links');
    if (!btn || !links) return;
    if (!links.id) links.id = 'site-nav-links';
    btn.setAttribute('aria-controls', links.id);
    btn.setAttribute('aria-expanded', 'false');
    function setOpen(open) {
      links.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      setOpen(!links.classList.contains('open'));
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && links.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (ev) {
      if (!links.classList.contains('open')) return;
      if (links.contains(ev.target) || btn.contains(ev.target)) return;
      setOpen(false);
    });
    links.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) setOpen(false);
    });
    var mq = window.matchMedia('(min-width:861px)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { setOpen(false); });
  });
})();
