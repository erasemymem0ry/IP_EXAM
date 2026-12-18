const PRICES = {
  basic: 5000,
  standard: 10000,
  vip: 15000
};

const PACKAGE_LABELS = {
  basic: 'Базовый',
  standard: 'Стандартный',
  vip: 'VIP'
};

const SECTION_LABELS = {
  web: 'Веб-разработка',
  ai: 'ИИ и машинное обучение',
  security: 'Кибербезопасность',
  devops: 'DevOps и инфраструктура'
};

const TRANSFER_PRICE = 500;

const form = document.getElementById('registrationForm');
const resultCard = document.getElementById('resultCard');

const els = {
  fullname: document.getElementById('fullname'),
  organization: document.getElementById('organization'),
  email: document.getElementById('email'),
  section: document.getElementById('section'),
  count: document.getElementById('count'),
  transfer: document.getElementById('transfer')
};

function getPackage() {
  return document.querySelector('input[name="package"]:checked').value;
}

function getCount() {
  const v = parseInt(els.count.value, 10);
  return (!isNaN(v) && v >= 1) ? v : 1;
}

function formatMoney(n) {
  return n.toLocaleString('ru-RU') + ' ₽';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function (m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
  });
}

function calculate() {
  const pkg = getPackage();
  const count = getCount();
  const transfer = els.transfer.checked;

  const perPerson = PRICES[pkg] + (transfer ? TRANSFER_PRICE : 0);

  return {
    pkg: pkg,
    count: count,
    transfer: transfer,
    perPerson: perPerson,
    total: perPerson * count
  };
}

function updateSummary() {
  const c = calculate();
  document.getElementById('sumPackage').textContent  = PACKAGE_LABELS[c.pkg];
  document.getElementById('sumCount').textContent    = c.count;
  document.getElementById('sumTransfer').textContent = c.transfer ? 'да' : 'нет';
  document.getElementById('sumTotal').textContent    = formatMoney(c.total);
}

function setError(name, message) {
  const el = document.querySelector('[data-error-for="' + name + '"]');
  if (el) el.textContent = message || '';
}

function markInvalid(el, invalid) {
  if (el) el.classList.toggle('is-invalid', invalid);
}

function validate() {
  const errors = {};

  const fullname = els.fullname.value.trim();
  if (!fullname) {
    errors.fullname = 'Укажите ФИО';
  } else if (fullname.length < 3) {
    errors.fullname = 'ФИО слишком короткое';
  } else if (!/^[А-Яа-яЁёA-Za-z\s\-]+$/.test(fullname)) {
    errors.fullname = 'ФИО может содержать только буквы, пробелы и дефис';
  }

  const organization = els.organization.value.trim();
  if (!organization) {
    errors.organization = 'Укажите организацию';
  }

  const email = els.email.value.trim();
  if (!email) {
    errors.email = 'Укажите email';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Некорректный email';
  }

  if (!els.section.value) {
    errors.section = 'Выберите секцию';
  }

  const countRaw = els.count.value.trim();
  const count = Number(countRaw);
  if (countRaw === '') {
    errors.count = 'Укажите количество участников';
  } else if (!Number.isInteger(count)) {
    errors.count = 'Введите целое число';
  } else if (count < 1 || count > 10) {
    errors.count = 'Допустимо от 1 до 10 участников';
  }

  const fields = ['fullname', 'organization', 'email', 'section', 'count'];
  fields.forEach(function (name) {
    setError(name, errors[name] || '');
    markInvalid(els[name], Boolean(errors[name]));
  });

  return Object.keys(errors).length === 0;
}

function cardRow(label, value) {
  return '<div class="d-flex justify-content-between border-bottom py-2 small">' +
           '<span class="text-muted">' + label + '</span>' +
           '<strong class="text-end">' + value + '</strong>' +
         '</div>';
}

function showCard() {
  const c = calculate();
  const fullname = els.fullname.value.trim();
  const organization = els.organization.value.trim();
  const email = els.email.value.trim();
  const sectionLabel = SECTION_LABELS[els.section.value];

  resultCard.innerHTML =
    '<h2 class="h5 text-center mb-4">Карточка регистрации</h2>' +
    cardRow('ФИО', escapeHtml(fullname)) +
    cardRow('Организация', escapeHtml(organization)) +
    cardRow('Email', escapeHtml(email)) +
    cardRow('Секция', escapeHtml(sectionLabel)) +
    cardRow('Пакет участия', PACKAGE_LABELS[c.pkg]) +
    cardRow('Количество участников', c.count) +
    cardRow('Трансфер', c.transfer ? 'да' : 'нет') +
    cardRow('Цена за участника', formatMoney(c.perPerson)) +
    '<div class="alert alert-primary text-center fs-5 mt-4 mb-3">' +
      'Итого к оплате: <strong>' + formatMoney(c.total) + '</strong>' +
    '</div>' +
    '<button type="button" class="btn btn-secondary w-100" id="newRegBtn">Новая регистрация</button>';

  resultCard.classList.remove('d-none');
  form.classList.add('d-none');

  document.getElementById('newRegBtn').addEventListener('click', resetForm);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  form.reset();

  ['fullname', 'organization', 'email', 'section', 'count', 'package'].forEach(function (name) {
    setError(name, '');
  });
  ['fullname', 'organization', 'email', 'section', 'count'].forEach(function (name) {
    markInvalid(els[name], false);
  });

  updateSummary();
  resultCard.classList.add('d-none');
  resultCard.innerHTML = '';
  form.classList.remove('d-none');
  els.fullname.focus();
}

form.addEventListener('input', function (e) {
  updateSummary();
  if (e.target.name) {
    setError(e.target.name, '');
    markInvalid(e.target, false);
  }
});

form.addEventListener('change', updateSummary);

form.addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validate()) {
    const firstError = Array.prototype.find.call(
      form.querySelectorAll('[data-error-for]'),
      function (el) { return el.textContent.trim() !== ''; }
    );

    if (firstError) {
      const field = form.elements[firstError.dataset.errorFor];
      if (field) field.focus();
    }
    return;
  }

  showCard();
});

updateSummary();