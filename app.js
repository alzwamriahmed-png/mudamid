'use strict';
// Awards UI compact release: 2026-12-23
(() => {
  const SUPABASE_URL = 'https://xtwsdhpwqfozxmxbyvyu.supabase.co';
  const KEY = 'sb_publishable_QTQxU5mAdUij3c8gPhjgvQ_KBQgBr7T';
  const db = window.supabase.createClient(SUPABASE_URL, KEY);
  const $ = (id) => document.getElementById(id);
  let centerAdminRefreshTimer = null;
  let centerAdminMetricsBusy = false;
  let centerAdminVisibilityHandlerBound = false;
  let centerMessageTimer = null;
  let workSummaryChannel = null;
  let workSummaryRefreshTimer = null;
  let activeSummaryPeriod = 'all';
  const sections = ['profile','daily-work','coverage','sterilization','reports','external-tasks','initiatives','achievements','work-reviews','account','management','ejada'];
  const titles = {'daily-work':'سجل الأعمال اليومية','coverage':'غرفة المعاينة','sterilization':'سجل التعقيم','reports':'البلاغات','external-tasks':'المهام الخارجية','initiatives':'مبادرات وإنجازات المركز','achievements':'منجز والتقارير','work-reviews':'ملاحظات مسؤول التمريض','profile':'الملف الوظيفي','account':'إعدادات الحساب','management':'إدارة المنصة والمركز'};
  const motivation = ['عملك الإنساني رسالة، وأثرك الطيب يبقى.','كل مريض يجد منك اهتماماً يستحق رعايتك.','إخلاصك في التفاصيل يصنع فرقاً كبيراً.','أنت جزء مهم من نجاح المنظومة الصحية.','ابتسامتك واهتمامك قد يخففان عن مريض الكثير.','العطاء في العمل الصحي مسؤولية وشرف.','كل يوم فرصة جديدة لتقديم الأفضل.','جهدك اليوم يصنع فرقاً في حياة الآخرين.','كن فخوراً برسالتك وبما تقدمه لمجتمعك.','العمل المتقن يبدأ بالاهتمام بأبسط التفاصيل.','وراء كل خدمة صحية ناجحة فريق مخلص مثلك.','رحمتك بالمريض قيمة لا تقاس بالأرقام.','الالتزام والإتقان طريقك للتميز.','أعمالك الصغيرة قد تصنع أثراً كبيراً.','استمر في التعلم، فخبرتك تنمو كل يوم.','المضمد المتميز يجمع بين المهارة والإنسانية.','أمانة العمل الصحي تبدأ منك.','تعاونك مع زملائك يقوي الفريق بأكمله.','كل جهد صادق يستحق التقدير.','شكراً لكونك جزءاً من خدمة صحة المجتمع.','خدمة المريض بإتقان تبدأ من حرصك اليومي.','كل غرفة تجهزها بعناية تهيئ بيئة أفضل للرعاية.','دقتك في العمل تحمي المريض وتدعم زملاءك.','أنت تصنع فرقاً حين تؤدي واجبك بإخلاص.','العمل بروح الفريق يجعل التحديات أسهل.','تعاملُك الراقي يترك أثراً لا يُنسى.','اجعل السلامة والجودة رفيقتيك في كل مهمة.','كل يوم تتعلم فيه شيئاً جديداً هو يوم نجاح.','جهدك خلف الكواليس جزء أساسي من نجاح الرعاية.','كن قدوة في الالتزام والنظام وحسن التعامل.','اهتمامك بنظافة وتجهيز المكان يعكس مهنيتك.','المسؤولية أمانة، وإتقانك لها مصدر فخر.','لا تستهن بعمل صغير؛ فقد يكون سبباً في راحة مريض.','التعاون الصادق يرفع جودة الخدمة للجميع.','خبرتك تكبر بالممارسة والتعلم والانضباط.','ابتسامتك واحترامك يصنعان بيئة عمل أفضل.','كل مهمة تنجزها بعناية تقرّب الفريق من التميز.','حافظ على شغفك، فالمهنة الإنسانية تستحق.','أمانة التفاصيل عنوان الموظف المحترف.','وجودك الفاعل يدعم زملاءك ويخدم مجتمعك.','ابدأ يومك بعزيمة، وأنهه برضا عن عطائك.','التميز ليس صدفة؛ إنه نتيجة عناية مستمرة.','سلامة الأدوات والمكان مسؤولية يشاركك فيها الجميع.','كن حريصاً على التطور، فكل خبرة تضيف قيمة.','العمل المنظم يوفر الوقت ويرفع جودة الخدمة.','احترامك للمريض يبدأ بالإنصات والاهتمام.','ما تقدمه بإخلاص اليوم يظل أثراً طيباً غداً.','اجعل الجودة عادة في كل عمل تؤديه.','روح المبادرة تجعل مكان العمل أفضل.','أنت عنصر مهم في رحلة المريض نحو الرعاية.','التزامك بالمواعيد يعكس احترامك للمهنة والفريق.','التفاني في العمل الصحي قيمة تستحق الاعتزاز.','كل سجل توثقه بدقة يساعد على تحسين العمل.','التعلم المستمر يمنحك ثقة ومهارة أكبر.','قوة الفريق تبدأ من تعاون كل فرد فيه.','العناية بالمكان والأدوات جزء من رعاية المريض.','كن هادئاً ومنظماً؛ فذلك يعينك على أداء أفضل.','تقديرك لزملائك يعزز بيئة عمل إيجابية.','إنجازك اليومي مهما بدا بسيطاً له قيمة.','واصل العطاء، فالمجتمع يحتاج إلى مهنيين مخلصين.',
    "ابدأ بخطوة متقنة، فكل إنجاز كبير يبدأ بتفصيل صغير.",
    "حضورك الإيجابي يرفع معنويات الفريق قبل أن يبدأ العمل.",
    "لا تقارن إنجازك بغيرك؛ قارن تقدمك بما كنت عليه بالأمس.",
    "كل مهارة جديدة تتعلمها توسع قدرتك على خدمة الآخرين.",
    "الحرص على سلامة المراجع هو أعظم ما تقدمه في يومك.",
    "حين تتعاون بإخلاص يصبح عبء العمل أخف على الجميع.",
    "اجعل الدقة عادة، والرحمة أسلوباً، والتعلم طريقاً.",
    "قد لا يرى الجميع جهدك، لكن أثره يظهر في جودة الخدمة.",
    "الاحتراف أن تؤدي العمل الصحيح حتى عندما لا يراقبك أحد.",
    "خطواتك المنظمة تمنحك وقتاً أكبر لما يستحق الاهتمام.",
    "كل موقف صعب يمنحك خبرة تستفيد منها في المرة القادمة.",
    "لا تنتظر الظروف المثالية لتقدم عملاً مميزاً.",
    "التميز يبدأ من احترامك للمسؤولية التي بين يديك.",
    "عندما تساعد زميلاً فأنت تقوي الفريق بأكمله.",
    "كن سبباً في يوم عمل أكثر هدوءاً وتنظيماً.",
    "اجعل كلماتك لطيفة، فالتعامل الإنساني جزء من الرعاية.",
    "الإنجاز الحقيقي هو عمل متقن يحفظ كرامة الإنسان وسلامته.",
    "تعلم من الأمس، وأتقن اليوم، واستعد لغد أفضل.",
    "كل سجل واضح ودقيق يساعد على استمرارية العمل.",
    "المبادرة الإيجابية تختصر الوقت وتفتح باب التحسين.",
    "ثق بقدرتك على التطور، فالمهارة تنمو بالممارسة.",
    "الهدوء والتركيز قوتان في بيئة العمل المزدحمة.",
    "لا تقلل من قيمة المساندة؛ فقد يحتاجها زميلك في اللحظة المناسبة.",
    "كل يوم تمنح فيه الآخرين اهتماماً صادقاً هو يوم ذو قيمة.",
    "اجعل الجودة هدفاً ثابتاً لا مجهوداً مؤقتاً.",
    "التزامك بالإجراءات يعكس احترامك لسلامة الجميع.",
    "العمل الجماعي الناجح يبدأ من مسؤولية كل فرد.",
    "ابتعد عن الاستعجال، فالإتقان يوفر وقت التصحيح.",
    "قد تكون لمسة اهتمام منك سبباً في طمأنينة مراجع.",
    "استمر في العطاء دون أن تنسى أن تعتني بنفسك أيضاً.",
    "الموظف المتميز يتعلم من الملاحظات ويحولها إلى تقدم.",
    "كل مهمة تنهيها بإتقان تضيف لبنة في نجاح المركز.",
    "الفرق تصنعه العادات الجيدة التي تكررها كل يوم.",
    "كن مرناً في مواجهة التحديات وثابتاً على مبادئ الجودة.",
    "احترام خصوصية المراجع دليل على مهنيتك وأمانتك.",
    "التنظيم الجيد يجعل يومك أوضح ويجعل خدمة الآخرين أفضل.",
    "لا يوجد جهد صادق صغير عندما تكون الغاية خدمة الإنسان.",
    "اسأل وتعلم وشارك المعرفة؛ فالفريق القوي يتطور معاً.",
    "تعاملك الراقي يترك انطباعاً طيباً حتى بعد انتهاء الخدمة.",
    "اجعل من كل يوم فرصة لتصحيح عادة وتطوير مهارة.",
    "إنجازك لا يقاس بالكثرة وحدها، بل بالجودة والأثر.",
    "عندما تلتزم بالتفاصيل فأنت تحمي وقت الفريق وسلامة المراجع.",
    "الطموح المهني يبدأ برغبة صادقة في التحسن.",
    "كن متعاوناً، واضحاً، ودقيقاً؛ هذه صفات تصنع الثقة.",
    "كل تحدٍ تتجاوزه يزيد خبرتك ويقوي ثقتك بنفسك.",
    "الرعاية الجيدة تبدأ بالإنصات قبل اتخاذ أي خطوة.",
    "ما تبنيه من خبرة اليوم سيكون سنداً لك غداً.",
    "العمل بروح إيجابية يجعل أصعب الأيام أكثر احتمالاً.",
    "الإنسانية في مهنتك ليست إضافة؛ إنها جوهر العمل.",
    "احرص على ترك مكان العمل أفضل مما وجدته.",
    "التوثيق المسؤول يحفظ الجهد ويساعد على تطوير الأداء.",
    "التقدم المستمر أهم من انتظار الكمال من أول محاولة.",
    "كل مرة تختار فيها السلامة والجودة فأنت تصنع فرقاً.",
    "كن فخوراً بتطورك، حتى إن كانت خطواتك هادئة.",
    "التقدير يبدأ من احترامك لجهدك وجهد زملائك.",
    "المهنية تظهر في المواقف اليومية قبل الإنجازات الكبيرة.",
    "اجعل تعاونك عادة، وملاحظاتك بناءة، وهدفك واضحاً.",
    "كل يوم جديد يحمل فرصة لتقديم خدمة أفضل.",
    "لا تتردد في طلب المساندة عندما تحتاج إليها؛ الفريق سند.",
    "النجاح المهني رحلة من التعلم والانضباط والإنسانية.",
    "عنايتك بالأدوات والتجهيزات جزء من جودة الرعاية.",
    "كن دقيقاً في عملك ورحيماً في تعاملك.",
    "الإنجاز المستدام يصنعه الالتزام لا الحماس المؤقت.",
    "كل مساهمة إيجابية منك تقرب فريقك من هدفه.",
    "واصل بثبات؛ فالأثر الطيب يتراكم مع الأيام."
  ];
  let employee = null, recoveryMode = location.hash.includes('type=recovery'), signingUp = false;

  // Local Ejada goals can read the employee's existing work logs without copying
  // goal data to Supabase or creating duplicate work entries.
  window.MudamidWorkData = {
    async load(sources, fromDate, toDate) {
      if (!employee || employee.role !== 'employee') throw new Error('يلزم تسجيل الدخول بحساب موظف.');
      const wanted = new Set((sources || []).map(x => x.source));
      const out = {};
      const tasks = [...wanted].some(x => x.startsWith('daily_'));
      const sterilization = [...wanted].some(x => x.startsWith('ster_'));
      const coverage = [...wanted].some(x => x.startsWith('coverage_'));
      const initiatives = wanted.has('initiative_count');
      const jobs = [];
      if (tasks) jobs.push(db.from('daily_tasks')
        .select('id,task_date,room_preparation_count,cotton_quantity,gauze_quantity,additional_work_items')
        .eq('employee_id', employee.id).gte('task_date', fromDate).lte('task_date', toDate)
        .order('task_date', {ascending:true}).limit(5000).then(r => ({kind:'daily', ...r})));
      if (coverage) jobs.push(db.from('coverage_records')
        .select('id,coverage_date,patients_count,coverage_type,patients_range')
        .eq('employee_id', employee.id).gte('coverage_date', fromDate).lte('coverage_date', toDate)
        .order('coverage_date', {ascending:true}).limit(5000).then(r => ({kind:'coverage', ...r})));
      if (initiatives) jobs.push(db.from('center_initiatives')
        .select('id,initiative_date,title,status')
        .eq('created_by', employee.id).gte('initiative_date', fromDate).lte('initiative_date', toDate)
        .order('initiative_date', {ascending:true}).limit(5000).then(r => ({kind:'initiatives', ...r})));
      if (sterilization) jobs.push(db.from('sterilization_log')
        .select('id,batch_id,item_name,quantity,sterilization_date')
        .eq('employee_id', employee.id).gte('sterilization_date', fromDate + 'T00:00:00+04:00')
        .lte('sterilization_date', toDate + 'T23:59:59+04:00')
        .order('sterilization_date', {ascending:true}).limit(5000).then(r => ({kind:'ster', ...r})));
      const results = await Promise.all(jobs);
      for (const r of results) {
        if (r.error) throw r.error;
        out[r.kind] = r.data || [];
      }
      return out;
    }
  };
  let recoveryTicket = null;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
  const coverageRangeLabels={lt_100:'أقل من 100 مريض','100_200':'من 100 إلى 200 مريض','201_300':'من 201 إلى 300 مريض','301_400':'من 301 إلى 400 مريض','401_500':'من 401 إلى 500 مريض',gt_500:'أكثر من 500 مريض'};
  function coveragePatientsText(range,count){if(range==='gt_500'&&count!=null)return Number(count)+' مريض';if(range&&coverageRangeLabels[range])return coverageRangeLabels[range];if(count!=null)return Number(count)+' مريض';return 'غير محدد';}
  function coveragePercentText(range,count){const pct=n=>String(Number(n.toFixed(1))).replace(/\.0$/,'')+'%';if(range==='lt_100')return 'أقل من 20%';if(range==='100_200')return '20%–40%';if(range==='201_300')return '40.2%–60%';if(range==='301_400')return '60.2%–80%';if(range==='401_500')return '80.2%–100%';if(range==='gt_500'&&count!=null&&Number(count)>500)return pct(Number(count)/5);if(count!=null)return pct(Number(count)/5);return 'غير محددة';}
  let toastTimer = null;
  function showToast(text, type='success') {
    let toast = $('mudamidToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mudamidToast';
      toast.className = 'mudamid-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.classList.toggle('is-error', type === 'error');
    toast.innerHTML = type === 'success'
      ? '<span class="mudamid-toast-check" aria-hidden="true">✓</span><span></span>'
      : '<span class="mudamid-toast-symbol" aria-hidden="true">!</span><span></span>';
    toast.lastElementChild.textContent = text || (type === 'success' ? 'تم الحفظ' : 'تعذر إكمال العملية');
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), type === 'success' ? 2200 : 3200);
  }
  const message = (id, text, error) => { const el=$(id); if(el){el.textContent=text||'';el.classList.toggle('error',!!error);} };
  const busy = (form, yes, label) => { const b=form.querySelector('[type=submit]'); if(!b)return; if(yes){b.dataset.old=b.textContent;b.disabled=true;b.textContent=label;}else{b.disabled=false;if(b.dataset.old){b.textContent=b.dataset.old;delete b.dataset.old;}} };
  function view(which){['login','register','resetPassword','dashboard'].forEach(id=>$(id).hidden=id!==which);$('logout').hidden=which!=='dashboard';}
  function roleLabel(r){return ({super_admin:'المسؤول العام للمنصة',center_admin:'مسؤول التمريض',employee:'موظف',admin:'حساب إداري قديم غير نشط'})[r]||'موظف';}
  function renderEmployeeRankBadge(){
    const el=$('employeeRankBadge');if(!el)return;el.hidden=true;el.replaceChildren();
    if(!employee||employee.role!=='employee')return;
    let state=null;try{state=JSON.parse(localStorage.getItem('mudamid_ejada_rank_'+employee.id)||'null')}catch(e){}
    if(!state?.award?.title)return;
    el.hidden=false;
    const medal=document.createElement('span');medal.className='employee-rank-medal';medal.textContent=state.award.medal||'🏅';
    const title=document.createElement('b');title.className='employee-rank-title';title.textContent=state.award.title;
    const caption=document.createElement('small');caption.textContent='وسام الإجادة الأعلى';
    const badge=document.createElement('div');badge.className='employee-rank-medal-line';badge.append(medal,title,caption);el.append(badge);
    if(state.pending){const congrats=document.createElement('div');congrats.className='employee-rank-congrats';const msg=document.createElement('span');msg.textContent='مبارك '+(state.pending.employeeName||employee.full_name)+'! '+(state.pending.congrats||('أصبحت '+state.pending.title));const done=document.createElement('button');done.type='button';done.textContent='حسناً';done.onclick=()=>{window.MudamidEjada?.dismissCongrats?.().then(renderEmployeeRankBadge).catch(()=>{try{state.pending=null;localStorage.setItem('mudamid_ejada_rank_'+employee.id,JSON.stringify(state))}catch(e){}renderEmployeeRankBadge()})};congrats.append(msg,done);el.append(congrats)}
  }
  window.MudamidUpdateRankBadge=renderEmployeeRankBadge;
  async function showFirstLoginWelcome(user,data){
    if(!user?.id||!data||!['employee','center_admin'].includes(data.role))return;
    const modal=$('firstLoginWelcome');
    if(!modal)return;
    try{
      const {data:seen,error}=await db.from('mudamid_welcome_dismissals').select('user_id').eq('user_id',user.id).maybeSingle();
      if(error)throw error;
      if(seen)return;
    }catch(error){
      console.warn('تعذر التحقق من حالة رسالة الترحيب الأولى.',error);
      return;
    }
    const isManager=data.role==='center_admin';
    $('firstWelcomeTitle').textContent=isManager?'أهلاً بك… مسؤولاً عن رسالة عظيمة 🌿':'أهلاً بك في بصمة مضمد 🌿';
    $('firstWelcomeText').textContent=isManager
      ?'نرحب بك ونقدر المسؤولية التي تحملها في قيادة فريق التمريض وتنظيم العمل ومتابعة الإنجاز. المسؤولية أمانة وعدل وقدوة وحسن تعامل.'
      :'نرحب بك في أسرتنا، ونسعد بانضمامك إلى المسيرة الإنسانية النبيلة. كل جهد تبذله وكل يد تمدها بالعون يترك أثراً.';
    $('firstWelcomeDua').textContent=isManager
      ?'نسأل الله أن يعينك على أداء الأمانة، ويرزقك الحكمة والعدل والرفق بالفريق، ويجعل قيادتك سبباً في الخير والتميز.'
      :'نسأل الله أن يبارك في وقتك وعملك، ويكتب لك الأجر والتوفيق، ويجعل ما تقدمه في ميزان حسناتك.';
    $('firstWelcomeSignature').textContent=isManager
      ?'قائدٌ يقدّر الإنسان… يصنع فريقاً متميزاً.'
      :'بصمتك في العمل… أثرٌ في حياة الآخرين.';
    const button=$('firstWelcomeDone'),status=$('firstWelcomeStatus');
    modal.hidden=false;
    button.disabled=false;
    button.textContent='ابدأ رحلتك';
    status.textContent='';
    button.onclick=async()=>{
      button.disabled=true;
      button.textContent='جارٍ الحفظ...';
      const {error}=await db.from('mudamid_welcome_dismissals').insert({user_id:user.id});
      if(error){
        const {data:confirmed,error:checkError}=await db.from('mudamid_welcome_dismissals').select('user_id').eq('user_id',user.id).maybeSingle();
        if(!checkError&&confirmed){modal.hidden=true;return;}
        button.disabled=false;
        button.textContent='ابدأ رحلتك';
        status.textContent='تعذر حفظ تأكيد الاستلام. تحقق من الاتصال ثم حاول مرة أخرى.';
        return;
      }
      modal.hidden=true;
    };
  }
  function chooseMotivation(){let p=-1;try{const saved=localStorage.getItem('mudamid_last_motivation');p=saved===null?-1:Number(saved);}catch(e){}let n=Math.floor(Math.random()*motivation.length);if(n===p)n=(n+1)%motivation.length;try{localStorage.setItem('mudamid_last_motivation',String(n));}catch(e){}return motivation[n];}
  function loadSuperAdminTestLab(){
    if(window.MudamidTestLab||document.querySelector('script[data-mudamid-test-lab]'))return;
    const script=document.createElement('script');
    script.src='./test-lab.js?v=20261226-05';
    script.async=true;
    script.dataset.mudamidTestLab='true';
    script.onerror=()=>console.warn('تعذر تحميل مختبر تجربة التطبيق.');
    document.body.appendChild(script);
  }
  async function loadEmployee(user){
    const {data,error}=await db.from('employees').select('id,full_name,username,employee_number,email,phone,job_title,hire_date,professional_bio,is_profile_visible,role,center_id,is_active').eq('auth_user_id',user.id).eq('is_active',true).maybeSingle();
    if(error)throw new Error('تعذر تحميل الملف الوظيفي. حاول مرة أخرى.');
    if(!data)throw new Error('الحساب غير معتمد أو لا يوجد ملف وظيفي نشط. راجع مسؤول المنصة.');
    employee=data;window.MudamidCurrentEmployeeId=data.id;window.MudamidCurrentEmployeeName=data.full_name;
    $('dashboard').dataset.role=data.role;
    if($('appFeedbackShortcut'))$('appFeedbackShortcut').hidden=data.role==='super_admin';
    $('welcomeTitle').textContent='مرحباً، '+data.full_name;
    $('employeeInfo').textContent=roleLabel(data.role);renderEmployeeRankBadge();
    if(data.center_id){
      db.from('health_centers').select('center_name').eq('id',data.center_id).maybeSingle()
        .then(({data:centerData,error:centerError})=>{
          if(!centerError&&centerData?.center_name&&employee?.id===data.id)
            $('employeeInfo').textContent=roleLabel(data.role)+' · '+centerData.center_name;renderEmployeeRankBadge();
        }).catch(()=>{});
    }
    const selectedMotivation=chooseMotivation();employee.motivationText=selectedMotivation;$('roleTag').textContent=roleLabel(data.role);$('motivationText').textContent=selectedMotivation;
    const adminTile=document.querySelector('[data-admin-only="true"]');
    const isSuperAdmin=data.role==='super_admin';
    document.querySelectorAll('#dashboard [data-section]').forEach(tile=>{
      if(isSuperAdmin) tile.hidden=false;
      else if(tile.dataset.employeeOnly==='true') tile.hidden=data.role!=='employee';
      else if(tile.dataset.adminOnly==='true') tile.hidden=!['super_admin','center_admin'].includes(data.role);
      else tile.hidden=false;
    });
    if(adminTile&&isSuperAdmin){
      adminTile.querySelector('b').textContent='إدارة المنصة';
      adminTile.querySelector('small').textContent='المراكز والموظفون والطلبات والحسابات';
    }else if(adminTile){
      adminTile.querySelector('b').textContent='إدارة المنصة والمركز';
      adminTile.querySelector('small').textContent='المراكز والموظفون والطلبات';
    }
    view('dashboard');homePanel();
    if(data.role==='super_admin')loadSuperAdminTestLab();
    if(data.role==='employee')window.MudamidEjada?.check?.().catch(error=>console.warn('MUDAMID rank check:',error));
    // Keep the workspace responsive; non-critical welcome/occasion checks run in the background.
    showFirstLoginWelcome(user,data).catch(error=>console.warn('MUDAMID welcome:',error));
    showAnnualOccasionGreeting(data.id).catch(error=>console.warn('MUDAMID occasion:',error));
    if(['employee','center_admin'].includes(data.role))showPendingCenterMessage();
  }
  // In-app annual celebrations use Oman local dates only; no device push notifications.
  async function showAnnualOccasionGreeting(employeeId){
    const banner=$('omanBandageDay');
    if(!banner||!employeeId)return;
    const date=today();
    const fixed=[
      {key:'nursing-day',date:date.slice(0,4)+'-05-12',title:'اليوم العالمي للتمريض',kicker:'12 مايو · اليوم العالمي للتمريض',message:'إلى كل فرد في أسرة التمريض: شكراً لعلمكم وإنسانيتكم وصبركم وعطائكم اليومي. أنتم قلب الرعاية الصحية، وبجهودكم تصنعون الطمأنينة والأمل.',signature:'كل التقدير لكم · فريق بصمة مضمد'},
      {key:'bandage-day',date:date.slice(0,4)+'-06-17',title:'يوم المضمد العُماني',kicker:'17 يونيو · يوم المضمد العُماني',message:'إلى كل مضمد ومضمّضة في سلطنة عُمان: أنتم عنوان العطاء والرحمة، وبأيديكم المخلصة تصنعون فرقاً في حياة الناس كل يوم. نفخر برسالتكم، ونثمّن إخلاصكم وجهودكم التي تستحق كل تقدير. واصلوا التألق؛ فأنتم بصمة أثر لا تُنسى.',signature:'بكل فخر وامتنان · فريق بصمة مضمد'},
      {key:'oman-women-day',date:date.slice(0,4)+'-10-17',title:'يوم المرأة العُمانية',kicker:'17 أكتوبر · يوم المرأة العُمانية',message:'نحتفي بالمرأة العُمانية وبعطائها وإسهاماتها في خدمة الوطن والمجتمع، ونخص بالتقدير كل امرأة تعمل بإخلاص في القطاع الصحي وتترك أثراً إنسانياً كل يوم.',signature:'كل عام والمرأة العُمانية مصدر فخر وإلهام'},
      {key:'oman-youth-day',date:date.slice(0,4)+'-10-26',title:'يوم الشباب العُماني',kicker:'26 أكتوبر · يوم الشباب العُماني',message:'إلى شباب عُمان الطموح: أنتم طاقة الحاضر وأمل المستقبل. بعلمكم ومبادرتكم وإصراركم تتجدد فرص التطوير والتميز. واصلوا التعلم وصناعة الأثر.',signature:'كل عام وشباب عُمان بخير · فريق بصمة مضمد'}
    ];
    let event=fixed.find(item=>item.date===date)||null;
    if(!event){
      try{
        const {data,error}=await db.from('mudamid_occasion_dates').select('occasion_key,occasion_year,event_date').eq('event_date',date).limit(1);
        if(!error&&data?.length){
          const row=data[0];
          const islamic={
            ramadan:{key:'ramadan',title:'تهنئة بحلول شهر رمضان',kicker:'رمضان المبارك',message:'مبارك عليكم شهر رمضان المبارك. نسأل الله أن يجعله شهر خير ورحمة وبركة، وأن يبارك جهودكم ويعينكم على أداء رسالتكم الإنسانية.',signature:'رمضان كريم · فريق بصمة مضمد'},
            eid_fitr:{key:'eid-fitr',title:'عيد الفطر المبارك',kicker:'عيد الفطر المبارك',message:'كل عام وأنتم بخير. تقبّل الله صيامكم وطاعاتكم، وأعاد العيد عليكم وعلى أحبتكم بالصحة والفرح والطمأنينة.',signature:'عيدكم مبارك · فريق بصمة مضمد'},
            eid_adha:{key:'eid-adha',title:'عيد الأضحى المبارك',kicker:'عيد الأضحى المبارك',message:'أضحى مبارك. نسأل الله أن يتقبل صالح أعمالكم، وأن يعيده عليكم وعلى عائلاتكم بالخير واليُمن والبركات.',signature:'كل عام وأنتم بخير · فريق بصمة مضمد'}
          };
          event=islamic[row.occasion_key]||null;
          if(event)event.date=row.event_date;
        }
      }catch(error){console.warn('تعذر تحميل تواريخ المناسبات العُمانية.',error);}
    }
    if(!event)return;
    const year=event.date.slice(0,4);
    const storageKey='mudamid-occasion-'+event.key+'-'+year+'-'+employeeId;
    try{if(localStorage.getItem(storageKey)==='shown')return;}catch(e){}
    banner.classList.toggle('is-bandage-day',event.key==='bandage-day');
    const fireworks=banner.querySelector('.bandage-fireworks');
    if(fireworks)fireworks.hidden=event.key!=='bandage-day';
    const kicker=banner.querySelector('.bandage-day-kicker');
    const heading=banner.querySelector('.bandage-day-content strong');
    const body=banner.querySelector('.bandage-day-content p');
    const signature=banner.querySelector('.bandage-day-content small');
    if(kicker)kicker.textContent=event.kicker;
    if(heading)heading.textContent=event.title;
    if(body)body.textContent=event.message;
    if(signature)signature.textContent=event.signature;
    banner.dataset.storageKey=storageKey;
    banner.hidden=false;
    const closeButton=$('closeBandageDay');
    if(closeButton&&!closeButton.dataset.bound){
      closeButton.dataset.bound='true';
      closeButton.addEventListener('click',()=>{
        banner.hidden=true;
        try{if(banner.dataset.storageKey)localStorage.setItem(banner.dataset.storageKey,'shown');}catch(e){}
      });
    }
  }

  function awardSeenKey(){return 'mudamid_awards_seen_'+String(employee?.id||'employee');}
  function readSeenAwards(){try{const v=JSON.parse(localStorage.getItem(awardSeenKey())||'[]');return new Set(Array.isArray(v)?v.map(String):[]);}catch(e){return new Set();}}
  function saveSeenAwards(ids){try{localStorage.setItem(awardSeenKey(),JSON.stringify([...ids].map(String)));}catch(e){}}
  async function renderMyAwards(targetId,openDetails=false){
    const target=$(targetId);if(!target||!employee||employee.role!=='employee')return;
    target.innerHTML='<div class="awards-loading">جارٍ تحميل أوسمتك...</div>';
    try{
      const awards=await db.from('mudamid_employee_awards').select('id,goal_id,awarded_at').eq('employee_id',employee.id).order('awarded_at',{ascending:false}).limit(1000);
      if(awards.error)throw awards.error;
      const awardRows=awards.data||[],goalIds=[...new Set(awardRows.map(a=>a.goal_id).filter(Boolean))];
      let goalRows=[];
      if(goalIds.length){const goals=await db.from('mudamid_achievement_goals').select('id,title,description,badge_icon,track_name,track_key,is_optional,level,threshold').in('id',goalIds);if(goals.error)throw goals.error;goalRows=goals.data||[];}
      const goalMap=new Map(goalRows.map(g=>[String(g.id),g]));
      const rows=awardRows.map(a=>({...a,goal:goalMap.get(String(a.goal_id))||null}));
      const seen=readSeenAwards(),unseen=rows.filter(a=>!seen.has(String(a.id))),latest=rows[0],newest=unseen[0];
      const greeting=newest?'<section class="employee-award-congrats" role="status"><span class="employee-award-congrats-icon">'+esc(newest.goal?.badge_icon||'🏅')+'</span><div class="employee-award-congrats-copy"><small>إنجاز يستحق التقدير</small><b>مبارك! حصلت على وسام جديد</b><strong>'+esc(newest.goal?.title||'وسام إنجاز')+'</strong><p>'+esc(newest.goal?.description||'تم توثيق إنجازك بنجاح.')+'</p>'+(unseen.length>1?'<small>لديك '+unseen.length+' أوسمة جديدة لم تشاهدها بعد</small>':'')+'<button type="button" data-awards-view>عرض أوسمتي</button></div></section>':'';
      target.innerHTML=greeting+'<details class="employee-awards-details" '+(openDetails?'open':'')+'><summary class="employee-awards-summary"><span class="awards-summary-icon">'+esc(latest?.goal?.badge_icon||'🏅')+'</span><span class="awards-summary-copy"><b>أوسمتي</b><small>'+ (latest?'آخر وسام: '+esc(latest.goal?.title||'إنجاز جديد'):'ابدأ رحلتك نحو أول وسام') +'</small></span>'+(unseen.length?'<span class="awards-unseen-badge">'+unseen.length+' جديد</span>':'')+'<span class="awards-count"><b>'+rows.length+'</b><small>وسام</small></span><span class="awards-expand" aria-hidden="true">⌄</span></summary><div class="employee-awards-content"><p class="employee-awards-intro">إنجازاتك الموثقة والأهداف التي حققتها.</p>'+
        (rows.length?'<div class="employee-awards-grid">'+rows.map(a=>'<article class="employee-award-card employee-award-achieved"><span class="employee-award-icon">'+esc(a.goal?.badge_icon||'🏅')+'</span><div class="employee-award-card-copy"><b>'+esc(a.goal?.title||'وسام إنجاز')+'</b><small>'+esc(a.goal?.description||'')+'</small>'+(a.goal?.is_optional?'<span class="employee-award-optional">هدف اختياري</span>':'')+'</div><span class="employee-award-achieved-mark">✓ محقق</span></article>').join('')+'</div>':'<div class="employee-awards-empty"><b>رحلتك نحو أول وسام تبدأ من هنا</b><p>واصل توثيق أعمالك الفعلية، وسيمنحك التطبيق الأوسمة تلقائياً عند تحقيق الأهداف.</p></div>')+
        '<p class="employee-awards-foot">أوسمة متنوعة للأعمال اليومية والتعقيم، مع أهداف اختيارية للمهام الخارجية وغرفة المعاينة.</p></div></details>';
      const details=target.querySelector('.employee-awards-details');
      const markSeen=()=>{const all=readSeenAwards();rows.forEach(a=>all.add(String(a.id)));saveSeenAwards(all);target.querySelector('.employee-award-congrats')?.remove();target.querySelector('.awards-unseen-badge')?.remove();};
      details?.addEventListener('toggle',()=>{if(details.open)markSeen();});
      target.querySelector('[data-awards-view]')?.addEventListener('click',()=>{markSeen();details.open=true;});
    }catch(error){target.innerHTML=notice('تعذر تحميل الأوسمة: '+(error.message||'تحقق من الاتصال والصلاحيات.'));}
  }
  function ensureEmployeeAwardsPanel(){
    if(!employee||employee.role!=='employee')return;
    let target=$('employeeAwardsPanel');
    if(!target){target=document.createElement('section');target.id='employeeAwardsPanel';target.className='employee-awards-panel';}
    const welcome=$('dashboard')?.querySelector('.welcome');
    if(welcome&&target.previousElementSibling!==welcome)welcome.insertAdjacentElement('afterend',target);
    else if(!target.isConnected)$('dashboard')?.prepend(target);
    target.hidden=false;
    renderMyAwards('employeeAwardsPanel');
  }
  function homePanel(){
    const content=$('contentPanel');
    const existingAwardsPanel=$('employeeAwardsPanel');if(existingAwardsPanel)existingAwardsPanel.hidden=employee?.role!=='employee';
    const welcome=$('dashboard').querySelector('.welcome'),motivationCard=$('dashboard').querySelector('.motivation'),summary=$('workSummary'),sectionHead=$('dashboard').querySelector('.section-head'),tiles=$('dashboard').querySelector('.tiles'),workspace=$('superAdminWorkspace');
    if(employee?.role==='center_admin'){
      if(welcome)welcome.hidden=true;if(motivationCard)motivationCard.hidden=true;if(summary)summary.hidden=true;if(sectionHead)sectionHead.hidden=true;if(tiles)tiles.hidden=true;if(workspace)workspace.hidden=true;
      centerAdminManagement();return;
    }
    if(welcome)welcome.hidden=false;
    if(employee?.role==='super_admin'){
      if(motivationCard)motivationCard.hidden=true;if(summary)summary.hidden=true;if(sectionHead)sectionHead.hidden=true;if(tiles)tiles.hidden=true;if(workspace)workspace.hidden=false;
      showSuperAdminView('home');return;
    }
    if(motivationCard)motivationCard.hidden=false;if(summary)summary.hidden=false;if(sectionHead)sectionHead.hidden=false;if(tiles)tiles.hidden=false;if(workspace)workspace.hidden=true;
    content.hidden=true;
    if($('workSummary'))$('workSummary').hidden=false;
    activeSummaryPeriod='all';
    renderWorkSummary('all');
    subscribeWorkSummaryRealtime();
    ensureEmployeeAwardsPanel();
  }
  function updateSummaryClock(){
    try{
      const now=new Date(),dateEl=$('summaryDate'),timeEl=$('summaryTime');
      if(dateEl)dateEl.textContent=new Intl.DateTimeFormat('ar-OM',{timeZone:'Asia/Muscat',weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(now);
      if(timeEl)timeEl.textContent=new Intl.DateTimeFormat('ar-OM',{timeZone:'Asia/Muscat',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
    }catch(error){
      console.warn('MUDAMID summary clock unavailable:',error);
    }
  }
  try{updateSummaryClock();}catch(error){console.warn('MUDAMID startup clock skipped:',error);}
  setInterval(updateSummaryClock,30000);
  async function renderWorkSummary(period){
    const target=$('workSummary');if(!target||!employee)return;
    const now=today(),year=Number(now.slice(0,4)),month=Number(now.slice(5,7));
    const periods={
      all:{label:'جميع الأعمال المسجلة',start:null,end:null},
      daily:{label:'اليومية',start:now,end:now},
      monthly:{label:'الشهرية',start:now.slice(0,7)+'-01',end:new Date(Date.UTC(year,month,0)).toISOString().slice(0,10)},
      yearly:{label:'السنوية',start:year+'-01-01',end:year+'-12-31'}
    };
    const selected=periods[period]?period:'all',range=periods[selected];
    activeSummaryPeriod=selected;
    target.querySelectorAll('[data-summary-period]').forEach(b=>{const active=b.dataset.summaryPeriod===selected;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    target.querySelector('[data-summary-range]').textContent=range.start?(range.start===range.end?range.start:(range.start+' — '+range.end)):'منذ بداية استخدامك للمنصة';
    target.querySelector('[data-summary-values]').innerHTML='<div class="summary-loading">جارٍ تحديث أرقام جميع أقسامك...</div>';
    target.querySelector('[data-summary-categories]').innerHTML='';
    try{
      const {data,error}=await db.rpc('mudamid_employee_work_summary',{
        p_employee_id:employee.id,
        p_start_date:range.start,
        p_end_date:range.end
      });
      if(error)throw error;
      const summary=data||{};
      const totals={
        rooms:Number(summary.rooms_total||0),
        cotton:Number(summary.cotton_total||0),
        gauze:Number(summary.gauze_total||0),
        pieces:Number(summary.sterilized_pieces_total||0),
        manual:Number(summary.manual_pieces_total||0),
        machine:Number(summary.machine_pieces_total||0),
        patients:Number(summary.patients_total||0)
      };
      const categories=[
        {name:'الأعمال اليومية',count:Number(summary.daily_count||0)},
        {name:'سجلات التعقيم',count:Number(summary.sterilization_count||0)},
        {name:'غرفة المعاينة',count:Number(summary.coverage_count||0)},
        {name:'المهام الخارجية',count:Number(summary.external_count||0)},
        {name:'المبادرات والإنجازات',count:Number(summary.initiative_count||0)},
        {name:'البلاغات المرسلة',count:Number(summary.report_count||0)}
      ];
      const totalRecords=categories.reduce((s,c)=>s+c.count,0);
      target.querySelector('[data-summary-values]').innerHTML=
        '<div class="summary-stat summary-total"><b>'+totalRecords+'</b><small>إجمالي السجلات في الأقسام الستة</small><span> · '+totals.pieces+' قطعة معقمة · '+totals.patients+' مراجع مسجل</span></div>';
      const chartColors=['#167a91','#36a6a0','#6c91c5','#8d79bd','#d19b50','#c87979'];
      let angle=0;
      const segments=categories.map((c,i)=>{
        const share=totalRecords?c.count/totalRecords*360:0;
        const start=angle;angle+=share;
        return { ...c,color:chartColors[i],pct:totalRecords?Math.round(c.count/totalRecords*100):0,start,end:angle };
      });
      const gradient=totalRecords
        ?'conic-gradient('+segments.filter(s=>s.count>0).map(s=>s.color+' '+s.start.toFixed(2)+'deg '+s.end.toFixed(2)+'deg').join(',')+')'
        :'conic-gradient(#dce7ea 0deg 360deg)';
      target.querySelector('[data-summary-categories]').innerHTML=
        '<div class="summary-chart" role="img" aria-label="مخطط دائري يوضح نسب سجلات الأعمال في الأقسام الستة">'+
          '<div class="summary-donut" style="background:'+gradient+'"><div class="summary-donut-hole"><b>'+totalRecords+'</b><small>سجل</small></div></div>'+
          '<div class="summary-legend">'+segments.map(s=>'<div class="summary-legend-item"><span class="summary-dot" style="background:'+s.color+'"></span><b>'+s.name+'</b><span class="summary-legend-value">'+s.count+' · '+s.pct+'٪</span></div>').join('')+'</div>'+
        '</div>';
      target.querySelector('[data-summary-note]').textContent=totalRecords?'النسب تمثل حصة كل قسم من إجمالي سجلاتك الموثقة، وليست تقييماً للأداء أو للحضور.':'لا توجد أعمال موثقة خلال هذه الفترة حتى الآن. عدم وجود سجلات لا يعني عدم الحضور إلى الدوام.';
    }catch(err){
      target.querySelector('[data-summary-values]').innerHTML='<div class="summary-error">تعذر تحميل ملخص جميع الأقسام حالياً. حاول تحديث الصفحة لاحقاً.</div>';
      target.querySelector('[data-summary-categories]').innerHTML='';
      target.querySelector('[data-summary-note]').textContent='';
      console.error('MUDAMID work summary:',err);
    }
  }
  function subscribeWorkSummaryRealtime(){
    if(workSummaryChannel){db.removeChannel(workSummaryChannel).catch(()=>{});workSummaryChannel=null;}
    if(!employee||employee.role!=='employee')return;
    const refresh=()=>{if(workSummaryRefreshTimer)clearTimeout(workSummaryRefreshTimer);workSummaryRefreshTimer=setTimeout(()=>{workSummaryRefreshTimer=null;if(employee?.role==='employee'){renderWorkSummary(activeSummaryPeriod);renderMyAwards('employeeAwardsPanel');}},650);};
    workSummaryChannel=db.channel('mudamid-employee-summary-'+employee.id)
      .on('postgres_changes',{event:'*',schema:'public',table:'daily_tasks',filter:'employee_id=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'sterilization_log',filter:'employee_id=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'coverage_records',filter:'employee_id=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'external_tasks',filter:'employee_id=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'center_initiatives',filter:'created_by=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'*',schema:'public',table:'incident_reports',filter:'reporter_employee_id=eq.'+employee.id},refresh)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'mudamid_employee_awards',filter:'employee_id=eq.'+employee.id},()=>renderMyAwards('employeeAwardsPanel'))
      .subscribe();
  }
  async function signIn(e){
    e.preventDefault();message('loginMessage','');const login=$('loginName').value.trim(),password=$('loginPassword').value;
    if(!login||!password){message('loginMessage','أدخل اسم المستخدم أو البريد وكلمة المرور.',true);return;}
    busy($('loginForm'),true,'جارٍ التحقق...');
    try{
      const {data,error}=await db.functions.invoke('mudamid-login',{body:{login,password}});
      if(error||!data?.session?.access_token||!data?.session?.refresh_token)throw new Error('تعذر تسجيل الدخول. تحقق من البيانات أو حالة الحساب.');
      const {data:sessionData,error:setError}=await db.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
      if(setError||!sessionData.user)throw new Error('تم التحقق من الحساب لكن تعذر إنشاء جلسة آمنة.');
      await loadEmployee(sessionData.user);
    }catch(err){await db.auth.signOut({scope:'local'}).catch(()=>{});employee=null;view('login');message('loginMessage',err.message||'حدث خطأ أثناء الدخول.',true);}
    finally{busy($('loginForm'),false);}
  }
  function syncRegistrationType(){
    const isAdmin=$('regType')?.value==='center_admin';
    $('employeeRegFields').hidden=isAdmin;
    $('centerAdminRegFields').hidden=!isAdmin;
    $('regCenter').required=!isAdmin;
    $('regAdminCenter').required=isAdmin;
    $('regActivationCode').required=isAdmin;
  }
  async function loadRegistrationCenters(){
    const employeeSelect=$('regCenter'),adminSelect=$('regAdminCenter');
    if(!employeeSelect||!adminSelect)return;
    try{
      const {data,error}=await db.from('health_centers').select('id,center_name').eq('status','active').order('center_name');
      if(error)throw error;
      const centers=data||[];
      const emptyLabel=centers.length?'اختر المركز الصحي':'لا توجد مراكز نشطة حالياً';
      employeeSelect.innerHTML='<option value="">'+emptyLabel+'</option>'+centers.map(c=>'<option value="'+c.id+'">'+esc(c.center_name)+'</option>').join('');
      adminSelect.innerHTML='<option value="">'+emptyLabel+'</option>'+centers.map(c=>'<option value="'+c.id+'">'+esc(c.center_name)+'</option>').join('');
    }catch(err){
      employeeSelect.innerHTML='<option value="">تعذر تحميل المراكز</option>';
      adminSelect.innerHTML='<option value="">تعذر تحميل المراكز</option>';
      message('registerMessage','تعذر تحميل المراكز الصحية. حاول تحديث الصفحة.',true);
    }
  }
  async function makeInternalAuthEmail(employeeNumber){
    if(!window.crypto?.subtle||!window.TextEncoder)throw new Error('تعذر إنشاء معرّف تسجيل آمن. افتح التطبيق عبر الاتصال الآمن ثم أعد المحاولة.');
    const normalized=String(employeeNumber||'').trim().toLowerCase();
    const digest=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(normalized));
    const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
    return 'mudamid-'+hash+'@mudamid.invalid';
  }
  async function signUp(e){
    e.preventDefault();message('registerMessage','');
    const requestType=$('regType').value,full_name=$('regName').value.trim(),employee_number=$('regNumber').value.trim(),email=$('regEmail').value.trim().toLowerCase(),center_id=requestType==='employee'?$('regCenter').value:$('regAdminCenter').value,activation_code=requestType==='center_admin'?$('regActivationCode').value.trim():'',phone=$('regPhone').value.trim()||null,password=$('regPassword').value,confirm=$('regConfirm').value;
    if(full_name.split(/\s+/u).filter(Boolean).length<3){message('registerMessage','يرجى إدخال الاسم الثلاثي على الأقل (ثلاثة أسماء).',true);return;}
    if(employee_number.length<2||(requestType==='employee'&&!center_id)||(requestType==='center_admin'&&(!center_id||!activation_code))){message('registerMessage','أكمل البيانات المطلوبة بشكل صحيح.',true);return;}
    if(password.length<8){message('registerMessage','كلمة المرور يجب أن تكون 8 أحرف على الأقل.',true);return;}
    if(password!==confirm){message('registerMessage','كلمتا المرور غير متطابقتين.',true);return;}
    busy($('registerForm'),true,'جارٍ إرسال الطلب...');
    try{
      const authEmail=email||await makeInternalAuthEmail(employee_number);
      const metadata=requestType==='center_admin'
        ?{signup_source:'mudamid_center_admin',full_name,employee_number,phone,center_id,activation_code,contact_email:email||null}
        :{signup_source:'mudamid',full_name,employee_number,phone,center_id,contact_email:email||null};
      signingUp=true;const {data,error}=await db.auth.signUp({email:authEmail,password,options:{data:metadata,emailRedirectTo:location.origin+location.pathname}});
      if(error)throw error;
      if(!data.user)throw new Error('لم نستلم تأكيد إنشاء الحساب. أعد المحاولة لاحقاً.');
      if(data.session)await db.auth.signOut({scope:'local'});
      $('registerForm').reset();$('regType').value='employee';syncRegistrationType();view('register');
      message('registerMessage',requestType==='center_admin'
        ?(email?'تم إرسال طلب مسؤول التمريض. أكّد البريد الإلكتروني الذي أدخلته، ثم ينتظر الطلب مراجعة المسؤول العام.':'تم إرسال طلب مسؤول التمريض. لا يلزم تأكيد بريد لأنك لم تدخل بريداً؛ ولن يتفعل الحساب إلا بعد موافقة المسؤول العام.')
        :(email?'تم إرسال طلب التسجيل. أكّد البريد الإلكتروني الذي أدخلته، ثم ينتظر الطلب مراجعة مسؤول التمريض.':'تم إرسال طلب التسجيل. لا يلزم تأكيد بريد لأنك لم تدخل بريداً؛ ولن تتمكن من الدخول حتى يعتمد مسؤول التمريض طلبك.'),false);
    }catch(err){message('registerMessage','تعذر إرسال الطلب: '+(err.message||'تحقق من البيانات وحاول مجدداً.'),true);}
    finally{signingUp=false;busy($('registerForm'),false);}
  }
  function openRecoveryPanel(){
    const loginCard=$('login').querySelector('.login-card');
    if(loginCard)loginCard.hidden=true;
    $('recoveryPanel').hidden=false;
    $('recoveryChoices').hidden=false;
    $('recoveryRequestForm').hidden=true;
    $('recoveryCodeForm').hidden=true;
    message('recoveryRequestMessage','');message('recoveryCodeMessage','');
    recoveryTicket=null;
  }
  function closeRecoveryPanel(){
    $('recoveryPanel').hidden=true;
    const loginCard=$('login').querySelector('.login-card');
    if(loginCard)loginCard.hidden=false;
    recoveryTicket=null;
  }
  async function requestRecovery(e){
    e.preventDefault();
    const form=e.currentTarget;
    const identifier=$('recoveryIdentifier').value.trim();
    if(identifier.length<2){message('recoveryRequestMessage','أدخل اسم المستخدم أو الرقم الوظيفي أو البريد الإلكتروني.',true);return;}
    busy(form,true,'جارٍ إرسال الطلب...');
    try{
      const {data,error}=await db.functions.invoke('mudamid-password-recovery-request',{body:{action:'request',identifier}});
      if(error)throw error;
      recoveryTicket=data?.ticket||null;
      message('recoveryRequestMessage','إذا كان الحساب نشطاً ومطابقاً، فسيتم إرسال الطلب إلى مسؤول التمريض بعد تأكيدك. لا تكشف هذه الرسالة ما إذا كان الحساب موجوداً.');
      $('recoveryConfirmRequest').hidden=false;
    }catch(err){
      message('recoveryRequestMessage','تعذر إرسال الطلب حالياً. حاول لاحقاً.',true);
    }finally{busy(form,false);}
  }
  async function confirmRecoveryRequest(){
    if(!recoveryTicket){message('recoveryRequestMessage','انتهت جلسة الطلب. أعد إرسال الطلب.',true);return;}
    $('recoveryConfirmRequest').disabled=true;
    try{
      const {error}=await db.functions.invoke('mudamid-password-recovery-request',{body:{action:'confirm',ticket:recoveryTicket}});
      if(error)throw error;
      recoveryTicket=null;
      message('recoveryRequestMessage','تم استلام تأكيدك. ستتم مراجعة الطلب من المسؤول المختص حسب نوع الحساب، ولن يصدر الرمز قبل التحقق من هويتك وصفـتك الوظيفية.');
      $('recoveryConfirmRequest').hidden=true;
    }catch(err){
      message('recoveryRequestMessage','تعذر تأكيد الطلب. أعد المحاولة لاحقاً.',true);
    }finally{$('recoveryConfirmRequest').disabled=false;}
  }
  async function submitRecoveryCode(e){
    e.preventDefault();
    const form=e.currentTarget;
    const identifier=$('recoveryCodeIdentifier').value.trim();
    const code=$('recoveryCode').value.trim();
    const password=$('recoveryNewPassword').value;
    const confirm=$('recoveryConfirmPassword').value;
    if(password.length<10||password.length>128){message('recoveryCodeMessage','كلمة المرور يجب أن تكون بين 10 و128 حرفاً.',true);return;}
    if(password!==confirm){message('recoveryCodeMessage','كلمتا المرور غير متطابقتين.',true);return;}
    busy(form,true,'جارٍ التحقق والتحديث...');
    try{
      const {data,error}=await db.functions.invoke('mudamid-password-recovery',{body:{identifier,code,password}});
      if(error||!data?.success)throw new Error('رمز الاستعادة غير صحيح أو منتهي الصلاحية، أو تعذر تحديث كلمة المرور.');
      form.reset();
      message('loginMessage','تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.');
      closeRecoveryPanel();
    }catch(err){
      message('recoveryCodeMessage',err.message||'تعذر تغيير كلمة المرور. تحقق من الرمز وحاول مجدداً.',true);
    }finally{busy(form,false);}
  }
  function forgotPassword(){openRecoveryPanel();}
  async function resetPassword(e){
    e.preventDefault();const p=$('newPassword').value,c=$('confirmPassword').value;
    if(p.length<8||p!==c){message('resetMessage',p.length<8?'كلمة المرور يجب أن تكون 8 أحرف على الأقل.':'كلمتا المرور غير متطابقتين.',true);return;}
    busy($('resetPasswordForm'),true,'جارٍ الحفظ...');
    try{const {error}=await db.auth.updateUser({password:p});if(error)throw error;recoveryMode=false;await db.auth.signOut({scope:'local'});history.replaceState(null,'',location.pathname);view('login');message('loginMessage','تم تغيير كلمة المرور. سجل الدخول الآن.');}
    catch(err){message('resetMessage',err.message||'تعذر تغيير كلمة المرور.',true);}finally{busy($('resetPasswordForm'),false);}
  }
  async function logout(){
    const button=$('logout');
    if(button)button.disabled=true;
    let logoutError=null;
    try{
      const {error}=await db.auth.signOut({scope:'local'});
      if(error)throw error;
    }catch(error){
      logoutError=error;
      try{await db.auth.signOut({scope:'local'});}catch(localError){console.error('Local sign-out fallback failed:',localError);}
    }
    if(centerAdminRefreshTimer){clearInterval(centerAdminRefreshTimer);centerAdminRefreshTimer=null;}
    if(centerMessageTimer){clearTimeout(centerMessageTimer);centerMessageTimer=null;}
    if(workSummaryRefreshTimer){clearTimeout(workSummaryRefreshTimer);workSummaryRefreshTimer=null;}
    if(workSummaryChannel){await db.removeChannel(workSummaryChannel).catch(()=>{});workSummaryChannel=null;}
    employee=null;
    $('dashboard').removeAttribute('data-role');
    view('login');
    message('loginMessage',logoutError?'تم إنهاء الجلسة على هذا الجهاز. يمكنك تسجيل الدخول مجدداً.':'تم تسجيل الخروج.');
    if(button)button.disabled=false;
  }
  function panel(title,body){const target=$('contentPanel');target.hidden=false;const showBack=!(employee?.role==='center_admin'&&title==='لوحة مسؤول التمريض');const isSuperWorkspace=employee?.role==='super_admin'&&title===titles.management;const eyebrow=isSuperWorkspace?'مركز التحكم':'مساحة العمل';const description=isSuperWorkspace?'إدارة المنصة والمراكز والحسابات ومتابعة الأداء من مكان واحد.':'تُحفظ السجلات باسم الموظف الحالي وضمن صلاحيات مركزه.';target.innerHTML='<div class="panel-head"><div><span class="panel-eyebrow">'+eyebrow+'</span><h2>'+esc(title)+'</h2><p>'+description+'</p></div>'+(showBack?'<button class="outline" id="backHome" type="button">العودة للرئيسية</button>':'')+'</div><div class="panel-body">'+body+'</div>'+(showBack?'':'' );if(showBack)$('backHome').addEventListener('click',homePanel);} 
  const appFeedbackCategories={bug:'مشكلة تقنية',suggestion:'اقتراح تحسين',feature_request:'طلب إضافة ميزة',other:'أخرى'};
  const appFeedbackStatuses={new:'جديد',reviewing:'قيد المراجعة',resolved:'تمت المعالجة',declined:'لم يعتمد'};
  async function openAppFeedback(){
    if(!employee||employee.role==='super_admin')return;
    panel('ملاحظات التطبيق','<div class="app-feedback-intro"><b>ساهم في تطوير بصمة مضمد</b><p>أرسل مشكلة تقنية أو اقتراحاً أو طلب إضافة. تصل رسالتك مباشرة إلى المسؤول العام.</p></div>'+
      '<form id="appFeedbackForm" class="app-feedback-form"><label for="appFeedbackCategory">نوع الملاحظة</label><select id="appFeedbackCategory" required><option value="bug">مشكلة في التطبيق</option><option value="suggestion">اقتراح تحسين</option><option value="feature_request">طلب إضافة أداة أو خدمة</option><option value="other">أخرى</option></select>'+
      '<label for="appFeedbackTitle">عنوان مختصر</label><input id="appFeedbackTitle" maxlength="120" required placeholder="مثال: زر حفظ التقرير لا يعمل"><label for="appFeedbackDetails">التفاصيل</label><textarea id="appFeedbackDetails" maxlength="2000" rows="3" required placeholder="اشرح الملاحظة باختصار..."></textarea>'+
      '<p class="app-feedback-privacy">يرجى عدم كتابة أسماء المرضى أو أي بيانات صحية أو شخصية.</p><button type="submit" class="primary">إرسال للمسؤول العام</button><p id="appFeedbackMessage" class="hint" aria-live="polite"></p></form>'+
      '<section class="app-feedback-history"><div class="app-feedback-history-head"><b>ملاحظاتي السابقة</b><small>آخر 5 رسائل</small></div><div id="appFeedbackHistory">'+notice('جارٍ تحميل الملاحظات...')+'</div></section>');
    $('contentPanel')?.scrollIntoView({behavior:'smooth',block:'start'});
    const form=$('appFeedbackForm');
    form.onsubmit=async event=>{event.preventDefault();message('appFeedbackMessage','');const values={reporter_employee_id:employee.id,center_id:employee.center_id||null,category:$('appFeedbackCategory').value,title:$('appFeedbackTitle').value.trim(),details:$('appFeedbackDetails').value.trim()};if(values.title.length<3||values.details.length<5){message('appFeedbackMessage','أضف عنواناً وتفاصيل أوضح.',true);return;}busy(form,true,'جارٍ الإرسال...');try{const {error}=await db.from('app_feedback').insert(values);if(error)throw error;form.reset();message('appFeedbackMessage','وصلت ملاحظتك إلى المسؤول العام. شكراً لمساهمتك.');await loadMyAppFeedback();}catch(error){message('appFeedbackMessage',error.message||'تعذر إرسال الملاحظة. حاول مرة أخرى.',true);}finally{busy(form,false);}};
    await loadMyAppFeedback();
  }
  async function loadMyAppFeedback(){
    const target=$('appFeedbackHistory');if(!target||!employee)return;
    try{const {data,error}=await db.from('app_feedback').select('id,category,title,status,admin_reply,created_at').eq('reporter_employee_id',employee.id).order('created_at',{ascending:false}).limit(5);if(error)throw error;
      target.innerHTML=(data||[]).length?(data||[]).map(item=>'<article class="app-feedback-history-item"><div><b>'+esc(item.title)+'</b><span class="app-feedback-status status-'+esc(item.status)+'">'+esc(appFeedbackStatuses[item.status]||item.status)+'</span></div><small>'+esc(appFeedbackCategories[item.category]||item.category)+' · '+esc(new Date(item.created_at).toLocaleDateString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+(item.admin_reply?'<p class="app-feedback-reply"><b>رد المسؤول:</b> '+esc(item.admin_reply)+'</p>':'')+'</article>').join(''):notice('لم ترسل ملاحظات بعد.');
    }catch(error){target.innerHTML=notice('تعذر تحميل ملاحظاتك السابقة: '+(error.message||'تحقق من الاتصال والصلاحيات.'));}
  }
  async function refreshAppFeedbackBadge(){
    const badge=$('appFeedbackBadge');if(!badge||employee?.role!=='super_admin')return;
    try{const {count,error}=await db.from('app_feedback').select('id',{count:'exact',head:true}).eq('status','new');if(error)throw error;badge.textContent=String(count||0);badge.hidden=!(count>0);}
    catch(error){badge.hidden=true;}
  }
  async function appFeedbackAdmin(){
    if(employee?.role!=='super_admin')return;
    panel('ملاحظات التطبيق','<p class="super-page-intro">صندوق موحد لمشكلات التطبيق واقتراحات الموظفين ومسؤولي التمريض وطلبات تطوير الخدمات.</p><div id="appFeedbackAdminList">'+notice('جارٍ تحميل الملاحظات...')+'</div>');await renderAppFeedbackAdmin();refreshAppFeedbackBadge();
  }
  async function renderAppFeedbackAdmin(){
    const target=$('appFeedbackAdminList');if(!target||employee?.role!=='super_admin')return;target.innerHTML=notice('جارٍ تحديث صندوق الملاحظات...');
    try{
      const {data,error}=await db.from('app_feedback').select('id,reporter_employee_id,center_id,category,title,details,status,admin_reply,created_at').order('created_at',{ascending:false}).limit(150);if(error)throw error;const items=data||[];
      if(!items.length){target.innerHTML=notice('لا توجد ملاحظات جديدة حتى الآن.');return;}
      const employeeIds=[...new Set(items.map(x=>x.reporter_employee_id).filter(Boolean))],centerIds=[...new Set(items.map(x=>x.center_id).filter(Boolean))];
      const [peopleResult,centersResult]=await Promise.all([employeeIds.length?db.from('employees').select('id,full_name,role').in('id',employeeIds):Promise.resolve({data:[],error:null}),centerIds.length?db.from('health_centers').select('id,center_name').in('id',centerIds):Promise.resolve({data:[],error:null})]);
      if(peopleResult.error)throw peopleResult.error;if(centersResult.error)throw centersResult.error;
      const people=Object.fromEntries((peopleResult.data||[]).map(x=>[x.id,x])),centers=Object.fromEntries((centersResult.data||[]).map(x=>[x.id,x.center_name]));
      const counts=items.reduce((acc,x)=>(acc[x.status]=(acc[x.status]||0)+1,acc),{});
      target.innerHTML='<div class="app-feedback-admin-summary"><span><b>'+items.length+'</b><small>الإجمالي</small></span><span><b>'+(counts.new||0)+'</b><small>جديدة</small></span><span><b>'+(counts.reviewing||0)+'</b><small>قيد المراجعة</small></span><span><b>'+(counts.resolved||0)+'</b><small>معالجة</small></span></div>'+
        items.map(item=>{const person=people[item.reporter_employee_id]||{},role=person.role==='center_admin'?'مسؤول تمريض':'موظف';return '<article class="app-feedback-admin-card" data-feedback-id="'+item.id+'"><div class="app-feedback-admin-top"><span class="app-feedback-category">'+esc(appFeedbackCategories[item.category]||item.category)+'</span><span class="app-feedback-status status-'+esc(item.status)+'">'+esc(appFeedbackStatuses[item.status]||item.status)+'</span></div><h3>'+esc(item.title)+'</h3><p>'+esc(item.details)+'</p><small>'+esc(person.full_name||'حساب غير معروف')+' · '+role+(centers[item.center_id]?' · '+esc(centers[item.center_id]):'')+' · '+esc(new Date(item.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small><div class="app-feedback-admin-controls"><label for="feedbackStatus-'+item.id+'">الحالة</label><select id="feedbackStatus-'+item.id+'"><option value="new" '+(item.status==='new'?'selected':'')+'>جديد</option><option value="reviewing" '+(item.status==='reviewing'?'selected':'')+'>قيد المراجعة</option><option value="resolved" '+(item.status==='resolved'?'selected':'')+'>تمت المعالجة</option><option value="declined" '+(item.status==='declined'?'selected':'')+'>لم يعتمد</option></select><label for="feedbackReply-'+item.id+'">رد مختصر (اختياري)</label><textarea id="feedbackReply-'+item.id+'" rows="2" maxlength="1200" placeholder="اكتب رداً يظهر لصاحب الملاحظة...">'+esc(item.admin_reply||'')+'</textarea><button type="button" class="outline small-btn" data-save-feedback="'+item.id+'">حفظ التحديث</button></div></article>';}).join('');
      target.querySelectorAll('[data-save-feedback]').forEach(button=>button.onclick=async()=>{const id=button.dataset.saveFeedback,card=button.closest('[data-feedback-id]'),status=card.querySelector('[id^="feedbackStatus-"]').value,admin_reply=card.querySelector('[id^="feedbackReply-"]').value.trim()||null;button.disabled=true;button.textContent='جارٍ الحفظ...';try{const {error}=await db.from('app_feedback').update({status,admin_reply,reviewed_by:employee.id,reviewed_at:new Date().toISOString()}).eq('id',id);if(error)throw error;await renderAppFeedbackAdmin();refreshAppFeedbackBadge();}catch(error){alert(error.message||'تعذر حفظ التحديث.');button.disabled=false;button.textContent='حفظ التحديث';}});
    }catch(error){target.innerHTML=notice('تعذر تحميل صندوق الملاحظات: '+(error.message||'حدث خطأ'));}
  }

  function formField(label,id,type='text',attrs=''){return '<label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" '+attrs+'>';}
  function textArea(label,id,attrs=''){return '<label for="'+id+'">'+label+'</label><textarea id="'+id+'" '+attrs+'></textarea>';}
  function dateField(label,id,value=today()){return formField(label,id,'date','value="'+value+'" required');}
  function notice(t){return '<div class="notice">'+esc(t)+'</div>';}
  async function insert(table,values){const {error}=await db.from(table).insert(values);if(error)throw error;}
  async function rows(table,select,filters=[],limit=40,offset=0){let q=db.from(table).select(select).order('created_at',{ascending:false}).range(offset,offset+limit-1);filters.forEach(([k,v])=>q=q.eq(k,v));const {data,error}=await q;if(error)throw error;return data||[];}
  function rowCells(data,columns){return data.map(r=>'<tr>'+columns.map(c=>'<td>'+esc(c[2](r))+'</td>').join('')+'</tr>').join('');}
  async function renderRows(table,select,filters,columns){
    try{const data=await rows(table,select,filters,40,0);if(!data.length)return notice('لا توجد سجلات مسجلة حتى الآن.');
      let html='<div class="table-wrap"><table><thead><tr>'+columns.map(c=>'<th>'+c[1]+'</th>').join('')+'</tr></thead><tbody>'+rowCells(data,columns)+'</tbody></table></div>';
      if(data.length===40)html+='<button type="button" class="outline small-btn" id="externalRowsLoadMore">تحميل 40 سجلاً إضافياً</button>';
      return html;
    }catch(e){return notice('تعذر تحميل السجلات: '+(e.message||'تحقق من الصلاحيات.'));}
  }
  function wireRowsPagination(containerId,table,select,filters,columns){
    const container=$(containerId);let offset=40,busyMore=false;
    const bind=()=>{
      const button=container?.querySelector('#externalRowsLoadMore');if(!button)return;
      button.onclick=async()=>{
        if(busyMore)return;busyMore=true;button.disabled=true;button.textContent='جارٍ تحميل السجلات...';
        try{
          const data=await rows(table,select,filters,40,offset);
          const body=container.querySelector('tbody');if(body&&data.length)body.insertAdjacentHTML('beforeend',rowCells(data,columns));
          offset+=data.length;
          if(data.length<40)button.remove();else{button.disabled=false;button.textContent='تحميل 40 سجلاً إضافياً';}
        }catch(error){button.disabled=false;button.textContent='إعادة المحاولة';alert(error.message||'تعذر تحميل السجلات الإضافية.');}
        finally{busyMore=false;}
      };
    };
    bind();
  }
  async function uploadDailyAttachment(file){
    const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
    if(!allowed[file.type])throw new Error('المرفقات المسموحة: صور JPG أو PNG أو WEBP وملفات PDF فقط.');
    if(file.size>5*1024*1024)throw new Error('حجم كل مرفق يجب ألا يتجاوز 5 ميجابايت.');
    const path=employee.center_id+'/'+employee.id+'/daily-work/'+crypto.randomUUID()+'.'+allowed[file.type];
    const {error}=await db.storage.from('mudamid-files').upload(path,file,{contentType:file.type,upsert:false});
    if(error)throw error;
    return path;
  }
  async function superAdminRecordSection(kind,offset=0,append=false){
    const config={
      'daily-work':{table:'daily_tasks',date:'task_date',select:'id,employee_id,task_date,task_title,room_preparation_count,cotton_quantity,gauze_quantity,additional_work,additional_work_items,attachment_metadata,notes,attachment_paths'},
      coverage:{table:'coverage_records',date:'coverage_date',select:'id,employee_id,center_id,coverage_date,start_time,end_time,coverage_type,patients_range,patients_count,notes,attachment_paths'},
      'external-tasks':{table:'external_tasks',date:'task_date',select:'id,employee_id,center_id,task_title,task_date,destination,task_description,notes,attachment_path'}
    }[kind];
    if(!config)return;
    if(!append)panel(titles[kind],'<p class="section-intro">سجلات جميع المراكز للقراءة والمتابعة من حساب المسؤول العام، مع تحميلها على دفعات لحماية الأداء.</p><div id="superAdminRecords">'+notice('جارٍ تحميل السجلات...')+'</div>');
    try{
      const {data,error}=await db.from(config.table).select(config.select).order(config.date,{ascending:false}).range(offset,offset+149);
      if(error)throw error;
      const rowsData=data||[],employeeIds=[...new Set(rowsData.map(r=>r.employee_id).filter(Boolean))];
      const [people,centers,history]=await Promise.all([
        employeeIds.length?db.from('employees').select('id,full_name,center_id').in('id',employeeIds):Promise.resolve({data:[],error:null}),
        db.from('health_centers').select('id,center_name'),
        employeeIds.length?db.from('employee_center_history').select('employee_id,center_id,start_date,end_date').in('employee_id',employeeIds):Promise.resolve({data:[],error:null})
      ]);
      if(people.error)throw people.error;if(centers.error)throw centers.error;if(history.error)throw history.error;
      const peopleMap=Object.fromEntries((people.data||[]).map(p=>[p.id,p]));
      const centerMap=Object.fromEntries((centers.data||[]).map(c=>[c.id,c.center_name]));
      const centerAt=(person,record)=>{
        if(record.center_id)return centerMap[record.center_id]||'مركز غير معروف';
        const date=String(record[config.date]||'').slice(0,10);
        const past=(history.data||[]).find(h=>h.employee_id===record.employee_id&&h.start_date<=date&&(!h.end_date||h.end_date>=date));
        return centerMap[past?.center_id||person?.center_id]||'مركز غير محدد';
      };
      const pageHtml=rowsData.map((r,i)=>{
        const rowIndex=offset+i,person=peopleMap[r.employee_id],center=centerAt(person,r),employeeName=person?.full_name||'موظف غير معروف';
        let details='';
        if(kind==='daily-work')details='<div class="stats-grid"><div class="stat"><b>'+Number(r.room_preparation_count||0)+'</b><small>غرف مجهزة</small></div><div class="stat"><b>'+Number(r.cotton_quantity||0)+'</b><small>قطن</small></div><div class="stat"><b>'+Number(r.gauze_quantity||0)+'</b><small>شاش</small></div></div>'+(r.additional_work?'<p>'+esc(r.additional_work)+'</p>':'')+(Array.isArray(r.additional_work_items)&&r.additional_work_items.length?'<div class="daily-history-extras">'+r.additional_work_items.map(item=>'<span><b>'+esc(item.name||'عمل إضافي')+'</b>'+(item.kind==='note'||item.note?'<small>'+esc(item.note||'')+'</small>':'<strong>'+Number(item.quantity||0)+'</strong>')+'</span>').join('')+'</div>':'');
        else if(kind==='coverage')details='<p>نوع المشاركة: '+(r.coverage_type==='assistance'?'مساعدة':'تغطية')+' · '+esc(String(r.start_time||'').slice(0,5))+' – '+esc(String(r.end_time||'').slice(0,5))+'</p><p>المرضى: '+esc(coveragePatientsText(r.patients_range,r.patients_count))+' · النسبة من 500: '+esc(coveragePercentText(r.patients_range,r.patients_count))+'</p>';
        else details='<p>'+esc(r.destination||'الوجهة غير محددة')+'</p>'+(r.task_description?'<p>'+esc(r.task_description)+'</p>':'');
        if(r.notes)details+='<p class="small-note">'+esc(r.notes)+'</p>';
        return '<article class="record"><b>'+(kind==='daily-work'?'سجل عمل يومي':kind==='coverage'?'غرفة المعاينة':esc(r.task_title||'مهمة خارجية'))+'</b><small>'+esc(r[config.date])+' · '+esc(center)+' · '+esc(employeeName)+'</small>'+details+'<div id="super-admin-attach-'+rowIndex+'" class="inline-actions"></div></article>';
      }).join('');
      const recordsTarget=$('superAdminRecords');
      if(append){const oldButton=$('superAdminRecordsLoadMore');if(oldButton)oldButton.remove();if(pageHtml)recordsTarget.insertAdjacentHTML('beforeend',pageHtml);}
      else recordsTarget.innerHTML=pageHtml||notice('لا توجد سجلات مسجلة في هذا القسم حتى الآن.');
      for(let i=0;i<rowsData.length;i++){
        const rowIndex=offset+i,r=rowsData[i],paths=kind==='external-tasks'?(r.attachment_path?[r.attachment_path]:[]):(Array.isArray(r.attachment_paths)?r.attachment_paths:[]);
        const target=$('super-admin-attach-'+rowIndex);if(!target||!paths.length)continue;
        for(const path of paths){
          const signed=await db.storage.from('mudamid-files').createSignedUrl(path,300);
          if(signed.data?.signedUrl){const meta=(r.attachment_metadata||[]).find(item=>item&&item.path===path);const captured=meta?.captured_at?new Date(meta.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}):'';target.innerHTML+='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">فتح المرفق'+(captured?' · '+esc(captured):'')+'</a>';}
        }
      }
      if(rowsData.length===150){
        const more=document.createElement('button');more.type='button';more.id='superAdminRecordsLoadMore';more.className='outline small-btn';more.textContent='تحميل 150 سجلاً إضافياً';
        $('superAdminRecords').appendChild(more);
        more.onclick=async()=>{more.disabled=true;more.textContent='جارٍ تحميل السجلات...';await superAdminRecordSection(kind,offset+150,true);};
      }
    }catch(err){
      const target=$('superAdminRecords');
      if(target){
        if(append){const button=$('superAdminRecordsLoadMore');if(button){button.disabled=false;button.textContent='إعادة المحاولة';}target.insertAdjacentHTML('beforeend',notice('تعذر تحميل الدفعة التالية: '+(err.message||'تحقق من الصلاحيات.')));}
        else target.innerHTML=notice('تعذر تحميل سجلات المراكز: '+(err.message||'تحقق من الصلاحيات.'));
      }
    }
  }
  async function superAdminSterilization(){
    panel(titles.sterilization,'<p class="section-intro">عرض آخر 500 صف تعقيم في جميع المراكز، مجمعة حسب دورة التعقيم. كل دورة تظهر مع أدواتها وصورتها المرتبطة بها.</p><div id="superSterRows">'+notice('جارٍ تحميل دورات التعقيم...')+'</div>');
    try{
      const {data,error}=await db.from('sterilization_log').select('batch_id,employee_id,item_name,quantity,sterilization_date,sterilization_method,result,notes,photo_path').order('sterilization_date',{ascending:false}).limit(500);
      if(error)throw error;
      const rowsData=data||[],ids=[...new Set(rowsData.map(r=>r.employee_id))];
      const [people,centers,history]=await Promise.all([
        ids.length?db.from('employees').select('id,full_name,center_id').in('id',ids):Promise.resolve({data:[],error:null}),
        db.from('health_centers').select('id,center_name'),
        ids.length?db.from('employee_center_history').select('employee_id,center_id,start_date,end_date').in('employee_id',ids):Promise.resolve({data:[],error:null})
      ]);
      if(people.error)throw people.error;if(centers.error)throw centers.error;if(history.error)throw history.error;
      const peopleMap=Object.fromEntries((people.data||[]).map(p=>[p.id,p]));
      const centerMap=Object.fromEntries((centers.data||[]).map(c=>[c.id,c.center_name]));
      const centerAt=(person,dateValue)=>{
        const date=new Date(dateValue).toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
        const past=(history.data||[]).find(h=>h.employee_id===person?.id&&h.start_date<=date&&(!h.end_date||h.end_date>=date));
        return centerMap[past?.center_id||person?.center_id]||'مركز غير محدد';
      };
      const batches=new Map();
      for(const r of rowsData){
        if(!batches.has(r.batch_id))batches.set(r.batch_id,{employee_id:r.employee_id,date:r.sterilization_date,result:r.result,notes:r.notes,photo:r.photo_path,items:[]});
        batches.get(r.batch_id).items.push(r);
      }
      const entries=[...batches.entries()];
      const [evidenceResult,attachmentsResult]=entries.length?await Promise.all([
        db.from('sterilization_cycle_evidence').select('batch_id,photo_path,captured_at').in('batch_id',entries.map(x=>x[0])),
        db.from('sterilization_cycle_attachments').select('batch_id,photo_path').in('batch_id',entries.map(x=>x[0]))
      ]):[{data:[]},{data:[]}];
      if(evidenceResult.error)throw evidenceResult.error;if(attachmentsResult.error)throw attachmentsResult.error;
      const evidence=new Map((evidenceResult.data||[]).map(x=>[x.batch_id,x]));
      const instrumentsPhotos=new Map((attachmentsResult.data||[]).map(x=>[x.batch_id,x.photo_path]));
      $('superSterRows').innerHTML=entries.length?entries.map(([id,b],i)=>{
        const p=peopleMap[b.employee_id],ev=evidence.get(id),photo=ev?.photo_path||b.photo,instrumentsPhotoPath=instrumentsPhotos.get(id)||'',total=b.items.reduce((s,x)=>s+Number(x.quantity||0),0);
        const date=new Date(b.date).toLocaleString('ar-OM',{timeZone:'Asia/Muscat',dateStyle:'medium',timeStyle:'short'});
        const captured=ev?.captured_at?'<small>وقت التقاط الصورة: '+esc(new Date(ev.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>':'';
        return '<details class="ster-history"><summary><span class="ster-history-date">'+esc(date)+'</span><span class="ster-history-meta">'+esc(centerAt(p,b.date))+' · '+total+' قطعة</span><span class="ster-history-arrow">⌄</span></summary><div class="ster-history-body"><small>الموظف: '+esc(p?.full_name||'غير معروف')+'</small><div class="ster-history-tags">'+[...new Set(b.items.map(x=>x.sterilization_method))].map(m=>'<span class="status">'+esc(m)+'</span>').join('')+(b.result?'<span class="status">'+esc(b.result)+'</span>':'')+'</div><ul class="ster-history-items">'+b.items.map(x=>'<li><span>'+esc(x.item_name)+'</span><b>'+Number(x.quantity)+' قطعة</b><small>'+esc(x.sterilization_method)+'</small></li>').join('')+'</ul>'+(b.notes?'<p class="ster-history-notes">'+esc(b.notes)+'</p>':'')+captured+'<div id="super-ster-photo-'+i+'" data-photo="'+esc(photo||'')+'" class="ster-photo-link"></div><div id="super-ster-instruments-photo-'+i+'" data-photo="'+esc(instrumentsPhotoPath)+'" class="ster-photo-link"></div></div></details>';
      }).join(''):notice('لا توجد دورات تعقيم مسجلة حتى الآن.');
      for(let i=0;i<entries.length;i++){
        const target=$('super-ster-photo-'+i),path=target?.dataset.photo;
        if(target&&path){
          const signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);
          if(signed.data?.signedUrl)target.innerHTML='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="دليل دورة الأوتوكليف"><span>عرض صورة شاشة الأوتوكليف</span></a>';
        }
        const instrumentsTarget=$('super-ster-instruments-photo-'+i),instrumentsPath=instrumentsTarget?.dataset.photo;
        if(instrumentsPath){
          const instrumentsSigned=await db.storage.from('mudamid-files').createSignedUrl(instrumentsPath,600);
          if(instrumentsSigned.data?.signedUrl)instrumentsTarget.innerHTML='<a href="'+esc(instrumentsSigned.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(instrumentsSigned.data.signedUrl)+'" alt="صورة الأدوات المعقمة"><span>عرض صورة الأدوات المعقمة</span></a>';
        }
      }
    }catch(err){$('superSterRows').innerHTML=notice('تعذر تحميل دورات التعقيم: '+(err.message||'تحقق من الصلاحيات.'));}
  }
  async function dailyWork(){
    if(employee.role==='super_admin')return superAdminRecordSection('daily-work');

    panel(titles['daily-work'],
      '<form id="dailyForm" class="data-form daily-work-form">'+
      dateField('تاريخ العمل','dDate')+
      '<div class="daily-base-grid">'+
      '<label class="daily-quantity"><span>الغرف المجهزة</span><input id="dRooms" type="number" min="0" step="1" inputmode="numeric" value="0" required></label>'+
      '<label class="daily-quantity"><span>القطن</span><input id="dCotton" type="number" min="0" step="1" inputmode="numeric" value="0" required></label>'+
      '<label class="daily-quantity"><span>الشاش</span><input id="dGauze" type="number" min="0" step="1" inputmode="numeric" value="0" required></label>'+
      '</div>'+
      '<section class="daily-extra-section"><div class="daily-extra-heading"><div><b>أعمال إضافية</b><small>أضف اسم العمل والكمية</small></div><button type="button" class="outline small-btn" id="dailyAddExtra">＋ إضافة عمل</button></div><div id="dailyExtraItems" class="daily-extra-list"></div></section>'+
      '<section class="daily-camera-wrap"><div class="daily-camera-heading"><div><b>التوثيق بالكاميرا</b><small>يمكنك تصوير أكثر من صورة للعمل نفسه</small></div><span class="daily-camera-icon" aria-hidden="true">◎</span></div>'+
      '<button type="button" class="outline daily-camera-open" id="dailyCameraOpen">فتح الكاميرا والتصوير</button>'+
      '<p class="small-note">ستظهر معاينة قبل اعتماد كل صورة، ويحفظ التطبيق تاريخ ووقت التقاطها. تجنب تصوير المرضى أو بياناتهم الشخصية.</p>'+
      '<div id="dailyCameraPanel" class="daily-camera-panel" hidden><video id="dailyCameraVideo" autoplay playsinline muted></video><img id="dailyCameraPreview" alt="معاينة الصورة قبل اعتمادها" hidden>'+
      '<div class="inline-actions"><button type="button" class="primary small-btn" id="dailyCapture">التقاط الصورة</button><button type="button" class="outline small-btn" id="dailyRetake" hidden>إعادة التصوير</button><button type="button" class="primary small-btn" id="dailyConfirmPhoto" hidden>اعتماد الصورة</button><button type="button" class="outline small-btn" id="dailyCameraClose">إغلاق الكاميرا</button></div></div>'+
      '<div id="dailyPhotoQueue" class="daily-photo-queue"></div></section>'+
      '<div class="daily-form-actions"><button class="primary" type="submit" id="dailySaveButton">حفظ سجل العمل</button><button class="outline small-btn" type="button" id="dailyCancelEdit" hidden>إلغاء التعديل</button></div><p id="dailyMsg" class="hint"></p></form>'+
      '<div class="daily-history-heading"><div><h3>سجلاتي السابقة</h3><small>عرض مختصر ومنظم لأعمالك المسجلة</small></div></div><div id="dailyRows">'+notice('جارٍ التحميل...')+'</div>');
    let cameraStream=null,previewUrl=null,capturedFile=null,capturedAt=null;
    const pendingPhotos=[];
    let editingDailyId=null,editingDailyOriginalPaths=[],editingDailyOriginalMetadata=[];
    const stopDailyCamera=()=>{
      if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null;}
      const video=$('dailyCameraVideo');if(video)video.srcObject=null;
    };
    const clearDailyPreview=()=>{
      capturedFile=null;capturedAt=null;
      if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
      const preview=$('dailyCameraPreview');if(preview){preview.removeAttribute('src');preview.hidden=true;}
      if($('dailyCapture'))$('dailyCapture').hidden=false;
      if($('dailyRetake'))$('dailyRetake').hidden=true;
      if($('dailyConfirmPhoto'))$('dailyConfirmPhoto').hidden=true;
    };
    const renderPhotoQueue=()=>{
      $('dailyPhotoQueue').innerHTML=pendingPhotos.map((photo,index)=>
        '<article class="daily-photo-item"><img src="'+photo.previewUrl+'" alt="صورة توثيق '+(index+1)+'"><div><b>الصورة '+(index+1)+'</b><small>'+esc(new Date(photo.capturedAt).toLocaleString('ar-OM',{timeZone:'Asia/Muscat',dateStyle:'medium',timeStyle:'short'}))+'</small></div><button type="button" class="text-button" data-remove-daily-photo="'+index+'">إزالة</button></article>'
      ).join('');
      $('dailyPhotoQueue').querySelectorAll('[data-remove-daily-photo]').forEach(button=>button.onclick=()=>{
        const index=Number(button.dataset.removeDailyPhoto),removed=pendingPhotos.splice(index,1)[0];
        if(removed?.previewUrl)URL.revokeObjectURL(removed.previewUrl);
        renderPhotoQueue();
      });
    };
    const openDailyCamera=async()=>{
      clearDailyPreview();
      const cameraPanel=$('dailyCameraPanel'),video=$('dailyCameraVideo');
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw new Error('المتصفح لا يدعم الكاميرا المباشرة. افتح التطبيق في Safari محدث.');
        stopDailyCamera();
        cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
        video.srcObject=cameraStream;video.hidden=false;$('dailyCameraPreview').hidden=true;
        cameraPanel.hidden=false;await video.play();
      }catch(error){
        stopDailyCamera();cameraPanel.hidden=true;
        message('dailyMsg',error.name==='NotAllowedError'?'يرجى السماح باستخدام الكاميرا ثم المحاولة مجدداً.':(error.message||'تعذر فتح الكاميرا.'),true);
      }
    };
    $('dailyAddExtra').onclick=()=>{
      const item=document.createElement('div');item.className='daily-extra-item';
      item.innerHTML='<div class="daily-extra-title"><input class="daily-extra-name" type="text" maxlength="100" placeholder="اسم العمل" aria-label="اسم العمل الإضافي" required><button type="button" class="daily-extra-remove" aria-label="حذف العمل">×</button></div><label class="daily-extra-kind"><span>نوع الإدخال</span><select class="daily-extra-type"><option value="count">عدد</option><option value="note">ملاحظة</option></select></label><div class="daily-extra-value-wrap"><label class="daily-extra-count"><span>العدد</span><input class="daily-extra-quantity" type="number" min="0" step="1" inputmode="numeric" value="1" required></label></div>';
      const kind=item.querySelector('.daily-extra-type'),wrap=item.querySelector('.daily-extra-value-wrap');
      const renderValue=()=>{
        wrap.innerHTML=kind.value==='count'
          ?'<label class="daily-extra-count"><span>العدد</span><input class="daily-extra-quantity" type="number" min="0" step="1" inputmode="numeric" value="1" required></label>'
          :'<label class="daily-extra-note"><span>الملاحظة</span><textarea class="daily-extra-note-value" maxlength="500" rows="2" placeholder="اكتب الملاحظة" required></textarea></label>';
      };
      kind.onchange=renderValue;
      item.querySelector('.daily-extra-remove').onclick=()=>item.remove();
      $('dailyExtraItems').appendChild(item);
      item.querySelector('.daily-extra-name').focus();
    };
    $('dailyCameraOpen').onclick=openDailyCamera;
    $('dailyRetake').onclick=openDailyCamera;
    $('dailyCameraClose').onclick=()=>{stopDailyCamera();$('dailyCameraPanel').hidden=true;clearDailyPreview();};
    $('dailyCapture').onclick=async()=>{
      const video=$('dailyCameraVideo');
      if(!video.videoWidth||!video.videoHeight){message('dailyMsg','انتظر حتى تظهر صورة الكاميرا بوضوح.',true);return;}
      const canvas=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(video.videoWidth,video.videoHeight));
      canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.88));
      if(!blob){message('dailyMsg','تعذر التقاط الصورة. حاول مرة أخرى.',true);return;}
      if(blob.size>5*1024*1024){message('dailyMsg','حجم الصورة أكبر من الحد المسموح (5 ميجابايت).',true);return;}
      capturedAt=new Date().toISOString();
      capturedFile=new File([blob],'daily-work-'+Date.now()+'.jpg',{type:'image/jpeg',lastModified:Date.now()});
      previewUrl=URL.createObjectURL(blob);
      $('dailyCameraPreview').src=previewUrl;$('dailyCameraPreview').hidden=false;video.hidden=true;
      $('dailyCapture').hidden=true;$('dailyRetake').hidden=false;$('dailyConfirmPhoto').hidden=false;
      stopDailyCamera();
    };
    $('dailyConfirmPhoto').onclick=()=>{
      if(!capturedFile||!capturedAt||!previewUrl)return;
      pendingPhotos.push({file:capturedFile,capturedAt,previewUrl});
      previewUrl=null;capturedFile=null;capturedAt=null;
      $('dailyCameraPanel').hidden=true;clearDailyPreview();renderPhotoQueue();
      message('dailyMsg','تمت إضافة الصورة إلى التوثيق. يمكنك تصوير صورة أخرى قبل الحفظ.');
    };
    $('dailyForm').onsubmit=async e=>{
      e.preventDefault();
      const extraItems=[...$('dailyExtraItems').querySelectorAll('.daily-extra-item')].map(item=>{
        const kind=item.querySelector('.daily-extra-type').value,name=item.querySelector('.daily-extra-name').value.trim();
        if(kind==='note')return {name,kind,note:item.querySelector('.daily-extra-note-value').value.trim(),quantity:null};
        return {name,kind,quantity:Number(item.querySelector('.daily-extra-quantity').value),note:null};
      });
      if(extraItems.some(item=>!item.name||(item.kind==='note'?!item.note:(!Number.isInteger(item.quantity)||item.quantity<0)))){
        message('dailyMsg','أكمل اسم العمل، ثم أدخل العدد أو الملاحظة حسب النوع المختار.',true);return;
      }
      busy(e.currentTarget,true,'جارٍ حفظ سجل العمل...');
      stopDailyCamera();
      const uploaded=[],metadata=[];
      try{
        for(const photo of pendingPhotos){
          const path=await uploadDailyAttachment(photo.file);
          uploaded.push(path);metadata.push({path,captured_at:photo.capturedAt});
        }
        const payload={
          employee_id:employee.id,task_title:'عمل يومي',task_description:null,
          task_date:$('dDate').value,
          room_preparation_count:Number($('dRooms').value),
          cotton_quantity:Number($('dCotton').value),
          gauze_quantity:Number($('dGauze').value),
          additional_work:null,additional_work_items:extraItems,
          attachment_paths:[...editingDailyOriginalPaths,...uploaded],
          attachment_metadata:[...editingDailyOriginalMetadata,...metadata],notes:null
        };
        const result=editingDailyId
          ?await db.from('daily_tasks').update(payload).eq('id',editingDailyId).select('id').maybeSingle()
          :await db.from('daily_tasks').insert(payload);
        if(result.error)throw result.error;
        if(editingDailyId&&!result.data)throw new Error('لم يتم تعديل السجل؛ ربما انتهت مهلة التعديل أو تمت مراجعته.');
        pendingPhotos.forEach(photo=>URL.revokeObjectURL(photo.previewUrl));
        editingDailyId=null;editingDailyOriginalPaths=[];editingDailyOriginalMetadata=[];
        $('dailySaveButton').textContent='حفظ سجل العمل';$('dailyCancelEdit').hidden=true;
        message('dailyMsg','تم حفظ سجل العمل والأعمال الإضافية والصور.');
        await dailyWork();
      }catch(error){
        if(uploaded.length)await db.storage.from('mudamid-files').remove(uploaded).catch(()=>{});
        message('dailyMsg',error.message||'تعذر حفظ سجل العمل.',true);
      }finally{busy(e.currentTarget,false);}
    };
    try{
      const {data,error}=await db.from('daily_tasks')
        .select('id,task_date,room_preparation_count,additional_work,additional_work_items,attachment_paths,attachment_metadata,cotton_quantity,gauze_quantity,created_at')
        .eq('employee_id',employee.id).order('created_at',{ascending:false}).limit(40);
      if(error)throw error;
      const dailyIds=(data||[]).map(record=>record.id);
      const dailyReviews=dailyIds.length?await db.from('employee_work_reviews').select('work_id,review_status,created_at').eq('employee_id',employee.id).eq('work_type','daily_task').in('work_id',dailyIds).order('created_at',{ascending:false}):{data:[],error:null};
      if(dailyReviews.error)throw dailyReviews.error;
      const reviewedDailyIds=new Set();
      const latestDailyReview=new Set();
      for(const review of dailyReviews.data||[]){if(latestDailyReview.has(review.work_id))continue;latestDailyReview.add(review.work_id);reviewedDailyIds.add(review.work_id);}
      $('dailyRows').innerHTML=(data||[]).length?(data||[]).map((record,index)=>{
        const extras=Array.isArray(record.additional_work_items)?record.additional_work_items:[];
        const legacy=record.additional_work?'<p class="daily-legacy-extra"><b>أعمال إضافية:</b> '+esc(record.additional_work)+'</p>':'';
        const extraHtml=extras.length?'<div class="daily-history-extras">'+extras.map(item=>'<span><b>'+esc(item.name||'عمل إضافي')+'</b>'+(item.kind==='note'||item.note?'<small>'+esc(item.note||'')+'</small>':'<strong>'+Number(item.quantity||0)+'</strong>')+'</span>').join('')+'</div>':'';
        const dateText=new Date(record.created_at||record.task_date+'T00:00:00+04:00').toLocaleString('ar-OM',{timeZone:'Asia/Muscat',dateStyle:'medium',timeStyle:'short'});
        const canChange=!reviewedDailyIds.has(record.id)&&Date.now()-new Date(record.created_at||record.task_date+'T00:00:00+04:00').getTime()<=24*60*60*1000;
        return '<article class="daily-history-card"><div class="daily-history-top"><b>'+esc(record.task_date)+'</b><small>حُفظ في '+esc(dateText)+'</small></div><div class="daily-history-stats"><span><strong>'+Number(record.room_preparation_count||0)+'</strong><small>غرف</small></span><span><strong>'+Number(record.cotton_quantity||0)+'</strong><small>قطن</small></span><span><strong>'+Number(record.gauze_quantity||0)+'</strong><small>شاش</small></span></div>'+extraHtml+legacy+(canChange?'<div class="inline-actions daily-record-actions"><button type="button" class="outline small-btn" data-edit-daily="'+index+'">تعديل</button></div>':'')+'<div id="daily-attachments-'+index+'" class="daily-history-photos"></div></article>';
      }).join(''):notice('لا توجد سجلات مسجلة حتى الآن.');
      $('dailyCancelEdit').onclick=()=>{editingDailyId=null;editingDailyOriginalPaths=[];editingDailyOriginalMetadata=[];$('dailyForm').reset();$('dailyExtraItems').replaceChildren();$('dailySaveButton').textContent='حفظ سجل العمل';$('dailyCancelEdit').hidden=true;message('dailyMsg','تم إلغاء التعديل.');};
      $('dailyRows').querySelectorAll('[data-edit-daily]').forEach(button=>button.onclick=()=>{
        const record=data[Number(button.dataset.editDaily)];if(!record)return;
        editingDailyId=record.id;editingDailyOriginalPaths=Array.isArray(record.attachment_paths)?record.attachment_paths:[];editingDailyOriginalMetadata=Array.isArray(record.attachment_metadata)?record.attachment_metadata:[];
        $('dDate').value=record.task_date;$('dRooms').value=Number(record.room_preparation_count||0);$('dCotton').value=Number(record.cotton_quantity||0);$('dGauze').value=Number(record.gauze_quantity||0);
        $('dailyExtraItems').replaceChildren();
        (Array.isArray(record.additional_work_items)?record.additional_work_items:[]).forEach(extra=>{
          $('dailyAddExtra').click();const item=$('dailyExtraItems').lastElementChild;
          item.querySelector('.daily-extra-name').value=extra.name||'';
          const kind=item.querySelector('.daily-extra-type');kind.value=extra.kind==='note'?'note':'count';kind.dispatchEvent(new Event('change'));
          if(kind.value==='note')item.querySelector('.daily-extra-note-value').value=extra.note||'';
          else item.querySelector('.daily-extra-quantity').value=Number(extra.quantity||0);
        });
        $('dailySaveButton').textContent='حفظ التعديلات';$('dailyCancelEdit').hidden=false;message('dailyMsg','يمكنك تعديل السجل خلال 24 ساعة ما لم تتم مراجعته.');$('dailyForm').scrollIntoView({behavior:'smooth',block:'start'});
      });
      for(let index=0;index<(data||[]).length;index++){
        const record=data[index],isReviewed=reviewedDailyIds.has(record.id),paths=isReviewed?[]:(Array.isArray(record.attachment_paths)?record.attachment_paths:[]),metadata=Array.isArray(record.attachment_metadata)?record.attachment_metadata:[];
        const target=$('daily-attachments-'+index);if(!target)continue;
        if(isReviewed){target.innerHTML='<small class="daily-approved-evidence">✓ تم حفظ نتيجة توثيق مسؤول التمريض وإخفاء الصور</small>';continue;}
        if(!paths.length)continue;
        for(let photoIndex=0;photoIndex<paths.length;photoIndex++){
          const path=paths[photoIndex],signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);
          if(!signed.data?.signedUrl)continue;
          const meta=metadata.find(item=>item&&item.path===path);
          const captured=meta?.captured_at?new Date(meta.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat',dateStyle:'medium',timeStyle:'short'}):'مرفق سابق';
          target.innerHTML+='<a class="daily-history-photo" href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="صورة توثيق العمل '+(photoIndex+1)+'"><small>صورة '+(photoIndex+1)+' · '+esc(captured)+'</small></a>';
        }
      }
    }catch(error){$('dailyRows').innerHTML=notice('تعذر تحميل السجلات: '+(error.message||'تحقق من الصلاحيات.'));}
  }
  async function coverage(){
    if(employee.role==='super_admin')return superAdminRecordSection('coverage');

    panel(titles.coverage,'<form id="coverageForm" class="data-form">'+formField('التاريخ','cDate','date','value="'+today()+'" readonly required')+
      '<label for="cType">نوع المشاركة</label><select id="cType" required><option value="">اختر نوع المشاركة</option><option value="coverage">تغطية</option><option value="assistance">مساعدة</option></select>'+
      '<div class="two-fields">'+formField('من الساعة','cStart','time','required')+formField('إلى الساعة','cEnd','time','required')+'</div>'+
      '<label for="cPatientsRange">عدد المرضى</label><select id="cPatientsRange" required><option value="">اختر فئة عدد المرضى</option><option value="lt_100">أقل من 100</option><option value="100_200">من 100 إلى 200</option><option value="201_300">من 201 إلى 300</option><option value="301_400">من 301 إلى 400</option><option value="401_500">من 401 إلى 500</option><option value="gt_500">أكثر من 500</option></select>'+
      '<div id="cExactWrap" hidden>'+formField('اكتب العدد الفعلي (أكثر من 500)','cExactPatients','number','min="501" step="1" inputmode="numeric"')+'</div>'+
      textArea('ملاحظات (اختياري)','cNotes')+
      '<label for="cAttachments">ما يثبت ذلك (اختياري، صور أو ملفات PDF، حتى 5 مرفقات)</label><input id="cAttachments" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple>'+
      '<p class="small-note">الحد الأقصى لكل مرفق 5 ميجابايت.</p><button class="primary" type="submit">حفظ سجل غرفة المعاينة</button><p id="coverageMsg" class="hint"></p></form>'+
      '<div class="history-heading"><h3>السجلات السابقة</h3></div><div id="coverageRows">'+notice('جارٍ التحميل...')+'</div>');
    $('cPatientsRange').onchange=()=>{const exact=$('cPatientsRange').value==='gt_500';$('cExactWrap').hidden=!exact;$('cExactPatients').required=exact;if(!exact)$('cExactPatients').value='';};
    $('coverageForm').onsubmit=async e=>{
      e.preventDefault();
      if($('cEnd').value<=$('cStart').value){message('coverageMsg','وقت النهاية يجب أن يكون بعد وقت البداية.',true);return;}
      const patientRange=$('cPatientsRange').value,exactCount=$('cExactPatients').value===''?null:Number($('cExactPatients').value);
      if(!patientRange){message('coverageMsg','اختر فئة عدد المرضى.',true);return;}
      if(patientRange==='gt_500'&&(!Number.isInteger(exactCount)||exactCount<=500)){message('coverageMsg','أدخل عدداً صحيحاً أكبر من 500.',true);return;}
      const files=[...$('cAttachments').files];
      if(files.length>5){message('coverageMsg','يمكن إرفاق 5 ملفات كحد أقصى.',true);return;}
      busy(e.currentTarget,true,'جارٍ حفظ التغطية والمرفقات...');
      const uploaded=[];
      try{
        for(const file of files)uploaded.push(await uploadWorkAttachment(file,'coverage'));
        const {error}=await db.from('coverage_records').insert({
          employee_id:employee.id,center_id:employee.center_id,coverage_date:today(),coverage_type:$('cType').value,
          start_time:$('cStart').value,end_time:$('cEnd').value,
          patients_range:patientRange,patients_count:patientRange==='gt_500'?exactCount:null,
          notes:$('cNotes').value.trim()||null,attachment_paths:uploaded
        });
        if(error)throw error;
        message('coverageMsg','تم حفظ سجل غرفة المعاينة ومرفقاته.');
        await coverage();
      }catch(err){
        if(uploaded.length)await db.storage.from('mudamid-files').remove(uploaded).catch(()=>{});
        message('coverageMsg',err.message||'تعذر حفظ التغطية.',true);
      }finally{busy(e.currentTarget,false);}
    };
    try{
      const {data,error}=await db.from('coverage_records')
        .select('coverage_date,start_time,end_time,coverage_type,patients_range,patients_count,notes,attachment_paths,created_at')
        .eq('employee_id',employee.id).order('created_at',{ascending:false}).limit(40);
      if(error)throw error;
      $('coverageRows').innerHTML=(data||[]).length?(data||[]).map((r,i)=>
        '<article class="record coverage-history"><div class="coverage-history-head"><b>'+esc(r.coverage_date)+'</b><span class="status">'+(r.coverage_type==='assistance'?'مساعدة':'تغطية')+' · '+esc(r.start_time.slice(0,5))+' – '+esc(r.end_time.slice(0,5))+'</span></div>'+
        '<div class="coverage-history-meta">'+esc(coveragePatientsText(r.patients_range,r.patients_count))+' · '+esc(coveragePercentText(r.patients_range,r.patients_count))+'</div>'+
        (r.notes?'<p>'+esc(r.notes)+'</p>':'')+'<div id="coverage-files-'+i+'" class="inline-actions"></div></article>').join(''):notice('لا توجد سجلات تغطية مسجلة حتى الآن.');
      for(let i=0;i<(data||[]).length;i++){
        const paths=Array.isArray(data[i].attachment_paths)?data[i].attachment_paths:[],target=$('coverage-files-'+i);
        if(!target||!paths.length)continue;
        for(let j=0;j<paths.length;j++){
          const signed=await db.storage.from('mudamid-files').createSignedUrl(paths[j],600);
          if(signed.data?.signedUrl)target.innerHTML+='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">فتح المرفق '+(j+1)+'</a>';
        }
      }
    }catch(err){$('coverageRows').innerHTML=notice('تعذر تحميل سجلات التغطية: '+(err.message||'تحقق من الصلاحيات.'));}
  }
  async function sterilization(){
    if(employee.role==='super_admin')return superAdminSterilization();

    panel(titles.sterilization,
      '<p class="section-intro">كل سجل يمثل دفعة تعقيم مستقلة. اختر الأدوات التي عولجت في هذه الدفعة وحدد الطريقة والكمية لكل أداة.</p>'+
      '<form id="sterForm" class="data-form"><div id="sterItems">'+notice('جارٍ تحميل قائمة الأدوات...')+'</div>'+
      dateField('تاريخ دورة التعقيم','sDate')+
      '<div id="sterCameraWrap" class="ster-camera-wrap" hidden><div class="ster-camera-heading"><b>توثيق دورة الأوتوكليف</b><small>مطلوب عند اختيار التعقيم بواسطة الجهاز</small></div>'+
      '<button type="button" class="outline" id="sterCameraOpen">تصوير شاشة الأوتوكليف بالكاميرا</button>'+
      '<label class="ster-field-label" for="sterInstrumentsPhoto">صورة الأدوات المعقمة (اختياري)</label><input id="sterInstrumentsPhoto" type="file" accept="image/jpeg,image/png,image/webp"><small id="sterInstrumentsPhotoName" class="small-note">يمكنك التقاط صورة أو اختيارها من الألبوم. إرفاقها غير إلزامي.</small>'+
      '<p id="sterCameraStatus" class="small-note">صورة شاشة الأوتوكليف تُلتقط بالكاميرا الخلفية، أما صورة الأدوات المعقمة فيمكن اختيارها من الكاميرا أو الألبوم.</p>'+
      '<div id="sterCameraPanel" class="ster-camera-panel" hidden><video id="sterCameraVideo" autoplay playsinline muted></video><img id="sterCameraPreview" alt="معاينة صورة دورة الأوتوكليف" hidden>'+
      '<div class="inline-actions"><button type="button" class="primary small-btn" id="sterCapture">التقاط الصورة</button><button type="button" class="outline small-btn" id="sterRetake" hidden>إعادة التصوير</button><button type="button" class="primary small-btn" id="sterUsePhoto" hidden>اعتماد الصورة</button><button type="button" class="outline small-btn" id="sterCameraClose">إغلاق</button></div></div>'+
      '<div id="sterCameraThumb" class="ster-camera-thumb" hidden></div></div>'+
      '<label for="sResult">نتيجة دورة التعقيم</label><select id="sResult"><option value="">غير محدد</option><option value="نجاح">ناجح</option><option value="إعادة التعقيم">إعادة التعقيم</option><option value="مرفوض">غير صالح</option></select>'+
      textArea('ملاحظات (اختياري)','sNotes')+
      '<button class="primary" type="submit">حفظ دورة التعقيم</button><p id="sterMsg" class="hint"></p></form>'+
      '<div class="history-heading"><h3>سجل دورات التعقيم السابقة</h3><small>كل بطاقة دورة مستقلة؛ افتحها لعرض الأدوات والصورة</small></div><div id="sterRows">'+notice('جارٍ تحميل السجلات...')+'</div>');
    let catalog=[],capturedPhoto=null,capturedAt=null,photoConfirmed=false,cameraStream=null,previewUrl=null;
    const stopCamera=()=>{if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;}const video=$('sterCameraVideo');if(video)video.srcObject=null;};
    const clearCaptured=()=>{
      capturedPhoto=null;capturedAt=null;photoConfirmed=false;
      if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
      const preview=$('sterCameraPreview');if(preview){preview.removeAttribute('src');preview.hidden=true;}
      const thumb=$('sterCameraThumb');if(thumb){thumb.innerHTML='';thumb.hidden=true;}
      const capture=$('sterCapture'),retake=$('sterRetake'),use=$('sterUsePhoto');
      if(capture)capture.hidden=false;if(retake)retake.hidden=true;if(use)use.hidden=true;
      const status=$('sterCameraStatus');if(status)status.textContent='لم يتم اعتماد صورة لهذه الدورة بعد.';
    };
    const openCamera=async()=>{
      clearCaptured();
      const panelEl=$('sterCameraPanel'),video=$('sterCameraVideo');
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw new Error('المتصفح لا يدعم فتح الكاميرا مباشرة. افتح التطبيق في Safari محدث وعلى اتصال آمن.');
        stopCamera();
        cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
        video.srcObject=cameraStream;video.hidden=false;$('sterCameraPreview').hidden=true;
        $('sterCapture').hidden=false;$('sterRetake').hidden=true;$('sterUsePhoto').hidden=true;
        panelEl.hidden=false;await video.play();
      }catch(err){
        stopCamera();panelEl.hidden=true;
        message('sterMsg',err.name==='NotAllowedError'?'يرجى السماح للمتصفح باستخدام الكاميرا الخلفية ثم المحاولة مجدداً.':(err.message||'تعذر فتح الكاميرا.'),true);
      }
    };
    try{
      const {data,error}=await db.from('sterilization_items').select('id,item_name,item_code,image_path').eq('is_active',true).order('sort_order');
      if(error)throw error;
      catalog=data||[];
      $('sterItems').innerHTML='<div class="ster-grid">'+catalog.map((i,index)=>{
        const x=(index%4)*100/3,y=Math.floor(index/4)*100/3;
        return '<article class="ster-item" data-ster-card="'+esc(i.id)+'"><label class="ster-item-head"><input type="checkbox" class="ster-check" value="'+esc(i.id)+'"><span class="ster-thumb" role="img" aria-label="'+esc(i.item_name)+'" style="background-position:'+x+'% '+y+'%"></span><b>'+esc(i.item_name)+'</b></label>'+
          '<div class="ster-item-fields" hidden>'+
          (i.item_code==='other'?'<input class="ster-custom" data-custom="'+esc(i.id)+'" type="text" maxlength="120" placeholder="اكتب اسم الأداة">':'')+
          '<label class="ster-field-label" for="method-'+esc(i.id)+'">طريقة التعقيم</label><select class="ster-method" id="method-'+esc(i.id)+'" data-item="'+esc(i.id)+'"><option value="">اختر الطريقة</option><option value="يدوي">تعقيم يدوي</option><option value="بالجهاز">تعقيم بواسطة الجهاز</option></select>'+
          '<label class="ster-field-label" for="qty-'+esc(i.id)+'">عدد القطع</label><input class="ster-qty" id="qty-'+esc(i.id)+'" data-item="'+esc(i.id)+'" type="number" min="1" step="1" value="1" inputmode="numeric" aria-label="عدد القطع من '+esc(i.item_name)+'"></div></article>';
      }).join('')+'</div>';
    }catch(err){$('sterItems').innerHTML=notice('تعذر تحميل قائمة الأدوات: '+(err.message||'حاول مرة أخرى.'));}
    const updateSterSelection=()=>{
      document.querySelectorAll('.ster-item').forEach(card=>{
        const checked=card.querySelector('.ster-check')?.checked;
        card.classList.toggle('selected',!!checked);
        const fields=card.querySelector('.ster-item-fields');if(fields)fields.hidden=!checked;
      });
      const machine=[...document.querySelectorAll('.ster-check:checked')].some(c=>document.querySelector('.ster-method[data-item="'+c.value+'"]')?.value==='بالجهاز');
      $('sterCameraWrap').hidden=!machine;
      if(!machine){stopCamera();$('sterCameraPanel').hidden=true;clearCaptured();}
    };
    document.querySelectorAll('.ster-check').forEach(c=>c.addEventListener('change',()=>{clearCaptured();updateSterSelection();}));
    document.querySelectorAll('.ster-method').forEach(s=>s.addEventListener('change',()=>{clearCaptured();updateSterSelection();}));
    $('sterInstrumentsPhoto').addEventListener('change',e=>{
      const file=e.target.files?.[0]||null;
      $('sterInstrumentsPhotoName').textContent=file?file.name+' · '+(file.size/1024/1024).toFixed(2)+' MB':'يمكنك التقاط صورة أو اختيارها من الألبوم. إرفاقها غير إلزامي.';
    });
    $('sterCameraOpen').onclick=openCamera;
    $('sterRetake').onclick=openCamera;
    $('sterCameraClose').onclick=()=>{stopCamera();$('sterCameraPanel').hidden=true;};
    $('sterCapture').onclick=async()=>{
      const photoCapturedAt=new Date().toISOString();
      const video=$('sterCameraVideo');
      if(!video.videoWidth||!video.videoHeight){message('sterMsg','انتظر حتى تظهر صورة الكاميرا بوضوح.',true);return;}
      const canvas=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(video.videoWidth,video.videoHeight));
      canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.9));
      if(!blob){message('sterMsg','تعذر التقاط الصورة. حاول مرة أخرى.',true);return;}
      capturedPhoto=new File([blob],'autoclave-cycle.jpg',{type:'image/jpeg',lastModified:Date.now()});
      capturedAt=photoCapturedAt;previewUrl=URL.createObjectURL(blob);
      $('sterCameraPreview').src=previewUrl;$('sterCameraPreview').hidden=false;video.hidden=true;
      $('sterCapture').hidden=true;$('sterRetake').hidden=false;$('sterUsePhoto').hidden=false;
      stopCamera();
      $('sterCameraStatus').textContent='تم التقاط صورة مباشرة من الكاميرا. اضغط اعتماد الصورة قبل الحفظ.';
    };
    $('sterUsePhoto').onclick=()=>{
      if(!capturedPhoto)return;
      photoConfirmed=true;$('sterCameraPanel').hidden=true;
      const thumb=$('sterCameraThumb');thumb.innerHTML='<img src="'+esc(previewUrl)+'" alt="صورة الدورة المعتمدة"><span>تم اعتماد صورة هذه الدورة</span>';thumb.hidden=false;
      $('sterCameraStatus').textContent='الصورة معتمدة لهذه الدورة فقط. ستُحفظ مع تاريخ ووقت الالتقاط.';
    };
    $('sterForm').onsubmit=async e=>{
      e.preventDefault();
      const chosen=[...document.querySelectorAll('.ster-check:checked')];
      if(!chosen.length){message('sterMsg','اختر أداة واحدة على الأقل.',true);return;}
      let hasMachine=false;
      for(const c of chosen){
        const method=document.querySelector('.ster-method[data-item="'+c.value+'"]')?.value;
        const qty=document.querySelector('.ster-qty[data-item="'+c.value+'"]')?.value;
        const custom=document.querySelector('.ster-custom[data-custom="'+c.value+'"]');
        if(!method){message('sterMsg','اختر طريقة التعقيم لكل أداة محددة.',true);return;}
        if(method==='بالجهاز')hasMachine=true;
        if(!Number.isInteger(Number(qty))||Number(qty)<1){message('sterMsg','أدخل عدداً صحيحاً لا يقل عن قطعة واحدة لكل أداة.',true);return;}
        if(custom&&!custom.value.trim()){message('sterMsg','اكتب اسم الأداة الأخرى قبل الحفظ.',true);return;}
      }
      if(hasMachine&&(!capturedPhoto||!photoConfirmed)){message('sterMsg','يجب فتح الكاميرا والتقاط صورة شاشة الأوتوكليف واعتمادها لهذه الدورة قبل الحفظ.',true);return;}
      const instrumentsPhoto=$('sterInstrumentsPhoto').files?.[0]||null;
      if(instrumentsPhoto&&(!['image/jpeg','image/png','image/webp'].includes(instrumentsPhoto.type)||instrumentsPhoto.size>5*1024*1024)){
        message('sterMsg','صورة الأدوات المعقمة يجب أن تكون JPG أو PNG أو WEBP وبحجم لا يتجاوز 5 ميجابايت.',true);return;
      }
      busy(e.currentTarget,true,'جارٍ حفظ دورة التعقيم...');
      let photoPath=null,instrumentsPhotoPath=null;
      try{
        let photoHash=null;
        if(hasMachine){
          const digest=await crypto.subtle.digest('SHA-256',await capturedPhoto.arrayBuffer());
          photoHash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
          photoPath=await uploadWorkAttachment(capturedPhoto,'sterilization',true);
        }
        if(instrumentsPhoto)instrumentsPhotoPath=await uploadWorkAttachment(instrumentsPhoto,'sterilization',true);
        const items=chosen.map(c=>{
          const item=catalog.find(x=>x.id===c.value),custom=document.querySelector('.ster-custom[data-custom="'+c.value+'"]');
          return {
            item_id:c.value,
            item_name:item.item_code==='other'?(custom?.value.trim()||''):item.item_name,
            quantity:Number(document.querySelector('.ster-qty[data-item="'+c.value+'"]').value),
            sterilization_method:document.querySelector('.ster-method[data-item="'+c.value+'"]').value,
            photo_path:hasMachine?photoPath:null
          };
        });
        const {error}=await db.rpc('mudamid_create_sterilization_batch_with_attachment',{
          p_items:items,
          p_sterilization_date:new Date($('sDate').value+'T12:00:00+04:00').toISOString(),
          p_result:$('sResult').value||null,
          p_notes:$('sNotes').value.trim()||null,
          p_photo_sha256:photoHash,
          p_photo_captured_at:hasMachine?capturedAt:null,
          p_instruments_photo_path:instrumentsPhotoPath
        });
        if(error)throw error;
        stopCamera();
        await sterilization();
        message('sterMsg','تم حفظ دورة التعقيم والأدوات والصورة المرتبطة بها بنجاح.');
      }catch(err){
        const cleanup=[photoPath,instrumentsPhotoPath].filter(Boolean);
        if(cleanup.length)await db.storage.from('mudamid-files').remove(cleanup).catch(()=>{});
        message('sterMsg',err.message||'تعذر حفظ دورة التعقيم.',true);
      }finally{busy(e.currentTarget,false);}
    };
    try{
      const {data,error}=await db.from('sterilization_log')
        .select('batch_id,item_name,quantity,sterilization_date,sterilization_method,result,notes,photo_path')
        .eq('employee_id',employee.id).order('sterilization_date',{ascending:false}).limit(200);
      if(error)throw error;
      const batches=new Map();
      for(const row of data||[]){
        if(!batches.has(row.batch_id))batches.set(row.batch_id,{date:row.sterilization_date,result:row.result,notes:row.notes,photo:row.photo_path,items:[]});
        batches.get(row.batch_id).items.push(row);
      }
      const entries=[...batches.entries()];
      const [evidenceResult,attachmentsResult]=entries.length?await Promise.all([
        db.from('sterilization_cycle_evidence').select('batch_id,photo_path,captured_at').in('batch_id',entries.map(x=>x[0])),
        db.from('sterilization_cycle_attachments').select('batch_id,photo_path').in('batch_id',entries.map(x=>x[0]))
      ]):[{data:[]},{data:[]}];
      if(evidenceResult.error)throw evidenceResult.error;if(attachmentsResult.error)throw attachmentsResult.error;
      const evidence=new Map((evidenceResult.data||[]).map(x=>[x.batch_id,x]));
      const instrumentsPhotos=new Map((attachmentsResult.data||[]).map(x=>[x.batch_id,x.photo_path]));
      $('sterRows').innerHTML=entries.length?entries.map(([id,batch],index)=>{
        const ev=evidence.get(id),photo=ev?.photo_path||batch.photo,instrumentsPhotoPath=instrumentsPhotos.get(id)||'';
        const total=batch.items.reduce((sum,item)=>sum+Number(item.quantity||0),0);
        const methods=[...new Set(batch.items.map(item=>item.sterilization_method))];
        const date=new Date(batch.date).toLocaleString('ar-OM',{timeZone:'Asia/Muscat',dateStyle:'medium',timeStyle:'short'});
        const captured=ev?.captured_at?'<small class="ster-history-captured">التقاط الصورة: '+esc(new Date(ev.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>':'';
        return '<details class="ster-history"><summary><span class="ster-history-date">'+esc(date)+'</span><span class="ster-history-meta">'+batch.items.length+' أدوات · '+total+' قطعة</span><span class="ster-history-arrow">⌄</span></summary>'+
          '<div class="ster-history-body"><div class="ster-history-tags">'+methods.map(m=>'<span class="status">'+(m==='بالجهاز'?'بالجهاز':'يدوي')+'</span>').join('')+
          (batch.result?'<span class="status">'+esc(batch.result)+'</span>':'')+'</div><ul class="ster-history-items">'+batch.items.map(item=>'<li><span>'+esc(item.item_name)+'</span><b>'+Number(item.quantity)+' قطعة</b><small>'+esc(item.sterilization_method)+'</small></li>').join('')+'</ul>'+
          (batch.notes?'<p class="ster-history-notes">'+esc(batch.notes)+'</p>':'')+captured+'<div id="ster-photo-'+index+'" class="ster-photo-link" data-photo="'+esc(photo||'')+'"></div><div id="ster-instruments-photo-'+index+'" class="ster-photo-link" data-photo="'+esc(instrumentsPhotoPath)+'"></div></div></details>';
      }).join(''):notice('لا توجد دورات تعقيم مسجلة حتى الآن.');
      for(let i=0;i<entries.length;i++){
        const target=$('ster-photo-'+i),path=target?.dataset.photo;
        if(target&&path){
          const signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);
          if(signed.data?.signedUrl)target.innerHTML='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="صورة شاشة الأوتوكليف" loading="lazy"><span>عرض صورة شاشة دورة الأوتوكليف</span></a>';
        }
        const instrumentsTarget=$('ster-instruments-photo-'+i),instrumentsPath=instrumentsTarget?.dataset.photo;
        if(instrumentsPath){
          const instrumentsSigned=await db.storage.from('mudamid-files').createSignedUrl(instrumentsPath,600);
          if(instrumentsSigned.data?.signedUrl)instrumentsTarget.innerHTML='<a href="'+esc(instrumentsSigned.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(instrumentsSigned.data.signedUrl)+'" alt="صورة الأدوات المعقمة" loading="lazy"><span>عرض صورة الأدوات المعقمة</span></a>';
        }
      }
    }catch(err){$('sterRows').innerHTML=notice('تعذر تحميل سجلات التعقيم: '+(err.message||'تحقق من الصلاحيات.'));}
  }
  async function uploadWorkAttachment(file,folder,imageOnly=false){
    const allowed=imageOnly?{'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}:
      {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
    if(!file||!allowed[file.type])throw new Error(imageOnly?'اختر صورة JPG أو PNG أو WEBP.':'المرفقات المسموحة صور JPG أو PNG أو WEBP وملفات PDF فقط.');
    if(file.size>5*1024*1024)throw new Error('حجم كل مرفق يجب ألا يتجاوز 5 ميجابايت.');
    if(!employee.center_id)throw new Error('لا يمكن رفع مرفق دون ارتباط الحساب بمركز صحي.');
    const path=employee.center_id+'/'+employee.id+'/'+folder+'/'+crypto.randomUUID()+'.'+allowed[file.type];
    const {error}=await db.storage.from('mudamid-files').upload(path,file,{contentType:file.type,upsert:false});
    if(error)throw error;
    return path;
  }
  async function uploadOptional(file,folder){
    if(!file)return null;if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('الصورة يجب أن تكون JPG أو PNG أو WEBP.');
    if(file.size>5*1024*1024)throw new Error('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
    const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg',path=employee.center_id+'/'+employee.id+'/'+folder+'/'+crypto.randomUUID()+'.'+ext;
    const {error}=await db.storage.from('mudamid-files').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return path;
  }
  async function reports(){
    const manager=['super_admin','center_admin'].includes(employee.role);
    const employeeView=!manager;
    const reportForm=employee.role==='super_admin'
      ?'<p class="section-intro">عرض ومتابعة البلاغات الواردة من جميع المراكز الصحية.</p>'
      :'<form id="reportForm" class="data-form report-form-compact"><label for="rCategory">نوع البلاغ</label><select id="rCategory"><option value="facility">مشكلة في المركز</option><option value="equipment">عطل جهاز أو أداة</option><option value="supplies">نقص مستلزمات</option><option value="other">أخرى</option></select>'+formField('عنوان البلاغ','rTitle','text','maxlength="180" required')+textArea('وصف المشكلة','rDesc','required')+'<label for="rImage">صورة اختيارية</label><input id="rImage" type="file" accept="image/png,image/jpeg,image/webp"><button class="primary" type="submit">إرسال البلاغ</button><p id="reportMsg" class="hint"></p></form>';
    const heading=employee.role==='super_admin'?'بلاغات جميع المراكز ومتابعتها':(manager?'بلاغات المركز ومتابعتها':'بلاغاتي ومتابعتها');
    panel(titles.reports,reportForm+'<h3>'+heading+'</h3><div id="reportRows"></div>');
    if($('reportForm'))$('reportForm').onsubmit=async e=>{
      e.preventDefault();busy(e.currentTarget,true,'جارٍ الإرسال...');
      try{
        const path=await uploadOptional($('rImage').files[0],'reports');
        await insert('incident_reports',{center_id:employee.center_id,reporter_employee_id:employee.id,category:$('rCategory').value,title:$('rTitle').value.trim(),description:$('rDesc').value.trim(),image_path:path,status:'new'});
        message('reportMsg','تم إرسال البلاغ بنجاح.');reports();
      }catch(err){message('reportMsg',err.message||'تعذر إرسال البلاغ.',true);}
      finally{busy(e.currentTarget,false);}
    };
    try{
      let query=db.from('incident_reports').select('id,title,description,category,status,created_at,closing_reason,image_path,reporter_employee_id,center_id').order('created_at',{ascending:false}).limit(80);
      query=employee.role==='super_admin'?query:(employee.role==='center_admin'?query.eq('center_id',employee.center_id):query.eq('reporter_employee_id',employee.id));
      const {data,error}=await query;if(error)throw error;
      const rows=data||[];
      const reportIds=rows.map(r=>r.id);
      let updates=[];
      if(reportIds.length){
        const result=await db.from('incident_report_updates').select('report_id,body,created_at,update_type,author_employee_id,old_status,new_status').in('report_id',reportIds).order('created_at');
        if(result.error)throw result.error;
        updates=result.data||[];
      }
      const updatesByReport=new Map();
      updates.forEach(u=>{if(!updatesByReport.has(u.report_id))updatesByReport.set(u.report_id,[]);updatesByReport.get(u.report_id).push(u);});
      const feedbackByReport=new Map();
      updates.filter(u=>u.update_type==='reporter_feedback').forEach(u=>feedbackByReport.set(u.report_id,u));
      let centerNames={},reporterNames={};
      if(employee.role==='super_admin'){
        const reporterIds=[...new Set(rows.map(r=>r.reporter_employee_id).filter(Boolean))];
        const [centers,reporters]=await Promise.all([
          db.from('health_centers').select('id,center_name'),
          reporterIds.length?db.from('employees').select('id,full_name').in('id',reporterIds):Promise.resolve({data:[],error:null})
        ]);
        if(centers.error)throw centers.error;if(reporters.error)throw reporters.error;
        (centers.data||[]).forEach(c=>centerNames[c.id]=c.center_name);
        (reporters.data||[]).forEach(p=>reporterNames[p.id]=p.full_name);
      }
      const activeRows=employeeView?rows.filter(r=>!(r.status==='closed'&&feedbackByReport.has(r.id))):rows;
      const archivedRows=employeeView?rows.filter(r=>r.status==='closed'&&feedbackByReport.has(r.id)):[];
      const renderReport=r=>{
        const reportUpdates=updatesByReport.get(r.id)||[];
        const feedback=feedbackByReport.get(r.id);
        const isClosed=r.status==='closed';
        const archiveFeedback=feedback?'<div class="report-saved-feedback"><span>'+(/👍/.test(feedback.body)?'👍 تم التقييم إيجابياً':'👎 تم التقييم سلبياً')+'</span>'+(feedback.body.includes('ملاحظة الموظف:')?'<p>'+esc(feedback.body.split('ملاحظة الموظف:').slice(1).join('ملاحظة الموظف:').trim())+'</p>':'')+'</div>':'';
        const managerActions=manager?'<div class="admin-request report-manager-actions"><label>تحديث حالة البلاغ</label><select id="report-status-'+r.id+'"><option value="new" '+(r.status==='new'?'selected':'')+'>جديد</option><option value="in_progress" '+(r.status==='in_progress'?'selected':'')+'>قيد المعالجة</option><option value="closed" '+(r.status==='closed'?'selected':'')+'>مغلق</option></select><input id="report-close-'+r.id+'" placeholder="سبب الإغلاق / ملاحظة المعالجة" value="'+esc(r.closing_reason||'')+'"><button class="outline small-btn" data-save-report="'+r.id+'">حفظ الحالة</button></div>':'';
        const reporterAction=employeeView&&!isClosed
          ?'<div class="report-optional-reply"><input id="comment-'+r.id+'" maxlength="1000" placeholder="رد أو ملاحظة (اختياري)" aria-label="رد أو ملاحظة اختيارية"><button class="outline small-btn" data-comment="'+r.id+'">إرسال</button></div>'
          :employeeView&&isClosed&&!feedback
            ?'<div class="report-feedback-box"><small>تم إغلاق البلاغ. قيّم المعالجة لإضافته إلى سجلاتك.</small><input id="report-feedback-note-'+r.id+'" maxlength="1000" placeholder="ملاحظة إضافية (اختيارية)" aria-label="ملاحظة اختيارية على معالجة البلاغ"><div class="report-feedback-actions"><button type="button" class="report-like" data-report-feedback="'+r.id+'" data-feedback="positive" aria-label="راضٍ عن المعالجة">👍</button><button type="button" class="report-dislike" data-report-feedback="'+r.id+'" data-feedback="negative" aria-label="غير راضٍ عن المعالجة">👎</button></div></div>'
            :'';
        const updateHistory=manager?'<div class="report-updates-list">'+reportUpdates.map(u=>'<p class="small-note">'+esc(u.body)+' · '+new Date(u.created_at).toLocaleString('ar-OM')+'</p>').join('')+'</div>':'';
        return '<article class="record report-record"><div class="report-record-head"><b>'+esc(r.title)+'</b><span class="status">'+({'new':'جديد','in_progress':'قيد المعالجة','closed':'مغلق'}[r.status]||r.status)+'</span></div><small>'+esc(r.category)+(employee.role==='super_admin'?' · '+esc(centerNames[r.center_id]||'مركز غير معروف')+' · المبلّغ: '+esc(reporterNames[r.reporter_employee_id]||'غير معروف'):'')+' · '+new Date(r.created_at).toLocaleString('ar-OM')+'</small><p>'+esc(r.description)+'</p><div id="report-file-'+r.id+'"></div>'+(r.closing_reason?'<p class="report-close-reason">سبب الإغلاق: '+esc(r.closing_reason)+'</p>':'')+managerActions+archiveFeedback+updateHistory+reporterAction+'</article>';
      };
      const activeHtml=activeRows.map(renderReport).join('');
      const archiveHtml=archivedRows.length?'<details class="report-archive"><summary>سجلات البلاغات السابقة <span>'+archivedRows.length+'</span></summary><div class="report-archive-list">'+archivedRows.map(renderReport).join('')+'</div></details>':'';
      $('reportRows').innerHTML=activeHtml||(!archiveHtml?notice('لا توجد بلاغات مسجلة.'):'<p class="report-empty">لا توجد بلاغات قيد المتابعة.</p>') ;
      if(archiveHtml)$('reportRows').insertAdjacentHTML('beforeend',archiveHtml);
      for(const r of rows){
        if(r.image_path){
          const signed=await db.storage.from('mudamid-files').createSignedUrl(r.image_path,300);
          const fileEl=$('report-file-'+r.id);
          if(fileEl&&signed.data?.signedUrl)fileEl.innerHTML='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">عرض الصورة المرفقة</a>';
        }
      }
      document.querySelectorAll('[data-comment]').forEach(b=>b.onclick=async()=>{
        const id=b.dataset.comment,body=$('comment-'+id)?.value.trim();
        if(!body)return;
        b.disabled=true;
        const {error}=await db.from('incident_report_updates').insert({report_id:id,author_employee_id:employee.id,update_type:'comment',body});
        if(error){b.disabled=false;alert(error.message);}else reports();
      });
      document.querySelectorAll('[data-report-feedback]').forEach(b=>b.onclick=async()=>{
        const id=b.dataset.reportFeedback,feedback=b.dataset.feedback,reply=$('report-feedback-note-'+id)?.value.trim()||null;
        if(reply&&reply.length>1000){alert('الملاحظة طويلة جداً.');return;}
        const pair=document.querySelectorAll('[data-report-feedback="'+id+'"]');
        pair.forEach(button=>button.disabled=true);
        const {error}=await db.rpc('mudamid_submit_incident_report_feedback',{p_report_id:id,p_feedback:feedback,p_reply:reply});
        if(error){pair.forEach(button=>button.disabled=false);alert('تعذر حفظ تقييم البلاغ: '+error.message);}
        else reports();
      });
      document.querySelectorAll('[data-save-report]').forEach(b=>b.onclick=async()=>{
        const id=b.dataset.saveReport,status=$('report-status-'+id).value,reason=$('report-close-'+id).value.trim();
        if(status==='closed'&&!reason){alert('اكتب سبب إغلاق البلاغ قبل إغلاقه.');return;}
        b.disabled=true;
        const {error}=await db.rpc('mudamid_update_incident_report_status',{p_report_id:id,p_status:status,p_closing_reason:status==='closed'?reason:null});
        if(error){b.disabled=false;alert(error.message);}else reports();
      });
    }catch(e){$('reportRows').innerHTML=notice('تعذر تحميل البلاغات: '+e.message);}
  }
  async function externalTasks(){
    if(employee.role==='super_admin')return superAdminRecordSection('external-tasks');

    panel(titles['external-tasks'],'<form id="externalForm" class="data-form">'+dateField('تاريخ التكليف','eDate')+formField('عنوان المهمة','eTitle','text','maxlength="180" required')+formField('جهة أو مكان المهمة','eDest')+textArea('وصف المهمة','eDesc')+textArea('ملاحظات التنفيذ','eNotes')+'<label for="eFile">مرفق اختياري (صورة)</label><input id="eFile" type="file" accept="image/png,image/jpeg,image/webp"><button class="primary" type="submit">حفظ المهمة</button><p id="externalMsg" class="hint"></p></form><h3>المهام السابقة</h3><div id="externalRows"></div>');
    $('externalForm').onsubmit=async e=>{e.preventDefault();busy(e.currentTarget,true,'جارٍ الحفظ...');try{const path=await uploadOptional($('eFile').files[0],'external-tasks');await insert('external_tasks',{employee_id:employee.id,center_id:employee.center_id,task_title:$('eTitle').value.trim(),task_description:$('eDesc').value.trim()||null,task_date:$('eDate').value,destination:$('eDest').value.trim()||null,notes:$('eNotes').value.trim()||null,attachment_path:path});message('externalMsg','تم حفظ المهمة.');externalTasks();}catch(err){message('externalMsg',err.message||'تعذر الحفظ.',true);}finally{busy(e.currentTarget,false);}};
    const externalColumns=[['task_date','التاريخ',r=>r.task_date],['task_title','المهمة',r=>r.task_title],['destination','المكان',r=>r.destination||'—']];
    const externalFilters=[['employee_id',employee.id]];
    $('externalRows').innerHTML=await renderRows('external_tasks','task_title,task_date,destination,task_description',externalFilters,externalColumns);
    wireRowsPagination('externalRows','external_tasks','task_title,task_date,destination,task_description',externalFilters,externalColumns);
  }
  async function initiatives(){
    const canReview=['super_admin','center_admin'].includes(employee.role);
    const initiativeForm=employee.role==='super_admin'?'<p class="section-intro">استعراض ومراجعة المبادرات والإنجازات المرسلة من جميع المراكز.</p>':'<form id="initiativeForm" class="data-form">'+dateField('تاريخ المبادرة','iDate')+formField('عنوان المبادرة','iTitle','text','maxlength="180" required')+textArea('وصف المبادرة','iDesc')+'<label for="iFile">مرفق اختياري</label><input id="iFile" type="file" accept="image/png,image/jpeg,image/webp"><button class="primary" type="submit">إرسال المبادرة للمراجعة</button><p id="initiativeMsg" class="hint"></p></form>';
    panel(titles.initiatives,initiativeForm+'<h3>'+(employee.role==='super_admin'?'مبادرات جميع المراكز':'مبادرات المركز')+'</h3><div id="initiativeRows"></div>');
    if($('initiativeForm'))$('initiativeForm').onsubmit=async e=>{e.preventDefault();busy(e.currentTarget,true,'جارٍ الإرسال...');try{const path=await uploadOptional($('iFile').files[0],'initiatives');await insert('center_initiatives',{center_id:employee.center_id,created_by:employee.id,title:$('iTitle').value.trim(),description:$('iDesc').value.trim()||null,initiative_date:$('iDate').value,attachment_path:path,status:'pending'});message('initiativeMsg','تم إرسال المبادرة للمراجعة.');initiatives();}catch(err){message('initiativeMsg',err.message||'تعذر الحفظ.',true);}finally{busy(e.currentTarget,false);}};
    try{
      const filters=employee.role==='super_admin'?[]:[['center_id',employee.center_id]];
      const data=await rows('center_initiatives','id,title,initiative_date,status,review_note,center_id',filters,40,0);
      let initiativeCenters={};
      if(employee.role==='super_admin'){const c=await db.from('health_centers').select('id,center_name');if(c.error)throw c.error;(c.data||[]).forEach(x=>initiativeCenters[x.id]=x.center_name);}
      const renderCards=list=>list.map(r=>'<article class="record"><b>'+esc(r.title)+'</b><small>'+esc(r.initiative_date)+(employee.role==='super_admin'?' · '+esc(initiativeCenters[r.center_id]||'مركز غير معروف'):'')+' · '+({'pending':'بانتظار المراجعة','approved':'معتمدة','rejected':'مرفوضة'}[r.status]||r.status)+'</small>'+(r.review_note?'<p>'+esc(r.review_note)+'</p>':'')+(canReview&&r.status==='pending'?'<div class="inline-actions"><button class="primary small-btn" data-review="'+r.id+'" data-status="approved">اعتماد</button><button class="outline small-btn" data-review="'+r.id+'" data-status="rejected">رفض</button></div>':'')+'</article>').join('');
      const target=$('initiativeRows');
      target.innerHTML=data.length?renderCards(data)+(data.length===40?'<button type="button" class="outline small-btn" id="initiativeLoadMore">تحميل 40 مبادرة إضافية</button>':''):notice('لا توجد مبادرات مسجلة.');
      let offset=data.length,loadingMore=false;
      const wireReviewButtons=()=>target.querySelectorAll('[data-review]').forEach(b=>{if(b.dataset.wired)return;b.dataset.wired='true';b.onclick=async()=>{const note=prompt('اكتب ملاحظة المراجعة (اختياري):')||null;const {error}=await db.rpc('mudamid_review_center_initiative',{p_initiative_id:b.dataset.review,p_decision:b.dataset.status,p_note:note});if(error)alert(error.message);else initiatives();};});
      const wireMore=()=>{
        const button=$('initiativeLoadMore');if(!button)return;
        button.onclick=async()=>{
          if(loadingMore)return;loadingMore=true;button.disabled=true;button.textContent='جارٍ تحميل المبادرات...';
          try{
            const next=await rows('center_initiatives','id,title,initiative_date,status,review_note,center_id',filters,40,offset);
            if(next.length)button.insertAdjacentHTML('beforebegin',renderCards(next));
            offset+=next.length;wireReviewButtons();
            if(next.length<40)button.remove();else{button.disabled=false;button.textContent='تحميل 40 مبادرة إضافية';}
          }catch(error){button.disabled=false;button.textContent='إعادة المحاولة';alert(error.message||'تعذر تحميل المبادرات الإضافية.');}
          finally{loadingMore=false;}
        };
      };
      wireReviewButtons();wireMore();
    }catch(e){$('initiativeRows').innerHTML=notice('تعذر تحميل المبادرات: '+e.message);}
  }
  function loadHtml2Canvas(){
    if(window.html2canvas)return Promise.resolve(window.html2canvas);
    if(window.__mudamidHtml2CanvasPromise)return window.__mudamidHtml2CanvasPromise;
    window.__mudamidHtml2CanvasPromise=new Promise((resolve,reject)=>{
      const sources=[
        'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
        'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
      ];
      let index=0,settled=false,timer;
      const tryNext=()=>{
        if(settled)return;
        if(index>=sources.length){settled=true;clearTimeout(timer);window.__mudamidHtml2CanvasPromise=null;reject(new Error('تعذر تحميل أداة إنشاء الصورة. تحقق من الاتصال بالإنترنت أو استخدم خيار الطباعة ثم حفظ PDF.'));return;}
        const script=document.createElement('script');
        script.src=sources[index++];
        script.async=true;
        script.onload=()=>{if(window.html2canvas){settled=true;clearTimeout(timer);resolve(window.html2canvas);}else{script.remove();tryNext();}};
        script.onerror=()=>{script.remove();tryNext();};
        document.head.appendChild(script);
      };
      timer=setTimeout(()=>{if(settled)return;settled=true;window.__mudamidHtml2CanvasPromise=null;reject(new Error('انتهت مهلة تحميل أداة الصورة. أعد المحاولة مع اتصال إنترنت مستقر.'));},25000);
      tryNext();
    });
    return window.__mudamidHtml2CanvasPromise;
  }
  function reportReady(targetId){const source=$(targetId);return !!(source&&source.dataset.reportReady==='true'&&source.textContent.trim());}
  function setReportReady(targetId,ready){
    const target=$(targetId);if(!target)return;target.dataset.reportReady=ready?'true':'false';
    const map={achievementRows:['printAchievements','imageAchievements'],managerPerformanceRows:['managerPrintReport','managerImageReport'],saAchievementRows:['saPrint','saImage'],profileContent:['printProfile','imageProfile']};
    (map[targetId]||[]).forEach(id=>{const b=$(id);if(b)b.disabled=!ready;});
  }
  function printReport(targetId,title){
    const source=$(targetId);
    if(!reportReady(targetId)){alert('انتظر حتى يظهر التقرير بالكامل، ثم أعد الضغط على الطباعة.');return;}
    const heading=title||'تقرير بصمة مضمد';
    const clone=source.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('button,.inline-actions,.data-form').forEach(el=>el.remove());
    const styles=[...document.querySelectorAll('link[rel="stylesheet"]')].map(link=>'<link rel="stylesheet" href="'+link.href+'">').join('');
    const printCss='<style>@page{size:auto;margin:14mm}html,body{margin:0;padding:0;background:#fff!important;color:#172b35!important;font-family:Arial,Tahoma,sans-serif;direction:rtl;line-height:1.7}body{padding:10px}h1{margin:0 0 18px;padding:0 0 12px;border-bottom:2px solid #176b67;font-size:22px;color:#176b67}.record,.manager-kpi,.stat{break-inside:avoid;page-break-inside:avoid;background:#fff!important;color:#172b35!important;box-shadow:none!important}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccd6da;padding:6px;text-align:right}tr{break-inside:avoid;page-break-inside:avoid}img{max-width:100%;height:auto}*{ -webkit-print-color-adjust:exact;print-color-adjust:exact}</style>';
    const popup=window.open('','_blank');
    if(popup){
      popup.document.open();
      popup.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(heading)+'</title>'+styles+printCss+'</head><body><h1>'+esc(heading)+'</h1>'+clone.outerHTML+'</body></html>');
      popup.document.close();
      const doPrint=()=>{try{popup.focus();popup.print();}catch(error){alert('تعذر فتح نافذة الطباعة. استخدم قائمة المشاركة في Safari ثم طباعة.');}};
      popup.addEventListener('load',()=>setTimeout(doPrint,350),{once:true});
      setTimeout(()=>{if(!popup.closed)doPrint();},1200);
      return;
    }
    const root=document.createElement('section');
    root.id='mudamid-print-root';root.dir='rtl';
    const h=document.createElement('h1');h.textContent=heading;root.appendChild(h);root.appendChild(clone);
    document.body.appendChild(root);
    const oldTitle=document.title;document.title=heading+' - MUDAMID';
    const cleanup=()=>{root.remove();document.title=oldTitle;window.removeEventListener('afterprint',cleanup);};
    window.addEventListener('afterprint',cleanup,{once:true});
    requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));
    setTimeout(cleanup,60000);
  }
  async function downloadReportImage(targetId,title,button){
    const source=$(targetId);
    if(!reportReady(targetId)){alert('انتظر حتى يظهر التقرير بالكامل، ثم أعد حفظ الصورة.');return;}
    const oldText=button?.textContent;
    if(button){button.disabled=true;button.textContent='جارٍ تجهيز الصورة...';}
    try{
      const canvas=targetId==='managerPerformanceRows'?await renderManagerReportCanvas(source):(targetId==='achievementRows'?await renderEmployeeReportCanvas(source):await renderReportCanvas(source));
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('تعذر إنشاء ملف الصورة.')),'image/png'));
      const safe=targetId==='managerPerformanceRows'?managerReportFileName(source,'png'):(targetId==='achievementRows'?employeeReportFileName(source,'png'):(title||'mudamid-report').replace(/[^\p{L}\p{N}-]+/gu,'-').replace(/^-|-$/g,'')+'.png');
      const file=new File([blob],safe,{type:'image/png'});
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:title||'تقرير بصمة مضمد',text:'لحفظ التقرير في الاستديو اختر «حفظ الصورة» من قائمة المشاركة.'});
      }else{
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=safe;link.rel='noopener';document.body.appendChild(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),15000);
        if(/iPhone|iPad|iPod/i.test(navigator.userAgent))alert('إذا فُتحت الصورة بدلاً من تنزيلها، اضغط مشاركة في Safari ثم اختر حفظ الصورة.');
      }
    }catch(error){
      if(error.name!=='AbortError')alert(error.message||'تعذر حفظ التقرير كصورة.');
    }finally{
      if(button){button.disabled=false;button.textContent=oldText||'حفظ كصورة';}
    }
  }
  function loadJsPDF(){
    if(window.jspdf?.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
    if(window.__mudamidJsPdfPromise)return window.__mudamidJsPdfPromise;
    window.__mudamidJsPdfPromise=new Promise((resolve,reject)=>{
      const sources=[
        'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
        'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
      ];
      let index=0,settled=false,timer;
      const fail=()=>{
        if(settled)return;
        settled=true;clearTimeout(timer);window.__mudamidJsPdfPromise=null;
        reject(new Error('تعذر تحميل مكتبة PDF من المصادر المتاحة. يمكنك إعادة المحاولة أو استخدام الطباعة ثم حفظ PDF.'));
      };
      const tryNext=()=>{
        if(settled)return;
        if(window.jspdf?.jsPDF){settled=true;clearTimeout(timer);resolve(window.jspdf.jsPDF);return;}
        if(index>=sources.length){fail();return;}
        const script=document.createElement('script');
        script.src=sources[index++];script.async=true;
        script.onload=()=>{
          if(window.jspdf?.jsPDF){settled=true;clearTimeout(timer);resolve(window.jspdf.jsPDF);}
          else{script.remove();tryNext();}
        };
        script.onerror=()=>{script.remove();tryNext();};
        document.head.appendChild(script);
      };
      timer=setTimeout(fail,30000);
      tryNext();
    });
    return window.__mudamidJsPdfPromise;
  }
  async function renderReportCanvas(source){
    const capture=await loadHtml2Canvas();
    return Promise.race([
      capture(source,{backgroundColor:'#ffffff',scale:2,useCORS:true,allowTaint:false,logging:false,width:source.clientWidth,height:source.clientHeight,windowWidth:source.clientWidth,windowHeight:source.clientHeight,scrollX:0,scrollY:0}),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error('استغرق تجهيز التقرير وقتاً طويلاً. أعد المحاولة.')),30000))
    ]);
  }
  function managerReportFileName(source,extension){
    const cells=[...source.querySelectorAll('.manager-cv-identity b')];
    const person=(cells[0]?.textContent||'مسؤول-التمريض').trim();
    const clean=person.replace(/[^\p{L}\p{N}-]+/gu,'-').replace(/^-|-$/g,'').slice(0,48)||'مسؤول-التمريض';
    const date=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
    return 'تقرير-أعمال-مسؤول-التمريض-'+clean+'-'+date+'.'+extension;
  }
  function employeeReportFileName(source,extension){
    const person=(source.querySelector('.employee-cv-identity b')?.textContent||employee.full_name||'الموظف').trim();
    const clean=person.replace(/[^\p{L}\p{N}-]+/gu,'-').replace(/^-|-$/g,'').slice(0,48)||'الموظف';
    const date=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
    return 'تقرير-إنجازات-الموظف-'+clean+'-'+date+'.'+extension;
  }
  async function renderEmployeeReportCanvas(source){
    const capture=await loadHtml2Canvas(),stage=document.createElement('div');
    stage.setAttribute('aria-hidden','true');
    stage.style.cssText='position:fixed;left:-12000px;top:0;width:794px;overflow:visible;background:#fff;direction:rtl;pointer-events:none;z-index:-1;';
    const clone=source.cloneNode(true);clone.removeAttribute('id');
    clone.style.cssText+=';display:block!important;width:794px!important;max-width:none!important;height:auto!important;min-height:0!important;aspect-ratio:auto!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;background:#fff!important;';
    stage.appendChild(clone);document.body.appendChild(stage);
    try{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const height=Math.max(1123,clone.scrollHeight,clone.getBoundingClientRect().height);
      return await Promise.race([capture(clone,{backgroundColor:'#fff',scale:2,useCORS:true,allowTaint:false,logging:false,width:794,height,windowWidth:794,windowHeight:height,scrollX:0,scrollY:0}),new Promise((_,reject)=>setTimeout(()=>reject(new Error('استغرق تجهيز تقرير الموظف وقتاً طويلاً. أعد المحاولة.')),60000))]);
    }finally{stage.remove();}
  }
  async function renderManagerReportCanvas(source){
    const capture=await loadHtml2Canvas();
    const stage=document.createElement('div');
    stage.setAttribute('aria-hidden','true');
    stage.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;overflow:hidden;background:#fff;direction:rtl;pointer-events:none;z-index:-1;';
    const clone=source.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.cssText+=';display:flex!important;width:794px!important;max-width:none!important;height:1123px!important;min-height:1123px!important;aspect-ratio:auto!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:hidden!important;background:#fff!important;';
    stage.appendChild(clone);
    document.body.appendChild(stage);
    try{
      return await Promise.race([
        capture(clone,{backgroundColor:'#ffffff',scale:3,useCORS:true,allowTaint:false,logging:false,width:794,height:1123,windowWidth:794,windowHeight:1123,scrollX:0,scrollY:0}),
        new Promise((_,reject)=>setTimeout(()=>reject(new Error('استغرق تجهيز نسخة التقرير عالية الجودة وقتاً طويلاً. أعد المحاولة.')),35000))
      ]);
    }finally{stage.remove();}
  }
  async function downloadReportPdf(targetId,title,button){
    const source=$(targetId);
    if(!reportReady(targetId)){alert('انتظر حتى يظهر التقرير بالكامل، ثم أعد تحميل PDF.');return;}
    const oldText=button?.textContent;if(button){button.disabled=true;button.textContent='جارٍ إنشاء PDF...';}
    try{
      const [canvas,JsPDF]=await Promise.all([targetId==='managerPerformanceRows'?renderManagerReportCanvas(source):(targetId==='achievementRows'?renderEmployeeReportCanvas(source):renderReportCanvas(source)),loadJsPDF()]);
      const pdf=new JsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true});
      pdf.setProperties({title:title||'تقرير بصمة مضمد',subject:targetId==='achievementRows'?'التقرير التفصيلي لإنجازات الموظف':'التقرير الإجمالي لأعمال مسؤول التمريض',author:'بصمة مضمد | MUDAMID',creator:'MUDAMID'});
      if(targetId==='managerPerformanceRows'){
        pdf.addImage(canvas.toDataURL('image/png'),'PNG',0,0,210,297,undefined,'FAST');
      }else if(targetId==='achievementRows'){
        // Fit the complete employee summary onto one A4 page without cropping or splitting.
        const pageW=210,pageH=297,margin=6;
        const scale=Math.min((pageW-margin*2)/canvas.width,(pageH-margin*2)/canvas.height);
        const imageW=canvas.width*scale,imageH=canvas.height*scale;
        pdf.addImage(canvas.toDataURL('image/png'),'PNG',(pageW-imageW)/2,(pageH-imageH)/2,imageW,imageH,undefined,'FAST');
      }else{
        const pageW=210,pageH=297,scale=Math.min(pageW/canvas.width,pageH/canvas.height);
        const imageW=canvas.width*scale,imageH=canvas.height*scale;
        pdf.addImage(canvas.toDataURL('image/png'),'PNG',(pageW-imageW)/2,(pageH-imageH)/2,imageW,imageH,undefined,'FAST');
      }
      const blob=pdf.output('blob'),file=new File([blob],targetId==='managerPerformanceRows'?managerReportFileName(source,'pdf'):(targetId==='achievementRows'?employeeReportFileName(source,'pdf'):'Mudamid-Report.pdf'),{type:'application/pdf'});
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:title||'تقرير بصمة مضمد',text:'اختر «حفظ في الملفات» لحفظ نسخة PDF على جهازك.'});
      }else{
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=targetId==='managerPerformanceRows'?managerReportFileName(source,'pdf'):(targetId==='achievementRows'?employeeReportFileName(source,'pdf'):'Mudamid-Report.pdf');link.rel='noopener';document.body.appendChild(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        if(/iPhone|iPad|iPod/i.test(navigator.userAgent))alert('إذا فُتح ملف PDF للمعاينة، اضغط مشاركة ثم اختر «حفظ في الملفات».');
      }
    }catch(error){alert(error.message||'تعذر إنشاء ملف PDF.');}
    finally{if(button){button.disabled=false;button.textContent=oldText||'تحميل التقرير PDF';}}
  }
  function wireReportActions(targetId,printId,imageId,title){
    const printButton=$(printId),imageButton=$(imageId),ready=reportReady(targetId);
    if(printButton){printButton.disabled=!ready;printButton.onclick=()=>['managerPerformanceRows','achievementRows'].includes(targetId)?downloadReportPdf(targetId,title,printButton):printReport(targetId,title);}
    if(imageButton){imageButton.disabled=!ready;imageButton.onclick=()=>downloadReportImage(targetId,title,imageButton);}
  }
  async function superAdminAchievements(){
    const fromDefault=new Date(Date.now()-30*86400000).toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
    panel(titles.achievements,'<div class="data-form"><div class="two-fields date-range-fields">'+formField('من تاريخ','saFrom','date','value="'+fromDefault+'" required')+formField('إلى تاريخ','saTo','date','value="'+today()+'" required')+'</div><button id="saLoad" class="primary" type="button">إنشاء تقرير جميع المراكز</button></div><div id="saAchievementRows">'+notice('حدد الفترة ثم أنشئ التقرير.')+'</div>');
    async function load(){
      setReportReady('saAchievementRows',false);
      const from=$('saFrom').value,to=$('saTo').value;
      if(!from||!to||from>to){$('saAchievementRows').innerHTML=notice('الفترة المحددة غير صحيحة.');return;}
      setReportReady('saAchievementRows',false);$('saAchievementRows').innerHTML=notice('جارٍ جمع بيانات المراكز...');
      try{
        const {data,error}=await db.rpc('mudamid_super_admin_achievements_summary',{p_from:from,p_to:to});
        if(error)throw error;
        const list=(data?.centers||[]).map(c=>({...c,cycles:{size:Number(c.cycles||0)}}));
        const totals=list.reduce((t,c)=>{
          for(const k of ['daily','rooms','cotton','gauze','coverage','patients','pieces','external','initiatives','reports','openReports'])t[k]+=Number(c[k]||0);
          t.cycles+=c.cycles.size;
          return t;
        },{daily:0,rooms:0,cotton:0,gauze:0,coverage:0,patients:0,pieces:0,external:0,initiatives:0,reports:0,openReports:0,cycles:0});
        $('saAchievementRows').innerHTML='<p class="small-note">الفترة: '+esc(from)+' إلى '+esc(to)+'</p><div class="stats-grid"><div class="stat"><b>'+totals.daily+'</b><small>سجلات أعمال يومية</small></div><div class="stat"><b>'+totals.coverage+'</b><small>فترات تغطية</small></div><div class="stat"><b>'+totals.cycles+'</b><small>دورات تعقيم</small></div><div class="stat"><b>'+totals.pieces+'</b><small>قطع معقمة</small></div><div class="stat"><b>'+totals.reports+'</b><small>بلاغات</small></div><div class="stat"><b>'+totals.openReports+'</b><small>بلاغات مفتوحة</small></div></div><div class="table-wrap"><table><thead><tr><th>المركز</th><th>الأعمال</th><th>الغرف</th><th>القطن</th><th>الشاش</th><th>غرفة المعاينة</th><th>المرضى الفعليون</th><th>نطاقات المرضى</th><th>دورات التعقيم</th><th>القطع</th><th>البلاغات</th></tr></thead><tbody>'+list.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+c.daily+'</td><td>'+c.rooms+'</td><td>'+c.cotton+'</td><td>'+c.gauze+'</td><td>'+c.coverage+'</td><td>'+c.patients+'</td><td>'+Object.entries(c.patientBands).filter(([,n])=>n).map(([k,n])=>coverageRangeLabels[k]+': '+n+' ('+coveragePercentText(k,null)+')').join('، ')+'</td><td>'+c.cycles.size+'</td><td>'+c.pieces+'</td><td>'+c.reports+' ('+c.openReports+' مفتوحة)</td></tr>').join('')+'</tbody><tfoot><tr><th>الإجمالي</th><th>'+totals.daily+'</th><th>'+totals.rooms+'</th><th>'+totals.cotton+'</th><th>'+totals.gauze+'</th><th>'+totals.coverage+'</th><th>'+totals.patients+'</th><th>—</th><th>'+totals.cycles+'</th><th>'+totals.pieces+'</th><th>'+totals.reports+'</th></tr></tfoot></table></div><div class="inline-actions report-export-actions"><button class="outline" type="button" id="saPrint">طباعة / حفظ PDF</button><button class="outline" type="button" id="saImage">حفظ كصورة</button></div>';
        setReportReady('saAchievementRows',true);wireReportActions('saAchievementRows','saPrint','saImage','التقرير الشامل للمراكز');
      }catch(err){setReportReady('saAchievementRows',false);$('saAchievementRows').innerHTML=notice('تعذر إنشاء تقرير المراكز: '+(err.message||'تحقق من الصلاحيات.'));}
    }
    $('saLoad').onclick=load;load();
  }
  async function achievements(){
    if(employee.role==='super_admin')return superAdminAchievements();
    const defaultFrom=new Date(Date.now()-30*86400000).toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
    panel(titles.achievements,'<div class="data-form"><div class="two-fields date-range-fields">'+formField('من تاريخ','aFrom','date','value="'+defaultFrom+'" required')+formField('إلى تاريخ','aTo','date','value="'+today()+'" required')+'</div><div class="inline-actions"><button id="loadAchievements" class="primary" type="button">عرض التقرير</button><button id="printAchievements" class="outline" type="button">تحميل التقرير PDF</button><button id="imageAchievements" class="outline" type="button">حفظ التقرير كصورة</button></div><p class="small-note">يشمل التقرير جميع أقسام أعمالك وتفاصيلها. يتوزع PDF تلقائياً على صفحات A4 عند الحاجة؛ وعلى iPhone اختر «حفظ في الملفات» أو «حفظ الصورة» من قائمة المشاركة.</p></div><div id="achievementRows">'+notice('حدد الفترة ثم اعرض التقرير.')+'</div>');
    async function load(){
      setReportReady('achievementRows',false);
      const from=$('aFrom').value,to=$('aTo').value;
      if(!from||!to||from>to){$('achievementRows').innerHTML=notice('الفترة المحددة غير صحيحة.');return;}
      setReportReady('achievementRows',false);$('achievementRows').innerHTML=notice('جارٍ جمع أعمالك من جميع الأقسام...');
      try{
        const [{data:summary,error:summaryError},{data:centerResult,error:centerError}]=await Promise.all([
          db.rpc('mudamid_employee_work_summary',{p_employee_id:employee.id,p_start_date:from,p_end_date:to}),
          db.from('health_centers').select('center_name').eq('id',employee.center_id).maybeSingle()
        ]);
        if(summaryError)throw summaryError;
        if(centerError)throw centerError;
        const dailyCount=Number(summary?.daily_count||0);
        const coverageCount=Number(summary?.coverage_count||0);
        const sterilizationCount=Number(summary?.sterilization_count||0);
        const externalCount=Number(summary?.external_count||0);
        const initiativeCount=Number(summary?.initiative_count||0);
        const reportCount=Number(summary?.report_count||0);
        const totalCotton=Number(summary?.cotton_total||0),totalGauze=Number(summary?.gauze_total||0),totalRooms=Number(summary?.rooms_total||0);
        const totalPieces=Number(summary?.sterilized_pieces_total||0),cycles=Number(summary?.sterilization_cycles_total||0);
        const centerName=centerResult?.center_name||'المركز الصحي',employeeName=employee.full_name||employee.name||'الموظف',employeeNumber=employee.employee_number||'غير مسجل';
        const totalPatients=Number(summary?.patients_total||0),reportTotal=dailyCount+coverageCount+sterilizationCount+externalCount+initiativeCount+reportCount;
        const activityRows=[
          ['الأعمال اليومية',dailyCount,'الغرف المجهزة: '+totalRooms+' · القطن: '+totalCotton+' · الشاش: '+totalGauze],
          ['غرفة المعاينة',coverageCount,'إجمالي المرضى المسجلين: '+totalPatients],
          ['التعقيم',cycles,'إجمالي القطع المعقمة: '+totalPieces],
          ['المهام الخارجية',externalCount,'مهام موثقة خلال الفترة'],
          ['المبادرات والإنجازات',initiativeCount,'مبادرات مسجلة'],
          ['البلاغات',reportCount,'بلاغات مرسلة ومتابعة']
        ];
        $('achievementRows').innerHTML='<article class="employee-premium-report employee-compact-report" dir="rtl"><header class="employee-compact-head"><div class="employee-compact-brand">بصمة مضمد <span>· MUDAMID</span></div><div class="employee-compact-title"><div><small>السجل المهني</small><h2>ملخص إنجازات الموظف</h2><p>ملخص موثق للأعمال خلال الفترة المحددة</p></div><div class="employee-compact-total"><b>'+reportTotal+'</b><span>إجمالي السجلات</span></div></div><div class="employee-compact-period">الفترة <b>'+esc(from)+'</b><i>—</i><b>'+esc(to)+'</b></div></header><section class="employee-compact-identity"><div><small>الموظف</small><b>'+esc(employeeName)+'</b></div><div><small>الرقم الوظيفي</small><b>'+esc(employeeNumber)+'</b></div><div><small>المركز الصحي</small><b>'+esc(centerName)+'</b></div><div><small>تاريخ الإصدار</small><b>'+esc(new Date().toLocaleDateString('ar-OM',{timeZone:'Asia/Muscat'}))+'</b></div></section><section class="employee-compact-body"><div class="employee-compact-section-title"><h3>مؤشرات الأداء</h3><span>حسب السجلات المسجلة</span></div><div class="employee-compact-kpis"><div><b>'+dailyCount+'</b><span>أعمال يومية</span></div><div><b>'+coverageCount+'</b><span>فترات معاينة</span></div><div><b>'+cycles+'</b><span>دورات تعقيم</span></div><div><b>'+externalCount+'</b><span>مهام خارجية</span></div><div><b>'+initiativeCount+'</b><span>مبادرات</span></div><div><b>'+reportCount+'</b><span>بلاغات</span></div></div><div class="employee-compact-section-title employee-compact-activity-title"><h3>ملخص الأنشطة</h3><span>الأعداد والكميات الإجمالية</span></div><div class="employee-compact-activity">'+activityRows.map((r,i)=>'<div class="employee-compact-row"><span class="employee-compact-index">0'+(i+1)+'</span><div><b>'+r[0]+'</b><small>'+r[2]+'</small></div><strong>'+r[1]+'</strong></div>').join('')+'</div><p class="employee-compact-note">يعكس هذا التقرير السجلات المسجلة باسم الموظف في النظام خلال الفترة الموضحة، ولا يتضمن تفاصيل أو بيانات المرضى.</p></section><footer class="employee-compact-footer"><b>بصمة مضمد | MUDAMID</b><span>تقرير إلكتروني صادر من النظام</span></footer></article>';
        setReportReady('achievementRows',true);
      }catch(error){setReportReady('achievementRows',false);$('achievementRows').innerHTML=notice('تعذر إنشاء التقرير: '+(error.message||'تحقق من اتصالك وصلاحيات الحساب.'));}
    }
    $('loadAchievements').onclick=load;
    wireReportActions('achievementRows','printAchievements','imageAchievements','تقرير إنجازاتي');
    await load();
  }
  async function profile(){
    panel(titles.profile,'<div id="profileContent">'+notice('جارٍ تحميل الملف...')+'</div><div class="inline-actions report-export-actions"><button id="printProfile" class="primary" type="button">طباعة / حفظ PDF</button><button id="imageProfile" class="outline" type="button">حفظ كصورة</button></div>');
    try{
      const {data,error}=await db.from('employees').select('full_name,employee_number,email,contact_email,phone,job_title,hire_date,professional_bio,is_profile_visible').eq('id',employee.id).single();
      if(error)throw error;
      const {data:cvData,error:cvError}=await db.rpc('mudamid_get_employee_cv',{p_employee_id:employee.id});
      if(cvError)throw cvError;
      const history=Array.isArray(cvData?.center_history)?cvData.center_history:[];
      $('profileContent').innerHTML='<div class="cv-sheet"><h2>'+esc(data.full_name)+'</h2><p>'+esc(data.job_title||'مضمد')+'</p>'+
        '<p>الرقم الوظيفي: '+esc(data.employee_number||'—')+'</p><p>البريد الإلكتروني: '+esc(data.contact_email||'لم يُضف')+'</p>'+
        '<p>رقم الهاتف: '+esc(data.phone||'غير مسجل')+'</p><p>تاريخ التعيين: '+esc(data.hire_date||'—')+'</p>'+
        '<h3>النبذة المهنية</h3><p>'+esc(data.professional_bio||'لم تُضف نبذة مهنية بعد.')+'</p>'+
        '<form id="profileForm" class="data-form"><h3>إعدادات الملف والخصوصية</h3>'+
        formField('رقم الهاتف (اختياري)','pPhone','tel','value="'+esc(data.phone||'')+'" maxlength="40"')+
        '<label for="pVisible" class="check-line"><input id="pVisible" type="checkbox" '+(data.is_profile_visible?'checked':'')+'> السماح بعرض بياناتي الوظيفية للموظفين المصرح لهم</label>'+
        '<button class="primary" type="submit">حفظ إعدادات الخصوصية</button><p id="profileMsg" class="hint"></p></form>'+
        '<h3>السيرة الوظيفية والتنقلات بين المراكز</h3>'+
        (history.length?'<ul>'+history.map(h=>'<li><b>'+esc(h.center_name||'مركز صحي')+'</b>'+(h.wilayat?' — '+esc(h.wilayat):'')+
        ' — من '+esc(h.start_date||'—')+' إلى '+esc(h.end_date||'حتى الآن')+'</li>').join('')+'</ul>':notice('لا توجد انتقالات مسجلة بعد.'))+'</div>';
      setReportReady('profileContent',true);
      $('profileForm').onsubmit=async e=>{
        e.preventDefault();busy(e.currentTarget,true,'جارٍ الحفظ...');
        try{const {error:saveError}=await db.rpc('mudamid_update_my_profile',{p_phone:$('pPhone').value.trim()||null,p_is_profile_visible:$('pVisible').checked});
          if(saveError)throw saveError;message('profileMsg','تم تحديث إعدادات الملف والخصوصية.');
        }catch(err){message('profileMsg',err.message||'تعذر التحديث.',true);}finally{busy(e.currentTarget,false);}
      };
      wireReportActions('profileContent','printProfile','imageProfile','الملف الوظيفي');
    }catch(err){$('profileContent').innerHTML=notice('تعذر تحميل الملف الوظيفي: '+(err.message||'حاول مرة أخرى.'));}
  }
  async function account(){
    panel(titles.account,'<form id="accountForm" class="data-form">'+formField('كلمة المرور الحالية','oldPass','password','autocomplete="current-password" required')+formField('كلمة المرور الجديدة','newPass','password','minlength="8" autocomplete="new-password" required')+formField('تأكيد كلمة المرور الجديدة','newPass2','password','minlength="8" autocomplete="new-password" required')+'<button class="primary" type="submit">تحديث كلمة المرور</button><p id="accountMsg" class="hint"></p></form>');
    $('accountForm').onsubmit=async e=>{e.preventDefault();if($('newPass').value.length<8||$('newPass').value!==$('newPass2').value){message('accountMsg','تأكد من أن كلمة المرور 8 أحرف على الأقل وأن التأكيد مطابق.',true);return;}busy(e.currentTarget,true,'جارٍ التحديث...');try{const {error:verifyError}=await db.auth.signInWithPassword({email:employee.email,password:$('oldPass').value});if(verifyError)throw new Error('كلمة المرور الحالية غير صحيحة.');const {error}=await db.auth.updateUser({password:$('newPass').value});if(error)throw error;message('accountMsg','تم تحديث كلمة المرور بنجاح.');$('accountForm').reset();}catch(err){message('accountMsg',err.message||'تعذر تحديث كلمة المرور.',true);}finally{busy(e.currentTarget,false);}};
  }
  async function renderSuperAdminOverview(){
    const target=$('superAdminOverview');if(!target||employee?.role!=='super_admin')return;
    target.innerHTML=notice('جارٍ تحديث بيانات التطبيق...');
    try{
      const {data,error}=await db.rpc('mudamid_super_admin_overview');if(error)throw error;
      const d=Array.isArray(data)?data[0]:data;if(!d)throw new Error('لم تصل بيانات التقرير.');
      const n=v=>Number(v||0),fmtBytes=v=>{const b=n(v);if(b<1024)return b+' بايت';if(b<1024*1024)return (b/1024).toFixed(1)+' كيلوبايت';if(b<1024**3)return (b/1024**2).toFixed(2)+' ميجابايت';return (b/1024**3).toFixed(2)+' جيجابايت';};
      const statuses=(arr,key)=>Object.fromEntries((arr||[]).map(x=>[x[key],n(x.count)]));
      const reg=statuses(d.registrations,'type'),report=statuses(d.reports,'status'),work=d.work||{},storage=d.storage||{},dbSize=d.database||{},security=d.security||{};
      const registrations=(d.registrations||[]).reduce((s,x)=>s+n(x.count),0);
      const pending=(d.registrations||[]).filter(x=>x.status==='pending').reduce((s,x)=>s+n(x.count),0);
      const openReports=n(report.new)+n(report.in_progress),totalWork=Object.values(work).reduce((s,v)=>s+n(v),0);
      const storageQuota=1024**3,storageUsed=n(storage.bytes),storagePct=Math.min(100,storageUsed/storageQuota*100),storageLeft=Math.max(0,storageQuota-storageUsed);
      const databaseQuota=500*1024**2,databaseUsed=n(dbSize.bytes),databasePct=Math.min(100,databaseUsed/databaseQuota*100);
      const centers=(d.centers_breakdown||[]);
      const centerCards=centers.map(c=>'<article class="super-center-card"><div class="super-center-title"><b>'+esc(c.name)+'</b><span class="status">'+(c.status==='active'?'نشط':'موقوف')+'</span></div><div class="super-center-stats"><span><b>'+n(c.active_employees)+'</b><small>موظفون نشطون</small></span><span><b>'+n(c.daily_tasks)+'</b><small>أعمال يومية</small></span><span><b>'+n(c.sterilization_cycles)+'</b><small>دورات تعقيم</small></span><span><b>'+n(c.coverage)+'</b><small>تغطيات</small></span><span><b>'+n(c.reports)+'</b><small>بلاغات</small></span></div></article>').join('');
      const reportLabel={new:'جديد',in_progress:'قيد المعالجة',closed:'مغلق'};
      const regLabel={employee:'طلبات الموظفين',center_admin:'طلبات مسؤولي التمريض'};
      target.innerHTML=
        '<div class="super-kpi-grid">'+
        '<article class="super-kpi"><small>المراكز</small><b>'+n(d.centers?.total)+'</b><span>'+n(d.centers?.active)+' نشط · '+n(d.centers?.suspended)+' موقوف</span></article>'+
        '<article class="super-kpi"><small>الموظفون</small><b>'+n(d.employees?.total)+'</b><span>'+n(d.employees?.active)+' نشط · '+n(d.employees?.inactive)+' غير نشط</span></article>'+
        '<article class="super-kpi"><small>طلبات التسجيل</small><b>'+registrations+'</b><span>'+pending+' طلب معلق</span></article>'+
        '<article class="super-kpi"><small>البلاغات المفتوحة</small><b>'+openReports+'</b><span>'+n(report.closed)+' بلاغ مغلق</span></article>'+
        '<article class="super-kpi"><small>سجلات الأعمال</small><b>'+totalWork+'</b><span>'+n(work.sterilization_cycles)+' دورة تعقيم مستقلة</span></article>'+
        '<article class="super-kpi"><small>سجل التعديلات</small><b>'+n(security.audit_events_total)+'</b><span>'+n(security.audit_events)+' خلال 30 يوماً</span></article></div>'+
        '<details class="super-report-details"><summary>عرض تفاصيل التقرير الشامل</summary><div class="super-report-details-body"><section class="super-report-block"><h4>مؤشرات المراكز</h4><div class="super-center-grid">'+(centerCards||notice('لا توجد مراكز مسجلة.'))+'</div></section>'+
        '<div class="super-report-columns"><section class="super-report-block"><h4>عمليات التسجيل</h4><div class="super-status-list">'+(d.registrations||[]).map(x=>'<div><span>'+esc(regLabel[x.type]||x.type)+' · '+esc(x.status)+'</span><b>'+n(x.count)+'</b></div>').join('')+'</div></section>'+
        '<section class="super-report-block"><h4>حالة البلاغات</h4><div class="super-status-list">'+Object.keys(reportLabel).map(k=>'<div><span>'+reportLabel[k]+'</span><b>'+n(report[k])+'</b></div>').join('')+'</div></section></div>'+
        '<section class="super-report-block"><h4>الصور والمرفقات والمساحة</h4><div class="super-storage-grid">'+
        '<div><small>الملفات في مخزن MUDAMID</small><b>'+n(storage.objects)+' ملف</b><span>'+n(storage.images)+' صورة · '+n(storage.pdfs)+' PDF</span></div>'+
        '<div><small>المساحة المستخدمة في هذا المشروع</small><b>'+fmtBytes(storageUsed)+'</b><span>'+storagePct.toFixed(2)+'٪ من حصة Free البالغة 1 جيجابايت</span></div>'+
        '<div><small>المتبقي التقديري</small><b>'+fmtBytes(storageLeft)+'</b><span>تقدير قبل احتساب المشروع الآخر في المنظمة</span></div></div>'+
        '<div class="super-progress"><span style="width:'+storagePct.toFixed(3)+'%"></span></div>'+
        '<p class="small-note">حصة التخزين البالغة 1 جيجابايت مشتركة على مستوى منظمة Supabase، والمنظمة تضم مشروعاً آخر؛ لذلك المساحة المتبقية هنا تقديرية وليست الرصيد الفعلي للمنظمة.</p>'+
        '<div class="super-db-usage"><div><b>قاعدة البيانات</b><span>'+fmtBytes(databaseUsed)+' مستخدم من 500 ميجابايت · '+databasePct.toFixed(1)+'٪</span></div><div class="super-progress"><span style="width:'+databasePct.toFixed(2)+'%"></span></div></div></section>'+
        '<div class="super-report-columns"><section class="super-report-block"><h4>الأمان والمراجعة</h4><div class="super-security-line"><b>'+n(security.audit_events)+'</b><span>تغيير إداري مسجل خلال آخر 30 يوماً</span></div><p class="small-note">محاولات تسجيل الدخول الفاشلة والناجحة ليست مسجلة حالياً في سجل التطبيق؛ المعروض هنا هو سجل التغييرات الإدارية فقط.</p><p class="small-note">آخر تعديل مسجل: '+(d.audit?.last_at?esc(new Date(d.audit.last_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})):'لا يوجد')+'</p></section>'+
        '<section class="super-report-block"><h4>حجم النشاط المسجل</h4><div class="super-status-list"><div><span>الأعمال اليومية</span><b>'+n(work.daily_tasks)+'</b></div><div><span>غرفة المعاينة</span><b>'+n(work.coverage)+'</b></div><div><span>صفوف التعقيم</span><b>'+n(work.sterilization_rows)+'</b></div><div><span>قطع معقمة</span><b>'+n(work.sterilized_pieces)+'</b></div><div><span>المهام الخارجية</span><b>'+n(work.external_tasks)+'</b></div><div><span>المبادرات</span><b>'+n(work.initiatives)+'</b></div></div></section></div>'+
        '</div></details><p class="super-generated">آخر تحديث للتقرير: '+esc(new Date(d.generated_at||Date.now()).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</p><div class="inline-actions report-export-actions"><button type="button" class="outline" id="printSuperOverview">طباعة / حفظ PDF</button><button type="button" class="outline" id="imageSuperOverview">حفظ كصورة</button></div>';
      wireReportActions('superAdminOverview','printSuperOverview','imageSuperOverview','التقرير الشامل للتطبيق');
    }catch(err){target.innerHTML=notice('تعذر تحميل التقرير الشامل: '+(err.message||'تحقق من صلاحيات المسؤول العام.'));}
  }

  async function showPendingCenterMessage(){
    if(!employee||!['employee','center_admin'].includes(employee.role))return;
    if(centerMessageTimer)clearTimeout(centerMessageTimer);
    try{
      const {data,error}=await db.rpc('mudamid_get_pending_center_message');
      if(error)throw error;
      const item=Array.isArray(data)?data[0]:data;
      if(!item){centerMessageTimer=setTimeout(showPendingCenterMessage,30000);return;}
      if(employee.role==='employee'&&String(item.title||'').includes('وسام جديد'))renderMyAwards('employeeAwardsPanel');
      let banner=$('centerMessageBanner');
      if(!banner){
        banner=document.createElement('section');banner.id='centerMessageBanner';banner.className='center-message-banner';
        const welcome=$('dashboard')?.querySelector('.welcome');
        if(welcome)welcome.insertAdjacentElement('afterend',banner);else $('dashboard')?.prepend(banner);
      }
      banner.innerHTML='<div class="center-message-head"><span>رسالة من '+esc(item.sender_name||'مسؤول التمريض')+'</span><span>رسالة إدارية</span></div><h3>'+esc(item.title)+'</h3><p>'+esc(item.body)+'</p><small>'+esc(item.sender_name||'')+' · '+esc(item.sender_title||'مسؤول التمريض')+'</small>';
      banner.hidden=false;
      centerMessageTimer=setTimeout(async()=>{
        try{await db.rpc('mudamid_mark_center_message_delivered',{p_delivery_id:item.delivery_id});}catch(e){}
        banner.hidden=true;
        if(employee&&['employee','center_admin'].includes(employee.role))setTimeout(showPendingCenterMessage,300);
      },10000);
    }catch(e){console.warn('Center message could not be loaded:',e.message||e);}
  }

  const centerAdminMotivations=[
    'قيادتك الهادئة تصنع بيئة عمل أكثر أماناً وطمأنينة.',
    'كل متابعة دقيقة اليوم تساعد فريقك على تقديم رعاية أفضل.',
    'القائد الناجح لا يكتفي بإدارة العمل؛ بل يفتح الطريق لنجاح فريقه.',
    'تقدير جهود الموظفين يعزز الانتماء ويصنع فرقاً.',
    'الإنصات لفريقك أول خطوة نحو تحسين بيئة العمل.',
    'وضوح التوجيهات يمنح الفريق ثقة وقدرة على الإنجاز.',
    'العدالة في المتابعة أساس الثقة بينك وبين فريقك.',
    'اهتمامك بالتفاصيل يحمي جودة العمل وسلامة المراجعين.',
    'خلف كل فريق متميز قائد يؤمن بقدرات أفراده.',
    'التواصل الهادئ يحول التحديات اليومية إلى فرص للتحسين.',
    'امنح فريقك الدعم، وسترى أثره في جودة الخدمة.',
    'القيادة ليست أوامر؛ إنها مسؤولية وقدوة ودعم.',
    'متابعتك المنصفة تحفظ الحقوق وتدعم التطور.',
    'كل ملاحظة بناءة فرصة للتعلم وليست موضع لوم.',
    'نجاح المركز ثمرة تعاونك مع كل فرد في الفريق.',
    'ابدأ يومك بالأولويات، وامنح فريقك مساحة للنجاح.',
    'القرار المتزن اليوم يصنع أثراً إيجابياً مستمراً.',
    'احرص على أن يشعر كل موظف أن جهده مرئي ومقدّر.',
    'جودة الرعاية تبدأ من بيئة عمل منظمة ومحفزة.',
    'القائد المتميز يوازن بين جودة الأداء والاهتمام بالإنسان.',
    'استمرار التحسين يبدأ بسؤال بسيط: كيف نجعل العمل أفضل؟',
    'ثق بفريقك، وسانده، وكن قريباً عندما يحتاج إليك.',
    'البلاغ الذي تتابعه باهتمام قد يمنع تكرار مشكلة.',
    'الشفافية والاحترام يصنعان فريقاً أقوى.',
    'كل إنجاز للفريق هو نجاح تشارك في صناعته.',
    'اجعل السلامة والجودة بوصلة قراراتك اليومية.',
    'الهدوء في الإدارة يمنح الآخرين وضوحاً وثقة.',
    'استثمر في قدرات فريقك؛ فنجاحهم امتداد لنجاحك.',
    'الإنصاف في التقدير يحفز العطاء الحقيقي.',
    'شكراً لجهودك في دعم فريق يقدم خدمة إنسانية مهمة.',
    "اجعل نجاح فريقك مؤشراً لنجاح قيادتك.",
    "القائد العادل يوضح التوقعات ويمنح الجميع فرصة متكافئة.",
    "استمع قبل أن تحكم؛ فالفهم الجيد أساس القرار الصحيح.",
    "التقدير المحدد والصادق أقوى من كلمات الثناء العامة.",
    "وزّع المسؤوليات بوضوح، وتابع النتائج بروح داعمة.",
    "حين يشعر الموظف بالإنصاف يصبح أكثر استعداداً للعطاء.",
    "قربك من الفريق يساعدك على اكتشاف الاحتياج قبل تفاقمه.",
    "القائد الناجح يصنع مساحة آمنة للسؤال والتعلم.",
    "اجعل ملاحظاتك عملية ومحترمة ومرتبطة بسلوك واضح.",
    "لا تجعل ضغط العمل يحجب عنك رؤية جهود فريقك.",
    "التوازن بين المتابعة والدعم يصنع إدارة أكثر فاعلية.",
    "احتفل بالتقدم الحقيقي، ولو كان خطوة صغيرة.",
    "الشفافية في توزيع المهام تقلل الخلاف وتزيد الثقة.",
    "امنح الموظف فرصة لشرح التحديات قبل تقييم النتيجة.",
    "القدوة اليومية أقوى من أي تعميم إداري.",
    "كل موظف لديه نقطة قوة؛ ساعده على توظيفها.",
    "القرار الجيد يحمي جودة الخدمة ويحفظ كرامة الفريق.",
    "تابع المؤشرات لتطوير العمل لا لمجرد جمع الأرقام.",
    "التغذية الراجعة المنتظمة تمنع تراكم المشكلات.",
    "القائد المتميز يرفع كفاءة الفريق دون أن يرهقه.",
    "اسأل فريقك عما يمكن تحسينه، ثم حوّل الإجابات إلى خطوات.",
    "العدالة تعني معايير واضحة تطبق على الجميع.",
    "قدّر الجهد الموثق، وشجع التحسن، وعالج القصور بإنصاف.",
    "التفويض الواضح يبني الثقة ويطور مهارات الموظفين.",
    "حافظ على هدوئك؛ فطريقة تعاملك تحدد نبرة الفريق.",
    "لا تؤجل معالجة العوائق الصغيرة حتى تصبح مشكلات كبيرة.",
    "اجعل السلامة أولوية مشتركة في كل قرار.",
    "نجاح المركز لا يصنعه شخص واحد، بل فريق متكامل.",
    "خصص وقتاً للاستماع كما تخصص وقتاً لمتابعة الأرقام.",
    "الموظف الذي يجد الدعم يصبح أكثر قدرة على المبادرة.",
    "التقدير العادل لا يحتاج مناسبة؛ اجعله جزءاً من ثقافة العمل.",
    "وضوح الأدوار يقلل التداخل ويمنح الموظفين ثقة أكبر.",
    "عالج الخطأ بهدف التعلم ومنع تكراره، لا بهدف اللوم.",
    "كن قريباً من فريقك دون أن تسلبه مساحة الاستقلالية.",
    "القيادة الجيدة توازن بين متطلبات العمل واحتياجات الإنسان.",
    "تابع التحسن على مدى الوقت، ولا تحكم من موقف واحد.",
    "احرص أن تصل المعلومة إلى الجميع بالوضوح نفسه.",
    "كل اجتماع قصير وواضح يجب أن ينتهي بخطوة قابلة للتنفيذ.",
    "ساعد الموظفين على وضع أهداف واقعية وقابلة للقياس.",
    "اجعل توزيع الفرص والتدريب مبنياً على الاحتياج والإنصاف.",
    "القائد الملهم يشارك فريقه النجاح وينسب الفضل لأصحابه.",
    "الاستقرار في بيئة العمل يبدأ بالاحترام المتبادل.",
    "استثمر في تطوير الفريق؛ فالمعرفة تعود بالنفع على المركز.",
    "لا تكتفِ برصد التحديات، بل افتح طريقاً عملياً لمعالجتها.",
    "الإنصاف في التعامل يرسخ الثقة أكثر من التشدد.",
    "اعترف بجهد الموظف أمام الفريق، وناقش التطوير على انفراد.",
    "القائد الفعال يشرح لماذا نعمل، لا ماذا نفعل فقط.",
    "امنح أصحاب المبادرات فرصة لتجربة أفكارهم بأمان.",
    "التواصل المبكر يقلل سوء الفهم ويمنع تكرار الأخطاء.",
    "احرص على أن تكون معايير التميز معلنة ومفهومة.",
    "شجع تبادل الخبرات بين الموظفين بدلاً من احتكار المعرفة.",
    "القيادة مسؤولية يومية في الإصغاء والإنصاف واتخاذ القرار.",
    "عندما يشعر الفريق أن صوته مسموع تتحسن الحلول.",
    "وازن بين متابعة الأداء وتقدير الظروف الواقعية للعمل.",
    "القائد الواثق لا يخشى أن يمنح فريقه الفضل.",
    "حوّل نتائج المتابعة إلى فرص تدريب وتحسين.",
    "كن ثابتاً في المعايير ومرناً في أساليب الدعم.",
    "اجعل كل موظف يعرف ما المتوقع منه وكيف ينجح فيه.",
    "الاحترام المتبادل أساس بيئة صحية ومنتجة.",
    "ابدأ بالأولويات، واحتفظ بمساحة للطوارئ والمساندة.",
    "كل تحسين صغير في تنظيم العمل ينعكس على الفريق والمراجعين.",
    "قدرتك على تمكين الآخرين هي أحد أهم إنجازاتك.",
    "تذكر أن وراء كل رقم موظفاً يبذل جهداً يستحق الفهم.",
    "النجاح الإداري الحقيقي هو فريق قادر على الاستمرار والتطور."
  ];
  function chooseCenterAdminMotivation(){
    const key='mudamid_center_admin_last_motivation_'+employee.id;let previous=-1;
    try{previous=Number(localStorage.getItem(key)??-1);}catch(e){}
    let next=Math.floor(Math.random()*centerAdminMotivations.length);
    if(next===previous)next=(next+1)%centerAdminMotivations.length;
    try{localStorage.setItem(key,String(next));}catch(e){}
    return centerAdminMotivations[next];
  }
  function centerAdminManagement(){
    if(centerAdminRefreshTimer){clearInterval(centerAdminRefreshTimer);centerAdminRefreshTimer=null;}
    const managerTitle='مسؤول التمريض'+(employee.job_title?' · '+employee.job_title:'');
    const managerMotivation=employee.motivationText||chooseMotivation();
    panel('لوحة مسؤول التمريض',
      '<section class="manager-hero manager-hero-compact"><div class="manager-hero-copy"><small>MUDAMID · إدارة المركز</small><h2>'+esc(employee.full_name)+'</h2><p>'+esc(managerTitle)+'</p></div><span class="manager-fingerprint" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false"><path d="M32 8c-13 0-23 10-23 23 0 7 2 13 5 19M32 15c-9 0-16 7-16 16 0 8 2 15 5 22M32 22c-5 0-9 4-9 9 0 9 2 16 5 23M32 29c-2 0-3 1-3 3 0 9 2 16 5 22M40 13c8 3 13 10 13 19 0 8-2 15-6 22M44 24c3 2 4 5 4 9 0 6-1 12-4 17M32 8c7 0 13 3 17 8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg></span></section>'+
      '<section class="manager-navigation"><div class="manager-navigation-heading"><span>الأقسام</span><small>اختر القسم</small></div>'+
      '<nav class="manager-tabs" aria-label="أقسام إدارة المركز">'+
      '<button type="button" data-manager-tab="overview" class="active">الرئيسية</button>'+
      '<button type="button" data-manager-tab="employees">الموظف</button>'+
      '<button type="button" data-manager-tab="reports">البلاغات <span id="managerReportsBadge" class="manager-badge" hidden>0</span></button>'+
      '<button type="button" data-manager-tab="recovery">استعادة كلمة المرور <span id="managerRecoveryBadge" class="manager-badge" hidden>0</span></button>'+
      '<button type="button" data-manager-tab="messages">الرسائل والتنبيهات</button>'+
      '<button type="button" data-manager-tab="manager-report">تقارير إنجازاتي</button>'+
      '<button type="button" data-manager-tab="requests">طلبات التسجيل</button>'+
      '</nav></section>'+
      '<section id="managerPriorities" class="manager-priorities" aria-live="polite">'+notice('جارٍ تحميل الأولويات...')+'</section>'+
      '<div id="managerWorkspace" class="manager-workspace">'+notice('اختر أحد أقسام الإدارة.')+'</div>'+
      '<div class="manager-summary-heading"><h3>ملخص المركز</h3><p>مؤشرات العمل تتحدث تلقائياً.</p></div>'+
      '<div id="managerKpis" class="manager-kpis">'+notice('جارٍ تحميل مؤشرات المركز...')+'</div>'
      );
    document.querySelectorAll('[data-manager-tab]').forEach(b=>b.onclick=()=>{
      document.querySelectorAll('[data-manager-tab]').forEach(x=>x.classList.toggle('active',x===b));
      centerAdminTab(b.dataset.managerTab);
    });
    centerAdminTab('overview');
    refreshCenterAdminMetrics();
    centerAdminRefreshTimer=setInterval(()=>{
      if(document.visibilityState==='visible')refreshCenterAdminMetrics();
    },90000);
    if(!centerAdminVisibilityHandlerBound){
      centerAdminVisibilityHandlerBound=true;
      document.addEventListener('visibilitychange',()=>{
        if(document.visibilityState==='visible'&&employee?.role==='center_admin'&&$('managerKpis'))refreshCenterAdminMetrics();
      });
    }
  }

  async function refreshCenterAdminMetrics(){
    if(!employee||employee.role!=='center_admin'||!$('managerKpis')||centerAdminMetricsBusy)return;
    centerAdminMetricsBusy=true;
    const center=employee.center_id,day=today();
    try{
      const staff=await db.from('employees').select('id').eq('center_id',center).eq('role','employee').eq('is_active',true);
      if(staff.error)throw staff.error;
      const staffIds=(staff.data||[]).map(x=>x.id);
      const tomorrow=new Date(Date.parse(day+'T00:00:00+04:00')+86400000).toISOString();
      const [daily,coverage,sterilization,external,openReports,recovery,closedByMe]=await Promise.all([
        staffIds.length?db.from('daily_tasks').select('id',{count:'exact',head:true}).in('employee_id',staffIds).eq('task_date',day):Promise.resolve({count:0,error:null}),
        db.from('coverage_records').select('id',{count:'exact',head:true}).eq('center_id',center).eq('coverage_date',day),
        staffIds.length?db.from('sterilization_log').select('batch_id').in('employee_id',staffIds).gte('sterilization_date',day+'T00:00:00+04:00').lt('sterilization_date',tomorrow):Promise.resolve({data:[],error:null}),
        db.from('external_tasks').select('id',{count:'exact',head:true}).eq('center_id',center).eq('task_date',day),
        db.from('incident_reports').select('id',{count:'exact',head:true}).eq('center_id',center).neq('status','closed'),
        db.rpc('mudamid_list_center_password_recovery_requests'),
        db.from('incident_reports').select('id',{count:'exact',head:true}).eq('center_id',center).eq('status','closed').eq('closed_by',employee.id)
      ]);
      for(const r of [daily,coverage,sterilization,external,openReports,closedByMe])if(r.error)throw r.error;
      if(recovery.error)throw recovery.error;
      if(closedByMe.error)throw closedByMe.error;
      const openCount=(recovery.data||[]).length;
      const batchCount=new Set((sterilization.data||[]).map(x=>x.batch_id)).size;
      const workCount=(daily.count||0)+(coverage.count||0)+batchCount+(external.count||0);
      $('managerKpis').innerHTML=
        '<article class="manager-kpi"><small>الموظفون النشطون</small><b>'+staffIds.length+'</b><span>في المركز الصحي</span></article>'+
        '<article class="manager-kpi"><small>أعمال المركز اليوم</small><b>'+workCount+'</b><span>سجلات وأعمال مسجلة اليوم</span></article>'+
        '<article class="manager-kpi"><small>البلاغات المفتوحة</small><b class="'+((openReports.count||0)?'danger-text':'')+'">'+Number(openReports.count||0)+'</b><span>حتى إغلاقها ومعالجتها</span></article>'+
        '<article class="manager-kpi"><small>طلبات استعادة كلمة المرور</small><b class="'+(openCount?'danger-text':'')+'">'+openCount+'</b><span>طلبات استعادة نشطة بانتظار التأكيد أو الإجراء</span></article>'+
        '<p class="manager-closed-summary">بلاغات أغلقتها أنت: <b>'+Number(closedByMe.count||0)+'</b></p>'+
        '<p class="manager-updated">تحديث تلقائي للمؤشرات كل 90 ثانية · آخر تحديث '+new Date().toLocaleTimeString('ar-OM',{timeZone:'Asia/Muscat'})+'</p>';
      await refreshCenterAdminPriorities(recovery.data||[]);
      const rb=$('managerReportsBadge'),pb=$('managerRecoveryBadge');
      if(rb){rb.textContent=String(openReports.count||0);rb.hidden=!(openReports.count||0);}
      if(pb){pb.textContent=String(openCount);pb.hidden=!openCount;}
    }catch(err){
      $('managerKpis').innerHTML=notice('تعذر تحديث المؤشرات: '+(err.message||'تحقق من الاتصال والصلاحيات.'));
    }finally{
      centerAdminMetricsBusy=false;
    }
  }

  async function refreshCenterAdminPriorities(recoveryRows){
    const target=$('managerPriorities');
    if(!target||!employee||employee.role!=='center_admin')return;
    try{
      const [reports,recovery,registrations,staff]=await Promise.all([
        db.from('incident_reports').select('id,title,created_at,status').eq('center_id',employee.center_id).neq('status','closed').order('created_at',{ascending:true}).limit(150),
        recoveryRows===undefined?db.rpc('mudamid_list_center_password_recovery_requests'):Promise.resolve({data:recoveryRows,error:null}),
        db.from('registration_requests').select('id',{count:'exact',head:true}).eq('request_type','employee').eq('center_id',employee.center_id).eq('status','pending'),
        db.from('employees').select('id,full_name').eq('center_id',employee.center_id).eq('role','employee').order('full_name')
      ]);
      if(reports.error)throw reports.error;
      if(recovery.error)throw recovery.error;
      if(registrations.error)throw registrations.error;
      if(staff.error)throw staff.error;
      const staffIds=(staff.data||[]).map(x=>x.id);
      const [daily,coverage,ster,external,initiatives,reviews]=await Promise.all([
        staffIds.length?db.from('daily_tasks').select('employee_id,id').in('employee_id',staffIds):Promise.resolve({data:[],error:null}),
        staffIds.length?db.from('coverage_records').select('employee_id,id').in('employee_id',staffIds):Promise.resolve({data:[],error:null}),
        staffIds.length?db.from('sterilization_log').select('employee_id,batch_id').in('employee_id',staffIds):Promise.resolve({data:[],error:null}),
        staffIds.length?db.from('external_tasks').select('employee_id,id').in('employee_id',staffIds):Promise.resolve({data:[],error:null}),
        staffIds.length?db.from('center_initiatives').select('created_by,id').in('created_by',staffIds):Promise.resolve({data:[],error:null}),
        staffIds.length?db.from('employee_work_reviews').select('employee_id,work_type,work_id,review_status,created_at').in('employee_id',staffIds):Promise.resolve({data:[],error:null})
      ]);
      for(const result of [daily,coverage,ster,external,initiatives,reviews])if(result.error)throw result.error;
      const employeeWork=new Map((staff.data||[]).map(person=>[person.id,{person,total:new Set(),approved:new Set()}]));
      (daily.data||[]).forEach(x=>employeeWork.get(x.employee_id)?.total.add('daily_task:'+x.id));
      (coverage.data||[]).forEach(x=>employeeWork.get(x.employee_id)?.total.add('coverage_record:'+x.id));
      (ster.data||[]).forEach(x=>{if(x.batch_id)employeeWork.get(x.employee_id)?.total.add('sterilization_batch:'+x.batch_id);});
      (external.data||[]).forEach(x=>employeeWork.get(x.employee_id)?.total.add('external_task:'+x.id));
      (initiatives.data||[]).forEach(x=>employeeWork.get(x.created_by)?.total.add('center_initiative:'+x.id));
      const latestReviews=new Map();
      (reviews.data||[]).forEach(x=>{const key=x.employee_id+'|'+x.work_type+':'+x.work_id;const previous=latestReviews.get(key);if(!previous||Date.parse(x.created_at||0)>Date.parse(previous.created_at||0))latestReviews.set(key,x);});
      latestReviews.forEach((review,key)=>{if(review.review_status==='approved'){const split=key.indexOf('|');employeeWork.get(key.slice(0,split))?.approved.add(key.slice(split+1));}});
      const workKeys=new Set(),reviewedKeys=new Set();
      employeeWork.forEach(({total,approved})=>{total.forEach(key=>workKeys.add(key));approved.forEach(key=>reviewedKeys.add(key));});
      const registeredWorkCount=[...employeeWork.values()].reduce((sum,item)=>sum+item.total.size,0);
      const approvedWorkCount=[...employeeWork.values()].reduce((sum,item)=>sum+[...item.total].filter(key=>item.approved.has(key)).length,0);
      const pendingWorkCount=[...employeeWork.values()].reduce((sum,item)=>sum+[...item.total].filter(key=>{const status=latestReviews.get(item.person.id+'|'+key)?.review_status;return !status||status==='needs_correction';}).length,0);
      const workDocumentationPercent=registeredWorkCount?Math.round(approvedWorkCount/registeredWorkCount*100):0;
      const employeeColors=['#27865b','#3978b8','#a66a28','#8a60b5','#c34e65','#168b91','#6d7e31','#b45c9b'];
      const employeeBreakdown=[...employeeWork.values()].map(({person,total,approved},i)=>({name:person.full_name||'موظف',color:employeeColors[i%employeeColors.length],total:total.size,approved:[...total].filter(key=>approved.has(key)).length,percent:total.size?Math.round([...total].filter(key=>approved.has(key)).length/total.size*100):0}));
      const employeeSegments=[];let employeeOffset=0;
      const segmentTotal=employeeBreakdown.reduce((sum,item)=>sum+(item.total||1),0);
      employeeBreakdown.forEach(item=>{const size=(item.total||1)/Math.max(1,segmentTotal)*100;employeeSegments.push(item.color+' '+employeeOffset.toFixed(2)+'% '+(employeeOffset+size).toFixed(2)+'%');employeeOffset+=size;});
      const employeeRingBackground=employeeSegments.length?'conic-gradient('+employeeSegments.join(',')+')':'conic-gradient(#d8e5dc 0 100%)';
      const employeeLegend=employeeBreakdown.length?employeeBreakdown.map(item=>'<span class="manager-employee-meter-item" title="'+esc(item.name)+'"><i style="--employee-meter-color:'+item.color+'"></i><b>'+esc(item.name)+'</b><small>'+item.percent+'%</small></span>').join(''):'<span class="manager-employee-meter-empty">لا يوجد موظفون</span>';
      const openReports=reports.data||[];
      const now=Date.now(),threshold=48*60*60*1000;
      const overdue=openReports.filter(r=>Number.isFinite(Date.parse(r.created_at))&&now-Date.parse(r.created_at)>=threshold);
      const recoveryCount=(recovery.data||[]).length;
      const registrationCount=registrations.count||0;
      const reportCard=openReports.length?
        '<button type="button" class="manager-priority-card '+(overdue.length?'is-overdue':'')+'" data-priority-tab="reports">'+
        '<span class="manager-priority-icon">'+(overdue.length?'!':'•')+'</span>'+
        '<span class="manager-priority-copy"><b>بلاغات تحتاج متابعة</b><small>'+openReports.length+' مفتوحة'+(overdue.length?' · '+overdue.length+' متأخرة لأكثر من 48 ساعة':' · لا توجد بلاغات تجاوزت 48 ساعة')+'</small></span>'+
        '<span class="manager-priority-count">'+(overdue.length||openReports.length)+'</span></button>':'';
      const recoveryCard=recoveryCount?
        '<button type="button" class="manager-priority-card" data-priority-tab="recovery"><span class="manager-priority-icon">•</span><span class="manager-priority-copy"><b>طلبات استعادة كلمة المرور</b><small>طلبات تنتظر الإجراء من المسؤول المختص.</small></span><span class="manager-priority-count">'+recoveryCount+'</span></button>':'';
      const registrationCard=registrationCount?
        '<button type="button" class="manager-priority-card" data-priority-tab="requests"><span class="manager-priority-icon">•</span><span class="manager-priority-copy"><b>طلبات تسجيل الموظفين</b><small>طلبات تنتظر مراجعة مسؤول التمريض.</small></span><span class="manager-priority-count">'+registrationCount+'</span></button>':'';
      const pendingWorkCard=pendingWorkCount?
        '<button type="button" class="manager-priority-card" data-priority-tab="employees"><span class="manager-priority-icon">◷</span><span class="manager-priority-copy"><b>أعمال تحتاج إلى مراجعة</b><small>أعمال الموظفين المسجلة التي لم تُعتمد بعد.</small></span><span class="manager-priority-count">'+pendingWorkCount+'</span></button>':'';
      const total=(openReports.length?1:0)+(recoveryCount?1:0)+(registrationCount?1:0)+(pendingWorkCount?1:0);
      target.innerHTML='<div class="manager-priorities-head"><div><h3>أعمال غير منجزة</h3><p>الأعمال المسجلة التي لم تحصل على اعتماد مسؤول التمريض، مع بقية المتابعات.</p></div><span class="manager-priority-total">'+total+'</span></div>'+
        (total?'<div class="manager-priorities-list">'+reportCard+recoveryCard+registrationCard+pendingWorkCard+'</div>':'<p class="manager-priorities-clear">لا توجد أمور معلقة تحتاج تدخلك حالياً.</p>')+
        '<p class="manager-priority-note">يُصنّف البلاغ متأخراً بعد مرور 48 ساعة من وقت إرساله ما دام غير مغلق.</p>'+
        '<section class="manager-work-meter" aria-label="مؤشرات اعتماد أعمال كل موظف"><div class="manager-work-meter-copy"><b>اعتماد أعمال الموظفين</b><div class="manager-employee-meter-legend">'+employeeLegend+'</div></div><div class="manager-work-meter-3d manager-work-meter-3d-staff" style="--work-progress:'+workDocumentationPercent+'%;--employee-ring:'+employeeRingBackground+'"><div class="manager-work-meter-core"><strong>'+employeeBreakdown.length+'</strong><small>موظف</small></div></div></section>';
      target.classList.toggle('has-unfinished',pendingWorkCount>0);
      target.querySelectorAll('[data-priority-tab]').forEach(b=>b.onclick=()=>centerAdminTab(b.dataset.priorityTab));
    }catch(err){
      target.innerHTML=notice('تعذر تحميل الأولويات: '+(err.message||'تحقق من الاتصال والصلاحيات.'));
    }
  }

  async function centerAdminTab(tab){
    const target=$('managerWorkspace');if(!target)return;
    document.querySelectorAll('[data-manager-tab]').forEach(b=>b.classList.toggle('active',b.dataset.managerTab===tab));
    target.innerHTML=notice('جارٍ تحميل القسم...');
    try{
      if(tab==='overview'){
        target.innerHTML='<div class="manager-overview-hint"><span aria-hidden="true">✓</span><span>اختر قسماً من الشريط أعلاه، وستظهر تفاصيله هنا.</span></div>';
        target.querySelectorAll('[data-manager-tab]').forEach(b=>b.onclick=()=>centerAdminTab(b.dataset.managerTab));
      }else if(tab==='employees'){
        const {data,error}=await db.from('employees').select('id,full_name,employee_number,email,job_title,role,is_active,center_id').eq('center_id',employee.center_id).eq('role','employee').order('full_name');
        if(error)throw error;
        const ids=(data||[]).map(x=>x.id);
        const [daily,coverage,ster,external,initiatives,reviews]=await Promise.all([
          ids.length?db.from('daily_tasks').select('employee_id,id,task_date,room_preparation_count,cotton_quantity,gauze_quantity,additional_work,notes').in('employee_id',ids):Promise.resolve({data:[],error:null}),
          ids.length?db.from('coverage_records').select('employee_id,id,coverage_date,coverage_type,patients_range,patients_count,start_time,end_time,notes').in('employee_id',ids):Promise.resolve({data:[],error:null}),
          ids.length?db.from('sterilization_log').select('employee_id,batch_id,item_name,quantity,sterilization_date').in('employee_id',ids):Promise.resolve({data:[],error:null}),
          ids.length?db.from('external_tasks').select('employee_id,id,task_title,task_date,destination,task_description,notes').in('employee_id',ids):Promise.resolve({data:[],error:null}),
          ids.length?db.from('center_initiatives').select('created_by,id,title,description,initiative_date').in('created_by',ids):Promise.resolve({data:[],error:null}),
          ids.length?db.from('employee_work_reviews').select('employee_id,work_type,work_id').in('employee_id',ids):Promise.resolve({data:[],error:null})
        ]);
        for(const result of [daily,coverage,ster,external,initiatives,reviews])if(result.error)throw result.error;
        const counts={},workKeys={},reviewedKeys={};
        ids.forEach(id=>{counts[id]={daily:0,coverage:0,ster:new Set(),external:0,initiatives:0,pending:0};workKeys[id]=new Set();reviewedKeys[id]=new Set();});
        (daily.data||[]).forEach(x=>{if(counts[x.employee_id]){counts[x.employee_id].daily++;workKeys[x.employee_id].add('daily_task:'+x.id);}});
        (coverage.data||[]).forEach(x=>{if(counts[x.employee_id]){counts[x.employee_id].coverage++;workKeys[x.employee_id].add('coverage_record:'+x.id);}});
        (ster.data||[]).forEach(x=>{if(counts[x.employee_id]&&x.batch_id){counts[x.employee_id].ster.add(x.batch_id);workKeys[x.employee_id].add('sterilization_batch:'+x.batch_id);}});
        (external.data||[]).forEach(x=>{if(counts[x.employee_id]){counts[x.employee_id].external++;workKeys[x.employee_id].add('external_task:'+x.id);}});
        (initiatives.data||[]).forEach(x=>{if(counts[x.created_by]){counts[x.created_by].initiatives++;workKeys[x.created_by].add('center_initiative:'+x.id);}});
        (reviews.data||[]).forEach(x=>{if(reviewedKeys[x.employee_id])reviewedKeys[x.employee_id].add(x.work_type+':'+x.work_id);});
        ids.forEach(id=>{counts[id].pending=[...workKeys[id]].filter(key=>!reviewedKeys[id].has(key)).length;});
        const staffList=data||[];
        const hasRecords=p=>counts[p.id].daily+counts[p.id].coverage+counts[p.id].ster.size+counts[p.id].external+counts[p.id].initiatives>0;
        const withRecords=staffList.filter(hasRecords).length;
        const staffById=Object.fromEntries(staffList.map(p=>[p.id,p]));
        const pendingItems=[];
        const pushPending=(owner,type,id,title,date,detail)=>{
          if(!owner||!staffById[owner]||(reviewedKeys[owner]||new Set()).has(type+':'+id))return;
          pendingItems.push({owner,type,id,title,date,detail});
        };
        (daily.data||[]).forEach(r=>pushPending(r.employee_id,'daily_task',r.id,'عمل يومي',r.task_date,[Number(r.room_preparation_count||0)+' غرف',Number(r.cotton_quantity||0)+' قطن',Number(r.gauze_quantity||0)+' شاش',r.additional_work,r.notes].filter(Boolean).join(' · ')));
        (coverage.data||[]).forEach(r=>pushPending(r.employee_id,'coverage_record',r.id,'غرفة المعاينة',r.coverage_date,[(r.coverage_type==='assistance'?'مساعدة':'تغطية'),coveragePatientsText(r.patients_range,r.patients_count),coveragePercentText(r.patients_range,r.patients_count),String(r.start_time||'').slice(0,5)+'–'+String(r.end_time||'').slice(0,5),r.notes].filter(Boolean).join(' · ')));
        const globalBatches=new Map();(ster.data||[]).forEach(r=>{if(!r.batch_id)return;if(!globalBatches.has(r.batch_id))globalBatches.set(r.batch_id,[]);globalBatches.get(r.batch_id).push(r);});
        globalBatches.forEach((items,batchId)=>{const r=items[0];pushPending(r.employee_id,'sterilization_batch',batchId,'دورة تعقيم',r.sterilization_date,items.map(x=>x.item_name+' · '+Number(x.quantity)+' قطعة').join('، '));});
        (external.data||[]).forEach(r=>pushPending(r.employee_id,'external_task',r.id,'مهمة خارجية',r.task_date,[r.task_title,r.destination,r.task_description,r.notes].filter(Boolean).join(' · ')));
        (initiatives.data||[]).forEach(r=>pushPending(r.created_by,'center_initiative',r.id,'مبادرة أو إنجاز',r.initiative_date,[r.title,r.description].filter(Boolean).join(' · ')));
        pendingItems.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));

        target.innerHTML='<div class="manager-directory-heading"><div><h3>دليل الموظف</h3><p>ابحث بالاسم أو الرقم، وافتح الملف لمراجعة الأعمال واتخاذ الإجراء بسرعة.</p></div><span class="manager-directory-total">'+staffList.length+' موظف</span></div>'+

          '<button type="button" class="manager-global-pending-toggle" id="managerGlobalPendingToggle" aria-expanded="false"><span>بانتظار المراجعة</span><b>'+pendingItems.length+'</b><small>عرض جميع الأعمال المعلقة من كل الموظفين</small></button><section id="managerGlobalPending" class="manager-global-pending" hidden><div class="manager-global-pending-head"><b>كل الأعمال التي تحتاج للمراجعة</b><span>'+pendingItems.length+' عمل</span></div>'+(pendingItems.length?pendingItems.map(item=>'<button type="button" class="manager-global-pending-item" data-pending-owner="'+item.owner+'"><span class="manager-global-pending-type">'+esc(item.title)+'</span><b>'+esc(staffById[item.owner]?.full_name||'موظف')+'</b><small>'+esc(item.date||'—')+'</small><p>'+esc(item.detail||'لا توجد تفاصيل إضافية')+'</p></button>').join(''):notice('لا توجد أعمال بانتظار المراجعة حالياً.'))+'</section>'+
          '<div class="manager-directory-tools"><label class="manager-directory-search"><span aria-hidden="true">⌕</span><input id="managerEmployeeSearch" type="search" placeholder="ابحث بالاسم أو الرقم الوظيفي أو المسمى" autocomplete="off"></label>'+
          '<div class="manager-directory-filters" role="group" aria-label="تصفية الموظف"><button type="button" class="active" data-employee-filter="all" aria-pressed="true">الكل ('+staffList.length+')</button><button type="button" data-employee-filter="pending" aria-pressed="false">بانتظار المراجعة ('+staffList.filter(p=>counts[p.id].pending>0).length+')</button><button type="button" data-employee-filter="records" aria-pressed="false">لديهم سجلات ('+withRecords+')</button><button type="button" data-employee-filter="empty" aria-pressed="false">بلا سجلات ('+(staffList.length-withRecords)+')</button></div></div>'+
          '<p id="managerEmployeeResults" class="manager-directory-results">عرض '+staffList.length+' من '+staffList.length+' موظف</p>'+
          '<div class="manager-employee-list">'+(staffList.length?staffList.map(p=>'<button type="button" class="manager-employee-card" data-open-employee="'+p.id+'" data-has-records="'+(hasRecords(p)?'true':'false')+'" data-pending-review="'+(counts[p.id].pending>0?'true':'false')+'" data-search="'+esc([p.full_name,p.employee_number,p.job_title].filter(Boolean).join(' ').toLowerCase())+'"><span class="manager-avatar">♙</span><span class="manager-employee-info"><b>'+esc(p.full_name)+'</b><small>'+esc(p.job_title||'موظف')+' · '+esc(p.employee_number||'—')+'</small><small>'+Number(counts[p.id].daily)+' أعمال يومية · '+Number(counts[p.id].coverage)+' تغطيات · '+counts[p.id].ster.size+' دورات تعقيم</small></span><span class="manager-employee-status '+(p.is_active?'is-active':'is-inactive')+'">'+(p.is_active?'نشط':'غير نشط')+'</span><span class="manager-card-arrow">‹</span></button>').join(''):notice('لا يوجد موظفون مسجلون في هذا المركز.'))+'</div>'+
          '<p id="managerEmployeeEmpty" class="manager-directory-empty" hidden>لا توجد نتائج تطابق البحث أو التصفية.</p>';
        let employeeFilter='all';
        const filterEmployees=()=>{
          const q=($('managerEmployeeSearch')?.value||'').trim().toLocaleLowerCase('ar');
          let visible=0;
          target.querySelectorAll('[data-open-employee]').forEach(card=>{
            const matchesQuery=(card.dataset.search||'').includes(q);
            const matchesFilter=employeeFilter==='all'||(employeeFilter==='pending'?card.dataset.pendingReview==='true':employeeFilter==='records'?card.dataset.hasRecords==='true':card.dataset.hasRecords==='false');
            card.hidden=!(matchesQuery&&matchesFilter);if(!card.hidden)visible++;
          });
          const results=$('managerEmployeeResults');if(results)results.textContent='عرض '+visible+' من '+staffList.length+' موظف';
          const empty=$('managerEmployeeEmpty');if(empty)empty.hidden=visible!==0;
        };
        $('managerEmployeeSearch')?.addEventListener('input',filterEmployees);
        const globalToggle=$('managerGlobalPendingToggle'),globalPanel=$('managerGlobalPending');
        if(globalToggle&&globalPanel)globalToggle.onclick=()=>{const opening=globalPanel.hidden;globalPanel.hidden=!opening;globalToggle.setAttribute('aria-expanded',String(opening));};
        target.querySelectorAll('[data-pending-owner]').forEach(card=>card.onclick=()=>centerAdminEmployeeDetail(card.dataset.pendingOwner));

        target.querySelectorAll('[data-employee-filter]').forEach(button=>button.onclick=()=>{
          employeeFilter=button.dataset.employeeFilter;
          target.querySelectorAll('[data-employee-filter]').forEach(item=>{const selected=item===button;item.classList.toggle('active',selected);item.setAttribute('aria-pressed',String(selected));});
          filterEmployees();
        });
        target.querySelectorAll('[data-open-employee]').forEach(b=>b.onclick=()=>centerAdminEmployeeDetail(b.dataset.openEmployee));
      }else if(tab==='reports'){
        await centerAdminReports();
      }else if(tab==='recovery'){
        await centerAdminRecovery();
      }else if(tab==='messages'){
        await centerAdminMessages();
      }else if(tab==='manager-report'){
        await centerAdminPerformanceReport();
      }else if(tab==='requests'){
        const {data,error}=await db.from('registration_requests')
          .select('id,full_name,email,contact_email,employee_number,requested_center_name,created_at,phone')
          .eq('request_type','employee').eq('center_id',employee.center_id).eq('status','pending')
          .order('created_at',{ascending:true});
        if(error)throw error;
        target.innerHTML=(data||[]).length?(data||[]).map(r=>
          '<article class="record"><b>'+esc(r.full_name)+'</b>'+
          '<small>'+esc(r.employee_number||'—')+' · '+esc(r.contact_email||'لم يُضف بريداً')+'</small>'+
          '<small>تاريخ الطلب: '+new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
          '<div class="admin-request" data-center-registration="'+r.id+'">'+
          '<input class="center-registration-note" placeholder="ملاحظة للمراجعة (اختياري)">'+
          '<div class="inline-actions"><button class="primary small-btn" data-center-registration-approve="'+r.id+'">اعتماد</button>'+
          '<button class="outline small-btn" data-center-registration-reject="'+r.id+'">رفض</button></div></div></article>'
        ).join(''):notice('لا توجد طلبات تسجيل معلقة لهذا المركز.');
        target.querySelectorAll('[data-center-registration-approve],[data-center-registration-reject]').forEach(b=>b.onclick=async()=>{
          const id=b.dataset.centerRegistrationApprove||b.dataset.centerRegistrationReject;
          const approve=!!b.dataset.centerRegistrationApprove;
          const wrap=b.closest('[data-center-registration]'),note=wrap.querySelector('.center-registration-note').value.trim()||null;
          if(approve&&!confirm('هل راجعت بيانات الموظف وتريد اعتماد طلب التسجيل؟'))return;
          b.disabled=true;
          try{
            const {error}=await db.rpc('mudamid_review_registration',{p_request_id:id,p_decision:approve?'approved':'rejected',p_note:note});
            if(error)throw error;
            await centerAdminTab('requests');
          }catch(err){alert(err.message||'تعذر مراجعة طلب التسجيل.');b.disabled=false;}
        });
      }
    }catch(err){target.innerHTML=notice('تعذر تحميل القسم: '+(err.message||'تحقق من صلاحيات الحساب.'));}
  }

  async function centerAdminReports(){
    const target=$('managerWorkspace');
    const {data,error}=await db.from('incident_reports').select('id,title,description,category,status,created_at,closing_reason,closed_by,closed_at,image_path,reporter_employee_id').eq('center_id',employee.center_id).order('created_at',{ascending:false}).limit(150);
    if(error)throw error;
    const reports=data||[],openReports=reports.filter(r=>r.status!=='closed'),closedReports=reports.filter(r=>r.status==='closed');
    const ids=[...new Set(reports.flatMap(x=>[x.reporter_employee_id,x.closed_by]).filter(Boolean))];
    const people=ids.length?await db.from('employees').select('id,full_name').in('id',ids):{data:[],error:null};
    if(people.error)throw people.error;
    const names=Object.fromEntries((people.data||[]).map(x=>[x.id,x.full_name]));
    const reportIds=reports.map(x=>x.id);
    const updateResult=reportIds.length?await db.from('incident_report_updates').select('id,report_id,body,created_at,author_employee_id').in('report_id',reportIds).order('created_at'):{data:[],error:null};
    if(updateResult.error)throw updateResult.error;
    const authorIds=[...new Set((updateResult.data||[]).map(x=>x.author_employee_id).filter(Boolean))];
    const authors=authorIds.length?await db.from('employees').select('id,full_name').in('id',authorIds):{data:[],error:null};
    if(authors.error)throw authors.error;
    const authorNames=Object.fromEntries((authors.data||[]).map(x=>[x.id,x.full_name]));
    const closurePresets=[
      ['تم إصلاح العطل','تم إصلاح العطل'],
      ['تم توفير المستلزمات المطلوبة','تم توفير المستلزمات المطلوبة'],
      ['تمت معالجة المشكلة','تمت معالجة المشكلة'],
      ['تم اتخاذ الإجراء اللازم','تم اتخاذ الإجراء اللازم'],
      ['تم حل المشكلة بعد المتابعة','تم حل المشكلة بعد المتابعة'],
      ['__custom__','سبب آخر (اكتب التفاصيل)']
    ];
    const defaultPreset=category=>category==='equipment'?'تم إصلاح العطل':category==='supplies'?'تم توفير المستلزمات المطلوبة':category==='facility'?'تمت معالجة المشكلة':'تم اتخاذ الإجراء اللازم';
    const closureOptions=(category,id)=>'<select id="mgr-report-template-'+id+'" aria-label="سبب الإغلاق">'+closurePresets.map(([value,label])=>'<option value="'+esc(value)+'" '+(value===defaultPreset(category)?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
    const updatesByReport={};
    for(const update of updateResult.data||[]){(updatesByReport[update.report_id] ||= []).push(update);}
    const updateHtml=r=>(updatesByReport[r.id]||[]).map(x=>'<p class="small-note">'+esc(x.body)+' · '+esc(authorNames[x.author_employee_id]||'موظف')+' · '+new Date(x.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</p>').join('');
    const openCards=openReports.map(r=>'<article class="record manager-report-card">'+
      '<div class="manager-report-title"><b>'+esc(r.title)+'</b><span class="status '+(r.status==='closed'?'status-closed':'status-open')+'">'+({'new':'جديد','in_progress':'قيد المعالجة'}[r.status]||r.status)+'</span></div>'+
      '<small>المبلّغ: '+esc(names[r.reporter_employee_id]||'موظف')+' · '+new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
      '<p>'+esc(r.description)+'</p><div id="manager-report-photo-'+r.id+'"></div>'+
      '<div class="manager-report-actions">'+
      '<label for="mgr-report-status-'+r.id+'">حالة البلاغ</label><select id="mgr-report-status-'+r.id+'"><option value="new" '+(r.status==='new'?'selected':'')+'>جديد</option><option value="in_progress" '+(r.status==='in_progress'?'selected':'')+'>قيد المعالجة</option><option value="closed">تم الإغلاق</option></select>'+
      '<div class="manager-close-fields" id="mgr-report-close-fields-'+r.id+'" hidden><label for="mgr-report-template-'+r.id+'">سبب الإغلاق</label>'+closureOptions(r.category,r.id)+'<input id="mgr-report-reason-'+r.id+'" placeholder="توضيح إضافي (اختياري)" maxlength="500"></div>'+
      '<button class="primary small-btn" data-manager-save-report="'+r.id+'">حفظ التحديث</button>'+
      '<div class="inline-actions"><input id="mgr-report-comment-'+r.id+'" placeholder="إضافة متابعة أو رد"><button class="outline small-btn" data-manager-comment="'+r.id+'">إرسال</button></div></div>'+
      '<div id="mgr-report-updates-'+r.id+'">'+updateHtml(r)+'</div></article>').join('');
    const closedCards=closedReports.map(r=>'<article class="record manager-report-card manager-closed-card"><div class="manager-report-title"><b>'+esc(r.title)+'</b><span class="status status-closed">مغلق</span></div>'+
      '<small>تاريخ البلاغ: '+new Date(r.created_at).toLocaleDateString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
      '<p>'+esc(r.closing_reason||'لم يُسجل سبب الإغلاق')+'</p>'+
      '<small>أغلقه: '+esc(names[r.closed_by]||'مسؤول غير محدد')+' · '+(r.closed_at?new Date(r.closed_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}):'وقت الإغلاق غير متاح')+'</small></article>').join('');
    target.innerHTML='<div class="manager-report-heading"><div><h3>البلاغات المفتوحة</h3><p class="small-note">اعرض البلاغ، حدّث حالته، أو أغلقه بخطوة واحدة.</p></div><span class="manager-report-count">'+openReports.length+'</span></div>'+
      (openCards||notice('لا توجد بلاغات مفتوحة. أحسنت، لا توجد متابعة معلقة حالياً.'))+
      '<details class="manager-closed-reports"><summary>سجل البلاغات المغلقة <span>'+closedReports.length+'</span></summary><div class="manager-closed-list">'+(closedCards||notice('لا توجد بلاغات مغلقة بعد.'))+'</div></details>';
    for(const r of openReports){
      if(r.image_path){const signed=await db.storage.from('mudamid-files').createSignedUrl(r.image_path,600);if(signed.data?.signedUrl&&$('manager-report-photo-'+r.id))$('manager-report-photo-'+r.id).innerHTML='<a class="manager-photo" href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="صورة البلاغ"></a>';}
    }
    target.querySelectorAll('[id^="mgr-report-status-"]').forEach(select=>{
      const id=select.id.replace('mgr-report-status-',''),fields=$('mgr-report-close-fields-'+id),button=target.querySelector('[data-manager-save-report="'+id+'"]');
      const sync=()=>{fields.hidden=select.value!=='closed';button.textContent=select.value==='closed'?'تأكيد الإغلاق':'حفظ التحديث';};
      select.addEventListener('change',sync);sync();
    });
    target.querySelectorAll('[data-manager-save-report]').forEach(b=>b.onclick=async()=>{
      const id=b.dataset.managerSaveReport,status=$('mgr-report-status-'+id).value;
      const preset=$('mgr-report-template-'+id)?.value||'';
      const extra=$('mgr-report-reason-'+id)?.value.trim()||'';
      const reason=status==='closed'?(preset==='__custom__'?extra:[preset,extra].filter(Boolean).join(' — ')):'';
      if(status==='closed'&&reason.trim().length<3){alert('اكتب سبب الإغلاق أو اختر رداً جاهزاً.');return;}
      if(status==='closed'&&!confirm('تأكيد إغلاق البلاغ؟ سيُحفظ سبب الإغلاق واسمك وتاريخ الإغلاق.'))return;
      b.disabled=true;
      try{const {error}=await db.rpc('mudamid_update_incident_report_status',{p_report_id:id,p_status:status,p_closing_reason:status==='closed'?reason:null});if(error)throw error;await centerAdminTab('reports');await refreshCenterAdminMetrics();}
      catch(err){alert(err.message||'تعذر حفظ حالة البلاغ.');b.disabled=false;}
    });
    target.querySelectorAll('[data-manager-comment]').forEach(b=>b.onclick=async()=>{
      const id=b.dataset.managerComment,body=$('mgr-report-comment-'+id).value.trim();if(!body)return;
      b.disabled=true;try{const {error}=await db.from('incident_report_updates').insert({report_id:id,author_employee_id:employee.id,update_type:'comment',body});if(error)throw error;await centerAdminTab('reports');}
      catch(err){alert(err.message||'تعذر إرسال المتابعة.');b.disabled=false;}
    });
  }

  async function centerAdminRecovery(){
    const target=$('managerWorkspace');
    const requestResult=await db.rpc('mudamid_list_center_password_recovery_requests');
    if(requestResult.error)throw requestResult.error;
    const eventResult=await db.from('password_recovery_events')
      .select('id,request_id,employee_id,actor_employee_id,event_type,created_at,details')
      .order('created_at',{ascending:false}).limit(50);
    if(eventResult.error)throw eventResult.error;
    const requests=requestResult.data||[],events=eventResult.data||[];
    const ids=[...new Set(events.flatMap(x=>[x.employee_id,x.actor_employee_id]).filter(Boolean))];
    const people=ids.length?await db.from('employees').select('id,full_name').in('id',ids):{data:[],error:null};
    if(people.error)throw people.error;
    const names=Object.fromEntries((people.data||[]).map(x=>[x.id,x.full_name]));
    const requestCards=requests.map(r=>{
      const confirmed=r.request_status==='confirmed';
      return '<article class="record"><b>'+esc(r.employee_name)+'</b>'+
        '<small>'+esc(r.employee_number||'—')+' · '+esc(r.employee_username||'—')+'</small>'+
        '<small>'+esc(r.center_name||'')+' · '+new Date(r.requested_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
        (confirmed?'<div class="inline-actions"><button class="primary small-btn" data-manager-issue="'+r.request_id+'">التحقق من الهوية وإصدار الرمز</button></div>':'<p class="small-note">بانتظار تأكيد الموظف للطلب. لا يمكن إصدار الرمز بعد.</p>')+
        '<button class="outline small-btn" data-manager-reject="'+r.request_id+'">رفض الطلب</button></article>';
    }).join('');
    const eventCards=events.map(ev=>{
      const label=({requested:'طلب جديد',employee_confirmed:'تأكيد الموظف',code_issued:'إصدار رمز',rejected:'رفض الطلب',code_failed:'محاولة غير صحيحة',password_changed:'تغيير كلمة المرور',code_expired:'انتهاء الرمز'})[ev.event_type]||ev.event_type;
      const actor=ev.actor_employee_id?' · المسؤول: '+esc(names[ev.actor_employee_id]||'مسؤول'):'';
      const reason=ev.details?.reason?'<p>'+esc(ev.details.reason)+'</p>':'';
      return '<article class="record"><b>'+esc(label)+'</b><small>الموظف: '+esc(names[ev.employee_id]||'موظف')+actor+'</small>'+
        '<small>'+new Date(ev.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+reason+'</article>';
    }).join('');
    target.innerHTML='<h3>طلبات استرجاع كلمة المرور</h3>'+
      '<p class="small-note">فتح الطلب لا يخفي العداد. ينتهي الطلب بعد إصدار الرمز أو رفضه، مع ضرورة التحقق من هوية الموظف.</p>'+
      (requestCards||notice('لا توجد طلبات استعادة نشطة.'))+
      '<h3>سجل إجراءات الاستعادة</h3>'+(eventCards||notice('لا توجد إجراءات سابقة.'));
    target.querySelectorAll('[data-manager-issue]').forEach(b=>b.onclick=async()=>{
      if(!confirm('هل تحققت شخصياً من هوية الموظف؟ لا يكفي تأكيد الموظف داخل التطبيق وحده.'))return;
      b.disabled=true;
      try{
        const {data,error}=await db.rpc('mudamid_issue_password_recovery_code',{p_request_id:b.dataset.managerIssue,p_identity_verified:true});
        if(error)throw error;
        const issued=Array.isArray(data)?data[0]:data;
        if(!issued?.recovery_code)throw new Error('لم يتم استلام رمز الاستعادة.');
        await centerAdminRecovery();
        const box=document.createElement('div');box.className='notice recovery-code-result';
        box.innerHTML='<b>رمز الاستعادة — يظهر مرة واحدة فقط</b><p class="recovery-code-value" dir="ltr">'+esc(issued.recovery_code)+'</p>'+
          '<small>ينتهي: '+new Date(issued.expires_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
          '<button id="managerCopyRecovery" class="outline small-btn" type="button">نسخ الرمز</button>';
        $('managerWorkspace').insertBefore(box,$('managerWorkspace').firstChild);
        $('managerCopyRecovery').onclick=async()=>{
          try{await navigator.clipboard.writeText(issued.recovery_code);alert('تم نسخ الرمز.');}
          catch(e){window.prompt('انسخ الرمز:',issued.recovery_code);}
        };
        await refreshCenterAdminMetrics();
      }catch(err){alert(err.message||'تعذر إصدار الرمز.');b.disabled=false;}
    });
    target.querySelectorAll('[data-manager-reject]').forEach(b=>b.onclick=async()=>{
      const reason=prompt('اكتب سبب رفض الطلب:');
      if(!reason||reason.trim().length<3)return;
      b.disabled=true;
      try{
        const {error}=await db.rpc('mudamid_reject_password_recovery_request',{p_request_id:b.dataset.managerReject,p_reason:reason.trim()});
        if(error)throw error;
        await centerAdminRecovery();await refreshCenterAdminMetrics();
      }catch(err){alert(err.message||'تعذر رفض الطلب.');b.disabled=false;}
    });
  }

  async function centerAdminMessages(){
    const target=$('managerWorkspace');
    const {data:staff,error:staffError}=await db.from('employees').select('id,full_name,employee_number').eq('center_id',employee.center_id).eq('role','employee').eq('is_active',true).order('full_name');
    if(staffError)throw staffError;
    const templates=[
      {key:'thanks',title:'شكراً لجهودكم',body:'نشكركم على جهودكم المخلصة وعطائكم المستمر في خدمة المرضى والارتقاء بمستوى العمل في المركز الصحي. نقدر إنجازاتكم ونتمنى لكم دوام التوفيق.'},
      {key:'quality',title:'تذكير بالجودة',body:'نذكّركم بأهمية الالتزام بمعايير الجودة والسلامة الصحية، وتوثيق الأعمال بدقة وإرفاق الصور الواضحة عند الحاجة. شكراً لتعاونكم.'},
      {key:'documentation',title:'تذكير بالتوثيق',body:'يرجى الحرص على تسجيل الأعمال المنجزة بدقة وفي وقتها، وإضافة المرفقات اللازمة حتى تكون السجلات واضحة وتحفظ جهود الجميع.'},
      {key:'team',title:'رسالة للفريق',body:'شكراً لكل فرد في هذا الفريق. تعاونكم واحترامكم لبعضكم أساس نجاح المركز وجودة الخدمة المقدمة للمراجعين.'}
    ];
    target.innerHTML='<h3>إرسال رسالة للموظفين</h3><form id="managerMessageForm" class="data-form"><label for="managerMessageRecipient">المستلم</label><select id="managerMessageRecipient"><option value="">جميع موظفي المركز</option>'+(staff||[]).map(p=>'<option value="'+p.id+'">'+esc(p.full_name)+' — '+esc(p.employee_number||'')+'</option>').join('')+'</select><label for="managerMessageTemplate">رسالة جاهزة (اختياري)</label><select id="managerMessageTemplate"><option value="">كتابة رسالة يدوية</option>'+templates.map(t=>'<option value="'+t.key+'">'+esc(t.title)+'</option>').join('')+'</select>'+formField('عنوان الرسالة','managerMessageTitle','text','maxlength="120" required')+textArea('نص الرسالة','managerMessageBody','maxlength="1200" required')+'<button class="primary" type="submit">إرسال الرسالة</button><p id="managerMessageStatus" class="hint"></p></form><h3>سجل الرسائل المرسلة</h3><div id="managerMessageHistory">'+notice('جارٍ تحميل الرسائل...')+'</div>';
    $('managerMessageTemplate').onchange=()=>{
      const t=templates.find(x=>x.key===$('managerMessageTemplate').value);if(t){$('managerMessageTitle').value=t.title;$('managerMessageBody').value=t.body;}
    };
    $('managerMessageForm').onsubmit=async e=>{
      e.preventDefault();busy(e.currentTarget,true,'جارٍ الإرسال...');
      try{
        const {error}=await db.rpc('mudamid_send_center_message',{p_recipient_employee_id:$('managerMessageRecipient').value||null,p_title:$('managerMessageTitle').value.trim(),p_body:$('managerMessageBody').value.trim(),p_template_key:$('managerMessageTemplate').value||null});
        if(error)throw error;
        message('managerMessageStatus','تم إرسال الرسالة. ستظهر للموظف عند دخوله التطبيق لمدة 10 ثوانٍ.');
        $('managerMessageForm').reset();await loadHistory();
      }catch(err){message('managerMessageStatus',err.message||'تعذر إرسال الرسالة.',true);}
      finally{busy(e.currentTarget,false);}
    };
    async function loadHistory(){
      const {data,error}=await db.from('center_messages').select('id,title,body,audience,recipient_employee_id,template_key,created_at').eq('sender_employee_id',employee.id).order('created_at',{ascending:false}).limit(50);
      if(error)throw error;
      const recipientIds=[...new Set((data||[]).map(x=>x.recipient_employee_id).filter(Boolean))];
      const recipients=recipientIds.length?await db.from('employees').select('id,full_name').in('id',recipientIds):{data:[],error:null};
      if(recipients.error)throw recipients.error;
      const recipientNames=Object.fromEntries((recipients.data||[]).map(x=>[x.id,x.full_name]));
      $('managerMessageHistory').innerHTML=(data||[]).length?(data||[]).map(m=>'<article class="record"><b>'+esc(m.title)+'</b><small>'+(m.audience==='center'?'إلى جميع الموظفين':'إلى: '+esc(recipientNames[m.recipient_employee_id]||'موظف'))+' · '+new Date(m.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small><p>'+esc(m.body)+'</p></article>').join(''):notice('لم ترسل رسائل بعد.');
    }
    await loadHistory();
  }

  async function centerAdminPerformanceReport(){
    const target=$('managerWorkspace');
    const defaultFrom=new Date(Date.now()-29*86400000).toLocaleDateString('en-CA',{timeZone:'Asia/Muscat'});
    target.innerHTML='<section class="manager-report-toolbar"><h3>التقرير الإجمالي</h3><div class="two-fields date-range-fields">'+formField('من تاريخ','managerReportFrom','date','value="'+defaultFrom+'" required')+formField('إلى تاريخ','managerReportTo','date','value="'+today()+'" required')+'</div><div class="inline-actions"><button id="managerLoadReport" class="primary" type="button">تحديث</button><button id="managerPrintReport" class="outline" type="button">تحميل PDF</button><button id="managerImageReport" class="outline" type="button">حفظ صورة</button></div></section><div id="managerPerformanceRows">'+notice('جارٍ إعداد التقرير...')+'</div>';
    async function load(){
      setReportReady('managerPerformanceRows',false);
      const from=$('managerReportFrom').value,to=$('managerReportTo').value;
      if(!from||!to||from>to){$('managerPerformanceRows').innerHTML=notice('الفترة المحددة غير صحيحة.');return;}
      $('managerPerformanceRows').innerHTML=notice('جارٍ جمع الأعمال والإجراءات المسجلة...');
      const warnings=[],optional=async(label,query)=>{try{const result=await query;if(result.error){warnings.push(label+': '+result.error.message);return {data:[]};}return result;}catch(error){warnings.push(label+': '+(error.message||'تعذر التحميل'));return {data:[]};}};
      const rangeStart=from+'T00:00:00+04:00',rangeEnd=to+'T23:59:59.999+04:00';
      const [centerResult,closed,reviews,updates,recovery,messages]=await Promise.all([
        optional('بيانات المركز',db.from('health_centers').select('center_name').eq('id',employee.center_id).maybeSingle()),
        optional('إغلاقات البلاغات',db.from('incident_report_updates').select('id,report_id,body,created_at').eq('author_employee_id',employee.id).eq('update_type','status_change').eq('new_status','closed').gte('created_at',rangeStart).lte('created_at',rangeEnd).order('created_at',{ascending:false})),
        optional('مراجعات الأعمال',db.from('employee_work_reviews').select('id,work_type,work_id,employee_id,review_status,note,created_at').eq('reviewer_employee_id',employee.id).gte('created_at',rangeStart).lte('created_at',rangeEnd).order('created_at',{ascending:false})),
        optional('متابعات البلاغات',db.from('incident_report_updates').select('id,report_id,body,created_at').eq('author_employee_id',employee.id).gte('created_at',rangeStart).lte('created_at',rangeEnd).order('created_at',{ascending:false})),
        optional('طلبات الاستعادة',db.from('password_recovery_events').select('id,event_type,employee_id,created_at').eq('actor_employee_id',employee.id).in('event_type',['code_issued','rejected']).gte('created_at',rangeStart).lte('created_at',rangeEnd).order('created_at',{ascending:false})),
        optional('الرسائل الإدارية',db.from('center_messages').select('id,title,audience,created_at').eq('sender_employee_id',employee.id).gte('created_at',rangeStart).lte('created_at',rangeEnd).order('created_at',{ascending:false}))
      ]);
      const closedRows=closed.data||[],reviewRows=reviews.data||[],updateRows=updates.data||[],recoveryRows=recovery.data||[],messageRows=messages.data||[];
      const reviewIds=reviewRows.map(r=>r.id),reviewReplies=reviewIds.length?await optional('ردود الموظفين',db.from('employee_work_review_replies').select('id,review_id,author_employee_id,body,created_at').in('review_id',reviewIds)):{data:[]};
      const uniqueReviews=new Set(reviewRows.map(r=>r.work_type+':'+r.work_id)).size,approved=reviewRows.filter(r=>r.review_status==='approved').length,correction=reviewRows.filter(r=>r.review_status==='needs_correction').length,observation=reviewRows.filter(r=>r.review_status==='observation').length;
      const uniqueClosed=new Set(closedRows.map(r=>r.report_id)).size,replyRows=reviewReplies.data||[];
      const followUps=Math.max(0,updateRows.length-closedRows.length),total=reviewRows.length+updateRows.length+recoveryRows.length+messageRows.length;
      const fmt=n=>Number(n||0).toLocaleString('ar-OM');
      const centerName=centerResult.data?.center_name||'المركز الصحي',fullName=employee.full_name||employee.name||'مسؤول التمريض',number=employee.employee_number||'غير مسجل';
      const metrics=[['إجمالي الإجراءات',total],['مراجعات أعمال الموظفين',reviewRows.length],['البلاغات المغلقة',uniqueClosed],['متابعات البلاغات',followUps],['إجراءات استعادة الحساب',recoveryRows.length],['الرسائل الإدارية',messageRows.length]];
      const metricCards=metrics.map(x=>'<div class="manager-cv-metric"><b>'+fmt(x[1])+'</b><span>'+x[0]+'</span></div>').join('');
      const statusCards=[['مطابق',approved],['يحتاج إلى تصحيح',correction],['ملاحظات مسجلة',observation],['ردود الموظفين',replyRows.length]].map(x=>'<div class="manager-cv-status"><b>'+fmt(x[1])+'</b><span>'+x[0]+'</span></div>').join('');
      $('managerPerformanceRows').innerHTML='<article id="managerPremiumReport" class="manager-premium-report manager-cv-report" dir="rtl">'+
        '<header class="manager-premium-cover manager-cv-cover"><div class="manager-premium-brand">بصمة مضمد <span>· MUDAMID</span></div><div class="manager-cv-heading"><div><div class="manager-premium-kicker">ملف الأداء الإداري</div><h2>السيرة المهنية<br>لأعمال مسؤول التمريض</h2><p>ملخص الإنجاز والإجراءات الإدارية</p></div><div class="manager-cv-total"><b>'+fmt(total)+'</b><span>إجمالي إجراء</span></div></div><div class="manager-premium-period">الفترة: <b>'+esc(from)+'</b> — <b>'+esc(to)+'</b></div></header>'+
        '<section class="manager-premium-identity manager-cv-identity"><div><small>مسؤول التمريض</small><b>'+esc(fullName)+'</b></div><div><small>الرقم الوظيفي</small><b>'+esc(number)+'</b></div><div><small>المركز الصحي</small><b>'+esc(centerName)+'</b></div><div><small>تاريخ إصدار التقرير</small><b>'+esc(new Date().toLocaleDateString('ar-OM',{timeZone:'Asia/Muscat'}))+'</b></div></section>'+
        '<section class="manager-cv-section"><h3>ملخص الأعمال والإنجازات</h3><div class="manager-cv-metrics">'+metricCards+'</div></section>'+
        '<section class="manager-cv-section"><h3>جودة مراجعة أعمال الموظفين</h3><div class="manager-cv-statuses">'+statusCards+'</div><p class="manager-cv-note">تمت مراجعة <b>'+fmt(uniqueReviews)+'</b> عملاً مختلفاً، مع تسجيل نتائج المراجعة ومتابعة ردود الموظفين.</p></section>'+
        '<section class="manager-cv-section manager-cv-highlight"><h3>المسؤوليات المنفذة خلال الفترة</h3><p>إغلاق البلاغات ومتابعتها، مراجعة أعمال الموظفين وتوثيق الملاحظات، متابعة طلبات استعادة الحسابات، وإصدار الرسائل الإدارية للمركز.</p></section>'+
        (warnings.length?'<aside class="manager-premium-warning">تنبيه: بعض البيانات لم تُحمّل بالكامل: '+warnings.map(esc).join(' · ')+'</aside>':'')+
        '<footer class="manager-premium-footer manager-cv-footer"><b>بصمة مضمد | MUDAMID</b><span>تقرير آلي مستخرج من السجلات الإدارية المعتمدة في النظام.</span></footer></article>';
      setReportReady('managerPerformanceRows',true);
    }
    $('managerLoadReport').onclick=()=>load().catch(e=>{setReportReady('managerPerformanceRows',false);$('managerPerformanceRows').innerHTML=notice('تعذر إنشاء التقرير: '+e.message);});
    wireReportActions('managerPerformanceRows','managerPrintReport','managerImageReport','التقرير الإجمالي لأعمال مسؤول التمريض');
    await load().catch(e=>{setReportReady('managerPerformanceRows',false);$('managerPerformanceRows').innerHTML=notice('تعذر إنشاء التقرير: '+e.message);});
  }

  async function centerAdminEmployeeDetail(employeeId){
    const target=$('managerWorkspace');
    target.innerHTML=notice('جارٍ تحميل ملف الموظف وأعماله...');
    const {data:person,error:personError}=await db.from('employees').select('id,full_name,employee_number,email,contact_email,phone,job_title,hire_date,is_active,center_id').eq('id',employeeId).eq('center_id',employee.center_id).maybeSingle();
    if(personError)throw personError;if(!person)throw new Error('الموظف غير موجود ضمن مركزك.');
    const [daily,coverage,ster,external,initiatives,reviews]=await Promise.all([
      db.from('daily_tasks').select('id,task_date,room_preparation_count,cotton_quantity,gauze_quantity,additional_work,additional_work_items,attachment_paths,attachment_metadata,notes,created_at').eq('employee_id',employeeId).order('task_date',{ascending:false}).limit(1000),
      db.from('coverage_records').select('id,coverage_date,start_time,end_time,coverage_type,patients_range,patients_count,notes,attachment_paths,created_at').eq('employee_id',employeeId).eq('center_id',employee.center_id).order('coverage_date',{ascending:false}).limit(1000),
      db.from('sterilization_log').select('id,batch_id,item_name,quantity,sterilization_date,sterilization_method,result,notes,photo_path,created_at').eq('employee_id',employeeId).order('sterilization_date',{ascending:false}).limit(1000),
      db.from('external_tasks').select('id,task_title,task_date,destination,task_description,notes,attachment_path,created_at').eq('employee_id',employeeId).eq('center_id',employee.center_id).order('task_date',{ascending:false}).limit(1000),
      db.from('center_initiatives').select('id,title,description,initiative_date,status,review_note,attachment_path,created_at').eq('created_by',employeeId).eq('center_id',employee.center_id).order('initiative_date',{ascending:false}).limit(1000),
      db.from('employee_work_reviews').select('id,work_type,work_id,employee_id,reviewer_employee_id,review_status,note,created_at').eq('employee_id',employeeId).order('created_at',{ascending:false}).limit(1000)
    ]);
    for(const r of [daily,coverage,ster,external,initiatives,reviews])if(r.error)throw r.error;
    const batchIds=[...new Set((ster.data||[]).map(x=>x.batch_id).filter(Boolean))];
    const [evidenceResult,attachmentsResult]=batchIds.length?await Promise.all([
      db.from('sterilization_cycle_evidence').select('batch_id,photo_path,captured_at').in('batch_id',batchIds),
      db.from('sterilization_cycle_attachments').select('batch_id,photo_path').in('batch_id',batchIds)
    ]):[{data:[],error:null},{data:[],error:null}];
    if(evidenceResult.error)throw evidenceResult.error;if(attachmentsResult.error)throw attachmentsResult.error;
    const evidenceMap=Object.fromEntries((evidenceResult.data||[]).map(x=>[x.batch_id,x]));
    const instrumentsPhotoMap=Object.fromEntries((attachmentsResult.data||[]).map(x=>[x.batch_id,x.photo_path]));
    const reviewIds=(reviews.data||[]).map(x=>x.id);
    const replies=reviewIds.length?await db.from('employee_work_review_replies').select('id,review_id,author_employee_id,body,attachment_paths,created_at').in('review_id',reviewIds).order('created_at'):{data:[],error:null};
    if(replies.error)throw replies.error;
    const reviewers=[...new Set((reviews.data||[]).map(x=>x.reviewer_employee_id).filter(Boolean))];
    const names=reviewers.length?await db.from('employees').select('id,full_name,job_title').in('id',reviewers):{data:[],error:null};
    if(names.error)throw names.error;
    const reviewerMap=Object.fromEntries((names.data||[]).map(x=>[x.id,x]));
    const replyHtml=async reviewId=>{
      const list=(replies.data||[]).filter(x=>x.review_id===reviewId);
      let html='';
      for(const reply of list){
        html+='<div class="manager-review-reply"><b>'+esc(reply.author_employee_id===employeeId?person.full_name:(reviewerMap[reply.author_employee_id]?.full_name||'مسؤول'))+'</b><p>'+esc(reply.body)+'</p><small>'+new Date(reply.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>';
        for(const path of reply.attachment_paths||[]){const signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);if(signed.data?.signedUrl)html+='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">عرض المرفق</a>';}
        html+='</div>';
      }
      return html;
    };
    const reviewHistory=async (type,id)=>{
      const list=(reviews.data||[]).filter(x=>x.work_type===type&&x.work_id===id);
      if(!list.length)return '';
      let html='<details class="manager-review-history"><summary>المراجعات السابقة ('+list.length+')</summary><div class="manager-review-history-body">';
      for(const r of list){
        html+='<article><small>'+esc(reviewerMap[r.reviewer_employee_id]?.full_name||'مسؤول التمريض')+' · '+new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small><span class="status">'+esc(({approved:'مطابق',needs_correction:'غير مطابق',observation:'ملاحظة'}[r.review_status]||r.review_status))+'</span><p>'+esc(r.note)+'</p>'+await replyHtml(r.id)+'</article>';
      }
      return html+'</div></details>';
    };
    const attachHtml=async paths=>{
      let html='<div class="manager-attachments">';
      for(const path of paths||[]){const signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);if(signed.data?.signedUrl){const isPdf=path.toLowerCase().endsWith('.pdf');html+='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">'+(isPdf?'فتح ملف PDF':'<img src="'+esc(signed.data.signedUrl)+'" alt="مرفق العمل">')+'</a>';}}
      return html+'</div>';
    };
    const reviewForm=(type,id)=>'<form class="manager-review-form" data-review-form data-work-type="'+type+'" data-work-id="'+id+'" data-employee-id="'+employeeId+'"><label>نتيجة المراجعة</label><select class="review-status"><option value="approved">مطابق</option><option value="observation">ملاحظة</option><option value="needs_correction">غير مطابق</option></select><label>ملاحظة جاهزة (اختياري)</label><select class="review-template"><option value="">بدون ملاحظة جاهزة</option><optgroup label="مطابق"><option value="تمت مراجعة العمل والتوثيق، والبيانات مطابقة.">تمت المراجعة والبيانات مطابقة.</option><option value="تم التحقق من الكميات والتفاصيل، شكراً لجهودك.">تم التحقق من الكميات والتفاصيل.</option><option value="التوثيق واضح ومكتمل، أحسنت.">التوثيق واضح ومكتمل.</option></optgroup><optgroup label="ملاحظة"><option value="يرجى توضيح تفاصيل العمل المسجل بشكل أكبر.">يرجى توضيح تفاصيل العمل.</option><option value="يرجى التأكد من تطابق الكميات المسجلة مع المنفذ فعلياً.">يرجى التأكد من الكميات.</option><option value="يرجى إضافة وصف مختصر يوضح طبيعة العمل.">يرجى إضافة وصف مختصر للعمل.</option><option value="يرجى إرفاق صورة أو مستند داعم عند توفره.">يرجى إرفاق دليل داعم.</option><option value="يرجى تحديد وقت التنفيذ أو الفترة بشكل أوضح.">يرجى توضيح وقت التنفيذ.</option></optgroup><optgroup label="غير مطابق"><option value="الصورة المرفقة لا توضح العمل المطلوب؛ يرجى إعادة التوثيق.">الصورة لا توضح العمل.</option><option value="البيانات أو الكميات المسجلة غير متطابقة؛ يرجى تصحيحها.">البيانات أو الكميات غير متطابقة.</option><option value="المرفق غير واضح أو غير قابل للقراءة؛ يرجى استبداله.">المرفق غير واضح.</option><option value="تفاصيل العمل غير مكتملة؛ يرجى استكمال البيانات وإعادة الإرسال.">تفاصيل العمل غير مكتملة.</option></optgroup></select><label>ملاحظة كتابية (اختياري)</label><textarea class="review-note" maxlength="2000" placeholder="اكتب ملاحظة أو توضيحاً إضافياً..."></textarea><button class="primary small-btn" type="submit">حفظ المراجعة</button></form>';
    const latestReviewKeys=new Set((reviews.data||[]).map(r=>r.work_type+':'+r.work_id));
    const sectionStats=[
      {key:'daily',type:'daily_task',name:'الأعمال اليومية',icon:'▦',ids:(daily.data||[]).map(x=>x.id),count:(daily.data||[]).length},
      {key:'coverage',type:'coverage_record',name:'غرفة المعاينة',icon:'✚',ids:(coverage.data||[]).map(x=>x.id),count:(coverage.data||[]).length},
      {key:'ster',type:'sterilization_batch',name:'التعقيم',icon:'◉',ids:[...new Set((ster.data||[]).map(x=>x.batch_id).filter(Boolean))],count:new Set((ster.data||[]).map(x=>x.batch_id).filter(Boolean)).size},
      {key:'external',type:'external_task',name:'المهام الخارجية',icon:'↗',ids:(external.data||[]).map(x=>x.id),count:(external.data||[]).length},
      {key:'initiatives',type:'center_initiative',name:'المبادرات والإنجازات',icon:'✧',ids:(initiatives.data||[]).map(x=>x.id),count:(initiatives.data||[]).length}
    ];
    sectionStats.forEach(x=>x.pending=x.ids.filter(id=>!latestReviewKeys.has(x.type+':'+id)).length);
    const allCount=sectionStats.reduce((n,x)=>n+x.count,0),pendingCount=sectionStats.reduce((n,x)=>n+x.pending,0);
    let html='<button type="button" class="outline small-btn manager-back-link" id="managerBackEmployees">‹ العودة إلى الموظفين</button><section class="manager-employee-profile manager-profile-modern manager-profile-hero"><div class="manager-avatar large">♙</div><div class="manager-profile-identity"><span class="manager-profile-kicker">ملف الموظف</span><h3>'+esc(person.full_name)+'</h3><p>'+esc(person.job_title||'موظف')+' <i>·</i> الرقم الوظيفي '+esc(person.employee_number||'—')+'</p><small>'+esc(person.contact_email||'لا يوجد بريد تواصل')+'</small></div><span class="manager-profile-active '+(person.is_active?'is-active':'is-inactive')+'"><i></i>'+(person.is_active?'نشط':'غير نشط')+'</span></section><section class="manager-employee-overview manager-overview-premium"><div><span class="manager-overview-icon">▤</span><b>'+allCount+'</b><span>إجمالي الأعمال</span></div><button type="button" class="manager-overview-pending '+(pendingCount?'has-pending':'')+'" id="managerShowPending" aria-expanded="false"><span class="manager-overview-icon">◷</span><b>'+pendingCount+'</b><span>بانتظار المراجعة</span><small>عرض الأعمال المطلوبة ‹</small></button><div><span class="manager-overview-icon">✓</span><b>'+reviews.data.length+'</b><span>مراجعات محفوظة</span></div></section><section class="manager-pending-work" id="managerPendingWork" hidden></section>';
    const latestDailyReviewById=new Map();
    for(const review of reviews.data||[])if(review.work_type==='daily_task'&&!latestDailyReviewById.has(review.work_id))latestDailyReviewById.set(review.work_id,review);
    const reviewedDailyIds=new Set(latestDailyReviewById.keys());
    const pendingWork=[];
    for(const r of daily.data||[])if(!latestReviewKeys.has('daily_task:'+r.id))pendingWork.push({type:'daily_task',id:r.id,title:'عمل يومي',date:r.task_date,detail:[Number(r.room_preparation_count||0)+' غرف',Number(r.cotton_quantity||0)+' قطن',Number(r.gauze_quantity||0)+' شاش',r.additional_work||'',r.notes||''].filter(Boolean).join(' · '),paths:(r.attachment_paths||[]).filter(Boolean)});
    for(const r of coverage.data||[])if(!latestReviewKeys.has('coverage_record:'+r.id))pendingWork.push({type:'coverage_record',id:r.id,title:'غرفة المعاينة',date:r.coverage_date,detail:(r.coverage_type==='assistance'?'مساعدة':'تغطية')+' · '+coveragePatientsText(r.patients_range,r.patients_count)+' · '+String(r.start_time||'').slice(0,5)+'–'+String(r.end_time||'').slice(0,5)+(r.notes?' · '+r.notes:''),paths:r.attachment_paths||[]});
    for(const [batchId,items] of new Map([...new Set((ster.data||[]).map(x=>x.batch_id).filter(Boolean))].map(id=>[id,(ster.data||[]).filter(x=>x.batch_id===id)])))if(!latestReviewKeys.has('sterilization_batch:'+batchId)){const first=items[0],ev=evidenceMap[batchId]?.photo_path||first?.photo_path,optionalPhoto=instrumentsPhotoMap[batchId];pendingWork.push({type:'sterilization_batch',id:batchId,title:'دورة تعقيم',date:first?.sterilization_date,detail:items.map(x=>x.item_name+' · '+Number(x.quantity)+' قطعة').join('، '),paths:[ev,optionalPhoto].filter(Boolean)});}
    for(const r of external.data||[])if(!latestReviewKeys.has('external_task:'+r.id))pendingWork.push({type:'external_task',id:r.id,title:'مهمة خارجية',date:r.task_date,detail:[r.task_title,r.destination,r.task_description,r.notes].filter(Boolean).join(' · '),paths:r.attachment_path?[r.attachment_path]:[]});
    for(const r of initiatives.data||[])if(!latestReviewKeys.has('center_initiative:'+r.id))pendingWork.push({type:'center_initiative',id:r.id,title:'مبادرة أو إنجاز',date:r.initiative_date,detail:[r.title,r.description].filter(Boolean).join(' · '),paths:r.attachment_path?[r.attachment_path]:[]});
    pendingWork.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const pendingLabels={daily_task:'الأعمال اليومية',coverage_record:'غرفة المعاينة',sterilization_batch:'التعقيم',external_task:'المهام الخارجية',center_initiative:'المبادرات والإنجازات'};
    let pendingHtml='<div class="manager-pending-heading"><div><b>الأعمال التي تحتاج مراجعة</b><small>من جميع أقسام هذا الموظف</small></div><span>'+pendingWork.length+' عمل</span></div>';
    if(!pendingWork.length)pendingHtml+=notice('ممتاز! لا توجد أعمال بانتظار المراجعة.');
    for(const item of pendingWork)pendingHtml+='<article class="manager-pending-card"><div class="manager-pending-card-head"><span>'+esc(item.title)+'</span><small>'+esc(item.date||'—')+'</small></div>'+(item.detail?'<p>'+esc(item.detail)+'</p>':'')+await attachHtml(item.paths)+'<details class="manager-review-fold"><summary>مراجعة هذا العمل</summary>'+reviewForm(item.type,item.id)+'</details></article>';
    const dailyPhotoCounts=new Map();
    for(const record of daily.data||[])if(!reviewedDailyIds.has(record.id))for(const path of record.attachment_paths||[])if(path)dailyPhotoCounts.set(path,(dailyPhotoCounts.get(path)||0)+1);
    html+='<details class="manager-section-fold" data-employee-section="daily"><summary><span>الأعمال اليومية</span><span class="manager-section-count">'+daily.data.length+' سجل</span></summary><div class="manager-section-content">';
    if(!(daily.data||[]).length)html+=notice('لا توجد أعمال يومية مسجلة.');
    for(const r of daily.data||[]){
      const isDailyReviewed=reviewedDailyIds.has(r.id),storedPaths=(r.attachment_paths||[]).filter(Boolean),paths=isDailyReviewed?[]:storedPaths,uniquePaths=paths.filter(path=>dailyPhotoCounts.get(path)===1),duplicatePaths=paths.filter(path=>dailyPhotoCounts.get(path)>1);
      const evidenceNote=isDailyReviewed?'<p class="manager-evidence-status">✓ تم حفظ نتيجة المراجعة وإخفاء الصور من عرض الموظف والمسؤول.</p>':(paths.length?'<p class="manager-evidence-status">'+(duplicatePaths.length?'⚠ '+duplicatePaths.length+' صورة مكررة في سجلات أخرى · ':'✓ ')+uniquePaths.length+' صورة غير مكررة ضمن سجلات هذا الموظف. راجع محتوى الصورة عند الحاجة للتأكد من ارتباطها بالعمل.</p>':'<p class="manager-evidence-status muted">لا توجد صور مرفقة لهذا السجل.</p>');
      html+='<details class="record manager-work-record manager-daily-record"><summary><span>سجل يومي · '+esc(r.task_date)+'</span><span class="manager-record-meta">'+Number(r.room_preparation_count||0)+' غرف · '+Number(r.cotton_quantity||0)+' قطن · '+Number(r.gauze_quantity||0)+' شاش</span></summary><div class="manager-daily-body"><div class="stats-grid"><div class="stat"><b>'+Number(r.room_preparation_count||0)+'</b><small>غرف</small></div><div class="stat"><b>'+Number(r.cotton_quantity||0)+'</b><small>قطن</small></div><div class="stat"><b>'+Number(r.gauze_quantity||0)+'</b><small>شاش</small></div></div>'+(r.additional_work?'<p>'+esc(r.additional_work)+'</p>':'')+(Array.isArray(r.additional_work_items)&&r.additional_work_items.length?'<div class="daily-history-extras">'+r.additional_work_items.map(item=>'<span><b>'+esc(item.name||'عمل إضافي')+'</b>'+(item.kind==='note'||item.note?'<small>'+esc(item.note||'')+'</small>':'<strong>'+Number(item.quantity||0)+'</strong>')+'</span>').join('')+'</div>':'')+(r.notes?'<p>'+esc(r.notes)+'</p>':'')+await attachHtml(paths)+(Array.isArray(r.attachment_metadata)&&r.attachment_metadata.length?'<div class="manager-capture-times">'+r.attachment_metadata.map(meta=>meta?.captured_at?'<small>وقت التصوير: '+esc(new Date(meta.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>':'').join('')+'</div>':'')+evidenceNote+(!isDailyReviewed?'<div class="inline-actions manager-record-actions"><button type="button" class="text-button manager-delete-daily" data-manager-delete-daily="'+r.id+'">حذف السجل</button></div>':'')+await reviewHistory('daily_task',r.id)+'<details class="manager-review-fold"><summary>إضافة ملاحظة أو مراجعة</summary>'+reviewForm('daily_task',r.id)+'</details></div></details>';
    }
    html+='</div></details>';
    html+='<details class="manager-section-fold" data-employee-section="coverage"><summary><span>غرفة المعاينة</span><span class="manager-section-count">'+coverage.data.length+' سجل</span></summary><div class="manager-section-content">';
    if(!(coverage.data||[]).length)html+=notice('لا توجد سجلات تغطية.');
    for(const r of coverage.data||[]){
      html+='<article class="record manager-work-record"><b>'+esc(r.coverage_date)+' · '+(r.coverage_type==='assistance'?'مساعدة':'تغطية')+'</b><p>'+esc(String(r.start_time||'').slice(0,5))+' إلى '+esc(String(r.end_time||'').slice(0,5))+' · المرضى: '+esc(coveragePatientsText(r.patients_range,r.patients_count))+' · '+esc(coveragePercentText(r.patients_range,r.patients_count))+'</p>'+(r.notes?'<p>'+esc(r.notes)+'</p>':'')+await attachHtml(r.attachment_paths) +await reviewHistory('coverage_record',r.id)+'<details class="manager-review-fold"><summary>مراجعة هذا السجل</summary>'+reviewForm('coverage_record',r.id)+'</details>'+'</article>';
    }
    html+='</div></details><details class="manager-section-fold" data-employee-section="ster"><summary><span>التعقيم</span><span class="manager-section-count">'+new Set((ster.data||[]).map(x=>x.batch_id)).size+' دورة</span></summary><div class="manager-section-content">';
    const batches=new Map();for(const r of ster.data||[]){if(!batches.has(r.batch_id))batches.set(r.batch_id,[]);batches.get(r.batch_id).push(r);}
    if(!batches.size)html+=notice('لا توجد دورات تعقيم مسجلة.');
    for(const [batchId,items] of batches){
      const first=items[0],evidence=evidenceMap[batchId],photo=evidence?.photo_path||first.photo_path,optionalPhoto=instrumentsPhotoMap[batchId];
      const capturedLabel=evidence?.captured_at?'<small class="manager-capture-times">وقت تصوير شاشة الأوتوكليف: '+esc(new Date(evidence.captured_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>':'';
      html+='<article class="record manager-work-record"><b>دورة تعقيم · '+new Date(first.sterilization_date).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</b>'+capturedLabel+'<ul>'+items.map(x=>'<li>'+esc(x.item_name)+' · '+Number(x.quantity)+' قطعة · '+esc(x.sterilization_method||'—')+'</li>').join('')+'</ul>'+(first.notes?'<p>'+esc(first.notes)+'</p>':'')+(photo?'<div id="manager-ster-photo-'+batchId+'"></div>':'')+(optionalPhoto?'<div id="manager-ster-instruments-photo-'+batchId+'"></div>':'') +await reviewHistory('sterilization_batch',batchId)+'<details class="manager-review-fold"><summary>مراجعة دورة التعقيم</summary>'+reviewForm('sterilization_batch',batchId)+'</details>'+'</article>';
    }
    html+='</div></details><details class="manager-section-fold" data-employee-section="external"><summary><span>المهام الخارجية</span><span class="manager-section-count">'+external.data.length+' مهمة</span></summary><div class="manager-section-content">';
    if(!(external.data||[]).length)html+=notice('لا توجد مهام خارجية مسجلة.');
    for(const r of external.data||[]){
      html+='<article class="record manager-work-record"><b>'+esc(r.task_title)+' · '+esc(r.task_date)+'</b><p>'+esc(r.destination||'—')+'</p>'+(r.task_description?'<p>'+esc(r.task_description)+'</p>':'')+(r.notes?'<p>'+esc(r.notes)+'</p>':'')+await attachHtml(r.attachment_path?[r.attachment_path]:[]) +await reviewHistory('external_task',r.id)+'<details class="manager-review-fold"><summary>مراجعة هذه المهمة</summary>'+reviewForm('external_task',r.id)+'</details>'+'</article>';
    }
    html+='</div></details><details class="manager-section-fold" data-employee-section="initiatives"><summary><span>المبادرات والإنجازات</span><span class="manager-section-count">'+initiatives.data.length+' سجل</span></summary><div class="manager-section-content">';
    if(!(initiatives.data||[]).length)html+=notice('لا توجد مبادرات مسجلة باسم الموظف.');
    for(const r of initiatives.data||[]){
      html+='<article class="record manager-work-record"><b>'+esc(r.title)+' · '+esc(r.initiative_date)+'</b>'+
        (r.description?'<p>'+esc(r.description)+'</p>':'')+
        '<small>حالة المبادرة: '+esc(({pending:'بانتظار المراجعة',approved:'معتمدة',rejected:'مرفوضة'}[r.status]||r.status))+'</small>'+
        (r.review_note?'<p class="small-note">ملاحظة الاعتماد: '+esc(r.review_note)+'</p>':'')+
        await attachHtml(r.attachment_path?[r.attachment_path]:[])+
        await reviewHistory('center_initiative',r.id)+'<details class="manager-review-fold"><summary>مراجعة هذه المبادرة</summary>'+reviewForm('center_initiative',r.id)+'</details>'+'</article>';
    }
    html+='</div></details><details class="manager-section-fold"><summary><span>سجل المراجعات والردود</span><span class="manager-section-count">'+reviews.data.length+' مراجعة</span></summary><div class="manager-section-content">';
    if(!(reviews.data||[]).length)html+=notice('لم تُسجل ملاحظات مراجعة لهذا الموظف بعد.');
    for(const r of reviews.data||[]){
      html+='<article class="record"><b>'+esc(({daily_task:'عمل يومي',coverage_record:'غرفة المعاينة',sterilization_batch:'دورة تعقيم',external_task:'مهمة خارجية',center_initiative:'مبادرة أو إنجاز'}[r.work_type]||r.work_type))+'</b>'+
        '<small>المراجع: '+esc(reviewerMap[r.reviewer_employee_id]?.full_name||'مسؤول التمريض')+' · '+new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small>'+
        '<span class="status">'+esc(({approved:'مطابق',needs_correction:'غير مطابق',observation:'ملاحظة'}[r.review_status]||r.review_status))+'</span>'+
        '<p>'+esc(r.note)+'</p>'+await replyHtml(r.id)+'</article>';
    }
    html+='</div></details>';
    target.innerHTML=html;
    const pendingButton=$('managerShowPending'),pendingPanel=$('managerPendingWork');
    if(pendingButton&&pendingPanel){pendingPanel.innerHTML=pendingHtml;pendingButton.onclick=()=>{const opening=pendingPanel.hidden;pendingPanel.hidden=!opening;pendingButton.setAttribute('aria-expanded',String(opening));if(opening)pendingPanel.scrollIntoView({behavior:'smooth',block:'start'});};}
    $('managerBackEmployees').onclick=()=>centerAdminTab('employees');
    target.querySelectorAll('[data-jump-section]').forEach(button=>button.onclick=()=>{const section=target.querySelector('[data-employee-section="'+button.dataset.jumpSection+'"]');if(section){section.open=true;section.scrollIntoView({behavior:'smooth',block:'start'});}});
    for(const batchId of batchIds){
      const photo=evidenceMap[batchId]?.photo_path||(ster.data||[]).find(x=>x.batch_id===batchId)?.photo_path;
      if(photo){const signed=await db.storage.from('mudamid-files').createSignedUrl(photo,600);const el=$('manager-ster-photo-'+batchId);if(el&&signed.data?.signedUrl)el.innerHTML='<a class="manager-photo" href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="صورة شاشة الأوتوكليف"></a>';}
      const optionalPhoto=instrumentsPhotoMap[batchId];
      if(optionalPhoto){const signed=await db.storage.from('mudamid-files').createSignedUrl(optionalPhoto,600);const el=$('manager-ster-instruments-photo-'+batchId);if(el&&signed.data?.signedUrl)el.innerHTML='<a class="manager-photo" href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener"><img src="'+esc(signed.data.signedUrl)+'" alt="صورة الأدوات المعقمة"></a>';}
    }
    target.querySelectorAll('[data-manager-delete-daily]').forEach(button=>button.onclick=async()=>{
      const record=(daily.data||[]).find(x=>x.id===button.dataset.managerDeleteDaily);
      if(!record||reviewedDailyIds.has(record.id)||!confirm('حذف سجل العمل ومرفقاته من هذا الموظف؟'))return;
      button.disabled=true;
      try{
        const {error}=await db.from('daily_tasks').delete().eq('id',record.id);if(error)throw error;
        const paths=Array.isArray(record.attachment_paths)?record.attachment_paths:[];
        if(paths.length){const removed=await db.storage.from('mudamid-files').remove(paths);if(removed.error)showToast('حُذف السجل، لكن تعذر حذف بعض المرفقات.','error');}
        await centerAdminEmployeeDetail(employeeId);
        showToast('تم حذف سجل العمل.');
      }catch(error){button.disabled=false;alert(error.message||'تعذر حذف السجل.');}
    });
    target.querySelectorAll('[data-review-form]').forEach(form=>form.onsubmit=async e=>{
      e.preventDefault();const type=form.dataset.workType,id=form.dataset.workId,personId=form.dataset.employeeId;
      const status=form.querySelector('.review-status').value,template=form.querySelector('.review-template')?.value.trim()||'',manual=form.querySelector('.review-note').value.trim();
      let note=[template,manual].filter(Boolean).join('\n\n');
      if(status==='approved'&&!note)note='تمت مطابقة العمل والتوثيق.';
      if(status!=='approved'&&note.length<3){alert(status==='needs_correction'?'يرجى توضيح سبب اعتبار التوثيق غير مطابق.':'يرجى كتابة الملاحظة حتى يتمكن الموظف من فهمها.');return;}
      busy(form,true,'جارٍ حفظ المراجعة...');
      try{
        const {data:reviewId,error}=await db.rpc('mudamid_create_employee_work_review',{p_work_type:type,p_work_id:id,p_employee_id:personId,p_review_status:status,p_note:note});
        if(error)throw error;
        if(!reviewId)throw new Error('تم حفظ المراجعة دون استلام رقمها؛ يرجى تحديث الصفحة والتحقق من السجل.');
        // Refresh the employee review state immediately; evidence cleanup must not delay the save flow.
        await centerAdminEmployeeDetail(personId);
        showToast('تم حفظ المراجعة وتحديث حالة العمل');
        db.functions.invoke('mudamid-delete-reviewed-evidence',{body:{review_id:reviewId}})
          .then(cleanup=>{if(cleanup.error||cleanup.data?.success!==true)showToast('تم الحفظ، لكن تعذر حذف الصورة تلقائياً.', 'error');})
          .catch(()=>showToast('تم الحفظ، لكن تعذر حذف الصورة تلقائياً.', 'error'));
      }catch(err){alert(err.message||'تعذر حفظ المراجعة.');}
      finally{busy(form,false);}
    });
  }

  async function employeeReviews(){
    panel('ملاحظات مسؤول التمريض','<div id="employeeReviewRows">'+notice('جارٍ تحميل الملاحظات...')+'</div>');
    const {data,error}=await db.from('employee_work_reviews').select('id,work_type,work_id,review_status,note,reviewer_employee_id,created_at').eq('employee_id',employee.id).order('created_at',{ascending:false}).limit(100);
    if(error){$('employeeReviewRows').innerHTML=notice('تعذر تحميل الملاحظات: '+error.message);return;}
    const ids=(data||[]).map(x=>x.reviewer_employee_id).filter(Boolean);
    const people=ids.length?await db.from('employees').select('id,full_name,job_title').in('id',ids):{data:[],error:null};
    if(people.error)throw people.error;
    const map=Object.fromEntries((people.data||[]).map(x=>[x.id,x]));
    const replies=(data||[]).length?await db.from('employee_work_review_replies').select('id,review_id,author_employee_id,body,attachment_paths,created_at').in('review_id',(data||[]).map(x=>x.id)).order('created_at'):{data:[],error:null};
    if(replies.error)throw replies.error;
    const labels={daily_task:'عمل يومي',coverage_record:'غرفة المعاينة',sterilization_batch:'دورة تعقيم',external_task:'مهمة خارجية',center_initiative:'مبادرة أو إنجاز'};
    $('employeeReviewRows').innerHTML=(data||[]).length?(data||[]).map(r=>'<article class="record employee-review-card"><b>'+esc(labels[r.work_type]||r.work_type)+'</b><span class="status">'+esc(({approved:'مطابق',needs_correction:'غير مطابق',observation:'ملاحظة'}[r.review_status]||r.review_status))+'</span><small>بواسطة: '+esc(map[r.reviewer_employee_id]?.full_name||'مسؤول التمريض')+' · '+new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small><p>'+esc(r.note)+'</p>'+((replies.data||[]).filter(x=>x.review_id===r.id).map(x=>'<div class="manager-review-reply"><b>ردك</b><p>'+esc(x.body)+'</p><small>'+new Date(x.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'})+'</small><div id="employee-review-reply-files-'+x.id+'"></div></div>').join(''))+
      '<form class="employee-review-reply-form" data-reply-review="'+r.id+'"><label>رد على الملاحظة أو توضيح الإجراء المتخذ</label><textarea class="reply-body" maxlength="2000" required placeholder="اكتب ردك هنا..."></textarea><label>صورة مصححة أو مرفق (اختياري، حتى 5 ملفات)</label><input class="reply-files" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple><button class="primary small-btn" type="submit">إرسال الرد</button></form></article>').join(''):notice('لا توجد ملاحظات مراجعة على أعمالك حالياً.');
    for(const reply of replies.data||[]){for(const path of reply.attachment_paths||[]){const signed=await db.storage.from('mudamid-files').createSignedUrl(path,600);const el=$('employee-review-reply-files-'+reply.id);if(el&&signed.data?.signedUrl)el.innerHTML+='<a href="'+esc(signed.data.signedUrl)+'" target="_blank" rel="noopener">عرض المرفق</a>';}}
    $('employeeReviewRows').querySelectorAll('[data-reply-review]').forEach(form=>form.onsubmit=async e=>{
      e.preventDefault();const files=[...form.querySelector('.reply-files').files];if(files.length>5){alert('يمكن إرفاق 5 ملفات كحد أقصى.');return;}
      busy(form,true,'جارٍ إرسال الرد...');const paths=[];
      try{for(const file of files)paths.push(await uploadWorkAttachment(file,'review-replies'));
        const {error}=await db.rpc('mudamid_add_employee_work_review_reply',{p_review_id:form.dataset.replyReview,p_body:form.querySelector('.reply-body').value.trim(),p_attachment_paths:paths});if(error)throw error;await employeeReviews();
      }catch(err){if(paths.length)await db.storage.from('mudamid-files').remove(paths).catch(()=>{});alert(err.message||'تعذر إرسال الرد.');}finally{busy(form,false);}
    });
  }

  async function management(initialTab='requests'){
    if(!['super_admin','center_admin'].includes(employee.role))return;
    const isSuper=employee.role==='super_admin';
    if(!isSuper){await centerAdminManagement();return;}
    const tabsHtml=isSuper?(initialTab==='centers'
      ?'<button class="outline" data-admin-tab="centers">قائمة المراكز</button><button class="outline" data-admin-tab="requests">طلبات الموظفين</button><button class="outline" data-admin-tab="center-admin-requests">مسؤولو التمريض</button><button class="outline" data-admin-tab="activation-codes">رموز التفعيل</button><button class="outline" data-admin-tab="password-recovery">استعادة كلمة المرور</button>'
      :'<button class="outline" data-admin-tab="audit">سجل التعديلات</button>')
      :'<button class="outline" data-admin-tab="requests">طلبات الموظفين</button><button class="outline" data-admin-tab="password-recovery">استعادة كلمة المرور</button><button class="outline" data-admin-tab="employees">الموظفون</button>';
    panel(titles.management,'<p class="super-page-intro">'+(initialTab==='centers'?'إدارة المراكز وملفات الموظفين ومسؤولي التمريض، مع أدوات التفعيل واستعادة الحسابات.':'متابعة سجل الإجراءات الإدارية ومراجعة التغييرات التي تمت على المنصة.')+'</p><div class="admin-tabs">'+tabsHtml+'</div><div id="adminContent">'+notice('اختر أحد تبويبات الإدارة.')+'</div>');
    document.querySelectorAll('[data-admin-tab]').forEach(b=>b.onclick=()=>adminTab(b.dataset.adminTab));
    adminTab(isSuper?initialTab:'requests');
    async function adminTab(tab){
      document.querySelectorAll('[data-admin-tab]').forEach(button=>{const active=button.dataset.adminTab===tab;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
      const target=$('adminContent');target.innerHTML=notice('جارٍ التحميل...');
      try{
        if(tab==='requests'){
          let q=db.from('registration_requests').select('id,full_name,email,contact_email,employee_number,requested_center_name,center_id,status,created_at,phone').eq('request_type','employee').eq('status','pending').order('created_at',{ascending:true});
          const {data,error}=await q;if(error)throw error;
          const centers=isSuper?await db.from('health_centers').select('id,center_name').eq('status','active').order('center_name'):{data:[]};
          target.innerHTML=(data||[]).length?(data||[]).map(r=>'<article class="record"><b>'+esc(r.full_name)+'</b><small>الرقم الوظيفي: '+esc(r.employee_number)+' · '+esc(r.contact_email||'لم يُضف بريداً')+'</small><p>المركز المطلوب: '+esc(r.requested_center_name||'غير محدد')+'</p><div class="admin-request" data-request="'+r.id+'">'+(isSuper?'<select class="req-center"><option value="">اختر المركز المعتمد</option>'+(centers.data||[]).map(c=>'<option value="'+c.id+'" '+(r.center_id===c.id?'selected':'')+'>'+esc(c.center_name)+'</option>').join('')+'</select>':'<p class="small-note">مراجعة الطلب ضمن المركز الصحي المسجل.</p>')+'<input class="req-note" placeholder="ملاحظة للمراجعة (اختياري)"><div class="inline-actions"><button class="primary small-btn" data-approve="'+r.id+'">اعتماد</button><button class="outline small-btn" data-reject="'+r.id+'">رفض</button></div></div></article>').join(''):notice('لا توجد طلبات معلقة.');
          document.querySelectorAll('[data-approve],[data-reject]').forEach(b=>b.onclick=async()=>{const wrap=b.closest('.admin-request'),id=b.dataset.approve||b.dataset.reject,centerSelect=wrap.querySelector('.req-center'),note=wrap.querySelector('.req-note').value.trim()||null;try{if(b.dataset.approve&&isSuper){const center=centerSelect?.value;if(!center)throw new Error('اختر المركز الصحي أولاً.');const {error:assignError}=await db.rpc('mudamid_assign_registration_center',{p_request_id:id,p_center_id:center});if(assignError)throw assignError;}const {error}=await db.rpc('mudamid_review_registration',{p_request_id:id,p_decision:b.dataset.approve?'approved':'rejected',p_note:note});if(error)throw error;adminTab('requests');}catch(e){alert(e.message||'تعذر تنفيذ الإجراء.');}});
        }else if(tab==='center-admin-requests'&&isSuper){
          const {data,error}=await db.from('registration_requests')
            .select('id,full_name,email,contact_email,employee_number,phone,requested_center_name,center_id,created_at,activation_code_id')
            .eq('request_type','center_admin').eq('status','pending').order('created_at',{ascending:true});
          if(error)throw error;
          target.innerHTML=(data||[]).length?(data||[]).map(r=>
            '<article class="record"><b>'+esc(r.full_name)+'</b>'+
            '<small>الرقم الوظيفي: '+esc(r.employee_number)+' · '+esc(r.contact_email||'لم يُضف بريداً')+'</small>'+
            '<small>الهاتف: '+esc(r.phone||'غير مسجل')+'</small>'+
            '<p>المركز المطلوب إدارته: <b>'+esc(r.requested_center_name||'غير محدد')+'</b></p>'+
            '<small>تاريخ الطلب: '+esc(new Date(r.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+
            '<div class="admin-request" data-center-admin-request="'+r.id+'">'+
            '<input class="req-note" placeholder="ملاحظة للمراجعة (اختياري)">'+
            '<div class="inline-actions"><button class="primary small-btn" data-center-admin-approve="'+r.id+'">الموافقة وتفعيل مسؤول التمريض</button>'+
            '<button class="outline small-btn" data-center-admin-reject="'+r.id+'">رفض الطلب</button></div></div></article>'
          ).join(''):notice('لا توجد طلبات مسؤولي التمريض معلقة.');
          document.querySelectorAll('[data-center-admin-approve],[data-center-admin-reject]').forEach(b=>b.onclick=async()=>{
            const wrap=b.closest('.admin-request'),id=b.dataset.centerAdminApprove||b.dataset.centerAdminReject;
            const note=wrap.querySelector('.req-note').value.trim()||null;
            const approve=!!b.dataset.centerAdminApprove;
            if(approve&&!confirm('هل راجعت بيانات مقدم الطلب وتريد تفعيل حسابه كمسؤول لهذا المركز؟'))return;
            b.disabled=true;
            try{
              const {error}=await db.rpc('mudamid_review_registration',{p_request_id:id,p_decision:approve?'approved':'rejected',p_note:note});
              if(error)throw error;
              adminTab('center-admin-requests');
            }catch(err){alert(err.message||'تعذر مراجعة الطلب.');b.disabled=false;}
          });
        }else if(tab==='password-recovery'){
          const {data:requests,error}=await db.rpc('mudamid_list_password_recovery_requests');
          if(error)throw error;
          target.innerHTML=(requests||[]).length?(requests||[]).map(r=>
            '<article class="record"><b>'+esc(r.employee_name)+'</b>'+
            '<small>الرقم الوظيفي: '+esc(r.employee_number||'—')+' · اسم المستخدم: '+esc(r.employee_username||'—')+'</small>'+
            '<small>المركز الصحي: '+esc(r.center_name||'—')+'</small>'+
            '<small>تاريخ الطلب: '+esc(new Date(r.requested_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+
            '<small>نوع الحساب: '+(r.employee_role==='center_admin'?'مسؤول التمريض':'موظف')+'</small>'+
            '<small>أكد صاحب الحساب الطلب: '+esc(new Date(r.confirmed_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+
            '<div class="inline-actions"><button class="primary small-btn" data-recovery-issue="'+r.request_id+'" data-recovery-role="'+esc(r.employee_role||'employee')+'">'+(r.employee_role==='center_admin'?'التحقق من هوية مسؤول التمريض وإصدار الرمز':'التحقق من هوية الموظف وإصدار الرمز')+'</button>'+
            '<button class="outline small-btn" data-recovery-reject="'+r.request_id+'">رفض الطلب</button></div></article>'
          ).join(''):notice('لا توجد طلبات استعادة مؤكدة ومعلقة ضمن صلاحياتك.');
          const {data:recoveryEvents,error:eventsError}=await db.from('password_recovery_events')
            .select('id,request_id,employee_id,actor_employee_id,event_type,created_at,details')
            .order('created_at',{ascending:false}).limit(40);
          if(eventsError)throw eventsError;
          const personIds=[...new Set((recoveryEvents||[]).flatMap(x=>[x.employee_id,x.actor_employee_id]).filter(Boolean))];
          let personNames={};
          if(personIds.length){
            const {data:people,error:peopleError}=await db.from('employees').select('id,full_name').in('id',personIds);
            if(peopleError)throw peopleError;
            (people||[]).forEach(p=>personNames[p.id]=p.full_name);
          }
          const recoveryEventLabels={requested:'طلب استعادة جديد',employee_confirmed:'الموظف أكد الطلب',code_issued:'إصدار رمز الاستعادة',rejected:'رفض الطلب',code_failed:'محاولة رمز غير صحيحة',password_changed:'تغيير كلمة المرور',code_expired:'انتهاء صلاحية الرمز'};
          target.innerHTML+='<h3>سجل عمليات استعادة كلمة المرور</h3>'+
            ((recoveryEvents||[]).length?(recoveryEvents||[]).map(ev=>
              '<article class="record"><b>'+esc(recoveryEventLabels[ev.event_type]||ev.event_type)+'</b>'+
              '<small>الموظف: '+esc(personNames[ev.employee_id]||'موظف غير معروف')+
              (ev.actor_employee_id?' · المسؤول: '+esc(personNames[ev.actor_employee_id]||'حساب غير معروف'):'')+'</small>'+
              '<small>'+esc(new Date(ev.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+
              (ev.details?.reason?'<small>سبب الرفض: '+esc(ev.details.reason)+'</small>':'')+
              (ev.details?.attempt?'<small>رقم المحاولة: '+esc(ev.details.attempt)+'</small>':'')+
              '</article>'
            ).join(''):notice('لا توجد عمليات استعادة سابقة مسجلة.'));
          document.querySelectorAll('[data-recovery-issue]').forEach(b=>b.onclick=async()=>{
            const targetRole=b.dataset.recoveryRole||'employee';
            const identityPrompt=targetRole==='center_admin'
              ?'قبل إصدار الرمز: هل تحققت من هوية مسؤول التمريض وصفته الوظيفية من مصدر رسمي؟ لا يكفي تأكيده داخل التطبيق.'
              :'قبل إصدار الرمز: هل تحققت شخصياً من هوية الموظف وتأكدت أنه صاحب الحساب؟ لا تعتمد على ضغطه «موافق» وحده.';
            if(!confirm(identityPrompt))return;
            b.disabled=true;
            try{
              const {data,error}=await db.rpc('mudamid_issue_password_recovery_code',{p_request_id:b.dataset.recoveryIssue,p_identity_verified:true});
              if(error)throw error;
              const issued=Array.isArray(data)?data[0]:data;
              if(!issued?.recovery_code)throw new Error('لم يتم استلام رمز الاستعادة.');
              await adminTab('password-recovery');
              const note=document.createElement('div');note.className='notice recovery-code-result';
              note.innerHTML='<b>رمز الاستعادة — أرسله للموظف الآن؛ سيظهر مرة واحدة فقط</b><p dir="ltr" class="recovery-code-value">'+esc(issued.recovery_code)+'</p><small>تنتهي صلاحيته: '+esc(new Date(issued.expires_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small><button type="button" class="outline small-btn" id="copyRecoveryCode">نسخ الرمز</button>';
              $('adminContent').insertBefore(note,$('adminContent').firstChild);
              $('copyRecoveryCode').onclick=async()=>{try{await navigator.clipboard.writeText(issued.recovery_code);alert('تم نسخ الرمز.');}catch(_){window.prompt('انسخ رمز الاستعادة:',issued.recovery_code);}};
            }catch(err){alert(err.message||'تعذر إصدار رمز الاستعادة.');b.disabled=false;}
          });
          document.querySelectorAll('[data-recovery-reject]').forEach(b=>b.onclick=async()=>{
            const reason=prompt('اكتب سبب رفض طلب استعادة كلمة المرور:');if(!reason||reason.trim().length<3)return;
            b.disabled=true;
            try{const {error}=await db.rpc('mudamid_reject_password_recovery_request',{p_request_id:b.dataset.recoveryReject,p_reason:reason.trim()});if(error)throw error;adminTab('password-recovery');}
            catch(err){alert(err.message||'تعذر رفض الطلب.');b.disabled=false;}
          });
        }else if(tab==='activation-codes'&&isSuper){
          const {data:centers,error:centersError}=await db.from('health_centers').select('id,center_name').eq('status','active').order('center_name');
          if(centersError)throw centersError;
          const {data:codes,error:codesError}=await db.rpc('mudamid_list_center_admin_activation_codes');
          if(codesError)throw codesError;
          const statusLabels={active:'صالح وغير مستخدم',used:'مستخدم',expired:'منتهي الصلاحية',revoked:'ملغى'};
          target.innerHTML=
            '<form id="activationCodeForm" class="data-form"><h3>إنشاء رمز تفعيل لمسؤول التمريض</h3>'+
            '<label for="codeCenter">المركز الصحي</label><select id="codeCenter" required><option value="">اختر المركز</option>'+(centers||[]).map(c=>'<option value="'+c.id+'">'+esc(c.center_name)+'</option>').join('')+'</select>'+
            '<label for="codeHours">مدة صلاحية الرمز</label><select id="codeHours" required><option value="24">24 ساعة</option><option value="72">3 أيام</option><option value="168">7 أيام</option><option value="720">30 يوماً</option></select>'+
            '<button class="primary" type="submit">إنشاء رمز جديد</button><p id="codeMsg" class="hint"></p><div id="newActivationCode"></div></form>'+
            '<h3>سجل رموز التفعيل</h3>'+
            ((codes||[]).length?(codes||[]).map(c=>
              '<article class="record"><b>'+esc(c.center_name)+'</b><span class="status">'+esc(statusLabels[c.status]||c.status)+'</span>'+
              '<small>أُنشئ: '+esc(new Date(c.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+
              ' · ينتهي: '+esc(new Date(c.expires_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>'+
              (c.used_at?'<small>استُخدم: '+esc(new Date(c.used_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small>':'')+
              (c.status==='active'?'<button class="outline small-btn" data-revoke-code="'+c.id+'">إلغاء الرمز</button>':'')+'</article>'
            ).join(''):notice('لا توجد رموز تفعيل سابقة.'))+
            '<p class="small-note">لا يُعرض الرمز الكامل في السجل بعد إنشائه؛ احتفظ بنسخته عند ظهوره لأنه لن يُعرض مرة أخرى.</p>';
          $('activationCodeForm').onsubmit=async e=>{
            e.preventDefault();const form=e.currentTarget;busy(form,true,'جارٍ إنشاء الرمز...');
            try{
              const {data,error}=await db.rpc('mudamid_create_center_admin_activation_code',{p_center_id:$('codeCenter').value,p_valid_for_hours:Number($('codeHours').value)});
              if(error)throw error;
              const created=Array.isArray(data)?data[0]:data;
              if(!created?.activation_code)throw new Error('لم يتم استلام رمز التفعيل.');
              await adminTab('activation-codes');
              const note=document.createElement('div');note.className='notice';
              note.innerHTML='<b>رمز التفعيل الجديد — احفظه الآن؛ سيظهر مرة واحدة فقط</b><p dir="ltr" style="overflow-wrap:anywhere;font-weight:700;letter-spacing:1px">'+esc(created.activation_code)+'</p><small>تنتهي صلاحيته: '+esc(new Date(created.expires_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+'</small><button type="button" class="outline small-btn" id="copyActivationCode">نسخ الرمز</button>';
              $('adminContent').insertBefore(note,$('adminContent').firstChild);
              $('copyActivationCode').onclick=async()=>{try{await navigator.clipboard.writeText(created.activation_code);alert('تم نسخ الرمز.');}catch(_){window.prompt('انسخ رمز التفعيل:',created.activation_code);}};
            }catch(err){message('codeMsg',err.message||'تعذر إنشاء الرمز.',true);}
            finally{busy(form,false);}
          };
          document.querySelectorAll('[data-revoke-code]').forEach(b=>b.onclick=async()=>{
            if(!confirm('هل تريد إلغاء هذا الرمز؟ لن يمكن استخدامه بعد ذلك.'))return;
            try{const {error}=await db.rpc('mudamid_revoke_center_admin_activation_code',{p_code_id:b.dataset.revokeCode});if(error)throw error;adminTab('activation-codes');}
            catch(err){alert(err.message||'تعذر إلغاء الرمز.');}
          });
        }else if(tab==='employees'&&!isSuper){
          let q=db.from('employees').select('id,full_name,employee_number,email,role,is_active,center_id').order('full_name');if(!isSuper)q=q.eq('center_id',employee.center_id);
          const {data,error}=await q;if(error)throw error;
          target.innerHTML=(data||[]).length?'<div class="table-wrap"><table><thead><tr><th>الموظف</th><th>الرقم الوظيفي</th><th>الدور</th><th>الحالة</th>'+(isSuper?'<th>تعديل الصلاحية</th>':'')+'</tr></thead><tbody>'+(data||[]).map(r=>'<tr><td>'+esc(r.full_name)+'</td><td>'+esc(r.employee_number||'—')+'</td><td>'+esc(roleLabel(r.role))+'</td><td>'+ (r.is_active?'نشط':'غير نشط')+'</td>'+(isSuper?'<td>'+(['super_admin','admin'].includes(r.role)?'محمي':('<select data-role-select="'+r.id+'"><option value="employee" '+(r.role==='employee'?'selected':'')+'>موظف</option><option value="center_admin" '+(r.role==='center_admin'?'selected':'')+'>مسؤول التمريض</option></select><button class="outline small-btn" data-save-role="'+r.id+'">حفظ</button>'))+'</td>':'')+'</tr>').join('')+'</tbody></table></div>':notice('لا يوجد موظفون مرتبطون بالمركز بعد.');
          if(isSuper){
            document.querySelectorAll('[data-save-role]').forEach(b=>b.onclick=async()=>{const id=b.dataset.saveRole,role=document.querySelector('[data-role-select="'+id+'"]').value;const targetEmployee=(data||[]).find(x=>x.id===id);if(!targetEmployee||['super_admin','admin'].includes(targetEmployee.role))return;try{const {error}=await db.rpc('mudamid_set_employee_role',{p_employee_id:id,p_role:role});if(error)throw error;adminTab('employees');}catch(e){alert(e.message||'تعذر تحديث الصلاحية.');}});

            const centers=await db.from('health_centers').select('id,center_name').eq('status','active').order('center_name');
            target.innerHTML+='<form id="transferForm" class="data-form"><h3>نقل موظف إلى مركز آخر</h3><label for="transferEmployee">الموظف</label><select id="transferEmployee" required><option value="">اختر الموظف</option>'+(data||[]).filter(r=>r.is_active&&r.role==='employee').map(r=>'<option value="'+r.id+'">'+esc(r.full_name)+' — '+esc(r.employee_number||'')+'</option>').join('')+'</select><label for="transferCenter">المركز الجديد</label><select id="transferCenter" required><option value="">اختر المركز</option>'+(centers.data||[]).map(c=>'<option value="'+c.id+'">'+esc(c.center_name)+'</option>').join('')+'</select>'+formField('تاريخ بداية العمل في المركز الجديد','transferDate','date','value="'+today()+'" required')+textArea('ملاحظات (اختياري)','transferNotes')+'<button class="primary" type="submit">تنفيذ النقل وتحديث السجل الوظيفي</button><p id="transferMsg" class="hint"></p></form>';
            $('transferForm').onsubmit=async e=>{e.preventDefault();busy(e.currentTarget,true,'جارٍ تنفيذ النقل...');try{const {error}=await db.rpc('mudamid_transfer_employee_center',{p_employee_id:$('transferEmployee').value,p_new_center_id:$('transferCenter').value,p_start_date:$('transferDate').value,p_notes:$('transferNotes').value.trim()||null});if(error)throw error;message('transferMsg','تم نقل الموظف وتحديث سجل انتقالاته.');adminTab('employees');}catch(err){message('transferMsg',err.message||'تعذر تنفيذ النقل.',true);}finally{busy(e.currentTarget,false);}};
          }
        }else if(tab==='audit'&&isSuper){
          const {data:logs,error}=await db.from('admin_audit_log')
            .select('id,actor_employee_id,action,entity_table,entity_id,before_data,after_data,created_at')
            .order('created_at',{ascending:false}).limit(100);
          if(error)throw error;
          const actorIds=[...new Set((logs||[]).map(x=>x.actor_employee_id).filter(Boolean))];
          let actors={};
          if(actorIds.length){
            const {data:people,error:peopleError}=await db.from('employees').select('id,full_name').in('id',actorIds);
            if(peopleError)throw peopleError;
            (people||[]).forEach(p=>actors[p.id]=p.full_name);
          }
          const actionNames={INSERT:'إضافة',UPDATE:'تعديل',DELETE:'حذف'};
          const details=value=>value?'<details><summary>عرض التفاصيل</summary><pre class="audit-json">'+esc(JSON.stringify(value,null,2))+'</pre></details>':'—';
          target.innerHTML=(logs||[]).length?(logs||[]).map(log=>
            '<article class="record"><div class="inline-actions"><b>'+esc(actionNames[log.action]||log.action)+'</b><span class="status">'+esc(log.entity_table)+'</span></div>'+
            '<small>'+esc(new Date(log.created_at).toLocaleString('ar-OM',{timeZone:'Asia/Muscat'}))+' · المنفذ: '+esc(actors[log.actor_employee_id]||'حساب غير معروف')+'</small>'+
            '<small>معرّف السجل: '+esc(log.entity_id||'—')+'</small>'+
            '<div class="audit-diff"><div><b>قبل التغيير</b>'+details(log.before_data)+'</div><div><b>بعد التغيير</b>'+details(log.after_data)+'</div></div></article>'
          ).join(''):notice('لا توجد تغييرات إدارية مسجلة حتى الآن.');

        }else if(tab.startsWith('center:')&&isSuper){
          const centerId=tab.slice('center:'.length);
          const [{data:center,error:centerError},{data:staff,error:staffError}]=await Promise.all([
            db.from('health_centers').select('id,center_name,wilayat,governorate,status').eq('id',centerId).maybeSingle(),
            db.from('employees').select('id,full_name,employee_number,email,contact_email,phone,job_title,role,is_active,center_id').eq('center_id',centerId).order('full_name')
          ]);
          if(centerError)throw centerError;if(staffError)throw staffError;if(!center)throw new Error('المركز غير موجود أو لم يعد متاحاً.');
          const destinations=await db.from('health_centers').select('id,center_name').eq('status','active').neq('id',centerId).order('center_name');
          if(destinations.error)throw destinations.error;
          target.innerHTML='<button class="outline" type="button" id="backToCenters">العودة إلى قائمة المراكز</button>'+
            '<h3>'+esc(center.center_name)+'</h3><p>الحالة: <b>'+(center.status==='active'?'نشط':'موقوف مؤقتاً')+'</b> · الولاية: '+esc(center.wilayat||'—')+' · المحافظة: '+esc(center.governorate||'—')+'</p>'+
            '<h3>موظفو المركز ومسؤولو التمريض</h3>'+
            ((staff||[]).length?'<div class="table-wrap"><table><thead><tr><th>الاسم</th><th>الرقم الوظيفي</th><th>البريد الإلكتروني</th><th>المسمى</th><th>الدور</th><th>الحالة</th><th>الإدارة</th></tr></thead><tbody>'+
              staff.map(r=>{const protectedAccount=['super_admin','admin'].includes(r.role)||r.id===employee.id;return '<tr><td>'+esc(r.full_name)+'</td><td>'+esc(r.employee_number||'—')+'</td><td>'+esc(r.contact_email||'—')+'</td><td>'+esc(r.job_title||'—')+'</td><td>'+esc(roleLabel(r.role))+'</td><td>'+(r.is_active?'نشط':'غير نشط')+'</td><td>'+
                (protectedAccount?'محمي':'<div class="account-admin-actions">'+(r.is_active?'<button type="button" class="outline small-btn" data-account-action="deactivate" data-account-id="'+r.id+'">إيقاف</button>':'<button type="button" class="outline small-btn" data-account-action="activate" data-account-id="'+r.id+'">تفعيل</button>')+'<button type="button" class="danger small-btn" data-account-action="delete" data-account-id="'+r.id+'">حذف نهائي</button></div>')+
                (!protectedAccount&&r.is_active?'<div class="account-role-editor"><select data-center-role="'+r.id+'"><option value="employee" '+(r.role==='employee'?'selected':'')+'>موظف</option><option value="center_admin" '+(r.role==='center_admin'?'selected':'')+'>مسؤول التمريض</option></select><button class="outline small-btn" data-center-save-role="'+r.id+'">حفظ الدور</button></div>':'')+
              '</td></tr>';}).join('')+'</tbody></table></div>':notice('لا يوجد موظفون مرتبطون بهذا المركز حالياً.'))+
            '<form id="centerTransferForm" class="data-form"><h3>نقل موظف إلى مركز آخر</h3><label for="centerTransferEmployee">الموظف</label><select id="centerTransferEmployee" required><option value="">اختر الموظف</option>'+
            (staff||[]).filter(r=>r.is_active&&r.role==='employee').map(r=>'<option value="'+r.id+'">'+esc(r.full_name)+' — '+esc(r.employee_number||'')+'</option>').join('')+
            '</select><label for="centerTransferTarget">المركز الجديد</label><select id="centerTransferTarget" required><option value="">اختر المركز</option>'+
            (destinations.data||[]).map(c=>'<option value="'+c.id+'">'+esc(c.center_name)+'</option>').join('')+'</select>'+
            formField('تاريخ بداية العمل في المركز الجديد','centerTransferDate','date','value="'+today()+'" required')+textArea('ملاحظات (اختياري)','centerTransferNotes')+
            '<button class="primary" type="submit" '+(!(staff||[]).some(r=>r.is_active&&r.role==='employee')||!(destinations.data||[]).length?'disabled':'')+'>تنفيذ النقل وتحديث السجل الوظيفي</button><p id="centerTransferMsg" class="hint"></p></form>'+
            '<form id="centerDetailEdit" class="data-form"><h3>بيانات المركز</h3>'+
            formField('اسم المركز','detailCenterName','text','required maxlength="160" value="'+esc(center.center_name)+'"')+
            formField('الولاية','detailCenterWilayat','text','value="'+esc(center.wilayat||'')+'"')+
            formField('المحافظة','detailCenterGovernorate','text','value="'+esc(center.governorate||'')+'"')+
            '<label for="detailCenterStatus">حالة المركز</label><select id="detailCenterStatus"><option value="active" '+(center.status==='active'?'selected':'')+'>نشط</option><option value="suspended" '+(center.status==='suspended'?'selected':'')+'>موقوف مؤقتاً</option></select>'+
            '<button class="primary" type="submit">حفظ بيانات المركز</button><p id="detailCenterMsg" class="hint"></p></form><button class="outline" type="button" id="deleteCenterDetail">حذف المركز</button>';
          target.querySelectorAll('[data-account-action]').forEach(button=>button.onclick=async()=>{
            const id=button.dataset.accountId,action=button.dataset.accountAction,row=(staff||[]).find(item=>item.id===id);
            if(!row||['super_admin','admin'].includes(row.role)||row.id===employee.id)return;
            if(action==='activate'||action==='deactivate'){
              const next=action==='activate';
              if(!confirm(next?'هل تريد إعادة تفعيل حساب '+row.full_name+'؟':'سيتم إيقاف دخول '+row.full_name+' مع الاحتفاظ بملفه وسجلاته ومرفقاته. هل تريد المتابعة؟'))return;
              button.disabled=true;
              try{const {error}=await db.rpc('mudamid_set_employee_active',{p_employee_id:id,p_is_active:next});if(error)throw error;adminTab('center:'+centerId);}
              catch(err){alert(err.message||'تعذر تحديث حالة الحساب.');button.disabled=false;}
              return;
            }
            if(action==='delete'){
              if(!confirm('تحذير: سيتم حذف حساب '+row.full_name+' نهائياً، مع جميع أعماله وسجلاته ومراجعاته وملفاته ومرفقاته. لا يمكن التراجع عن هذا الإجراء.'))return;
              const typed=prompt('للتأكيد النهائي، اكتب اسم الموظف كما يظهر: '+row.full_name);
              if(typed!==row.full_name)return;
              button.disabled=true;button.textContent='جارٍ الحذف...';
              try{
                const {data,error}=await db.functions.invoke('mudamid-admin-delete-employee',{body:{employee_id:id}});
                if(error)throw error;
                if(!data?.success)throw new Error(data?.error||'تعذر إكمال الحذف.');
                alert('تم حذف الحساب وجميع بياناته التابعة.'+(data.storage_cleanup_warning?' توجد ملفات تعذر حذفها تلقائياً؛ يلزم تنظيفها من التخزين.':''));
                adminTab('center:'+centerId);
              }catch(err){alert(err.message||'تعذر حذف الحساب. إذا كان الحساب قد أُوقف، يمكنك إعادة المحاولة.');button.disabled=false;button.textContent='حذف نهائي';}
            }
          });
          $('backToCenters').onclick=()=>adminTab('centers');
          document.querySelectorAll('[data-center-save-role]').forEach(button=>button.onclick=async()=>{
            const id=button.dataset.centerSaveRole,select=document.querySelector('[data-center-role="'+id+'"]'),row=(staff||[]).find(r=>r.id===id);
            if(!row||!select||['super_admin','admin'].includes(row.role)||!row.is_active||row.id===employee.id)return;
            button.disabled=true;try{const {error}=await db.rpc('mudamid_set_employee_role',{p_employee_id:id,p_role:select.value});if(error)throw error;adminTab('center:'+centerId);}
            catch(err){alert(err.message||'تعذر تحديث الصلاحية.');button.disabled=false;}
          });
          $('centerTransferForm').onsubmit=async e=>{
            e.preventDefault();busy(e.currentTarget,true,'جارٍ تنفيذ النقل...');
            try{const {error}=await db.rpc('mudamid_transfer_employee_center',{p_employee_id:$('centerTransferEmployee').value,p_new_center_id:$('centerTransferTarget').value,p_start_date:$('centerTransferDate').value,p_notes:$('centerTransferNotes').value.trim()||null});
              if(error)throw error;message('centerTransferMsg','تم نقل الموظف وتحديث سجل انتقالاته.');adminTab('center:'+centerId);
            }catch(err){message('centerTransferMsg',err.message||'تعذر تنفيذ النقل.',true);}finally{busy(e.currentTarget,false);}
          };
          $('centerDetailEdit').onsubmit=async e=>{
            e.preventDefault();busy(e.currentTarget,true,'جارٍ الحفظ...');
            try{const {error}=await db.from('health_centers').update({center_name:$('detailCenterName').value.trim(),wilayat:$('detailCenterWilayat').value.trim()||null,governorate:$('detailCenterGovernorate').value.trim()||null,status:$('detailCenterStatus').value}).eq('id',centerId);
              if(error)throw error;adminTab('center:'+centerId);
            }catch(err){message('detailCenterMsg',err.message||'تعذر تحديث المركز.',true);}finally{busy(e.currentTarget,false);}
          };
          $('deleteCenterDetail').onclick=async()=>{
            if(!confirm('هل تريد حذف هذا المركز نهائياً؟ لن يسمح النظام بحذفه إذا كانت هناك سجلات أو موظفون مرتبطون به.'))return;
            const button=$('deleteCenterDetail');button.disabled=true;
            try{const {error}=await db.rpc('mudamid_delete_health_center',{p_center_id:centerId});if(error)throw error;adminTab('centers');}
            catch(err){alert(err.message||'تعذر حذف المركز. يمكنك إيقافه مؤقتاً بدلاً من حذف بيانات تاريخية.');button.disabled=false;}
          };
        }else if(tab==='centers'&&isSuper){
          const {data,error}=await db.from('health_centers').select('id,center_name,wilayat,governorate,status').order('center_name');
          if(error)throw error;
          target.innerHTML='<form id="centerForm" class="data-form"><h3>إضافة مركز جديد</h3>'+
            formField('اسم المركز الصحي','centerName','text','required maxlength="160"')+formField('الولاية','centerWilayat')+formField('المحافظة','centerGov')+
            '<button class="primary" type="submit">إضافة مركز</button><p id="centerMsg" class="hint"></p></form>'+
            '<h3>المراكز المسجلة ('+(data||[]).length+')</h3>'+
            ((data||[]).length?(data||[]).map(c=>'<article class="record center-list-card"><b>'+esc(c.center_name)+'</b><small>'+esc(c.wilayat||'—')+' · '+esc(c.governorate||'—')+' · '+(c.status==='active'?'نشط':'موقوف مؤقتاً')+'</small><button class="outline small-btn" type="button" data-open-center="'+c.id+'">عرض تفاصيل المركز والموظفين</button></article>').join(''):notice('لم تتم إضافة مراكز بعد.'));
          $('centerForm').onsubmit=async e=>{
            e.preventDefault();busy(e.currentTarget,true,'جارٍ الإضافة...');
            try{const {error}=await db.from('health_centers').insert({center_name:$('centerName').value.trim(),wilayat:$('centerWilayat').value.trim()||null,governorate:$('centerGov').value.trim()||null,status:'active'});
              if(error)throw error;adminTab('centers');
            }catch(err){message('centerMsg',err.message||'تعذرت الإضافة.',true);}finally{busy(e.currentTarget,false);}
          };
          document.querySelectorAll('[data-open-center]').forEach(button=>button.onclick=()=>adminTab('center:'+button.dataset.openCenter));
        }

      }catch(e){target.innerHTML=notice('تعذر تحميل هذا القسم: '+(e.message||'تحقق من صلاحيات الحساب.'));}
    }
  }
  async function superAdminReport(){
    const overviewHtml='<section class="super-overview"><div class="super-overview-head"><div><h3>التقرير الشامل للتطبيق</h3><p>مؤشرات المراكز والموظفين والتسجيلات والأمان والملفات.</p></div><button type="button" class="outline small-btn" id="refreshSuperOverview">تحديث</button></div><div id="superAdminOverview">'+notice('جارٍ جمع مؤشرات التطبيق...')+'</div></section>';
    panel('التقرير الشامل للتطبيق',overviewHtml);
    $('refreshSuperOverview').onclick=renderSuperAdminOverview;
    await renderSuperAdminOverview();
  }
  async function showOccasionsAdmin(){
    if(employee?.role!=='super_admin')return;
    const defaultYear=Number(today().slice(0,4))+1;
    panel('المناسبات والتهاني','<p class="super-page-intro">تظهر التهاني تلقائياً داخل التطبيق فقط. المناسبات الثابتة مبرمجة مسبقاً، أما رمضان والعيدان فتُحدّث تواريخها هنا بعد الإعلان الرسمي في سلطنة عُمان.</p>'+
      '<div class="occasion-admin-card"><label for="occasionAdminYear">السنة الميلادية</label><input id="occasionAdminYear" type="number" min="2026" max="2100" value="'+defaultYear+'">'+
      '<div class="occasion-admin-fields">'+
      '<label>بداية شهر رمضان<input id="occasionRamadan" type="date"></label>'+
      '<label>عيد الفطر<input id="occasionEidFitr" type="date"></label>'+
      '<label>عيد الأضحى<input id="occasionEidAdha" type="date"></label>'+
      '</div><p class="occasion-admin-hint">أدخل التاريخ المعتمد لكل مناسبة عند صدور الإعلان العُماني الرسمي. اترك الحقل فارغاً إذا لم يُعلن التاريخ بعد.</p>'+
      '<button type="button" class="primary" id="saveOccasionDates">حفظ تواريخ المناسبات</button><p id="occasionAdminMessage" class="hint" role="status"></p></div>');
    const yearInput=$('occasionAdminYear');
    const fields={ramadan:$('occasionRamadan'),eid_fitr:$('occasionEidFitr'),eid_adha:$('occasionEidAdha')};
    async function loadDates(){
      const year=Number(yearInput.value);
      if(!Number.isInteger(year)||year<2026||year>2100){message('occasionAdminMessage','أدخل سنة صحيحة بين 2026 و2100.',true);return;}
      message('occasionAdminMessage','جارٍ تحميل التواريخ...');
      const {data,error}=await db.from('mudamid_occasion_dates').select('occasion_key,event_date').eq('occasion_year',year);
      if(error){message('occasionAdminMessage','تعذر تحميل تواريخ المناسبات: '+error.message,true);return;}
      Object.entries(fields).forEach(([key,input])=>{input.value=(data||[]).find(row=>row.occasion_key===key)?.event_date||'';});
      message('occasionAdminMessage','يمكنك تحديث التواريخ عند صدور الإعلان الرسمي.');
    }
    yearInput.addEventListener('change',loadDates);
    $('saveOccasionDates').addEventListener('click',async()=>{
      const year=Number(yearInput.value);
      if(!Number.isInteger(year)||year<2026||year>2100){message('occasionAdminMessage','أدخل سنة صحيحة بين 2026 و2100.',true);return;}
      for(const [key,input] of Object.entries(fields)){
        const value=input.value;
        if(value&&Number(value.slice(0,4))!==year){message('occasionAdminMessage','تاريخ كل مناسبة يجب أن يكون ضمن السنة المحددة.',true);return;}
      }
      const button=$('saveOccasionDates');button.disabled=true;button.textContent='جارٍ الحفظ...';
      try{
        for(const [key,input] of Object.entries(fields)){
          let result;
          if(input.value)result=await db.from('mudamid_occasion_dates').upsert({occasion_key:key,occasion_year:year,event_date:input.value,updated_by:employee.id},{onConflict:'occasion_key,occasion_year'});
          else result=await db.from('mudamid_occasion_dates').delete().eq('occasion_key',key).eq('occasion_year',year);
          if(result.error)throw result.error;
        }
        message('occasionAdminMessage','تم حفظ التواريخ بنجاح. ستظهر التهنئة تلقائياً في يومها داخل التطبيق.');
      }catch(error){message('occasionAdminMessage','تعذر حفظ التواريخ: '+error.message,true);}
      finally{button.disabled=false;button.textContent='حفظ تواريخ المناسبات';}
    });
    await loadDates();
  }

  async function showSuperAdminView(view){
    if(employee?.role!=='super_admin')return;
    document.querySelectorAll('[data-super-nav]').forEach(button=>{const active=button.dataset.superNav===view;button.classList.toggle('is-active',active);button.setAttribute('aria-current',active?'page':'false');});
    if(view==='home'){
      refreshAppFeedbackBadge();
      panel('الرئيسية','<section class="super-home-grid">'+
        '<button type="button" class="super-home-card" data-super-home="reports"><span class="super-home-icon">!</span><b>البلاغات</b><small>مراجعة البلاغات ومتابعة معالجتها</small></button>'+
        '<button type="button" class="super-home-card" data-super-home="centers"><span class="super-home-icon">⌂</span><b>المراكز</b><small>المراكز والموظفون ومسؤولو التمريض</small></button>'+
        '<button type="button" class="super-home-card" data-super-home="platform"><span class="super-home-icon">⚙</span><b>إدارة المنصة</b><small>الطلبات ورموز التفعيل والاستعادة وسجل التعديلات</small></button>'+
        '<button type="button" class="super-home-card" data-super-home="report"><span class="super-home-icon">▤</span><b>التقرير الشامل</b><small>مؤشرات التطبيق والأداء والأمان والملفات</small></button>'+
        '<button type="button" class="super-home-card" data-super-home="feedback"><span class="super-home-icon">✎</span><b>ملاحظات التطبيق</b><small>مشكلات واقتراحات وطلبات تطوير</small></button>'+
        '<button type="button" class="super-home-card" data-super-home="occasions"><span class="super-home-icon">✦</span><b>المناسبات والتهاني</b><small>تحديث تواريخ رمضان والعيدين وفق إعلان عُمان</small></button>'+
        '</section><section class="super-home-note"><b>مساحة إدارة موحدة</b><p>اختر القسم من الشريط العلوي للوصول السريع، أو استخدم البطاقات المختصرة أدناه.</p></section>');
      document.querySelectorAll('[data-super-home]').forEach(button=>button.onclick=()=>showSuperAdminView(button.dataset.superHome));
      return;
    }
    if(view==='reports'){await openSection('reports');return;}
    if(view==='experience'){
      const items=[['profile','الملف الوظيفي'],['daily-work','الأعمال اليومية'],['coverage','غرفة المعاينة'],['sterilization','التعقيم'],['reports','البلاغات'],['external-tasks','المهام الخارجية'],['initiatives','المبادرات والإنجازات'],['achievements','منجز والتقارير'],['work-reviews','ملاحظات مسؤول التمريض'],['account','إعدادات الحساب']];
      panel('تجربة الأعمال','<p class="super-page-intro">افتح أي قسم لمعاينة طريقة ظهوره ومتابعة وظائفه ضمن تجربة الموظف ومسؤول التمريض.</p><div class="super-experience-grid">'+items.map(item=>'<button type="button" class="super-experience-tile" data-experience-section="'+item[0]+'"><b>'+item[1]+'</b><span>فتح القسم ←</span></button>').join('')+'</div>');
      document.querySelectorAll('[data-experience-section]').forEach(button=>button.onclick=()=>openSection(button.dataset.experienceSection).catch(error=>alert(error.message||'تعذر فتح القسم.')));
      return;
    }
    if(view==='centers'){await management('centers');return;}
    if(view==='platform'){await management('audit');return;}
    if(view==='report'){await superAdminReport();return;}
    if(view==='feedback'){await appFeedbackAdmin();return;}
    if(view==='occasions'){await showOccasionsAdmin();return;}
  }
  async function openSection(id){
    if(!employee||!sections.includes(id))return;if(id==='management'&&!['super_admin','center_admin'].includes(employee.role))return;
    const handlers={profile,'daily-work':dailyWork,coverage,sterilization,reports,'external-tasks':externalTasks,initiatives,achievements,'work-reviews':employeeReviews,account,management,ejada:()=>window.MudamidEjada?.open()};
    await handlers[id]();
    $('contentPanel').scrollIntoView({behavior:'smooth',block:'start'});
  }
  $('loginForm').addEventListener('submit',signIn);$('registerForm').addEventListener('submit',signUp);$('resetPasswordForm').addEventListener('submit',resetPassword);$('logout').addEventListener('click',logout);
  $('regType').addEventListener('change',syncRegistrationType);syncRegistrationType();
  $('showRegister').onclick=()=>{closeRecoveryPanel();view('register');message('registerMessage','');syncRegistrationType();loadRegistrationCenters();};$('showLogin').onclick=()=>{closeRecoveryPanel();view('login');};$('forgotPassword').onclick=forgotPassword;
  $('recoverSendChoice').onclick=()=>{$('recoveryChoices').hidden=true;$('recoveryRequestForm').hidden=false;$('recoveryCodeForm').hidden=true;};
  $('recoverCodeChoice').onclick=()=>{$('recoveryChoices').hidden=true;$('recoveryRequestForm').hidden=true;$('recoveryCodeForm').hidden=false;};
  $('recoveryBack').onclick=()=>{closeRecoveryPanel();view('login');};
  $('recoveryRequestForm').onsubmit=requestRecovery;
  $('recoveryConfirmRequest').onclick=confirmRecoveryRequest;
  $('recoveryCodeForm').onsubmit=submitRecoveryCode;
  document.querySelectorAll('[data-section]').forEach(b=>b.addEventListener('click',()=>openSection(b.dataset.section).catch(e=>alert(e.message||'حدث خطأ.'))));
  document.querySelectorAll('[data-super-nav]').forEach(button=>button.addEventListener('click',()=>showSuperAdminView(button.dataset.superNav).catch(error=>alert(error.message||'تعذر فتح القسم.'))));
  $('appFeedbackShortcut')?.addEventListener('click',()=>openAppFeedback().catch(error=>alert(error.message||'تعذر فتح الملاحظات.')));
  document.querySelectorAll('[data-summary-period]').forEach(b=>b.addEventListener('click',()=>renderWorkSummary(b.dataset.summaryPeriod)));
  db.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){recoveryMode=true;view('resetPassword');}if(event==='SIGNED_OUT'&&!recoveryMode&&!signingUp){employee=null;if($('appFeedbackShortcut'))$('appFeedbackShortcut').hidden=true;view('login');}});
  async function start(){if(recoveryMode){view('resetPassword');return;}view('login');try{const {data,error}=await db.auth.getSession();if(error)throw error;if(data.session?.user)await loadEmployee(data.session.user);}catch(e){await db.auth.signOut({scope:'local'}).catch(()=>{});view('login');message('loginMessage',e.message||'تعذر استعادة الجلسة.',true);}}
  start();

  // إشعارات وتحديث موثوق للتطبيق المثبّت والمتصفح
  function showUpdateNotice(text){
    let notice=$('mudamidUpdateNotice');
    if(!notice){
      notice=document.createElement('div');
      notice.id='mudamidUpdateNotice';
      notice.setAttribute('role','status');
      notice.setAttribute('aria-live','polite');
      Object.assign(notice.style,{position:'fixed',zIndex:'99999',top:'max(16px, env(safe-area-inset-top))',left:'16px',right:'16px',maxWidth:'440px',margin:'0 auto',padding:'14px 18px',borderRadius:'14px',background:'#176b45',color:'#fff',fontWeight:'700',textAlign:'center',boxShadow:'0 8px 28px rgba(0,0,0,.2)'});
      document.body.appendChild(notice);
    }
    notice.textContent=text;
    notice.hidden=false;
    clearTimeout(notice._timer);
    notice._timer=setTimeout(()=>{notice.hidden=true;},5000);
  }
  try{
    if(sessionStorage.getItem('mudamid_update_completed')==='1'){
      sessionStorage.removeItem('mudamid_update_completed');
      showUpdateNotice('✓ تم تحديث التطبيق بنجاح');
    }
  }catch(e){}
  const appInfoButton=$('appInfoButton');
  const appInfoDialog=$('appInfoDialog');
  const closeAppInfo=$('closeAppInfo');
  const appVersionValue=$('appVersionValue');
  if(appVersionValue)appVersionValue.textContent=document.querySelector('meta[name="app-version"]')?.content||'2026.12.26.05';
  if(appInfoButton&&appInfoDialog)appInfoButton.addEventListener('click',()=>{
    if(appInfoDialog.open)return;
    try{appInfoDialog.showModal();}
    catch(error){appInfoDialog.setAttribute('open','');}
  });
  if(closeAppInfo&&appInfoDialog)closeAppInfo.addEventListener('click',()=>{
    if(typeof appInfoDialog.close==='function')appInfoDialog.close();
    else appInfoDialog.removeAttribute('open');
  });
  if(appInfoDialog)appInfoDialog.addEventListener('click',event=>{
    if(event.target===appInfoDialog){
      if(typeof appInfoDialog.close==='function')appInfoDialog.close();
      else appInfoDialog.removeAttribute('open');
    }
  });
  const refreshAppButton=$('refreshApp');
  const refreshAppLabel=refreshAppButton&&refreshAppButton.firstChild;
  const updateAppBadge=$('updateAppBadge');
  function setUpdateAvailable(available){
    if(!updateAppBadge)return;
    updateAppBadge.hidden=!available;
    if(refreshAppButton)refreshAppButton.classList.toggle('has-update',!!available);
    if(available&&refreshAppButton)refreshAppButton.setAttribute('aria-label','يتوفر تحديث جديد للتطبيق');
    else if(refreshAppButton)refreshAppButton.setAttribute('aria-label','تحديث التطبيق');
  }
  let mudamidSwRegistration=null,lastSwUpdateCheck=0;
  function watchUpdateRegistration(registration){
    if(!registration)return;
    mudamidSwRegistration=registration;
    setUpdateAvailable(!!registration.waiting);
    registration.addEventListener('updatefound',()=>{
      const worker=registration.installing;
      if(!worker)return;
      worker.addEventListener('statechange',()=>{
        if(worker.state==='installed'&&navigator.serviceWorker.controller)setUpdateAvailable(true);
      });
    });
    if(registration.waiting)setUpdateAvailable(true);
    checkMudamidUpdate(true);
  }
  function checkMudamidUpdate(force=false){
    if(!mudamidSwRegistration||!navigator.onLine)return;
    const now=Date.now();
    if(!force&&now-lastSwUpdateCheck<60000)return;
    lastSwUpdateCheck=now;
    mudamidSwRegistration.update().then(()=>{
      setUpdateAvailable(!!mudamidSwRegistration.waiting);
    }).catch(()=>{});
  }
  if('serviceWorker' in navigator){
    const currentWorkerUrl=new URL('./sw.js?v=20261230-05',location.href).href;
    navigator.serviceWorker.register(currentWorkerUrl,{updateViaCache:'none'})
      .then(watchUpdateRegistration).catch(error=>console.warn('MUDAMID service worker update:',error));
    navigator.serviceWorker.addEventListener('controllerchange',()=>setUpdateAvailable(false));
    window.addEventListener('pageshow',()=>checkMudamidUpdate(true));
    window.addEventListener('focus',()=>checkMudamidUpdate());
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible')checkMudamidUpdate(true);
    });
  }
  // عند تفعيل عامل خدمة جديد، أعد تحميل الواجهة مرة واحدة لتشغيل الملفات المحدّثة.
  let automaticControllerReload=false;
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(automaticControllerReload||(refreshAppButton&&refreshAppButton.disabled))return;
    automaticControllerReload=true;
    try{sessionStorage.setItem('mudamid_update_completed','1');}catch(e){}
    const target=new URL(location.href);
    target.searchParams.set('mudamid_refresh',String(Date.now()));
    location.replace(target.href);
  });
  if(refreshAppButton)refreshAppButton.addEventListener('click',async()=>{
    if(refreshAppButton.disabled)return;
    refreshAppButton.disabled=true;
    refreshAppLabel.textContent='جارٍ فحص التحديث...';
    let reloading=false,controllerChanged=false;
    const reloadAfterUpdate=()=>{
      if(reloading)return;
      reloading=true;
      try{sessionStorage.setItem('mudamid_update_completed','1');}catch(e){}
      const target=new URL(location.href);
      target.searchParams.set('mudamid_refresh',String(Date.now()));
      location.replace(target.href);
    };
    const onControllerChange=()=>{
      controllerChanged=true;
      showUpdateNotice('✓ اكتمل تنزيل التحديث، جارٍ تشغيله...');
      setTimeout(reloadAfterUpdate,80);
    };
    try{
      if(!('serviceWorker' in navigator)){
        showUpdateNotice('تحديث التطبيق غير مدعوم في هذا المتصفح.');
        return;
      }
      navigator.serviceWorker.addEventListener('controllerchange',onControllerChange,{once:true});
      const currentWorkerUrl=new URL('./sw.js?v=20261230-05',location.href).href;
      const registration=await navigator.serviceWorker.register(currentWorkerUrl,{updateViaCache:'none'});
      if(registration.waiting){
        setUpdateAvailable(true);
        registration.waiting.postMessage({type:'SKIP_WAITING'});
        setUpdateAvailable(true);
        showUpdateNotice('يوجد تحديث جاهز، جارٍ تشغيله...');
        return;
      }
      let installing=registration.installing;
      const found=()=>{
        installing=registration.installing;
        if(installing)installing.addEventListener('statechange',()=>{
          if(installing.state==='installed'&&navigator.serviceWorker.controller){
            showUpdateNotice('تم تنزيل التحديث، جارٍ تشغيله...');
          }
        });
      };
      registration.addEventListener('updatefound',found,{once:true});
      await registration.update();
      if(!installing&&registration.installing)installing=registration.installing;
      if(installing){
        await Promise.race([
          new Promise(resolve=>{
            const check=()=>{
              if(['installed','activated','redundant'].includes(installing.state))resolve();
            };
            installing.addEventListener('statechange',check);
            check();
          }),
          new Promise(resolve=>setTimeout(resolve,10000))
        ]);
      }
      if(reloading||controllerChanged)return;
      if(registration.waiting){
        registration.waiting.postMessage({type:'SKIP_WAITING'});
        showUpdateNotice('تم تنزيل التحديث، جارٍ تشغيله...');
        return;
      }
      if(controllerChanged)return;
      setUpdateAvailable(false);
      showUpdateNotice('التطبيق محدّث بالفعل');
    }catch(error){
      console.error('MUDAMID update check failed:',error);
      const detail=error&&error.name?error.name+(error.message?': '+error.message:''):'خطأ غير معروف';
      showUpdateNotice(navigator.onLine===false?'لا يوجد اتصال بالإنترنت حالياً. تعذّر فحص التحديث.':'تعذّر فحص التحديث ('+detail+'). أعد المحاولة بعد التأكد من الاتصال.');
    }finally{
      if(!reloading){
        refreshAppButton.disabled=false;
        refreshAppLabel.textContent='↻ تحديث';
      }
    }
  });

  // تثبيت التطبيق مع إرشادات تختلف حسب الجهاز والمتصفح
  let installPromptEvent = null;
  const installButton = $('installApp');
  const installHelp = $('installHelp');
  const closeInstallHelp = () => { if(installHelp)installHelp.hidden=true; };
  const isAppInstalled = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  function refreshInstallButton(){
    if(!installButton)return;
    if(isAppInstalled()){
      installButton.textContent='✓ التطبيق مثبت';
      installButton.disabled=true;
      installButton.setAttribute('aria-label','تطبيق MUDAMID مثبت بالفعل');
    }else{
      installButton.textContent='＋ تثبيت التطبيق';
      installButton.disabled=false;
    }
  }
  function showInstallGuide(){
    if(!installHelp)return;
    const ua=navigator.userAgent||'';
    const platform=navigator.platform||'';
    const isIOS=/iPhone|iPad|iPod/i.test(ua)||(platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const isIOSBrowser=/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    const isAndroid=/Android/i.test(ua);
    const isEdge=/EdgA?\//i.test(ua)||/EdgiOS/i.test(ua);
    const isChrome=/Chrome\//i.test(ua)||/CriOS/i.test(ua);
    const isSamsung=/SamsungBrowser/i.test(ua);
    const isFirefox=/Firefox\//i.test(ua)||/FxiOS/i.test(ua);
    const isMac=/Macintosh|MacIntel/i.test(ua+' '+platform);
    const isSafari=/Safari\//i.test(ua)&&!/Chrome|CriOS|Edg|FxiOS|OPR|SamsungBrowser/i.test(ua);
    let intro='اتبع الخطوات التالية لإضافة MUDAMID إلى جهازك.';
    let steps=[];
    let note='قد تختلف أسماء الخيارات ومواقعها قليلاً حسب إصدار المتصفح.';
    if(isIOS&&isIOSBrowser){
      intro='هذا المتصفح لا يتيح تثبيت MUDAMID مباشرة. افتح الرابط في Safari أولاً.';
      steps=['افتح قائمة المشاركة في المتصفح الحالي.','اختر «فتح في Safari» إن ظهر الخيار، أو انسخ الرابط وافتح Safari والصقه.','في Safari اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»، وبعدها اضغط «إضافة».'];
      note='يعمل التثبيت من Safari على iPhone وiPad؛ لا تستخدم نافذة التصفح داخل تطبيق آخر.';
    }else if(isIOS&&isSafari){
      intro='إضافة MUDAMID إلى الشاشة الرئيسية على iPhone أو iPad:';
      steps=['اضغط زر المشاركة في Safari.','مرّر الخيارات واختر «إضافة إلى الشاشة الرئيسية».','اضغط «إضافة»؛ ستظهر أيقونة MUDAMID على الشاشة الرئيسية.'];
      note='إذا لم يظهر الخيار، افتح الرابط مباشرة في Safari وليس داخل متصفح تطبيق آخر.';
    }else if(isAndroid&&(isChrome||isEdge)&&!isSamsung){
      intro='يمكنك تثبيت MUDAMID كتطبيق على جهاز Android:';
      steps=['اضغط قائمة المتصفح (⋮) أعلى الشاشة.','اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».','اتبع رسالة التأكيد لإكمال الإضافة.'];
      note='إذا ظهر زر تثبيت مباشر في المتصفح، يمكنك استخدامه بدلاً من القائمة.';
    }else if(isAndroid&&isSamsung){
      intro='لإضافة MUDAMID على جهاز Android باستخدام Samsung Internet:';
      steps=['افتح قائمة المتصفح.','اختر «إضافة صفحة إلى» ثم «الشاشة الرئيسية»، إذا ظهر الخيار.','أكد الإضافة إلى الشاشة الرئيسية.'];
      note='قد تختلف تسمية الخيار حسب إصدار Samsung Internet.';
    }else if(isMac&&isSafari){
      intro='على جهاز Mac باستخدام Safari:';
      steps=['افتح موقع MUDAMID في Safari.','من شريط القوائم اختر File (ملف).','اختر Add to Dock (إضافة إلى Dock) وأكد الإضافة.'];
      note='يتوفر خيار Add to Dock في إصدارات macOS الحديثة المدعومة.';
    }else if(isFirefox){
      intro='هذا المتصفح لا يوفر تثبيت تطبيقات الويب بالطريقة نفسها التي يوفرها Chrome وEdge.';
      steps=['افتح MUDAMID في Google Chrome أو Microsoft Edge.','استخدم زر التثبيت إن ظهر، أو افتح قائمة المتصفح واختر تثبيت التطبيق.'];
      note='يمكنك حفظ الصفحة في العلامات المرجعية في Firefox للوصول السريع.';
    }else if(isChrome||isEdge){
      intro='على الكمبيوتر باستخدام Chrome أو Edge:';
      steps=['ابحث عن رمز التثبيت في شريط العنوان إن ظهر.','أو افتح قائمة المتصفح (⋮).','في Chrome اختر «حفظ ومشاركة» ثم «تثبيت الصفحة كتطبيق»؛ وفي Edge اختر «التطبيقات» ثم «تثبيت هذا الموقع كتطبيق».','أكد التثبيت عند ظهور النافذة.'];
      note='قد تختلف القوائم حسب إصدار المتصفح. ظهور خيار التثبيت يعتمد أيضاً على استيفاء الموقع لمتطلبات المتصفح.';
    }else{
      intro='لأفضل تجربة تثبيت، افتح MUDAMID في متصفح يدعم تطبيقات الويب.';
      steps=['على iPhone أو iPad استخدم Safari ثم «مشاركة» ثم «إضافة إلى الشاشة الرئيسية».','على Android استخدم Chrome ثم قائمة (⋮) ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».','على الكمبيوتر استخدم Chrome أو Edge وابحث عن خيار «تثبيت التطبيق» في القائمة.'];
      note='إذا لم يظهر خيار التثبيت، حدّث المتصفح أو جرّب أحد المتصفحات المذكورة.';
    }
    $('installHelpTitle').textContent='تثبيت MUDAMID';
    $('installHelpIntro').textContent=intro;
    $('installSteps').innerHTML=steps.map(step=>'<li>'+step+'</li>').join('');
    const noteEl=installHelp.querySelector('.install-note');
    if(noteEl)noteEl.textContent=note;
    installHelp.hidden=false;
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    installPromptEvent=event;
    refreshInstallButton();
  });
  window.addEventListener('appinstalled',()=>{
    installPromptEvent=null;
    refreshInstallButton();
    closeInstallHelp();
  });
  if(installButton)installButton.addEventListener('click',async()=>{
    if(isAppInstalled()){refreshInstallButton();return;}
    if(installPromptEvent){
      const promptEvent=installPromptEvent;
      installPromptEvent=null;
      await promptEvent.prompt();
      await promptEvent.userChoice.catch(()=>null);
      refreshInstallButton();
      return;
    }
    showInstallGuide();
  });
  if($('closeInstallHelp'))$('closeInstallHelp').addEventListener('click',closeInstallHelp);
  if($('installHelpDone'))$('installHelpDone').addEventListener('click',closeInstallHelp);
  if(installHelp)installHelp.addEventListener('click',event=>{if(event.target===installHelp)closeInstallHelp();});
  refreshInstallButton();

})();