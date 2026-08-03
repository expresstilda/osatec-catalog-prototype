/* ОСАТЕК — прототип конфигуратора ЧГП-РТ по приложениям Б и В. */

const CHGP_FRAMES = [
  { code: '04', slots: 4, title: 'FL101-04', desc: 'до 4 модулей ввода-вывода' },
  { code: '08', slots: 8, title: 'FL101-08', desc: 'до 8 модулей ввода-вывода' },
  { code: '13', slots: 13, title: 'FL101-13', desc: 'до 13 модулей ввода-вывода' },
];

const CHGP_STORAGE = [
  ['0', 'Без накопителя'],
  ['B', '64 ГБ mSATA'],
  ['C', '128 ГБ mSATA'],
  ['D', '256 ГБ mSATA'],
  ['Z', '120/128 ГБ M.2 2242'],
  ['W', '240/256 ГБ M.2 2242'],
  ['Q', '500/512 ГБ M.2 2242'],
  ['T', '1 ТБ M.2'],
];

const CHGP_EXPANSION = [
  ['0', 'Без платы расширения'],
  ['1', '4× Ethernet 100TX · 4× RJ45'],
  ['2', '3× Gigabit Ethernet · 2× RJ45 + 1× SFP'],
  ['4', '2× MIL-STD-1553 · DSUB26HD'],
  ['5', '2× CAN · 2× DSUB09'],
  ['6', '3× Gigabit Ethernet · 3× RJ45'],
];

const CHGP_IO = [
  { code: 'AL101-16I', desc: 'Аналоговый ввод, 16 каналов по току' },
  { code: 'AL101-16U', desc: 'Аналоговый ввод, 16 каналов по напряжению' },
  { code: 'AL102-8O', desc: 'Аналоговый вывод, 8 каналов' },
  { code: 'AL101-8T', desc: 'Ввод от термосопротивлений, 8 каналов' },
  { code: 'DL101-32I', desc: 'Дискретный ввод, 32 канала' },
  { code: 'DL102-32O', desc: 'Дискретный вывод, 32 канала' },
  { code: 'DL102-32I', desc: 'Дискретный ввод, 32 канала' },
  { code: 'OL102', desc: 'Релейные нагрузки, 16 каналов, до 160 В AC/DC' },
];

const chgp = {
  frame: '08',
  coating: false,
  storage: 'B',
  expansion: '0',
  power: '1',
  telecom: '0',
  telecomDetails: '',
  io: {},
};

const chgpFrame = () => CHGP_FRAMES.find(x => x.code === chgp.frame);
const chgpIoCount = () => Object.values(chgp.io).reduce((sum, qty) => sum + qty, 0);
const chgpLabel = (list, value) => (list.find(x => x[0] === value) || [value, value])[1];

function chgpButtons(list, value, handler) {
  return `<div style="display:flex;gap:7px;flex-wrap:wrap">${list.map(([code, label]) =>
    `<button class="btn sm ${value === code ? '' : 'ghost'}" onclick="${handler}('${code}')">
      ${esc(label)}</button>`).join('')}</div>`;
}

function chooseChgpFrame(code) { chgp.frame = code; renderChgp(); }
function chooseChgpStorage(code) { chgp.storage = code; renderChgp(); }
function chooseChgpExpansion(code) { chgp.expansion = code; renderChgp(); }
function chooseChgpPower(code) { chgp.power = code; renderChgp(); }
function chooseChgpTelecom(code) { chgp.telecom = code; renderChgp(); }
function toggleChgpCoating(checked) { chgp.coating = checked; renderChgp(); }

function setChgpIo(code, delta) {
  const current = chgp.io[code] || 0;
  if (delta > 0 && chgpIoCount() >= chgpFrame().slots) return;
  chgp.io[code] = Math.max(0, current + delta);
  if (!chgp.io[code]) delete chgp.io[code];
  renderChgp();
}

function renderChgpSteps() {
  $('#frame-step').innerHTML = `
    ${CHGP_FRAMES.map(frame => `<label class="opt${chgp.frame === frame.code ? ' sel' : ''}">
      <input type="radio" name="chgp-frame" ${chgp.frame === frame.code ? 'checked' : ''}
        onchange="chooseChgpFrame('${frame.code}')">
      <span style="flex:1"><span class="oname">${frame.title}</span>
        <span class="odesc">${frame.desc}</span></span>
    </label>`).join('')}
    <label class="opt${chgp.coating ? ' sel' : ''}" style="margin-top:12px">
      <input type="checkbox" ${chgp.coating ? 'checked' : ''}
        onchange="toggleChgpCoating(this.checked)">
      <span><span class="oname">Защитное покрытие</span>
        <span class="odesc">Применить исполнение «C» к составным частям контроллера</span></span>
    </label>`;

  $('#cpu-step').innerHTML = `
    <div class="okline" style="margin-bottom:14px"><b>CL101-02</b> · Intel Atom E3940,
      4× 1,6 ГГц, 4 ГБ ОЗУ</div>
    <div class="muted" style="margin-bottom:7px">Накопитель</div>
    ${chgpButtons(CHGP_STORAGE, chgp.storage, 'chooseChgpStorage')}
    <div class="muted" style="margin:16px 0 7px">Плата расширения</div>
    ${chgpButtons(CHGP_EXPANSION, chgp.expansion, 'chooseChgpExpansion')}`;

  const powerOptions = [
    ['1', 'PL101 · вход 220 В AC'],
    ['2', 'PL102 · вход 27 В DC'],
  ];
  $('#power-step').innerHTML = `
    <div class="muted" style="margin-bottom:7px">Модуль блока питания, 45 Вт, горячая замена</div>
    ${chgpButtons(powerOptions, chgp.power, 'chooseChgpPower')}
    <div class="okline" style="margin-top:14px"><b>SL102-${chgp.frame}</b> · сетевой коммутатор
      для ${chgpFrame().slots} модулей ввода‑вывода</div>`;

  const telecomOptions = [
    ['0', 'Без телекоммуникационного модуля'],
    ['1', 'TL101 · клеммные соединители'],
    ['2', 'TL102 · разъёмы DSUB26'],
  ];
  $('#telecom-step').innerHTML = `
    ${chgpButtons(telecomOptions, chgp.telecom, 'chooseChgpTelecom')}
    ${chgp.telecom !== '0' ? `<div style="margin-top:14px">
      <label class="muted" for="telecom-details">Какие интерфейсы и в каких каналах требуются</label>
      <input class="field" id="telecom-details" value="${esc(chgp.telecomDetails)}"
        placeholder="Например: 4× RS-485, каналы 1–4"
        oninput="chgp.telecomDetails=this.value;renderChgpSummary()">
    </div>` : ''}`;

  const used = chgpIoCount();
  $('#io-hint').textContent = `${used} из ${chgpFrame().slots} мест`;
  $('#io-step').innerHTML = CHGP_IO.map(module => {
    const qty = chgp.io[module.code] || 0;
    return `<div class="opt${qty ? ' sel' : ''}">
      <span style="flex:1"><span class="oname">${module.code}</span>
        <span class="odesc">${module.desc}</span></span>
      <span class="qty"><button onclick="setChgpIo('${module.code}',-1)">−</button>
        <span>${qty}</span><button onclick="setChgpIo('${module.code}',1)">+</button></span>
    </div>`;
  }).join('');
}

function renderChgpSummary() {
  const frame = chgpFrame();
  const used = chgpIoCount();
  const coating = chgp.coating ? ' · покрытие C' : '';
  const ioLines = CHGP_IO.filter(x => chgp.io[x.code]).map(x =>
    `<li><span>${x.code}${coating}</span><span>${chgp.io[x.code]} шт.</span></li>`).join('');
  const telecomCode = chgp.telecom === '0' ? '' : `TL10${chgp.telecom}`;

  $('#chgp-summary').innerHTML = `
    <header>Состав контроллера</header>
    <div class="sb">
      <div class="sum-line"><span>Места I/O</span><b>${used} / ${frame.slots}</b></div>
      <div class="sum-line"><span>Покрытие</span><b>${chgp.coating ? 'C' : 'без покрытия'}</b></div>
      <ul class="sum-list">
        <li><span>FL101-${chgp.frame}${coating}</span><span>1 шт.</span></li>
        <li><span>CL101-02 · ${esc(chgpLabel(CHGP_STORAGE, chgp.storage))}${coating}</span><span>1 шт.</span></li>
        <li><span>${esc(chgpLabel(CHGP_EXPANSION, chgp.expansion))}</span><span>1</span></li>
        <li><span>${chgp.power === '1' ? 'PL101 · 220 В AC' : 'PL102 · 27 В DC'}${coating}</span><span>1 шт.</span></li>
        <li><span>SL102-${chgp.frame}${coating}</span><span>1 шт.</span></li>
        ${telecomCode ? `<li><span>${telecomCode}${coating}</span><span>1 шт.</span></li>` : ''}
        ${telecomCode && chgp.telecomDetails ? `<li><span>${esc(chgp.telecomDetails)}</span><span>интерфейсы</span></li>` : ''}
        ${ioLines}
      </ul>
      ${used > frame.slots ? `<div class="alert">Выбрано ${used} модулей при ёмкости корпуса ${frame.slots}.
        Уменьшите состав или выберите больший корпус.</div>` : ''}
      ${used <= frame.slots ? `<div class="okline">В корпусе свободно мест: ${frame.slots - used}.</div>` : ''}
      ${telecomCode && !chgp.telecomDetails ? `<div class="alert">Укажите интерфейсы и каналы
        телекоммуникационного модуля.</div>` : ''}
      <a class="btn" style="width:100%;margin-top:10px" href="request.html?cfg=chgp">
        Передать состав инженеру</a>
      <p class="muted" style="margin:10px 0 0;font-size:12px">Прототип формирует состав,
        но не заменяет инженерную проверку и официальную запись обозначения для заказа.</p>
    </div>`;
}

function renderChgp() { renderChgpSteps(); renderChgpSummary(); }
function initChgpConfigurator() { renderChgp(); }
