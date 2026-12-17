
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
  login.hidden = true;
  resetPassword.hidden = true;
  dashboard.hidden = false;

  document.getElementById('employeeInfo').textContent =
    employee.full_name;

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

async function loadEmployee() {
  const {
    data: { user },
    error
  } = await db.auth.getUser();

  if (error || !user) {
    showLogin();
    return false;
  }

  const result = await db
    .from('employees')
    .select('id, full_name, username, role, center_id')
    .eq('auth_user_id', user.id)
    .single();

  if (result.error || !result.data) {
    await db.auth.signOut();
    loginError.textContent =
      'لم يتم العثور على سجل الموظف. يرجى مراجعة المسؤول.';
    showLogin();
    return false;
  }

  employee = result.data;
  showDashboard();
  return true;
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  loginError.textContent = '';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const button = loginForm.querySelector('button');

  button.disabled = true;
  button.textContent = 'جارٍ تسجيل الدخول...';

  try {
    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      loginError.textContent = 'خطأ Supabase: ' + error.message;
      return;
    }

    await loadEmployee();

  } catch (error) {
    loginError.textContent =
      'حدث خطأ في الاتصال. حاول مرة أخرى.';
  } finally {
    button.disabled = false;
    button.textContent = 'تسجيل الدخول';
  }
});

document.getElementById('logout').addEventListener('click', async () => {
  await db.auth.signOut();

  employee = null;
  loginForm.reset();
  showLogin();
});

document.querySelectorAll('.tile').forEach(tile => {
  tile.addEventListener('click', () => {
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

    message.textContent =
      'تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.';

    await db.auth.signOut();

    employee = null;
    recoveryMode = false;
    resetForm.reset();

    showLogin();

  } catch (error) {
    message.textContent =
      'حدث خطأ أثناء الحفظ. حاول مرة أخرى.';
  } finally {
    button.disabled = false;
    button.textContent = 'حفظ كلمة المرور';
  }
});

async function startApp() {
  showLogin();

  db.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      showResetPassword();
    }

    if (event === 'SIGNED_OUT') {
      employee = null;
      recoveryMode = false;
      showLogin();
    }
  });

  if (recoveryMode) {
    showResetPassword();
    return;
  }

  const { data, error } = await db.auth.getSession();

  if (error) {
    showLogin();
    return;
  }

  if (recoveryMode) {
    showResetPassword();
    return;
  }

  if (data.session) {
    await loadEmployee();
  } else {
    showLogin();
  }
}

startApp();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
