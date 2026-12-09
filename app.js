const apiBase = 'https://mla-atelier-kazan.tatarynmamba.chatgpt.site/api/';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary-menu');
const header = menu.closest('header');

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
function closeOutsideMenu(event) {
  if (nav.classList.contains('open') && !header.contains(event.target)) showMenu(false);
}
document.addEventListener('focusin', closeOutsideMenu);
document.addEventListener('click', closeOutsideMenu);
matchMedia('(max-width: 930px)').addEventListener('change', () => showMenu(false));

const title = document.querySelector('#hero-title');
const intro = document.querySelector('#hero-intro');
const defaultTitle = [...title.childNodes].map(node => node.cloneNode(true));
const defaultIntro = [...intro.childNodes].map(node => node.cloneNode(true));
let refreshNumber = 0;

function showSetting(element, value, originalNodes) {
  if (typeof value === 'string' && value.trim()) {
    element.textContent = value.trim();
  } else {
    element.replaceChildren(...originalNodes.map(node => node.cloneNode(true)));
  }
}

async function refreshSettings() {
  const request = ++refreshNumber;
  try {
    const response = await fetch(apiBase + 'site', {cache: 'no-store', credentials: 'omit'});
    if (!response.ok) return;
    const settings = await response.json();
    if (request !== refreshNumber || !settings || typeof settings !== 'object') return;
    showSetting(title, settings.title, defaultTitle);
    showSetting(intro, settings.intro, defaultIntro);
  } catch {
    // The local storefront stays usable during a temporary service outage.
  }
}
window.addEventListener('pageshow', refreshSettings);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshSettings();
});
window.setInterval(() => { if (!document.hidden) refreshSettings(); }, 60000);

const briefForm = document.querySelector('#brief');
const sendForm = document.querySelector('#result');
const summary = document.querySelector('#summary');
const contactInput = document.querySelector('#reply-contact');
const sendButton = document.querySelector('#send');
const statusText = document.querySelector('#status');
const copyStatus = document.querySelector('#copy-status');
const read = (field) => document.getElementById(field).value.trim();
const pendingKey = 'mla-request-receipt-v1';
let lastRequest;
try { lastRequest = JSON.parse(sessionStorage.getItem(pendingKey)); } catch {}

function messageText() {
  const name = read('name');
  const idea = read('idea');
  return [
    'Здравствуйте, MLA ATELIER!',
    name && 'Меня зовут ' + name + '.',
    'Хочу обсудить создание одежды.',
    'Вещь: ' + (read('garment-type') || 'хочу обсудить идею образа') + '.',
    'Силуэт: ' + read('fit') + '.',
    'Цвет: ' + (read('color') || 'хочу обсудить') + '.',
    idea && 'Мои пожелания: ' + idea,
    'Подскажите, пожалуйста, возможные материалы, стоимость и сроки.'
  ].filter(Boolean).join('\n');
}

briefForm.addEventListener('submit', (event) => {
  event.preventDefault();
  summary.value = messageText();
  sendForm.hidden = false;
  summary.focus();
});

function updatePreview() {
  if (sendForm.hidden) return;
  summary.value = messageText();
  statusText.textContent = '';
  copyStatus.textContent = '';
  sendButton.disabled = false;
  sendButton.textContent = 'Отправить в ателье';
  contactInput.setCustomValidity('');
}
briefForm.addEventListener('input', updatePreview);
contactInput.addEventListener('input', updatePreview);

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(summary.value);
    copyStatus.textContent = 'Текст скопирован.';
  } catch {
    summary.focus();
    summary.select();
    copyStatus.textContent = 'Текст выделен. Выберите «Копировать».';
  }
});

function saveReceipt(receipt) {
  lastRequest = receipt;
  try { sessionStorage.setItem(pendingKey, JSON.stringify(receipt)); } catch {}
}

async function getReceipt(contact, message) {
  // Retain a retry identifier across reloads without storing the contact or message.
  const bytes = new TextEncoder().encode(JSON.stringify([contact, message]));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const fingerprint = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
  if (lastRequest?.fingerprint !== fingerprint) {
    saveReceipt({fingerprint, id: crypto.randomUUID(), sent: false});
  }
  return lastRequest;
}

let sending = false;
sendForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (sending) return;
  if (!read('garment-type') && !read('idea')) {
    statusText.textContent = 'Напишите, какую вещь вы хотите, или добавьте пожелание выше.';
    document.querySelector('#garment-type').focus();
    return;
  }
  const contact = contactInput.value.trim();
  if (!contact) {
    contactInput.setCustomValidity('Укажите контакт для ответа.');
    contactInput.reportValidity();
    return;
  }
  const message = messageText();
  summary.value = message;
  sending = true;
  const fields = [...briefForm.elements, contactInput];
  fields.forEach(field => { field.disabled = true; });
  sendButton.disabled = true;
  sendButton.textContent = 'Отправляем…';
  statusText.textContent = '';
  let delivered = false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const receipt = await getReceipt(contact, message);
    if (!receipt.sent) {
      const response = await fetch(apiBase + 'requests', {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id: receipt.id, contact, message})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) {
        statusText.textContent = typeof data.error === 'string' ? data.error : 'Отправка не подтверждена. Попробуйте ещё раз.';
        return;
      }
      saveReceipt({...receipt, sent: true});
    }
    delivered = true;
    statusText.textContent = 'Пожелание получено. Ателье сможет ответить по указанному контакту.';
  } catch {
    statusText.textContent = 'Отправка не подтверждена. Проверьте соединение и попробуйте ещё раз.';
  } finally {
    clearTimeout(timeout);
    sending = false;
    fields.forEach(field => { field.disabled = false; });
    sendButton.disabled = delivered;
    sendButton.textContent = delivered ? 'Отправлено' : 'Отправить в ателье';
  }
});
