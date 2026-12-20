
'use strict';

(() => {
  const SUPABASE_URL = 'https://xtwsdhpwqfozxmxbyvyu.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_QTQxU5mAdUij3c8gPhjgvQ_KBQgBr7T';

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const $ = (id) => document.getElementById(id);

  const loginSection = $('login');
  const resetSection = $('resetPassword');
  const dashboard = $('dashboard');
  const loginForm = $('loginForm');
  const resetForm = $('resetPasswordForm');
  const loginMessage = $('loginMessage');
  const resetMessage = $('resetMessage');
  const logoutButton = $('logout');
  const welcomeTitle = $('welcomeTitle');
  const employeeInfo = $('employeeInfo');
  const motivationText = $('motivationText');
  const contentPanel = $('contentPanel');

  let currentEmployee = null;
  let recoveryMode = window.location.hash.includes('type=recovery');

  const messages = [
    'عملك الإنساني رسالة، وأثرك الطيب يبقى.',
    'كل مريض يجد منك اهتماماً يستحق رعايتك.',
    'إخلاصك في التفاصيل يصنع فرقاً كبيراً.',
    'أنت جزء مهم من نجاح المنظومة الصحية.',
    'ابتسامتك واهتمامك قد يخففان عن مريض الكثير.',
    'العطاء في العمل الصحي مسؤولية وشرف.',
    'كل يوم فرصة جديدة لتقديم الأفضل.',
    'جهدك اليوم يصنع فرقاً في حياة الآخرين.',
    'كن فخوراً برسالتك وبما تقدمه لمجتمعك.',
    'العمل المتقن يبدأ بالاهتمام بأبسط التفاصيل.',
    'وراء كل خدمة صحية ناجحة فريق مخلص مثلك.',
    'رحمتك بالمريض قيمة لا تقاس بالأرقام.',
    'الالتزام والإتقان طريقك للتميز.',
    'أعمالك الصغيرة قد تصنع أثراً كبيراً.',
    'استمر في التعلم، فخبرتك تنمو كل يوم.',
    'المضمد المتميز يجمع بين المهارة والإنسانية.',
    'أمانة العمل الصحي تبدأ منك.',
    'تعاونك مع زملائك يقوي الفريق بأكمله.',
    'كل جهد صادق يستحق التقدير.',
    'شكراً لكونك جزءاً من خدمة صحة المجتمع.'
  ];

  const sections = {
    'daily-work': {
      title: 'سجل الأعمال اليومية',
      description: 'توثيق الأعمال اليومية والكميات المنجزة، مثل تجهيز القطن والشاش.'
    },
    'coverage': {
      title: 'تغطية غرفة المعاينة',
      description: 'تسجيل فترة تغطية غرفة المعاينة من وقت البداية إلى وقت النهاية.'
    },
    'sterilization': {
      title: 'سجل التعقيم',
      description: 'توثيق الأدوات المعقمة وكمياتها وتاريخ التعقيم والملاحظات.'
    },
    'reports': {
      title: 'رفع بلاغ',
      description: 'إرسال بلاغ عن الأعطال أو المشكلات أو نقص المستلزمات لمراجعته ومتابعته.'
    },
    'external-tasks': {
      title: 'المهام الخارجية',
      description: 'توثيق التكليفات والمهام المنفذة خارج المركز.'
    },
    'initiatives': {
      title: 'مبادرات وإنجازات المركز',
      description: 'توثيق المبادرات والإنجازات ومتابعة اعتمادها.'
    },
    'achievements': {
      title: 'منجز والتقارير',
      description: 'استعراض تقارير الأعمال والإنجازات حسب الفترة.'
    },
    'cv': {
      title: 'السيرة الذاتية',
      description: 'استعراض السيرة الوظيفية وسجل الانتقال بين المراكز.'
    },
    'profile': {
      title: 'الملف الوظيفي',
      description: 'عرض البيانات الوظيفية والبيانات الشخصية وسجل المراكز.'
    },
    'account': {
      title: 'إعدادات الحساب',
      description: 'إعدادات الحساب وكلمة المرور.'
    },
    'management': {
      title: 'إدارة المركز والمنصة',
      description: 'إدارة الموظفين وطلبات التسجيل والمركز وفق صلاحيات الحساب.'
    }
  };

  function setMessage(element, message, isError = false) {
    if (!element) return;
    element.textContent = message || '';
    element.classList.toggle('error', Boolean(isError));
  }

  function setFormBusy(form, busy, busyText) {
    if (!form) return;

    const button = form.querySelector('button[type="submit"]');
    if (!button) return;

    if (busy) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = busyText;
    } else {
      button.disabled = false;
      if (button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
        delete button.dataset.originalText;
      }
    }
  }

  function showLogin(message = '') {
    loginSection.hidden = false;
    resetSection.hidden = true;
    dashboard.hidden = true;
    logoutButton.hidden = true;
    setMessage(loginMessage, message, Boolean(message));
  }

  function showReset(message = '', isError = false) {
    loginSection.hidden = true;
    resetSection.hidden = false;
    dashboard.hidden = true;
    logoutButton.hidden = true;
    setMessage(resetMessage, message, isError);
  }

  function chooseMotivation() {
    let previous = -1;

    try {
      previous = Number(localStorage.getItem('mudamid_last_motivation'));
    } catch (_) {}

    let next = Math.floor(Math.random() * messages.length);

    if (messages.length > 1 && next === previous) {
      next = (next + 1) % messages.length;
    }

    try {
      localStorage.setItem('mudamid_last_motivation', String(next));
    } catch (_) {}

    return messages[next];
  }

  function roleName(role) {
    const names = {
      super_admin: 'المسؤول العام للمنصة',
      center_admin: 'مسؤول المركز الصحي',
      employee: 'موظف'
    };

    return names[role] || 'موظف';
  }

  function showDashboard() {
    loginSection.hidden = true;
    resetSection.hidden = true;
    dashboard.hidden = false;
    logoutButton.hidden = false;

    welcomeTitle.textContent = `مرحباً، ${currentEmployee.full_name}`;
    employeeInfo.textContent = roleName(currentEmployee.role);
    motivationText.textContent = chooseMotivation();

    const managementTile = document.querySelector('[data-admin-only="true"]');

    if (managementTile) {
      managementTile.hidden = ![
        'super_admin',
        'center_admin'
      ].includes(currentEmployee.role);
    }

    contentPanel.innerHTML = `
      <h2>مرحباً بك في MUDAMID</h2>
      <p>اختر أحد الأقسام للمتابعة.</p>
      <div class="notice">
        يرجى اختيار القسم المطلوب. ستظهر وظائف كل قسم عند اكتمال ربطه بقاعدة البيانات والصلاحيات.
        لا تُعرض بيانات تجريبية على أنها سجلات حقيقية.
      </div>
    `;
  }

  async function loadEmployee(user) {
    const { data, error } = await db
      .from('employees')
      .select('id, full_name, username, role, center_id, is_active')
      .eq('auth_user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      throw new Error('تعذر التحقق من الملف الوظيفي. يرجى المحاولة مرة أخرى.');
    }

    if (!data) {
      throw new Error('لا يوجد ملف وظيفي نشط مرتبط بهذا الحساب. يرجى مراجعة مسؤول المنصة.');
    }

    currentEmployee = data;
    showDashboard();
  }

  async function handleLogin(event) {
    event.preventDefault();

    setMessage(loginMessage, '');

    const email = $('email').value.trim();
    const password = $('password').value;

    if (!email || !password) {
      setMessage(loginMessage, 'يرجى إدخال البريد الإلكتروني وكلمة المرور.', true);
      return;
    }

    setFormBusy(loginForm, true, 'جارٍ تسجيل الدخول...');

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw new Error('تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور.');
      }

      if (!data.user) {
        throw new Error('لم يتم العثور على بيانات الحساب.');
      }

      await loadEmployee(data.user);

    } catch (error) {
      currentEmployee = null;

      try {
        await db.auth.signOut({ scope: 'local' });
      } catch (_) {}

      showLogin(error.message || 'حدث خطأ أثناء تسجيل الدخول.');
    } finally {
      setFormBusy(loginForm, false);
    }
  }

  async function handlePasswordReset(event) {
    event.preventDefault();

    setMessage(resetMessage, '');

    const password = $('newPassword').value;
    const confirmation = $('confirmPassword').value;

    if (password.length < 8) {
      setMessage(resetMessage, 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.', true);
      return;
    }

    if (password !== confirmation) {
      setMessage(resetMessage, 'كلمتا المرور غير متطابقتين.', true);
      return;
    }

    setFormBusy(resetForm, true, 'جارٍ حفظ كلمة المرور...');

    try {
      const { error } = await db.auth.updateUser({
        password
      });

      if (error) {
        throw error;
      }

      recoveryMode = false;

      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch (_) {}

      await db.auth.signOut({ scope: 'local' });

      showLogin('تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.');

    } catch (error) {
      showReset(error.message || 'تعذر تغيير كلمة المرور. حاول مرة أخرى.', true);
    } finally {
      setFormBusy(resetForm, false);
    }
  }

  async function handleLogout() {
    logoutButton.disabled = true;

    try {
      const { error } = await db.auth.signOut();

      if (error) {
        throw error;
      }

      currentEmployee = null;
      showLogin('تم تسجيل الخروج بنجاح.');

    } catch (_) {
      logoutButton.disabled = false;
      alert('تعذر تسجيل الخروج. يرجى المحاولة مرة أخرى.');
    }
  }

  function openSection(sectionId) {
    const section = sections[sectionId];

    if (!section || !currentEmployee) return;

    if (
      sectionId === 'management' &&
      !['super_admin', 'center_admin'].includes(currentEmployee.role)
    ) {
      return;
    }

    contentPanel.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = section.title;

    const description = document.createElement('p');
    description.textContent = section.description;

    const notice = document.createElement('div');
    notice.className = 'notice';
    notice.textContent =
      'هذا القسم لم يتم تفعيل وظائفه وربطه بقاعدة البيانات بعد. لن يتم حفظ أي سجل من هذه الصفحة حالياً.';

    const backButton = document.createElement('button');
    backButton.type = 'button';
    backButton.className = 'outline';
    backButton.textContent = 'العودة إلى الأقسام';
    backButton.addEventListener('click', () => {
      contentPanel.innerHTML = `
        <h2>لوحة الأقسام</h2>
        <p>اختر القسم الذي تريد العمل عليه.</p>
      `;
    });

    contentPanel.append(heading, description, notice, backButton);

    contentPanel.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  loginForm.addEventListener('submit', handleLogin);
  resetForm.addEventListener('submit', handlePasswordReset);
  logoutButton.addEventListener('click', handleLogout);

  document.querySelectorAll('[data-section]').forEach((tile) => {
    tile.addEventListener('click', () => {
      openSection(tile.dataset.section);
    });
  });

  db.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      recoveryMode = true;
      showReset();
    }

    if (event === 'SIGNED_OUT' && !recoveryMode) {
      currentEmployee = null;
      showLogin();
    }
  });

  async function startApp() {
    if (recoveryMode) {
      showReset();
      return;
    }

    showLogin();

    try {
      const { data, error } = await db.auth.getSession();

      if (error) throw error;

      const user = data.session?.user;

      if (user) {
        await loadEmployee(user);
      }
    } catch (error) {
      currentEmployee = null;
      showLogin(error.message || 'تعذر استعادة جلسة الدخول.');
    }
  }

  startApp();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
