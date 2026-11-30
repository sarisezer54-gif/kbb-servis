/* KBB Servis — arayüz katmanı: mobil alt menü, "Daha fazla" sayfası, yedekten geri yükleme, güncelleme bildirimi */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ── Alt menü (telefon) ──────────────────────────────────────────────
  const NAV = [
    { id: -20, ikon: '☀️', ad: 'Bugün' },
    { id: -5, ikon: '🏨', ad: 'Servis' },
    { id: -10, ikon: '🗂', ad: 'Preop' },
    { id: 'vizit', ikon: '🩺', ad: 'Vizit' },
    { id: 'more', ikon: '☰', ad: 'Daha fazla' }
  ];
  function buildNav() {
    if (document.getElementById('k-bottom')) return;
    const nav = document.createElement('nav');
    nav.id = 'k-bottom';
    nav.className = 'k-bottom';
    nav.setAttribute('aria-label', 'Ana menü');
    nav.innerHTML = NAV.map(n => `<button type="button" data-nav="${n.id}"><span aria-hidden="true">${n.ikon}</span><span>${n.ad}</span></button>`).join('');
    document.getElementById('kbb-app').appendChild(nav);
    nav.addEventListener('click', e => {
      const b = e.target.closest('[data-nav]'); if (!b) return;
      const v = b.dataset.nav;
      if (v === 'vizit') return window.openVizitPanel?.(b);
      if (v === 'more') return openMore(b);
      switchDay(parseInt(v, 10));
    });
    markNav();
  }
  function markNav() {
    const nav = document.getElementById('k-bottom'); if (!nav) return;
    const cd = typeof curDay !== 'undefined' ? curDay : null;
    nav.querySelectorAll('[data-nav]').forEach(b => {
      const v = b.dataset.nav;
      const on = (v === String(cd)) || (v === '-10' && cd >= 0);
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  // ── Daha fazla ──────────────────────────────────────────────────────
  function openMore() {
    let d = document.getElementById('k-more');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'k-more';
      d.className = 'k-dialog k-sheet';
      d.setAttribute('aria-label', 'Daha fazla');
      document.body.appendChild(d);
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    }
    const items = [
      ['import', '⬆︎', 'Liste yükle', 'Word vizit / ameliyat listesi'],
      ['-1', '📋', 'Tüm preop hastaları', ''],
      ['-3', '👨‍⚕️', 'Asistan listesi', 'Günlük görev dağılımı'],
      ['-4', '📖', 'Protokoller', 'Klinik konsensus'],
      ['-6', '📊', 'Morbidite', ''],
      ['taburcu', '✓', 'Taburcu edilenler', ''],
      ['devir', '🔁', 'Nöbet devri', ''],
      ['yedek', '🗄', 'Yedekler', 'Önceki servis listesini geri yükle'],
      ['cikis', '⎋', 'Çıkış', '']
    ];
    d.innerHTML = `<header class="k-dlg-head"><h2>Daha fazla</h2><button type="button" class="k-btn k-btn-ghost" data-x>Kapat</button></header>
      <ul class="k-menu">${items.map(([k, i, a, s]) => `<li><button type="button" data-k="${k}"><span class="k-menu-i" aria-hidden="true">${i}</span><span><b>${a}</b>${s ? `<small>${s}</small>` : ''}</span></button></li>`).join('')}</ul>
      <p class="k-foot">Sürüm ${esc(window.KBB_VER || '')}</p>`;
    d.querySelector('[data-x]').onclick = () => d.close();
    d.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k; d.close();
      if (k === 'import') window.KBBImport?.open();
      else if (k === 'taburcu') window.showTaburcu?.();
      else if (k === 'devir') window.showDevir?.();
      else if (k === 'yedek') openBackups();
      else if (k === 'cikis') document.getElementById('kbb-signout')?.click();
      else switchDay(parseInt(k, 10));
    }));
    d.showModal();
  }

  // ── Yedekler ────────────────────────────────────────────────────────
  async function openBackups() {
    let d = document.getElementById('k-backups');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'k-backups';
      d.className = 'k-dialog';
      document.body.appendChild(d);
    }
    d.innerHTML = `<header class="k-dlg-head"><div><p class="k-eyebrow">Servis</p><h2>Yedekler</h2></div><button type="button" class="k-btn k-btn-ghost" data-x>Kapat</button></header><div class="k-dlg-body"><div class="k-loading"><span class="k-spin"></span> Yükleniyor…</div></div>`;
    d.querySelector('[data-x]').onclick = () => d.close();
    if (!d.open) d.showModal();
    let all = {};
    try { all = (await window.kbbDatabase.read('yedekler')) || {}; } catch (e) { d.querySelector('.k-dlg-body').innerHTML = `<p class="k-alert k-alert-err">${esc(e.message)}</p>`; return; }
    const list = Object.entries(all).filter(([k]) => k.startsWith('servis_')).sort((a, b) => b[1].zaman - a[1].zaman).slice(0, 20);
    d.querySelector('.k-dlg-body').innerHTML = list.length ? `<p class="k-muted">Her liste yüklemesinden önce servis otomatik yedeklenir. Geri yüklemek mevcut listenin yerine geçer (o da yedeklenir).</p>
      <ul class="k-backup">${list.map(([k, v]) => `<li><div><b>${new Date(v.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</b><small>${esc(Object.keys(v.servis || {}).filter(x => !x.startsWith('_')).length)} hasta · ${esc(v.neden || '')} · ${esc((v.kim || '').split('@')[0])}</small></div><button type="button" class="k-btn" data-r="${esc(k)}">Geri yükle</button></li>`).join('')}</ul>`
      : '<p class="k-empty">Henüz yedek yok.</p>';
    d.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', async () => {
      const v = all[b.dataset.r];
      if (!confirm(`${new Date(v.zaman).toLocaleString('tr-TR')} tarihli servis listesi geri yüklensin mi?`)) return;
      const now = Date.now();
      try {
        await window.kbbDatabase.update('', { ['yedekler/servis_' + now]: { servis: (typeof S !== 'undefined' && S.servis) || {}, kim: window.kbbDatabase.userEmail, zaman: now, neden: 'Geri yükleme öncesi' }, servis: v.servis || {} });
        d.close();
        window.KBBBugun?.toast('Servis listesi geri yüklendi.');
      } catch (e) { alert('Geri yüklenemedi: ' + (e.message || e)); }
    }));
  }

  // ── Sürükle-bırak ile liste yükleme (masaüstü) ──────────────────────
  function dropAnywhere() {
    let depth = 0;
    const over = document.createElement('div');
    over.className = 'k-dropall';
    over.innerHTML = '<div><span aria-hidden="true">📄</span><b>Listeyi bırakın</b><small>Word vizit veya ameliyat listesi</small></div>';
    document.body.appendChild(over);
    const hasFile = e => Array.from(e.dataTransfer?.types || []).includes('Files');
    window.addEventListener('dragenter', e => { if (!hasFile(e) || document.getElementById('kbb-app').hidden) return; depth++; over.classList.add('show'); });
    window.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) over.classList.remove('show'); });
    window.addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); });
    window.addEventListener('drop', e => {
      if (!hasFile(e)) return;
      depth = 0; over.classList.remove('show');
      if (document.getElementById('kbb-import')?.open) return; // içe aktarma penceresi kendi bırakma alanını kullanır
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f && !document.getElementById('kbb-app').hidden) window.KBBImport?.open(f);
    });
  }

  // ── Yeni sürüm kontrolü ─────────────────────────────────────────────
  async function checkUpdate() {
    try {
      const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const { v } = await r.json();
      if (v && window.KBB_VER && !/__V__/.test(window.KBB_VER) && v !== window.KBB_VER) {
        let bar = document.getElementById('k-update');
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'k-update'; bar.className = 'k-update'; bar.setAttribute('role', 'status');
          bar.innerHTML = 'Sitenin yeni sürümü hazır. <button type="button" class="k-btn k-btn-primary">Yenile</button>';
          bar.querySelector('button').onclick = () => location.reload();
          document.body.appendChild(bar);
        }
      }
    } catch {}
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  window.addEventListener('kbb:ready', () => { buildNav(); markNav(); dropAnywhere(); checkUpdate(); setInterval(checkUpdate, 10 * 60 * 1000); });
  window.addEventListener('kbb:nav', markNav);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  window.KBBArayuz = { openBackups, openMore };
})();
