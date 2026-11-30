/* KBB Servis — Liste içe aktarma
 * Word (.docx) vizit listesi  → Servis (oda oda, tamamen yenilenir; eski liste yedeklenir)
 * Word (.docx) ameliyat listesi → Preop günü (ameliyattan bir gün önce) + servis kayıtlarına ameliyat bilgisi
 * PDF (metin içeren) → aynı tablolar deneysel olarak okunur.
 * Dosyalar yalnızca tarayıcıda okunur; hiçbir yere gönderilmez. Sonuç sadece onaydan sonra Firebase'e yazılır.
 */
(function () {
  'use strict';

  const TR = s => String(s || '').toLocaleUpperCase('tr-TR');
  const clean = s => String(s || '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').trim();
  const lines = s => String(s || '').split('\n').map(clean);
  const nonEmpty = arr => arr.filter(Boolean);
  const pad = n => String(n).padStart(2, '0');
  const isoOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const DOCS = ['SG', 'HEÖ', 'FÖ', 'SŞE', 'SÇ', 'RG', 'EK', 'HB', 'MSG', 'GKÇ', 'ÖA'];
  const NOT_DR = ['ASA', 'TBC', 'KAN', 'YOK', 'VAR', 'BT', 'MR', 'PET', 'USG', 'EKG', 'DL', 'NG', 'TPN', 'IV', 'PO', 'SF', 'TA', 'KŞ', 'INR', 'CRP', 'HB', 'WBC'];

  function escH(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function titleTr(s) {
    return String(s || '').toLocaleLowerCase('tr-TR').replace(/(^|[\s\-'(])([a-zçğıöşü])/g, (m, a, b) => a + b.toLocaleUpperCase('tr-TR'));
  }
  function parseDateText(t) {
    const m = /(\d{1,2})[./](\d{1,2})[./](\d{2,4})/.exec(t || '');
    if (!m) return '';
    let y = parseInt(m[3], 10); if (y < 100) y += 2000;
    const d = new Date(y, parseInt(m[2], 10) - 1, parseInt(m[1], 10), 12);
    return isNaN(d) ? '' : isoOf(d);
  }
  function addDays(iso, n) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); }
  function dayLabel(iso) { const d = new Date(iso + 'T12:00:00'); return GUN[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function trDate(iso) { const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }); }

  // ── Kütüphaneler (yalnızca ihtiyaç anında indirilir) ────────────────
  const libs = {};
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('İndirilemedi: ' + src)); document.head.appendChild(s); });
  }
  async function jszip() {
    if (window.JSZip) return window.JSZip;
    libs.zip = libs.zip || loadScript(new URL('./js/vendor/jszip.min.js', document.baseURI).href);
    await libs.zip; return window.JSZip;
  }
  async function pdfjs() {
    if (window.pdfjsLib) return window.pdfjsLib;
    libs.pdf = libs.pdf || loadScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');
    await libs.pdf;
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    return window.pdfjsLib;
  }

  // ── DOCX okuma: tablolar + serbest paragraflar ──────────────────────
  function kids(el, name) { return Array.from(el.childNodes).filter(n => n.nodeType === 1 && n.localName === name); }
  function runText(p) {
    let out = '';
    const walk = n => {
      for (const c of n.childNodes) {
        if (c.nodeType !== 1) continue;
        if (c.localName === 't') out += c.textContent;
        else if (c.localName === 'tab') out += ' ';
        else if (c.localName === 'br' || c.localName === 'cr') out += '\n';
        else if (c.localName === 'tbl') continue;
        else walk(c);
      }
    };
    walk(p);
    return out;
  }
  function cellText(tc) {
    return kids(tc, 'p').map(runText).join('\n')
      + kids(tc, 'tbl').map(t => '\n' + tableRows(t).map(r => r.join(' ')).join('\n')).join('');
  }
  function tableRows(tbl) {
    return kids(tbl, 'tr').map(tr => kids(tr, 'tc').map(cellText));
  }
  async function readDocx(file) {
    const Zip = await jszip();
    const zip = await Zip.loadAsync(file);
    const xml = await zip.file('word/document.xml').async('string');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const body = doc.getElementsByTagName('w:body')[0];
    const paragraphs = [], tables = [];
    for (const n of body.childNodes) {
      if (n.nodeType !== 1) continue;
      if (n.localName === 'p') paragraphs.push(clean(runText(n)));
      else if (n.localName === 'tbl') tables.push(tableRows(n));
    }
    // Başlık/altbilgi tarihleri için
    let header = '';
    for (const name of Object.keys(zip.files)) {
      if (/^word\/header\d*\.xml$/.test(name)) header += ' ' + (await zip.file(name).async('string')).replace(/<[^>]+>/g, ' ');
    }
    return { paragraphs, tables, header: clean(header) };
  }

  // ── PDF okuma (deneysel): satırları sütun başlıklarına göre hücrelere böler ──
  async function readPdf(file) {
    const lib = await pdfjs();
    const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    const all = [];
    for (let pn = 1; pn <= pdf.numPages; pn++) {
      const page = await pdf.getPage(pn);
      const tc = await page.getTextContent();
      const h = page.view[3];
      tc.items.forEach(it => { if (it.str && it.str.trim()) all.push({ s: it.str, x: it.transform[4], y: (pn - 1) * 10000 + (h - it.transform[5]), p: pn }); });
    }
    if (!all.length) throw new Error('Bu PDF\'de okunabilir metin yok (taranmış/fotoğraf olabilir). Word dosyasını yükleyin.');
    // satırlara grupla
    all.sort((a, b) => a.y - b.y || a.x - b.x);
    const rowsY = [];
    all.forEach(it => {
      const last = rowsY[rowsY.length - 1];
      if (last && Math.abs(last.y - it.y) < 3) last.items.push(it); else rowsY.push({ y: it.y, items: [it] });
    });
    const textLines = rowsY.map(r => r.items.sort((a, b) => a.x - b.x));
    const plain = textLines.map(l => l.map(i => i.s).join(' '));
    // başlık satırı
    const hi = plain.findIndex(t => /HASTA/i.test(t) && (/AMEL|TANI|ORDER/i.test(t)));
    if (hi < 0) return { paragraphs: plain, tables: [], header: '' };
    const hdrItems = textLines[hi];
    const cols = hdrItems.map(i => i.x).sort((a, b) => a - b);
    const colOf = x => { let k = 0; cols.forEach((cx, i) => { if (x >= cx - 8) k = i; }); return k; };
    const width = cols.length;
    const rows = [hdrItems.map(i => i.s)];
    let cur = null;
    for (let li = hi + 1; li < textLines.length; li++) {
      const cells = Array(width).fill('');
      textLines[li].forEach(it => { const k = colOf(it.x); cells[k] = (cells[k] ? cells[k] + ' ' : '') + it.s; });
      if (/HASTA/i.test(plain[li]) && /AMEL|TANI|ORDER/i.test(plain[li])) continue;
      const starts = cells[0].trim() !== '' || (cur && cells[1].trim() && /^\d{1,3}$/.test(cells[1].trim()) === false && cur.done);
      if (!cur || cells[0].trim() !== '') { cur = { cells: cells.map(c => c) }; rows.push(cur.cells); }
      else cells.forEach((c, k) => { if (c) cur.cells[k] = (cur.cells[k] ? cur.cells[k] + '\n' : '') + c; });
      void starts;
    }
    return { paragraphs: plain.slice(0, hi), tables: [rows], header: '' };
  }

  // ── Liste türünü tanı ───────────────────────────────────────────────
  function detectKind(src) {
    const head = TR([src.header, ...src.paragraphs.slice(0, 6), ...(src.tables[0] || []).slice(0, 3).map(r => r.join(' '))].join(' '));
    if (/V[İI]Z[İI]T/.test(head)) return 'vizit';
    if (/AMEL[İI]YAT L[İI]STES/.test(head)) return 'ameliyat';
    const hdr = TR((src.tables[0] || []).slice(0, 2).map(r => r.join(' ')).join(' '));
    if (/TETK[İI]K|ORDER/.test(hdr)) return 'vizit';
    if (/SEROLOJ|MUAYENE/.test(hdr)) return 'ameliyat';
    return '';
  }

  // ── Oda eşleştirme ──────────────────────────────────────────────────
  function roomList() { return (typeof ROOMS !== 'undefined' ? ROOMS : []); }
  function matchRoom(raw, used) {
    const t = TR(raw).replace(/\s+/g, ' ').trim();
    const rooms = roomList();
    const free = id => id && !used.has(id) && rooms.some(r => r.id === id);
    if (!t) return '';
    if (/PACU|DERLENME/.test(t)) return free('pacu') ? 'pacu' : (free('pacu-2') ? 'pacu-2' : '');
    if (/REA|YO[ĞG]UN|YB[ÜU]/.test(t)) { const n = (/(\d)/.exec(t) || [])[1]; const id = n === '2' ? 'rea-2' : 'rea-1'; return free(id) ? id : (free('rea-2') ? 'rea-2' : ''); }
    if (/MAHKUM|TUTUKLU/.test(t)) return free('mahkum') ? 'mahkum' : '';
    if (/ÇOCUK|COCUK/.test(t)) return free('cocuk-1') ? 'cocuk-1' : (free('cocuk-2') ? 'cocuk-2' : '');
    if (/GÖĞÜS|GOGUS/.test(t)) return free('gogus-1') ? 'gogus-1' : (free('gogus-2') ? 'gogus-2' : '');
    const compact = t.replace(/\s+/g, '');
    const m = /^(\d{3})[-\/.]?(\d)?/.exec(compact);
    if (m) {
      const cands = [];
      if (m[2]) cands.push(m[1] + '-' + m[2], 'orto-' + m[1] + '-' + m[2]);
      cands.push(m[1], 'orto-' + m[1], m[1] + '-1', m[1] + '-2', 'orto-' + m[1] + '-1', 'orto-' + m[1] + '-2');
      for (const id of cands) if (free(id)) return id;
      return '';
    }
    const byLabel = rooms.find(r => TR(r.label).replace(/\s+/g, '') === compact && !used.has(r.id));
    return byLabel ? byLabel.id : '';
  }
  function firstFreeOverflow(used) {
    return ['diger-1', 'diger-2', 'diger-3'].find(id => !used.has(id)) || '';
  }

  // ── Vizit listesi satırlarını kayda çevir ───────────────────────────
  const STATUS_RE = /^(POST\s*OP|PRE\s*OP|MED\s*\.?\s*TED|MEDTED|YB[ÜU])\s*\.?\s*(\d{1,2})?\.?$/;
  const OZ_RULES = [
    [/^(BH|B\.H|BİLİNEN HAST(ALIK)?|EK ?HAST(ALIK)?|BİLİNEN EK HASTALIK)\s*:?/, 'BH:'],
    [/^(DKİ|Kİ|DKI|KI|KULLANDIĞI İLAÇ(LAR)?)\s*:?/, 'DKİ:'],
    [/^(İLAÇ ALL(ERJİ)?|ALLERJİ|ALERJİ|ALL)\s*:?/, 'ALERJİ:'],
    [/^(KBB ?OP( ÖYKÜ(SÜ)?)?|KBBOP)\s*:?/, 'KBB OP:'],
    [/^(SİGARA)\s*:?/, 'SİGARA:']
  ];
  function normOz(line) {
    const u = TR(line);
    for (const [re, key] of OZ_RULES) {
      const m = re.exec(u);
      if (m && (u.includes(':') || u.startsWith(key.replace(':', '')))) {
        const rest = line.slice(m[0].length).replace(/^\s*:?\s*/, '').trim();
        return { key, text: key + ' ' + (rest || '-') };
      }
    }
    return null;
  }
  function parseNameCell(txt) {
    const ls = nonEmpty(lines(txt));
    const out = { name: '', age: '', status: '', statusDay: '', dr: '', extra: [] };
    if (!ls.length) return out;
    out.name = ls[0].replace(/\s+/g, ' ');
    for (const l of ls.slice(1)) {
      const u = TR(l).trim();
      const st = STATUS_RE.exec(u.replace(/\s+/g, ' '));
      if (!out.age && /^\d{1,3}$/.test(u)) { out.age = u; continue; }
      if (!out.status && st) {
        const k = u.replace(/\s|\./g, '');
        out.status = k.startsWith('POST') ? 'POSTOP' : k.startsWith('PRE') ? 'PREOP' : k.startsWith('MED') ? 'MEDTED' : 'YBU';
        out.statusDay = st[2] || '';
        continue;
      }
      if (DOCS.includes(u) && (!out.dr || !DOCS.includes(out.dr))) { if (out.dr) out.extra.push(out.dr); out.dr = u; continue; }
      if (!out.dr && /^[A-ZÇĞİÖŞÜ]{2,3}$/.test(u) && !NOT_DR.includes(u)) { out.dr = u; continue; }
      out.extra.push(l);
    }
    return out;
  }
  function parseSeroAsa(txt) {
    const u = TR(clean(txt).replace(/\n/g, ' '));
    const asa = (/ASA\s*-?\s*([1-4])/.exec(u) || [])[1];
    const sero = u.split('/')[0];
    return {
      asa: asa ? 'ASA' + asa : '',
      hbsag: /\+/.test(sero) || /HBS?AG\s*\(?\+/.test(u),
      ybu: /YB[ÜU]/.test(u),
      text: clean(txt).replace(/\n+/g, ' ')
    };
  }
  function parseVizit(src, file) {
    const t = src.tables.find(tb => tb.some(r => /HASTA/.test(TR(r.join(' '))))) || src.tables[0] || [];
    const hdrText = [src.header, ...src.paragraphs, ...(t[0] || [])].join(' ');
    const headerDate = parseDateText(hdrText);
    const fileDate = parseDateText(file.name.replace(/_/g, ' '));
    const records = [];
    t.forEach(row => {
      const cells = row.map(c => String(c || ''));
      const joined = TR(cells.join(' '));
      if (!cells.some(c => clean(c))) return;
      if (/V[İI]Z[İI]T L[İI]STES/.test(joined) || (/HASTA ADI/.test(joined) && /ODA/.test(joined))) return;
      const [roomRaw = '', nameCell = '', amlCell = '', izlemCell = ''] = cells;
      const rest = cells.slice(4).map(clean).filter(Boolean);
      const nm = parseNameCell(nameCell);
      if (!nm.name) return;
      const amlLines = nonEmpty(lines(amlCell));
      let tani = amlLines.shift() || '';
      while (/[+,&]\s*$/.test(tani) && amlLines.length && !normOz(amlLines[0])) tani += ' ' + amlLines.shift();
      if (tani) amlLines.unshift(tani);
      const oz = [], other = [], amlParts = [];
      let asa = '', hbsag = /HBS?AG\s*\(?\+/.test(TR(nameCell + ' ' + amlCell));
      amlLines.slice(1).forEach(l => {
        const n = normOz(l);
        if (n) { oz.push(n.text); return; }
        const u = TR(l);
        const asaM = /^ASA\s*-?\s*([1-4])\b(.*)$/.exec(u);
        if (asaM) { asa = 'ASA' + asaM[1]; if (asaM[2].trim()) other.push(l); return; }
        if (/^AML\s*:/.test(u)) { amlParts.push(l.replace(/^AML\s*:\s*/i, '')); return; }
        if (!oz.length && !other.length && amlParts.length < 2 && !/\d{1,2}[./]\d{1,2}/.test(l) && !/:/.test(l)) { amlParts.push(l); return; }
        other.push(l);
      });
      const sero = parseSeroAsa(rest.join(' '));
      if (sero.asa && !asa) asa = sero.asa;
      if (sero.hbsag) hbsag = true;
      const baska = !nm.age && !nm.status && /CERRAH|SERV[İI]S|DAH[İI]L|KL[İI]N[İI]K/.test(TR(nm.name)) && amlLines.length === 0;
      records.push({
        roomRaw: clean(roomRaw.replace(/\n/g, ' ')),
        name: nm.name,
        age: nm.age,
        status: baska ? 'DİĞER' : (nm.status || (/MED\s*TED/.test(TR(nameCell)) ? 'MEDTED' : '')),
        statusDay: nm.statusDay,
        dr: nm.dr,
        orders: nm.extra.join('\n'),
        tani: clean(tani),
        aml: amlParts.join(' + ').replace(/\s+\+\s+\+\s+/g, ' + '),
        ozgecmis: [...oz, ...other].join('\n'),
        izlem: lines(izlemCell).join('\n').replace(/\n{3,}/g, '\n\n').trim(),
        asa, hbsag,
        ybu: sero.ybu || /YB[ÜU]/.test(TR(nameCell + ' ' + amlCell + ' ' + roomRaw)),
        pacu: /PACU/.test(TR(roomRaw)),
        seroText: sero.text,
        baska
      });
    });
    return { kind: 'vizit', headerDate, fileDate, listDate: fileDate || headerDate || isoOf(new Date()), records };
  }

  // ── Ameliyat listesi ────────────────────────────────────────────────
  const SIRA = { 'İLK': 1, 'BİRİNCİ': 1, '1.': 1, 'İKİNCİ': 2, '2.': 2, 'ÜÇÜNCÜ': 3, '3.': 3, 'DÖRDÜNCÜ': 4, '4.': 4, 'BEŞİNCİ': 5, 'ALTINCI': 6, 'SON': 9 };
  function parseAmeliyat(src, file) {
    const t = src.tables.find(tb => tb.some(r => /HASTA/.test(TR(r.join(' '))))) || src.tables[0] || [];
    const hdrIdx = t.findIndex(r => /HASTA/.test(TR(r.join(' '))));
    const hdr = (t[hdrIdx] || []).map(c => TR(clean(c)));
    const col = re => hdr.findIndex(h => re.test(h));
    let ci = { name: col(/HASTA/), tani: col(/TANI/), op: col(/AMEL[İI]YAT/), sero: col(/SEROLOJ|ASA/), muayene: col(/MUAYENE/), dr: col(/^DR|DOKTOR|EK[İI]P/) };
    if (ci.name < 0) ci = { name: 1, tani: 2, op: 3, sero: 4, muayene: 5, dr: 6 };
    const salonCol = ci.name > 0 ? 0 : -1;
    const hdrText = [src.header, ...src.paragraphs].join(' ');
    const opDate = parseDateText(hdrText) || parseDateText(file.name.replace(/_/g, ' ')) || addDays(isoOf(new Date()), 1);
    const records = [];
    t.forEach((row, ri) => {
      if (ri <= hdrIdx) return;
      const cells = row.map(c => String(c || ''));
      if (/HASTA ADI/.test(TR(cells.join(' ')))) return;
      const g = k => (ci[k] >= 0 ? cells[ci[k]] || '' : '');
      const nl = nonEmpty(lines(g('name')));
      if (!nl.length) return;
      // Ad birden çok satıra bölünmüş olabilir: yaş/sıra satırına kadar birleştir
      let k = 1;
      const isMeta = l => /^\d{1,3}$/.test(TR(l).trim()) || Object.keys(SIRA).some(s => TR(l).trim() === s || TR(l).trim().startsWith(s + ' '));
      while (k < nl.length && k < 3 && !isMeta(nl[k]) && /^[A-ZÇĞİÖŞÜ .'-]+$/.test(TR(nl[k])) && nl[k].length < 25 && !isMeta(nl[k])) k++;
      const name = nl.slice(0, k).join(' ').replace(/\s+/g, ' ');
      let age = '', sira = '', siraNo = 0; const notlar = [];
      nl.slice(k).forEach(l => {
        const u = TR(l).trim();
        if (!age && /^\d{1,3}$/.test(u)) { age = u; return; }
        const sk = Object.keys(SIRA).find(k => u === k || u.startsWith(k + ' '));
        if (!sira && sk) { sira = u; siraNo = SIRA[sk]; return; }
        notlar.push(l);
      });
      const drl = nonEmpty(lines(g('dr')).map(s => s.replace(/\s+/g, ' ')));
      const sero = parseSeroAsa(g('sero'));
      const seroNote = clean(nonEmpty(lines(g('sero'))).join(' ')
        .replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]*\/?\s*ASA\s*-?\s*\d/i, '')
        .replace(/(POSTOP\s*)?YB[ÜU]\s*(ŞARTIYLA)?/i, ''));
      const seroNotes = seroNote ? [seroNote] : [];
      const op = clean(g('op').replace(/\n/g, ' '));
      const tani = clean(g('tani').replace(/\n/g, ' '));
      const salon = salonCol >= 0 ? (/(\d+)/.exec(cells[salonCol]) || [])[1] || '' : '';
      records.push({
        name, age, sira, siraNo, salon, op, tani,
        dr: drl[0] ? TR(drl[0]) : '',
        ekip: drl.slice(1).map(TR).join(' · '),
        asa: sero.asa, hbsag: sero.hbsag, ybu: sero.ybu,
        seroText: sero.text,
        not: [...notlar, ...seroNotes.map(s => s.replace(/\s+/g, ' '))].join(' · '),
        muayene: lines(g('muayene')).join('\n').trim()
      });
    });
    records.sort((a, b) => (parseInt(a.salon) || 99) - (parseInt(b.salon) || 99) || (a.siraNo || 9) - (b.siraNo || 9));
    return { kind: 'ameliyat', opDate, preopDate: addDays(opDate, -1), records };
  }

  // Ameliyattan preop görev bayraklarını çıkar (mevcut "Hasta Ekle" formundaki kutucuklarla aynı alanlar)
  function preopFlags(r) {
    const u = TR(r.op + ' ' + r.tani);
    const has = re => re.test(u);
    const W = '(?<![A-ZÇĞİÖŞÜ])', E = '(?![A-ZÇĞİÖŞÜ])';
    const side = new RegExp(W + 'B[İI]L(ATERAL)?' + E).test(u) ? null : (new RegExp(W + 'SA[ĞG]' + E).test(u) ? 'SAĞ' : (new RegExp(W + 'SOL' + E).test(u) ? 'SOL' : null));
    const kulak = has(/T[İI]MPANO|\bTP\b|\bTM\b|M[İI]R[İI]NGO|MASTO[İI]D|\bKOM\b|AT[Tİ]K|STAPE|KOKLEAR|\bCWD|\bCWU|KULAK|OT[İI]T|OSS[İI]KÜL|ADEZ[İI]V/);
    const tiroid = has(/T[İI]RO[İI]D|LOBEKTOM|[İI]STMEKTOM|MNG/);
    const paratiroid = has(/PARAT[İI]RO[İI]D/);
    const larenk = has(/LARENK|LARİNK|\bDL\b|LARENGOSKOP|VOKAL|KORD/);
    const totallarenj = has(/TOTAL LARENJ/);
    const fess = has(/FESS|S[İI]NÜS|POL[İI]P/);
    const septo = has(/SEPTO|NSD|KONKA/);
    const acik = has(/AÇIK TEKN[İI]K|SEPTOR[İI]NO|R[İI]NOPLAST|\bSRP\b/);
    const osas = has(/OSAS|UYKU|HORLAMA|UVULO|FARENGOPLAST|DISE/);
    const tonsil = has(/TONS[İI]L/);
    const boyun = has(/BOYUN|SUBMAND[İI]BUL|PAROT|KİTLE|K[İI]TLE|D[İI]SEKS[İI]YON|\bBD\b|TİROGLOS|BRANK|LAP/) && !tiroid;
    const tumor = has(/\bCA\b|KARS[İI]NOM|MAL[İI]GN|T[ÜU]M[ÖO]R|K[İI]TLE|SCC/);
    return {
      side, isaret: !!side, kulak, kayit: kulak || tiroid || larenk || paratiroid,
      yfodyo: kulak && !has(/KOKLEAR/), muller: osas, osas, tonsil, fess,
      rinomano: septo && !fess, fotograf: acik || tumor || has(/FAS[İI]YAL|OTOPLAST/), acik,
      lavaj: false, boyun, tiroid, paratiroid, benign: tiroid && !tumor && !has(/BETHESDA ?[56]/),
      totallarenj
    };
  }

  // ── Durum ───────────────────────────────────────────────────────────
  let current = null; // {kind, file, data, assign: [...], include: [...] }
  const dlg = () => document.getElementById('kbb-import');

  function ensureDialog() {
    if (dlg()) return dlg();
    const d = document.createElement('dialog');
    d.id = 'kbb-import';
    d.className = 'k-dialog k-dialog-wide';
    d.setAttribute('aria-labelledby', 'kbb-import-title');
    d.innerHTML = `
      <header class="k-dlg-head">
        <div><p class="k-eyebrow">İçe aktar</p><h2 id="kbb-import-title">Liste yükle</h2></div>
        <button type="button" class="k-btn k-btn-ghost" data-close aria-label="Kapat">Kapat</button>
      </header>
      <div class="k-dlg-body" id="kbb-import-body"></div>
      <footer class="k-dlg-foot" id="kbb-import-foot"></footer>`;
    document.body.appendChild(d);
    d.querySelector('[data-close]').addEventListener('click', () => d.close());
    d.addEventListener('close', () => { current = null; });
    return d;
  }

  function renderPick(msg) {
    const body = document.getElementById('kbb-import-body');
    const foot = document.getElementById('kbb-import-foot');
    body.innerHTML = `
      <label class="k-drop" id="kbb-drop">
        <input type="file" id="kbb-file" accept=".docx,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf" hidden>
        <span class="k-drop-icon" aria-hidden="true">📄</span>
        <strong>Word veya PDF dosyasını seçin</strong>
        <span>ya da buraya sürükleyin</span>
      </label>
      ${msg ? `<p class="k-alert k-alert-err" role="alert">${escH(msg)}</p>` : ''}
      <div class="k-help">
        <p><b>Vizit listesi</b> (ör. “01.12.26 GÜNCEL VİZİT.docx”): Servis listesi oda oda <b>tamamen yenilenir</b>. Önceki liste otomatik yedeklenir, listede olmayan hastalar taburcu listesine alınır.</p>
        <p><b>Ameliyat listesi</b> (ör. “01/12/2026 AMELİYAT LİSTESİ”): Ameliyattan bir gün önceki preop günü oluşturulur, salon/sıra/ekip/ASA bilgileri işlenir, görev listesi otomatik hazırlanır.</p>
        <p class="k-muted">Dosya yalnızca bu cihazda okunur. Kaydetmeden önce önizleme gösterilir. Fotoğraf okunamaz; Word ya da metin içeren PDF kullanın.</p>
      </div>`;
    foot.innerHTML = `<button type="button" class="k-btn" data-close2>Vazgeç</button>`;
    foot.querySelector('[data-close2]').onclick = () => dlg().close();
    const inp = body.querySelector('#kbb-file');
    inp.addEventListener('change', () => inp.files[0] && handleFile(inp.files[0]));
    const drop = body.querySelector('#kbb-drop');
    ['dragover', 'dragenter'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', ev => { const f = ev.dataTransfer.files[0]; if (f) handleFile(f); });
  }

  async function handleFile(file) {
    const body = document.getElementById('kbb-import-body');
    body.innerHTML = `<div class="k-loading"><span class="k-spin"></span> “${escH(file.name)}” okunuyor…</div>`;
    try {
      const name = file.name.toLowerCase();
      let src;
      if (name.endsWith('.docx')) src = await readDocx(file);
      else if (name.endsWith('.pdf')) src = await readPdf(file);
      else if (/\.(jpe?g|png|heic|webp)$/.test(name)) throw new Error('Fotoğraftan liste okunamıyor. Listenin Word (.docx) halini ya da metin içeren PDF\'ini yükleyin.');
      else if (name.endsWith('.doc')) throw new Error('Eski .doc biçimi okunamıyor. Word\'de “Farklı Kaydet → .docx” yapıp tekrar deneyin.');
      else throw new Error('Desteklenmeyen dosya. Word (.docx) ya da PDF seçin.');
      const kind = detectKind(src);
      if (kind === 'vizit') current = { kind, file, data: parseVizit(src, file) };
      else if (kind === 'ameliyat') current = { kind, file, data: parseAmeliyat(src, file) };
      else throw new Error('Bu dosyada vizit ya da ameliyat listesi tablosu bulunamadı.');
      if (!current.data.records.length) throw new Error('Tabloda hasta satırı bulunamadı.');
      if (kind === 'vizit') prepareVizit(); else prepareAmeliyat();
    } catch (e) {
      console.error(e);
      renderPick(e.message || String(e));
    }
  }

  // ── Vizit önizleme ──────────────────────────────────────────────────
  function prepareVizit() {
    const used = new Set();
    current.assign = current.data.records.map(r => { const id = matchRoom(r.roomRaw, used); if (id) used.add(id); return id; });
    // eşleşmeyenlere boş "Diğer" yatağı öner
    current.assign = current.assign.map((id, i) => { if (id) return id; const o = firstFreeOverflow(used); if (o) used.add(o); current.data.records[i]._suggested = true; return o; });
    current.include = current.data.records.map(r => !r.baska);
    renderVizit();
  }
  function roomOptions(sel) {
    let h = '<option value="">— Atla —</option>';
    const groups = {};
    roomList().forEach(r => (groups[r.section] = groups[r.section] || []).push(r));
    Object.entries(groups).forEach(([g, rs]) => {
      h += `<optgroup label="${escH(g)}">` + rs.map(r => `<option value="${r.id}"${r.id === sel ? ' selected' : ''}>${escH(r.label)}</option>`).join('') + '</optgroup>';
    });
    return h;
  }
  function stLabel(r) {
    const st = { PREOP: 'Preop', POSTOP: 'Postop', MEDTED: 'Med. ted.', YBU: 'YBÜ', 'DİĞER': 'Başka servis' }[r.status] || '—';
    return st + (r.statusDay ? ' ' + r.statusDay : '');
  }
  function renderVizit() {
    const { data } = current;
    const body = document.getElementById('kbb-import-body');
    const foot = document.getElementById('kbb-import-foot');
    const existing = (typeof S !== 'undefined' && S.servis) || {};
    const newNames = new Set(data.records.map(r => TR(r.name).replace(/\s+/g, ' ')));
    const leaving = Object.entries(existing).filter(([k, p]) => !k.startsWith('_') && p && p.name && !newNames.has(TR(p.name).replace(/\s+/g, ' ')));
    const counts = {};
    current.assign.forEach((id, i) => { if (id && current.include[i]) counts[id] = (counts[id] || 0) + 1; });
    const dup = Object.keys(counts).filter(k => counts[k] > 1);
    const unassigned = current.assign.filter((id, i) => !id && current.include[i]).length;
    const nIn = current.include.filter(Boolean).length;
    body.innerHTML = `
      <div class="k-summary">
        <div><span class="k-big">${nIn}</span><span>hasta yüklenecek</span></div>
        <div><span class="k-big">${leaving.length}</span><span>hasta listeden çıkıyor</span></div>
        <label class="k-field"><span>Gün sayıları hangi güne göre?</span>
          <input type="date" id="kbb-vdate" value="${data.listDate}"></label>
      </div>
      <p class="k-muted">Dosya: ${escH(current.file.name)}${data.headerDate && data.fileDate && data.headerDate !== data.fileDate ? ` · Başlıkta ${escH(new Date(data.headerDate + 'T12:00').toLocaleDateString('tr-TR'))} yazıyor, dosya adında ${escH(new Date(data.fileDate + 'T12:00').toLocaleDateString('tr-TR'))}. “Postop 1” gibi sayılar seçtiğiniz güne aittir; sonraki günlerde otomatik artar.` : ''}</p>
      ${dup.length ? `<p class="k-alert k-alert-err">Aynı odaya birden fazla hasta seçilmiş: ${dup.map(id => escH((roomList().find(r => r.id === id) || {}).label || id)).join(', ')}</p>` : ''}
      ${data.records.some(r => r._suggested) ? `<p class="k-alert">Odası listede tanınmayan hastalar “Diğer” yataklara kondu. Gerekirse oda seçimini düzeltin.</p>` : ''}
      <div class="k-table-wrap"><table class="k-table">
        <thead><tr><th></th><th>Listede</th><th>Oda</th><th>Hasta</th><th>Durum</th><th>Dr</th><th>Tanı / Ameliyat</th></tr></thead>
        <tbody>${data.records.map((r, i) => `
          <tr class="${current.include[i] ? '' : 'k-off'}${r._suggested ? ' k-warn' : ''}">
            <td><input type="checkbox" data-inc="${i}" ${current.include[i] ? 'checked' : ''} aria-label="${escH(r.name)} yüklensin"></td>
            <td class="k-mono">${escH(r.roomRaw || '—')}</td>
            <td><select data-room="${i}" aria-label="${escH(r.name)} odası">${roomOptions(current.assign[i])}</select></td>
            <td><b>${escH(r.name)}</b>${r.age ? `<span class="k-muted">, ${escH(r.age)}</span>` : ''}${r.hbsag ? ' <span class="k-tag k-tag-warn">HBsAg+</span>' : ''}${r.asa ? ` <span class="k-tag">${escH(r.asa)}</span>` : ''}</td>
            <td>${escH(stLabel(r))}</td>
            <td>${escH(r.dr || '')}</td>
            <td><span>${escH(r.tani)}</span>${r.aml ? `<br><span class="k-muted">${escH(r.aml)}</span>` : ''}</td>
          </tr>`).join('')}</tbody></table></div>
      ${leaving.length ? `<details class="k-details" open><summary>Yeni listede olmayan ${leaving.length} hasta</summary>
        <p class="k-muted">Bu hastalar servisten çıkarılır. İşaretliyse taburcu listesine de eklenir.</p>
        <label class="k-check"><input type="checkbox" id="kbb-taburcu" checked> Taburcu listesine ekle</label>
        <ul class="k-list">${leaving.map(([room, p]) => `<li>${escH(p.name)} <span class="k-muted">· ${escH((roomList().find(r => r.id === room) || {}).label || room)}</span></li>`).join('')}</ul></details>` : ''}`;
    foot.innerHTML = `
      <button type="button" class="k-btn" data-back>Başka dosya</button>
      <button type="button" class="k-btn k-btn-primary" data-save ${dup.length || !nIn ? 'disabled' : ''}>Servis listesini güncelle (${nIn})</button>`;
    body.querySelectorAll('[data-inc]').forEach(cb => cb.addEventListener('change', () => { current.include[+cb.dataset.inc] = cb.checked; renderVizit(); }));
    body.querySelectorAll('[data-room]').forEach(sel => sel.addEventListener('change', () => { current.assign[+sel.dataset.room] = sel.value; current.data.records[+sel.dataset.room]._suggested = false; renderVizit(); }));
    body.querySelector('#kbb-vdate').addEventListener('change', e => { current.data.listDate = e.target.value || current.data.listDate; });
    foot.querySelector('[data-back]').onclick = () => renderPick();
    foot.querySelector('[data-save]').onclick = () => saveVizit(leaving);
    void unassigned;
  }

  async function saveVizit(leaving) {
    const { data } = current;
    const btn = document.querySelector('#kbb-import-foot [data-save]');
    btn.disabled = true; btn.textContent = 'Kaydediliyor…';
    const now = Date.now();
    const servis = {};
    data.records.forEach((r, i) => {
      const room = current.assign[i];
      if (!room || !current.include[i]) return;
      const pt = {
        name: r.name, age: r.age || '', status: r.status || 'MEDTED', statusDay: r.statusDay || '',
        baseDate: data.listDate, dr: r.dr || '', tani: r.tani || '', aml: r.aml || '',
        ozgecmis: r.ozgecmis || '', izlem: r.izlem || '', hbsag: !!r.hbsag, pacu: !!r.pacu,
        asa: r.asa || '', ybu: !!r.ybu, hasta_notu: r.orders || '',
        kaynak: { dosya: current.file.name, tarih: now }
      };
      if (r.baska) pt.baska_servis = true;
      servis[room] = pt;
    });
    const updates = {};
    const prev = (typeof S !== 'undefined' && S.servis) || {};
    // Bekleyen hasta listesi gibi özel alanlar korunur
    Object.keys(prev).filter(k => k.startsWith('_')).forEach(k => { servis[k] = prev[k]; });
    updates['yedekler/servis_' + now] = { servis: prev, kim: window.kbbDatabase.userEmail, zaman: now, neden: 'Vizit listesi içe aktarma: ' + current.file.name };
    updates['servis'] = servis;
    const addTab = document.getElementById('kbb-taburcu')?.checked;
    if (addTab) leaving.forEach(([room, p]) => {
      updates['servis_taburcu/' + now + '_' + room.replace(/[.#$\[\]\/]/g, '_')] = { ...p, taburcu_oda: room, taburcu_tarih: new Date().toLocaleDateString('tr-TR'), taburcu_kaynak: 'liste' };
    });
    updates['son_aktarim/vizit'] = { dosya: current.file.name, zaman: now, kim: window.kbbDatabase.userEmail, hasta: Object.keys(servis).filter(k => !k.startsWith('_')).length, liste_tarihi: data.listDate };
    try {
      await window.kbbDatabase.update('', updates);
      S.servis = servis;
      if (typeof renderAll === 'function') renderAll();
      showDone(`Servis listesi güncellendi: ${Object.keys(servis).filter(k => !k.startsWith('_')).length} hasta.`, 'Önceki liste yedeklendi. Gerekirse Ayarlar › Yedekler’den geri yüklenebilir.', () => { if (typeof switchDay === 'function') switchDay(-5); });
    } catch (e) {
      console.error(e);
      btn.disabled = false; btn.textContent = 'Tekrar dene';
      alertBox('Kaydedilemedi: ' + (e.message || e));
    }
  }

  // ── Ameliyat önizleme ───────────────────────────────────────────────
  function prepareAmeliyat() {
    current.include = current.data.records.map(() => true);
    renderAmeliyat();
  }
  function existingDay(preopDate) {
    const key = preopDate.replace(/-/g, '_');
    const fb = window.KBB_FB || {};
    const g = fb.preop_gunler && fb.preop_gunler[key];
    if (g) return { key, idx: g.idx, patients: g.patients || [] };
    // eski (kod içindeki) günlerden biri mi?
    const bi = (typeof BASE !== 'undefined' ? BASE : []).findIndex(d => d && d.date === preopDate && !d._dyn);
    return { key, idx: bi >= 0 ? bi : null, legacy: bi >= 0, patients: [] };
  }
  function renderAmeliyat() {
    const { data } = current;
    const ex = existingDay(data.preopDate);
    const body = document.getElementById('kbb-import-body');
    const foot = document.getElementById('kbb-import-foot');
    const servis = (typeof S !== 'undefined' && S.servis) || {};
    const inServis = r => Object.entries(servis).some(([k, p]) => !k.startsWith('_') && p && TR(p.name).replace(/\s+/g, ' ') === TR(r.name).replace(/\s+/g, ' '));
    const nIn = current.include.filter(Boolean).length;
    body.innerHTML = `
      <div class="k-summary">
        <div><span class="k-big">${nIn}</span><span>hasta</span></div>
        <label class="k-field"><span>Ameliyat günü</span><input type="date" id="kbb-opdate" value="${data.opDate}"></label>
        <div><span class="k-muted">Preop günü olarak eklenecek:</span><b>${escH(dayLabel(data.preopDate))}</b></div>
      </div>
      ${ex.idx !== null && ex.idx !== undefined ? `<p class="k-alert">${escH(trDate(data.preopDate))} için zaten bir preop listesi var${ex.patients.length ? ` (${ex.patients.length} hasta)` : ''}. Kaydederseniz liste bu dosyayla değiştirilir; aynı isimli hastaların işaretli görevleri ve notları korunur.</p>` : ''}
      <div class="k-table-wrap"><table class="k-table">
        <thead><tr><th></th><th>Salon</th><th>Sıra</th><th>Hasta</th><th>Ameliyat</th><th>ASA</th><th>Ekip</th></tr></thead>
        <tbody>${data.records.map((r, i) => {
          const f = preopFlags(r);
          return `<tr class="${current.include[i] ? '' : 'k-off'}">
            <td><input type="checkbox" data-inc="${i}" ${current.include[i] ? 'checked' : ''} aria-label="${escH(r.name)} eklensin"></td>
            <td>${escH(r.salon || '—')}</td>
            <td>${escH(titleTr(r.sira) || '—')}</td>
            <td><b>${escH(titleTr(r.name))}</b>${r.age ? `<span class="k-muted">, ${escH(r.age)}</span>` : ''}${inServis(r) ? ' <span class="k-tag k-tag-ok">serviste</span>' : ''}${r.not ? `<br><span class="k-note">${escH(r.not)}</span>` : ''}</td>
            <td>${escH(r.op)}${f.side ? ` <span class="k-tag">${f.side}</span>` : ''}<br><span class="k-muted">${escH(r.tani)}</span></td>
            <td>${escH(r.asa || '—')}${r.ybu ? ' <span class="k-tag k-tag-err">YBÜ</span>' : ''}${r.hbsag ? ' <span class="k-tag k-tag-warn">HBsAg+</span>' : ''}</td>
            <td><b>${escH(r.dr)}</b>${r.ekip ? `<br><span class="k-muted">${escH(r.ekip)}</span>` : ''}</td>
          </tr>`; }).join('')}</tbody></table></div>
      <label class="k-check"><input type="checkbox" id="kbb-merge" checked> Serviste yatan hastaların kartına ameliyat, salon/sıra ve ekip bilgisini ekle</label>`;
    foot.innerHTML = `
      <button type="button" class="k-btn" data-back>Başka dosya</button>
      <button type="button" class="k-btn k-btn-primary" data-save ${nIn ? '' : 'disabled'}>Preop listesini kaydet (${nIn})</button>`;
    body.querySelectorAll('[data-inc]').forEach(cb => cb.addEventListener('change', () => { current.include[+cb.dataset.inc] = cb.checked; renderAmeliyat(); }));
    body.querySelector('#kbb-opdate').addEventListener('change', e => { if (e.target.value) { data.opDate = e.target.value; data.preopDate = addDays(e.target.value, -1); renderAmeliyat(); } });
    foot.querySelector('[data-back]').onclick = () => renderPick();
    foot.querySelector('[data-save]').onclick = saveAmeliyat;
  }

  function toPreopPatient(r) {
    const f = preopFlags(r);
    const muayene = [r.tani && ('TANI: ' + r.tani), r.muayene, r.not && ('NOT: ' + r.not)].filter(Boolean).join('\n');
    return {
      name: titleTr(r.name), age: parseInt(r.age, 10) || null, dr: r.dr || null, op: r.op, tani: r.tani,
      salon: r.salon || '', sira: titleTr(r.sira || ''), siraNo: r.siraNo || 0, ekip: r.ekip || '',
      asa: r.asa ? r.asa.replace(/ASA\s*/, '') : '', ybu: !!r.ybu, hbsag: !!r.hbsag, not: r.not || '',
      muayene, ...f
    };
  }

  async function saveAmeliyat() {
    const { data } = current;
    const btn = document.querySelector('#kbb-import-foot [data-save]');
    btn.disabled = true; btn.textContent = 'Kaydediliyor…';
    const now = Date.now();
    const patients = data.records.filter((_, i) => current.include[i]).map(toPreopPatient);
    const ex = existingDay(data.preopDate);
    const fb = window.KBB_FB || {};
    let idx = ex.idx;
    const updates = {};
    if (idx === null || idx === undefined || ex.legacy) {
      // yeni dinamik gün indeksi (eski günlerle çakışmasın diye 100'den başlar)
      const used = Object.values(fb.preop_gunler || {}).map(g => g && g.idx).filter(Number.isInteger);
      if (ex.legacy) idx = null;
      idx = idx ?? Math.max(99, ...used) + 1;
    }
    // Aynı günün eski hasta durumlarını isimle eşleştirip taşı
    const oldPts = ex.patients || [];
    const oldState = fb[idx] || {};
    if (oldPts.length && Object.keys(oldState).length) {
      const map = patients.map(p => oldPts.findIndex(o => TR(o.name) === TR(p.name)));
      const pick = (arr, def) => map.map(j => (j >= 0 && Array.isArray(arr) && arr[j] !== undefined ? arr[j] : def()));
      const pickObj = obj => { const o = {}; map.forEach((j, i) => { if (j >= 0 && obj && obj[j] !== undefined) o[i] = obj[j]; }); return o; };
      const ns = {
        checks: map.map((j, i) => { const prev = j >= 0 && oldState.checks && oldState.checks[j]; const n = (typeof bldTasks === 'function' ? bldTasks(patients[i]) : []).length; return Array.from({ length: n }, (_, k) => !!(prev && prev[k])); }),
        extraTasks: pick(oldState.extraTasks, () => []), extraChecks: pick(oldState.extraChecks, () => []),
        notes: pick(oldState.notes, () => ''), asa: pickObj(oldState.asa), ybuOverride: pickObj(oldState.ybuOverride),
        cancelled: pickObj(oldState.cancelled), alarms: {}, addedPts: oldState.addedPts || [], deleted: []
      };
      updates[String(idx)] = ns;
      updates['yedekler/preop_' + ex.key + '_' + now] = { gun: fb.preop_gunler && fb.preop_gunler[ex.key] || null, durum: oldState, zaman: now, kim: window.kbbDatabase.userEmail };
    }
    updates['preop_gunler/' + ex.key] = {
      idx, date: data.preopDate, opDate: data.opDate, label: dayLabel(data.preopDate), patients,
      imported: { dosya: current.file.name, zaman: now, kim: window.kbbDatabase.userEmail }
    };
    // Servis kartlarına ameliyat bilgisi
    if (document.getElementById('kbb-merge')?.checked && typeof S !== 'undefined' && S.servis) {
      Object.entries(S.servis).forEach(([room, p]) => {
        if (room.startsWith('_') || !p || !p.name) return;
        const r = data.records.find((x, i) => current.include[i] && TR(x.name).replace(/\s+/g, ' ') === TR(p.name).replace(/\s+/g, ' '));
        if (!r) return;
        const base = 'servis/' + room.replace(/[.#$\[\]\/]/g, '_') + '/';
        updates[base + 'ameliyat_plan'] = { tarih: data.opDate, salon: r.salon || '', sira: titleTr(r.sira || ''), ekip: r.ekip || '', op: r.op, asa: r.asa || '', ybu: !!r.ybu, not: r.not || '' };
        if (!p.aml) updates[base + 'aml'] = r.op;
        if (r.asa && !p.asa) updates[base + 'asa'] = r.asa;
      });
    }
    updates['son_aktarim/ameliyat'] = { dosya: current.file.name, zaman: now, kim: window.kbbDatabase.userEmail, hasta: patients.length, ameliyat_tarihi: data.opDate };
    try {
      await window.kbbDatabase.update('', updates);
      showDone(`${trDate(data.opDate)} ameliyat listesi eklendi: ${patients.length} hasta.`, `Preop günü: ${dayLabel(data.preopDate)}. Görev listeleri ameliyat türüne göre hazırlandı.`, () => {
        const di = (typeof BASE !== 'undefined') ? BASE.findIndex(d => d && d.date === data.preopDate && d._dyn) : -1;
        if (di >= 0 && typeof switchDay === 'function') switchDay(di);
      });
    } catch (e) {
      console.error(e);
      btn.disabled = false; btn.textContent = 'Tekrar dene';
      alertBox('Kaydedilemedi: ' + (e.message || e));
    }
  }

  function alertBox(msg) {
    const body = document.getElementById('kbb-import-body');
    const p = document.createElement('p'); p.className = 'k-alert k-alert-err'; p.setAttribute('role', 'alert'); p.textContent = msg;
    body.prepend(p);
  }
  function showDone(title, sub, goto) {
    const body = document.getElementById('kbb-import-body');
    const foot = document.getElementById('kbb-import-foot');
    body.innerHTML = `<div class="k-done"><span class="k-done-icon" aria-hidden="true">✓</span><h3>${escH(title)}</h3><p>${escH(sub)}</p></div>`;
    foot.innerHTML = `<button type="button" class="k-btn" data-more>Başka liste yükle</button><button type="button" class="k-btn k-btn-primary" data-go>Listeyi aç</button>`;
    foot.querySelector('[data-more]').onclick = () => renderPick();
    foot.querySelector('[data-go]').onclick = () => { dlg().close(); goto && setTimeout(goto, 50); };
  }

  // ── Dışa açılan arayüz ─────────────────────────────────────────────
  window.KBBImport = {
    open(file) {
      const d = ensureDialog();
      renderPick();
      if (!d.open) d.showModal();
      if (file) handleFile(file);
    },
    // testler için
    _parse: { readDocx, parseVizit, parseAmeliyat, detectKind, matchRoom, preopFlags, toPreopPatient }
  };
})();
