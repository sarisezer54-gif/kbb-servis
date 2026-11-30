/* KBB Servis — Konsensus tabanlı hasta önerileri
 * Kaynak: "KBB ve Baş-Boyun Cerrahisi Medikal ve Cerrahi Tedavi Protokolleri" (Kocaeli Şehir Hastanesi, Nisan 2026)
 *         ve "Klinik İşleyiş ve Uygulama Esasları" preoperatif kontrol listesi.
 * Öneriler hatırlatıcıdır; klinik karar sorumlu hekime aittir.
 *
 * Her öneri: { id, metin, tur: 'acil'|'bugun'|'takip'|'dikkat'|'taburcu', kaynak, kons }
 *   acil   : hemen bakılmalı (kritik lab, hava yolu, ASA yenilenecek...)
 *   bugun  : bugüne/yarına düşen iş (postop günü, tarihli order, gün sayısına bağlı adım)
 *   takip  : her vizitte kontrol edilecekler
 *   dikkat : risk/özellik (antikoagülan, alerji, HBsAg...)
 *   taburcu: taburculuk kriteri, reçete, kontrol
 */
(function () {
  'use strict';
  const TR = s => String(s || '').toLocaleUpperCase('tr-TR');
  const NB = '(?<![A-ZÇĞİÖŞÜ0-9])', NA = '(?![A-ZÇĞİÖŞÜ])';
  const word = w => new RegExp(NB + w + NA);

  // ── Prosedür / tanı protokolleri ────────────────────────────────────
  // eslesme: ameliyat + tanı metninde aranır (BÜYÜK HARF). postop: gün numarası → maddeler; 'her' her gün.
  const P = [
    {
      id: 'tiroid', ad: 'Tiroidektomi / lobektomi / paratiroid', kons: 'LOBEKTOMI',
      eslesme: /T[İI]RO[İI]DEKTOM|LOBEKTOM|[İI]STMEKTOM|PARAT[İI]RO[İI]D|T[İI]RO[İI]D (PATOLOJ|NOD|CA)|\bMNG\b/,
      preop: ['Boyun fotoğrafı çekilsin; sakal alanı girerse tıraş', 'Vokal kord hareketleri muayene edilip kayda alınsın (endoskopik kayıt)', 'Taraf dosyaya ve hastaya kalemle işaretlensin', 'Retrosternal uzanım varsa kan hazırlığı'],
      postop: {
        0: ['Dren klipsi açık mı; boyunda hematom (palpasyon, cilt rengi) kontrolü', 'Hasta uyanınca larengeal muayene: vokal kord hareketleri', 'PTH, Ca, albümin 6–8 saat aralıklı', 'Total tiroidektomide levotiron başlansın (malignite/şüphesi yoksa); erken dönemde Rokatrol + kalsiyum'],
        her: ['Ca/albümin takibi; hipokalsemi bulgusu sor (ellerde uyuşma, karıncalanma, kasılma)', 'Hemovak <20 cc olunca taburculuk planlanabilir']
      },
      acil: ['Hematom + solunum sıkıntısı: yatak başı sütürleri açıp boşalt, sonra ameliyathane', 'Ca <7 mg/dL veya semptomatik hipokalsemi: IV kalsiyum glukonat (EKG monitörü), dahiliyeye danış'],
      taburcu: ['Reçete: ağrı kesici, antibiyotik, kalsiyum, Rokatrol, levotiron, antibiyotikli krem', 'Kontrol 1 hafta: vokal kord, boyun muayenesi, Ca/Alb/Hb; patoloji sonucuyla başvuru, endokrin takibi', 'Paratiroid adenomunda normokalsemi sonrası 1-3-6-12. ay Ca']
    },
    {
      id: 'total_larenj', ad: 'Total larenjektomi', kons: 'ENDOLARENGEAL',
      eslesme: /TOTAL LARENJEKTOM|TOTAL LAR[İI]NJEKTOM/,
      preop: ['Kan hazırlığı', 'Diyetisyen ve NG/beslenme planı', 'Stoma bakımı ve konuşma rehabilitasyonu hakkında bilgilendirme'],
      postop: {
        0: ['Vital ve kanama kontrolü; çoğunlukla postop YBÜ — orderları gözden geçir', 'Dren sıkı takip; hemorajik geliş/ekimoz/fluktuasyonda hematom şüphesi'],
        1: ['NG’den rejim 1–2 ile beslenme; sıvı alımı yükleme yoksa ~2500 cc', 'Hareketi azsa/yaşlıysa Oksapar değerlendir'],
        2: ['Baskılı sargıya başlanır (flep oturunca bırakılır)'],
        6: ['Yarın 7. gün: bu akşam ve yarın sabah metilen mavisi içirilsin'],
        7: ['Metilen testi: özofagus drenine metilen gelmezse dren çekilir, oral rejim 1 açılır; 1 gün tolere ederse NG çekilir'],
        her: ['Dren <20 cc olunca çekilir', 'Fistül bulguları: drene tükürük/metilen gelişi, drenin sürekli pozitif kalması → oral kes, NG devam, baskılı sar', 'Stoma ve kanül bakımı, aspirasyon']
      },
      order: ['Devasid 4x2, Flagyl 3x500, Revafen 2x1, Zygosis 1x1, Feniramin 1x1, Oksapar 2x0.6, diyetisyen önerisi'],
      taburcu: ['Diyetisyen mama raporu, aspiratör raporu ve sondası', 'Boyun sütürleri 7. gün atlanarak, 10–14. gün tamamı alınır', 'Kontrol 7–10 gün; patoloji 1 ay; onkoloji takibi ilk yıl 2 ayda bir']
    },
    {
      id: 'parsiyel_larenj', ad: 'Parsiyel larenjektomi / konservasyon cerrahisi', kons: 'PARSIYEL',
      eslesme: /PARS[İI]YEL LARENJ|SUPRAKR[İI]KO[İI]D|CHEP|CHP\b|SUPRAGLOT[İI]K LARENJ/,
      postop: { her: ['Aspirasyon riski: yutma değerlendirmesi, NG ile beslenme', 'Dren <20 cc olunca çekilir', 'Kanül/stoma bakımı; dekanülasyon zamanlaması değerlendirilsin'] },
      taburcu: ['Sütürler 7. gün atlanarak 10–14. gün', 'Kontrol 7–10 gün; patoloji 1 ay; onkoloji takibi ilk yıl 2 ayda bir']
    },
    {
      id: 'trakeotomi', medikal: true, ad: 'Trakeotomi', kons: 'TRAKEOTOMI_2',
      eslesme: /TRAKEOTOM|TRAKEOSTOM|KAN[ÜU]L|STOMA REV/,
      postop: {
        0: ['Hava yolu açıklığı ve kanama kontrolü; ilk 24–48 saat yakın gözlem', 'Sekresyon atamıyorsa ilk günler saatlik aspirasyon'],
        her: ['Kaf basıncı kontrolü: 2 saatte bir 15 dk indir (stenoz/fistül önlemi)', 'Soğuk buhar; oksijen alıyorsa mukolitik düşün', 'Kanül bağı/pansuman günlük değişim', 'Dekanülasyon kriterleri: üst hava yolu açık, etkili öksürük, aspirasyon ihtiyacı azalmış; tıkaçla 24–48 saat tolerans']
      },
      taburcu: ['İlk kontrol 1–2 hafta: stoma, enfeksiyon, kanül pozisyonu']
    },
    {
      id: 'dl', ad: 'Direkt larengoskopi / biyopsi / endolarengeal cerrahi', kons: 'DIREKT_LARENGOSKOPI',
      eslesme: /\bDL\b|LARENGOSKOP|LAR[İI]NGOSKOP|KORDEKTOM|ENDOLARENGEAL|VOKAL KORD (POL|N[ÖO]D|K[İI]ST)|DL ?[-+] ?(BX|B[İI]YOPS)/,
      preop: ['Protez/sallanan diş sorgulansın; diş kaybı riski anlatılsın', 'Zor entübasyon öngörülüyorsa anestezi bilgilendirilsin'],
      postop: { 0: ['Hava yolu: ödem/stridor takibi', 'Diş, oral kavite hasarı kontrolü'], her: ['Patoloji sonucunu takip et'] },
      taburcu: ['Genellikle aynı gün/1 gece gözlem', 'Reçete: Cempes, Dolorex, Bilaxten, NAC 900, Esom', 'Kontrol 7 gün (yara, ses); patoloji sonrası tedavi planı']
    },
    {
      id: 'tonsil', ad: 'Tonsillektomi / adenoidektomi', kons: 'TONSILLEKTOMI_2',
      eslesme: /TONS[İI]LLEKTOM|ADENO[İI]DEKTOM|ADENOTONS|TONS[İI]LLOTOM/,
      preop: ['Gece 00:00’dan sonra oral stop (en az 6–8 saat)', 'Aktif enfeksiyon/antibiyotik kullanımı ve uçuk sorgula', 'Hangi işlemlerin yapılacağı (adenoid, VT) aileyle teyit edilsin'],
      postop: {
        0: ['Servise gelince 3 saat oral stop, sonra rejim 2', 'İlk 24 saat ağrı, kanama ve sıvı alımı takibi; akşam vizitinde postnazal bak', 'Rutin postop antibiyotik gerekmez (aktif enfeksiyon yoksa)'],
        1: ['Taburculuk değerlendirmesi: lojda pıhtı, kanama, oral alım azlığı veya ateş varsa gözlemi uzat']
      },
      acil: ['Kanama: ABC; masif ise mavi kod, damar yolu + kan grubu/cross; küçük çocukta pıhtı aspirasyonu riski — ameliyathane'],
      taburcu: ['Reçete: Cempes süsp (14 mg/kg/gün), Parol (10–15 mg/kg/doz), Gasvin; tonsil diyet listesi', 'Kanamada acil servise başvuru; çocuk yan pozisyonda getirilsin']
    },
    {
      id: 'osas', ad: 'Horlama / uyku apnesi cerrahisi', kons: 'HORLAMA',
      eslesme: /UYKU CERRAH|OSAS|UVULOPALATO|FARENGOPLAST|HORLAMA/,
      postop: { 0: ['Hava yolu ödemi/kanama kontrolü; 3 saat oral stop sonra rejim 2'], her: ['Ağrı, oral alım, ateş; postnazal kanama'] },
      order: ['Devasid 4x1, Flagyl 3x500, Parol IV 2x1, Contramal 1x1, Zygosis 1x1, Feniramin 1x1'],
      taburcu: ['Reçete: Cempes, Flagyl, Parol plus, Deloday plus, Gasvin, Thiocilline, burun yıkama, Nazovin duo; tonsil diyeti']
    },
    {
      id: 'burun', ad: 'Septoplasti / konka / FESS / burun cerrahisi', kons: 'SEPTOPLASTI',
      eslesme: /SEPTOPLAST|KONKA|FESS|S[İI]NÜS CERRAH|POL[İI]P EKS|ANTROKOANAL|SEPTOR[İI]NO|R[İI]NOPLAST|DAKR[İI]YOS|DSR\b|KOANAL ATREZ|SEPTAL PERFOR|CALDWELL|SFENOPALAT/,
      postop: {
        0: ['3 saat oral stop → rejim 2; önce otur, sonra refakatçiyle yürü', 'Bulantı-kusmada ondansetron veya metoklopramid IV'],
        her: ['Saatlik burun yıkama', 'Postnazal kanama ve septal hematom kontrolü']
      },
      order: ['Ampisilin-sulbaktam IV 4x1, parasetamol veya deksketoprofen IV 2x1 (nazal polipte NSAİ verme), saatlik burun yıkama, Feniramin 1x1, Progas 1x1'],
      taburcu: ['Reçete: Cempes 1x1, Parol/Dolorex 2x1, Bilaxten 1x1, İliadin 2x1 (5 gün), Esom 1x1, Nazoster 2x1, burun yıkama', '1. hafta Doyle tampon alınır; 2 gün sonra septal hematom kontrolü; 1. ay kontrol', 'Polipte nazal steroid 3 ay devam']
    },
    {
      id: 'kulak', ad: 'Timpanoplasti / mastoidektomi / kulak cerrahisi', kons: 'MIRINGOPLASTI',
      eslesme: /T[İI]MPANOPLAST|M[İI]R[İI]NGOPLAST|MASTO[İI]DEKTOM|ATT[İI]KOTOM|\bTP\b|\bCWD|\bCWU|\bICW|STAPED|FAS[İI]YAL DEKOMP|KOLESTEATOM|T[İI]MPANOTOM/,
      preop: ['Endoskopik kulak kaydı', 'Kulak arkası 2 parmak genişliğinde tıraş, taraf işareti', 'Kulak akıntısı/otomikoz ve uçuk kontrolü (varsa uzmana bildir)'],
      postop: {
        0: ['Servise gelince fasiyal sinir muayenesi (House-Brackmann) ve diyapazon/Weber', 'Baş dönmesi, nistagmus sorgula'],
        1: ['Sargı açılır: spançtaki akıntının rengi/miktarı (BOS/perilenf şüphesinde ekibe haber)', 'Postaurikuler, tragal, konkal hematom kontrolü; varsa boşalt + penröz + baskılı mastoid sargı']
      },
      acil: ['Postop yeni fasiyal paralizi: başlama zamanını belirle (hemen mi, gecikmeli mi), uzmana bildir; günlük video kaydı'],
      taburcu: ['Reçete: Exocin 3x3, Onadron 3x3 damla, oral antibiyotik (ör. sefdinir), Bilastin, diklofenak, esomeprazol, antibiyotikli pomad', 'Kontrol postop 3. ve 7. gün (Weber, fasiyal muayene)', '3 ay kulağa su kaçmasın, uçak yolculuğu yok']
    },
    {
      id: 'koklear', ad: 'Koklear implantasyon', kons: 'KOKLEAR_IMPLANTASYON',
      eslesme: /KO[CHK]?K?LEAR [İI]MPLANT/,
      preop: ['Aşılama durumu', 'Seftriakson: yarısı ameliyat öncesi akşam, yarısı sabah (sabah sefazolin yapılmaz)', 'Odyologla iletişim: implantın firmadan geldiği teyit edilsin'],
      postop: { her: ['Seftriakson aynı dozda devam', 'Fasiyal sinir muayenesi, pansuman'], 5: ['Komplikasyon yoksa taburculuk günü (postop 5. gün)'] },
      taburcu: ['MR ve monopolar koter uyarısı içeren form verilsin', '3 ay uçak yok, implant bölgesini darbeden koru', '1. ay cihaz açılımı (odyoloji)']
    },
    {
      id: 'boyun', ad: 'Boyun cerrahisi (submandibular, parotis, kist, boyun diseksiyonu)', kons: 'SUBMANDIBULAR',
      eslesme: /SUBMAND[İI]BULAR|PAROT[İI]DEKTOM|PAROT[İI]S|T[İI]ROGLOS|BRANK[İI]YAL|BOYUN D[İI]SEKS|\bBD\b|BOYUN K[İI]TLE|LAP EKS[İI]Z/,
      preop: ['Boyun fotoğrafı, gerekirse sakal tıraşı', 'Taraf işaretlemesi'],
      postop: {
        0: ['Dren klipsi açık mı; hematom (palpasyon, cilt rengi) kontrolü'],
        her: ['Hemovak <20 cc (boyun diseksiyonunda <15 cc) veya penröz 1 spançtan az ıslatıyorsa dren çekilir/taburculuk', 'Parotis/submandibular: fasiyal sinir ve marjinal dal fonksiyonu']
      },
      acil: ['Hematom (drende artış, sertlik, ekimoz): ameliyathanede kanama kontrolü'],
      taburcu: ['Reçete: ağrı kesici, antibiyotik, antibiyotikli krem', 'Baskılı sargıyla taburcu olanlar 2 gün sonra kontrol; patoloji sonucuyla başvuru']
    },
    {
      id: 'oral_tumor', ad: 'Oral kavite tümör rezeksiyonu / flep', kons: 'DILDEN_TUMOR',
      eslesme: /GLOSSEKTOM|D[İI]L(DEN)? (T[ÜU]M|K[İI]TLE|PATOLOJ)|A[ĞG]IZ TABAN|RETROMOLAR|DUDAK(TAN)? (K[İI]TLE|T[ÜU]M)/,
      postop: { her: ['Dren <15 cc olunca çekilir; hematom kontrolü', 'Yumuşak diyet / NG; oral bakım'] },
      order: ['Cempes 1x1, Flagyl 3x500, Dolorex 2x1, Bilaxten 1x1, Esom 1x1'],
      taburcu: ['Boyun sütürleri 7. gün atlanarak 10–14. gün', 'Kontrol 7–10 gün; patoloji 2–3 hafta']
    },
    {
      id: 'flep', ad: 'Bölgesel flep / greft', kons: 'BOLGESEL',
      eslesme: /FLEP|GREFT|PEKTORAL|SUPRAKLAV/,
      postop: { her: ['Flep/greft canlılığı: renk, ısı, kapiller dolum; nekroz bulgusu', 'Pedikül basısından kaçın'] },
      taburcu: ['Reçete: ağrı kesici, antibiyotik, antibiyotikli krem, Rifosin', 'İkinci seans/rekonstrüksiyon günü planlansın']
    },
    {
      id: 'apse', medikal: true, ad: 'Peritonsiller / parafarengeal / derin boyun apsesi', kons: 'PERITONSILLER',
      eslesme: /APSE|ABSE|SEL[ÜU]L[İI]T|PARAFARENGEAL|RETROFARENGEAL/,
      postop: {
        her: ['Günlük OFX ve boyun muayenesi: drenaj, dolgunluk, trismus, boyun hareketleri, oral alım', 'Kültür sonucuna göre antibiyotik düzenle'],
        3: ['Kan kontrolü (3 günde bir): hemogram, CRP'], 6: ['Kan kontrolü (3 günde bir): hemogram, CRP'], 9: ['Kan kontrolü (3 günde bir): hemogram, CRP']
      },
      acil: ['Klinik düzelmiyor/dolgunluk sürüyorsa: tekrar ponksiyon-drenaj, kontrastlı boyun BT (diğer boyun bölgeleri, malignite)'],
      taburcu: ['Apse drene, klinik ve kan düzelmişse 5–7. gün taburculuk', 'Taburculuk sonrası 7. gün kontrol; tekrarlayabileceği anlatılsın']
    },
    {
      id: 'aik', medikal: true, ad: 'Ani işitme kaybı', kons: 'ANI_ISITME',
      eslesme: /AN[İI] [İI]Ş[İI]TME|\bA[İI]K\b|\bSSNHL\b/,
      postop: {
        her: ['Prednol 1 mg/kg/gün azaltılarak (gastrik koruma); Raneks 2x1', 'İntratimpanik deksametazon günaşırı, toplam 5 uygulama (kontrendikasyon/kurtarma)', 'Steroid alıyorsa kan şekeri takibi'],
        3: ['Bugün 3. gün odyogram'], 7: ['Bugün 1. hafta odyogram'], 14: ['Bugün 2. hafta odyogram']
      },
      taburcu: ['Odyogram kontrolleri: 1. ay, 3. ay', 'Yanıt yoksa hiperbarik oksijen (3 aya kadar) kurtarma tedavisi', 'Akustik travma ve stresten kaçınma']
    },
    {
      id: 'vestibuler', medikal: true, ad: 'Akut vestibüler sendrom / vestibüler nörit', kons: 'AKUT_VESTIBULER',
      eslesme: /VEST[İI]B[ÜU]LER|VERT[İI]GO|BAŞ DÖNMES|LAB[İI]RENT/,
      postop: {
        0: ['Santral neden ekartasyonu: HINTS, yeni nörolojik bulgu, gövde ataksisi; tek taraflı yeni SNİK varsa AICA/labirentit düşün'],
        her: ['Dramamine yalnızca lüzumu halinde (3 gün, 1 haftayı geçmesin), Betaserc 2x1, ondansetron', 'Cawthorne-Cooksey egzersizleri (günde 3 kez, 4 hafta) ve form', 'Labirentit/menenjit bulguları: ateş, ense sertliği, WBC/CRP']
      },
      taburcu: ['Taburculuk: periferik lehine tutarlı tablo, oral alım, sosyal destek, 24–72 saatte kontrol imkânı', 'Reçete: Betaserc 2x1 (6 ay), Dramamine lüzumu halinde', 'Kontrol 1. hafta, 1. ay, 3. ay']
    },
    {
      id: 'fasiyal_par', medikal: true, ad: 'Fasiyal paralizi', kons: 'IDIOPATIK',
      eslesme: /FAS[İI]YAL PAR|FAS[İI]AL PAR|BELL/,
      postop: { her: ['House-Brackmann skalası kaydı (video)', 'Göz koruma: kapama pedi, suni gözyaşı (Refresh 5x3), antibiyotikli pomad', 'Prednizolon 1 mg/kg/gün (15 gün), Ranex 2x1'] },
      taburcu: ['Yüze direkt hava akımından kaçınma; mimik egzersizleri aşırı yapılmasın (sinkinezi)']
    },
    {
      id: 'kom_komp', medikal: true, ad: 'Otit komplikasyonu (mastoidit, labirentit, KOM)', kons: 'KRONIK_OTITIS_2',
      eslesme: /MASTO[İI]D[İI]T|\bKOM\b|\bAOM\b|S[ÜU]P[ÜU]RAT[İI]F|OTORE|KULAK AKINT/,
      postop: { her: ['Düzenli kulak aspirasyonu (toz borik), Exocin 3x3 / Onadron 3x3', 'Fasiyal sinir muayenesi, Weber, nistagmus', 'Menenjit bulguları: ateş, ense sertliği, bilinç; WBC/CRP'] },
      acil: ['Koalesan mastoid, yanıtsızlık veya subperiostal apse: cerrahi ertelenmesin']
    },
    {
      id: 'eksternal_otit', medikal: true, ad: 'Eksternal otit / malign eksternal otit / perikondrit', kons: 'MALIGN_EXTERNAL',
      eslesme: /EKSTERNAL OT[İI]T|EXTERNAL OT[İI]T|MAL[İI]GN (EKSTERNAL|EXTERNAL)|PER[İI]KONDR[İI]T/,
      postop: { her: ['Günlük debridman/aspirasyon; lokal damla, toz borik', 'Ağrı, otore, ödem, granülasyon takibi; CRP/ESH', 'Diyabette kan şekeri regülasyonu'] },
      acil: ['2–3 hafta uygun tedaviye yanıt yoksa görüntüleme ve cerrahi değerlendirme; granülasyondan biyopsi (malignite)']
    },
    {
      id: 'epistaksis', medikal: true, ad: 'Epistaksis', kons: 'EPISTAKSIS_1',
      eslesme: /EP[İI]STAKS[İI]S|BURUN KANAMA/,
      postop: { her: ['Tansiyon takibi (sık)', 'Antikoagülan/antiagregan: kesmeden önce kardiyolojiyle kar-zarar; INR takibi', 'Hemogram, koagülasyon', 'Uzun süreli tamponda antibiyotik profilaksisi'] },
      acil: ['Tampon çekildiğinde kanama devam ederse: endoskopik arter ligasyonu / embolizasyon', 'Yaşlı-yatağa bağımlı hastada gece nazofarenkste kan birikimi ve aspirasyon riski']
    },
    {
      id: 'sinuzit_komp', medikal: true, ad: 'Sinüzit komplikasyonu (preseptal/orbital)', kons: 'SINUZIT_4',
      eslesme: /PRESEPTAL|ORB[İI]TAL (APSE|SEL)|SUBPER[İI]OSTAL/,
      postop: { her: ['IV ampisilin-sulbaktam 3 g 6 saatte bir', 'Göz konsültasyonu; görme keskinliği ve göz içi basıncı takibi', 'Sudafed 3x1 (5 gün)'] }
    }
  ];

  // ── Metinden bilgi çıkarma ──────────────────────────────────────────
  const ANTIKOAG = /WARF|COUMAD|L[İI]X[İI]ANA|EL[İI]QU[İI]S|XARELTO|PRADAXA|OKSAPAR|CLEXANE|ENOKS|HEPAR[İI]N/;
  const ANTIAGR = /EC?OP[İI]R[İI]N|CORASP|ASP[İI]R[İI]N|PLAV[İI]X|KLOP[İI]DOG|BR[İI]L[İI]NTA|T[İI]KAGREL|PRASUG/;
  const STEROID = /PREDNOL|PRED[İI]Z|DEKORT|DEKSAMET|METH?YLPRED|SOLU.?MEDROL/;

  function textOf(pt) {
    return TR([pt.tani, pt.aml, pt.op, pt.ozgecmis, pt.hasta_notu, pt.izlem, pt.not, pt.muayene, pt.asa, pt.ameliyat_plan && pt.ameliyat_plan.not].filter(Boolean).join('\n'));
  }
  function ozField(pt, key) {
    const m = new RegExp('(^|\\n)\\s*' + key + '\\s*:?\\s*([^\\n]*)', 'i').exec(TR(pt.ozgecmis || ''));
    return m ? m[2].trim() : '';
  }
  const isNone = s => !s || /^[-–—\s.]*$|^YOK\b|^BİLİNEN YOK|^\(-\)/.test(s);

  // Laboratuvar: son değerleri bul (metinde en son geçen)
  const V = '\\s*[:=]?\\s*(?<v>\\d{1,4}(?:[.,]\\d+)?)';
  const LABS = [
    ['HB', '(?<![A-ZÇĞİÖŞÜ])(?:HB|HGB)' + V, 'Hb'], ['WBC', 'WBC' + V, 'WBC'], ['CRP', 'CRP' + V, 'CRP'], ['PLT', 'PLT' + V, 'PLT'],
    ['ALB', '(?<![A-ZÇĞİÖŞÜ])ALB(?:[ÜU]M[İI]N)?' + V, 'Alb'], ['DCA', 'D[ÜU]Z(?:ELT[İI]LM[İI]Ş)?\\.?\\s*CA' + V, 'Düz. Ca'],
    ['CA', '(?<![A-ZÇĞİÖŞÜ]|D[ÜU]Z(?:ELT[İI]LM[İI]Ş)?\\.?\\s?)CA\\s*[:=]\\s*(?<v>\\d{1,2}(?:[.,]\\d+)?)', 'Ca'],
    ['K', '(?<![A-ZÇĞİÖŞÜ])K\\s*[:=]\\s*(?<v>\\d(?:[.,]\\d+)?)', 'K'], ['MG', '(?<![A-ZÇĞİÖŞÜ0-9])MG\\s*[:=]\\s*(?<v>\\d(?:[.,]\\d+)?)', 'Mg'],
    ['INR', 'INR' + V, 'INR'], ['PTH', 'PTH' + V, 'PTH']
  ].map(([k, re, ad]) => [k, new RegExp(re, 'g'), ad]);
  // Değerler satırdaki (ya da hemen üstteki) tarihe göre sıralanır; tarihsizler en eski sayılır.
  function labs(pt) {
    const ls = TR([pt.ozgecmis, pt.izlem, pt.hasta_notu].filter(Boolean).join('\n')).split('\n');
    const yr = (pt.baseDate || '').slice(0, 4) || String(new Date().getFullYear());
    const vals = {};
    let ctx = '';
    ls.forEach((line, li) => {
      if (!line.trim()) { ctx = ''; return; }
      const dm = /^\s*(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\s*:?/.exec(line);
      let date = '';
      if (dm) {
        let y = dm[3] ? parseInt(dm[3], 10) : parseInt(yr, 10); if (y < 100) y += 2000;
        date = y + '-' + String(dm[2]).padStart(2, '0') + '-' + String(dm[1]).padStart(2, '0');
      }
      let found = false;
      LABS.forEach(([k, re, ad]) => {
        re.lastIndex = 0; let m;
        while ((m = re.exec(line))) {
          found = true;
          (vals[k] = vals[k] || { ad, list: [] }).list.push({ v: parseFloat(m.groups.v.replace(',', '.')), d: date || ctx, pos: li * 1000 + m.index });
        }
      });
      if (date && !found) ctx = date; else if (date) ctx = '';
    });
    const out = {};
    Object.entries(vals).forEach(([k, o]) => {
      const l = o.list.sort((a, b) => (a.d || '0').localeCompare(b.d || '0') || a.pos - b.pos);
      out[k] = { ad: o.ad, son: l[l.length - 1].v, ilk: l[0].v, n: l.length, tarih: l[l.length - 1].d };
    });
    return out;
  }

  // Tarihli / günlü orderlar: bugüne veya yarına düşenler
  const AYLAR = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'];
  const GUNLER = [[/PAZARTES|PZT\b/, 1], [/SALI\b/, 2], [/[ÇC]AR[ŞSL]AMBA|[ÇC]AR[ŞS]\b/, 3], [/PER[ŞS]EMBE|PER[ŞS]\b/, 4], [/CUMARTES/, 6], [/(?<![A-ZÇĞİÖŞÜ])CUMA(?!RT)/, 5], [/PAZAR(?!TES)/, 0]];
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function datedItems(pt, today) {
    const t0 = new Date(today); t0.setHours(12, 0, 0, 0);
    const t1 = new Date(t0); t1.setDate(t0.getDate() + 1);
    const T = ymd(t0), Y = ymd(t1);
    const out = [];
    const src = [pt.hasta_notu, pt.tani, pt.ozgecmis].filter(Boolean).join('\n');
    src.split('\n').forEach(raw => {
      const l = raw.trim(); if (!l) return;
      const u = TR(l);
      let when = '';
      const m = /(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/.exec(u);
      if (m) {
        let y = m[3] ? parseInt(m[3], 10) : t0.getFullYear(); if (y < 100) y += 2000;
        const d = ymd(new Date(y, parseInt(m[2], 10) - 1, parseInt(m[1], 10), 12));
        if (d === T) when = 'Bugün'; else if (d === Y) when = 'Yarın';
        // sonuç satırlarını (lab) iş sayma
        if (when && /CRP|WBC|HB\s*:|PLT|ALB|KÜLTÜR\s*:/.test(u) && !/İSTE|GÖNDER|ALIN|BAKIL|ÇEK/.test(u)) when = '';
      }
      if (!when) {
        const am = new RegExp('(\\d{1,2})\\s+(' + AYLAR.join('|') + ')').exec(u);
        if (am) {
          const d = ymd(new Date(t0.getFullYear(), AYLAR.indexOf(am[2]), parseInt(am[1], 10), 12));
          if (d === T) when = 'Bugün'; else if (d === Y) when = 'Yarın';
        }
      }
      if (!when) {
        for (const [re, wd] of GUNLER) if (re.test(u)) { if (wd === t0.getDay()) when = 'Bugün'; else if (wd === t1.getDay()) when = 'Yarın'; break; }
      }
      if (!when && /\bYARIN\b/.test(u) && pt.baseDate) {
        // "yarın" listenin tarihine göredir
        const lb = new Date(pt.baseDate + 'T12:00:00'); lb.setDate(lb.getDate() + 1);
        const d = ymd(lb);
        if (d === T) when = 'Bugün'; else if (d === Y) when = 'Yarın';
      }
      if (when) out.push({ when, metin: l });
    });
    return out;
  }

  // ── Konsültasyon notlarından iş çıkarma ─────────────────────────────
  // "KARDİYOLOJİ KONS:", "ENF:", "DAHİLİYE:", "GASTRO:" gibi başlıklarla başlayan paragrafları bulur,
  // içindeki öneri cümlelerini (…önerilir, …başlanması, …gönderilmesi…) yapılacak işe çevirir.
  const KONS = [
    ['Kardiyoloji', /^(KARD[İI]YO(LOJ[İI])?)/], ['Enfeksiyon', /^(ENF(EKS[İI]YON)?( HASTALIKLARI)?)/], ['Dahiliye', /^(DAH[İI]L[İI]YE|[İI]Ç HAST(ALIKLARI)?)/],
    ['Göğüs', /^(GÖĞÜS( HASTALIKLARI)?)/], ['Gastroenteroloji', /^(GASTRO(ENTEROLOJ[İI])?)/], ['Nöroloji', /^(NÖRO(LOJ[İI])?)/],
    ['Nütrisyon', /^(NÜTR[İI]SYON|NUTR[İI]SYON|D[İI]YET[İI]SYEN)/], ['Tıbbi onkoloji', /^(TIBB[İI] ONKO(LOJ[İI])?)/], ['Radyasyon onkolojisi', /^(RAD(YASYON)? ONKO(LOJ[İI])?)/],
    ['Hiperbarik', /^(H[İI]PERBAR[İI]K)/], ['Anestezi', /^(ANESTEZ[İI]|ASA İÇİN ANESTEZİ)/], ['Diş', /^(D[İI]Ş)/], ['Endokrin', /^(ENDOKR[İI]N)/],
    ['Nefroloji', /^(NEFRO(LOJ[İI])?)/], ['Göz', /^(GÖZ)/], ['Plastik cerrahi', /^(PLAST[İI]K)/], ['Beyin cerrahisi', /^(BEY[İI]N CERRAH)/], ['Göğüs cerrahisi', /^(GÖĞÜS CERRAH)/]
  ];
  const ACTION = /ÖNER[İI]L[İI]R|ÖNER[İI]YORUZ|BAŞLANMASI|GÖNDER[İI]LMES[İI]|[İI]STENMES[İI]|YAPILMASI|EKLENMES[İI]|REV[İI]ZE|KES[İI]LMES[İI]|TAK[İI]B[İI]|DANIŞILMASI|REKONS|ÇALIŞILMASI|ÇEKT[İI]R[İI]LMES[İI]|ALINMASI|İNDİR[İI]LMES[İI]|BIRAKILMASI|RANDEVU|PLANLANMASI|REPLASE|DÜZENLENMES[İI]|ARTIRILMASI|AZALTILMASI|DEVAM ED[İI]LMES[İI]|R[İI]CA OLUNUR|SAAT ?\d/;
  const NOISE = /^(SAYIN MESLEKTAŞIM|HASTA (YER[İI]NDE )?DE[ĞG]ERLEND[İI]R[İI]LD[İI]|SAYGILARIMLA)/;
  function konsSections(pt) {
    const src = [pt.izlem, pt.ozgecmis, pt.hasta_notu].filter(Boolean).join('\n');
    const lines = src.split('\n');
    const out = []; let cur = null;
    lines.forEach(raw => {
      const l = raw.trim(); const u = TR(l);
      let hit = null;
      for (const [ad, re] of KONS) {
        const m = re.exec(u);
        if (m && /^[^:]{0,40}(KONS\w*|REKONS\w*)?\s*[:\-]|KONS(ÜLTASYON)?\b/.test(u.slice(0, 60)) && (u.slice(m[0].length).trimStart().startsWith(':') || /^\s*(KONS|REKONS)/.test(u.slice(m[0].length)) || /^\s*\d{1,2}[./]\d{1,2}/.test(u.slice(m[0].length)))) {
          hit = ad;
          const body = l.replace(/^[^:]*:\s*/, '');
          cur = { ad, text: body, tarih: (/(\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)/.exec(u.slice(0, m[0].length + 15)) || [])[1] || '' };
          out.push(cur);
          break;
        }
      }
      if (hit) return;
      if (!l) { cur = null; return; }
      if (cur) {
        // başka bir bölüm başlığı (BT:, MR:, PET RAPORU:, FLEX: ...) gelirse konsültasyon biter
        if (/^(BT|MR|MRG|PET|USG|US|FLEX|FLEKS|OTOS|ODYO|AR|OFX|PATOLOJ[İI]|AMEL|DL|BX|İİAB|BH|DKİ|KBB OP|EKSPLOR|KONSEY)\b[^:]{0,25}:/.test(u)) { cur = null; return; }
        cur.text += ' ' + l;
      }
    });
    return out;
  }
  function konsItems(pt, today) {
    const res = [];
    const t0 = new Date(today); const t1 = new Date(t0); t1.setDate(t0.getDate() + 1);
    konsSections(pt).forEach(sec => {
      const sentences = sec.text.replace(/\s+/g, ' ')
        .replace(/(ÖNER[İI]L[İI]R|R[İI]CA OLUNUR|UYGUNDUR)(?![.,;])\s+/gi, '$1. ')
        .split(/(?<=[.!;])\s+|\s(?=-\s*[A-ZÇĞİÖŞÜ])|\s•\s|\*|\s(?=\d{1,2}[./]\d{1,2}[./]\d{2,4}\s)/).map(s => s.replace(/^[-–•\s]+/, '').trim()).filter(Boolean);
      sentences.forEach(s => {
        const u = TR(s);
        if (s.length < 12 || NOISE.test(u) || !ACTION.test(u)) return;
        let metin = s.length > 170 ? s.slice(0, 167).replace(/\s+\S*$/, '') + '…' : s;
        let tur = 'kons';
        for (const [re, wd] of GUNLER) if (re.test(u)) { if (wd === t0.getDay()) tur = 'bugun'; else if (wd === t1.getDay()) tur = 'bugun'; break; }
        if (/REKONS|TEKRAR DANIŞ|YEN[İI]DEN DANIŞ/.test(u)) metin = '↻ ' + metin;
        res.push({ tur, metin: sec.ad + ': ' + metin, kaynak: 'Konsültasyon · ' + sec.ad + (sec.tarih ? ' (' + sec.tarih + ')' : '') });
      });
    });
    // aynı öneri birden çok kez yazılmışsa bir kez göster
    const seen = new Set();
    return res.filter(r => { const k = TR(r.metin).replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '').slice(0, 60); if (seen.has(k)) return false; seen.add(k); return true; });
  }

  function effDay(pt) {
    if (typeof getEffectiveDay === 'function') { const v = parseInt(getEffectiveDay(pt), 10); if (!isNaN(v)) return v; }
    const v = parseInt(pt.statusDay, 10); return isNaN(v) ? null : v;
  }
  function matchProtocols(pt) {
    const t = TR([pt.aml, pt.op, pt.tani].filter(Boolean).join(' '));
    return P.filter(p => p.eslesme.test(t));
  }

  // ── Ana fonksiyon: servis hastası ───────────────────────────────────
  function forServis(pt, opts = {}) {
    if (!pt || !pt.name || pt.baska_servis) return [];
    const today = opts.today || new Date();
    const items = [];
    const add = (tur, metin, kaynak, extra) => { if (!items.some(i => i.metin === metin)) items.push({ tur, metin, kaynak: kaynak || '', ...extra }); };
    const t = textOf(pt);
    const st = pt.status || '';
    const day = effDay(pt);
    const protos = matchProtocols(pt);

    // Protokol maddeleri
    protos.forEach(p => {
      const src = 'Konsensus · ' + p.ad;
      if (st === 'PREOP') {
        (p.preop || []).forEach(m => add('takip', 'Preop: ' + m, src, { kons: p.kons }));
        return;
      }
      if (st === 'MEDTED' && !p.medikal) {
        // Cerrahi protokol, medikal tedavideki hastaya uymaz (ör. "DL planlanacak"): yalnızca hazırlık maddelerini göster
        (p.preop || []).forEach(m => add('takip', m, src, { kons: p.kons }));
        return;
      }
      if ((st === 'POSTOP' || st === 'MEDTED' || st === 'YBU') && p.postop) {
        if (day !== null && p.postop[day]) p.postop[day].forEach(m => add('bugun', (day === 0 ? 'Postop 0: ' : (st === 'MEDTED' ? day + '. gün: ' : 'Postop ' + day + ': ')) + m, src, { kons: p.kons }));
        (p.postop.her || []).forEach(m => add('takip', m, src, { kons: p.kons }));
      }
      (p.order || []).forEach(m => add('takip', 'Order önerisi: ' + m, src, { kons: p.kons }));
      (p.acil || []).forEach(m => add('dikkat', m, src, { kons: p.kons }));
      (p.taburcu || []).forEach(m => add('taburcu', m, src, { kons: p.kons }));
    });

    // Konsültasyon önerileri
    konsItems(pt, today).forEach(k => add(k.tur, k.metin, k.kaynak));

    // Tarihli işler
    datedItems(pt, today).forEach(d => add('bugun', d.when + ': ' + d.metin, 'Vizit notu'));

    // Hasta özellikleri
    const bh = ozField(pt, 'BH'), dki = ozField(pt, 'DKİ'), alerji = ozField(pt, 'ALERJİ');
    if (!isNone(alerji)) add('dikkat', 'Alerji: ' + alerji, 'Özgeçmiş');
    if (/(?<![A-ZÇĞİÖŞÜ])DM(?![A-ZÇĞİÖŞÜ])|D[İI]YABET/.test(bh + ' ' + t.slice(0, 400))) add('takip', STEROID.test(t) ? 'Diyabet + steroid: kan şekeri 7x1 takip' : 'Diyabet: kan şekeri takibi', 'Özgeçmiş');
    if (ANTIKOAG.test(t)) add('dikkat', 'Antikoagülan kullanıyor' + (/WARF|COUMAD/.test(t) ? ': günlük INR' : '') + ' — kanama takibi', 'İlaçlar');
    else if (ANTIAGR.test(dki + ' ' + t)) add('dikkat', 'Antiagregan kullanıyor — işlem öncesi kesilme/devam kararı kontrol', 'İlaçlar');
    if (/TEK BÖBREK|KBH|KRON[İI]K BÖBREK|BÖBREK YETM/.test(t)) add('dikkat', 'Böbrek: nefrotoksik ilaç ve kontrastta dikkat; GFR’ye göre doz', 'Özgeçmiş');
    if (/MEROPENEM|VANKOM|AM[İI]KAS|GENTAM|AM[İI]KOZ[İI]T/.test(t)) add('takip', 'Nefrotoksik/doz ayarlı antibiyotik: GFR, kreatinin takibi', 'İlaçlar');
    if (/ZOR ENT[ÜU]BASYON|UYANIK ENT[ÜU]B/.test(t)) add('dikkat', 'Zor entübasyon — anestezi bilgilendirilmiş olmalı; acil hava yolu ekipmanı hazır', 'Not');
    if (pt.hbsag || /HBSAG\s*\(?\+|HCV\s*\(?\+|HIV\s*\(?\+/.test(t)) add('dikkat', 'Seropozitif: ameliyathanede odanın son vakası, gözlük/kalın eldiven', 'Seroloji');
    if (/K[ÜU]LT[ÜU]R TAK[İI]P|K[ÜU]LT[ÜU]R (ALINDI|GÖNDER)/.test(t)) add('takip', 'Kültür sonucunu kontrol et; sonuca göre antibiyotiği düzenle', 'Not');
    if (/KONS/.test(t) && /ÖNER[İI]L[İI]R|REKONS/.test(t)) add('takip', 'Konsültasyon önerilerini ve rekonsültasyon gerekliliğini kontrol et', 'Not');

    // Laboratuvar uyarıları
    const L = labs(pt);
    if (L.HB && L.HB.son < 8) add('acil', `Hb ${String(L.HB.son).replace('.', ',')} — transfüzyon değerlendir (her üniteden sonra Hb, reaksiyon takibi)`, 'Lab', { kons: 'CERRAHI' });
    else if (L.HB && L.HB.son < 9 && L.HB.n > 1 && L.HB.son < L.HB.ilk) add('takip', `Hb düşüyor (${L.HB.ilk} → ${L.HB.son})`, 'Lab');
    const ca = L.DCA ? L.DCA.son : (L.CA ? L.CA.son : null);
    if (ca !== null && ca < 7) add('acil', `Ca ${ca} — IV kalsiyum glukonat (EKG monitörü), dahiliyeye danış`, 'Lab', { kons: 'TIROIDEKTOMI' });
    else if (ca !== null && ca < 8 && /T[İI]RO[İI]D|PARAT/.test(t)) add('bugun', `Ca ${ca} — oral kalsiyum + kalsitriol, günde 1–2 kez Ca, gerekirse Mg`, 'Lab', { kons: 'TIROIDEKTOMI' });
    if (L.K && L.K.son < 3.5) add('acil', `K ${L.K.son} — replasman`, 'Lab');
    if (L.MG && L.MG.son < 1.6) add('bugun', `Mg ${L.MG.son} — replasman`, 'Lab');
    if (L.ALB && L.ALB.son < 30) add('takip', `Albümin ${L.ALB.son} — beslenme/diyetisyen desteği`, 'Lab');
    if (L.CRP && L.CRP.n > 1) add('takip', `CRP ${L.CRP.ilk} → ${L.CRP.son} (${L.CRP.son < L.CRP.ilk ? 'geriliyor' : 'artıyor'})`, 'Lab');
    if (L.PLT && L.PLT.son > 700) add('takip', `Trombositoz (PLT ${L.PLT.son}) — dahiliye önerisi/DMAH profilaksisi`, 'Lab');
    if (L.INR && L.INR.son >= 3) add('dikkat', `INR ${L.INR.son} — kanama riski, kardiyoloji hedefi kontrol`, 'Lab');

    // Duruma göre genel
    if (st === 'PREOP') {
      add('takip', 'Preop kontrol: onam, anestezi formu/önerileri, hepatit-HIV serolojisi dosyada', 'Klinik işleyiş');
      add('takip', 'Gece 00:00’dan sonra oral stop; antihipertansifler sabah az suyla', 'Klinik işleyiş');
      if (pt.age && parseInt(pt.age, 10) < 18) add('bugun', 'Çocuk hasta: onamda anne ve baba imzası', 'Klinik işleyiş');
      if (!pt.asa && !/ASA\s*\d/.test(t)) add('acil', 'ASA onayı görünmüyor — anestezi değerlendirmesini kontrol et', 'Klinik işleyiş');
      if (/YEN[İI]LE\s*NECEK/.test(t)) add('acil', 'ASA/kan tetkikleri yenilenecek — sonucu ameliyattan önce kontrol et', 'Ameliyat listesi');
      else if (/YEN[İI]LEND[İI]/.test(t)) add('takip', 'ASA/kan tetkikleri yenilendi — sonuçlar dosyada mı kontrol et', 'Ameliyat listesi');
      if (/ASA\s*-?\s*3|YB[ÜU]/.test(t) || pt.ybu) add('bugun', 'Postop YBÜ yatağı ayarlansın', 'Anestezi');
    }
    if (st === 'POSTOP' && day === 0) add('bugun', 'Servise gelince karşıla; orderları ve ameliyat notunu kontrol et', 'Klinik işleyiş');
    if (st === 'POSTOP' && day === 1) add('takip', 'Postop 1. gün pansumanı ameliyat kıdemlisi gözetiminde; bulgular kontrol kartına', 'Klinik işleyiş');

    const order = { acil: 0, bugun: 1, kons: 2, dikkat: 3, takip: 4, taburcu: 5 };
    items.sort((a, b) => order[a.tur] - order[b.tur]);
    return items;
  }

  // ── Preop listesi hastası (ameliyat listesinden gelen) ─────────────
  function forPreop(p) {
    const pt = { name: p.name, age: p.age, status: 'PREOP', aml: p.op, tani: p.tani, ozgecmis: '', hasta_notu: p.not, muayene: p.muayene, asa: p.asa, ybu: p.ybu, hbsag: p.hbsag };
    return forServis(pt);
  }

  function summaryLabs(pt) {
    const L = labs(pt);
    return ['HB', 'WBC', 'CRP', 'PLT', 'ALB', 'DCA', 'CA', 'K', 'INR'].filter(k => L[k]).map(k => L[k].ad + ' ' + String(L[k].son).replace('.', ',')).join(' · ');
  }

  window.KBBOneri = { forServis, forPreop, labs, summaryLabs, matchProtocols, protocols: P, datedItems, konsSections, konsItems };
})();
