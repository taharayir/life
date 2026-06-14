/* ═══════════════════════════════════════
   plan.js — برنامه من (Todo)
═══════════════════════════════════════ */

function getPlanB() {
  return JSON.parse(localStorage.getItem('planBlocks') || JSON.stringify(DFLTPLAN));
}

function renderPlan() {
  const blocks = getPlanB();
  const wrap = document.getElementById('planBlocks');
  if (!wrap) return;
  wrap.innerHTML = '';

  blocks.forEach(b => {
    const div = document.createElement('div');
    div.className = 'planb';
    let itemsHTML = '';
    b.items.forEach(it => {
      itemsHTML += `<div class="plani${it.done?' ck':''}" id="pi_${it.id}">
        <div class="pichk" onclick="togPI('${b.id}','${it.id}')">${it.done?'✓':''}</div>
        <div class="pitxt" onclick="togPI('${b.id}','${it.id}')">${it.text}</div>
        <button class="pidel" onclick="delPI('${b.id}','${it.id}')">✕</button>
      </div>`;
    });

    const doneCount = b.items.filter(x => x.done).length;
    const totalCount = b.items.length;
    const pctBar = totalCount > 0 ? Math.round(doneCount / totalCount * 100) : 0;

    div.innerHTML = `
      <div class="planbt">
        <span onclick="editBTitle('${b.id}')" style="cursor:pointer">${b.title}</span>
        <div style="display:flex;align-items:center;gap:8px">
          ${totalCount > 0 ? `<span style="font-size:10px;color:var(--t3);font-family:'Space Grotesk',sans-serif">${doneCount}/${totalCount}</span>` : ''}
          <button onclick="delBlock('${b.id}')" style="background:none;border:none;color:var(--t4);cursor:pointer;font-size:14px;line-height:1;transition:color .2s" onmouseover="this.style.color='var(--red2)'" onmouseout="this.style.color='var(--t4)'">✕</button>
        </div>
      </div>
      ${totalCount > 0 ? `<div style="height:3px;background:var(--b1);border-radius:2px;overflow:hidden;margin-bottom:12px"><div style="height:100%;width:${pctBar}%;background:linear-gradient(90deg,var(--grn),var(--teal));transition:width .6s ease"></div></div>` : ''}
      <div id="pitems_${b.id}">${itemsHTML}</div>
      <input class="planinp" placeholder="+ مورد جدید..." onkeydown="if(event.key==='Enter')addPI('${b.id}',this)">
    `;
    wrap.appendChild(div);
  });
}

function togPI(bid, iid) {
  const bl = getPlanB();
  const b = bl.find(x => x.id === bid);
  if (!b) return;
  const it = b.items.find(x => x.id === iid);
  if (it) {
    it.done = !it.done;
    if (it.done) spawnSp(document.getElementById('pi_'+iid) || document.body, '⭐');
  }
  localStorage.setItem('planBlocks', JSON.stringify(bl));
  renderPlan();
}

function delPI(bid, iid) {
  const bl = getPlanB();
  const b = bl.find(x => x.id === bid);
  if (b) b.items = b.items.filter(x => x.id !== iid);
  localStorage.setItem('planBlocks', JSON.stringify(bl));
  renderPlan();
}

function addPI(bid, inp) {
  if (!inp.value.trim()) return;
  const bl = getPlanB();
  const b = bl.find(x => x.id === bid);
  if (b) {
    b.items.push({id:'i'+Date.now(), text:inp.value.trim(), done:false});
    inp.value = '';
  }
  localStorage.setItem('planBlocks', JSON.stringify(bl));
  renderPlan();
}

function delBlock(bid) {
  const bl = getPlanB();
  localStorage.setItem('planBlocks', JSON.stringify(bl.filter(x => x.id !== bid)));
  renderPlan();
}

function editBTitle(bid) {
  const span = document.querySelector(`[onclick*="editBTitle('${bid}')"]`);
  if (!span) return;
  const cur = span.textContent;
  const inp = document.createElement('input');
  inp.value = cur;
  inp.style.cssText = 'background:transparent;border:none;border-bottom:1px solid var(--pur);color:var(--t1);font-family:Vazirmatn,sans-serif;font-size:13px;font-weight:900;outline:none;width:100%';
  inp.onblur = function() {
    const bl = getPlanB();
    const b = bl.find(x => x.id === bid);
    if (b) { b.title = inp.value.trim() || cur; localStorage.setItem('planBlocks', JSON.stringify(bl)); renderPlan(); }
  };
  inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  span.parentNode.replaceChild(inp, span);
  inp.focus();
}

function openAddBlock() {
  document.getElementById('mTitle').textContent = 'بخش جدید';
  document.getElementById('mBody').innerHTML = `
    <input class="minp" id="mbt" placeholder="عنوان بخش (مثلاً: 🎯 اهداف هفتگی)">
    <button class="mprim" onclick="saveBlock()">اضافه کردن</button>
  `;
  openMod();
}

function saveBlock() {
  const t = document.getElementById('mbt').value.trim();
  if (!t) return;
  const bl = getPlanB();
  bl.push({id:'pb'+Date.now(), title:t, items:[]});
  localStorage.setItem('planBlocks', JSON.stringify(bl));
  closeMod();
  renderPlan();
}
