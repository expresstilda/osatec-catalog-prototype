/* ОСАТЕК — каталог с фасетными фильтрами.
   Главное отличие от текущего сайта и от всех конкурентов: подбор по параметрам. */

const FACETS = [
  { key: 'platform', title: 'Платформа / стандарт', type: 'list', open: true },
  { key: 'kind', title: 'Тип изделия', type: 'list', open: true },
  { key: 'ffTags', title: 'Форм-фактор', type: 'multi' },
  { key: 'slotTags', title: 'Тип слота', type: 'multi' },
  { key: 'ifaces', title: 'Интерфейсы', type: 'multi', open: true, limit: 30 },
  { key: 'cpuClass', title: 'Класс процессора', type: 'multi' },
  { key: 'ram', title: 'Объём ОЗУ, ГБ', type: 'multi', fmt: v => v + ' ГБ и выше' },
  { key: 'cooling', title: 'Исполнение', type: 'multi' },
  { key: 'os', title: 'Поддерживаемые ОС', type: 'multi' },
];

const state = { sel: {}, tmin: null, sort: 'default', q: '' };

/* ---- значения фасета у товара ---- */
function valsOf(p, key) {
  const v = p[key];
  if (v === null || v === undefined || v === '') return [];
  return Array.isArray(v) ? v.map(String) : [String(v)];
}

/* ---- подходит ли товар под фильтры (кроме одного — для подсчёта счётчиков) ---- */
function matches(p, except) {
  for (const f of FACETS) {
    if (f.key === except) continue;
    const sel = state.sel[f.key];
    if (!sel || !sel.length) continue;
    const vals = valsOf(p, f.key);
    if (!sel.some(s => vals.includes(s))) return false;
  }
  if (except !== '__temp' && state.tmin !== null) {
    if (p.tmin === null || p.tmin > state.tmin) return false;
  }
  if (state.q) {
    const hay = (p.art + ' ' + p.name + ' ' + p.ioText + ' ' + p.cpu + ' ' +
      p.ifaces.join(' ')).toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

function filtered() { return PUBLIC_PRODUCTS.filter(p => matches(p, null)); }

/* ---- отрисовка панели фильтров ---- */
function renderFilters() {
  const host = document.querySelector('#filters');
  host.innerHTML = FACETS.map(f => {
    // счётчики считаем без учёта самого этого фасета — так работают нормальные фильтры
    const pool = PUBLIC_PRODUCTS.filter(p => matches(p, f.key));
    const counts = {};
    pool.forEach(p => valsOf(p, f.key).forEach(v => counts[v] = (counts[v] || 0) + 1));
    let keys = Object.keys(counts);
    if (f.key === 'ram') keys.sort((a, b) => a - b);
    else keys.sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, 'ru'));
    if (f.limit) keys = keys.slice(0, f.limit);
    const sel = state.sel[f.key] || [];

    // значения, которых нет в текущей выборке, показываем неактивными, а не прячем
    const all = new Set();
    PUBLIC_PRODUCTS.forEach(p => valsOf(p, f.key).forEach(v => all.add(v)));
    const zero = [...all].filter(v => !counts[v]).sort((a, b) => a.localeCompare(b, 'ru'));
    if (!f.limit) keys = keys.concat(zero);

    const items = keys.map(v => {
      const n = counts[v] || 0;
      const label = f.fmt ? f.fmt(v) : v;
      return `<label class="fitem${n ? '' : ' off'}">
        <input type="checkbox" data-k="${f.key}" value="${esc(v)}"
          ${sel.includes(v) ? 'checked' : ''} ${n ? '' : 'disabled'}>
        <span>${esc(label)}</span><span class="n">${n}</span></label>`;
    }).join('');

    const isOpen = f.open || sel.length ? ' open' : '';
    return `<details class="fgroup"${isOpen}>
      <summary>${f.title}</summary><div class="fitems">${items}</div></details>`;
  }).join('') + tempFacet();

  host.querySelectorAll('input[type=checkbox]').forEach(i => i.onchange = onCheck);
  const r = host.querySelector('#tempRange');
  if (r) r.oninput = e => {
    state.tmin = +e.target.value === 100 ? null : +e.target.value;
    render();
  };
}

/* температурный фасет — диапазонный, не чекбоксы */
function tempFacet() {
  const cur = state.tmin;
  const pool = PUBLIC_PRODUCTS.filter(p => matches(p, '__temp'));
  const n = cur === null ? pool.length : pool.filter(p => p.tmin !== null && p.tmin <= cur).length;
  return `<details class="fgroup" ${cur !== null ? 'open' : ''}>
    <summary>Рабочая температура</summary>
    <div class="fitems">
      <div class="range">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span>Работает от</span>
          <b>${cur === null ? 'любая' : cur + ' °C'}</b>
        </div>
        <input type="range" id="tempRange" min="-40" max="100" step="10"
               value="${cur === null ? 100 : cur}">
        <div class="muted" style="margin-top:6px">Найдено с таким диапазоном: ${n}</div>
      </div>
    </div></details>`;
}

function onCheck(e) {
  const k = e.target.dataset.k, v = e.target.value;
  const arr = state.sel[k] || (state.sel[k] = []);
  const i = arr.indexOf(v);
  if (e.target.checked) { if (i < 0) arr.push(v); } else if (i >= 0) arr.splice(i, 1);
  if (!arr.length) delete state.sel[k];
  render();
}

function clearAll() { state.sel = {}; state.tmin = null; state.q = '';
  const s = document.querySelector('#q'); if (s) s.value = ''; render(); }

function toggleFilters() {
  const panel = document.querySelector('.filters');
  const button = document.querySelector('#filterToggle');
  const open = panel.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
  button.querySelector('span').textContent = open ? 'Скрыть фильтры' : 'Показать фильтры';
}

/* ---- активные фильтры чипсами ---- */
function renderChips() {
  const items = [];
  for (const k in state.sel) state.sel[k].forEach(v => items.push([k, v]));
  if (state.tmin !== null) items.push(['__temp', `от ${state.tmin} °C`]);
  const host = document.querySelector('#chips');
  if (!items.length) { host.innerHTML = ''; return; }
  host.innerHTML = items.map(([k, v]) =>
    `<span class="chip">${esc(v)}<button onclick="dropChip('${k}','${esc(v)}')">×</button></span>`)
    .join('') + `<button class="btn sm ghost" onclick="clearAll()">Сбросить всё</button>`;
}
function dropChip(k, v) {
  if (k === '__temp') state.tmin = null;
  else {
    state.sel[k] = (state.sel[k] || []).filter(x => x !== v);
    if (!state.sel[k].length) delete state.sel[k];
  }
  render();
}

/* ---- список товаров ---- */
function renderList() {
  let list = filtered();
  if (state.sort === 'temp') list.sort((a, b) => (a.tmin ?? 99) - (b.tmin ?? 99));
  if (state.sort === 'art') list.sort((a, b) => a.art.localeCompare(b.art, 'ru'));

  document.querySelector('#count').textContent = list.length;
  const host = document.querySelector('#list');
  host.innerHTML = list.length
    ? list.map(cardHTML).join('')
    : `<div class="empty"><b>Ничего не найдено</b>
        <p class="muted" style="margin:10px 0 16px">Попробуйте ослабить условия — или опишите
        требования, и мы подберём изделие сами.</p>
        <a class="btn" href="request.html">Подобрать по требованиям</a></div>`;
  host.className = list.length ? 'grid g3' : '';
}

function render() { renderFilters(); renderChips(); renderList(); updateCompareBadge(); }

/* ---- инициализация: фильтры можно задать ссылкой ---- */
function initCatalog() {
  const q = new URLSearchParams(location.search);
  ['platform', 'kind', 'ifaces'].forEach(k => {
    if (q.get(k)) state.sel[k] = [q.get(k)];
  });
  if (q.get('q')) { state.q = q.get('q'); const s = document.querySelector('#q'); if (s) s.value = state.q; }
  document.querySelector('#q').oninput = e => { state.q = e.target.value.trim(); renderChips(); renderList(); };
  document.querySelector('#sort').onchange = e => { state.sort = e.target.value; renderList(); };
  render();
}
