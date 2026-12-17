const login = document.getElementById('login');
const dashboard = document.getElementById('dashboard');
const tasks = ['تجهيز غرفة الفحص','تحضير الأدوات والمستلزمات','مساعدة الفريق أثناء استقبال المراجعين','متابعة نظافة وترتيب مكان العمل'];
const taskList = document.getElementById('taskList');

function renderTasks(){
  taskList.innerHTML = '';
  tasks.forEach((task, i) => {
    const label = document.createElement('label');
    label.className = 'task';
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.addEventListener('change', () => {
      label.classList.toggle('done', check.checked);
      document.getElementById('doneCount').textContent =
        document.querySelectorAll('.task input:checked').length.toLocaleString('ar');
    });
    const text = document.createElement('span');
    text.textContent = task;
    label.append(check, text);
    taskList.append(label);
  });
}
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  login.hidden = true;
  dashboard.hidden = false;
  renderTasks();
});
document.getElementById('logout').addEventListener('click', () => {
  dashboard.hidden = true;
  login.hidden = false;
});
document.querySelectorAll('.tile').forEach(tile => tile.addEventListener('click', () => {
  const names = {tasks:'المهام اليومية',attendance:'الحضور والانصراف',sterilization:'سجل التعقيم',reports:'التقارير'};
  document.querySelector('#contentPanel h2').textContent = names[tile.dataset.section];
  if(tile.dataset.section !== 'tasks'){
    taskList.innerHTML = '<p class="muted">سيتم تجهيز هذا القسم في المرحلة التالية.</p>';
  } else renderTasks();
}));
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{}));
