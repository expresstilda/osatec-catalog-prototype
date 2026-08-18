/* ОСАТЕК — прототип каталога. Общая обвязка: шапка, подвал, карточки, утилиты. */

const NAV = [
  ['catalog.html', 'Каталог'],
  ['configurator.html', 'Собрать систему'],
  ['import.html', 'Замена импорта'],
  ['solutions.html', 'Решения'],
  ['services.html', 'Услуги'],
  ['about.html', 'Компания'],
  ['about.html#certs', 'Документы'],
  ['news.html', 'Пресс-центр'],
  ['contacts.html', 'Контакты'],
];

/* «Кто мы» — единая шапка/подвал на всех страницах прототипа */
function chrome(active) {
  const nav = NAV.map(([h, t]) =>
    `<a href="${h}"${h === active ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
<div class="protobar"><div class="wrap">
  <b>ПРОТОТИП · кликабельная модель структуры сайта</b>
  <span>Оформление условное — визуальный стиль разрабатывается на следующем этапе</span>
</div></div>
<header class="site"><div class="wrap"><div class="hrow">
  <a class="logo" href="index.html"><span class="mark">О</span>ОСАТЕК</a>
  <nav class="nav">${nav}</nav>
  <div class="hcontact">
    <div class="contact-stack">
      <a class="tel" href="tel:+74954655047">+7 (495) 465-50-47</a>
      <a class="email" href="mailto:info@osatec.ru">info@osatec.ru</a>
    </div>
    <a class="btn sm" href="request.html">Оставить запрос</a>
  </div>
  <button class="burger" onclick="document.querySelector('.nav').style.display='flex'">☰</button>
</div></div></header>`);

  document.body.insertAdjacentHTML('beforeend', `
<footer class="site"><div class="wrap">
  <div class="fgrid">
    <div>
      <a class="logo" href="index.html" style="margin-bottom:12px"><span class="mark">О</span>ОСАТЕК</a>
      <p style="margin:0;color:var(--ink-4);font-size:13px;max-width:34ch">
        Разработка и производство встраиваемых систем для промышленной автоматизации.
        Собственное КБ и производство полного цикла в Черноголовке с 1992 года.</p>
    </div>
    <div><h4>Продукция</h4>
      <a href="catalog.html?platform=CompactPCI Serial">Системы CompactPCI Serial</a>
      <a href="catalog.html?platform=ПЛК ЧГП-РТ">Контроллер ЧГП-РТ</a>
      <a href="catalog.html?platform=Встраиваемые компьютеры">Встраиваемые компьютеры</a>
      <a href="catalog.html?platform=VME%20%2F%20CompactPCI">Системы VME и CompactPCI</a>
    </div>
    <div><h4>Инструменты</h4>
      <a href="configurator.html">Собрать систему</a>
      <a href="chgp-configurator.html">Конфигуратор ЧГП-РТ</a>
      <a href="import.html">Замена импорта</a>
      <a href="compare.html">Сравнение изделий</a>
    </div>
    <div><h4>Компания</h4>
      <a href="about.html">О компании</a>
      <a href="about.html#production">Производство</a>
      <a href="about.html#tech">Технологии и системы</a>
      <a href="about.html#certs">Сертификаты и лицензии</a>
      <a href="career.html">Карьера</a>
      <a href="news.html">Пресс-центр</a>
    </div>
    <div><h4>Контакты</h4>
      <a href="tel:+74954655047">+7 (495) 465-50-47</a>
      <a href="mailto:info@osatec.ru">info@osatec.ru</a>
      <a href="contacts.html#moscow">Москва, 15-я Парковая, 10</a>
      <a href="contacts.html#production">Черноголовка, производство</a>
    </div>
  </div>
  <div class="fbot">
    <span>ООО «ОСАТЕК» · 1992—2026 · прототип сайта, договор №1138-2026</span>
    <span>Данные каталога — реальные, собраны с osatec.ru и из каталога продукции</span>
  </div>
</div></footer>`);
}

/* ---------- утилиты ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = id => PRODUCTS.find(p => p.id === id);
const byArt = a => PRODUCTS.find(p => p.art === a);

/* Модули ЧГП-РТ доступны внутри карточки и конфигуратора, но не продаются отдельно. */
const PUBLIC_PRODUCTS = PRODUCTS.filter(p =>
  p.platform !== 'ПЛК ЧГП-РТ' || p.art === 'Промышленный контроллер ЧГП-РТ');

/* температурный диапазон строкой */
function tempStr(p) {
  if (p.tmin === null || p.tmax === null) return '';
  return `${p.tmin}…+${p.tmax} °C`;
}

/* плейсхолдер изображения с пометкой для дизайнера */
function ph(label, minH) {
  return `<div class="ph"${minH ? ` style="min-height:${minH}px"` : ''}>
    <div class="lab"><div class="ic">▣</div><b>ФОТО · ДЛЯ ДИЗАЙНЕРА:</b><br>${label}</div></div>`;
}

/* короткая сводка характеристик для карточки в списке */
function briefSpecs(p) {
  const out = [];
  if (p.cpu) out.push(['Процессор', p.cpu.replace(/Intel\s?/g, '').split(',')[0].trim()]);
  if (p.ioText && !p.cpu) out.push(['Состав', p.ioText.split(/[;(]/)[0].trim().slice(0, 42)]);
  if (p.hp) out.push(['Ширина', p.hp]);
  if (p.ff && !p.hp) out.push(['Форм-фактор', p.ff]);
  if (tempStr(p)) out.push(['Температура', tempStr(p)]);
  if (p.cur !== null && out.length < 4) out.push(['Ток +12 В', p.cur + ' А']);
  return out.slice(0, 4);
}

/* карточка товара для списка */
function cardHTML(p) {
  const specs = briefSpecs(p).map(([k, v]) =>
    `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('');
  const tags = [p.kind, ...(p.ffTags || [])].filter(Boolean).slice(0, 3)
    .map((t, i) => `<span class="tag${i === 0 ? ' k' : ''}">${esc(t)}</span>`).join('');
  return `<a class="card" href="product.html?id=${p.id}">
    <div class="cimg">${ph(`${esc(p.art)} — фото изделия на белом фоне, 4:3`, 132)}</div>
    <div class="cbody">
      <div class="cart">${esc(p.art)}</div>
      <div class="cname">${esc(p.name)}</div>
      <div class="tags">${tags}</div>
      <ul class="spec">${specs}</ul>
      <div class="cfoot">
        <span class="btn sm ghost">Открыть</span>
        <button class="btn sm ghost" onclick="event.preventDefault();addCompare('${p.id}')">К сравнению</button>
      </div>
    </div></a>`;
}

/* ---------- сравнение (хранится в localStorage) ---------- */
function getCompare() {
  try { return JSON.parse(localStorage.getItem('osatec_cmp') || '[]'); } catch { return []; }
}
function addCompare(id) {
  const c = getCompare();
  if (c.includes(id)) { alert('Изделие уже в сравнении'); return; }
  if (c.length >= 4) { alert('В сравнении максимум 4 изделия'); return; }
  c.push(id);
  localStorage.setItem('osatec_cmp', JSON.stringify(c));
  updateCompareBadge();
  alert('Добавлено в сравнение: ' + byId(id).art);
}
function removeCompare(id) {
  localStorage.setItem('osatec_cmp', JSON.stringify(getCompare().filter(x => x !== id)));
  updateCompareBadge();
  if (typeof renderCompare === 'function') renderCompare();
}
function updateCompareBadge() {
  const n = getCompare().length;
  let b = $('#cmpBadge');
  if (!n) { if (b) b.remove(); return; }
  if (!b) {
    document.body.insertAdjacentHTML('beforeend',
      `<a id="cmpBadge" href="compare.html" class="btn"
        style="position:fixed;right:20px;bottom:20px;z-index:70"></a>`);
    b = $('#cmpBadge');
  }
  b.textContent = `Сравнить (${n})`;
}

/* таблица сравнения: строки, где значения различаются, помечаются */
const CMP_ROWS = [
  ['Тип изделия', p => p.kind],
  ['Платформа', p => p.platform],
  ['Форм-фактор', p => p.ff],
  ['Ширина', p => p.hp],
  ['Тип слота', p => p.slotTags.join(' / ')],
  ['Процессор', p => p.cpu],
  ['Память', p => p.mem],
  ['Каналы В/В', p => p.ioText],
  ['Интерфейсы', p => p.ifaces.join(', ')],
  ['Питание', p => p.powerIn],
  ['Ток +12 В', p => p.cur !== null ? p.cur + ' А' : ''],
  ['Температура', p => tempStr(p)],
  ['Исполнение', p => p.cooling.join(' / ')],
  ['MTBF', p => p.mtbf],
  ['ОС', p => p.os.join(', ')],
];

function renderCompare() {
  const items = getCompare().map(byId).filter(Boolean);
  const host = $('#cmp');
  if (!items.length) {
    host.innerHTML = `<div class="empty"><b>В сравнении пока пусто</b>
      <p class="muted" style="margin:10px 0 16px">Добавляйте изделия кнопкой
      «К сравнению» в каталоге.</p>
      <a class="btn" href="catalog.html">Перейти в каталог</a></div>`;
    return;
  }
  const rows = CMP_ROWS.map(([label, fn]) => {
    const vals = items.map(fn).map(v => v || '—');
    const diff = new Set(vals).size > 1;
    return `<tr>
      <th>${esc(label)}${diff ? ' <span class="muted">· различается</span>' : ''}</th>
      ${vals.map(v => `<td${diff ? ' style="background:var(--bg-3)"' : ''}>${esc(v)}</td>`).join('')}
    </tr>`;
  }).join('');

  host.innerHTML = `<div style="overflow-x:auto;border:1px solid var(--line)">
    <table class="spec" style="min-width:${180 + items.length * 210}px">
      <tr><th></th>${items.map(p => `<td>
        <b style="font-size:17px">${esc(p.art)}</b>
        <div class="muted" style="margin:4px 0 8px">${esc(p.name)}</div>
        <a class="btn sm ghost" href="product.html?id=${p.id}">Открыть</a>
        <button class="btn sm ghost" onclick="removeCompare('${p.id}')">Убрать</button>
      </td>`).join('')}</tr>
      ${rows}
    </table></div>
    <div class="note"><b>Для дизайнера.</b> Строки с различающимися значениями подсвечены —
      именно за этим инженер и приходит в сравнение. Опция «показать только различия»
      добавляется переключателем.</div>`;
}

/* готовые решения: два подтверждённых и два демонстрационных */
const SOLUTIONS = [
  {
    id: 'cpci-air', demo: false,
    t: 'Система CompactPCI Serial в воздушном исполнении',
    d: 'Крейт со съёмными вентпанелями: обслуживание без выключения системы. Информация о неисправности вентпанели выводится на индикацию источников питания.',
    image: 'assets/images/solutions/cpci-air.jpg',
    gallery: ['assets/images/solutions/cpci-air.jpg'],
    parts: ['O31S', 'OMP240S', 'OM504', 'OM507', 'OM515', 'OM517', 'корпус', 'объединительная плата CompactPCI Serial'],
    uses: ['Авиация', 'Морские управляющие системы', 'Тренажёрные комплексы'],
    detail: [
      'Готовая вычислительная система в крейте CompactPCI Serial с воздушным охлаждением. Состав объединяет процессорный модуль, питание и периферийные модули в одном корпусе.',
      'Съёмные вентиляторные панели можно обслуживать без выключения системы. Состояние охлаждения контролируется, а информация о неисправности выводится на индикацию источников питания.'
    ],
    groups: [{ title: 'Корпус системы', desc: 'Единый крейт с воздушным охлаждением.', parts: ['O31S', 'OMP240S', 'OM504', 'OM507', 'OM515', 'OM517', 'корпус', 'объединительная плата CompactPCI Serial'] }],
    specs: [['Стандарт', 'CompactPCI Serial'], ['Исполнение', 'Воздушное охлаждение'], ['Обслуживание', 'Съёмные вентиляторные панели'], ['Состав', 'Уточняется под задачу заказчика']]
  },
  {
    id: 'cpci-conduction', demo: false,
    t: 'Система CompactPCI Serial в кондуктивном исполнении',
    d: 'Корпус для установки на летательные аппараты, погружаемые аппараты и железнодорожный транспорт. Все модули в кондуктивном исполнении.',
    image: 'assets/images/solutions/cpci-conduction.jpg',
    gallery: ['assets/images/solutions/cpci-conduction.jpg'],
    parts: ['O31S', 'OMP240S', 'OM507', 'OM515', 'корпус', 'объединительная плата CompactPCI Serial'],
    uses: ['Железнодорожный транспорт', 'Летательные аппараты', 'Атомная промышленность', 'Системы специального назначения'],
    detail: [
      'Готовая система CompactPCI Serial в корпусе с кондуктивным отводом тепла. Такое исполнение применяется там, где обычное воздушное охлаждение невозможно или нежелательно.',
      'Модули устанавливаются в защищённый корпус и передают тепло на его конструктивные элементы. Итоговый состав и исполнение корпуса определяются требованиями объекта.'
    ],
    groups: [{ title: 'Кондуктивный корпус', desc: 'Единый защищённый корпус с кондуктивным охлаждением.', parts: ['O31S', 'OMP240S', 'OM507', 'OM515', 'корпус', 'объединительная плата CompactPCI Serial'] }],
    specs: [['Стандарт', 'CompactPCI Serial'], ['Исполнение', 'Кондуктивное охлаждение'], ['Корпус', 'Под условия объекта'], ['Состав', 'Уточняется под задачу заказчика']]
  },
  {
    id: 'cpci-distributed-demo', demo: true,
    t: 'Распределённая система CompactPCI Serial',
    d: 'Демонстрационный пример системы из системного корпуса и корпуса расширения. Фото и состав временно продублированы из двух готовых решений.',
    image: 'assets/images/solutions/cpci-air.jpg',
    gallery: ['assets/images/solutions/cpci-air.jpg', 'assets/images/solutions/cpci-conduction.jpg'],
    parts: ['O31S', 'ОМ519М', 'ОМ519S', 'OMP240S', 'OM507', 'OM515'],
    uses: ['Распределённые вычислительные комплексы', 'Испытательные стенды', 'Системы управления'],
    detail: [
      'Демо-описание: распределённая система применяется, когда модули необходимо разместить в двух или нескольких корпусах. Системный корпус выполняет вычисления и управляет подключёнными корпусами расширения.',
      'Для демонстрации структуры использованы фото и компоненты двух подтверждённых решений. Точный состав, назначение и схема соединения будут заменены после получения материалов ОСАТЕК.'
    ],
    groups: [
      { title: 'Системный корпус', desc: 'Демо-состав на основе воздушной системы.', parts: ['O31S', 'ОМ519М', 'OMP240S', 'OM504', 'корпус'] },
      { title: 'Корпус расширения', desc: 'Демо-состав на основе кондуктивной системы.', parts: ['ОМ519S', 'OM507', 'OM515', 'OMP240S', 'корпус расширения'] }
    ],
    specs: [['Архитектура', 'Системный корпус + корпус расширения'], ['Связь корпусов', 'Демо: ОМ519М / ОМ519S'], ['Количество корпусов', 'Демо: 2'], ['Статус данных', 'Заменить после получения материалов']]
  },
  {
    id: 'embedded-computer-demo', demo: true,
    t: 'Встраиваемый промышленный компьютер',
    d: 'Демонстрационная карточка готового компьютера. Изображение и значения временные; внутренний состав плат не раскрывается.',
    image: 'assets/images/solutions/cpci-conduction.jpg',
    gallery: ['assets/images/solutions/cpci-conduction.jpg'],
    parts: ['готовый корпус', 'процессорный модуль', 'Ethernet', 'USB', 'RS-422/485'],
    uses: ['Промышленная автоматизация', 'Транспорт', 'Системы специального назначения'],
    detail: [
      'Демо-описание: готовый встраиваемый компьютер подбирается по внешним требованиям — производительности, исполнению корпуса, интерфейсам, питанию и условиям эксплуатации.',
      'Внутренние платы и их обозначения не публикуются. После получения материалов демо-фотография и значения будут заменены реальными данными конкретной модели.'
    ],
    groups: [{ title: 'Готовое изделие', desc: 'Показываются только характеристики, значимые заказчику.', parts: ['исполнение корпуса — демо', 'процессор — демо', 'внешние интерфейсы — демо', 'температурный диапазон — демо'] }],
    specs: [['Исполнение корпуса', 'Демо-значение'], ['Процессор', 'Демо-значение'], ['Интерфейсы', 'Ethernet, USB, RS-422/485 — демо'], ['Температурный диапазон', 'Демо-значение']]
  }
];

function solutionCardHTML(s, compact = false) {
  return `<div class="card solution-card">
    <div class="cimg solution-media"><img src="${s.image}" alt="${esc(s.t)}"></div>
    <div class="cbody">
      ${s.demo ? '<span class="status wait">Демо-данные</span>' : '<span class="status ok">Данные ОСАТЕК</span>'}
      <div class="cart" style="font-size:16px">${esc(s.t)}</div>
      <div class="cname">${esc(s.d)}</div>
      ${compact && s.id !== 'embedded-computer-demo' ? `<div class="muted" style="margin:8px 0 6px">Состав системы</div>
        <div class="tags">${s.parts.slice(0, 6).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
      ${compact ? '' : `<div class="muted" style="margin:8px 0 6px">Применение</div>
        <div class="tags">${s.uses.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>`}
      <div class="cfoot"><a class="btn sm" href="solution.html?id=${encodeURIComponent(s.id)}">
        Открыть решение →</a></div>
    </div></div>`;
}

function renderSolutions() {
  $('#sol').innerHTML = SOLUTIONS.map(s => solutionCardHTML(s)).join('');

  $('#branch').innerHTML = ['Авиация', 'Морские управляющие системы', 'Тренажёрные комплексы',
    'Железнодорожный транспорт', 'Атомная промышленность', 'Системы специального назначения']
    .map(b => `<a class="card" href="#" style="padding:16px;text-align:center">
      <b style="font-size:14px">${b}</b></a>`).join('');
}
