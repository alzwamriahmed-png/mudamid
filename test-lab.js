'use strict';
(function(){
var KEY='mudamid_test_lab_v1',centers=['مركز صلالة الغربية الصحي','مركز السعادة الصحي','مركز عوقد الصحي'];
var roles={employee:'موظف',center_admin:'مسؤول المركز',super_admin:'المسؤول العام'};
var $=function(id){return document.getElementById(id);};
var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var seed=function(){return {employees:[{id:'e1',name:'سالم بن أحمد',job:'مضمد',center:centers[0]},{id:'e2',name:'مريم بنت علي',job:'ممرضة',center:centers[0]},{id:'e3',name:'خالد بن سعيد',job:'مضمد',center:centers[1]}],works:[{id:1,title:'تجهيز غرفة المعاينة',detail:'تجهيز غرفتين وتوثيق الكميات',employee:'e1',center:centers[0],status:'مسجل'},{id:2,title:'دورة تعقيم أدوات',detail:'تعقيم 12 قطعة · بواسطة الجهاز',employee:'e2',center:centers[0],status:'بانتظار المراجعة'}],reports:[{id:1,title:'نقص مستلزمات تضميد',detail:'نقص شاش وقطن في غرفة المعاينة',employee:'e1',center:centers[0],status:'جديد'}],reviews:[],log:[],next:3};};
var load=function(){try{var x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.works)&&Array.isArray(x.reports)&&Array.isArray(x.log))return x;}catch(e){}return seed();};
var state=load(),role='employee',center=centers[0],section='home';
var save=function(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){alert('تعذر حفظ بيانات التجربة محلياً.');}};
var log=function(action,result){state.log.unshift({at:new Date().toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}),role:roles[role],center:center,action:action,result:result||'تم'});state.log=state.log.slice(0,100);save();};
function kpi(n,label){return '<div class="test-lab-kpi"><b>'+n+'</b><small>'+label+'</small></div>';}
function record(title,detail,status,actions){return '<article class="test-lab-record"><b>'+esc(title)+'</b><p>'+esc(detail||'')+'</p><small>'+esc(status||'')+'</small>'+(actions?'<div class="test-lab-actions">'+actions+'</div>':'')+'</article>';}
function empty(t){return '<div class="test-lab-empty">'+esc(t)+'</div>';}
function open(){
var p=$('contentPanel');if(!p)return;
p.innerHTML='<div class="panel-head"><div><h2>مختبر تجربة التطبيق</h2><p>جرّب واجهات MUDAMID بأدوار مختلفة وبيانات افتراضية معزولة.</p></div></div><div class="test-lab-shell"><div class="test-lab-banner"><b>⚠ وضع تجربة معزول</b><p>كل البيانات والتغييرات هنا تجريبية ومحفوظة محلياً على هذا الجهاز فقط. لا يتم إنشاء حسابات أو الاتصال ببيانات الموظفين أو تعديل قاعدة بيانات MUDAMID الحقيقية.</p></div><section class="test-lab-controls"><label>الدور المراد تجربته<select id="tlRole">'+Object.keys(roles).map(function(k){return '<option value="'+k+'" '+(k===role?'selected':'')+'>'+roles[k]+'</option>';}).join('')+'</select></label><label>المركز الصحي<select id="tlCenter">'+centers.map(function(c){return '<option '+(c===center?'selected':'')+'>'+c+'</option>';}).join('')+'</select></label><div class="test-lab-actions"><button type="button" id="tlStart">بدء التجربة بهذا الدور</button><button type="button" id="tlReset">إعادة ضبط بيانات التجربة</button></div><div class="test-lab-actions"><button type="button" id="tlExit">العودة إلى لوحة المسؤول العام</button></div></section><div class="test-lab-role-grid">'+Object.keys(roles).map(function(k){return '<button type="button" class="test-lab-role '+(k===role?'active':'')+'" data-tl-role="'+k+'">'+roles[k]+'</button>';}).join('')+'</div><div id="tlWorkspace"></div><section class="test-lab-card"><div class="panel-head"><div><h3>سجل التجارب والاختبارات</h3><p>العمليات التي أجريتها داخل المختبر ونتائجها.</p></div><button type="button" class="outline small-btn" id="tlClearLog">مسح سجل التجربة</button></div><ol class="test-lab-log">'+(state.log.length?state.log.map(function(x){return '<li><b>'+esc(x.action)+'</b> — '+esc(x.role)+' · '+esc(x.center)+'<br><small>'+esc(x.at)+' · '+esc(x.result)+'</small></li>';}).join(''):'<li class="test-lab-empty">لم تُسجل اختبارات بعد.</li>')+'</ol></section></div>';
$('tlRole').onchange=function(e){role=e.target.value;};$('tlCenter').onchange=function(e){center=e.target.value;};
$('tlStart').onclick=function(){role=$('tlRole').value;center=$('tlCenter').value;section='home';log('بدء تجربة '+roles[role]);render();};
$('tlReset').onclick=function(){if(!confirm('إعادة البيانات التجريبية إلى حالتها الافتراضية؟ لن تتأثر أي بيانات حقيقية.'))return;state=seed();save();log('إعادة ضبط بيانات التجربة');open();};
$('tlExit').onclick=function(){var b=document.querySelector('[data-section="management"]');if(b)b.click();else p.innerHTML='<h2>لوحة المسؤول العام</h2>';};
$('tlClearLog').onclick=function(){if(!confirm('مسح سجل الاختبارات التجريبي؟'))return;state.log=[];save();open();};
document.querySelectorAll('[data-tl-role]').forEach(function(b){b.onclick=function(){$('tlRole').value=b.dataset.tlRole;role=b.dataset.tlRole;document.querySelectorAll('[data-tl-role]').forEach(function(x){x.classList.toggle('active',x===b);});};});
render();
}
function render(){
var w=$('tlWorkspace');if(!w)return;
var nav=role==='employee'?[['home','الرئيسية'],['works','أعمالي'],['reports','بلاغاتي'],['profile','ملفي']]:role==='center_admin'?[['home','لوحة المركز'],['employees','الموظفون'],['works','مراجعة الأعمال'],['reports','البلاغات'],['messages','الرسائل']]:[['home','نظرة عامة'],['centers','المراكز'],['employees','الموظفون'],['reports','البلاغات'],['audit','سجل النظام']];
w.innerHTML='<section class="test-lab-card"><div class="panel-head"><div><h3>أنت الآن تجرب: '+roles[role]+'</h3><p>'+esc(center)+' · بيانات افتراضية</p></div><span class="tag">وضع التجربة</span></div><div class="test-lab-nav">'+nav.map(function(x){return '<button type="button" data-tl-section="'+x[0]+'" class="'+(section===x[0]?'active':'')+'">'+x[1]+'</button>';}).join('')+'</div><div id="tlPage"></div></section>';
document.querySelectorAll('[data-tl-section]').forEach(function(b){b.onclick=function(){section=b.dataset.tlSection;render();};});
var page=$('tlPage'),emps=state.employees.filter(function(e){return role==='super_admin'||e.center===center;}),works=state.works.filter(function(x){return role==='super_admin'||x.center===center;}),reports=state.reports.filter(function(x){return role==='super_admin'||x.center===center;});
if(section==='home'){
page.innerHTML='<div class="test-lab-kpis">'+kpi(role==='employee'?works.filter(function(x){return x.employee==='e1';}).length:works.length,'سجلات الأعمال')+kpi(reports.filter(function(x){return x.status!=='مغلق';}).length,'بلاغات نشطة')+kpi(emps.length,'الموظفون')+'</div><p class="small-note">هذه مؤشرات توضيحية محسوبة من بيانات المختبر وليست من قاعدة البيانات الحقيقية.</p><div class="test-lab-actions"><button type="button" data-tl-go="works">استعراض الأعمال</button><button type="button" data-tl-go="reports">متابعة البلاغات</button></div>';
page.querySelectorAll('[data-tl-go]').forEach(function(b){b.onclick=function(){section=b.dataset.tlGo;render();};});
}else if(section==='works'){
page.innerHTML='<h3>'+(role==='employee'?'أعمالي التجريبية':'سجلات الأعمال التجريبية')+'</h3>'+(role==='employee'?'<form id="tlWorkForm" class="test-lab-form"><label>نوع العمل</label><select id="tlWorkType"><option>عمل يومي</option><option>تعقيم</option></select><input id="tlWorkTitle" required maxlength="120" placeholder="عنوان العمل"><textarea id="tlWorkDetail" maxlength="500" placeholder="تفاصيل العمل"></textarea><button class="primary" type="submit">حفظ عمل تجريبي</button></form>':'')+(works.map(function(x){return record(x.title,x.detail,x.status,role==='center_admin'?'<button data-tl-review="'+x.id+'">تسجيل مراجعة تجريبية</button>':'');}).join('')||empty('لا توجد أعمال في هذا المركز التجريبي.'));
if($('tlWorkForm'))$('tlWorkForm').onsubmit=function(e){e.preventDefault();state.works.unshift({id:state.next++,title:$('tlWorkTitle').value.trim(),detail:$('tlWorkDetail').value.trim(),employee:'e1',center:center,status:'مسجل'});log('إضافة سجل عمل تجريبي');render();};
page.querySelectorAll('[data-tl-review]').forEach(function(b){b.onclick=function(){state.reviews.unshift({work:Number(b.dataset.tlReview),center:center});log('مراجعة عمل تجريبي رقم '+b.dataset.tlReview);render();};});
}else if(section==='reports'){
page.innerHTML='<h3>البلاغات التجريبية</h3>'+(role==='employee'?'<form id="tlReportForm" class="test-lab-form"><input id="tlReportTitle" required maxlength="120" placeholder="عنوان البلاغ"><textarea id="tlReportDetail" required maxlength="1000" placeholder="اشرح المشكلة"></textarea><button class="primary" type="submit">إرسال بلاغ تجريبي</button></form>':'')+(reports.map(function(x){return record(x.title,x.detail,x.status,role!=='employee'&&x.status!=='مغلق'?'<button data-tl-close="'+x.id+'">إغلاق تجريبي</button>':'');}).join('')||empty('لا توجد بلاغات تجريبية.'));
if($('tlReportForm'))$('tlReportForm').onsubmit=function(e){e.preventDefault();state.reports.unshift({id:state.next++,title:$('tlReportTitle').value.trim(),detail:$('tlReportDetail').value.trim(),employee:'e1',center:center,status:'جديد'});log('إرسال بلاغ تجريبي');render();};
page.querySelectorAll('[data-tl-close]').forEach(function(b){b.onclick=function(){var x=state.reports.find(function(y){return y.id===Number(b.dataset.tlClose);});if(x)x.status='مغلق';log('إغلاق بلاغ تجريبي رقم '+b.dataset.tlClose);render();};});
}else if(section==='employees'){page.innerHTML='<h3>موظفو '+(role==='super_admin'?'جميع المراكز':esc(center))+'</h3>'+emps.map(function(x){return record(x.name,x.job+' · '+x.center,'موظف تجريبي');}).join('');}
else if(section==='centers'){page.innerHTML='<h3>المراكز التجريبية</h3>'+centers.map(function(c){return record(c,'مركز افتراضي','نشط');}).join('');}
else if(section==='messages'){page.innerHTML='<h3>رسالة تجريبية للموظفين</h3><form id="tlMessageForm" class="test-lab-form"><textarea id="tlMessage" required maxlength="500" placeholder="اكتب رسالة تجريبية"></textarea><button class="primary" type="submit">إرسال داخل المختبر</button></form><p class="small-note">لن تصل الرسالة إلى أي موظف حقيقي.</p>';$('tlMessageForm').onsubmit=function(e){e.preventDefault();log('إنشاء رسالة تجريبية: '+$('tlMessage').value.trim());alert('تم تسجيل الرسالة داخل المختبر فقط.');render();};}
else if(section==='profile'){page.innerHTML=record('سالم بن أحمد','الرقم الوظيفي التجريبي: DEMO-001 · '+center,'ملف تجريبي');}
else if(section==='audit'){page.innerHTML='<h3>سجل عمليات النظام التجريبي</h3>'+(state.log.map(function(x){return record(x.action,x.role+' · '+x.center,x.result);}).join('')||empty('لا توجد عمليات مسجلة بعد.'));}
else{page.innerHTML=empty('اختر قسماً من القائمة لبدء التجربة.');}
}
function mountEntry(){
var tag=$('roleTag'),agg=document.querySelector('.super-aggregate');
if(!tag||!agg||!tag.textContent.includes('المسؤول العام')||$('openTestLab'))return;
var b=document.createElement('button');b.type='button';b.id='openTestLab';b.className='test-lab-entry';b.innerHTML='<span aria-hidden="true">🧪</span><span><b>مختبر تجربة التطبيق</b><small>تجربة الموظف ومسؤول المركز والمسؤول العام ببيانات معزولة</small></span>';b.onclick=open;agg.appendChild(b);
}
var observer=new MutationObserver(mountEntry);
function start(){if($('contentPanel'))observer.observe($('contentPanel'),{childList:true,subtree:true});mountEntry();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.MudamidTestLab={open:open};
})();