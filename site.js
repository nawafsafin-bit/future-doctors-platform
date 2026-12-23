/* Future Doctors: طريقة عرض الموقع، والأزرار، والبحث، وملف الزائر.
   النصوص والأسعار والروابط في content.js */

/* ---------- small helpers ---------- */
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
/* keep left-to-right pieces whole inside Arabic text */
const mon=s=>String(s).replace(/Mumaris\+|[$£€][\d,]+(?:–[\d,]+)?/g,m=>'\u2066'+m+'\u2069');
const bar=v=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;
const chips=(o,cur,a)=>`<div class="chips">${Object.entries(o).map(([k,v])=>`<button class="chip" aria-pressed="${k===cur}" data-a="${a}" data-v="${k}">${v}</button>`).join('')}</div>`;
const CK='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5l3.4 3.4L12 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LENS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
/* questions and guides the visitor has open now */
const OPN=new Set();
/* ---------- icons ---------- */
const IC={
before:'<path d="M12 5h27l11 11v43H12z" fill="#e3edf2"/><path d="M39 5v11h11z" fill="#b9cfdb"/><path d="M19 21h16M19 29h24M19 37h14" stroke="#7d95a8" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="46" r="13" fill="#22b8aa"/><path d="M37 46l5 5 8-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
study:'<path d="M32 16C25 9 14 8 4 10v40c10-2 21-1 28 6z" fill="#e3edf2"/><path d="M32 16c7-7 18-8 28-6v40c-10-2-21-1-28 6z" fill="#c3d6e1"/><path d="M11 21c5-1 10 0 14 2M11 30c5-1 10 0 14 2M11 39c5-1 10 0 14 2" stroke="#7d95a8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M45 5h10v25l-5-5-5 5z" fill="#22b8aa"/>',
intern:'<path d="M14 6v16a13 13 0 0 0 26 0V6" fill="none" stroke="#7d95a8" stroke-width="5" stroke-linecap="round"/><path d="M27 35v8c0 18 24 18 24 0v-6" fill="none" stroke="#7d95a8" stroke-width="5"/><circle cx="51" cy="30" r="9" fill="#22b8aa"/><circle cx="51" cy="30" r="4" fill="#fff"/><path d="M10 6h8M36 6h8" stroke="#22b8aa" stroke-width="6" stroke-linecap="round"/>',
abroad:'<circle cx="28" cy="36" r="24" fill="#d5e4ec"/><path d="M4 36h48M28 12c-13 14-13 34 0 48 13-14 13-34 0-48zM8 24h40M8 48h40" fill="none" stroke="#7d95a8" stroke-width="2.6"/><path d="M62 4c-4-3-9 1-12 4L30 3l-4 4 16 9-8 8-7-1-3 3 9 5 5 9 3-3-1-7 8-8 9 16 4-4-5-20c3-3 8-7 6-10z" fill="#22b8aa"/>'};
IC.prices='<path d="M7 9h25l26 26a5 5 0 0 1 0 7L43 57a5 5 0 0 1-7 0L10 31z" fill="#c3d6e1"/><path d="M7 9h25l8 8-22 22-8-8z" fill="#e3edf2"/><circle cx="20" cy="21" r="5" fill="#22b8aa"/><path d="M33 42l9-9M40 47l6-6" stroke="#7d95a8" stroke-width="3" stroke-linecap="round"/>';
/* ---------- saved file ---------- */
/* the visitor's file. It stays in this browser and is never sent anywhere */
const KEY='future-doctors-file-1';
let S={stage:'before',nat:'gulf',doc:{},dn:{},ck:{},yr:0,co:'uk',cs:{},py:0,mq:{i:0,s:0,p:-1,w:[]},cq:{i:-1,a:[]},last:{},goal:'',wk:1,tasks:[],sk:{},fd:{},ng:{},req:[],qs:[],mood:'ok',h:[0,0,0,0,0,0,0,0],chk:[],d:{}};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in S)if(has(o,k)&&o[k]!==null&&typeof o[k]===typeof S[k]&&Array.isArray(o[k])===Array.isArray(S[k]))S[k]=o[k]}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const day=d=>new Date(d).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long'});
/* ---------- content blocks ---------- */
const weeks=(g,w)=>`<ol class="wks">${W[g].map((x,i)=>`<li class="${i+1<w?'d':i+1===w?'n':''}"><b>الأسبوع ${i+1}${i+1===w?' (الآن)':''}</b>${x}</li>`).join('')}</ol>`;
const sbar=()=>SB.map(x=>x[1]+': '+((S.d['sb-'+x[0]]||'').trim()||'...')).join('\n');
const pts=l=>`<dl class="pl">${l.map(x=>`<div><dt>${x[0]}</dt><dd>${mon(x[1])}</dd></div>`).join('')}</dl>`;
const facts=l=>`<dl class="fc4">${l.map(x=>`<div><dt>${x[0]}</dt><dd>${mon(x[1])}</dd></div>`).join('')}</dl>`;
const nb=(t,x,g)=>`<div class="nb${g?' g':''}"><h3>${t}</h3><p>${mon(x)}</p></div>`;
const tbl=(h,r,c='')=>`<div class="tw"><table class="rt ${c}"><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map(q=>`<tr>${q.map((x,i)=>`<td data-h="${h[i]}">${mon(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const steps=(l,n=-1)=>`<ol class="ol">${l.map((x,i)=>`<li class="${n<0?'':i<n?'d':i===n?'n':''}"><div><h3>${x[0]}</h3>${x[1]?`<p class="m">${mon(x[1])}</p>`:''}</div></li>`).join('')}</ol>`;
const more=l=>`<div class="mrs">${l.map(([k,t,h])=>`<details class="mr" name="more" data-k="${k}"${OPN.has(k)?' open':''}><summary>${t}</summary><div>${h}</div></details>`).join('')}</div>`;
const full=k=>`<ul class="fl">${FULL.g[k].map(x=>`<li>${x[0]?`<b>${x[0]}:</b> `:''}${mon(x[1])}</li>`).join('')}</ul>`;
const cur=k=>`<ul class="fl">${FULL.c[k].map(x=>`<li>${mon(x)}</li>`).join('')}</ul>`;
const src=t=>`<p class="src">${t}</p>`,ex=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const tick=(l,p,a='ck')=>`<div>${l.map((x,i)=>`<label class="chk ${S[a][p+i]?'d':''}"><input type="checkbox" id="${a}-${p}${i}" data-a="${a}" data-v="${p}${i}" ${S[a][p+i]?'checked':''}><span>${x}</span></label>`).join('')}</div>`;
/* links to the bot carry a ready message */
const tgl=t=>BOT+'?text='+encodeURIComponent(t);
const tgb=(t,l,o='')=>`<a class="btn ${o}" href="${esc(tgl(t))}" target="_blank" rel="noopener">${l}</a>`;
const lnk=(u,t)=>`<a class="btn o" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const two2=l=>{const h=Math.ceil(l.length/2);return `<div class="qg"><div>${l.slice(0,h).join('')}</div><div>${l.slice(h).join('')}</div></div>`};
const qd=(k,q,a,n)=>`<details data-k="${k}" name="${n}"${OPN.has(k)?' open':''}><summary>${q}</summary><p>${mon(a)}</p></details>`;
/* a price with numbers is shown large; "set when you ask" is shown as plain text */
const prc=p=>/\d/.test(p)?`<span class="pz">${mon(p)}</span>`:`<span class="m">السعر: ${p}</span>`;
/* ---------- before college: papers ---------- */

const DS=['ناقصة','عندي','تمت مراجعتها'];
const dv=i=>S.doc[S.nat+i]||0,dPct=()=>Math.round(DOCS[S.nat].reduce((a,x,i)=>a+dv(i),0)/DOCS[S.nat].length/2*100);
const papers=()=>{const D=DOCS[S.nat],nx=D.findIndex((x,i)=>!dv(i));return chips(NAT,S.nat,'nat')+`<div>${D.map((x,i)=>`<div class="doc"><label for="doc${i}">${x}</label><select id="doc${i}" data-doc="${i}">${DS.map((s,j)=>`<option value="${j}"${dv(i)===j?' selected':''}>${s}</option>`).join('')}</select></div>`).join('')}</div>
<div class="nb g"><div class="row sp"><h3>${nx>=0?'الخطوة التالية: '+D[nx]:D.every((x,i)=>dv(i)===2)?'ملفك جاهز للتقديم':'كل الأوراق عندك، وباقي مراجعتها'}</h3><b>${dPct()}%</b></div>${bar(dPct())}<p class="s" style="margin-top:8px">الاسم في كل ورقة يطابق ${S.nat==='eg'?'شهادة الميلاد':'جواز السفر'} حرفاً حرفاً.</p></div>`+pts([['التوثيق','من التعليم ثم الخارجية في بلدك، ثم السفارة المصرية إن طُلب. يأخذ أسابيع، فابدأ به.'],['الترجمة','معتمدة لأي ورقة ليست بالعربية أو الإنجليزية.'],['النسخ','صورة على هاتفك، وأخرى ورقية معك، وثالثة عند أهلك.']])+more([['papers','الدليل كاملاً: من أول ورقة حتى السفر',full('papers')]])};

/* ---------- study: years, help, ten questions ---------- */

const year=i=>{const y=YR[i],b=BAT[i];return `<div class="row"><a class="btn o" href="${b[2]}" target="_blank" rel="noopener">قناة دفعة ${b[1]} على تيليجرام</a></div>`+tbl(['الموديول','المدة',''],y.m.map((m,j)=>[m[0]+(m[1]?`<br><span class="m s" dir="ltr">${m[1]}</span>`:''),m[2],`<button class="btn o" data-a="mod" data-v="${i}:${j}">اطلب مراجعة</button>`]),'bt')+(y.v?`<p class="m">ومعها على مدار السنة: ${y.v}.</p>`:'')+`<div class="nb g"><h3>ركّز على</h3><ul class="fl">${y.f.map(x=>`<li>${x}</li>`).join('')}</ul></div>`+src('ترتيب الموديولات ومددها من دليل دراسة طب قصر العيني 2021–2022. قد تختلف هي وأسماؤها في كليتك أو في سنتك.')};
const helpBody=()=>`<fieldset class="rl"><legend>اختر نوع المساعدة</legend>${RS.map(r=>`<label><input type="radio" name="rs" id="rs-${r[0]}" value="${r[0]}"${r[0]===(S.d.rs||'stat')?' checked':''}><span>${r[1]}</span></label>`).join('')}</fieldset>
<div class="nb g" style="display:grid;gap:14px"><p id="rw"></p><div class="fg"><div><label for="rn">العدد <span class="m s" id="ru"></span></label><input id="rn" type="number" inputmode="numeric" min="1" max="500" value="${esc(S.d.rn||1)}" data-d></div><div><label for="rd">موعد التسليم</label><select id="rd" data-d>${['خلال أسبوع','خلال 3 أيام','خلال 24 ساعة'].map(o=>`<option${S.d.rd===o?' selected':''}>${o}</option>`).join('')}</select></div></div><div class="row"><button class="btn" data-a="req">أرسل طلبك واعرف السعر</button></div></div>`+nb('حدودنا','لا نكتب بحثاً أو واجباً كاملاً لتسلّمه باسمك، ولا نخترع بيانات. هذا يحميك من لجنة التأديب ومن سحب البحث.');
const kind=()=>{const r=RS.find(x=>x[0]===$('[name=rs]:checked').value);$('#ru').textContent='('+r[2]+')';$('#rw').textContent=r[3];return r};
const quizBody=()=>{const q=S.mq,n=q.i;if(n>=MQ.length)return `<div class="nb g"><span class="m">نتيجتك</span><div class="big">${q.s} من ${MQ.length}</div><p>${q.s>=8?'أساسك قوي. حافظ على المراجعة الأسبوعية.':q.s>=5?'جيد. ارجع إلى المواضيع التي أخطأت فيها أولاً.':'بداية. اختر مادة واحدة وابدأ بأسئلتها كل يوم.'}</p></div>${q.w.length?`<div><h3>راجع هذه المواضيع</h3><ul class="fl">${q.w.map(i=>`<li>${MQ[i][0]}<br><span class="m">${MQ[i][3]}</span></li>`).join('')}</ul></div>`:''}<p><button class="btn" data-a="mqz">أعد الاختبار</button></p>`;
const m=MQ[n],d=q.p>=0;return `<div><div class="row sp"><span class="m">السؤال ${n+1} من ${MQ.length}</span><span class="m">الصحيح: ${q.s}</span></div>${bar(n/MQ.length*100)}</div><h3>${m[0]}</h3><div class="op">${m[1].map((o,i)=>`<button data-a="mqa" data-v="${i}" ${d?'disabled':''} class="${d?i===m[2]?'ok':i===q.p?'no':'':''}">${o}${d&&i===m[2]?' <b>(الصحيح)</b>':d&&i===q.p?' <b>(إجابتك)</b>':''}</button>`).join('')}</div>${d?`<div class="nb g" role="status"><h3>${q.p===m[2]?'إجابة صحيحة':'الإجابة الصحيحة: '+m[1][m[2]]}</h3><p>${m[3]}</p></div><p><button class="btn" data-a="mqn">${n===MQ.length-1?'اعرض النتيجة':'السؤال التالي'}</button></p>`:src('أسئلة تعليمية للتدريب، وليست بديلاً عن دليل كليتك أو مستشفاك.')}`};

/* ---------- internship: wards ---------- */

const skTot=q=>{let a=0,b=0;ROT[q].sk.forEach((k,i)=>{a+=Math.min(k[1],S.sk[q+i]||0);b+=k[1]});return Math.round(a/b*100)};
const qhref=(k,t)=>tgl('سؤال لنائب '+ROT[k].t+':\n'+t);
const ward=k=>{const r=ROT[k];return `<div class="two"><div><h3>أول يوم في القسم</h3>${tick(r.first,k,'fd')}</div><div><div class="row sp"><h3>سجل المهارات</h3><b>${skTot(k)}%</b></div>${r.sk.map((s,i)=>{const v=S.sk[k+i]||0;return `<div class="sk"><span>${s[0]}<br><span class="m s">${v} من ${s[1]}</span></span><span class="row" style="gap:6px;flex-wrap:nowrap"><button class="pm" aria-label="إنقاص ${s[0]}" data-a="sk" data-v="${k+i}" data-n="-1">−</button><button class="pm" aria-label="زيادة ${s[0]}" data-a="sk" data-v="${k+i}" data-n="1">+</button></span>${bar(v/s[1]*100)}</div>`}).join('')}<p class="src">الأهداف أمثلة، وقد تختلف في كليتك.</p></div></div>`+URG()+more([['ask','اسأل نائب '+r.t,`<label for="q">سؤالك</label><textarea id="q" rows="2" data-d maxlength="300" placeholder="مثال: كيف أرتب تقديم الحالة لو عندي 8 مرضى؟">${esc(S.d.q||'')}</textarea><p class="src">للأسئلة التعليمية وتنظيم الشغل. لا تكتب اسم مريض أو رقم ملف.</p><div><a class="btn o" id="qg" data-a="ask" data-v="${k}" href="${esc(qhref(k,S.d.q||''))}" target="_blank" rel="noopener">أرسل السؤال على تيليجرام</a></div>`]])};

/* ---------- travel: countries, comparison, eight questions, plan ---------- */

const cost=(k,l)=>{const c=CO[k].c;return c[0]+c[1]+c[2]+c[3]+(l?c[3+l]:0)};
const country=k=>{const c=CO[k],n=S.cs[k]||0;return steps(c.st,n)+`<div class="row"><button class="btn o" data-a="csn" data-v="${k}" data-n="1" ${n>4?'disabled':''}>${n>4?'أنهيت كل الخطوات':'أنهيت: '+c.st[n][0]}</button>${n?`<button class="lk" data-a="csn" data-v="${k}" data-n="-1">تراجع خطوة</button>`:''}</div>`+facts([['اللغة',c.lang],['المدة حتى أول وظيفة',c.time],['الرسوم الرسمية',c.fee],['أصعب نقطة',c.hf]])+more([
['cost','التكلفة كاملة حسب مستوى لغتك',tbl(['لغتك الآن','بالدولار','بالجنيه'],['جاهزة للامتحان','تحتاج كورساً قصيراً','تبدأ من الصفر'].map((t,l)=>[t,usd(cost(k,l)),Math.round(cost(k,l)*54/1000)+' ألف']))+`<p>يشمل الرقم: ${mon(`الرسوم الرسمية ${usd(c.c[0])}، والأوراق ${usd(c.c[1])}، والسفر ${usd(c.c[2])}`)}${c.c[3]?mon(`، وامتحان اللغة ${usd(c.c[3])}`):''}. ما عدا الرسوم الرسمية تقدير، ورسوم خدماتنا منفصلة.</p>`],
['reqs','المتطلبات',`<ul class="fl">${c.rq.map(x=>`<li>${x}</li>`).join('')}</ul><p>${mon(c.x)}</p>`],...(c.ex?[[c.ex[0],c.ex[1],c.ex[2]()]]:[]),...(k==='sa'?[['gulfg','الدليل كاملاً: من التخرج إلى العقد',full('gulf')]]:[])])+src('المصدر: '+c.so.map(x=>ex(x[0],x[1])).join('، ')+'. '+SEEN+' الرسوم تتغير، فراجع الجهة الرسمية قبل الدفع.')};

/* compare + eight questions (weights come from the live tool) */
const pick=()=>{const t=tbl(['الدولة','اللغة','أول وظيفة بعد','رسوم رسمية','أصعب نقطة'],COK.map(k=>{const c=CO[k];return [`<a href="#abroad-${k}">${c.t}</a>`,c.lang,c.time,usd(c.c[0]),c.hard]}),'cmp')+src('الرسوم الرسمية مجموع الامتحانات والتسجيل بالدولار تقريباً، بلا لغة أو سفر. سعر مقعد SMLE وألمانيا متوسط تقديري.');return S.cq.i<0?t+cquiz():cquiz()+t};
const cquiz=()=>{const q=S.cq;if(q.i<0)return `<div class="nb g row sp"><div><h3>لم تقرر بعد؟</h3><p>8 أسئلة عن لغتك وميزانيتك ووقتك، ثم ترتيب الدول المناسبة لك.</p></div><button class="btn" data-a="cqs">ابدأ الأسئلة</button></div>`;
if(q.i<QUIZ.length){const m=QUIZ[q.i];return `<div class="nb g" style="background:none;border:1.5px solid var(--fill)"><div class="row sp"><span class="m">السؤال ${q.i+1} من ${QUIZ.length}</span><button class="lk" data-a="cqz">إغلاق</button></div>${bar(q.i/QUIZ.length*100)}<h3 id="cqh" tabindex="-1" style="margin:12px 0;outline:0">${m.q}</h3><div class="op">${m.o.map((o,i)=>`<button data-a="cqa" data-v="${i}">${o[0]}</button>`).join('')}</div></div>`}
const r=COK.map(k=>[k,q.a.reduce((a,o,i)=>a+(QUIZ[i].o[o][1][k]||0),0)]).sort((a,b)=>b[1]-a[1]);return `<div class="nb g"><h3 id="cqh" tabindex="-1" style="outline:0">الأنسب لإجاباتك</h3><ol class="fl" style="margin-top:8px">${r.slice(0,3).map(x=>`<li><a href="#abroad-${x[0]}"><b>${CO[x[0]].t}</b></a>: ${CO[x[0]].w}</li>`).join('')}</ol><p class="s m" style="margin-top:8px">ثم ${r.slice(3).map(x=>CO[x[0]].t).join('، ')}. الترتيب من إجاباتك فقط، وهو بداية للتفكير وليس قراراً.</p><button class="lk" data-a="cqs">أعد الأسئلة</button></div>`};
const plan=()=>chips(Object.fromEntries(PLY.map((x,i)=>[i,x[0]])),String(S.py),'py')+`<div class="two"><div><h3 style="margin-bottom:12px">خطة 12 شهراً</h3>${steps(PLY[S.py][1])}</div><div><label for="pc" style="font:700 17px/1.55 Cairo,sans-serif">خطوات الدولة</label><select id="pc" style="margin-bottom:14px">${COK.map(k=>`<option value="${k}"${k===S.co?' selected':''}>${CO[k].t}</option>`).join('')}</select>${steps(PLC[S.co].map(x=>[x]))}<p style="margin-top:14px"><a href="#abroad-${S.co}">تفاصيل ${CO[S.co].t} ورسومها</a></p></div></div>`+nb('ابدأ باللغة','هي أرخص بند في الخطة وأطولها وقتاً، ومن بدأها أثناء الدراسة وصل قبل غيره.',1);

/* ---------- mentors: what fits each goal ---------- */

const goal=k=>`<div><h3 style="margin-bottom:10px">أربعة أسابيع مع المرشد</h3>${weeks(k,0)}</div><div class="row">${tgb(`أريد مرشداً من Future Doctors.\nالهدف: ${NEED[k]}\nمرحلتي: \nالوقت المناسب لي: `,'اطلب مرشداً لهذا الهدف')}<button class="btn o" data-a="goal" data-v="${k}">ضع الخطة في ملفي</button></div>`;
/* ---------- my file ---------- */
const now=()=>{if(S.stage==='before'){const f=IT.before[0][2],n=f.filter(x=>S.dn[x[0]]).length,x=f.find(x=>!S.dn[x[0]]);return [n/f.length*100,`أنهيت ${n} من ${f.length} خطوات`,x?'الخطوة التالية: '+x[1]:'أنهيت خطوات القبول',x?'before-'+x[0]:'study']}
if(S.stage==='study'){const n=S.tasks.filter(t=>t.d).length;return [S.tasks.length?n/S.tasks.length*100:0,'سنة '+YR[S.yr].n,S.tasks.length?`أنجزت ${n} من ${S.tasks.length} مهام هذا الأسبوع`:'لا مهام هذا الأسبوع','study-y'+(S.yr+1)]}
if(S.stage==='intern'){const l=S.last.intern,k=ROT[l]?l:'im';return [skTot(k),'قسم '+ROT[k].t,'تقدمك في سجل مهارات القسم','intern-'+k]}
const c=CO[S.co],n=S.cs[S.co]||0;return [n*20,'مسار '+c.t,n<5?'الخطوة التالية: '+c.st[n][0]:'أنهيت خطوات المسار','abroad-'+S.co]};
const rtext=q=>`طلب من موقع Future Doctors\nالخدمة: ${q.n}${q.x?'\n'+q.x:''}\nالمرحلة: ${PG[q.k]?PG[q.k].t:''}\nالسعر: ${q.p}${q.o?'\nملاحظة: '+q.o:''}`;
const order=(q,i)=>`<div class="od"><div class="row sp"><h3>${esc(q.n)}</h3><b>${esc(mon(q.p))}</b></div>${q.x||q.o?`<p>${esc([q.x,q.o].filter(Boolean).join('، '))}</p>`:''}<p class="m s">${q.s?'طلبته يوم '+day(q.d):'محفوظ هنا فقط، ولم يُرسل بعد'}</p><div class="row" style="gap:0 18px"><a class="lk" data-a="sent" data-v="${i}" href="${esc(tgl(rtext(q)))}" target="_blank" rel="noopener">${q.s?'أرسله مرة ثانية':'أرسله على تيليجرام'}</a><button class="lk" data-a="del" data-v="${i}">احذف</button></div></div>`;
const question=(q,i)=>`<div class="od"><p>${esc(q.t)}</p><p class="m s">لنائب ${ROT[q.r]?ROT[q.r].t:''}، ${day(q.d)}</p><div class="row" style="gap:0 18px"><a class="lk" href="${esc(qhref(ROT[q.r]?q.r:'im',q.t))}" target="_blank" rel="noopener">أرسله مرة ثانية</a><button class="lk" data-a="delq" data-v="${i}">احذف</button></div></div>`;
const none='<p>لا طلبات بعد. <a href="#prices">كل الخدمات والأسعار</a>.</p>';
IT.me=[['ملفي',0,[
['sum','ملخص','أين أنت الآن، وما الخطوة التالية.',()=>{const n=now();return `<div class="two"><div style="display:grid;gap:14px;align-content:start"><h3>مرحلتي الآن</h3>${chips(Object.fromEntries(ST4.map(k=>[k,PG[k].t])),S.stage,'stage')}<div class="nb g"><h3>${n[1]}</h3>${bar(n[0])}<p style="margin:8px 0 12px">${n[2]}</p><a class="btn" href="#${n[3]}">أكمل من هنا</a></div></div><div><h3>آخر طلباتي</h3>${S.req.slice(0,2).map(q=>`<div class="od"><b>${esc(q.n)}</b><p class="m s">${q.s?'طلبته يوم '+day(q.d):'لم يُرسل بعد'}</p></div>`).join('')||none}<h3 style="margin-top:18px">خطتي</h3>${S.goal?`<p><a href="#me-plan">${NEED[S.goal]}</a>، ${S.wk<5?'الأسبوع '+S.wk+' من 4':'أنهيت الأسابيع الأربعة'}</p>`:'<p>لا خطة بعد. <a href="#me-plan">اختر هدفك</a>.</p>'}</div></div>`}],
['orders','طلباتي','كل ما طلبته أو حفظته. الرد والمتابعة على تيليجرام.',()=>(S.req.map(order).join('')||none)+(S.qs.length?`<div><h3 style="margin-bottom:8px">أسئلتي للنواب</h3>${S.qs.map(question).join('')}</div>`:'')],
['plan','خطتي','أربعة أسابيع بهدف واحد ومهام واضحة.',()=>(S.goal?`<div><div class="row sp"><h3>${NEED[S.goal]}</h3><button class="lk" data-a="nogoal">غيّر الهدف</button></div>${weeks(S.goal,S.wk)}</div><div class="row">${S.wk<5?`<button class="btn o" data-a="week" data-n="1">أنهيت الأسبوع ${S.wk}</button>`:'<p>أنهيت الأسابيع الأربعة. اختر هدفاً جديداً.</p>'}${S.wk>1?'<button class="lk" data-a="week" data-n="-1">تراجع أسبوعاً</button>':''}${tgb(`أريد مرشداً من Future Doctors.\nالهدف: ${NEED[S.goal]}\nأنا الآن في الأسبوع ${Math.min(4,S.wk)} من الخطة.\nالوقت المناسب لي: `,'اطلب مرشداً لهذه الخطة','o')}</div>`:`<div><h3 style="margin-bottom:10px">اختر هدفاً واحداً</h3>${chips(NEED,'','goal')}</div>`)+`<div><h3>مهام الأسبوع</h3>${S.tasks.map((t,i)=>`<label class="chk ${t.d?'d':''}"><input type="checkbox" id="t${i}" data-a="task" data-v="${i}" ${t.d?'checked':''}><span>${esc(t.t)}</span></label>`).join('')||'<p class="m">لا مهام بعد. اكتب أول مهمة بالأسفل.</p>'}<div class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="nt" data-d maxlength="120" aria-label="مهمة جديدة" value="${esc(S.d.nt||'')}" placeholder="مثال: أحل 50 سؤالاً في الباطنة"><button class="btn" data-a="addt">أضف</button></div>${S.tasks.some(t=>t.d)?'<button class="lk" data-a="cleart">احذف المهام المنجزة</button>':''}</div>`],
['report','تقرير الأسبوع','دقيقة واحدة كل أسبوع، لترى تقدمك وأين تتعطل.',()=>`<div class="two"><div style="display:grid;gap:14px;align-content:start"><h3>كيف كان أسبوعك؟</h3>${chips(MOOD,S.mood,'mood')}<div><label for="ch">ساعات المذاكرة</label><input id="ch" type="number" inputmode="numeric" min="0" max="80" data-d value="${esc(S.d.ch||'')}" placeholder="مثال: 7"></div><div><label for="cb">ما الذي عطّلك؟</label><textarea id="cb" rows="2" maxlength="300" data-d placeholder="مثال: نبطشيتان متتاليتان">${esc(S.d.cb||'')}</textarea></div><div><button class="btn" data-a="check">احفظ تقرير الأسبوع</button></div></div><div style="display:grid;gap:14px;align-content:start"><div><h3>ساعات المذاكرة</h3>${S.chk.length?`<p class="m s">آخر 8 أسابيع، والأحدث على اليسار.</p><div class="wk">${S.h.map((v,i)=>`<div>${v}<i style="height:${v/Math.max(...S.h,1)*96}px${i===7?';background:#22b8aa':''}"></i></div>`).join('')}</div>`:'<p class="m">يظهر الرسم هنا بعد أول تقرير.</p>'}</div>${S.chk.length?`<div class="nb g"><h3>آخر تقرير: ${MOOD[S.chk[0].m]||''}</h3><p>${+S.chk[0].h||0} ساعات. ${esc(S.chk[0].b||'')}</p><p style="margin-top:8px">${tgb(`تقرير أسبوعي من Future Doctors\nالأسبوع: ${MOOD[S.chk[0].m]||''}\nساعات المذاكرة: ${S.chk[0].h}${S.chk[0].b?'\nما عطّلني: '+S.chk[0].b:''}`,'أرسله لمرشدك','o')}</p></div>`:''}</div></div>`]]]];
/* ---------- views ---------- */

const ic=k=>`<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${IC[k]}</svg>`;
const flat=k=>IT[k].flatMap(g=>g[2].map(x=>[g,x]));
const sbox=(id,ph)=>`<div class="sr">${LENS}<input id="${id}" data-s type="text" role="combobox" autocomplete="off" aria-expanded="false" aria-controls="${id}l" aria-label="ابحث في الموقع" placeholder="${ph}"><div class="res" id="${id}l" role="listbox" aria-label="نتائج البحث"></div></div>`;
const badge=(k,g,x,i)=>{const id=x[0];if(g[1]){return S.dn[id]?`<i class="d">${CK}</i>`:`<i>${i+1}</i>`}return ''};
const small=(k,x)=>{const id=x[0];if(k==='intern'&&ROT[id])return `<small>${skTot(id)}%</small>`;if(k==='abroad'&&CO[id]&&S.cs[id])return `<small>${S.cs[id]} من 5</small>`;if(k==='me'&&id==='orders'&&S.req.length)return `<small>${S.req.length}</small>`;return ''};
const short=p=>p.replace('يُعلن عند فتح الدفعة','يُعلن لاحقاً').replace('ضمن باقة القبول','ضمن الباقة').replace(' في السنة','').replace(ASK,'عند الطلب');
const aside=(k,x)=>{const o=x[5]||{};
if(k==='about')return `<div class="best xb"><h3>راسلنا</h3><p class="s">اكتب سؤالك في البوت، ويرد عليك الفريق خلال أيام عمل قليلة.</p><a class="btn" href="${BOT}" target="_blank" rel="noopener">افتح البوت</a></div><div class="rest"><h3>روابط سريعة</h3><ul><li><a class="sv" href="#about-channels"><span>قناة دفعتك</span></a></li><li><a class="sv" href="#prices"><span>كل الأسعار</span></a></li><li><a class="sv" href="#mentors-how"><span>كيف نختار المرشد؟</span></a></li></ul></div>`;
if(o.en)return `<div class="best ltr" dir="ltr" lang="en"><span class="m s">For Indian students</span><h3>Full admission package</h3><p class="s">University choice, every paper checked, official application with you, then housing and your first week.</p><span class="pz">$300–600</span><button class="btn" data-a="ord" data-v="before:0">Ask for this service</button></div><div class="rest ltr" dir="ltr" lang="en"><p class="s">University choice session: $25. Our fees are separate from university and portal fees. We are not an agent of any university.</p></div>`;
const b=x[4]||0,s=SV[k][b];return `<div class="best"><span class="m s">الأنسب لهذه الخطوة</span><h3>${s[0]}</h3><p class="s">${s[2]}</p><div>${prc(s[1])}</div><button class="btn" data-a="ord" data-v="${k}:${b}">اطلب الخدمة</button></div>
<div class="rest"><h3>خدمات أخرى في هذه المرحلة</h3><ul>${SV[k].map((q,i)=>`<li${i===b?' class="b0"':''}><button class="sv" data-a="ord" data-v="${k}:${i}"><span>${q[0]}</span><b>${mon(short(q[1]))}</b></button></li>`).join('')}</ul><button class="lk" data-a="free">لست متأكداً؟ اسألنا 15 دقيقة مجاناً</button></div>`};
const foot=(k,F,ix)=>{const [g,x]=F[ix],nx=F[ix+1];if((x[5]||{}).en||nx&&(nx[1][5]||{}).en)return '';if(g[1]){const last=ix===g[2].length-1,to=last?'study':k+'-'+nx[1][0],tt=last?PG.study.t:nx[1][1];return S.dn[x[0]]?`<div class="row ft"><a class="btn" href="#${to}">التالي: ${tt}</a><button class="lk" data-a="dn" data-v="${x[0]}">ألغِ علامة الإنجاز</button></div>`:`<div class="row ft"><button class="btn" data-a="dnx" data-v="${x[0]}" data-to="${to}">أنهيتها، التالي: ${tt}</button></div>`}
return ST4.includes(k)&&nx?`<div class="ft"><a class="lk" href="#${k}-${nx[1][0]}">التالي: ${nx[1][1]}</a></div>`:''};
const ptitle=(k,b='')=>`<div class="pt">${IC[k]?ic(k):''}<div><h1 tabindex="-1" style="outline:0">${PG[k].t}</h1><p>${PG[k].d}</p></div>${b}</div>`;
const work=(k,id)=>{const F=flat(k);let ix=F.findIndex(f=>f[1][0]===id);const un=ix<0;if(un){let d=S.last[k];if(k==='before'){const n=IT.before[0][2].find(x=>!S.dn[x[0]]);d=d||n&&n[0]}if(k==='study')d=d||'y'+(S.yr+1);ix=Math.max(0,F.findIndex(f=>f[1][0]===d))}
const x=F[ix][1],w=!ST4.includes(k)&&k!=='about',o=x[5]||{};let n=0;
return ptitle(k)+`<div class="ws ${w?'nx':''} ${un?'un':''}" id="ws"><nav class="ls" aria-label="${PG[k].t}"><div class="stk">${IT[k].map(g=>`<h2 style="--o:${n*10+5}">${g[0]}</h2>`+g[2].map((y,i)=>{n++;return `<a class="it" href="#${k}-${y[0]}" style="--o:${n*10}"${y===x?' aria-current="page"':''}>${badge(k,g,y,i)}<span>${y[1]}</span>${small(k,y)}</a>`}).join('')).join('')}</div></nav>
<section class="dt ${o.w?'wd':''}" style="--o:${(ix+1)*10+1}" aria-labelledby="dh" ${o.en?'dir="ltr" lang="en"':''}><div><h2 id="dh" tabindex="-1">${x[1]}</h2><p class="sum">${x[2]}</p></div>${x[3]()}${foot(k,F,ix)}</section>
${w?'':`<aside class="as" style="--b:${(ix+1)*10+2}" aria-label="خدمات تناسب هذه الخطوة"><div class="stk">${aside(k,x)}</div></aside>`}</div>`+(PG[k].q?`<section class="qa"><h2>أسئلة هذه المرحلة</h2>${two2(PG[k].q.map((q,i)=>qd(k+':'+i,q[0],q[1],'q')))}</section>`:'')+(PG[k].nx?`<a class="nxt" href="#${PG[k].nx[0]}"><span>${PG[k].nx[1]}: <b>${PG[PG[k].nx[0]].t}</b></span><svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M25 7H2M8 1L2 7l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`:'<div style="height:38px"></div>')};
const dates=()=>{const d0=new Date();d0.setHours(0,0,0,0);const n=d=>Math.round((new Date(d+'T00:00')-d0)/864e5);return DT.filter(x=>n(x[1])>=0).map(x=>[n(x[0])<=0?0:n(x[0]),n(x[1]),x]).sort((a,b)=>(a[0]||a[1])-(b[0]||b[1])).slice(0,5).map(([a,b,x])=>`<a href="#${x[4]}"><b>${x[2]}</b><span class="m s">${x[3]}</span><span class="tag">${a?a===1?'غداً':a===2?'بعد يومين':`بعد ${a} ${a<11?'أيام':'يوماً'}`:'مفتوح الآن'}</span></a>`).join('')||'<p>لا مواعيد مؤكدة الآن. نضيفها فور إعلانها من الجهة الرسمية.</p>'};
const home=()=>`<section class="hero"><div class="in"><div><h1 tabindex="-1" style="outline:0">معك من ورق الكلية حتى أول وظيفة في الخارج</h1></div><div>${sbox('sm','اكتب ما تحتاجه: سكن، OSCE، PLAB…')}<div class="try"><span>جرّب:</span>${['أوراق القبول','مساعدة في بحث','أول نبطشية','زمالة'].map(x=>`<button data-a="try" data-v="${x}">${x}</button>`).join('')}</div></div></div></section>
<div class="in"><div class="st4">${ST4.map(k=>`<section aria-labelledby="h-${k}"><div class="row" style="flex-wrap:nowrap">${ic(k)}<h2 id="h-${k}">${PG[k].t}</h2></div><ul>${HOME[k].map(([i,t])=>`<li><a href="#${k}-${k==='study'&&i==='y1'?'y'+(S.yr+1):i}">${t}</a></li>`).join('')}</ul><a class="btn o" href="#${k}" aria-label="كل ما في مرحلة ${PG[k].t}">افتح المرحلة</a></section>`).join('')}</div>
<div class="h2c"><section class="pn"><h2>مواعيد قريبة</h2><div class="dl" style="margin-top:6px">${dates()}</div></section><section class="pn"><h2>قناة دفعتك</h2><p class="m">مجانية، وفيها طلاب سنتك نفسها.</p><div class="ch">${BAT.map(b=>`<a href="${b[2]}" target="_blank" rel="noopener"><b>${b[0].startsWith('امتياز')?b[0]:'سنة '+b[0]}</b><span class="m s">دفعة ${b[1]}</span></a>`).join('')}<a href="${MAINCH}" target="_blank" rel="noopener"><b>القناة الرئيسية</b><span class="m s">لكل الدفعات</span></a></div></section></div>
<section style="padding-top:32px"><h2>كيف نشتغل معك</h2><div class="how" style="padding-top:12px">${[['اختر ما تحتاجه','أغلب الأسعار مكتوبة أمامك، والباقي نرسله لك قبل أن تدفع.'],['نتفق كتابةً','المطلوب والمدة والسعر النهائي، قبل أي دفع.'],['تابع خطواتك','الرد والمتابعة على تيليجرام، وخطواتك محفوظة في ملفك.'],['ما لا نعد به','لا قبول مضمون ولا نجاح مضمون، ولسنا وكيلاً لأي جامعة.']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></section></div>`;
const prices=()=>ptitle('prices')+`<nav class="chips pj" aria-label="أسعار كل مرحلة">${ST4.map(k=>`<a class="chip" href="#prices-${k}">${({study:'الدراسة',abroad:'السفر'})[k]||PG[k].t}</a>`).join('')}</nav><div class="pg">${[['before','study'],['intern','abroad']].map(c=>`<div>${c.map(k=>`<section class="pn" id="g-${k}" aria-labelledby="p-${k}"><div class="ph">${ic(k)}<h2 id="p-${k}">${PG[k].t}</h2></div>${SV[k].map((s,i)=>`<div class="pr"><h3>${s[0]}</h3><p class="m s">${s[2]}</p><b>${mon(s[1])}</b><button class="btn o" data-a="ord" data-v="${k}:${i}" aria-label="اطلب ${s[0]}">اطلب</button></div>`).join('')}</section>`).join('')}</div>`).join('')}</div><div class="how">${[['السعر والدفع','ما لا يظهر سعره نرسله لك بعد الطلب. نتفق كتابةً أولاً، ثم تدفع كما نرسل لك في البوت الرسمي فقط.'],['الاسترداد','كامل قبل بدء العمل. بعد البدء يُخصم ما نُفّذ فعلاً ويعود الباقي.'],['الخصومات','10% لك ولزميلك عند الإحالة، و10% لأول 20 حجزاً في كل باقة.'],['المجاني','كل الأدلة والأدوات والقنوات، وأول 15 دقيقة من الاستشارة.']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>`;
/* ---------- search ---------- */
const norm=s=>s.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640\u2066\u2069\u200e\u200f]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const stem=w=>/^[\u0600-\u06ff]/.test(w)?w.replace(/^(وال|بال|لل|ال)(?=..)/,'').replace(/(ات|ين|ون|يه|ها)$/,(m,e,o)=>w.length>5?'':m):w;
const STOP=new Set('في من عن علي الي كيف ما هل او انا اريد عايز ابي اول دكتور the a of for in to'.split(' '));
let IDX,HIT=[],SEL=-1;
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/&#\d+;/g,' ');
const index=()=>{IDX=[];const add=(t,s,o,k='')=>{const n=norm(t);IDX.push({t,s,...o,w:n.split(' ').map(stem),k:norm(k).split(' ').map(stem),f:norm(o.f||'')})};
for(const p of [...ST4,'mentors','about'])for(const [,x] of flat(p))add(x[1],PG[p].t,{h:p+'-'+x[0],b:3,f:x[2]+' '+strip(x[3]())},SYN[p+'-'+x[0]]);
add('كل الأسعار','صفحة واحدة',{h:'prices',b:3},'سعر اسعار تكلفة خدمات باقات خصم');
for(const p of [...ST4,'mentors','me'])add(PG[p].t,'صفحة',{h:p,b:0},p==='me'?'طلباتي حسابي طلب':'');
ST4.forEach(p=>{SV[p].forEach((s,i)=>add(s[0],mon(s[1]),{a:'ord',v:p+':'+i,b:-2,f:s[2]},'خدمة'));PG[p].q.forEach((q,i)=>add(q[0],'سؤال',{h:p,q:p+':'+i,f:strip(q[1])}))});
GENQ.forEach((q,i)=>add(q[0],'سؤال',{h:'about-gen',q:'g:'+i,f:q[1]}));
YR.forEach((y,i)=>y.m.forEach(m=>add(m[0],'سنة '+y.n,{h:'study-y'+(i+1)},m[1]+' '+m[3])));
DOCS.ot.concat(DOCS.in).forEach((d,i,a)=>{if(a.indexOf(d)===i)add(d,'ورقة مطلوبة',{h:'before-papers'})});
BAT.forEach(b=>add('قناة دفعة '+b[1],b[0].startsWith('امتياز')?b[0]:'سنة '+b[0],{u:b[2]},'تيليجرام جروب'));
FULL.t.forEach((x,i)=>add(x[0],'مصطلح',{h:'about-terms',q:'t:'+i,f:x[1]}))};
const find=q=>{const w=norm(q).split(' ').filter(x=>x&&!STOP.has(x)).map(stem);if(!w.length)return[];const all=match(w,1);return all.length?all:w.length>1?match(w,0):[]};
/* every word must match; if nothing does, take the pages that match some of the words in their title */
const match=(w,every)=>{const r=[];for(const e of IDX){let s=e.b||0,ok=every,top=0;for(const x of w){const hit=(l,a,b)=>l.some(y=>y===x)?a:x.length>1&&l.some(y=>y.startsWith(x))?b:0,v=hit(e.w,14,10)||hit(e.k,12,8)||(x.length>2&&e.f.includes(x)?3:0);if(!v&&every){ok=0;break}if(v>top)top=v;s+=v}if(ok||!every&&top>=8)r.push([s,e])}return r.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1])};
const showRes=i=>{if(!IDX)index();const l=$('#'+i.id+'l'),q=i.value.trim();HIT=q?find(q):[];SEL=HIT.length?0:-1;l.innerHTML=HIT.map((e,n)=>`<a role="option" id="${i.id}-${n}" tabindex="-1" aria-selected="${n===SEL}" ${e.u?`href="${e.u}" target="_blank" rel="noopener"`:`href="#${e.h||''}"`} data-r="${n}"><b>${e.t}</b><span>${e.s}</span></a>`).join('')||(q?`<p>لم نجد «${esc(q)}». جرّب كلمة أقصر، أو <button class="lk" style="min-height:0;padding:0" data-a="free" data-v="${esc(q)}">اسألنا مباشرة</button>.</p>`:'');real(l);i.setAttribute('aria-expanded',!!HIT.length);i.setAttribute('aria-activedescendant',SEL<0?'':i.id+'-'+SEL)};
const move=(i,d)=>{if(!HIT.length)return;SEL=(SEL+d+HIT.length)%HIT.length;[...$('#'+i.id+'l').children].forEach((a,n)=>{a.setAttribute('aria-selected',n===SEL);if(n===SEL)a.scrollIntoView({block:'nearest'})});i.setAttribute('aria-activedescendant',i.id+'-'+SEL)};
const shut=()=>{document.querySelectorAll('.res').forEach(r=>r.innerHTML='');document.querySelectorAll('[data-s]').forEach(i=>{i.setAttribute('aria-expanded',false);i.removeAttribute('aria-activedescendant')});HIT=[]};
/* ---------- drawing and moving ---------- */
/* every stage has its own file (before.html, abroad.html …) and every item its own address after # */
const parse=h=>{const i=h.indexOf('-'),p=i<0?h:h.slice(0,i);return p==='home'||has(PG,p)?[p,i<0?'':h.slice(i+1)]:null};
const addr=([p,id])=>p==='home'?'./':p==='me'?'./#me'+(id?'-'+id:''):p==='before'&&id==='india'?'india.html':p+'.html'+(id?'#'+p+'-'+id:'');
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}const f=location.pathname.split('/').pop().replace(/\.html$/,'');return parse(h)||(f==='india'?['before','india']:parse(f))||['home','']};
/* links are written as #before-visa; show the real address so it can be copied or opened in a new tab */
const real=root=>root.querySelectorAll('a[href^="#"]').forEach(a=>{const h=a.getAttribute('href').slice(1),n=parse(h);if(n){a.dataset.h=h;a.setAttribute('href',addr(n))}});
/* a side list taller than the window sticks by its bottom edge, so its last row is always reachable */
const fit=()=>document.querySelectorAll('.stk').forEach(e=>e.style.setProperty('--h',e.offsetHeight+'px'));
const phone=()=>matchMedia('(max-width:759px)').matches;
const draw=()=>{const [p,id]=route();document.body.classList.toggle('h',p==='home');
document.querySelectorAll('[data-p]').forEach(a=>a.dataset.p===p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
$('#main').innerHTML=p==='home'?home():`<div class="in">${p==='prices'?prices():work(p,id)}</div>`;
const x=IT[p]&&id&&flat(p).map(f=>f[1]).find(f=>f[0]===id);document.title=[p,id]+''===T0.k?T0.t:p==='home'?NAME:x&&(x[5]||{}).t?x[5].t:(x?x[1]+' | ':'')+PG[p].t+' | Future Doctors';
real(document.body);fit();if($('#clk'))clock();if($('#ru'))kind();save()};
/* bring the start of the open item into view, without moving when it is already visible */
const toTop=()=>{const w=$('#ws');if(phone())w.querySelector('.it[aria-current]').scrollIntoView({block:'start',behavior:'instant'});else{const t=w.getBoundingClientRect().top+scrollY-(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hd'))||66)-10;if(scrollY>t)scrollTo({top:t,behavior:'instant'})}};
/* on a phone an item opens inside the list: is its row too far down to be seen? */
const far=()=>{scrollTo({top:0,behavior:'instant'});return phone()&&$('.it[aria-current]').getBoundingClientRect().top>innerHeight*.4};
const go=(from,to)=>{const [p,id]=to;if(IT[p]&&id&&flat(p).some(f=>f[1][0]===id)){S.last[p]=id;const y=/^y([1-5])$/.exec(id);if(p==='study'&&y)S.yr=y[1]-1;if(p==='abroad'&&CO[id])S.co=id}
draw();const w=$('#ws'),gp=p==='prices'&&id&&$('#g-'+id);if(gp){gp.scrollIntoView({block:'start',behavior:'instant'});return}
if(!w||!id||from[0]!==p&&!far()){scrollTo({top:0,behavior:'instant'});$('#main h1')?.focus({preventScroll:true});return}
toTop();w.querySelector('.it[aria-current]').focus({preventScroll:true})};
let at=['',''];
/* write the full address of the open place in the address bar */
const tidy=()=>{if(location.protocol!=='file:')try{history.replaceState(null,'',addr(route()))}catch(e){}};
/* the address changed: by a link here, by back and forward, or by hand */
const sync=()=>{const n=route(),from=at;if(n+''===from+'')return;stop();left=120;if($('#dlg').open)shutd();$('header').classList.remove('so');at=n;go(from,n)};
const visit=h=>{const n=parse(h);if(!n)return;if(n+''===at+''){if(!n[1])scrollTo({top:0,behavior:'instant'});return}
if(location.protocol!=='file:')try{history.pushState(null,'',addr(n));return sync()}catch(e){}
location.hash=h};
let tt;const toast=(m,t=3600)=>{$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',t)};
let tk=0,left=120;const stop=()=>{clearInterval(tk);tk=0},clock=()=>{const c=$('#clk');if(!c)return stop();const n=Math.ceil(left);c.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');let a=0;const e=120-left;TM.forEach((x,i)=>{$('#seg').children[i].className=(tk||left<120)&&e>=a&&(e<a+x[1]||i===4)?'on':'';a+=x[1]})};
/* old browsers have no showModal: the window still opens, without the dark cover */
const dlg=h=>{const d=$('#dlg');d.innerHTML=h;if(!d.open)d.showModal?d.showModal():(d.className='old',d.setAttribute('open',''));d.scrollTop=0},shutd=()=>{const d=$('#dlg');d.close?d.close():d.removeAttribute('open')};
/* one window for every order: n name, d what you get, p price, k stage, x extra line */
let ORD=null;const note=()=>($('#on')?.value||'').trim();
const buy=o=>{ORD=o;dlg(`<div class="fm"><div><h2 id="dtt">${esc(o.n)}</h2><p>${o.d}</p></div><div>${prc(o.p)}${o.x?`<p>${esc(o.x)}</p>`:''}</div><div><label for="on">ملاحظة تساعدنا (اختياري)</label><input id="on" maxlength="120" placeholder="مثال: أريد البدء هذا الشهر"></div><p class="m s">نتفق معك كتابةً على المطلوب والمدة والسعر النهائي، ثم تدفع.</p><a class="btn" id="otg" data-a="ordtg" href="${esc(tgl(rtext(o)))}" target="_blank" rel="noopener">أرسل الطلب على تيليجرام</a><div class="row sp"><button class="btn o" data-a="ordok">احفظه في ملفي فقط</button><button class="lk" data-a="close">رجوع</button></div></div>`)};
const keep=s=>S.req.unshift({n:ORD.n,p:ORD.p,k:ORD.k,x:ORD.x||'',o:note(),s,d:Date.now()});
/* redraw without moving the page */
const again=()=>{const y=scrollY,un=$('#ws')?.classList.contains('un');draw();if(!un)$('#ws')?.classList.remove('un');scrollTo({top:y,behavior:'instant'})};
/* ---------- buttons ---------- */
const A={
nat:v=>S.nat=v,stage:v=>S.stage=v,mood:v=>S.mood=v,py:v=>S.py=+v,
ck(v){S.ck[v]=S.ck[v]?0:1},fd(v){S.fd[v]=S.fd[v]?0:1},ng(v){S.ng[v]=S.ng[v]?0:1},ngz(){S.ng={};toast('قائمة جديدة')},
dn(v){S.dn[v]=S.dn[v]?0:1},dnx(v,b){S.dn[v]=1;visit(b.dataset.to)},
csn(v,b){S.cs[v]=Math.min(5,Math.max(0,(S.cs[v]||0)+ +b.dataset.n))},
sk(v,b){S.sk[v]=Math.max(0,(S.sk[v]||0)+ +b.dataset.n)},
mqa(v){const q=S.mq,m=MQ[q.i];q.p=+v;if(q.p===m[2])q.s++;else q.w.push(q.i)},mqn(){S.mq.i++;S.mq.p=-1},mqz(){S.mq={i:0,s:0,p:-1,w:[]}},
cqs(){S.cq={i:0,a:[]}},cqz(){S.cq={i:-1,a:[]}},cqa(v){S.cq.a.push(+v);S.cq.i++},
ord(v){const [k,i]=v.split(':'),s=SV[k][i],c=k==='abroad'&&at[0]===k&&CO[at[1]];buy({n:s[0],d:s[2],p:s[1],k,x:c?'الدولة: '+c.t:''})},
mod(v){const [y,j]=v.split(':'),s=SV.study[1];buy({n:'مراجعة '+YR[y].m[j][0],d:s[2],p:s[1],k:'study',x:'سنة '+YR[y].n})},
req(){const r=kind(),n=Math.min(500,Math.max(1,parseInt($('#rn').value)||1));buy({n:r[1],d:r[3],p:ASK,k:'study',x:`العدد: ${n} (${r[2]})، والتسليم ${$('#rd').value}`})},
ordok(){keep(0);shutd();toast('حُفظ الطلب في ملفك')},
ordtg(){keep(1);setTimeout(()=>{shutd();again()},60)},
sent(v){S.req[v].s=1;S.req[v].d=Date.now();setTimeout(again,60)},del(v){S.req.splice(v,1);toast('حُذف الطلب')},delq(v){S.qs.splice(v,1);toast('حُذف السؤال')},
ask(v,b,e){const t=$('#q').value.trim();if(!t){e.preventDefault();toast('اكتب سؤالك أولاً');return}S.qs.unshift({r:v,t,d:Date.now()});S.d.q='';setTimeout(again,60)},
free(v){shut();dlg(`<div class="fm"><div><h2 id="dtt">15 دقيقة مجاناً</h2><p>اكتب سؤالاً واحداً محدداً. يرد عليك مرشد خلال أيام عمل قليلة، بلا التزام بالشراء.</p></div><div><label for="fq">سؤالك</label><textarea id="fq" rows="3" maxlength="400" placeholder="مثال: معي 88%، هل أقدّم الآن أم أنتظر؟">${esc(v||'')}</textarea></div><a class="btn" id="fqg" href="${esc(tgl('سؤال من موقع Future Doctors:\n'+(v||'')))}" target="_blank" rel="noopener">أرسله على تيليجرام</a><button class="lk" data-a="close">رجوع</button></div>`)},
goal(v){S.goal=v;S.wk=1;if(at[0]!=='me'){visit('me-plan');toast('الخطة الآن في ملفك');return true}},
nogoal(){S.goal='';S.wk=1},week(v,b){S.wk=Math.min(5,Math.max(1,S.wk+ +b.dataset.n))},
task(v){S.tasks[v].d=S.tasks[v].d?0:1},addt(){const t=$('#nt').value.trim();if(!t)return toast('اكتب المهمة أولاً');S.tasks.push({t,d:0});S.d.nt=''},cleart(){S.tasks=S.tasks.filter(t=>!t.d)},
check(){const v=$('#ch').value.trim(),n=Number(v);if(v===''||!(n>=0&&n<=80))return toast('اكتب عدد الساعات من 0 إلى 80');S.chk.unshift({m:S.mood,h:n,b:$('#cb').value.trim()});S.chk.length=Math.min(S.chk.length,20);S.h=[...S.h.slice(1),n];S.d.ch=S.d.cb='';toast('حُفظ تقرير الأسبوع')},
copy(){const no=()=>toast('حدد النص وانسخه يدوياً');try{navigator.clipboard.writeText(sbar()).then(()=>toast('تم النسخ'),no)}catch(e){no()}},
timer(){if(tk){stop();$('#tb').textContent='أكمل'}else{if(left<=0)left=120;const end=Date.now()+left*1000;tk=setInterval(()=>{left=Math.max(0,(end-Date.now())/1000);clock();if(left<=0){stop();if($('#tb'))$('#tb').textContent='مرة ثانية';toast('انتهت الدقيقتان')}},200);$('#tb').textContent='إيقاف';clock()}},
tzero(){stop();left=120;$('#tb').textContent='ابدأ';clock()},
try(v){const i=$('#sm');i.value=v;i.focus();showRes(i)},
so(){const h=$('header'),o=h.classList.toggle('so');$('.sbtn').setAttribute('aria-expanded',o);if(o)$('#sh').focus();else shut()},
skip(){$('#main h1').focus()},
close(){shutd()}};
/* these actions open a window or move the page themselves, so no redraw after them */
const STAY=['ord','ordtg','mod','req','sent','ask','free','close','copy','timer','tzero','try','so','dnx','skip'];
/* Telegram does not always fill the message box, so the text is copied too */
const sent=a=>{const t=new URL(a.href).searchParams.get('text');try{navigator.clipboard.writeText(t).then(()=>toast('نسخنا نص الرسالة. إن لم تجده في تيليجرام فالصقه ثم أرسله',9000),()=>{})}catch(e){}};
document.addEventListener('click',e=>{
const l=e.target.closest('a[href]');if(l&&(e.ctrlKey||e.metaKey||e.shiftKey||e.button))return;
const r=e.target.closest('[data-r]');if(r){const x=HIT[r.dataset.r];if(!x)return;$('header').classList.remove('so');document.querySelectorAll('[data-s]').forEach(i=>i.value='');shut();if(x.u)return;e.preventDefault();if(x.a)return A[x.a](x.v);if(x.q)OPN.add(x.q);const same=at+''===parse(x.h)+'';visit(x.h);if(x.q)setTimeout(()=>{if(same)draw();const d=$(`[data-k="${x.q}"]`);if(d){d.open=true;d.scrollIntoView({block:'center',behavior:'instant'});d.querySelector('summary').focus({preventScroll:true})}},80);return}
const it=e.target.closest('.it[aria-current]');if(it&&phone()){e.preventDefault();$('#ws').classList.toggle('un');return}
const b=e.target.closest('[data-a]');if(!b){if(!e.target.closest('.sr'))shut();if(l&&l.dataset.h){e.preventDefault();visit(l.dataset.h)}else if(l&&l.href.startsWith(BOT+'?'))sent(l);return}
if(b.dataset.a==='skip')e.preventDefault();const a=b.dataset.a,y=scrollY,un=$('#ws')?.classList.contains('un');if(A[a](b.dataset.v,b,e)===true)return;if(l&&!e.defaultPrevented&&l.href.startsWith(BOT+'?'))sent(l);if(STAY.includes(a))return;
const k=b.id?'#'+b.id:`[data-a="${a}"]`+(b.dataset.v!==undefined?`[data-v="${b.dataset.v}"]`:'')+(b.dataset.n?`[data-n="${b.dataset.n}"]`:'');draw();if(!un)$('#ws')?.classList.remove('un');scrollTo({top:y,behavior:'instant'});
if(a==='cqs')toTop();if(a==='addt')$('#nt')?.focus({preventScroll:true});else if(a.startsWith('cq'))$('#cqh')?.focus({preventScroll:true});else $(k)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{const t=e.target;if('s' in t.dataset)return showRes(t);if('d' in t.dataset)S.d[t.id]=t.value;if(t.name==='rs'){S.d.rs=t.value;kind()}if(t.id.startsWith('sb-'))$('#sbo').textContent=sbar();
if(t.id==='on')$('#otg').href=tgl(rtext({...ORD,o:note()}));if(t.id==='q')$('#qg').href=qhref($('#qg').dataset.v,t.value.trim());if(t.id==='fq')$('#fqg').href=tgl('سؤال من موقع Future Doctors:\n'+t.value);save()});
document.addEventListener('focusin',e=>{if('s' in e.target.dataset&&e.target.value&&!HIT.length)showRes(e.target)});
document.addEventListener('change',e=>{const t=e.target,n=t.dataset.doc;if(n!==undefined){S.doc[S.nat+n]=+t.value;again();$('#doc'+n).focus({preventScroll:true})}if(t.id==='pc'){S.co=t.value;again();$('#pc').focus({preventScroll:true})}});
document.addEventListener('keydown',e=>{const t=e.target;if(t.id==='nt'&&e.key==='Enter'){e.preventDefault();$('[data-a=addt]').click();return}if('s' in (t.dataset||{})){if(e.key==='ArrowDown'){e.preventDefault();move(t,1)}else if(e.key==='ArrowUp'){e.preventDefault();move(t,-1)}else if(e.key==='Enter'&&SEL>=0&&HIT.length){e.preventDefault();$('#'+t.id+'-'+SEL).click()}else if(e.key==='Escape'){t.value='';shut();if($('header').classList.contains('so'))A.so()}}});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?OPN.add(k):OPN.delete(k)},true);
addEventListener('hashchange',()=>{tidy();sync()});addEventListener('popstate',sync);
addEventListener('resize',fit);document.fonts?.ready.then(fit);
/* ---------- page frame and start ---------- */
/* header, footer, bottom bar: the same on every page */
const NAME='Future Doctors | أطباء المستقبل، من ورق الكلية حتى أول وظيفة في الخارج';
const LOGO='<svg class="lg" viewBox="52 54 1398 372" direction="ltr" aria-hidden="true"><defs><linearGradient id="gd" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdd06a"/><stop offset="1" stop-color="#f2a52c"/></linearGradient></defs><g fill="none" stroke="#f5efe4" stroke-width="16"><path d="M106 92C84 106 71 134 71 166C71 215 105 257 144 257S217 215 217 166C217 134 204 106 181 92"/><path d="M144 257V311C144 372 188 411 241 411S327 368 327 308V290"/></g><g fill="url(#gd)"><rect x="91" y="65" width="42" height="33" rx="16" transform="rotate(-50 112 81)"/><rect x="155" y="65" width="42" height="33" rx="16" transform="rotate(50 176 81)"/><circle cx="327" cy="251" r="49"/></g><circle cx="327" cy="251" r="31" fill="none" stroke="#c98a2c" stroke-width="5"/><circle cx="327" cy="252" r="10.5" fill="#fdf3dc"/><g fill="#f5efe4" font-family="Outfit,sans-serif"><text x="475" y="182" font-size="117" font-weight="300" textLength="975" lengthAdjust="spacing">FUTURE</text><text x="474" y="377" font-size="190" font-weight="600" textLength="976" lengthAdjust="spacing">DOCTORS</text></g></svg>';
const link=(h,t,x='')=>`<a href="#${h}"${x}>${t}</a>`,tab=(h,t)=>link(h,t,` data-p="${h}"`);
document.querySelectorAll('.fb').forEach(e=>e.remove());
document.body.insertAdjacentHTML('afterbegin',`<a class="skip" href="#main" data-a="skip">تخطَّ إلى المحتوى</a>
<header><div class="in hd">${link('home',LOGO,' class="logo" aria-label="Future Doctors، الرئيسية"')}
<nav class="jr" aria-label="المراحل">${ST4.map(k=>tab(k,PG[k].t)).join('')}</nav>
<nav class="ot" aria-label="صفحات أخرى">${tab('mentors','المرشدون')}${tab('prices','الأسعار')}</nav>
${sbox('sh','ابحث: تأشيرة، ECG…')}
<button class="sbtn" data-a="so" aria-label="ابحث في الموقع" aria-expanded="false">${LENS}</button>
${link('me','ملفي',' class="me" data-p="me"')}</div></header>
<main id="main"></main>
<footer><div class="in"><div>Future Doctors، أطباء المستقبل. من ورق الكلية حتى العمل في الخارج.</div>
<nav class="fk" aria-label="روابط الموقع">${link('about-who','من نحن')}${link('about-channels','القنوات والبوت')}${link('about-pay','الدفع والاسترداد')}${link('mentors','المرشدون')}${link('about-join','انضم إلينا')}${link('about-ads','أعلن معنا')}${link('about-terms','قاموس المصطلحات')}${link('before-india','Indian students',' lang="en" dir="ltr"')}<a href="en/index.html" lang="en" dir="ltr">English</a></nav>
<p class="fine">الأسعار والرسوم قد تتغير، فراجع الجهة الرسمية دائماً. لسنا وكيلاً لأي جامعة ولا جهة توظيف، ولا نعد بنتيجة مضمونة. حماية البيانات وفق القانون المصري رقم 151 لسنة 2020. آخر تحديث: ديسمبر 2026.</p></div></footer>
<nav class="bb" aria-label="المراحل والأسعار">${[...ST4,'prices'].map(k=>tab(k,ic(k)+`<span>${({study:'الدراسة',abroad:'السفر'})[k]||PG[k].t}</span>`)).join('')}</nav>
<dialog id="dlg" aria-labelledby="dtt"></dialog><div id="toast" role="status"></div>`);
/* start: keep the title written in the page file until the visitor moves */
const T0={k:location.hash.length>1?'':route()+'',t:document.title};
at=route();tidy();
if(IT[at[0]]&&at[1])S.last[at[0]]=at[1];draw();
if(at[1]&&at[0]==='prices')$('#g-'+at[1])?.scrollIntoView({block:'start',behavior:'instant'});else if(at[1]&&$('#ws')&&far())toTop();
window.FD=1;
