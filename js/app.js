/* ═══════════════════════════════════════
   app.js — منطق اصلی
═══════════════════════════════════════ */

'use strict';

// ── STATE ──
let selI = null;
let qI = 0;

// ── PAGE NAVIGATION ──
function goP(id) {
  document.querySelectorAll('.pg').forEach(p => p.classList.remove('act'));
  document.querySelectorAll('.bni').forEach(b => b.classList.remove('act'));
  const pg = document.getElementById('pg-' + id);
  const bn = document.getElementById('bn-' + id);
  if (pg) pg.classList.add('act');
  if (bn) bn.classList.add('act');
  if (id === 'habit') renderHabits();
  if (id === 'plan') renderPlan();
}

// ── WATER TRACKER ──
function buildWater() {
  const cont = document.getElementById('glw');
  if (!cont) return;
  const saved = parseInt(localStorage.getItem('w_' + todayKey()) || '0');
  cont.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const gl = document.createElement('div');
    gl.className = 'gl' + (i < saved ? ' full' : '');
    gl.innerHTML = `<div class="glw" style="height:${i<saved?'100%':'0%'}"></div><div class="gll">💧</div>`;
    gl.onclick = () => setW(i + 1);
    cont.appendChild(gl);
  }
  updWUI(saved);
}

function setW(n) {
  localStorage.setItem('w_' + todayKey(), n);
  buildWater();
  if (n === 8) spawnSp(document.getElementById('glw'), '💧');
}

function updWUI(n) {
  const wn = document.getElementById('wn');
  const wml = document.getElementById('wml');
  const wbar = document.getElementById('wbar');
  const wstat = document.getElementById('wstat');
  if (wn) wn.textContent = n;
  if (wml) wml.textContent = (n * 250) + ' ml';
  if (wbar) wbar.style.width = (n / 8 * 100) + '%';
  if (wstat) wstat.textContent = n >= 8 ? '✅ هدف رسیدی!' : 'هدف: ۸ لیوان';
}

// ── QUOTE ENGINE ──
function updQ(fade) {
  const q = QQ[qI];
  const txt = document.getElementById('qtxt');
  const auth = document.getElementById('qauth');
  const em = document.getElementById('qem');
  const cnt = document.getElementById('qcnt');
  const dots = document.getElementById('qdts');

  if (fade && txt) {
    txt.classList.add('fade');
    setTimeout(() => {
      doUpdQ(q, txt, auth, em, cnt, dots);
      txt.classList.remove('fade');
    }, 300);
  } else {
    doUpdQ(q, txt, auth, em, cnt, dots);
  }
}

function doUpdQ(q, txt, auth, em, cnt, dots) {
  if (txt) txt.textContent = q.t;
  if (auth) auth.textContent = q.a ? '— ' + q.a : '';
  if (em) em.textContent = q.e;
  if (cnt) cnt.textContent = (qI + 1) + ' / ' + QQ.length;
  if (dots) {
    dots.innerHTML = '';
    const show = Math.min(QQ.length, 12);
    for (let i = 0; i < show; i++) {
      const d = document.createElement('div');
      d.className = 'qdot' + (i === qI % show ? ' a' : '');
      d.onclick = () => { qI = i; updQ(true); };
      dots.appendChild(d);
    }
  }
}

function chQ(dir) {
  qI = (qI + dir + QQ.length) % QQ.length;
  updQ(true);
}

function shuffleQ() {
  qI = Math.floor(Math.random() * QQ.length);
  updQ(true);
}

// auto-rotate quotes
setInterval(() => { qI = (qI + 1) % QQ.length; updQ(true); }, 28000);

// ── DATE HELPERS ──
function todayKey() {
  return new Date().toDateString();
}

// ── OVERALL PROGRESS ──
function updOverall() {
  let done = 0;
  for (let i = 0; i < 40; i++) {
    if (localStorage.getItem('done_' + i) === '1') done++;
  }
  const pct = Math.round(done / 40 * 100);
  const rfg = document.getElementById('rfg');
  const rnum = document.getElementById('rnum');
  const ovbar = document.getElementById('ovbar');
  const ovsub = document.getElementById('ovsub');
  const hCount = document.getElementById('hCount');

  if (rfg) {
    const circ = 2 * Math.PI * 44;
    rfg.style.strokeDasharray = circ;
    rfg.style.strokeDashoffset = circ * (1 - pct / 100);
  }
  if (rnum) rnum.innerHTML = `<span>${pct}٪</span><small>کامل</small>`;
  if (ovbar) ovbar.style.width = pct + '%';
  if (ovsub) ovsub.textContent = done + ' از ۴۰ روز کامل';
  if (hCount) hCount.textContent = done;

  // phase counters
  let p1=0,p2=0,p3=0;
  for(let i=0;i<40;i++){
    if(localStorage.getItem('done_'+i)==='1'){
      if(i<14)p1++;else if(i<28)p2++;else p3++;
    }
  }
  const ph1c=document.getElementById('ph1c');
  const ph2c=document.getElementById('ph2c');
  const ph3c=document.getElementById('ph3c');
  if(ph1c)ph1c.textContent=p1+'/۱۴';
  if(ph2c)ph2c.textContent=p2+'/۱۴';
  if(ph3c)ph3c.textContent=p3+'/۱۲';
}

// ── CALENDAR BUILD ──
function buildMonths() {
  const area = document.getElementById('mArea');
  if (!area) return;
  area.innerHTML = '';

  // Month: Khordad (days 1–20 of 40)
  buildMonth(area, 'خرداد', 0, 20, 2);
  // Month: Tir (days 21–40 of 40)
  buildMonth(area, 'تیر', 20, 40, 2);
}

function buildMonth(wrap, name, start, end, startDow) {
  const sect = document.createElement('div');
  sect.style.marginBottom = '24px';

  const ph = document.createElement('div');
  ph.className = 'mh';
  ph.innerHTML = `<div class="mh-title">${name}</div><div class="mh-line"></div><div class="mh-badge">${end-start} روز</div>`;
  sect.appendChild(ph);

  const dowr = document.createElement('div');
  dowr.className = 'dowr';
  DS.forEach(d => {
    const dl = document.createElement('div');
    dl.className = 'dowl';
    dl.textContent = d;
    dowr.appendChild(dl);
  });
  sect.appendChild(dowr);

  const cal = document.createElement('div');
  cal.className = 'cal';

  const firstDow = (SD + start) % 7;
  for (let e = 0; e < firstDow; e++) {
    const emp = document.createElement('div');
    emp.className = 'day emp';
    cal.appendChild(emp);
  }

  for (let i = start; i < end; i++) {
    const pd = getPD(i);
    const dow = gDow(i);
    const gym = isGym(i);
    const cafe = isCafe(i);
    const done = localStorage.getItem('done_' + i) === '1';
    const p = gP(i);
    const pClr = ['','var(--blue)','var(--gold)','var(--red)'][p];

    const d = document.createElement('div');
    let cls = 'day';
    if (gym && !cafe) cls += ' gym';
    if (cafe) cls += ' cafe';
    if (done) cls += ' done';
    if (i === selI) cls += ' sel';
    d.className = cls;
    d.style.setProperty('--phc', pClr);

    // thumb if music
    const mname = localStorage.getItem('mn_' + i);
    const thumbEl = document.createElement('div');
    thumbEl.className = 'dthumb';
    if (mname) thumbEl.style.background = `linear-gradient(135deg,rgba(124,68,238,.3),rgba(46,110,245,.2))`;
    d.appendChild(thumbEl);

    const glow = document.createElement('div');
    glow.className = 'dglow';
    d.appendChild(glow);

    const dn = document.createElement('div');
    dn.className = 'dn';
    dn.textContent = pd.d;
    d.appendChild(dn);

    const ddots = document.createElement('div');
    ddots.className = 'ddots';
    if (gym) { const dot = document.createElement('div'); dot.className='ddot'; dot.style.background='var(--blue)'; ddots.appendChild(dot); }
    if (cafe) { const dot = document.createElement('div'); dot.className='ddot'; dot.style.background='var(--pur)'; ddots.appendChild(dot); }
    if (done) { const dot = document.createElement('div'); dot.className='ddot'; dot.style.background='var(--grn)'; ddots.appendChild(dot); }
    if (mname) { const dot = document.createElement('div'); dot.className='ddot'; dot.style.background='var(--gold)'; ddots.appendChild(dot); }
    d.appendChild(ddots);

    d.onclick = () => selDay(i);
    cal.appendChild(d);
  }

  sect.appendChild(cal);
  wrap.appendChild(sect);
}

// ── SELECT DAY ──
function selDay(i) {
  selI = i;
  buildMonths();
  renderDet(i);
  document.getElementById('detPanel').style.display = 'block';
  document.getElementById('detPanel').scrollIntoView({behavior:'smooth', block:'nearest'});
}

function renderDet(i) {
  const panel = document.getElementById('detPanel');
  if (!panel) return;
  panel.innerHTML = '';

  const pd = getPD(i);
  const dow = gDow(i);
  const gym = isGym(i);
  const cafe = isCafe(i);
  const p = gP(i);
  const sp = SP[dow];
  const pClr = ['','var(--blue)','var(--gold)','var(--red)'][p];
  const pTxt = gPL(i);
  const isDone = localStorage.getItem('done_' + i) === '1';
  const {L, R, ct, cr} = getSched(i);
  const mname = localStorage.getItem('mn_' + i);
  const tip = TIPS[i % TIPS.length];
  const note = localStorage.getItem('note_' + i) || '';

  const det = document.createElement('div');
  det.className = 'det';
  det.style.setProperty('--phc', pClr);

  // cover image
  const cover = document.createElement('div');
  cover.className = 'dcover' + (mname ? ' has' : '');
  cover.style.background = `linear-gradient(135deg,rgba(124,68,238,.2),rgba(46,110,245,.15),rgba(20,184,168,.1))`;
  det.appendChild(cover);

  // header
  const dtop = document.createElement('div');
  dtop.className = 'dtop';
  dtop.innerHTML = `
    <div class="dr1">
      <div class="ddate">${pd.d} ${pd.m}</div>
      <div class="dday">${DN[dow]}</div>
      <div class="dtags">
        ${gym ? '<span class="dtag tgy">🏋️ باشگاه</span>' : ''}
        ${cafe ? '<span class="dtag tca">☕ کافه</span>' : ''}
        <span class="dtag ${gPC(i)}">${pTxt}</span>
        ${isDone ? '<span class="dtag" style="background:rgba(34,201,104,.12);color:var(--grn);border-color:rgba(34,201,104,.28)">✅ کامل</span>' : ''}
      </div>
    </div>
  `;
  det.appendChild(dtop);

  // toolbar
  const tbar = document.createElement('div');
  tbar.className = 'tbar';
  tbar.id = 'tbar_' + i;

  const musBtn = document.createElement('button');
  musBtn.className = 'tbtn' + (mname ? ' on' : '');
  musBtn.id = 'musBtn_' + i;
  musBtn.innerHTML = '🎵 موزیک';
  musBtn.onclick = () => togMus(i);
  tbar.appendChild(musBtn);

  const addBtn = document.createElement('button');
  addBtn.className = 'tbtn';
  addBtn.innerHTML = '+ اضافه کن';
  addBtn.onclick = () => togAddRow(i);
  tbar.appendChild(addBtn);

  const gymBtn = document.createElement('button');
  gymBtn.className = 'tbtn gon' + (gym ? ' on' : '');
  gymBtn.innerHTML = '💪 باشگاه';
  tbar.appendChild(gymBtn);

  const menuWrap = document.createElement('div');
  menuWrap.className = 'mwrap';
  const mdot = document.createElement('button');
  mdot.className = 'mdot';
  mdot.textContent = '···';
  mdot.onclick = (e) => { e.stopPropagation(); togMenu(i); };
  const mdrop = document.createElement('div');
  mdrop.className = 'mdrop';
  mdrop.id = 'mdrop_' + i;
  mdrop.innerHTML = `
    <div class="mi" onclick="pickImg(${i})"><span class="mic">🖼️</span>تصویر روز</div>
    <div class="mi" onclick="pickMus(${i})"><span class="mic">🎵</span>انتخاب موزیک</div>
    <div class="msep"></div>
    <div class="mi" onclick="shareDay(${i})"><span class="mic">📤</span>اشتراک‌گذاری</div>
  `;
  menuWrap.appendChild(mdot);
  menuWrap.appendChild(mdrop);
  tbar.appendChild(menuWrap);
  det.appendChild(tbar);

  // music player
  const mpl = document.createElement('div');
  mpl.className = 'mpl' + (mname ? ' show' : '');
  mpl.id = 'mpl_' + i;
  mpl.innerHTML = `
    <div class="mprow">
      <button class="mpbtn" id="mpbtn" onclick="togPlay()">▶</button>
      <span class="mpname" id="mpname">${mname || 'موزیکی انتخاب نشده'}</span>
    </div>
    <div class="mprow">
      <div class="mptrack" id="mptrack" onclick="seekTrack(event)">
        <div class="mpbar" id="mpbar"></div>
      </div>
      <span id="mptime" style="font-size:10px;color:var(--t3);font-family:'Courier New',monospace;letter-spacing:.5px;direction:ltr;flex-shrink:0;min-width:70px;text-align:left">00:00 / 00:00</span>
    </div>
    <div class="mprow" style="gap:8px">
      <span style="font-size:11px;color:var(--t3)">🔊</span>
      <input class="mvolinp" type="range" min="0" max="1" step=".05" value=".8" oninput="setVol(this.value)">
    </div>
  `;
  det.appendChild(mpl);

  // body grid
  const body = document.createElement('div');
  body.className = 'dbody';

  // LEFT: schedule
  const left = document.createElement('div');
  left.className = 'dcol';
  left.innerHTML = `<div class="dch">برنامه روز</div>`;

  const arow = document.createElement('div');
  arow.className = 'arow';
  arow.id = 'arow_' + i;
  arow.innerHTML = `
    <input class="ainp" id="anew_t_${i}" placeholder="عنوان آیتم جدید...">
    <input class="ainp" id="anew_s_${i}" placeholder="توضیح (اختیاری)">
    <div class="arbtns">
      <button class="addbtn" onclick="addItem(${i})">اضافه کن</button>
      <button class="ccl" onclick="togAddRow(${i})">انصراف</button>
    </div>
  `;
  left.appendChild(arow);

  L.forEach((item, k) => {
    const tb = document.createElement('div');
    const isDoneItem = localStorage.getItem('tb_' + i + '_' + k) === '1';
    tb.className = 'tb' + (isDoneItem ? ' ck' : '');
    tb.id = 'tb_' + i + '_' + k;
    tb.innerHTML = `
      <div class="tbc" id="tbc_${i}_${k}" onclick="togTB(${i},${k},this)">${isDoneItem?'✓':''}</div>
      <div class="tbi">
        <div class="tbt" id="tbt_${i}_${k}" ondblclick="editTB(${i},${k},'t')">${item.e} ${item.t}</div>
        ${item.s ? `<div class="tbs" id="tbs_${i}_${k}" ondblclick="editTB(${i},${k},'s')">${item.s}</div>` : ''}
        ${item.time ? `<div class="ttime">${item.time}</div>` : ''}
      </div>
      <button class="delbtn" onclick="delItem(${i},${k})">✕</button>
    `;
    left.appendChild(tb);
  });

  // gym section
  if (gym && sp) {
    const gd = document.createElement('div');
    gd.className = 'gmd';
    gd.innerHTML = `<div class="gmdt">💪 ${sp.n}</div><div class="gmdg">${sp.mv.map(m=>`<div class="gmdm">${m}</div>`).join('')}</div>`;
    left.appendChild(gd);
  }

  body.appendChild(left);

  // RIGHT: checklist + notes
  const right = document.createElement('div');
  right.className = 'dcol';

  // day progress
  const totalItems = L.length;
  let doneItems = 0;
  for (let k = 0; k < totalItems; k++) {
    if (localStorage.getItem('tb_' + i + '_' + k) === '1') doneItems++;
  }
  const dayPct = totalItems > 0 ? Math.round(doneItems / totalItems * 100) : 0;

  right.innerHTML = `<div class="dch">چک‌لیست روز</div>`;

  const dpcard = document.createElement('div');
  dpcard.className = 'dpcard';
  dpcard.id = 'dpcard_' + i;
  dpcard.innerHTML = `
    <div class="dprow"><span>پیشرفت امروز</span><span class="dppct" id="daypct_${i}">${dayPct}٪</span></div>
    <div class="dptr"><div class="dpbar" id="daybar_${i}" style="width:${dayPct}%"></div></div>
    <div class="dpseg" id="dayseg_${i}">
      ${R.map((_,k)=>`<div class="dps${localStorage.getItem('rc_'+i+'_'+k)==='1'?' on':''}" id="rcs_${i}_${k}"></div>`).join('')}
    </div>
  `;
  right.appendChild(dpcard);

  R.forEach((item, k) => {
    const done2 = localStorage.getItem('rc_' + i + '_' + k) === '1';
    const pi = document.createElement('div');
    pi.className = 'tb' + (done2 ? ' ck' : '');
    pi.id = 'rc_' + i + '_' + k;
    pi.innerHTML = `
      <div class="tbc" onclick="togRC(${i},${k},this)">${done2?'✓':''}</div>
      <div class="tbi"><div class="tbt">${item.t}</div>${item.s?`<div class="tbs">${item.s}</div>`:''}</div>
    `;
    right.appendChild(pi);
  });

  // tip
  const tipcard = document.createElement('div');
  tipcard.className = 'tipcard';
  tipcard.innerHTML = `<div class="tiph">💡 نکته روز</div><div class="tipb">${tip}</div>`;
  right.appendChild(tipcard);

  // notes
  right.innerHTML += `<div class="dch" style="margin-top:14px">یادداشت</div>`;
  const ntarea = document.createElement('textarea');
  ntarea.className = 'ntarea';
  ntarea.placeholder = 'یادداشت‌های امروزت...';
  ntarea.value = note;
  ntarea.oninput = () => localStorage.setItem('note_' + i, ntarea.value);
  right.appendChild(ntarea);

  // done button
  const donebtn = document.createElement('button');
  donebtn.className = 'donebtn ' + (isDone ? 'on' : 'off');
  donebtn.id = 'donebtn_' + i;
  donebtn.textContent = isDone ? '✅ روز کامل شد!' : '✓ روز رو کامل کن';
  donebtn.onclick = () => togDone(i);
  right.appendChild(donebtn);

  body.appendChild(right);
  det.appendChild(body);

  // close btn
  const closeBtn = document.createElement('div');
  closeBtn.style.cssText = 'padding:12px 24px;text-align:center;border-top:1px solid var(--b1);cursor:pointer;color:var(--t3);font-size:12px;font-weight:700;transition:color .2s;';
  closeBtn.textContent = '✕ بستن';
  closeBtn.onclick = () => { panel.style.display='none'; selI=null; buildMonths(); };
  closeBtn.onmouseover = () => closeBtn.style.color = 'var(--t1)';
  closeBtn.onmouseout = () => closeBtn.style.color = 'var(--t3)';
  det.appendChild(closeBtn);

  panel.appendChild(det);

  // load audio state
  if (mname) {
    const mf = localStorage.getItem('mf_' + i);
    if (mf && audioSelI !== i) {
      audioSelI = i;
      loadAudio(mf);
    }
  }
}

// ── TOGGLE TIME BLOCK ──
function togTB(i, k, el) {
  const cur = localStorage.getItem('tb_' + i + '_' + k) === '1';
  localStorage.setItem('tb_' + i + '_' + k, cur ? '0' : '1');
  const row = document.getElementById('tb_' + i + '_' + k);
  if (row) row.classList.toggle('ck', !cur);
  el.textContent = cur ? '' : '✓';
  if (!cur) {
    el.classList.add('pop');
    spawnSp(el, '✅');
    setTimeout(() => el.classList.remove('pop'), 500);
  }
  updDayProgress(i);
}

function togRC(i, k, el) {
  const cur = localStorage.getItem('rc_' + i + '_' + k) === '1';
  localStorage.setItem('rc_' + i + '_' + k, cur ? '0' : '1');
  const row = document.getElementById('rc_' + i + '_' + k);
  if (row) row.classList.toggle('ck', !cur);
  el.textContent = cur ? '' : '✓';
  if (!cur) {
    el.classList.add('pop');
    spawnSp(el, '⭐');
    setTimeout(() => el.classList.remove('pop'), 500);
  }
  updDayProgress(i);
  const seg = document.getElementById('rcs_' + i + '_' + k);
  if (seg) seg.classList.toggle('on', !cur);
}

function updDayProgress(i) {
  const {L} = getSched(i);
  const total = L.length;
  let done = 0;
  for (let k = 0; k < total; k++) {
    if (localStorage.getItem('tb_' + i + '_' + k) === '1') done++;
  }
  const pct = total > 0 ? Math.round(done / total * 100) : 0;
  const pbar = document.getElementById('daybar_' + i);
  const ppct = document.getElementById('daypct_' + i);
  if (pbar) pbar.style.width = pct + '%';
  if (ppct) ppct.textContent = pct + '٪';
}

// ── TOGGLE DAY DONE ──
function togDone(i) {
  const cur = localStorage.getItem('done_' + i) === '1';
  localStorage.setItem('done_' + i, cur ? '0' : '1');
  const btn = document.getElementById('donebtn_' + i);
  if (btn) {
    btn.className = 'donebtn ' + (cur ? 'off' : 'on');
    btn.textContent = cur ? '✓ روز رو کامل کن' : '✅ روز کامل شد!';
  }
  if (!cur) spawnConf(btn || document.body);
  updOverall();
  buildMonths();
}

// ── MUSIC ──
function togMus(i) {
  const mpl = document.getElementById('mpl_' + i);
  if (mpl) mpl.classList.toggle('show');
  const btn = document.getElementById('musBtn_' + i);
  if (btn) btn.classList.toggle('on');
}

function togMenu(i) {
  const mdrop = document.getElementById('mdrop_' + i);
  if (mdrop) mdrop.classList.toggle('open');
  // close on outside click
  setTimeout(() => {
    document.addEventListener('click', function close() {
      if (mdrop) mdrop.classList.remove('open');
      document.removeEventListener('click', close);
    });
  }, 10);
}

// ── ADD / EDIT / DEL ITEMS ──
function togAddRow(i) {
  const arow = document.getElementById('arow_' + i);
  if (arow) arow.classList.toggle('show');
}

function addItem(i) {
  const t = document.getElementById('anew_t_' + i);
  const s = document.getElementById('anew_s_' + i);
  if (!t || !t.value.trim()) return;
  const ct = JSON.parse(localStorage.getItem('ct_' + i) || '[]');
  ct.push(t.value.trim() + '|' + (s ? s.value.trim() : ''));
  localStorage.setItem('ct_' + i, JSON.stringify(ct));
  if (t) t.value = '';
  if (s) s.value = '';
  renderDet(i);
}

function delItem(i, k) {
  const {L} = getSched(i);
  if (k < L.length - JSON.parse(localStorage.getItem('ct_'+i)||'[]').length) {
    // built-in item — just hide
    const tb = document.getElementById('tb_' + i + '_' + k);
    if (tb) tb.style.display = 'none';
  } else {
    const ct = JSON.parse(localStorage.getItem('ct_' + i) || '[]');
    ct.splice(k - (L.length - ct.length), 1);
    localStorage.setItem('ct_' + i, JSON.stringify(ct));
    renderDet(i);
  }
}

function editTB(i, k, field) {
  const el = document.getElementById('tb' + field + '_' + i + '_' + k);
  if (!el) return;
  const cur = el.textContent;
  const inp = document.createElement(field === 't' ? 'input' : 'input');
  inp.className = field === 't' ? 'eit' : 'eis';
  inp.value = cur;
  inp.onblur = () => {
    const ce = JSON.parse(localStorage.getItem('ce_'+i)||'{}');
    ce[field + k] = inp.value;
    localStorage.setItem('ce_' + i, JSON.stringify(ce));
    el.textContent = inp.value;
    el.style.display = '';
    inp.remove();
  };
  inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  el.style.display = 'none';
  el.parentNode.insertBefore(inp, el);
  inp.focus();
}

// ── PICK IMAGE ──
function pickImg(i) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
      try {
        localStorage.setItem('img_' + i, ev.target.result);
        const cov = document.querySelector('.dcover');
        if (cov) {
          cov.style.backgroundImage = `url('${ev.target.result}')`;
          cov.classList.add('has');
        }
      } catch(err) { alert('حافظه پر شده.'); }
    };
    r.readAsDataURL(f);
  };
  inp.click();
}

// ── SHARE DAY ──
function shareDay(i) {
  const pd = getPD(i);
  const text = `روز ${i+1} از ۴۰ — ${pd.d} ${pd.m} 🔥 #پلن_من`;
  if (navigator.share) {
    navigator.share({title: 'پلن من', text}).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).then(() => alert('کپی شد!'));
  }
}

// ── COUNTDOWN ──
function startCD() {
  function u() {
    const t = new Date('2026-07-12T08:00:00');
    const n = new Date();
    const df = t - n;
    if (df <= 0) return;
    const cdd = document.getElementById('cdd');
    const cdh = document.getElementById('cdh');
    const cdm = document.getElementById('cdm');
    if (cdd) cdd.textContent = Math.floor(df / 864e5);
    if (cdh) cdh.textContent = Math.floor(df % 864e5 / 36e5);
    if (cdm) cdm.textContent = Math.floor(df % 36e5 / 6e4);
  }
  u();
  setInterval(u, 30000);
}

// ── SETTINGS ──
function exportData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k.startsWith('mf_') && !k.startsWith('img_')) data[k] = localStorage.getItem(k);
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'myplan-backup.json';
  a.click();
}

function importData() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json';
  inp.onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
      try {
        const d = JSON.parse(ev.target.result);
        Object.keys(d).forEach(k => localStorage.setItem(k, d[k]));
        if (confirm('بکاپ بازیابی شد! صفحه رفرش بشه؟')) location.reload();
      } catch(err) { alert('فایل نامعتبر'); }
    };
    r.readAsText(f);
  };
  inp.click();
}

function resetAll() {
  if (confirm('همه داده‌ها پاک بشن؟') && confirm('مطمئنی؟ برگشتی نیست!')) {
    localStorage.clear();
    location.reload();
  }
}

// ── MODAL ──
function openMod() { document.getElementById('modalBg').classList.add('open'); }
function closeMod(e) {
  if (!e || e.target === document.getElementById('modalBg'))
    document.getElementById('modalBg').classList.remove('open');
}

// ── 3D TILT EFFECT ──
function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(800px) rotateY(${x*6}deg) rotateX(${-y*4}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  buildWater();
  buildMonths();
  updOverall();
  updQ(false);
  startCD();
  initCanvas();
  initTilt();

  // auto-rotate quote dots
  setInterval(() => {
    const dots = document.getElementById('qdts');
    if (dots) {
      dots.querySelectorAll('.qdot').forEach((d,i) => {
        d.classList.toggle('a', i === qI % Math.min(QQ.length, 12));
      });
    }
  }, 1000);
});
