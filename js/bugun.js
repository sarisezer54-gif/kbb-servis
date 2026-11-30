/* KBB Servis — Bugün paneli: günlük özet, acil işler, yapılacaklar, yarınki ameliyatlar, bildirimler */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const TR = s => String(s || '').toLocaleUpperCase('tr-TR');
  const BUGUN_ID = -20;

  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'g' + (h >>> 0).toString(36); }
  function roomLabel(id) { const r = (typeof ROOMS !== 'undefined' ? ROOMS : []).find(x => x.id === id); return r ? r.label : id; }
  function servis() { return (typeof S !== 'undefined' && S.servis) || {}; }
  function fb() { return window.KBB_FB || {}; }
  function doneMap(date) { return (fb().gorevler && fb().gorevler[date]) || {}; }
  function stText(p) {
    const d = typeof getEffectiveDay === 'function' ? getEffectiveDay(p) : p.statusDay;
    return ({ PREOP: 'Preop', POSTOP: 'Postop ' + (d || ''), MEDTED: 'Med. ted. ' + (d || ''), YBU: 'YBÜ' }[p.status] || p.status || '').trim();
  }

  // Yarınki ameliyatlar = bugünün preop günü
  function preopToday() {
    if (typeof BASE === 'undefined') return null;
    const t = ymd(new Date());
    const di = BASE.findIndex(d => d && d.date === t);
    if (di < 0) return null;
    const pts = typeof getPts === 'function' ? getPts(di).filter(p => !p._cx) : BASE[di].patients;
    return { di, day: BASE[di], pts };
  }
  function preopMissing(di, p) {
    if (typeof getChk !== 'function') return [];
    const chk = getChk(di, p._pi) || [];
    return (p.tasks || []).filter((_, i) => !chk[i]);
  }

  function collect() {
    const today = new Date();
    const rows = [];
    Object.entries(servis()).forEach(([room, p]) => {
      if (room.startsWith('_') || !p || !p.name) return;
      const items = window.KBBOneri ? window.KBBOneri.forServis(p, { today }) : [];
      rows.push({ room, label: roomLabel(room), p, items });
    });
    rows.sort((a, b) => {
      const ri = id => (typeof ROOMS !== 'undefined' ? ROOMS.findIndex(r => r.id === id) : 0);
      return ri(a.room) - ri(b.room);
    });
    return rows;
  }

  function stats(rows) {
    const st = { yatan: rows.filter(r => !r.p.baska_servis).length, preop: 0, postop01: 0, ybu: 0, medted: 0 };
    rows.forEach(({ p, room }) => {
      const d = parseInt(typeof getEffectiveDay === 'function' ? getEffectiveDay(p) : p.statusDay, 10);
      if (p.status === 'PREOP') st.preop++;
      if (p.status === 'POSTOP' && d <= 1) st.postop01++;
      if (p.status === 'MEDTED') st.medted++;
      if (p.status === 'YBU' || p.pacu || /REA|PACU/.test(TR(room))) st.ybu++;
    });
    return st;
  }

  function itemKey(r, it) { return hash(r.room + '|' + r.p.name + '|' + it.metin); }

  function render() {
    const el = document.getElementById('day-bugun');
    if (!el) return;
    const date = ymd(new Date());
    const done = doneMap(date);
    const rows = collect();
    const st = stats(rows);
    const acil = [], bugun = [], kons = [];
    rows.forEach(r => r.items.forEach(it => {
      if (it.tur === 'acil') acil.push({ r, it });
      else if (it.tur === 'bugun') bugun.push({ r, it });
      else if (it.tur === 'kons') kons.push({ r, it });
    }));
    const openKons = kons.filter(({ r, it }) => !done[itemKey(r, it)]).length;
    const pre = preopToday();
    const preMissing = pre ? pre.pts.map(p => ({ p, miss: preopMissing(pre.di, p) })) : [];
    const missCount = preMissing.reduce((n, x) => n + x.miss.length, 0);
    const imp = fb().son_aktarim || {};
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';
    const openTodo = bugun.filter(({ r, it }) => !done[itemKey(r, it)]).length;
    const fmtImp = x => x ? `${esc(x.dosya)} · ${new Date(x.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '—';

    el.innerHTML = `
    <div class="k-page">
      <header class="k-hero">
        <div>
          <p class="k-eyebrow">${esc(new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
          <h1>${greet}</h1>
          <p class="k-muted">${st.yatan} yatan hasta · ${openTodo} açık iş${acil.length ? ` · <b class="k-red">${acil.length} acil</b>` : ''}</p>
        </div>
        <div class="k-hero-actions">
          <button type="button" class="k-btn k-btn-primary" data-act="import">Liste yükle</button>
          <button type="button" class="k-btn" data-act="vizit">Vizit panosu</button>
          <button type="button" class="k-btn" data-act="ozet">Özeti kopyala</button>
        </div>
      </header>

      <section class="k-tiles" aria-label="Özet">
        <button type="button" class="k-tile" data-go="-5"><span class="k-tile-n">${st.yatan}</span><span>Yatan</span></button>
        <button type="button" class="k-tile" data-go="-10"><span class="k-tile-n">${pre ? pre.pts.length : 0}</span><span>Yarın ameliyat</span></button>
        <button type="button" class="k-tile" data-go="-5"><span class="k-tile-n">${st.postop01}</span><span>Postop 0–1</span></button>
        <button type="button" class="k-tile" data-go="-5"><span class="k-tile-n">${st.medted}</span><span>Medikal tedavi</span></button>
        <button type="button" class="k-tile ${acil.length ? 'k-tile-alert' : ''}" data-scroll="k-acil"><span class="k-tile-n">${acil.length}</span><span>Acil</span></button>
      </section>

      ${acil.length ? `<section class="k-card k-card-alert" id="k-acil">
        <h2>Hemen bakılacaklar</h2>
        <ul class="k-todo">${acil.map(({ r, it }) => todoRow(r, it, done, true)).join('')}</ul>
      </section>` : ''}

      <section class="k-card">
        <div class="k-card-head"><h2>Bugün yapılacaklar</h2><span class="k-muted">${bugun.length - openTodo}/${bugun.length} tamam</span></div>
        ${bugun.length ? groupTodos(bugun, done) : '<p class="k-empty">Bugüne düşen iş görünmüyor.</p>'}
        <p class="k-foot">Liste vizit notlarındaki tarihli orderlardan ve konsensus protokollerinden (postop günü, tanı) otomatik çıkarılır. İşaretlediğiniz iş tüm ekipte işaretli görünür.</p>
      </section>

      ${kons.length ? `<section class="k-card">
        <div class="k-card-head"><h2>Konsültasyon önerileri</h2><span class="k-muted">${kons.length - openKons}/${kons.length} tamam</span></div>
        <details class="k-details" ${openKons ? 'open' : ''}><summary><span class="k-muted">Konsültan bölümlerin notlarından otomatik çıkarıldı (ilaç, tetkik, rekonsültasyon)</span></summary>
        ${groupTodos(kons, done)}</details>
      </section>` : ''}

      <section class="k-card">
        <div class="k-card-head"><h2>Yarınki ameliyatlar${pre ? ' · ' + esc(pre.day.label) : ''}</h2>${pre ? `<button type="button" class="k-link" data-go="${pre.di}">Preop listesini aç</button>` : ''}</div>
        ${pre && pre.pts.length ? `<ul class="k-pre">${preMissing.map(({ p, miss }) => `
          <li>
            <div class="k-pre-main"><b>${esc(p.name)}</b>${p.age ? `<span class="k-muted">, ${esc(p.age)}</span>` : ''}
              <span class="k-muted">· ${esc(p.op || '')}</span></div>
            <div class="k-pre-meta">${p.salon ? `<span class="k-tag">Salon ${esc(p.salon)}${p.sira ? ' · ' + esc(p.sira) : ''}</span>` : ''}
              ${p.asa ? `<span class="k-tag">ASA ${esc(String(p.asa).replace(/ASA\s*/i, ''))}</span>` : '<span class="k-tag k-tag-err">ASA yok</span>'}
              ${p.ybu ? '<span class="k-tag k-tag-err">YBÜ</span>' : ''}${p.hbsag ? '<span class="k-tag k-tag-warn">HBsAg+</span>' : ''}
              ${p.dr ? `<span class="drbdg dr-${typeof drCls === 'function' ? drCls(p.dr) : ''}">${esc(p.dr)}</span>` : ''}
              ${miss.length ? `<span class="k-miss">Eksik: ${esc(miss.join(', '))}</span>` : '<span class="k-ok">Hazır ✓</span>'}</div>
            ${p.not ? `<div class="k-note">${esc(p.not)}</div>` : ''}
          </li>`).join('')}</ul>
          <p class="k-foot">${missCount ? missCount + ' preop görevi eksik.' : 'Tüm preop görevleri tamam.'}</p>`
          : '<p class="k-empty">Yarın için preop listesi yok. Ameliyat listesini “Liste yükle” ile ekleyebilirsiniz.</p>'}
      </section>

      <section class="k-card">
        <details class="k-details">
          <summary><h2>Hastaya göre takip önerileri</h2></summary>
          <div class="k-follow">${rows.filter(r => r.items.some(i => i.tur === 'takip' || i.tur === 'dikkat')).map(r => `
            <article class="k-follow-item">
              <h3><span class="k-room">${esc(r.label)}</span> ${esc(r.p.name)} <span class="k-muted">· ${esc(stText(r.p))}</span></h3>
              ${window.KBBOneri ? `<p class="k-lab">${esc(window.KBBOneri.summaryLabs(r.p))}</p>` : ''}
              <ul>${r.items.filter(i => i.tur === 'dikkat').map(i => `<li class="k-dikkat">${esc(i.metin)}</li>`).join('')}
              ${r.items.filter(i => i.tur === 'takip').map(i => `<li>${esc(i.metin)}</li>`).join('')}</ul>
            </article>`).join('') || '<p class="k-empty">Öneri yok.</p>'}</div>
        </details>
      </section>

      <section class="k-meta">
        <p>Son vizit listesi: ${fmtImp(imp.vizit)}</p>
        <p>Son ameliyat listesi: ${fmtImp(imp.ameliyat)}</p>
        <p>Öneriler klinik konsensus protokollerine dayalı hatırlatmadır; karar sorumlu hekime aittir.</p>
        <p><button type="button" class="k-link" data-act="bildirim">${notifState()}</button></p>
      </section>
    </div>`;

    el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => switchDay(parseInt(b.dataset.go, 10))));
    el.querySelectorAll('[data-scroll]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' })));
    el.querySelector('[data-act="import"]').addEventListener('click', () => window.KBBImport?.open());
    el.querySelector('[data-act="vizit"]').addEventListener('click', e => window.openVizitPanel?.(e.currentTarget));
    el.querySelector('[data-act="ozet"]').addEventListener('click', e => copySummary(e.currentTarget, rows, acil, bugun, pre));
    el.querySelector('[data-act="bildirim"]').addEventListener('click', enableNotifications);
    el.querySelectorAll('input[data-todo]').forEach(cb => cb.addEventListener('change', () => toggleDone(date, cb.dataset.todo, cb.checked)));
    el.querySelectorAll('[data-room-open]').forEach(b => b.addEventListener('click', () => window.openServisRoom?.(b.dataset.roomOpen)));
  }

  // Hasta başına tek blok: oda + ad bir kez yazılır, altında işler
  function groupTodos(list, done) {
    const by = new Map();
    list.forEach(x => { const k = x.r.room; if (!by.has(k)) by.set(k, { r: x.r, its: [] }); by.get(k).its.push(x.it); });
    return `<div class="k-groups">${[...by.values()].map(({ r, its }) => {
      const open = its.filter(it => !done[itemKey(r, it)]).length;
      return `<div class="k-group${open ? '' : ' k-group-done'}">
        <button type="button" class="k-todo-who" data-room-open="${esc(r.room)}"><span class="k-room">${esc(r.label)}</span> ${esc(r.p.name)} <span class="k-muted">· ${esc(stText(r.p))}</span></button>
        <ul class="k-todo">${its.map(it => todoRow(r, it, done, false, true)).join('')}</ul></div>`;
    }).join('')}</div>`;
  }

  function todoRow(r, it, done, urgent, compact) {
    const k = itemKey(r, it);
    const d = done[k];
    return `<li class="${d ? 'k-done-row' : ''}${urgent ? ' k-urgent' : ''}">
      <label class="k-todo-check"><input type="checkbox" data-todo="${k}" ${d ? 'checked' : ''} aria-label="Tamamlandı: ${esc(it.metin)}"></label>
      <div class="k-todo-body">
        ${compact ? '' : `<button type="button" class="k-todo-who" data-room-open="${esc(r.room)}"><span class="k-room">${esc(r.label)}</span> ${esc(r.p.name)}</button>`}
        <div class="k-todo-text">${esc(it.metin)}</div>
        <div class="k-todo-src">${esc(it.kaynak)}${d ? ` · ✓ ${esc((d.by || '').split('@')[0])} ${new Date(d.at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` : ''}</div>
      </div>
    </li>`;
  }

  async function toggleDone(date, key, on) {
    try {
      await window.kbbDatabase.write('gorevler/' + date + '/' + key, on ? { by: window.kbbDatabase.userEmail, at: Date.now() } : null);
    } catch (e) { alert('Kaydedilemedi: ' + (e.message || e)); }
  }

  function summaryText(rows, acil, bugun, pre) {
    const d = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    const L = [`*KBB Servis — ${d}*`, `Yatan: ${rows.filter(r => !r.p.baska_servis).length}`];
    const groups = {};
    rows.forEach(r => { const k = r.p.status || 'DİĞER'; (groups[k] = groups[k] || []).push(r); });
    [['YBU', 'YBÜ'], ['POSTOP', 'Postop'], ['PREOP', 'Preop'], ['MEDTED', 'Medikal tedavi']].forEach(([k, ad]) => {
      if (groups[k]) L.push(`${ad}: ${groups[k].length}`);
    });
    if (acil.length) { L.push('', '*Acil*'); acil.forEach(({ r, it }) => L.push(`• ${r.label} ${r.p.name}: ${it.metin}`)); }
    if (bugun.length) { L.push('', '*Bugün*'); bugun.forEach(({ r, it }) => L.push(`• ${r.label} ${r.p.name}: ${it.metin}`)); }
    if (pre && pre.pts.length) {
      L.push('', `*Yarın ameliyat (${pre.pts.length})*`);
      pre.pts.forEach(p => L.push(`• ${p.salon ? 'S' + p.salon + ' ' : ''}${p.sira ? p.sira + ' ' : ''}${p.name} — ${p.op || ''}${p.asa ? ' · ASA ' + String(p.asa).replace(/ASA\s*/i, '') : ''}${p.ybu ? ' · YBÜ' : ''}`));
    }
    return L.join('\n');
  }
  function copySummary(btn, rows, acil, bugun, pre) {
    const txt = summaryText(rows, acil, bugun, pre);
    const ok = () => { const t = btn.textContent; btn.textContent = 'Kopyalandı ✓'; setTimeout(() => (btn.textContent = t), 1800); };
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text: txt }).catch(() => {}); return; }
    navigator.clipboard.writeText(txt).then(ok).catch(() => { const ta = document.createElement('textarea'); ta.value = txt; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); });
  }

  // ── Bildirimler ─────────────────────────────────────────────────────
  function notifState() {
    if (!('Notification' in window)) return 'Bu tarayıcı bildirim desteklemiyor';
    if (Notification.permission === 'granted') return 'Bildirimler açık ✓ (uygulama açıkken acil işler bildirilir)';
    if (Notification.permission === 'denied') return 'Bildirimler engellenmiş — tarayıcı ayarlarından açın';
    return 'Acil işler için bildirimleri aç';
  }
  async function enableNotifications() {
    if (!('Notification' in window)) return;
    await Notification.requestPermission();
    render();
  }
  async function notify(title, body, tag) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) reg.showNotification(title, { body, tag, icon: './icon-192.png', badge: './icon-192.png' });
      else new Notification(title, { body, tag, icon: './icon-192.png' });
    } catch {}
  }
  function seenKey() { return 'kbb-bildirim-' + ymd(new Date()); }
  function checkNew() {
    const rows = collect();
    let seen;
    try { seen = new Set(JSON.parse(localStorage.getItem(seenKey()) || '[]')); } catch { seen = new Set(); }
    const first = !seen.size;
    const fresh = [];
    rows.forEach(r => r.items.forEach(it => {
      if (it.tur !== 'acil') return;
      const k = itemKey(r, it);
      if (!seen.has(k)) { seen.add(k); fresh.push({ r, it }); }
    }));
    try { localStorage.setItem(seenKey(), JSON.stringify([...seen])); } catch {}
    if (!fresh.length) return;
    if (first && fresh.length > 1) notify(`${fresh.length} acil iş var`, fresh.slice(0, 3).map(({ r, it }) => `${r.label} ${r.p.name}: ${it.metin}`).join('\n'), 'kbb-acil');
    else fresh.forEach(({ r, it }) => notify(`${r.label} · ${r.p.name}`, it.metin, 'kbb-' + itemKey(r, it)));
    toast(fresh.length === 1 ? `Acil: ${fresh[0].r.label} ${fresh[0].r.p.name} — ${fresh[0].it.metin}` : `${fresh.length} yeni acil iş`);
  }
  // Saatli hatırlatmalar (uygulama açıkken): 15:30 ve 19:30'da yarının eksik preop görevleri
  function timed() {
    const now = new Date();
    const hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (hm !== '15:30' && hm !== '19:30') return;
    const k = 'kbb-preop-hatirlat-' + ymd(now) + hm;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch {}
    const pre = preopToday();
    if (!pre) return;
    const miss = pre.pts.map(p => ({ p, m: preopMissing(pre.di, p) })).filter(x => x.m.length);
    if (miss.length) notify('Yarınki ameliyatlar: eksik preop görevi', miss.slice(0, 4).map(x => `${x.p.name}: ${x.m.join(', ')}`).join('\n'), 'kbb-preop');
  }

  function toast(msg) {
    let t = document.getElementById('k-toast');
    if (!t) { t = document.createElement('div'); t.id = 'k-toast'; t.className = 'k-toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 6000);
  }

  window.KBBBugun = { render, BUGUN_ID, toast, summaryText };
  window.addEventListener('kbb:data', () => { if (typeof curDay !== 'undefined' && curDay === BUGUN_ID) render(); checkNew(); });
  window.addEventListener('kbb:ready', () => { checkNew(); setInterval(timed, 30000); });
})();
