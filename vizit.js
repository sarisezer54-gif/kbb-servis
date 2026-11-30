(() => {
  'use strict';

  const panel = document.getElementById('vizit-panel');
  const form = panel.querySelector('form');
  const search = form.elements.search;
  const status = form.elements.status;
  const pending = form.elements.pending;
  const list = panel.querySelector('[data-vizit-list]');
  const summary = panel.querySelector('[data-vizit-summary]');
  const date = panel.querySelector('[data-vizit-date]');
  const template = panel.querySelector('template');
  const categories = {
    ybu: { label: 'YBÜ / PACU', rank: 0 },
    preop: { label: 'Preop', rank: 1 },
    postop: { label: 'Postop', rank: 2 },
    medted: { label: 'Medikal tedavi', rank: 3 },
    other: { label: 'Diğer', rank: 4 }
  };
  const reviewed = new Set();
  let currentDate = '';
  let previousFocus;
  let getRooms;
  let openRoom;
  let closeSource;

  function normalize(value) {
    return String(value ?? '').toLocaleLowerCase('tr').replace(/ı/g, 'i')
      .normalize('NFD').replace(/\p{M}/gu, '');
  }

  function render() {
    const today = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul', dateStyle: 'full'
    }).format(new Date());
    if (today !== currentDate) {
      reviewed.clear();
      currentDate = today;
      date.textContent = today;
    }
    const terms = normalize(search.value.trim()).split(/\s+/);
    const rooms = getRooms().map(({ id, label, patient }) => {
      const statusKey = String(patient.status).toLowerCase();
      const category = Object.hasOwn(categories, statusKey) ? statusKey : 'other';
      const kind = patient.pacu ? 'ybu' : category;
      const note = String(patient.izlem ?? '').trim();
      const alert = String(patient.hasta_notu ?? '').trim();
      const key = JSON.stringify([id, patient.name, patient.baseDate, kind, note, alert]);
      const searchable = normalize([label, patient.name, patient.tani, patient.aml, patient.dr, note, alert].join(' '));
      return { id, label, patient, kind, note, alert, key, searchable };
    }).sort((a, b) => categories[a.kind].rank - categories[b.kind].rank);
    const currentKeys = new Set(rooms.map(room => room.key));
    for (const key of reviewed) {
      if (!currentKeys.has(key)) reviewed.delete(key);
    }
    const visible = rooms.filter(room =>
      (status.value === 'all' || room.kind === status.value) &&
      (!pending.checked || !reviewed.has(room.key)) &&
      terms.every(term => room.searchable.includes(term))
    );
    const expandedIds = new Set(Array.from(list.querySelectorAll('details[open]'), item => item.dataset.room));
    const activeRoom = document.activeElement.closest('[data-room]')?.dataset.room;
    const activeControl = document.activeElement.className;
    const fragment = document.createDocumentFragment();

    for (const room of visible) {
      const row = template.content.firstElementChild.cloneNode(true);
      row.dataset.kind = room.kind;
      const details = row.querySelector('details');
      details.dataset.room = room.id;
      details.open = expandedIds.has(room.id);
      row.querySelector('[data-room-label]').textContent = room.label;
      row.querySelector('[data-name]').textContent = room.patient.name || 'Ad girilmemiş';
      row.querySelector('[data-kind]').textContent = categories[room.kind].label;
      const overview = row.querySelector('[data-overview]');
      overview.textContent = [room.patient.tani, room.patient.aml, room.patient.dr].filter(Boolean).join(' · ');
      overview.hidden = !overview.textContent;
      const preview = row.querySelector('[data-preview]');
      preview.textContent = room.note.split(/\r?\n/)[0];
      preview.hidden = !preview.textContent;
      const alert = row.querySelector('[data-alert]');
      alert.textContent = room.alert;
      alert.hidden = !room.alert;
      row.querySelector('[data-note]').textContent = room.note || 'Bu oda için tetkik veya izlem notu girilmemiş.';
      const oneriBox = row.querySelector('[data-oneri]');
      if (oneriBox && window.KBBOneri) {
        const items = window.KBBOneri.forServis(room.patient).filter(i => i.tur === 'acil' || i.tur === 'bugun' || i.tur === 'kons' || i.tur === 'dikkat');
        const labs = window.KBBOneri.summaryLabs(room.patient);
        if (items.length || labs) {
          oneriBox.hidden = false;
          oneriBox.replaceChildren();
          if (labs) { const p = document.createElement('p'); p.className = 'k-lab'; p.textContent = 'Son değerler: ' + labs; oneriBox.append(p); }
          if (items.length) {
            const h = document.createElement('h3'); h.textContent = 'Yapılacaklar'; oneriBox.append(h);
            const ul = document.createElement('ul');
            items.forEach(i => { const li = document.createElement('li'); li.className = 't-' + i.tur; li.textContent = i.metin; ul.append(li); });
            oneriBox.append(ul);
          }
          const urgent = items.filter(i => i.tur === 'acil' || i.tur === 'bugun').length;
          if (urgent) {
            const b = document.createElement('span'); b.className = 'k-badge'; b.textContent = urgent + ' iş';
            row.querySelector('summary').append(b);
          }
        }
      }
      const checkbox = row.querySelector('input');
      checkbox.checked = reviewed.has(room.key);
      checkbox.setAttribute('aria-label', room.label + ' · ' + (room.patient.name || 'Hasta') + ' · Görüldü');
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) reviewed.add(room.key);
        else reviewed.delete(room.key);
        render();
      });
      row.querySelector('[data-open-room]').addEventListener('click', () => {
        previousFocus = null;
        panel.close();
        closeSource();
        openRoom(room.id);
      });
      fragment.append(row);
    }

    if (!visible.length) {
      const empty = document.createElement('li');
      empty.className = 'vp-empty';
      empty.textContent = rooms.length ? 'Bu filtreye uyan hasta yok.' : 'Servis listesinde dolu oda görünmüyor.';
      fragment.append(empty);
    }
    list.replaceChildren(fragment);
    summary.textContent = visible.length + ' / ' + rooms.length + ' hasta gösteriliyor · ' + reviewed.size + ' görüldü';
    if (activeRoom) {
      const newDetails = Array.from(list.querySelectorAll('details')).find(item => item.dataset.room === activeRoom);
      const nextControl = activeControl === 'vp-review-input' ? 'input' : 'summary';
      (newDetails?.querySelector(nextControl) || pending).focus({ preventScroll: true });
    }
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', render);
  panel.querySelector('[data-vizit-close]').addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => {
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  });

  window.openVizitPanel = function (trigger) {
    previousFocus = trigger;
    getRooms = () => {
      const rooms = S.servis || {};
      return ROOMS.filter(room => rooms[room.id]).map(({ id, label }) => ({ id, label, patient: rooms[id] }));
    };
    openRoom = openServisRoom;
    closeSource = () => {
      if (document.getElementById('vizit-ov').classList.contains('open')) closeOv('vizit-ov');
    };
    render();
    panel.showModal();
  };

  window.refreshVizitPanel = function () {
    if (panel.open) render();
  };
})();
