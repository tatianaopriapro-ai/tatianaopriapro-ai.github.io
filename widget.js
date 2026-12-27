(function(){
  var TG = 'https://t.me/tatianaopria_pro', MAIL = 'tatianaopria.pro@gmail.com';
  var box = document.createElement('div');
  box.className = 'fw';
  box.innerHTML =
    '<button class="fw-btn" type="button" aria-expanded="false" aria-controls="fw-panel" aria-label="Записатися на консультацію"><span class="fw-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg></span><span class="fw-l">Записатися</span><span class="fw-more">на консультацію →</span></button>' +
    '<div class="fw-panel" id="fw-panel" role="dialog" aria-label="Замовити консультацію" hidden>' +
      '<button class="fw-x" type="button" aria-label="Закрити">×</button>' +
      '<p class="fw-cap">Первинна консультація</p>' +
      '<h3>З чого почати?</h3>' +
      '<p class="fw-t">60 хвилин · 60 €. Розповідаєте, що турбує, — разом формуємо запит і формат роботи.</p>' +
      '<form>' +
        '<label>Ім\'я<input name="n" required maxlength="60" autocomplete="given-name"></label>' +
        '<label>Телефон<input name="c" type="tel" inputmode="tel" required maxlength="20" autocomplete="tel" placeholder="+380 67 123 45 67"></label>' +
        '<label>Електронна пошта <span class="fw-opt">(необов’язково)</span><input name="e" type="email" maxlength="80" autocomplete="email" placeholder="name@example.com"></label>' +
        '<label><span class="fw-tl">Ваш запит</span><textarea name="t" rows="3" maxlength="800" placeholder="Кілька слів про ситуацію"></textarea></label>' +
        '<input class="fw-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="btn" type="submit">Надіслати заявку</button>' +
        '<button class="btn gold fw-pay" type="button">Оплатити онлайн</button>' +
        '<p class="fw-msg" role="status" hidden></p>' +
      '</form>' +
      '<p class="fw-n">Заявка одразу надходить Тетяні. Натискаючи кнопку, ви приймаєте <a href="oferta.html">умови оферти</a> і погоджуєтеся на обробку ваших даних, зокрема про стан здоров\u2019я, згідно з <a href="polityka.html">політикою конфіденційності</a>.</p>' +
    '</div>';
  document.body.appendChild(box);
  var btn = box.querySelector('.fw-btn'), panel = box.querySelector('.fw-panel'), form = box.querySelector('form'), topic = 'Первинна консультація';
  var PAYABLE = {'Первинна консультація': '602967', 'Цикл сеансів атмахілінгу, персональний': '618782', 'Грошовий потік — атмахілінг, група': '695992', 'Діагностика бізнесу': 'biz-diag', 'Бізнес-консультування': 'biz-cons', 'Інтеграція та супровід': 'biz-int', 'Терапія в парі': 'para', 'Терапія в парі, цикл із 4 зустрічей': 'para-4', 'Терапія в парі, цикл із 8 зустрічей': 'para-8', 'Сесія, 60 хвилин': 'sesiya', 'Пакет із 4 сесій': 'sesiya-4', 'Пакет із 8 сесій': 'sesiya-8', 'Сертифікат на 30 €': 'cert-30', 'Сертифікат на 60 €': 'cert-60', 'Сертифікат на 120 €': 'cert-120'};
  /* подарункові сертифікати: лише оплата, замість запиту — кому сертифікат */
  var CERT = {'Сертифікат на 30 €': 'місяць у «Жіночій майстерні»', 'Сертифікат на 60 €': 'первинна консультація або сесія', 'Сертифікат на 120 €': 'первинна консультація й сесія'};
  /* сесії для постійних клієнтів: лише передоплата, замість запиту — дата, про яку домовилися */
  var SESSION = {'Сесія, 60 хвилин': '60 хвилин. Вкажіть дату й час, про які ми домовилися, і оплатіть онлайн.', 'Пакет із 4 сесій': '4 сесії по 60 хвилин. Вкажіть дату першої сесії, про яку ми домовилися, і оплатіть онлайн.', 'Пакет із 8 сесій': '8 сесій по 60 хвилин протягом 2 місяців. Вкажіть дату першої сесії, про яку ми домовилися, і оплатіть онлайн.'};
  var tl = box.querySelector('.fw-tl'), ta = form.elements.t, TL0 = tl.textContent, PH0 = ta.placeholder;
  var payBtn = box.querySelector('.fw-pay');
  var T0 = box.querySelector('.fw-t').textContent;
  /* актуальні ціни зберігаються в prices.json — їх змінюють в адмінці */
  var P = {};
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, ' '); }
  fetch('prices.json', {cache: 'no-cache'}).then(function(r){ return r.json(); }).then(function(j){
    P = j || {};
    if (P['602967']){
      T0 = T0.replace(/· [\d\s]+€/, '· ' + fmt(P['602967']) + ' €');
      if (topic === 'Первинна консультація') box.querySelector('.fw-t').textContent = T0;
    }
  }).catch(function(){}).then(showUah);
  /* орієнтовна сума в гривні за сьогоднішнім курсом НБУ — поруч із ціною в євро */
  function showUah(){
    var els = document.querySelectorAll('[data-price]');
    if (!els.length) return;
    fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=EUR&json').then(function(r){ return r.json(); }).then(function(j){
      var rate = j && j[0] && j[0].rate;
      if (!rate) return;
      [].forEach.call(els, function(el){
        var eur = P[el.getAttribute('data-price')] || parseFloat(el.textContent.replace(/\s/g, ''));
        if (!eur) return;
        var uah = fmt(Math.round(eur * rate / 10) * 10) + ' грн';
        var inline = el.tagName === 'SPAN' && !el.classList.contains('price');
        var u = document.createElement(inline ? 'span' : 'small');
        u.className = inline ? 'uah-i' : 'uah';
        u.textContent = inline ? ' (≈ ' + uah + ')' : '≈ ' + uah + ' за курсом НБУ';
        el.appendChild(u);
      });
    }).catch(function(){});
  }
  function open(t){
    if (t){ topic = t; box.querySelector('.fw-cap').textContent = t; form.elements.t.value = (SESSION[t] || CERT[t]) ? '' : 'Хочу замовити: ' + t; }
    payBtn.hidden = !PAYABLE[topic];
    var ses = !!SESSION[topic], cert = !!CERT[topic];
    sendBtn.hidden = ses || cert; ta.required = ses || cert;
    tl.textContent = ses ? 'Дата й час сесії' : cert ? 'Кому сертифікат' : TL0;
    ta.placeholder = ses ? 'Наприклад: 4 грудня, 18:00' : cert ? 'Ім\'я отримувачки чи отримувача й кілька слів побажання — я впишу їх у сертифікат' : PH0;
    box.querySelector('h3').textContent = ses ? 'Оплата сесії' : cert ? 'Подарунковий сертифікат' : 'З чого почати?';
    var INFO = {'Терапія в парі': '90 € за зустріч удвох, 90 хвилин. Оплатіть онлайн або залиште заявку — узгодимо день і час.', 'Терапія в парі, цикл із 4 зустрічей': '324 € за 4 зустрічі по 90 хвилин. Оплатіть онлайн або залиште заявку — узгодимо дні й час.', 'Терапія в парі, цикл із 8 зустрічей': '612 € за 8 зустрічей по 90 хвилин. Оплатіть онлайн або залиште заявку — узгодимо дні й час.', 'Цикл сеансів атмахілінгу, персональний': '306 €. Оплатіть онлайн або залиште заявку — узгодимо час і деталі.', 'Грошовий потік — атмахілінг, група': '161 €. Оплатіть онлайн або залиште заявку — дні й час узгодимо разом із групою.', 'Жіноча майстерня, місяць участі': '30 € за місяць. Залиште заявку зі своїм Telegram — я надішлю посилання на оплату й запрошення в групу.', 'Діагностика бізнесу': '300 €. Оплатіть онлайн або залиште заявку — узгодимо час і деталі.', 'Бізнес-консультування': '100 € за годину, мінімум 3 години на один рівень. Оплатіть онлайн або залиште заявку — узгодимо час і деталі.', 'Інтеграція та супровід': '60 € за годину. Оплатіть онлайн або залиште заявку — узгодимо кількість годин і деталі.'};
    if (t) box.querySelector('.fw-t').textContent = INFO[t] || (t === 'Первинна консультація' ? T0 : 'Залиште контакти — я напишу вам і відповім на запитання.');
    if (t && INFO[t] && P[PAYABLE[t]]) box.querySelector('.fw-t').textContent = INFO[t].replace(/^[\d\s]+€/, fmt(P[PAYABLE[t]]) + ' €');
    if (ses) box.querySelector('.fw-t').textContent = (P[PAYABLE[topic]] ? fmt(P[PAYABLE[topic]]) + ' € · ' : '') + SESSION[topic];
    if (cert) box.querySelector('.fw-t').textContent = (P[PAYABLE[topic]] ? fmt(P[PAYABLE[topic]]) + ' € · ' : '') + CERT[topic] + '. Вкажіть свої контакти й кому сертифікат. Після оплати я надішлю вам PDF-сертифікат протягом дня. ' + 'Діє 3 місяці від дати покупки.';
    panel.hidden = false; btn.setAttribute('aria-expanded', true); box.classList.add('open');
    form.elements.n.focus();
  }
  function close(){ panel.hidden = true; btn.setAttribute('aria-expanded', false); box.classList.remove('open'); }
  btn.addEventListener('click', function(){ panel.hidden ? open() : close(); });
  box.querySelector('.fw-x').addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) close(); });
  document.addEventListener('click', function(e){
    var o = e.target.closest('[data-order]');
    if (o){ e.preventDefault(); open(o.getAttribute('data-order')); }
  });
  /* кнопка згортається в кружечок, коли під нею опиняється інша кнопка чи поле, і розгортається, коли місце вільне */
  var IMPORTANT = '.btn, button, input, textarea, select, summary, .tlink, .links a, footer a, .pay, .price, .opt-p, .pprice';
  var ticking = false;
  function blocked(){
    var W = window.innerWidth, H = window.innerHeight, small = W <= 640;
    var right = W - (small ? 14 : 22), bottom = H - (small ? 14 : 22), w = small ? 176 : 196, h = small ? 54 : 60;
    for (var ix = 0; ix < 5; ix++) for (var iy = 0; iy < 3; iy++){
      var x = right - w + (w - 2) * ix / 4 + 1, y = bottom - h + (h - 2) * iy / 2 + 1;
      var stack = document.elementsFromPoint(x, y);
      for (var k = 0; k < stack.length; k++){
        var el = stack[k];
        if (box.contains(el)) continue;
        if (el.closest && el.closest(IMPORTANT)) return true;
        if (el === document.body || el === document.documentElement) break;
      }
    }
    return false;
  }
  function check(){ ticking = false; if (!panel.hidden) return; box.classList.toggle('mini', blocked()); }
  function ask(){ if (!ticking){ ticking = true; requestAnimationFrame(check); } }
  window.addEventListener('scroll', ask, {passive:true});
  window.addEventListener('resize', ask);
  document.addEventListener('scroll', ask, {passive:true, capture:true});
  setTimeout(check, 600);

  /* телефон: лише цифри, пробіли, дужки, дефіси й «+» на початку; 10–15 цифр */
  var phone = form.elements.c;
  function checkPhone(){
    var v = phone.value.trim(), d = v.replace(/\D/g, '');
    var ok = /^\+?[\d\s()\-]+$/.test(v) && d.length >= 10 && d.length <= 15;
    phone.setCustomValidity(ok || !v ? '' : 'Вкажіть номер телефону повністю, наприклад +380 67 123 45 67');
  }
  phone.addEventListener('input', function(){ phone.value = phone.value.replace(/[^\d\s()+\-]/g, ''); checkPhone(); });
  function contact(){ var e = form.elements.e.value.trim(); return phone.value.trim() + (e ? ', ' + e : ''); }
  var API = 'https://opria-forms.tatianaopria-pro.workers.dev/';
  var msgEl = box.querySelector('.fw-msg'), sendBtn = form.querySelector('button[type=submit]');
  function say(text, ok){ msgEl.hidden = false; msgEl.textContent = text; msgEl.className = 'fw-msg ' + (ok ? 'ok' : 'err'); }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var f = form.elements;
    var data = {kind: 'Заявка', topic: topic, name: f.n.value.trim(), contact: contact(), text: f.t.value.trim(), website: f.website.value};
    sendBtn.disabled = true; sendBtn.textContent = 'Надсилаю…'; msgEl.hidden = true;
    fetch(API, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
      .then(function(r){ if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function(){
        say('Дякую! Заявку отримано — я зв\'яжуся з вами найближчим часом.', true);
        form.reset(); sendBtn.textContent = 'Надіслано';
        setTimeout(function(){ sendBtn.disabled = false; sendBtn.textContent = 'Надіслати заявку'; }, 4000);
      })
      .catch(function(){
        sendBtn.disabled = false; sendBtn.textContent = 'Надіслати заявку';
        var txt = 'Заявка з сайту: ' + topic + '\n\nІм\'я: ' + data.name + '\nКонтакт: ' + data.contact + (data.text ? '\n\n' + data.text : '');
        msgEl.hidden = false; msgEl.className = 'fw-msg err';
        msgEl.innerHTML = 'Не вдалося надіслати. <a href="' + TG + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">Написати в Telegram</a>';
      });
  });
  payBtn.addEventListener('click', function(){
    if (!form.reportValidity()) return;
    var f = form.elements;
    var data = {kind: 'pay', id: PAYABLE[topic], topic: topic, name: f.n.value.trim(), contact: contact(), text: f.t.value.trim(), website: f.website.value};
    payBtn.disabled = true; payBtn.textContent = 'Відкриваю оплату…'; msgEl.hidden = true;
    fetch(API, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (j && j.url && /^https:\/\/pay\.(mbnk\.biz|monobank\.ua)\//.test(j.url)){ location.href = j.url; return; }
        throw new Error('nopay');
      })
      .catch(function(){
        payBtn.disabled = false; payBtn.textContent = 'Оплатити онлайн';
        sendBtn.hidden = false;
        say('Онлайн-оплата зараз недоступна. Надішліть заявку — я зв\'яжуся з вами й надішлю посилання на оплату.', false);
      });
  });
})();
