const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);

// لون المتجر في المعاينة
all('.swatches button').forEach((button) => {
  button.addEventListener('click', () => {
    $('#store').style.setProperty('--brand', button.dataset.color);
    all('.swatches button').forEach((b) => b.setAttribute('aria-pressed', b === button));
  });
});

// أنواع النشاط في المعاينة
const products = {
  clothes: { icon: '👕', name: 'تيشيرت قطن', price: 250, options: ['M', 'L', 'XL'] },
  electronics: { icon: '🎧', name: 'سماعة بلوتوث', price: 600, options: ['أسود', 'أبيض'] },
  perfume: { icon: '🧴', name: 'برفان عود', price: 450, options: ['50 مل', '100 مل'] },
  food: { icon: '🍰', name: 'تورتة شوكولاتة', price: 350, options: ['صغيرة', 'وسط', 'كبيرة'] },
};

let choice = '';

function showProduct(key) {
  const product = products[key];
  choice = '';
  $('#pic').textContent = product.icon;
  $('#pname').textContent = product.name;
  $('#pprice').textContent = `${product.price} جنيه`;
  $('#demoMsg').textContent = '';
  $('#options').replaceChildren(...product.options.map((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option;
    button.addEventListener('click', () => {
      choice = option;
      all('#options button').forEach((b) => b.classList.toggle('on', b === button));
      $('#demoMsg').textContent = '';
    });
    return button;
  }));
}

all('.cats button').forEach((button) => {
  button.addEventListener('click', () => {
    all('.cats button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    showProduct(button.dataset.cat);
  });
});

showProduct('clothes');

$('#buy').addEventListener('click', () => {
  if (!choice) {
    $('#demoMsg').textContent = 'اختار من الاختيارات الأول.';
    return;
  }
  $('#demoMsg').textContent = 'الطلب وصل للتاجر. بص تحت.';
  $('#inbox .empty')?.remove();
  const item = document.createElement('li');
  item.textContent = `${$('#pname').textContent}، ${choice}، ${$('#pprice').textContent} `;
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.textContent = 'أكد الطلب';
  confirm.addEventListener('click', () => {
    confirm.textContent = 'اتأكد';
    confirm.disabled = true;
  });
  item.append(confirm);
  $('#inbox').prepend(item);
});

// فورم التسجيل: حط هنا لينك Google Apps Script
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyFvvyK96wp4XuwoqTEK-RKyNvSBesLMVKkUhvaFo7OYTxTs6LhF6hDZOK50vBuTaSt/exec';

$('#joinForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = $('#name').value.trim();
  const message = $('#formMsg');
  const button = $('#joinForm button');

  const country = readCountry();
  const fullPhone = readPhone();

  if (!name || !country || !fullPhone) {
    message.textContent = 'اكتب اسمك ودولتك ورقم موبايل صحيح.';
    return;
  }
  if (!SHEET_URL) {
    message.textContent = 'التسجيل لسه مش متفعّل.';
    return;
  }

  button.disabled = true;
  message.textContent = 'بنسجل بياناتك...';
  try {
    const body = new URLSearchParams({ name, country, phone: fullPhone, website: $('#website').value });
    const response = await fetch(SHEET_URL, { method: 'POST', body });
    const result = await response.json();
    if (!result.ok) throw new Error('rejected');
    message.textContent = 'اتسجلت، هنكلمك قريب.';
    $('#joinForm').reset();
    updateCountry();
  } catch {
    message.textContent = 'التسجيل ماتمش. جرّب تاني.';
  } finally {
    button.disabled = false;
  }
});

// من الرسايل للبوكس
$('#pack').addEventListener('click', () => {
  const packed = $('#stage').classList.toggle('packed');
  $('#pack').setAttribute('aria-pressed', packed);
  $('#pack').textContent = packed ? 'رجّع الزحمة' : 'شوف الفرق';
});

$('#year').textContent = new Date().getFullYear();

// مشاكل التاجر
const pains = {
  messages: ['كل عميل بيسأل عن السعر والمقاسات والشحن، وترد على نفس الكلام.', 'السعر والاختيارات والشحن قدامه في صفحة المنتج.'],
  lost: ['بيانات الطلب متفرقة بين الرسايل والكومنتات والورق.', 'كل طلب في قايمة واحدة ببياناته وحالته.'],
  stock: ['العميل يطلب، وبعدين تكتشف إن الحاجة خلصت وتعتذر.', 'المخزون بيقل مع كل طلب، واللي خلص يقفل لوحده.'],
  proof: ['اسكرينات التحويل وسط الشات ومش عارف أنهي طلب اتراجع.', 'الاسكرين متربط بالطلب، وإنت تراجع حسابك وتقبل أو ترفض.'],
};

function showPain(key) {
  [$('#before').textContent, $('#after').textContent] = pains[key];
  all('[data-pain]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pain === key));
}

all('[data-pain]').forEach((b) => b.addEventListener('click', () => showPain(b.dataset.pain)));
showPain('messages');

// حاسبة الوقت
function calculate() {
  const orders = Number($('#orders').value);
  const mins = Number($('#mins').value);
  $('#ordersOut').textContent = orders;
  $('#minsOut').textContent = mins;
  $('#hours').textContent = `حوالي ${Math.round((orders * mins * 30) / 60)} ساعة في الشهر`;
}

$('#orders').addEventListener('input', calculate);
$('#mins').addEventListener('input', calculate);
calculate();

// التاجر يشوف متجره وهو بيكتب
function bind(input, target, format) {
  $(input).addEventListener('input', () => {
    const value = $(input).value.trim();
    if (value) $(target).textContent = format(value);
  });
}
bind('#shopName', '#shopTitle', (v) => v);
bind('#prodName', '#pname', (v) => v);
bind('#prodPrice', '#pprice', (v) => `${v} جنيه`);

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ظهور الكروت
const observer = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    e.target.classList.add('shown');
    observer.unobserve(e.target);
  });
});
all('.reveal').forEach((el) => observer.observe(el));

// الكروت والمتجر بيميلوا مع الماوس
if (!calm) {
  all('.tilt, .store').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      el.style.transform = `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// اللعبة
const game = $('#game');
let playing = false, score = 0, catcherX = 0.5, dropX = 0.5, dropY = 0, endAt = 0, last = 0;

game.addEventListener('pointermove', (event) => {
  const box = game.getBoundingClientRect();
  catcherX = Math.min(0.88, Math.max(0.12, (event.clientX - box.left) / box.width));
  $('#catcher').style.left = `${catcherX * 100}%`;
});

function newDrop() {
  dropY = 0;
  dropX = 0.1 + Math.random() * 0.8;
}

function frame(now) {
  const step = Math.min(now - last, 50);
  last = now;
  dropY += step * (0.18 + score * 0.008);
  if (dropY >= game.clientHeight - 80) {
    if (Math.abs(dropX - catcherX) * game.clientWidth < 65) $('#score').textContent = ++score;
    newDrop();
  }
  $('#drop').style.left = `${dropX * 100}%`;
  $('#drop').style.top = `${dropY}px`;
  const left = Math.max(0, Math.ceil((endAt - now) / 1000));
  $('#left').textContent = left;
  if (left > 0) return requestAnimationFrame(frame);
  playing = false;
  $('#start').disabled = false;
  $('#start').textContent = `لمّيت ${score} طلب. العب تاني`;
}

$('#start').addEventListener('click', () => {
  if (playing) return;
  playing = true;
  score = 0;
  $('#score').textContent = 0;
  $('#start').disabled = true;
  newDrop();
  last = performance.now();
  endAt = last + 20000;
  requestAnimationFrame(frame);
});

// الدول: الكود، الاسم، المفتاح، عدد أرقام الموبايل من غير الصفر
const countries = [
  ['EG','مصر','20',10],['SA','السعودية','966',9],['AE','الإمارات','971',9],['KW','الكويت','965',8],
  ['QA','قطر','974',8],['BH','البحرين','973',8],['OM','عُمان','968',8],['JO','الأردن','962',9],
  ['LB','لبنان','961',[7,8]],['SY','سوريا','963',9],['IQ','العراق','964',10],['PS','فلسطين','970',9],
  ['YE','اليمن','967',9],['LY','ليبيا','218',9],['TN','تونس','216',8],['DZ','الجزائر','213',9],
  ['MA','المغرب','212',9],['MR','موريتانيا','222',8],['SD','السودان','249',9],['SO','الصومال','252',[7,9]],
  ['DJ','جيبوتي','253',8],['KM','جزر القمر','269',7],
];
const flag = (code) => String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));

countries.forEach(([code, name]) => $('#country').add(new Option(`${flag(code)} ${name}`, code)));
$('#country').add(new Option('🌍 دولة تانية', 'OTHER'));

const selected = () => countries.find(([code]) => code === $('#country').value);

function updateCountry() {
  const row = selected();
  $('#otherBox').hidden = Boolean(row);
  $('#dial').hidden = !row;
  if (row) $('#dial').textContent = `+${row[2]}`;
  $('#phone').value = '';
  $('#phone').placeholder = row ? 'رقم الموبايل' : '+ كود الدولة ثم الرقم';
}

function readCountry() {
  return selected()?.[1] ?? $('#otherCountry').value.trim();
}

// بيرجع الرقم بالصيغة الدولية، أو فاضي لو غلط
function readPhone() {
  const raw = $('#phone').value
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[\s-]/g, '');
  const row = selected();
  if (!row) return /^\+\d{8,15}$/.test(raw) ? raw : '';

  const [code, , dial, length] = row;
  const local = raw.replace(/^0/, '');
  const [min, max] = Array.isArray(length) ? length : [length, length];
  const valid = /^\d+$/.test(local) && local.length >= min && local.length <= max
    && (code !== 'EG' || /^1[0125]/.test(local));
  return valid ? `+${dial}${local}` : '';
}

$('#country').addEventListener('change', updateCountry);
updateCountry();
