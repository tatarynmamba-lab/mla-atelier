const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary-menu');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menu.textContent = open ? '×' : '☰';
}

menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const summary = document.querySelector('#summary');
const statusText = document.querySelector('#status');
const read = (field) => document.getElementById(field).value.trim();
document.querySelector('#brief').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = read('name');
  const idea = read('idea');
  const lines = [
    'Здравствуйте, MLA ATELIER!',
    name && 'Меня зовут ' + name + '.',
    'Хочу обсудить создание одежды.',
    'Вещь: ' + (read('garment-type') || 'хочу обсудить идею образа') + '.',
    'Силуэт: ' + read('fit') + '.',
    'Цвет: ' + (read('color') || 'хочу обсудить') + '.',
    idea && 'Мои пожелания: ' + idea,
    'Подскажите, пожалуйста, возможные материалы, стоимость и сроки.'
  ];
  summary.value = lines.filter(Boolean).join('\n');
  document.querySelector('#result').hidden = false;
  statusText.textContent = 'Текст готов. Заявка не отправлена.';
  summary.focus();
});

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(summary.value);
    statusText.textContent = 'Текст скопирован.';
  } catch {
    summary.focus();
    summary.select();
    statusText.textContent = 'Текст выделен. Выберите «Копировать».';
  }
});
