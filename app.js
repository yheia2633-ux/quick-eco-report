/* Quick Eco-Report — واجهة تجريبية فقط (HTML/CSS/JS).
   لا يوجد خادم ولا أمان حقيقي: الحسابات وتبديل الأدوار للعرض المحلي فقط،
   والبيانات تُحفظ في localStorage لهذا المتصفح والجهاز فقط ولا تتزامن. */
(()=>{
const K='qer-demo-v1',ST=['جديد','تم استلام البلاغ','قيد الفحص','تم التقييم'],BINS=['ورق','بلاستيك وعلب','مخلفات أخرى'],
EV={correct:'مصنّف بشكل صحيح',partial:'صحيح جزئيًا',wrong:'مصنّف بشكل خاطئ'},SS={pending:'بانتظار الموافقة',approved:'معتمد',rejected:'مرفوض'},RL={student:'طالب',leader:'قائد فصل',admin:'مدير'},
NAV={student:[['home','لوحتي'],['board','لوحة الصدارة']],leader:[['home','لوحة الفصل'],['report','بلاغ جديد'],['requests','طلبات الطلاب'],['board','لوحة الصدارة']],
admin:[['home','لوحة الإدارة'],['classes','الفصول'],['approvals','الحسابات'],['reports','البلاغات والتقييم'],['log','سجل النتائج'],['settings','الإعدادات'],['board','لوحة الصدارة']]};
const $=s=>document.querySelector(s),ago=n=>new Date(Date.now()-n*864e5).toISOString(),
esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
fmt=t=>new Date(t).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});
let db,pg='home';
const seed=()=>{
const U=(id,name,role,classId,status='approved')=>({id,name,role,classId,status}),
R=(n,classId,bins,status,ev,points,d,note='')=>({id:'r'+n,classId,bins,note,at:ago(d),status,eval:ev,points}),
L=(reportId,classId,points,text,d,type='تقييم')=>({id:'g'+Math.random().toString(36).slice(2),at:ago(d),classId,reportId,points,text,type});
return{me:null,settings:{correct:10,partial:5,wrong:0,period:'الفصل الدراسي الأول'},
classes:[{id:'c1',name:'الخامس أ',size:28,prize:''},{id:'c2',name:'الخامس ب',size:24,prize:''},{id:'c3',name:'السادس أ',size:32,prize:''},{id:'c4',name:'السادس ب',size:21,prize:''}],
users:[U('a1','أ. منى الحربي','admin'),U('l1','ليلى أحمد','leader','c1'),U('l2','سارة خالد','leader','c2'),U('l3','نورة سعد','leader','c3'),U('l4','ريم عبدالله','leader','c4','pending'),
U('s1','سلمى عمر','student','c1'),U('s2','دانة ياسر','student','c2'),U('s3','جنى بدر','student','c3'),U('s4','لين ماجد','student','c4'),
U('s5','جود ناصر','student','c1','pending'),U('s6','تالا هاني','student','c2','pending'),U('s7','مها صالح','student','c4','pending')],
reports:[R(1,'c1',['ورق'],ST[3],'correct',10,20,'ورق نظيف'),R(2,'c2',['بلاستيك وعلب'],ST[3],'partial',5,15),R(3,'c3',['ورق','بلاستيك وعلب'],ST[3],'correct',10,12),
R(4,'c3',['مخلفات أخرى'],ST[3],'correct',10,6),R(5,'c4',['ورق'],ST[3],'wrong',0,4,'امتلأت الحاوية'),R(6,'c2',['ورق'],ST[2],null,0,1),R(7,'c4',['مخلفات أخرى'],ST[0],null,0,0,'تحتاج إلى تفريغ')],
log:[L('r1','c1',10,'تصنيف ممتاز دون أخطاء',20),L('r2','c2',5,'وُجدت علب ضمن الورق',15),L('r3','c3',10,'فرز دقيق',12),L('r4','c3',10,'فرز صحيح',6),
L('r5','c4',0,'خلط بين الورق والمخلفات',4),L(null,'c2',2,'مكافأة على نظافة المحطة',3,'تعديل نقاط')]}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch{}};
/* أكواد الدخول التجريبية: 5 أرقام لكل حساب (للعرض فقط وليست آمنة) */
const CODES={a1:'10001',l1:'20001',l2:'20002',l3:'20003',l4:'20004',s1:'30001',s2:'30002',s3:'30003',s4:'30004',s5:'30005',s6:'30006',s7:'30007'};
const gen=()=>{let k;do k=String(10000+Math.floor(Math.random()*90000));while(db.users.some(u=>u.code===k));return k};
const fix=()=>db.users.forEach(u=>{if(!u.code)u.code=CODES[u.id]||gen()});
try{db=JSON.parse(localStorage.getItem(K))}catch{}
if(!db||!db.classes)db=seed();
fix();save();
const me=()=>db.users.find(u=>u.id===db.me),usr=id=>db.users.find(u=>u.id===id),rep=id=>db.reports.find(r=>r.id===id),
cn=id=>(db.classes.find(c=>c.id===id)||{name:'—'}).name,score=id=>db.log.filter(l=>l.classId===id).reduce((a,l)=>a+l.points,0),
rank=()=>db.classes.map(c=>({...c,score:score(c.id),ok:db.reports.filter(r=>r.classId===c.id&&r.eval==='correct').length})).sort((a,b)=>b.score-a.score||b.ok-a.ok),
hasLeader=id=>db.users.some(u=>u.role==='leader'&&u.status==='approved'&&u.classId===id),
openRep=id=>db.reports.find(r=>r.classId===id&&r.status!==ST[3]),
sug=c=>c.size>=30?'رحلة ترفيهية ليوم كامل للفصل':c.size>=25?'حفلة عصائر وفواكه للفصل':'وجبة صحية مشتركة وشهادات تقدير',
is=r=>me()&&me().role===r;
/* واجهات مساعدة */
const empty=t=>`<p class="empty">${t}</p>`,tag=(t,c='')=>`<span class="b ${c}">${t}</span>`,
tw=(h,rows,msg)=>rows.length?`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:empty(msg),
stat=(n,l)=>`<div class="card stat"><b>${n}</b><span>${l}</span></div>`,
btns=id=>`<button class="btn sm" data-a="us" data-id="${id}" data-s="approved">موافقة</button> <button class="btn sm bad" data-a="us" data-id="${id}" data-s="rejected">رفض</button>`,
rowR=(r,adm)=>`<tr><td>#${r.id.slice(1)}</td><td>${esc(cn(r.classId))}</td><td>${esc(r.bins.join('، '))}</td><td>${esc(r.note)||'—'}</td><td>${fmt(r.at)}</td><td>${adm?`<select data-c="st" data-id="${r.id}" aria-label="حالة البلاغ">${ST.map(s=>`<option${s===r.status?' selected':''}>${s}</option>`).join('')}</select>`:tag(r.status,'s'+ST.indexOf(r.status))}</td><td>${r.eval?`${r.points} (${EV[r.eval]})`:'لم يُقيَّم'}</td>${adm?`<td><button class="btn sm" data-a="eval" data-id="${r.id}">تقييم</button></td>`:''}</tr>`,
rt=(l,adm)=>tw(['البلاغ','الفصل','الحاويات الممتلئة','ملاحظة','التاريخ','الحالة','النقاط',...(adm?['إجراء']:[])],[...l].sort((a,b)=>b.at.localeCompare(a.at)).map(r=>rowR(r,adm)),'لا توجد بلاغات حتى الآن.'),
pend=u=>`<div class="card note"><h2>${u.status==='rejected'?'تم رفض طلبك':'طلبك قيد المراجعة'}</h2><p>${u.status==='rejected'?'يمكنك التواصل مع المسؤول عن الفصل.':u.role==='leader'?'طلب قائد الفصل بانتظار موافقة المدير وتعيين الفصل.':hasLeader(u.classId)?`طلبك بانتظار موافقة قائد فصل ${esc(cn(u.classId))}.`:`لا يوجد قائد معتمد لفصل ${esc(cn(u.classId))}، لذلك الطلب بانتظار مراجعة المدير.`}</p><p class="demo">هذه حالة تجريبية؛ جرّب الدخول بحساب آخر لاعتماد الطلب.</p></div>`,
pods=(r,adm)=>`<div class="grid">${r.slice(0,3).map((c,i)=>`<div class="card pod p${i}"><span class="medal">${i+1}</span><b>${esc(c.name)}</b><span>${c.score} نقطة</span><small>الجائزة المقترحة: ${esc(c.prize||sug(c))}</small>${adm?`<button class="btn sm ghost" data-a="prize" data-id="${c.id}">تعديل وصف الجائزة</button>`:''}</div>`).join('')}</div>`;
/* الصفحات */
const V={};
V.login=()=>`<section class="hero"><h1>بلاغ بيئي سريع</h1><p>مسابقة تدوير بين فصول المدرسة: بلّغ عن الحاوية الممتلئة، واكسب النقاط بالفرز الصحيح.</p><p class="demo">وضع تجريبي: الأزرار أدناه تبدّل الدور فقط، وليست حسابات آمنة. البيانات تُحفظ في هذا المتصفح ولا تتزامن مع جهاز آخر.</p></section>
<form class="card" data-f="code"><h2>الدخول بكود</h2><label>كود الدخول (5 أرقام)<input name="k" inputmode="numeric" maxlength="5" required autocomplete="off" placeholder="مثال: 10001"></label><button class="btn">دخول</button></form><details class="card"><summary>أكواد الحسابات التجريبية (للعرض فقط)</summary>${tw(['الاسم','الدور','الكود'],db.users.map(x=>`<tr><td>${esc(x.name)}</td><td>${RL[x.role]}${x.status==='pending'?' — بانتظار الموافقة':''}</td><td dir="ltr" style="text-align:right"><b>${x.code}</b></td></tr>`),'')}</details><h2>أو ادخل بنقرة واحدة</h2><div class="row"><button class="btn" data-a="enter" data-id="s1">طالب معتمد</button><button class="btn" data-a="enter" data-id="s5">طالب بانتظار الموافقة</button><button class="btn" data-a="enter" data-id="l1">قائد فصل (الخامس أ)</button><button class="btn" data-a="enter" data-id="a1">مدير</button></div>
<form class="card" data-f="reg"><h2>تسجيل تجريبي جديد</h2><div class="two"><label>الاسم<input name="n" required maxlength="40"></label><label>الدور<select name="role"><option value="student">طالب (يوافق عليه قائد الفصل)</option><option value="leader">قائد فصل (يوافق عليه المدير)</option></select></label><label>الفصل<select name="c" required>${db.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label></div><button class="btn">إرسال طلب التسجيل</button></form>`;
V.home_student=u=>{if(u.status!=='approved')return pend(u);const r=rank(),i=r.findIndex(c=>c.id===u.classId);return `<h1>مرحبًا ${esc(u.name)}</h1><div class="grid">${stat(esc(cn(u.classId)),'فصلك')}${stat(r[i].score,'نقاط الفصل')}${stat('#'+(i+1),'الترتيب')}</div><h2>بلاغات فصلك</h2>${rt(db.reports.filter(x=>x.classId===u.classId))}<p class="hint">للطلاب صلاحية العرض فقط: لا يمكنهم إرسال بلاغات أو منح نقاط.</p>`};
V.home_leader=u=>{if(u.status!=='approved')return pend(u);const r=rank(),i=r.findIndex(c=>c.id===u.classId),o=openRep(u.classId),pc=db.users.filter(x=>x.role==='student'&&x.classId===u.classId&&x.status==='pending').length;
return `<h1>لوحة فصل ${esc(cn(u.classId))}</h1><div class="grid">${stat(r[i].score,'نقاط الفصل')}${stat('#'+(i+1),'الترتيب')}${stat(pc,'طلبات طلاب معلّقة')}${stat(o?o.status:'لا يوجد','البلاغ المفتوح')}</div><div class="row"><button class="btn" data-a="go" data-p="report">إرسال بلاغ جديد</button></div><h2>بلاغات الفصل</h2>${rt(db.reports.filter(x=>x.classId===u.classId))}`};
V.report=u=>{const o=openRep(u.classId);return `<h1>بلاغ حاوية ممتلئة</h1>${o?`<div class="card warn" role="alert">لا يمكن إرسال بلاغ جديد لأن لدى فصلك بلاغًا لم يُقيَّم بعد (الحالة: ${o.status}). انتظر انتهاء التقييم.</div>`:''}<form class="card" data-f="report" novalidate><fieldset><legend>الحاويات الممتلئة</legend>${BINS.map(b=>`<label class="chk"><input type="checkbox" name="b" value="${b}">${b}</label>`).join('')}</fieldset><label>ملاحظة (اختياري)<textarea name="note" maxlength="120"></textarea></label><p class="hint">الفصل: ${esc(cn(u.classId))}. إرسال البلاغ لا يمنح نقاطًا؛ المدير وحده يقيّم ويمنح النقاط.</p><button class="btn">إرسال البلاغ</button></form>`};
V.requests=u=>`<h1>طلبات تسجيل الطلاب (تجريبي)</h1>`+tw(['الاسم','الحالة','إجراء'],db.users.filter(x=>x.role==='student'&&x.classId===u.classId).map(x=>`<tr><td>${esc(x.name)}</td><td>${tag(SS[x.status],x.status)}</td><td>${x.status==='pending'?btns(x.id):'—'}</td></tr>`),'لا توجد طلبات.');
V.home_admin=()=>{const r=db.reports;return `<h1>لوحة الإدارة</h1><div class="grid">${stat(db.classes.length,'إجمالي الفصول')}${stat(r.filter(x=>x.status===ST[0]).length,'بلاغات جديدة')}${stat(r.filter(x=>x.status!==ST[3]).length,'بلاغات بانتظار المراجعة')}${stat(db.users.filter(x=>x.status==='pending').length,'حسابات معلّقة')}</div><h2>المتصدرون الآن</h2>${pods(rank())}`};
V.classes=()=>`<h1>إدارة الفصول</h1><form class="card inl" data-f="addc"><label>اسم الفصل<input name="n" required maxlength="30"></label><label>عدد الطلاب<input name="s" type="number" min="1" max="60" required></label><button class="btn">إضافة فصل</button></form>`+tw(['الفصل','الطلاب','النقاط','إجراءات'],rank().map(c=>`<tr><td>${esc(c.name)}</td><td>${c.size}</td><td>${c.score}</td><td><button class="btn sm" data-a="editc" data-id="${c.id}">تعديل</button> <button class="btn sm ghost" data-a="adj" data-id="${c.id}">تعديل النقاط</button> <button class="btn sm bad" data-a="delc" data-id="${c.id}">حذف</button></td></tr>`),'لا توجد فصول. أضف فصلًا للبدء.');
V.approvals=()=>{const st=x=>tag(SS[x.status],x.status);return `<h1>اعتماد الحسابات (تجريبي)</h1><h2>طلبات قادة الفصول</h2>`+tw(['الاسم','الفصل','الحالة','إجراء'],db.users.filter(x=>x.role==='leader').map(x=>`<tr><td>${esc(x.name)}</td><td>${x.status==='pending'?`<select id="sel-${x.id}" aria-label="تعيين الفصل">${db.classes.map(c=>`<option value="${c.id}"${c.id===x.classId?' selected':''}>${esc(c.name)}</option>`).join('')}</select>`:esc(cn(x.classId))}</td><td>${st(x)}</td><td>${x.status==='pending'?`<button class="btn sm" data-a="lead" data-id="${x.id}" data-s="approved">اعتماد وتعيين الفصل</button> <button class="btn sm bad" data-a="lead" data-id="${x.id}" data-s="rejected">رفض</button>`:'—'}</td></tr>`),'لا توجد طلبات.')+`<h2>حالة الطلاب</h2>`+tw(['الاسم','الفصل','الحالة','إجراء'],db.users.filter(x=>x.role==='student').map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(cn(x.classId))}</td><td>${st(x)}</td><td>${x.status==='pending'?btns(x.id):'—'}</td></tr>`),'لا يوجد طلاب.')};
V.reports=()=>`<h1>البلاغات والتقييم</h1>${rt(db.reports,1)}`;
V.log=()=>`<h1>سجل النتائج (للمدير فقط)</h1>`+tw(['التاريخ','الفصل','البلاغ','النوع','النقاط','الشرح'],[...db.log].sort((a,b)=>b.at.localeCompare(a.at)).map(g=>`<tr><td>${fmt(g.at)}</td><td>${esc(cn(g.classId))}</td><td>${g.reportId?'#'+g.reportId.slice(1):'—'}</td><td>${g.type}</td><td dir="ltr" style="text-align:right">${g.points>0?'+':''}${g.points}</td><td>${esc(g.text)}</td></tr>`),'لا توجد سجلات.');
V.settings=()=>{const s=db.settings,n=(k,l)=>`<label>${l}<input type="number" name="${k}" min="0" max="100" required value="${s[k]}"></label>`;return `<h1>الإعدادات</h1><form class="card" data-f="set"><h2>نقاط التقييم</h2><div class="grid">${n('correct','فرز صحيح')}${n('partial','صحيح جزئيًا')}${n('wrong','فرز خاطئ')}</div><label>فترة المسابقة<input name="period" required maxlength="40" value="${esc(s.period)}"></label><p class="hint">القواعد: يقيّم المدير كل بلاغ، فيُمنح الفصل النقاط حسب جودة الفرز. عند التعادل يُفضَّل الفصل الأكثر بلاغات صحيحة بالكامل.</p><button class="btn">حفظ الإعدادات</button></form><div class="card"><h2>بيانات العرض</h2><p>تُحفظ التغييرات في هذا المتصفح فقط. إعادة الضبط تستعيد البيانات الأصلية.</p><button class="btn bad" data-a="reset">إعادة ضبط بيانات العرض</button></div>`};
V.board=u=>`<h1>لوحة الصدارة</h1><p class="hint">الفترة: ${esc(db.settings.period)}</p><h2>الفائزون الثلاثة الأوائل (نهاية الفصل)</h2>${pods(rank(),u.role==='admin')}<p class="hint">اقتراح الجائزة تقديري حسب عدد الطلاب، ولا تُمنح جوائز حقيقية تلقائيًا.</p><h2>ترتيب الفصول</h2>`+tw(['الترتيب','الفصل','عدد الطلاب','بلاغات صحيحة بالكامل','النقاط'],rank().map((c,i)=>`<tr><td>${i+1}</td><td>${esc(c.name)}</td><td>${c.size}</td><td>${c.ok}</td><td><b>${c.score}</b></td></tr>`),'لا توجد فصول.');
/* العرض */
function render(){const u=me(),app=$('#app');$('#who').hidden=$('#out').hidden=!u;
if(!u){$('#nav').innerHTML='';app.innerHTML=V.login();lab();return}
const nav=u.status==='approved'?NAV[u.role]:[NAV[u.role][0]];if(!nav.some(n=>n[0]===pg))pg='home';
$('#who').textContent=`${u.name} — ${RL[u.role]} (تجريبي)`;
$('#nav').innerHTML=nav.map(n=>`<button data-a="go" data-p="${n[0]}"${n[0]===pg?' aria-current="page"':''}>${n[1]}</button>`).join('');
app.innerHTML=V[pg==='home'?'home_'+u.role:pg](u);lab()}
/* تسميات الأعمدة لعرض الجداول كبطاقات على الموبايل */
function lab(){document.querySelectorAll('#app table').forEach(t=>{const h=[...t.querySelectorAll('th')].map(x=>x.textContent);t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>c.dataset.l=h[i]||''))})}
/* رسائل وحوارات */
const T=$('#toast'),M=$('#dlg');let tm,mf;
const say=(m,bad)=>{T.textContent=m;T.className='show'+(bad?' bad':'');clearTimeout(tm);tm=setTimeout(()=>T.className='',3500)};
const modal=(t,body,fn,btn='حفظ')=>{M.innerHTML=`<form method="dialog"><h2>${esc(t)}</h2>${body}<p class="err" role="alert"></p><div class="row"><button class="btn">${btn}</button><button class="btn ghost" value="x" formnovalidate>إلغاء</button></div></form>`;mf=fn;M.showModal()};
M.addEventListener('submit',e=>{e.preventDefault();if(e.submitter&&e.submitter.value==='x')return M.close();const er=mf(new FormData(e.target));if(er)M.querySelector('.err').textContent=er;else M.close()});
M.addEventListener('change',e=>{if(e.target.id==='evs')M.querySelector('[name=pts]').value=db.settings[e.target.value]});
const adm=f=>d=>is('admin')?f(d):say('هذا الإجراء للمدير فقط.',1),
fld=(l,n,v='',x='')=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`,
done=m=>{save();render();say(m)};
/* الإجراءات */
const A={
enter:d=>{db.me=d.id;pg='home';save();render()},
out:()=>{db.me=null;save();render()},
go:d=>{pg=d.p;render()},
reset:()=>modal('إعادة ضبط بيانات العرض','<p>سيتم حذف كل التغييرات واستعادة البيانات الأصلية. هل أنت متأكد؟</p>',()=>{db=seed();fix();pg='home';done('تمت إعادة ضبط بيانات العرض.')},'نعم، أعد الضبط'),
us:d=>{const u=me(),x=usr(d.id);if(!x||x.role!=='student'||!(u.role==='admin'||(u.role==='leader'&&u.status==='approved'&&u.classId===x.classId)))return say('غير مسموح لك بهذا الإجراء.',1);x.status=d.s;done(d.s==='approved'?'تمت الموافقة على الطالب.':'تم رفض الطلب.')},
lead:adm(d=>{const x=usr(d.id);x.status=d.s;if(d.s==='approved')x.classId=$('#sel-'+d.id).value;done(d.s==='approved'?`تم اعتماد القائد وتعيينه لفصل ${cn(x.classId)}.`:'تم رفض الطلب.')}),
eval:adm(d=>{const r=rep(d.id),pre=r.eval||'correct';modal(`تقييم البلاغ #${r.id.slice(1)} — ${cn(r.classId)}`,`<label>جودة الفرز<select name="ev" id="evs">${Object.entries(EV).map(([k,v])=>`<option value="${k}"${k===pre?' selected':''}>${v}</option>`).join('')}</select></label><label>النقاط<input type="number" name="pts" min="0" max="100" required value="${r.eval?r.points:db.settings[pre]}"></label><label>الشرح<textarea name="why" required maxlength="140"></textarea></label>`,f=>{const p=+f.get('pts'),w=f.get('why').trim();if(!(p>=0&&p<=100))return 'النقاط يجب أن تكون بين 0 و100.';if(!w)return 'اكتب شرحًا مختصرًا.';const first=!r.eval;db.log.push({id:'g'+Date.now(),at:new Date().toISOString(),classId:r.classId,reportId:r.id,points:p-(r.points||0),text:w+' — '+EV[f.get('ev')],type:first?'تقييم':'تعديل تقييم'});r.eval=f.get('ev');r.points=p;r.status=ST[3];done('تم حفظ التقييم وتحديث الترتيب فورًا.')})}),
adj:adm(d=>modal('تعديل نقاط '+cn(d.id),`<label>التغيير (موجب أو سالب)<input type="number" name="p" step="1" min="-100" max="100" required></label><label>السبب<textarea name="w" required maxlength="140"></textarea></label>`,f=>{const p=+f.get('p');if(!p)return 'أدخل قيمة غير صفرية.';if(!f.get('w').trim())return 'اكتب السبب.';db.log.push({id:'g'+Date.now(),at:new Date().toISOString(),classId:d.id,reportId:null,points:p,text:f.get('w').trim(),type:'تعديل نقاط'});done('تم تعديل النقاط.')})),
prize:adm(d=>{const c=db.classes.find(x=>x.id===d.id);modal('وصف الجائزة — '+c.name,`<label>الوصف<textarea name="p" maxlength="100">${esc(c.prize||sug(c))}</textarea></label><p class="hint">وصف تجريبي فقط ولا يمنح جائزة فعلية.</p>`,f=>{c.prize=f.get('p').trim();done('تم حفظ وصف الجائزة.')})}),
editc:adm(d=>{const c=db.classes.find(x=>x.id===d.id);modal('تعديل الفصل',fld('الاسم','n',c.name,'required maxlength="30"')+fld('عدد الطلاب','s',c.size,'type="number" min="1" max="60" required'),f=>{const n=f.get('n').trim(),s=+f.get('s');if(!n||!(s>=1))return 'أدخل اسمًا وعددًا صحيحًا.';c.name=n;c.size=s;done('تم تحديث الفصل.')})}),
delc:adm(d=>{if(db.reports.some(r=>r.classId===d.id)||db.users.some(u=>u.classId===d.id))return say('لا يمكن حذف فصل لديه بلاغات أو حسابات.',1);modal('حذف الفصل','<p>هل تريد حذف هذا الفصل؟</p>',()=>{db.classes=db.classes.filter(c=>c.id!==d.id);db.log=db.log.filter(l=>l.classId!==d.id);done('تم حذف الفصل.')},'حذف')})};
const F={
reg:f=>{const n=f.get('n').trim();if(n.length<3)return say('أدخل اسمًا من ثلاثة أحرف على الأقل.',1);const u={id:'u'+Date.now(),name:n,role:f.get('role'),classId:f.get('c'),status:'pending',code:gen()};db.users.push(u);db.me=u.id;pg='home';done('تم إنشاء طلب التسجيل التجريبي، وهو بانتظار الموافقة.');modal('تم إنشاء طلبك',`<p>كود دخولك التجريبي: <b dir="ltr">${u.code}</b></p><p class="hint">احتفظ بالكود لتدخل به لاحقًا.</p>`,()=>{},'حسنًا')},
report:f=>{const u=me(),b=BINS.filter(x=>f.getAll('b').includes(x));if(u.role!=='leader'||u.status!=='approved')return say('الإرسال لقادة الفصول المعتمدين فقط.',1);if(!b.length)return say('اختر حاوية ممتلئة واحدة على الأقل.',1);if(openRep(u.classId))return say('لا يمكن إرسال بلاغ جديد قبل تقييم البلاغ الحالي.',1);db.reports.push({id:'r'+(Math.max(0,...db.reports.map(r=>+r.id.slice(1)))+1),classId:u.classId,bins:b,note:f.get('note').trim(),at:new Date().toISOString(),status:ST[0],eval:null,points:0});pg='home';done('تم إرسال البلاغ بنجاح، وسيراجعه المدير.')},
addc:adm(f=>{}),set:f=>{}};
F.addc=f=>{if(!is('admin'))return say('هذا الإجراء للمدير فقط.',1);const n=f.get('n').trim(),s=+f.get('s');if(!n||!(s>=1))return say('أدخل اسم الفصل وعدد الطلاب.',1);if(db.classes.some(c=>c.name===n))return say('اسم الفصل موجود مسبقًا.',1);db.classes.push({id:'c'+Date.now(),name:n,size:s,prize:''});done('تمت إضافة الفصل.')};
F.set=f=>{if(!is('admin'))return say('هذا الإجراء للمدير فقط.',1);for(const k of['correct','partial','wrong'])db.settings[k]=Math.max(0,+f.get(k)||0);db.settings.period=f.get('period').trim()||db.settings.period;done('تم حفظ الإعدادات.')};
F.code=f=>{const k=String(f.get('k')).trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);if(!/^\d{5}$/.test(k))return say('اكتب كودًا من 5 أرقام.',1);const u=db.users.find(x=>x.code===k);if(!u)return say('الكود غير صحيح. جرّب كودًا من القائمة التجريبية.',1);db.me=u.id;pg='home';save();render();say('مرحبًا '+u.name)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');if(f){e.preventDefault();F[f.dataset.f](new FormData(f))}});
document.addEventListener('change',e=>{const s=e.target;if(s.dataset.c!=='st')return;if(!is('admin'))return;const r=rep(s.dataset.id);if(s.value===ST[3]&&!r.eval){say('قيّم البلاغ أولًا بزر «تقييم».',1);return render()}if(s.value!==ST[3]&&r.eval){say('البلاغ المُقيَّم لا يمكن إعادته لحالة سابقة.',1);return render()}r.status=s.value;done('تم تحديث حالة البلاغ.')});
render();
})();