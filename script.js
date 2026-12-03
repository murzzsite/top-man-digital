const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/QZ7F8AULZP';
const TG_LINK = 'https://t.me/AlexeyUt'; // резерв, если форма недоступна
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const BAR = 68;
  const goTo = sel => { const t = $(sel); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - BAR, behavior: reduce ? 'auto' : 'smooth' }); };

  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  setTimeout(() => root.classList.add('ready'), 1200);

  safe(() => {
    const bar = $('#bar');
    const f = () => bar.classList.toggle('show', scrollY > 20);
    addEventListener('scroll', f, { passive: true }); f();
  });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2 || !$(h)) return;
    e.preventDefault(); goTo(h);
  }));

  // ===== HERO: лупа аудитора =====
  safe(() => {
    const stage = $('.lens__stage'); if (!stage) return;
    let tx = 0, ty = 0, x = 0, y = 0, hover = false, t0 = performance.now(), raf = 0;
    const set = (px, py) => {
      const w = stage.clientWidth, h = stage.clientHeight;
      const r = Math.round(Math.min(w, h) * (w < 420 ? .26 : .2));
      stage.style.setProperty('--lr', r + 'px');
      stage.style.setProperty('--lx', px + 'px'); stage.style.setProperty('--ly', py + 'px');
      stage.style.setProperty('--lxp', px + 'px'); stage.style.setProperty('--lyp', py + 'px');
    };
    const home = () => { const w = stage.clientWidth, h = stage.clientHeight; return [w * .62, h * .42]; };
    [x, y] = home(); [tx, ty] = [x, y]; set(x, y);
    if (reduce) { addEventListener('resize', () => { const [a, b] = home(); set(a, b); }); return; }
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(); hover = true;
      tx = e.clientX - r.left; ty = e.clientY - r.top;
    });
    stage.addEventListener('pointerleave', () => { hover = false; t0 = performance.now(); });
    let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(stage);
    function loop(now) {
      raf = 0; if (!visible) return;
      if (!hover) {
        const w = stage.clientWidth, h = stage.clientHeight, t = (now - t0) / 1000;
        tx = w * (.5 + .32 * Math.sin(t * .55)); ty = h * (.5 + .3 * Math.sin(t * .9 + 1.2));
      }
      x += (tx - x) * .14; y += (ty - y) * .14; set(x, y);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
  });

  // ===== СЦЕНА: 5 проверок =====
  safe(() => {
    const scene = $('#audit'), scan = $('#scan'), beam = $('#beam'), n = $('#stepN'), steps = $$('#steps li');
    if (!scene || !scan) return;
    let last = -1;
    const apply = p => {
      const st = Math.min(4, Math.floor(p * 5));
      const local = clamp(p * 5 - st);
      beam.style.setProperty('--by', (local * 100).toFixed(1) + '%');
      if (st !== last) {
        last = st; scan.dataset.step = st; n.textContent = st + 1;
        steps.forEach((l, i) => { l.classList.toggle('on', i === st); l.classList.toggle('done', i < st); });
      }
    };
    if (reduce) {
      apply(0); steps.forEach(l => l.classList.add('on'));
      steps.forEach((l, i) => { l.style.cursor = 'pointer'; l.addEventListener('click', () => { scan.dataset.step = i; n.textContent = i + 1; }); });
      return;
    }
    let tick = false;
    const upd = () => {
      tick = false;
      const r = scene.getBoundingClientRect();
      apply(clamp(-r.top / Math.max(1, r.height - innerHeight + BAR) ));
    };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  });

  // ===== выбор формата =====
  safe(() => {
    const data = {
      site: ['Начните с сайта', 'Если сайта нет или он устарел, любой трафик будет упираться в слабую страницу. Сначала сайт на 1С-Битрикс: лендинг на 6 экранов-блоков или полноценный проект под ваши услуги.', 'Разработка сайта: от 75 000 ₽', 'Обсудить сайт', 'Разработка сайта на 1С-Битрикс'],
      direct: ['Яндекс.Директ для быстрого потока', 'Сайт в порядке, а заявок мало: реклама даёт поток быстрее, чем поиск. Сначала сверим объявления с посадочными страницами, регионы показа и минус-слова.', 'Реклама в Яндекс.Директ: от 31 500 ₽/мес', 'Обсудить рекламу', 'Реклама в Яндекс.Директ'],
      seo: ['SEO для долгой работы', 'Поиск работает в долгую: страницы под запросы клиентов, тексты и техническая часть сайта. Рост позиций в топ-10 это работа не одной недели, поэтому SEO ведём по подписке.', 'SEO-продвижение: от 42 000 ₽/мес', 'Обсудить SEO', 'SEO-продвижение'],
      unsure: ['Начните с бесплатного аудита', 'Пришлите адрес сайта: разберём его в рамках подготовки коммерческого предложения и покажем, где теряются заявки. После этого станет ясно, что делать первым.', 'SEO-аудит сайта: 0 ₽', 'Заказать бесплатный аудит', 'Бесплатный SEO-аудит сайта']
    };
    const box = $('#answer'), chips = $$('#chips .chip');
    const mk = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = t; return e; };
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'));
      const [h, txt, line, btn, svc] = data[c.dataset.k];
      const a = mk('a', 'btn', btn); a.href = '#form';
      a.addEventListener('click', e => { e.preventDefault(); const s = $('#svc'); if (s) s.value = svc; goTo('#form'); });
      box.textContent = '';
      box.append(mk('h4', '', h), mk('p', '', txt), mk('div', 'svcline', line), a);
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
    }));
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = String(v); });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Услуга: ' + payload.service + (payload.site ? '. Сайт: ' + payload.site : '') + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не отправилась. Напишите нам в Telegram: ';
      const a = document.createElement('a'); a.href = TG_LINK; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '@AlexeyUt';
      msg.append(a, ' или позвоните +7 938 523 80 81.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
