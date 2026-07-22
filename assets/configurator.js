/* ОСАТЕК — конфигуратор системы CompactPCI Serial.
   Расчёт по правилам из документации (см. «Приложение. Правила сборки системы»). */

const CPCI = PRODUCTS.filter(p => p.platform === 'CompactPCI Serial');
const PROCS = CPCI.filter(p => p.kind === 'Процессорный модуль');
const PERIPH = CPCI.filter(p => ['Коммуникационный модуль', 'Коммутатор Ethernet',
  'Модуль ввода-вывода', 'Носитель накопителей', 'Носитель мезонинов mPCIe',
  'Графический модуль', 'Модуль расширения системы'].includes(p.kind));
const PSU = CPCI.filter(p => p.kind === 'Блок питания');

const MAX_PERIPH_SLOTS = 8;   // объединительная плата: 1 системный + до 8 периферийных
const SLOT_CURRENT = 5;       // допустимая нагрузка на слот, А
const PSU_RESERVE = 1.2;      // запас по мощности 20 %

const cfg = { proc: null, mods: {}, psu: null, power: '24' };

const slotsOf = p => p.slots || 1;

/* ---------- расчёт ---------- */
function calc() {
  const mods = Object.entries(cfg.mods).filter(([, n]) => n > 0)
    .map(([id, n]) => ({ p: byId(id), n }));
  const proc = cfg.proc ? byId(cfg.proc) : null;

  const periphSlots = mods.reduce((s, m) => s + slotsOf(m.p) * m.n, 0);
  const procSlots = proc ? slotsOf(proc) : 0;
  const current = (proc?.cur || 0) + mods.reduce((s, m) => s + (m.p.cur || 0) * m.n, 0);
  const watts = current * 12;
  const need = watts * PSU_RESERVE;

  // температура системы = пересечение диапазонов всех выбранных изделий
  const all = [proc, ...mods.map(m => m.p)].filter(x => x && x.tmin !== null);
  const tmin = all.length ? Math.max(...all.map(x => x.tmin)) : null;
  const tmax = all.length ? Math.min(...all.map(x => x.tmax)) : null;
  const limiter = all.filter(x => x.tmax === tmax && tmax !== null);

  // предупреждения по правилам
  const warn = [];
  if (periphSlots > MAX_PERIPH_SLOTS)
    warn.push(`Занято ${periphSlots} периферийных слотомест из ${MAX_PERIPH_SLOTS}. Нужен крейт
      расширения — модули ОМ519М и ОМ519S позволяют подключить до 4 дополнительных крейтов.`);
  const gfx = mods.find(m => m.p.art === 'OM520');
  if (gfx) {
    if (gfx.n > 2) warn.push(`OM520 требует слот fat pipe PCIe x8 Gen3, таких на объединительной
      плате не более двух. Выбрано ${gfx.n}.`);
    warn.push(`OM520 потребляет до ${gfx.p.cur} А при допустимых ${SLOT_CURRENT} А на слот.
      При мощности графического модуля свыше 60 Вт требуется дополнительное питание +12 В.`);
  }
  if (mods.find(m => m.p.art === 'OM519S'))
    warn.push(`ОМ519S ставится в системный слот крейта расширения, а не в системный крейт,
      и работает только в связке с ОМ519М.`);
  if (proc && tmax !== null && limiter.length && limiter[0].art !== proc.art)
    warn.push(`Температурный диапазон системы ограничен изделием
      ${limiter.map(x => x.art).join(', ')} — до +${tmax} °C.`);

  const psu = cfg.psu ? byId(cfg.psu) : null;
  const psuW = psu ? (parseInt((psu.powerOut.match(/(\d+)\s*Вт/) || [])[1]) || 0) : 0;
  if (psu && psuW && psuW < need)
    warn.push(`Выбранный ${psu.art} даёт ${psuW} Вт, а с запасом 20 % требуется ${Math.ceil(need)} Вт.
      Возьмите более мощный блок или два в параллель.`);

  const psuSlots = psu ? slotsOf(psu) : 0;
  const total = procSlots + periphSlots + psuSlots;

  return { proc, mods, periphSlots, procSlots, psuSlots, total, current, watts, need,
           tmin, tmax, warn, psu, psuW };
}

/* ---------- отрисовка ---------- */
function renderSteps() {
  // шаг 1 — процессорный модуль
  $('#step1').innerHTML = PROCS.map(p => `
    <label class="opt${cfg.proc === p.id ? ' sel' : ''}">
      <input type="radio" name="proc" ${cfg.proc === p.id ? 'checked' : ''}
             onchange="cfg.proc='${p.id}';render()">
      <span>
        <span class="oname">${esc(p.art)}</span>
        <span class="odesc">${esc(p.cpu)} · ${esc(p.mem)}</span>
      </span>
      <span class="oright">${esc(p.hp)}<br>${p.cur} А</span>
    </label>`).join('');

  // шаг 2 — периферийные модули, сгруппированы по типу
  const groups = {};
  PERIPH.forEach(p => (groups[p.kind] = groups[p.kind] || []).push(p));
  $('#step2').innerHTML = Object.entries(groups).map(([kind, list]) => `
    <h4 style="font-size:12px;text-transform:uppercase;letter-spacing:.08em;
               color:var(--ink-4);margin:14px 0 7px">${esc(kind)}</h4>
    ${list.map(p => {
      const n = cfg.mods[p.id] || 0;
      return `<div class="opt${n ? ' sel' : ''}">
        <span style="flex:1">
          <span class="oname">${esc(p.art)}</span>
          <span class="odesc">${esc((p.ioText || p.name).slice(0, 88))}</span>
        </span>
        <span class="oright" style="margin-right:10px">
          ${esc(p.hp)}${p.cur !== null ? `<br>${p.cur} А` : ''}</span>
        <span class="qty">
          <button onclick="setQty('${p.id}',-1)">−</button>
          <span>${n}</span>
          <button onclick="setQty('${p.id}',1)">+</button>
        </span></div>`;
    }).join('')}`).join('');

  // шаг 3 — блок питания, отфильтрован по типу питания объекта
  const r = calc();
  const list = PSU.filter(p => cfg.power === '220'
    ? /AC/i.test(p.powerIn) : /19|36|DC/i.test(p.powerIn) && !/^1[58]0/.test(p.powerIn));
  $('#step3').innerHTML = `
    <div style="display:flex;gap:8px;margin-bottom:12px">
      ${[['24', 'Питание объекта 24 В DC'], ['220', 'Питание объекта 220 В AC']].map(([v, t]) =>
        `<button class="btn sm ${cfg.power === v ? '' : 'ghost'}"
          onclick="cfg.power='${v}';cfg.psu=null;render()">${t}</button>`).join('')}
    </div>
    <div class="muted" style="margin-bottom:10px">
      Требуется с запасом 20 %: <b>${Math.ceil(r.need)} Вт</b>
      (нагрузка ${r.current.toFixed(2)} А × 12 В = ${Math.round(r.watts)} Вт)</div>
    ${list.map(p => {
      const w = parseInt((p.powerOut.match(/(\d+)\s*Вт/) || [])[1]) || 0;
      const enough = w >= r.need;
      return `<label class="opt${cfg.psu === p.id ? ' sel' : ''}">
        <input type="radio" name="psu" ${cfg.psu === p.id ? 'checked' : ''}
               onchange="cfg.psu='${p.id}';render()">
        <span style="flex:1">
          <span class="oname">${esc(p.art)}</span>
          <span class="odesc">${esc(p.powerIn)} → ${esc(p.powerOut.slice(0, 70))}</span>
        </span>
        <span class="oright">${esc(p.hp)}<br>
          <b style="color:${enough ? 'var(--ok)' : 'var(--warn)'}">${w} Вт</b></span>
      </label>`;
    }).join('') || '<p class="muted">Нет блоков питания под выбранный тип питания.</p>'}`;
}

function setQty(id, d) {
  cfg.mods[id] = Math.max(0, (cfg.mods[id] || 0) + d);
  if (!cfg.mods[id]) delete cfg.mods[id];
  render();
}

/* визуальная схема крейта */
function renderCrate(r) {
  const cells = [];
  if (r.proc) cells.push(`<div class="slot sys${r.procSlots > 1 ? ' w' + r.procSlots : ''}">
    ${esc(r.proc.art)}</div>`);
  r.mods.forEach(m => {
    for (let i = 0; i < m.n; i++)
      cells.push(`<div class="slot${slotsOf(m.p) > 1 ? ' w' + slotsOf(m.p) : ''}">${esc(m.p.art)}</div>`);
  });
  if (r.psu) cells.push(`<div class="slot psu${r.psuSlots > 1 ? ' w' + r.psuSlots : ''}">
    ${esc(r.psu.art)}</div>`);
  const free = Math.max(0, MAX_PERIPH_SLOTS - r.periphSlots);
  for (let i = 0; i < free; i++) cells.push('<div class="slot free">свободно</div>');
  return `<div class="crate">
    <div class="muted" style="margin-bottom:8px">Схема заполнения крейта —
      системный слот выделен рамкой</div>
    <div class="slots">${cells.join('')}</div></div>`;
}

function renderSummary() {
  const r = calc();
  const ready = r.proc && r.psu;
  $('#summary').innerHTML = `
    <header>Ваша конфигурация</header>
    <div class="sb">
      <div class="sum-line"><span>Занято слотомест</span>
        <b>${r.total}${r.periphSlots > MAX_PERIPH_SLOTS ? ' ⚠' : ''}</b></div>
      <div class="sum-line"><span>Потребление</span>
        <b>${r.current.toFixed(2)} А · ${Math.round(r.watts)} Вт</b></div>
      <div class="sum-line"><span>Нужен блок питания</span><b>от ${Math.ceil(r.need)} Вт</b></div>
      <div class="sum-line"><span>Диапазон температур</span>
        <b>${r.tmin === null ? '—' : r.tmin + '…+' + r.tmax + ' °C'}</b></div>

      <ul class="sum-list">
        ${r.proc ? `<li><span>${esc(r.proc.art)}</span><span>1 шт</span></li>` : ''}
        ${r.mods.map(m => `<li><span>${esc(m.p.art)}</span><span>${m.n} шт</span></li>`).join('')}
        ${r.psu ? `<li><span>${esc(r.psu.art)}</span><span>1 шт</span></li>` : ''}
      </ul>

      ${r.warn.map(w => `<div class="alert">${w}</div>`).join('')}
      ${ready && !r.warn.length ? '<div class="okline">Конфигурация корректна.</div>' : ''}

      <a class="btn" style="width:100%;margin-top:10px"
         href="request.html?cfg=1">Отправить на расчёт стоимости</a>
      <button class="btn ghost sm" style="width:100%;margin-top:8px"
              onclick="alert('В рабочей версии — выгрузка спецификации в PDF')">
        Скачать спецификацию</button>
      <p class="muted" style="margin:10px 0 0;font-size:12px">
        Итоговую конфигурацию подтверждает инженер ОСАТЕК.</p>
    </div>`;
  $('#crate').innerHTML = (r.proc || r.mods.length) ? renderCrate(r) : '';
}

function render() { renderSteps(); renderSummary(); }

function initConfigurator() {
  const base = new URLSearchParams(location.search).get('base');
  if (base && byId(base) && byId(base).kind === 'Процессорный модуль') cfg.proc = base;
  else cfg.proc = PROCS[0]?.id || null;
  render();
}
