/* анкета «8 кроків»: збирає відповіді, підказує групу й надсилає в Telegram через ту саму форму, що й заявки з сайту */
(function(){
  var form = document.getElementById('aform');
  if (!form) return;
  var API = 'https://opria-forms.tatianaopria-pro.workers.dev/';
  var TG = 'https://t.me/tatianaopria_pro';
  var msg = form.querySelector('.fw-msg'), btn = form.querySelector('button[type=submit]');
  var crisis = form.querySelector('.aq-crisis');

  function one(n){ var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; }
  function many(n){ return [].map.call(form.querySelectorAll('input[name="' + n + '"]:checked'), function(el){ return el.value; }).join(', '); }

  /* підказка групи: спершу ситуація (втрата; зник безвісти чи полон — окремі групи), далі хто вона йому, потім формат і час */
  function group(){
    var q2 = one('q2'), q3 = one('q3'), parts = [];
    if (q3 === 'Загинув') parts.push('Втрата');
    else if (q3 === 'Зник безвісти' || q3 === 'У полоні') parts.push('Зниклі безвісти / полон');
    else parts.push({'Мій чоловік': 'Дружини', 'Мій наречений чи коханий': 'Дружини', 'Мій син': 'Мами', 'Мій брат': 'Сестри й доньки', 'Мій батько': 'Сестри й доньки'}[q2] || 'Близькі');
    var q9 = one('q9'); if (q9 && q9 !== 'Мені все одно') parts.push(q9 === 'Онлайн' ? 'онлайн' : 'Київ');
    var q10 = many('q10'); if (q10) parts.push(q10.toLowerCase());
    return parts.join(' · ');
  }

  form.addEventListener('change', function(e){
    if (e.target.name === 'q6') crisis.hidden = e.target.value !== '5';
  });

  function say(text, ok){ msg.hidden = false; msg.className = 'fw-msg ' + (ok ? 'ok' : 'err'); msg.textContent = text; }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    /* перевірка: перша незаповнена обов'язкова відповідь */
    var miss = null;
    ['q2','q3','q4','q6','q8','q9'].some(function(n){ if (!one(n)) { miss = form.querySelector('input[name="' + n + '"]'); return true; } });
    if (!form.elements.n.value.trim()) miss = form.elements.n;
    else if (!form.elements.c.value.trim()) miss = form.elements.c;
    if (miss){
      say('Будь ласка, дайте відповідь на всі питання, крім тих, де «можна обрати кілька».', false);
      var fs = miss.closest('fieldset'); (fs || miss).scrollIntoView({block: 'center'});
      if (miss.focus) miss.focus({preventScroll: true});
      return;
    }
    if (!form.elements.ok.checked){ say('Щоб надіслати анкету, поставте позначку згоди.', false); return; }

    var hard = one('q6') === '5';
    var g = group();
    var lines = [
      'Група: ' + g + (hard ? '\n⚠️ Стан 5 з 5 — запропонувати спершу особисту зустріч' : ''),
      '',
      '2. Хто військовий: ' + one('q2'),
      '3. Що з ним зараз: ' + one('q3'),
      '4. Як давно: ' + one('q4'),
      '5. Діти: ' + (many('q5') || '—'),
      '6. Стан останні 2 тижні: ' + one('q6') + ' з 5',
      '7. Найважче: ' + (many('q7') || '—'),
      '8. Досвід підтримки: ' + one('q8'),
      '9. Формат: ' + one('q9'),
      '10. Зручний час: ' + (many('q10') || '—')
    ];
    var data = {kind: 'Заявка', topic: 'Анкета «8 кроків» · ' + g, name: form.elements.n.value.trim(), contact: form.elements.c.value.trim(), text: lines.join('\n'), website: form.elements.website.value};

    btn.disabled = true; btn.textContent = 'Надсилаю…'; msg.hidden = true;
    fetch(API, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
      .then(function(r){ if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function(){
        say('Дякую! Анкету отримано. Я напишу вам, щойно підберу групу.' + (hard ? ' І запропоную спершу особисту зустріч.' : ''), true);
        form.reset(); crisis.hidden = !hard; btn.textContent = 'Надіслано';
        setTimeout(function(){ btn.disabled = false; btn.textContent = 'Надіслати анкету'; }, 4000);
      })
      .catch(function(){
        btn.disabled = false; btn.textContent = 'Надіслати анкету';
        var txt = 'Анкета «8 кроків»\n\nІм\'я: ' + data.name + '\nКонтакт: ' + data.contact + '\n\n' + data.text;
        msg.hidden = false; msg.className = 'fw-msg err';
        msg.innerHTML = 'Не вдалося надіслати. <a href="' + TG + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">Надіслати відповіді в Telegram</a>';
      });
  });
})();
