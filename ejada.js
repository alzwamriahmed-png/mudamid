(()=>{
'use strict';
const DB='mudamid-ejada-local-v1',STORE='data',KEY='main';
let dbp,root,currentData={goals:[]},progressError='';
const $=s=>root.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Muscat'}).format(new Date());
const year=new Date().getFullYear();
const defaultFrom=year+'-01-01',defaultTo=year+'-12-31';
const SOURCES=[
 {id:'daily_rooms',group:'daily',section:'الأعمال اليومية',label:'الغرف المجهزة',unit:'غرفة'},
 {id:'daily_cotton',group:'daily',section:'الأعمال اليومية',label:'القطن المجهز',unit:'كمية'},
 {id:'daily_gauze',group:'daily',section:'الأعمال اليومية',label:'الشاش المجهز',unit:'كمية'},
 {id:'daily_extra_quantity',group:'daily',section:'الأعمال اليومية',label:'الأعمال الإضافية',unit:'كمية',custom:true},
 {id:'ster_total_quantity',group:'ster',section:'سجلات التعقيم',label:'الأدوات والقطع المعقمة',unit:'قطعة'},
 {id:'ster_cycle_count',group:'ster',section:'سجلات التعقيم',label:'دورات التعقيم',unit:'دورة'},
 {id:'ster_item_quantity',group:'ster',section:'سجلات التعقيم',label:'أداة محددة',unit:'قطعة',custom:true,excludeAll:true},
 {id:'coverage_count',group:'coverage',section:'غرفة المعاينة',label:'مرات التغطية والمساعدة',unit:'مرة'},
 {id:'coverage_patients',group:'coverage',section:'غرفة المعاينة',label:'عدد المرضى',unit:'مريض'},
 {id:'initiative_count',group:'initiatives',section:'المبادرات',label:'المبادرات المسجلة',unit:'مبادرة'},
 {id:'manual',section:'قياس يدوي',label:'مؤشر يدوي',unit:'وحدة'}
];
const SOURCE_GROUPS=[
 {id:'daily',label:'الأعمال اليومية',all:true},
 {id:'ster',label:'سجلات التعقيم',all:true},
 {id:'coverage',label:'غرفة المعاينة',all:true},
 {id:'initiatives',label:'المبادرات',all:true}
];
const sourceById=x=>SOURCES.find(s=>s.id===x);
const num=x=>Number.isFinite(Number(x))?Number(x):0;
const pct=(actual,target)=>target>0?Math.min(100,Math.max(0,actual/target*100)):0;
const statusFor=value=>value>=80?'green':value>=35?'yellow':'red';
const statusLabel=s=>s==='green'?'تحقق المستهدف':s==='yellow'?'قريب من الهدف':'بحاجة إلى تحسين';
function db(){return dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
async function get(){const d=await db();return new Promise((ok,no)=>{const r=d.transaction(STORE).objectStore(STORE).get(KEY);r.onsuccess=()=>{const v=r.result||{goals:[]};v.goals=(v.goals||[]).map(g=>{if(Array.isArray(g.results))return g;return {...g,weight:num(g.weight),periodStart:g.periodStart||defaultFrom,periodEnd:g.periodEnd||defaultTo,results:[{id:id(),title:g.result||'متابعة الإنجاز السابق',weight:100,target:num(g.target),unit:g.unit||'وحدة',warningAt:60,successAt:100,indicators:[{id:id(),source:'manual',label:'القيمة المسجلة سابقاً',target:num(g.target),actual:num(g.actual),weight:100,unit:g.unit||'وحدة'}],entries:g.entries||[]}]}});v.cycles=v.cycles&&typeof v.cycles==='object'?v.cycles:{};const employeeKey=String(window.MudamidCurrentEmployeeId||'device');if(!v.cycles[employeeKey]&&v.cycle&&Object.keys(v.cycles).length===0)v.cycles[employeeKey]=v.cycle;v.cycle=v.cycles[employeeKey]||{stage:0,rank:null,history:[],pending:null,completed:false};ok(v)};r.onerror=()=>no(r.error)})}
async function put(v){const employeeKey=String(window.MudamidCurrentEmployeeId||'device');v.cycles=v.cycles&&typeof v.cycles==='object'?v.cycles:{};if(v.cycle)v.cycles[employeeKey]=v.cycle;delete v.cycle;const d=await db();return new Promise((ok,no)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(v,KEY);t.oncomplete=()=>ok(true);t.onerror=()=>no(t.error||new Error('تعذر حفظ البيانات'));t.onabort=()=>no(t.error||new Error('تم إلغاء حفظ البيانات'))})}
function toast(t,error=false){let n=document.getElementById('ejadaToast');if(!n){n=document.createElement('div');n.id='ejadaToast';n.className='mudamid-toast';document.body.append(n)}n.classList.toggle('is-error',error);n.innerHTML='<span class="'+(error?'mudamid-toast-symbol':'mudamid-toast-check')+'">'+(error?'!':'✓')+'</span>'+esc(t);n.classList.add('is-visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>n.classList.remove('is-visible'),2200)}
function indicatorValue(ind,data){
 if(ind.source==='manual')return num(ind.actual);
 const daily=data.daily||[],ster=data.ster||[];
 if(ind.source==='daily_rooms')return daily.reduce((s,r)=>s+num(r.room_preparation_count),0);
 if(ind.source==='daily_cotton')return daily.reduce((s,r)=>s+num(r.cotton_quantity),0);
 if(ind.source==='daily_gauze')return daily.reduce((s,r)=>s+num(r.gauze_quantity),0);
 if(ind.source==='daily_extra_quantity')return daily.reduce((s,r)=>s+(Array.isArray(r.additional_work_items)?r.additional_work_items.filter(x=>ind.itemName==='*'||String(x.name||'').trim()===String(ind.itemName||'').trim()).reduce((a,x)=>a+num(x.quantity),0):0),0);
 if(ind.source==='ster_total_quantity')return ster.reduce((s,r)=>s+num(r.quantity),0);
 if(ind.source==='ster_cycle_count')return new Set(ster.map(r=>r.batch_id).filter(Boolean)).size;
 if(ind.source==='ster_item_quantity')return ster.filter(r=>String(r.item_name||'').trim()===String(ind.itemName||'').trim()).reduce((s,r)=>s+num(r.quantity),0);
 if(ind.source==='coverage_count')return (data.coverage||[]).length;
 if(ind.source==='coverage_patients')return (data.coverage||[]).reduce((s,r)=>s+num(r.patients_count),0);
 if(ind.source==='initiative_count')return (data.initiatives||[]).length;
 return 0;
}
async function calculate(){
 progressError='';
 for(const g of currentData.goals){
  const chosen=(g.results||[]).flatMap(r=>r.indicators||[]).filter(i=>i.source!=='manual');
  if(!chosen.length){g._results=(g.results||[]).map(r=>calcResult(r,{}));continue}
  if(!window.MudamidWorkData?.load){progressError='تعذر الوصول إلى سجلات الأعمال حالياً؛ يمكنك متابعة المؤشرات اليدوية.';g._results=(g.results||[]).map(r=>calcResult(r,{}));continue}
  try{
   const data=await window.MudamidWorkData.load(chosen,g.periodStart||defaultFrom,g.periodEnd||defaultTo);
   g._results=(g.results||[]).map(r=>calcResult(r,data));
  }catch(e){progressError=e.message||'تعذر قراءة سجلات الأعمال';g._results=(g.results||[]).map(r=>calcResult(r,{}))}
 }
}
function calcResult(r,data){
 const inds=(r.indicators||[]).map(i=>({...i,actual:indicatorValue(i,data),progress:pct(indicatorValue(i,data),num(i.target))}));
 const value=inds.length?inds.reduce((s,i)=>s+i.progress,0)/inds.length:0;
 return {...r,_indicators:inds,_progress:value,_status:statusFor(value)};
}
function resultMarkup(r){
 const st=r._status||statusFor(r._progress||0),v=Math.round(r._progress||0);
 return '<article class="ejada-result-card ejada-'+st+'"><div class="ejada-result-top"><div><b>'+esc(r.title)+'</b><small>وزن النتيجة '+num(r.weight)+'%</small></div><span class="ejada-state">'+statusLabel(st)+'</span></div><div class="ejada-progress-line"><i style="width:'+Math.min(100,v)+'%"></i></div><div class="ejada-result-foot"><b>'+v+'%</b><small>'+(r._indicators||[]).length+' مؤشرات مرتبطة</small></div></article>';
}
function goalProgress(g){
 const rs=g._results||g.results||[],w=rs.reduce((s,r)=>s+num(r.weight),0);
 return w?rs.reduce((s,r)=>s+(r._progress??0)*num(r.weight),0)/w:0;
}
const SEEN_GOALS_KEY='mudamid_ejada_goals_seen_v1';
function readSeenGoals(){try{return new Set(JSON.parse(localStorage.getItem(SEEN_GOALS_KEY)||'[]').map(String))}catch(e){return new Set()}}
function markGoalsSeen(ids){try{const seen=readSeenGoals();ids.forEach(x=>seen.add(String(x)));localStorage.setItem(SEEN_GOALS_KEY,JSON.stringify([...seen]))}catch(e){}}
function completedGoalIds(){return currentData.goals.filter(g=>goalProgress(g)>=100).map(g=>g.id)}
const RANKS=[{key:'hero',title:'مضمد البطل',medal:'🏅',congrats:'إنجاز استثنائي! أصبحت مضمد البطل.'},{key:'legendary',title:'مضمد الأسطوري',medal:'🏆',congrats:'إنجاز نادر! أصبحت مضمد الأسطوري.'},{key:'gold',title:'مضمد الذهبي',medal:'🥇',congrats:'إنجاز أسطوري! أصبحت مضمد الذهبي.'}];
let cycleCheckPromise=null;
function rankStorageKey(){return 'mudamid_ejada_rank_'+String(window.MudamidCurrentEmployeeId||'device')}
function syncRankBadge(cycle){
 try{const award=cycle?.history?.length?cycle.history[cycle.history.length-1]:null,key=rankStorageKey();if(award)localStorage.setItem(key,JSON.stringify({award,pending:cycle.pending||null,stage:cycle.stage||0,completed:!!cycle.completed}));else localStorage.removeItem(key);window.MudamidUpdateRankBadge?.()}catch(e){}
}
function addDays(date,days){const d=new Date(String(date||today())+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
function nextCycleDates(g){const a=Date.parse(String(g.periodStart||defaultFrom)+'T00:00:00Z'),b=Date.parse(String(g.periodEnd||defaultTo)+'T00:00:00Z'),span=Number.isFinite(a)&&Number.isFinite(b)?Math.max(1,Math.round((b-a)/86400000)):364;return {periodStart:today(),periodEnd:addDays(today(),span)}}
async function awardCompletedCycle(){
 if(cycleCheckPromise)return cycleCheckPromise;
 cycleCheckPromise=(async()=>{
  const d=currentData,cycle=d.cycle||(d.cycle={stage:0,rank:null,history:[],pending:null,completed:false}),stage=Math.max(0,Math.min(3,Number(cycle.stage)||0));
  if(stage>=3||!d.goals.length||progressError||!d.goals.every(g=>goalProgress(g)>=99.999))return null;
  const rank=RANKS[stage],award={...rank,employeeName:String(window.MudamidCurrentEmployeeName||'المضمد'),date:today(),cycle:stage+1};
  cycle.history=Array.isArray(cycle.history)?cycle.history:[];cycle.history.push(award);cycle.rank=rank.key;cycle.pending=award;cycle.stage=stage+1;
  if(cycle.stage<3)d.goals.forEach(g=>{const dates=nextCycleDates(g);g.periodStart=dates.periodStart;g.periodEnd=dates.periodEnd;(g.results||[]).forEach(r=>(r.indicators||[]).forEach(i=>{i.target=Math.max(.01,Math.round(num(i.target)*2*100)/100);if(i.source==='manual')i.actual=0}))});
  else cycle.completed=true;
  await put(d);syncRankBadge(cycle);return award;
 })();
 try{return await cycleCheckPromise}finally{cycleCheckPromise=null}
}
async function checkAwards(){currentData=await get();await calculate();const award=await awardCompletedCycle();if(award){currentData=await get();await calculate()}else syncRankBadge(currentData.cycle);return award}
async function dismissCongrats(){
 const d=await get();d.cycle=d.cycle||{stage:0,rank:null,history:[],pending:null,completed:false};d.cycle.pending=null;
 await put(d);syncRankBadge(d.cycle);return true;
}
async function render(){
 currentData=await get();await calculate();
 const cycleAward=await awardCompletedCycle();if(cycleAward){currentData=await get();await calculate()}
 syncRankBadge(currentData.cycle);
 const cycle=currentData.cycle||{stage:0,history:[],pending:null};
 const stageLabel=cycle.stage===0?'تحدي مضمد البطل':cycle.stage===1?'تحدي مضمد الأسطوري':cycle.stage===2?'تحدي مضمد الذهبي':'اكتملت مراتب الإجادة';
 const stageDifficulty=cycle.stage===0?'مستهدفات صعبة جداً.':cycle.stage===1?'صعبة جداً جداً · المستهدفات ×2.':cycle.stage===2?'صعبة جداً جداً جداً جداً · المستهدفات ×4.':'اكتملت المراتب الثلاث.';
 const goals=currentData.goals,n=goals.length,totalWeight=goals.reduce((s,g)=>s+num(g.weight),0);
 const overall=totalWeight?goals.reduce((s,g)=>s+goalProgress(g)*num(g.weight),0)/totalWeight:0;
 const completedGoals=goals.filter(g=>goalProgress(g)>=100),seenGoals=readSeenGoals();
 const unseenGoals=completedGoals.filter(g=>!seenGoals.has(String(g.id)));
 const goalCongrats=unseenGoals.length?'<section class="ejada-goal-congrats" role="status"><span class="ejada-goal-congrats-icon">🏆</span><div class="ejada-goal-congrats-copy"><small>إنجاز يستحق التقدير</small><b>مبارك! حققت هدفاً بنجاح</b><strong>'+esc(unseenGoals[0].title||'هدف مكتمل')+'</strong>'+(unseenGoals.length>1?'<small>لديك '+unseenGoals.length+' أهداف مكتملة لم تشاهد تهنئتها بعد</small>':'')+'<button type="button" data-do="goals-seen">عرض أهدافي</button></div></section>':'';
 const pending=cycle.pending;
 const rankCongrats=pending?'<section class="ejada-rank-congrats" role="status"><span>'+esc(pending.medal)+'</span><div><small>تهنئة خاصة · '+esc(pending.employeeName||'المضمد')+'</small><b>مبارك يا '+esc(pending.employeeName||'بطل')+'!</b><strong>أصبحت '+esc(pending.title)+'</strong><button type="button" data-do="rank-seen">عرض أهداف المرحلة التالية</button></div></section>':'';
 root.innerHTML='<header class="ejada-head"><div><small>مساعدك لتحقيق أهداف إجادة</small><h2>مسار الإجادة</h2><p>اربط نتائجك بأعمالك اليومية، وتابع تقدمك تلقائياً.</p></div><span>✦</span></header>'+
 '<section class="ejada-overview"><div><small>التقدم الموزون للأهداف</small><b>'+Math.round(overall)+'%</b><div class="ejada-track"><i style="width:'+Math.min(100,overall)+'%"></i></div></div><div class="ejada-stats"><b>'+n+'<small>أهداف رئيسية</small></b><b>'+Math.round(totalWeight)+'%<small>إجمالي الأوزان</small></b></div></section>'+
 (progressError?'<p class="ejada-warning">'+esc(progressError)+'</p>':'')+
 '<section class="ejada-cycle-status"><b>'+esc(stageLabel)+'</b><small>'+stageDifficulty+'</small></section>'+
 rankCongrats+goalCongrats+
 '<div class="ejada-toolbar"><b>أهدافي الرئيسية</b><button class="primary" data-do="new">＋ إضافة هدف</button></div>'+
 (n?'<div class="ejada-goals">'+goals.map(g=>'<article class="ejada-goal-card '+(goalProgress(g)>=100?'ejada-goal-achieved':'')+'"><div class="ejada-goal-head"><div><b>'+esc(g.title)+'</b><small>وزن الهدف '+num(g.weight)+'% · '+(g.results||[]).length+' نتائج رئيسية</small></div><strong>'+(goalProgress(g)>=100?'✅ ':'')+Math.round(goalProgress(g))+'%</strong></div><div class="ejada-track"><i style="width:'+Math.min(100,goalProgress(g))+'%"></i></div><div class="ejada-result-list">'+(g._results||[]).map(resultMarkup).join('')+'</div><div class="ejada-card-actions"><button data-do="detail" data-id="'+g.id+'">متابعة الهدف</button><button data-do="edit" data-id="'+g.id+'">تعديل</button><button class="ejada-card-delete" data-do="delete" data-id="'+g.id+'">حذف</button></div></article>').join('')+'</div>':'<div class="ejada-empty"><b>ابدأ بهدفك الرئيسي</b><small>اكتب الهدف ووزنه، ثم أضف النتائج واربطها بمؤشرات من سجلات أعمالك.</small><button class="primary" data-do="new">إضافة أول هدف</button></div>')+
 '<footer class="ejada-tools"><button data-do="backup">نسخ احتياطي</button><button data-do="restore">استعادة ملف</button><input type="file" id="ejada-file" accept=".mudamid-ejada,.json,application/json" hidden></footer><p class="ejada-note">تُحفظ الأهداف والأوزان والإعدادات والشواهد محلياً على هذا الجهاز.</p>';
}
function indicatorRow(i){
 const src=sourceById(i.source)||{id:i.source,label:i.label||'مؤشر يدوي',unit:i.unit||'وحدة'};
 const wildcard=(src.id==='daily_extra_quantity'||src.id==='ster_item_quantity')&&i.itemName==='*';
 return '<div class="ejada-indicator-row" data-indicator="'+esc(i.id)+'" data-source="'+esc(i.source)+'"><div class="ejada-indicator-name"><b>'+esc(src.label)+(wildcard?' · الكل':'')+'</b><button type="button" data-do="remove-indicator" data-id="'+esc(i.id)+'">إزالة</button></div>'+
 (src.custom&&!wildcard?'<label>اسم العمل/الأداة<input data-ifield="itemName" value="'+esc(i.itemName||'')+'" required></label>':'')+
 '<label>العدد المستهدف<input data-ifield="target" type="number" min="0.01" step="any" value="'+num(i.target||0)+'" required></label>'+
 (i.source==='manual'?'<label>المحقق حالياً<input data-ifield="actual" type="number" min="0" step="any" value="'+num(i.actual||0)+'"></label>':'<small class="ejada-auto-source">يُحسب من السجلات خلال فترة الهدف.</small>')+'</div>';
}
function sourceGroupMarkup(groupId,indicators=[]){
 const group=SOURCE_GROUPS.find(x=>x.id===groupId);if(!group)return '';
 const items=SOURCES.filter(x=>x.group===groupId);
 const selected=indicators.map(x=>x.source);
 const allItems=items.filter(x=>!x.excludeAll);
 const all=allItems.length>0&&allItems.every(x=>selected.includes(x.id));
 return '<section class="ejada-source-group" data-source-group="'+group.id+'"><div class="ejada-source-group-head"><b>'+group.label+'</b><div><label class="ejada-all-choice"><input type="checkbox" data-group-all="'+group.id+'" '+(all?'checked':'')+'> تحديد الكل</label><button type="button" class="ejada-remove-group" data-do="remove-source-group" data-id="'+group.id+'">إزالة القسم</button></div></div><div class="ejada-source-options">'+items.map(x=>'<label class="ejada-source-option"><input type="checkbox" data-source="'+x.id+'" '+(selected.includes(x.id)?'checked':'')+'><span>'+x.label+'</span></label>').join('')+'</div></section>';
}
function resultForm(r){
 const inds=r.indicators||[];
 const selectedGroups=[...new Set([...(r.selectedGroups||[]),...inds.map(i=>sourceById(i.source)?.group).filter(Boolean)])];
 const groups=selectedGroups.map(group=>sourceGroupMarkup(group,inds)).join('');
 const options=SOURCE_GROUPS.filter(g=>!selectedGroups.includes(g.id)).map(g=>'<option value="'+g.id+'">'+g.label+'</option>').join('');
 return '<section class="ejada-result-editor" data-result="'+esc(r.id)+'"><div class="ejada-result-editor-head"><b>نتيجة رئيسية</b><button type="button" data-do="remove-result" data-id="'+esc(r.id)+'">حذف</button></div>'+
 '<div class="ejada-result-meta"><label>اسم النتيجة<input data-rfield="title" maxlength="180" required value="'+esc(r.title||'')+'"></label><label>وزن النتيجة %<input data-rfield="weight" type="number" min="0.01" max="100" step="any" required value="'+num(r.weight||0)+'"></label></div>'+
 '<div class="ejada-source-picker"><label class="ejada-section-select-label">اختر قسماً من خدماتي<select data-group-select><option value="">اختيار القسم</option>'+options+'</select></label><div class="ejada-selected-groups">'+groups+'</div></div>'+
 '<div class="ejada-indicators">'+inds.map(indicatorRow).join('')+'</div>'+
 '<small class="ejada-form-hint">حدد الأعمال المطلوبة، ثم أدخل العدد المستهدف لكل عمل.</small></section>';
}
function readResults(preserved=[]){
 return [...root.querySelectorAll('[data-result]')].map(el=>{
  const getv=k=>el.querySelector('[data-rfield="'+k+'"]')?.value;
  const inds=[...el.querySelectorAll('[data-indicator]')].map(row=>{
   const v=k=>row.querySelector('[data-ifield="'+k+'"]')?.value;
   return {id:row.dataset.indicator,source:row.dataset.source||'',itemName:v('itemName')||(row.dataset.source==='daily_extra_quantity'&&row.querySelector('.ejada-indicator-name b')?.textContent.includes('الكل')?'*':''),target:num(v('target')),actual:num(v('actual')),unit:sourceById(row.dataset.source||'manual')?.unit||'وحدة'};
  });
  return {id:el.dataset.result,title:String(getv('title')||'').trim(),weight:num(getv('weight')),warningAt:35,successAt:80,selectedGroups:[...el.querySelectorAll('[data-source-group]')].map(x=>x.dataset.sourceGroup),indicators:inds,entries:(preserved.find(x=>x.id===el.dataset.result)?.entries||[])};
 });
}
function refreshResultIndicators(section){
 const holder=section.querySelector('.ejada-indicators');
 const old=[...holder.querySelectorAll('[data-indicator]')].map(row=>{
  const v=k=>row.querySelector('[data-ifield="'+k+'"]')?.value;
  return {id:row.dataset.indicator,source:row.dataset.source,itemName:v('itemName')||(row.dataset.source==='daily_extra_quantity'&&row.querySelector('.ejada-indicator-name b')?.textContent.includes('الكل')?'*':''),target:num(v('target')),weight:num(v('weight')),actual:num(v('actual')),unit:sourceById(row.dataset.source)?.unit||'وحدة'};
 });
 const chosen=[...section.querySelectorAll('input[data-source]:checked')].map(x=>x.dataset.source);
 const dailyAll=section.querySelector('[data-group-all="daily"]')?.checked;
 const inds=chosen.map(src=>old.find(x=>x.source===src)||{id:id(),source:src,target:0,actual:0,itemName:(src==='daily_extra_quantity'||src==='ster_item_quantity')&&section.querySelector('[data-group-all="'+sourceById(src)?.group+'"]')?.checked?'*':'',unit:sourceById(src)?.unit||'وحدة'});
 old.filter(x=>x.source==='manual').forEach(x=>inds.push(x));
 holder.innerHTML=inds.map(indicatorRow).join('');
}
function bindResultPicker(sec){
 sec.querySelector('[data-group-select]')?.addEventListener('change',e=>{
  const select=e.currentTarget,group=select.value;if(!group)return;
  if(sec.querySelector('[data-source-group="'+group+'"]')){select.value='';return}
  sec.querySelector('.ejada-selected-groups').insertAdjacentHTML('beforeend',sourceGroupMarkup(group,[]));
  select.querySelector('option[value="'+group+'"]')?.remove();select.value='';
 });
 sec.addEventListener('change',e=>{
  const ch=e.target;if(!ch.matches('input[data-source],input[data-group-all]'))return;
  const group=ch.dataset.groupAll||sourceById(ch.dataset.source)?.group;
  const panel=sec.querySelector('[data-source-group="'+group+'"]');if(!panel)return;
  if(ch.dataset.groupAll){panel.querySelectorAll('input[data-source]').forEach(x=>{const src=sourceById(x.dataset.source);if(src&&!src.excludeAll)x.checked=ch.checked;});}
  else{const all=panel.querySelector('[data-group-all="'+group+'"]');if(all)all.checked=SOURCES.filter(x=>x.group===group&&!x.excludeAll).every(x=>panel.querySelector('input[data-source="'+x.id+'"]')?.checked);}
  refreshResultIndicators(sec);
 });
}
function form(g){
 const isEdit=!!g?.id,goal=g||{id:id(),title:'',weight:0,periodStart:defaultFrom,periodEnd:defaultTo,results:[]};
 const results=(goal.results||[]).map(r=>({...r,id:r.id||id(),indicators:(r.indicators||[]).map(i=>({...i,id:i.id||id()}))}));
 if(!results.length)results.push({id:id(),title:'',weight:0,warningAt:35,successAt:80,indicators:[],entries:[]});
 root.innerHTML='<div class="ejada-sub"><button data-do="home">‹</button><b>'+(isEdit?'تعديل الهدف الرئيسي':'إنشاء هدف رئيسي')+'</b></div>'+
 '<form id="ejadaGoalForm" class="ejada-form"><div class="ejada-goal-meta"><label>الهدف الرئيسي<input name="title" maxlength="180" required value="'+esc(goal.title)+'"></label><label>وزن الهدف %<input name="weight" type="number" min="0.01" max="100" step="any" required value="'+num(goal.weight)+'"></label><label>عدد النتائج<input id="ejadaResultCount" name="resultCount" type="number" min="1" max="20" step="1" required value="'+results.length+'"></label></div>'+
 '<div class="ejada-two-fields"><label>من تاريخ<input name="periodStart" type="date" required value="'+esc(goal.periodStart||defaultFrom)+'"></label><label>إلى تاريخ<input name="periodEnd" type="date" required value="'+esc(goal.periodEnd||defaultTo)+'"></label></div>'+
 
 '<div class="ejada-results-heading"><b>النتائج الرئيسية وأوزانها</b><small>قسّم وزن الهدف على النتائج التي ستقيس تحقيقه.</small></div>'+
 '<div id="ejadaResultEditors">'+results.map(resultForm).join('')+'</div><button type="button" class="ejada-add-result" data-do="add-result">＋ إضافة نتيجة رئيسية</button>'+
 '<label>ملاحظة عامة (اختياري)<textarea name="notes" rows="2">'+esc(goal.notes||'')+'</textarea></label>'+
 '<button class="primary" type="submit">حفظ الهدف والربط</button><p class="ejada-form-hint">كل البيانات التي تدخلها هنا تبقى على جهازك. تُقرأ سجلات العمل الموجودة لحساب التقدم فقط.</p></form>';
 root.querySelectorAll('[data-result]').forEach(bindResultPicker);
 const resultCount=$('#ejadaResultCount'),resultHolder=$('#ejadaResultEditors');
 const syncResultCount=()=>{
  const count=Math.max(1,Math.min(20,Math.floor(num(resultCount.value)||1)));
  while(resultHolder.querySelectorAll('[data-result]').length>count)resultHolder.lastElementChild.remove();
  while(resultHolder.querySelectorAll('[data-result]').length<count){
   resultHolder.insertAdjacentHTML('beforeend',resultForm({id:id(),title:'',weight:0,warningAt:35,successAt:80,indicators:[],entries:[]}));
   bindResultPicker(resultHolder.lastElementChild);
  }
  resultCount.value=count;
 };
 resultCount.addEventListener('change',syncResultCount);
 $('#ejadaGoalForm').onsubmit=async e=>{
  e.preventDefault();
  const f=new FormData(e.target),rs=readResults(results),weight=num(f.get('weight')),start=String(f.get('periodStart')),end=String(f.get('periodEnd'));
  if(end<start){toast('تاريخ نهاية الفترة يجب أن يكون بعد تاريخ بدايتها.',true);return}
  if(!rs.length||rs.some(r=>!r.title||!r.indicators.length)){toast('أضف نتيجة واحدة على الأقل واربطها بمؤشر.',true);return}
  if(Math.abs(rs.reduce((s,r)=>s+r.weight,0)-weight)>0.01){toast('مجموع أوزان النتائج يجب أن يساوي وزن الهدف الرئيسي.',true);return}
  for(const r of rs){
   if(r.indicators.some(i=>!i.target||i.target<=0||((i.source==='daily_extra_quantity'||i.source==='ster_item_quantity')&&!i.itemName.trim()&&!(i.source==='daily_extra_quantity'&&i.itemName==='*')))){toast('أكمل المستهدف واسم العمل أو الأداة للمؤشرات المحددة.',true);return}
  }
  const d=await get(),other=d.goals.filter(x=>x.id!==goal.id),allWeight=other.reduce((s,x)=>s+num(x.weight),0)+weight;
  if(allWeight>100.01){toast('مجموع أوزان الأهداف الرئيسية لا يمكن أن يتجاوز 100%.',true);return}
  const value={...goal,title:String(f.get('title')).trim(),weight,periodStart:start,periodEnd:end,notes:String(f.get('notes')||'').trim(),results:rs.map(r=>({...r,indicators:r.indicators.map(i=>({...i,unit:sourceById(i.source)?.unit||i.unit||'وحدة'}))}))};
  const index=d.goals.findIndex(x=>x.id===value.id);if(index<0)d.goals.unshift(value);else d.goals[index]=value;
  await put(d);await render();toast('تم حفظ الهدف وربط مؤشراته');
 };
}
function detail(g){
 const rs=g._results||g.results||[];
 root.innerHTML='<div class="ejada-sub"><button data-do="home">‹</button><b>تفاصيل الهدف</b><button data-do="edit" data-id="'+g.id+'">تعديل</button></div>'+
 '<section class="ejada-detail-hero"><small>الهدف الرئيسي · الوزن '+num(g.weight)+'%</small><h3>'+esc(g.title)+'</h3><b>'+Math.round(goalProgress(g))+'%</b><div class="ejada-track"><i style="width:'+Math.min(100,goalProgress(g))+'%"></i></div><small>فترة القياس: '+esc(g.periodStart)+' إلى '+esc(g.periodEnd)+'</small></section>'+
 '<div class="ejada-toolbar"><b>النتائج ومؤشرات القياس</b></div>'+
 rs.map(r=>'<section class="ejada-detail-result"><div class="ejada-result-top"><div><b>'+esc(r.title)+'</b><small>وزن النتيجة '+num(r.weight)+'% · '+statusLabel(r._status)+'</small></div><strong>'+Math.round(r._progress||0)+'%</strong></div><div class="ejada-progress-line"><i style="width:'+Math.min(100,r._progress||0)+'%"></i></div>'+
 '<div class="ejada-metric-list">'+(r._indicators||[]).map(i=>'<div class="ejada-metric"><span><b>'+esc(sourceById(i.source)?.label||i.label||'مؤشر')+'</b>'+(i.itemName?'<small>'+esc(i.itemName)+'</small>':'')+'</span><strong>'+num(i.actual)+' / '+num(i.target)+' '+esc(i.unit||'')+'</strong><small>'+Math.round(i.progress)+'% </small></div>').join('')+'</div>'+
 '<div class="ejada-thresholds"><small>الأحمر 0–35% · الأصفر 35–80% · الأخضر 80–100%</small></div>'+
 '<div class="ejada-entry-tools"><button data-do="entry" data-goal="'+g.id+'" data-result="'+r.id+'">＋ ملاحظة أو شاهد</button></div>'+
 (r.entries||[]).map(e=>'<article class="ejada-entry"><b>'+esc(e.title)+'</b><small>'+esc(e.date)+'</small><p>'+esc(e.note||'')+'</p>'+(e.files?.length?'<small>'+e.files.length+' مرفق محفوظ محلياً</small>':'')+'</article>').join('')+'</section>').join('')+
 '<p class="ejada-note">تُحسب مؤشرات الأعمال من سجلاتك المسجلة مسبقاً؛ لا يُنشأ سجل عمل جديد ولا يُكرر الإنجاز.</p>'+
 '<button class="ejada-delete" data-do="delete" data-id="'+g.id+'">حذف الهدف وسجله المحلي</button>';
}
function entry(g,r){
 root.innerHTML='<div class="ejada-sub"><button data-do="detail" data-id="'+g.id+'">‹</button><b>ملاحظة أو شاهد للنتيجة</b></div><form id="ejadaEntryForm" class="ejada-form"><label>عنوان الملاحظة<input name="title" required maxlength="160" ></label><label>التاريخ<input name="date" type="date" value="'+today()+'" required></label><label>التفاصيل<textarea name="note" rows="3" ></textarea></label><label>شواهد اختيارية<input name="files" type="file" multiple accept="image/*,.pdf"></label><button class="primary">حفظ محلياً</button></form>';
 $('#ejadaEntryForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),files=[];for(const file of f.getAll('files'))if(file.name){if(file.size>5*1024*1024){toast('الملف أكبر من 5 MB',true);return}files.push({name:file.name,type:file.type,data:await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(rd.result);rd.onerror=no;rd.readAsDataURL(file)})})}const d=await get(),goal=d.goals.find(x=>x.id===g.id),result=goal?.results.find(x=>x.id===r.id);if(!result)return;result.entries=result.entries||[];result.entries.unshift({id:id(),title:String(f.get('title')).trim(),date:String(f.get('date')),note:String(f.get('note')||''),files});await put(d);await render();const fresh=currentData.goals.find(x=>x.id===g.id);detail(fresh);toast('تم حفظ الملاحظة والشاهد على الجهاز')};
}
function bytesToBase64(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary)}
function base64ToBytes(value){const binary=atob(value);return Uint8Array.from(binary,c=>c.charCodeAt(0))}
async function backup(){const p=prompt('أنشئ كلمة مرور للنسخة الاحتياطية (8 أحرف على الأقل). احتفظ بها لاستعادة الملف لاحقاً.');if(p===null)return;if(p.length<8){toast('كلمة المرور قصيرة؛ استخدم 8 أحرف على الأقل.',true);return}try{const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']),k=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:180000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt']),plain=new TextEncoder().encode(JSON.stringify({format:'MUDAMID_EJADA',version:4,data:await get()})),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,plain),out={format:'MUDAMID_EJADA_ENCRYPTED',version:4,encryption:'AES-GCM-256',kdf:'PBKDF2-SHA256',salt:bytesToBase64(salt),iv:bytesToBase64(iv),cipher:bytesToBase64(new Uint8Array(cipher))},url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='MUDAMID-Ejada-Backup-'+today()+'.json';a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('تم إنشاء ملف النسخة الاحتياطية المشفّر')}catch(e){toast('تعذر إنشاء النسخة الاحتياطية: '+(e.message||'خطأ غير معروف'),true)}}
async function restore(file){
  if(!file)throw new Error('لم يتم اختيار ملف للاستعادة');
  if(file.size===0)throw new Error('الملف المحدد فارغ');
  let x;
  try{x=JSON.parse(await file.text())}catch(e){throw new Error('تعذر قراءة الملف؛ تأكد من اختيار نسخة MUDAMID الصحيحة')}
  if(!x||x.format!=='MUDAMID_EJADA_ENCRYPTED'||![1,2,3,4].includes(Number(x.version)))throw new Error('صيغة الملف غير مدعومة؛ اختر ملف النسخة الاحتياطية الأصلي');
  let salt,iv,cipher;
  try{
   salt=Array.isArray(x.salt)?new Uint8Array(x.salt):base64ToBytes(x.salt);
   iv=Array.isArray(x.iv)?new Uint8Array(x.iv):base64ToBytes(x.iv);
   cipher=Array.isArray(x.cipher)?new Uint8Array(x.cipher):base64ToBytes(x.cipher);
  }catch(e){throw new Error('تعذر قراءة بيانات التشفير في الملف')}
  if(salt.length!==16||iv.length!==12||cipher.length<17)throw new Error('ملف النسخة غير مكتمل أو تالف');
  const p=prompt('أدخل كلمة مرور النسخة الاحتياطية نفسها التي أنشأتها عند النسخ');
  if(p===null)return false;
  if(!p.length){toast('أدخل كلمة مرور النسخة الاحتياطية',true);return false}
  if(!crypto?.subtle)throw new Error('التشفير غير مدعوم في هذا المتصفح؛ افتح التطبيق عبر Safari محدّث');
  let plain;
  try{
   const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);
   const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:180000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['decrypt']);
   plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:iv},k,cipher);
  }catch(e){throw new Error('كلمة المرور غير صحيحة أو أن الملف تالف')}
  let v;try{v=JSON.parse(new TextDecoder().decode(plain))}catch(e){throw new Error('تعذر فك بيانات النسخة؛ الملف غير صالح')}
  if(v.format!=='MUDAMID_EJADA'||![1,2,3,4].includes(Number(v.version))||!v.data||!Array.isArray(v.data.goals))throw new Error('بيانات النسخة غير مكتملة أو غير مدعومة');
  if(!confirm('سيتم استبدال بيانات مسار الإجادة المحفوظة على هذا الجهاز بالنسخة المحددة. لن تتغير بيانات خدماتي أو حسابك. هل تريد المتابعة؟'))return false;
  v.data.goals=v.data.goals.map(g=>({...g,results:Array.isArray(g.results)?g.results:[]}));
  v.data.cycles=v.data.cycles&&typeof v.data.cycles==='object'?v.data.cycles:{};
  v.data.cycle=v.data.cycle&&typeof v.data.cycle==='object'?v.data.cycle:{stage:0,rank:null,history:[],pending:null,completed:false};
  await put(v.data);
  await render();
  toast('تمت استعادة بيانات مسار الإجادة بنجاح');
  return true;
 }
async function act(b){
 const a=b.dataset.do;
 // Open the iOS file picker directly inside the original tap handler.
 // Any await before input.click() loses Safari's transient user activation.
 if(a==='restore'){const input=$('#ejada-file');if(!input)return;input.value='';input.click();return}
 if(a==='backup'){backup();return}
 const d=await get(),g=d.goals.find(x=>x.id===b.dataset.id);
 if(a==='home'){await render();return}
 if(a==='goals-seen'){markGoalsSeen(completedGoalIds());await render();return}
 if(a==='rank-seen'){const state=d.cycle||{};state.pending=null;d.cycle=state;await put(d);await render();return}
 if(a==='new'){form();return}
 if(a==='edit'&&g){form(g);return}
 if(a==='detail'&&g){markGoalsSeen([g.id]);await calculate();detail(currentData.goals.find(x=>x.id===g.id)||g);return}
 if(a==='entry'&&b.dataset.goal){const goal=d.goals.find(x=>x.id===b.dataset.goal),r=goal?.results.find(x=>x.id===b.dataset.result);if(goal&&r)entry(goal,r);return}
 if(a==='delete'&&g&&confirm('حذف الهدف وجميع ملاحظاته وشواهده المحلية؟')){d.goals=d.goals.filter(x=>x.id!==g.id);await put(d);await render();toast('تم حذف الهدف من هذا الجهاز');return}
 if(a==='add-result'){const holder=$('#ejadaResultEditors'),count=$('#ejadaResultCount');if(holder.querySelectorAll('[data-result]').length>=20){toast('الحد الأعلى 20 نتيجة للهدف الواحد.',true);return}holder.insertAdjacentHTML('beforeend',resultForm({id:id(),title:'',weight:0,warningAt:35,successAt:80,indicators:[],entries:[]}));bindResultPicker(holder.lastElementChild);if(count)count.value=holder.querySelectorAll('[data-result]').length;return}
 if(a==='remove-result'){if(root.querySelectorAll('[data-result]').length<=1){toast('يجب الاحتفاظ بنتيجة واحدة على الأقل.',true);return}b.closest('[data-result]').remove();const count=$('#ejadaResultCount');if(count)count.value=root.querySelectorAll('[data-result]').length;return}
 if(a==='remove-source-group'){const sec=b.closest('[data-result]'),panel=b.closest('[data-source-group]'),group=panel?.dataset.sourceGroup;if(!panel||!sec)return;panel.remove();const select=sec.querySelector('[data-group-select]');if(select){const g=SOURCE_GROUPS.find(x=>x.id===group);if(g){const opt=document.createElement('option');opt.value=g.id;opt.textContent=g.label;select.append(opt);}}refreshResultIndicators(sec);return}if(a==='remove-indicator'){const row=b.closest('[data-indicator]'),sec=b.closest('[data-result]');const source=row.dataset.source;row.remove();const ch=sec.querySelector('input[data-source="'+source+'"]');if(ch)ch.checked=false;const group=sourceById(source)?.group,all=group&&sec.querySelector('[data-group-all="'+group+'"]');if(all)all.checked=SOURCES.filter(x=>x.group===group&&!x.excludeAll).every(x=>sec.querySelector('input[data-source="'+x.id+'"]')?.checked);return}
}
async function open(){
 const p=document.getElementById('contentPanel');p.hidden=false;p.innerHTML='<div class="ejada-panel"></div>';root=p.firstElementChild;
 root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)act(b).catch(x=>toast(x.message||'حدث خطأ',true))});
 root.addEventListener('change',e=>{if(e.target.id==='ejada-file'){const input=e.target,file=input.files?.[0];if(!file)return;restore(file).catch(err=>toast(err.message||'تعذرت استعادة النسخة',true)).finally(()=>{input.value=''});}});
 try{await render()}catch(e){root.textContent='تعذر فتح مسار الإجادة. بقية أقسام التطبيق لم تتأثر.';console.error(e)}
}
window.MudamidEjada={open,check:checkAwards,dismissCongrats};
})();