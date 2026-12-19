
const SUPABASE_URL = 'https://xtwsdhpwqfozxmxbyvyu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_QTQxU5mAdUij3c8gPhjgvQ_KBQgBr7T';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const login = document.getElementById('login');
const dashboard = document.getElementById('dashboard');
const resetPassword = document.getElementById('resetPassword');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const taskList = document.getElementById('taskList');
const resetForm = document.getElementById('resetPasswordForm');

let employee = null;
let recoveryMode = window.location.hash.includes('type=recovery');

const tasks = [
  'تجهيز غرفة الفحص',
  'تحضير الأدوات والمستلزمات',
  'مساعدة الفريق أثناء استقبال المراجعين',
  'متابعة نظافة وترتيب مكان العمل'
];

function showLogin() {
  login.hidden = false;
  dashboard.hidden = true;
  resetPassword.hidden = true;
}

function showResetPassword() {
  recoveryMode = true;
  login.hidden = true;
  dashboard.hidden = true;
  resetPassword.hidden = false;
}

function showDashboard() {
  if (!employee) {
    showLogin();
    return;
  }

  login.hidden = true;
  resetPassword.hidden = true;
  dashboard.hidden = false;

  document.getElementById('employeeInfo').textContent =
    employee.full_name || employee.username || '';

  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach(task => {
    const label = document.createElement('label');
    label.className = 'task';

    const check = document.createElement('input');
    check.type = 'checkbox';

    check.addEventListener('change', () => {
      label.classList.toggle('done', check.checked);

      document.getElementById('doneCount').textContent =
        document.querySelectorAll('.task input:checked')
          .length.toLocaleString('ar');
    });

    const text = document.createElement('span');
    text.textContent = task;

    label.append(check, text);
    taskList.append(label);
  });
}

async function clearLocalSession() {
  const { error } = await db.auth.signOut({
    scope: 'local'
  });

  if (error) {
    throw error;
  }

  employee = null;
}

async function loadEmployee() {
  try {
    const {
      data: { user },
      error: userError
    } = await db.auth.getUser();

    if (userError || !user) {
      await clearLocalSession();
      showLogin();
      return false;
    }

    const result = await db
      .from('employees')
      .select('id, full_name, username, role, center_id')
      .eq('auth_user_id', user.id)
      .single();

    if (result.error || !result.data) {
      await clearLocalSession();

      loginError.textContent =
        'لم يتم العثور على سجل الموظف. يرجى مراجعة المسؤول.';

      showLogin();
      return false;
    }

    employee = result.data;
    showDashboard();

    return true;

  } catch (error) {
    employee = null;
    showLogin();

    loginError.textContent =
      'تعذر التحقق من الحساب. تحقق من الاتصال بالإنترنت وحاول مرة أخرى.';

    return false;
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  employee = null;
  showLogin();
  loginError.textContent = '';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const button = loginForm.querySelector('button');

  button.disabled = true;
  button.textContent = 'جارٍ التحقق من الحساب...';

  try {
    // إزالة أي جلسة قديمة من هذا المتصفح قبل محاولة الدخول
    await clearLocalSession();

    const { data, error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data.user) {
      employee = null;
      showLogin();

      loginError.textContent =
        'البريد الإلكتروني أو كلمة المرور غير صحيحة.';

      return;
    }

    // لا تظهر لوحة التحكم إلا بعد التحقق من حساب الموظف
    const loaded = await loadEmployee();

    if (!loaded) {
      employee = null;
      showLogin();
    }

  } catch (error) {
    employee = null;
    showLogin();

    loginError.textContent =
      'تعذر تسجيل الدخول. تحقق من الإنترنت وحاول مرة أخرى.';

  } finally {
    button.disabled = false;
    button.textContent = 'تسجيل الدخول';
  }
});

document.getElementById('logout').addEventListener('click', async () => {
  const button = document.getElementById('logout');

  button.disabled = true;

  try {
    await clearLocalSession();

    loginForm.reset();
    showLogin();

  } catch (error) {
    loginError.textContent = 'تعذر تسجيل الخروج. حاول مرة أخرى.';
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll('.tile').forEach(tile => {
  tile.addEventListener('click', () => {
    if (!employee) {
      showLogin();
      return;
    }

    const names = {
      tasks: 'المهام اليومية',
      attendance: 'الحضور والانصراف',
      sterilization: 'سجل التعقيم',
      reports: 'التقارير'
    };

    document.querySelector('#contentPanel h2').textContent =
      names[tile.dataset.section];

    if (tile.dataset.section !== 'tasks') {
      taskList.innerHTML =
        '<p class="muted">سيتم تجهيز هذا القسم في المرحلة التالية.</p>';
    } else {
      renderTasks();
    }
  });
});

resetForm.addEventListener('submit', async event => {
  event.preventDefault();

  const password = document.getElementById('newPassword').value;
  const confirmPassword =
    document.getElementById('confirmPassword').value;

  const message = document.getElementById('resetError');
  const button = resetForm.querySelector('button');

  message.textContent = '';

  if (password.length < 8) {
    message.textContent =
      'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
    return;
  }

  if (password !== confirmPassword) {
    message.textContent = 'كلمتا المرور غير متطابقتين.';
    return;
  }

  button.disabled = true;
  button.textContent = 'جارٍ الحفظ...';

  try {
    const { error } = await db.auth.updateUser({ password });

    if (error) {
      message.textContent =
        'تعذر تغيير كلمة المرور: ' + error.message;
      return;
    }

    await clearLocalSession();

    employee = null;
    recoveryMode = false;
    resetForm.reset();

    showLogin();

    loginError.textContent =
      'تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.';

  } catch (error) {
    message.textContent =
      'حدث خطأ أثناء الحفظ. حاول مرة أخرى.';

  } finally {
    button.disabled = false;
    button.textContent = 'حفظ كلمة المرور';
  }
});

// التعامل مع أحداث المصادقة
db.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    showResetPassword();
  }

  if (event === 'SIGNED_OUT') {
    employee = null;
    showLogin();
  }
});

// التحقق من الجلسة عند فتح التطبيق
async function startApp() {
  showLogin();

  if (recoveryMode) {
    showResetPassword();
    return;
  }

  try {
    const { data, error } = await db.auth.getSession();

    if (error || !data.session) {
      employee = null;
      showLogin();
      return;
    }

    // التحقق من صلاحية الجلسة ومن سجل الموظف على الخادم
    await loadEmployee();

  } catch (error) {
    employee = null;
    showLogin();
  }
}

startApp();

// تحديث ملفات التطبيق عند توفر إصدار جديد
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(
      './sw.js?v=20261219-2',
      { updateViaCache: 'none' }
    ).then(registration => {
      registration.update();
    }).catch(error => {
      console.error('Service Worker:', error);
    });
  });
}
