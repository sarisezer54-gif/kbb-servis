// ── Firebase REST ────────────────────────────────────────────
function fbGet(path=''){return window.kbbDatabase.read(path);}
function fbPut(path,value){return window.kbbDatabase.write(path,value);}

// ── Order / Task builders ────────────────────────────────────
const RUT=["Zygosis/Ulcezol/Progas 1x1","Lamelat 1x1","Ketavel/Metadem 2x1","İlksef/Cezol 1x2","Devasid/Sulcid 3x1","İzotonik 100ml 5x1"];
const CKD=["İlksef 1x1","Pirofen 3x1"];
const LRJ=["Sulcid 3x2","Mucinac 3x1","Flagyl 3x1","Dengeli 2x1","İlksef 1x2","Ketavel 2x1","Lamelat 1x1","Ulcezol 1x1","Serum 4x1"];
function bldOrders(p){
  const pre=[],ex=[];let post;
  if(p.totallarenj)return{pre,post:[...LRJ],ex};
  const kid=p.age!==null&&p.age<=12;
  const op=(p.op||'').toLowerCase();
  const isVT=op.includes('vt')||op.includes('ventilasyon tüp')||op.includes('miringotomi');
  if(kid){
    post=[...CKD];
    if(p.tonsil)ex.push("Gasvin 1x1");
    if(p.kulak||isVT)ex.push("Zaridinex 3x5");
    return{pre,post,ex};
  }
  post=[...RUT];
  if(p.osas){pre.push("Lamelat 1x1");ex.push("Ramadex 100mg 1x1","Dengeli 1x1","Polgyl/Flagyl 3x1");}
  if(p.tonsil)ex.push("Gasvin");
  if(p.fess)post=post.map(x=>x.includes("Metadem")?"Paracerol 2x1":x);
  if(p.boyun){ex.push("Flagyl 3x1");ex.push("2 Ünite Eritrosit Süspansiyonu");}
  if(p.acik)ex.push("Cipropol 2x1");
  if(p.kulak||isVT)ex.push("Zaridinex 3x5 (aynı gün)");
  if(p.tiroid||p.paratiroid)ex.push("Qalyviz 0.5mg 2x1","Calcimax 1x1");
  if(p.tiroid&&p.benign)ex.push("Levotiron 1x1");
  return{pre,post,ex};
}
function bldOnam(p){
  const o=[];
  const op=(p.op||'').toLowerCase();

  // VT / Miringotomi — önce kontrol et, TP'den önce
  const isVT=op.includes('vt')||op.includes('ventilasyon')||op.includes('miringotomi');
  const isTP=op.includes('timpanoplasti')||op.includes('tm ')||op.includes(' tp')||op.includes('icwtm')||op.includes('mastoid');

  if(isVT&&!isTP)
    o.push("Miringotomi/VT onamı");
  if(isTP)
    o.push("Timpanoplasti/Mastoidektomi onamı");
  if(isVT&&isTP){
    o.push("Miringotomi/VT onamı");
  }

  // Açık teknik — sadece açık teknik onamı, alt konka, kostal
  if(p.acik||op.includes('açık teknik')){
    o.push("Açık teknik septoplasti onamı","Alt konka onamı","Kostal kıkırdak greft onamı");
  } else if(op.includes('srp')||op.includes('septorinooplasti')||op.includes('rinoplasti')){
    o.push("SRP onamı","Alt konka onamı","Kostal kıkırdak greft onamı");
  }

  // DSR
  if(p.lavaj||op.includes('dsr'))
    o.push("Septum onamı","Alt konka onamı","DSR onamı");

  // Standart septoplasti (açık teknik veya SRP değilse)
  if((p.rinomano||op.includes('septoplasti')||op.includes('konka rf')||op.includes('okb'))
    &&!p.acik&&!op.includes('srp')&&!op.includes('rinoplasti')&&!op.includes('dsr'))
    o.push("Septum onamı","Alt konka onamı");

  // FESS
  if(p.fess||op.includes('fess'))
    o.push("Septum onamı","Alt konka onamı","Sinüs cerrahisi onamı","Caldwell-Luc onamı");

  // Tonsil / Adenoid
  if(op.includes('adenotonsillektomi')||op.includes('adenotonsillotomi'))
    o.push("Adenotonsillektomi onamı");
  else if(p.tonsil||op.includes('tonsillektomi'))
    o.push("Tonsillektomi onamı");
  if(op.includes('adenoidektomi')&&!op.includes('tonsil'))
    o.push("Adenoidektomi onamı");

  // OSAS
  if(p.osas||op.includes('uyku cerrahisi'))
    o.push("Uyku cerrahisi onamı","Septum onamı","Alt konka onamı","Adenoidektomi onamı","Tonsillektomi onamı");

  // DL-BX
  if(op.includes('dl')||op.includes('direkt larengoskopi'))
    o.push("DL-BX onamı","Trakeotomi onamı");

  // Tiroid / Paratiroid
  if(p.tiroid||op.includes('tiroid'))
    o.push("Tiroid onamı","Paratiroid onamı","Trakeotomi onamı","Boyun diseksiyonu onamı");
  if(p.paratiroid||op.includes('paratiroid'))
    o.push("Paratiroid onamı","Tiroid onamı","Trakeotomi onamı","Boyun diseksiyonu onamı");

  // Boyun diseksiyonu
  if(p.boyun||op.includes('boyun dis')||op.includes('diseksiyon'))
    o.push("Boyun diseksiyonu onamı","Trakeotomi onamı");

  // Total Larenjektomi
  if(p.totallarenj||op.includes('larenjektomi'))
    o.push("Trakeotomi onamı","Trakeostomi onamı","Larenjektomi onamı","Tiroid onamı","Paratiroid onamı","Flep onamı");

  // Parotidektomi
  if(op.includes('parotid'))
    o.push("Parotidektomi onamı");

  return [...new Set(o)];
}

function bldTasks(p){
  const t=["Yatış"];
  if(p.kayit)t.push("Kayıt");
  if(p.yfodyo)t.push("Yüksek Frekans Odyometri");
  if(p.muller)t.push("Müller Manevrası");
  // Fotoğraf: açık teknik her zaman, diğerleri fotograf flag ise
  if(p.fotograf||p.acik)t.push("Fotoğraf");
  // Rinomanometri: septoplasti, SRP, OKB — açık teknik, FESS, DSR, boyun hariç
  const op=(p.op||'').toLowerCase();
  const hasOKB=op.includes('okb');
  const isSeptOrSRP=p.rinomano
    &&!p.acik&&!p.fess&&!p.lavaj&&!p.boyun
    &&!p.tiroid&&!p.paratiroid&&!p.totallarenj
    &&!op.includes('dsr')&&!op.includes('fess');
  if(isSeptOrSRP||hasOKB)t.push("Rinomanometri");
  if(p.lavaj)t.push("Lavaj Testi");
  if(p.kulak&&p.side)t.push("Saç Tıraşı ("+p.side+")");
  if(p.isaret&&p.side)t.push("Preop İşaret ("+p.side+")");
  t.push("Ameliyat İsteği");
  t.push("Sabah Epikriz");
  t.push("Sabah Order");
  return t;
}
function drCls(dr){if(!dr)return"other";const m={"FÖ":"FÖ","FO":"FÖ","SÇ":"SÇ","SC":"SÇ","SG":"SG","HEÖ":"HEÖ","HEO":"HEÖ","SŞE":"SŞE","SSE":"SŞE","EK":"EK","RG":"RG","HB":"HB","GKÇ":"GKÇ","GKC":"GKÇ","MSG":"MSG"};return m[dr]||"other";}
function esc(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

// ── Base patient data ─────────────────────────────────────────
const PROTOCOLS={};
PROTOCOLS["septoplasti"]=`SEPTOPLASTİ VE KONKA CERRAHİSİ
Preoperatif
-Anamnez:
•

Nazal obstrüksiyon semptomları, süresi, daha önce geçirilmiş travma veya ameliyat hikayesi, este.k kaygı olup olmadığı,
alerjik semptomları var mı, alerji ilacı kullanım öyküsü var mı detaylıca sorgulanır.

-Muayene:
•
•

Anterior rinoskopi ile septum deviasyonunun derecesi ve .pi (kıkırdak/kemik), konka hipertroﬁsi (hangi konka, derecesi),
mukozal ödem açısından muayene edilir.
Burun Jkanıklığı olan her hastaya mutlaka nazal endoskopide yapılmalıdır (adenoid vejetasyon,nazal polip,antrokoanal
polip vb. patolojiler açısından )

-Tetkikler:
•
•

Anestezi hazırlığı
Paranazal BT

-Hasta Bilgilendirme ve Onam:
•
•
•

Hastaya ameliyat öncesinde yapılacak işlem hakkında detaylı bilgi verilir. AmeliyaJn nazal obstrüksiyonu gidermek için
yapıldığı, este.k olarak hiçbir değişiklik olmayacağı hastaya anlaJlır.
Ameliyat sonrasında gelişebilecek olası komplikasyonlar (burun Jkanıklığı (en sık komplikasyonu), septal perforasyon,
kanama, nazal sineşi, hissizlik) anlaşılır bir dille hastaya anlaJlır.
Onam formunu okuduktan sonra imzalaması istenir.

İntraoperaof
-Genel ru.nler:
•
•
•
•

Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı
sorulur.
Hastanın dosyasında muayene kağıdına bakılır ve endikasyon tekrar onaylanır.
Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masada
hastanın başı ortada olacak şekilde konumlandırılır.
An.biyo.k proﬁlaksisi uygun dozda yapılır. (Erişkin: 2 gr sefazol).

-Ekipman ve sarf malzemeleri:
•
•

Septoplas. se., bipolar koter (konka kuyruğunu küçültmek ve gerekirse kanama kontrolü amacıyla), Radyofrekans cihazı
(konka müdahalesi ve nazal mukoza müdahalesi amacıyla)
Vıcryl veya Rapid vıcryl sütur (genellikle 3/0 yuvarlak tercih edilir), doyle tampon, furasin pomad

-Ameliyat Teknik:
•

İnsizyon (genellikle deviasyon taraundan hemitransﬁksiyon yapılır), konka redüksiyonu yöntemi
(lateralizasyon,radyofrekans, koterizasyon), İnsizyonun süture edilmesi,transseptal sütur aJlması, doyle tampon
yerleş.rilmesi, bıyık (mustache) tampon hazırlanması

Postoperatif
-Servise Kabul:
•
•
•
•
•

Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
Servise geldikten sonra 3 saat oral stop takip edilir.
3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise
yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır.

-Postopera.f order:
•
•
•
•
•

AB (Ampisilin+sülbaktam) IV, 4X1
Analjezik (parasetamol ya da dexketoprofen ) IV, 2x1
Burun yıkama (saat başı, her iki burun deliğine)
An.histaminik (Feniramin) IV, 1x1
PPI (Progas) IV, 1X1

-Taburculuk reçetesi:
•
•

Oral an.biyo.k (Cempes 1x1)
Analjezik (parol ya da dolorex 2x1)

•
•
•
•
•

An.histaminik (Bilaxten 1x1)
Nazal dekonjestan (ılıadın 2x1) (5 gün)
PPI (Esom 1x1)
Nazal steroid (nazoster 2x1)
Burun yıkama (Nasatol veya Nazorinse saat başı, her iki burun deliğine)

-Hastaya öneriler ve Kontrol tarihleri:
•
•
•
•

Burun temizliği için saatlik nazal yıkama kullanımı, aşırı ﬁziksel ak.viteden kaçınma, kanamayı arCrabileceği için yüze
sıcak su temasından kaçınma önerilir.
1. Ha~a kontrolünde doyle tampon alınır.
Tampon alındıktan 2 gün sonra hasta septal hematom açısından kontrole çağrılır.
1.ay kontrol muayenesine çağrılır.

2.`;
PROTOCOLS["acik_teknik"]=`AÇIK TEKNİK SEPTOPLASTİ
Preoperatif
-Anamnez:
•

Hastanın burun Jkanıklığının süresi, burun travması ve geçirilmiş nazal cerrahi öyküsü olup olmadığı, este.k kaygısı var
mı detaylıca sorgulanır.

-Muayene:
•
•

Septum deviasyonunun .pi (özellikle kaudal ve yüksek deviasyonlar) ve nazal valv darlığı endikasyon oluşturur.
Preop siyah perde önünde hastanın fotoğraunın çekilmesi medikolegal açıdan önem arz etmektedir.

-Tetkikler:
•
•

Anestezi hazırlığı
Paranazal BT

-Hasta Bilgilendirme ve Onam:
•
•
•

Hastaya ameliyat öncesinde yapılacak işlem hakkında detaylı bilgi verilir. AmeliyaJn asıl amacının nazal obstrüksiyonu
gidermek olduğu hastaya anlaJlır.
Ameliyat sonrasında gelişebilecek olası komplikasyonlar (burun Jkanıklığı,septal perforasyon, kanama, nazal sineşi,
hissizlik,nazal valv darlığı, .p desteğinde zayıﬂık) anlaşılır bir dille hastaya anlaJlır.
Onam formunu okuduktan sonra imzalaması istenir.

İntraoperaof
-Genel ru.nler:
•
•
•
•

Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı
sorulur.
Hastanın dosyasındaki muayene kağıdına bakılır ve endikasyon tekrar onaylanır.
Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masada
hastanın başı ortada olacak şekilde konumlandırılır.
An.biyo.k proﬁlaksisi uygun dozda yapılır. (Erişkin: 2 gr sefazol).

-Ekipman ve sarf malzemeleri:
•
•

Rinoplas. se., bipolar koter (konka kuyruğunu küçültmek ve gerekirse kanama kontrolü amacıyla), Radyofrekans cihazı
(konka müdahalesi ve nazal mukoza müdahalesi amacıyla)
Termal veya alüminyun splint, doyle tampon, furasin pomad,sütur materyalleri Pds (genelde 5/0 yuvarlak), vıcryl, rapid
vıcryl (genellikle cille 6/0 keskin, mukozada 5/0 yuvarlak) , este.k burun bandı veya strip

-Ameliyat Teknik:
•
•

Eksternal insizyon (v /ters v), septum kıkırdağına ulaşma, deviasyonun düzel.lmesi (kıkırdak rezeksiyonu, dikişler,
gre~ler)
İnsizyonun süture edilmesi, doyle tampon yerleş.rilmesi, este.k burun bandı ile eksternal bandajlama, splint (termal
veya alüminyum), bıyık (mustache) tampon hazırlanması

Postoperatif
-Servise Kabul:
•
•
•
•
•

Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
Servise geldikten sonra 3 saat oral stop takip edilir.
3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise
yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır.

-Postopera.f order:
•
•
•
•

AB (Ampisilin+sülbaktam) IV, 4X1
Analjezik (parasetamol ya da dexketoprofen) IV, 2x1
Burun yıkama (saat başı, her iki burun deliğine)
An.histaminik (Feniramin) IV, 1x1

•

PPI (Progas) IV, 1X1

-Taburculuk reçetesi:
•
•

Oral an.biyo.k (Cempes 1x1)
Analjezik (parol ya da dolorex 2x1)

•
•
•
•
•
•

An.histaminik (Bilaxten 1x1)
Nazal dekonjestan (ılıadın 2x1) (5 gün)
PPI (Esom 1x1)
Nazal steroid (nazoster 2x1)
Topikal ab (thiociline 2x1)
Burun yıkama (Nasatol veya Nazorinse saat başı, her iki burun deliğine)

-Hastaya öneriler ve Kontrol tarihleri:
•
•
•
•

•

Burun temizliği için saatlik nazal yıkama, aşırı ﬁziksel ak.viteden kaçınma, masaj uygulaması, kanamayı arCrabileceği
için yüze sıcak su temasından kaçınma önerilir.
1. Ha~a kontrolünde doyle tampon alınır.
Tampon alındıktan 2 gün sonra hasta septal hematom açısından kontrole çağrılır.
2.hafta kontrolünde splint çıkarılır, mevcut ödem durumuna göre yeniden steril burun bandı ile eksternal bandajlama
yapılır.Duruma göre 3-5 gün sonra kontrole gelmesi söylenir.Geldiğinde ödem gerilemişse eksternal bandajlama
yapılmaz.
1-3-6-12.ay kontrol muayenesine çağrılır. Her gelişinde siyah perde önünde fotoğrau çekilerek klinik arşivine konur.

3.`;
PROTOCOLS["fess"]=`FONKSİYONEL ENDOSKOPİK SİNÜS CERRAHİSİ
Preoperatif
-Anamnez:
•

Hastanın burun Jkanıklığı, sinüzit semptomları (yüz ağrısı, basınç hissi, pürülan akınJ), koku alma bozukluğu, daha
önce geçirilmiş sinüzit atakları ve medikal tedavi öyküsü (prednol tedavisi aldıysa en son ne zaman almış sorgulanır),
sinüzit orbital komplikasyon bulguları (göz kapağında ödem, eritem, görme keskinliğinde azalma, göz hareketlerinde
kısıtlılık, egzo~almi) olup olmadığı detaylıca sorgulanır.

-Muayene:
•

Nazal endoskopi ile mukozal durum, polip varlığı, septum deviyasyonu olup olmadığı değerlendirilir.

-Tetkikler:
•
•
•

Anestezi hazırlığı
Paranazal BT
Kontrastlı Yüz MR (tek taraﬂı polipoid lezyon varlığında)

-Hasta Bilgilendirme ve Onam:
•
•
•

Hastaya ameliyat öncesinde yapılacak işlem hakkında detaylı bilgi verilir. AmeliyaJn polipleri temizlemek ve nazal
obstrüksiyonu gidermek için yapıldığı hastaya anlaJlır.
Ameliyat sonrasında gelişebilecek olası komplikasyonlar (orbital hematom, menenjit, koku alma bozukluğu, kanama) ve
nazal poliplerin ameliyat sonrasında nüks etme ih.mali anlaşılır bir dille hastaya anlaJlır.
Onam formunu okuduktan sonra imzalaması istenir.

İntraoperaof
-Genel ru.nler:
•
•
•
•

Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı
sorulur.Taraf işare. kontrol edilir.
Hastanın dosyasındaki muayene kağıdına bakılır ve endikasyon tekrar onaylanır.
Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masa
belden ﬂeksiyona alınarak uygun pozisyon verilir.
An.biyo.k proﬁlaksisi uygun dozda yapılır. (<20 kg: 500 mg, 20-40 kg: 1 gr, >40 kg: 2 gr sefazol)

-Ekipman ve sarf malzemeleri:
•
•

Endoskop (0 derece ve gerekli durumlarda 30,45,70 derece), Fess se., bipolar koter, shaver cihazı, navigasyon sistemi
(genellikle revizyon vakalarda kullanılır)
Spongostan, Merosel tampon

-Ameliyat Teknik:
•
•

Patoloji olan sinüslerin açılması (etmoid, maksiller, frontal, sfenoid), nazal kavite polip temizliği,antrokoanal polipse kitle
çıkarıldıktan sonra kaynaklandığı maksiller sinüsün temizlenmesi
Kanama kontrolünün ardından spongostan ve gerekli durumlarda merosel tampon yerleş.rilmesi, bıyık (mustache)
tampon hazırlanması

Postoperatif

-Servise Kabul:
•
•
•
•
•

Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
Servise geldikten sonra 3 saat oral stop takip edilir.
3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise
yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır.

-Postopera.f order:
•
•
•
•

AB (Ampisilin+sülbaktam) IV, 4X1
Analjezik (parasetamol) IV, 2x1 (!!! Nazal polip vakakarında NSAİ kanamayı arCrma olasılığı nedeniyle tercih edilmez)
Burun yıkama (saat başı, her iki burun deliğine)
An.histaminik (Feniramin) IV, 1x1

•

PPI (Progas) IV, 1X1

-Taburculuk reçetesi:
•
•

Oral an.biyo.k (Cempes 1x1)
Analjezik (parol 2x1)

•
•
•
•
•

An.histaminik (Bilaxten 1x1)
Nazal dekonjestan (ılıadın 2x1) (5 gün)
PPI (Esom 1x1)
Nazal steroid (nazoster 2x1)
Burun yıkama (Nasatol veya Nazorinse saat başı, her iki burun deliğine)

-Hastaya öneriler ve Kontrol tarihleri:
•
•
•
•
•

Burun temizliği için saatlik nazal yıkama, aşırı ﬁziksel ak.viteden kaçınma, kanamayı arCrabileceği için yüze sıcak su
temasından kaçınma önerilir.En az 1 ay burun yıkaması önerilir.
1. Ha~a kontrolünde varsa doyle tampon alınır.
Tampon alındıktan 2 gün sonra hasta septal hematom açısından kontrole çağrılır.
Patoloji sonucunu takip etmesi söylenir.
1.ay kontrol muayenesine çağrılır, nazal polip vakalarında nazal steroid tedavisine 3 ay devam etmesi önerilir.

4.`;
PROTOCOLS["srp"]=`SEPTORİNOPLASTİ
Preoperatif
-Anamnez:
•

Hastanın burun Jkanıklığının süresi, nazal travma ve geçirilmiş nazal cerrahi öyküsü olup olmadığı, este.k kaygısı var mı
detaylıca sorgulanır.

-Muayene:
•
•

Septum deviasyonunun .pi (özellikle kaudal ve yüksek deviasyonlar), nazal valv darlığı,konka hipertroﬁsi,.p desteği,
nazal hump ve aks muayenesi yapılır.
Preop siyah perde önünde hastanın fotoğraunın çekilmesi medikolegal açıdan önem arz etmektedir.

-Tetkikler:
•
•

Anestezi hazırlığı
Paranazal BT

-Hasta Bilgilendirme ve Onam:
•
•
•

Hastaya ameliyat öncesinde yapılacak işlem hakkında detaylı bilgi verilir. Ameliyat sonrasında %15-20 revizyon
gerekebileceği hastaya anlaJlır.
Ameliyat sonrasında gelişebilecek olası komplikasyonlar (burun Jkanıklığı,septal perforasyon, kanama, nazal sineşi,
hissizlik,nazal valv darlığı, .p desteğinde zayıﬂık,aks varlığı) anlaşılır bir dille hastaya anlaJlır.
Onam formunu okuduktan sonra imzalaması istenir.

İntraoperaof
-Genel ru.nler:
•
•
•
•

Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı
sorulur.
Hastanın dosyasındaki muayene kağıdına bakılır ve endikasyon tekrar onaylanır.
Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Hasta masaya alınır.Masa belden
ﬂeksiyona ge.rilerek cerraha göre uygun pozisyon verilir.
An.biyo.k proﬁlaksisi uygun dozda yapılır. (Erişkin: 2 gr sefazol)

-Ekipman ve sarf malzemeleri:
•
•

Rinoplas. se., bipolar koter (konka kuyruğunu küçültmek ve gerekirse kanama kontrolü amacıyla), Radyofrekans cihazı
(konka müdahalesi ve nazal mukoza müdahalesi amacıyla),Piezo cihazı ve tur
Termal veya alüminyun splint, doyle tampon, furasin pomad,sütur materyalleri Pds (genelde 5/0 yuvarlak), vıcryl, rapid
vıcryl (genellikle cille 6/0 keskin, mukozada 5/0 yuvarlak) , este.k burun bandı veya strip

-Ameliyat Teknik:
•
•

Eksternal insizyon (v /ters v), septum kıkırdağına ulaşma, deviasyonun düzel.lmesi (kıkırdak rezeksiyonu, gre~ler,
dikişler),.pplas. (burun ucunun yeniden şekillendirilmesi)
İnsizyonun süture edilmesi, doyle tampon yerleş.rilmesi, este.k burun bandı ile eksternal bandajlama, splint (termal
veya alüminyum), bıyık (mustache) tampon hazırlanması

Postoperatif
-Servise Kabul:
•
•
•
•
•
•

Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
Servise geldikten sonra 3 saat oral stop takip edilir.
3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
Saat başı soğuk kompres uygulaması önerilir.
Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise
yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır.

-Postopera.f order:
•
•
•
•
•
•
•

AB (Ampisilin+sülbaktam) IV, 4X1
Analjezik (parasetamol ya da dexketoprofen) IV, 2x1
Burun yıkama (saat başı, her iki burun deliğine)
An.histaminik (Feniramin) IV, 1x1
An.ödematöz krem (Hirudoid) (2x1)
Topikal ab (thiociline 2x1)
PPI (Progas) IV, 1X1

-Taburculuk reçetesi:
•
•

Oral an.biyo.k (Cempes 1x1)
Analjezik (parol ya da dolorex 2x1)

•
•
•
•
•
•
•

An.histaminik (Bilaxten 1x1)
Nazal dekonjestan (ılıadın 2x1) (5 gün)
PPI (Esom 1x1)
Nazal steroid (nazoster 2x1)
Topikal ab (thiociline 2x1)
Hirudoid krem (2x1)
Burun yıkama (Nasatol veya Nazorinse saat başı, her iki burun deliğine)

-Hastaya öneriler ve Kontrol tarihleri:
•

•
•
•

•

Burun temizliği için saatlik nazal yıkama, aşırı ﬁziksel ak.viteden kaçınma, masaj uygulaması, en az 10 gün boyunca saat
başı soğuk kompres uygulaması, kanamayı arCrabileceği için yüze sıcak su temasından kaçınma, gözlük kullanmaması
önerilir.
1. Ha~a kontrolünde doyle tampon alınır.
Tampon alındıktan 2 gün sonra hasta septal hematom açısından kontrole çağrılır.
2.hafta kontrolünde splint çıkarılır, mevcut ödem durumuna göre yeniden steril burun bandı ile eksternal bandajlama
yapılır.Duruma göre 3-5 gün sonra kontrole gelmesi söylenir.Geldiğinde ödem gerilemişse eksternal bandajlama
yapılmaz. Ödem mevcutsa yeniden bandajlama yapılarak hasta kontrole çağrılır.
1-3-6-12.ay kontrol muayenesine çağrılır. Her gelişinde siyah perde önünde fotoğrau çekilerek klinik arşivine konur.

5.`;
PROTOCOLS["dsr"]=`DAKRİYOSİSTORİNOSTOMİ

Preoperatif
-Anamnez:
•

Epifora (göz yaşarması) şikaye., enfeksiyon (dakriyosis.t) öyküsü detaylıca sorgulanır.

-Muayene:
•
•

Gözyaşı kanalında obstrüksiyonun yeri ve nedeni, palpasyonla kese bölgesinde hassasiyet veya kitle açısından
değerlendirilir.
Anterior rinoskopi ile septum deviasyonunun varlığı ve derecesi değerlendirilir.

-Tetkikler:
•
•
•
•

Anestezi hazırlığı
Gözyaşı kanalının irrigasyonu (lavaj tes.)
Paranazal BT
Dakriyosistograﬁ (gerekli durumlarda)

-Hasta Bilgilendirme ve Onam:
•
•
•
•

Hastaya ameliyat öncesinde yapılacak işlem hakkında detaylı bilgi verilir. AmeliyaJn amacı (epiforayı gidermek) ve
tekniği hakkında (kanüllü-kanülsüz) hastaya bilgi verilir.
Septum deviyasyonu varsa septoplas. onamıda alınır.
Ameliyat sonrasında gelişebilecek olası komplikasyonlar (enfeksiyon, yetersiz iyileşme,epiforanın devam etmesi,stent
migrasyonu) anlaşılır bir dille hastaya anlaJlır.
Onam formunu okuduktan sonra imzalaması istenir.

İntraoperaof
-Genel ru.nler:
•
•
•
•
•

Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı
sorulur.
Hastanın dosyasında muayene kağıdına bakılır ve endikasyon tekrar onaylanır.
Taraf işare. kontrol edilir.
Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masa
belden ﬂeksiyona ge.rilerek cerraha göre uygun pozisyon verilir.
An.biyo.k proﬁlaksisi uygun dozda yapılır. (>40 kg: 2 gr sefazol)

-Ekipman ve sarf malzemeleri:
•
•

Dsr se., endoskop,shaver, tur, iğne uçlu monopolar koter, Septoplas. se. (gerekli durumlarda),bipolar koter (kanama
kontrolü amacıyla), Radyofrekans cihazı (septal swell body müdahalesi amacıyla)
Spongostan,dekort ampul,silikon stent (gerekli vakalarda), mitomisin (özellikle revizyon vakalarda)

-Ameliyat Teknik:
•

Endoskopik yaklaşımla nazal mukozada ﬂep oluşturma, lakrimal keseye ulaşma, gerekli vakalarda lakrimal keseye stent
yerleş.rilmesi, mitomisin (özellikle revizyon vakalarda 0.5-1 mg/cc 3-7 dk, pedi ile uygulanacak, uygulama sonrası serum
ﬁzyolojik ile bol yıkama), operasyon sahası dekort ile yıkanır.

Postoperatif
-Servise Kabul:
•
•
•
•
•

Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
Servise geldikten sonra 3 saat oral stop takip edilir.
3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise
yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır.

-Postopera.f order:
•
•
•
•
•

AB (Ampisilin+sülbaktam) IV, 4X1
Analjezik (parasetamol ya da dexketoprofen ) IV, 2x1
Burun yıkama (saat başı, her iki burun deliğine)
An.histaminik (Feniramin) IV, 1x1
PPI (Progas) IV, 1X1

-Taburculuk reçetesi:
•
•
•
•
•
•
•

Oral an.biyo.k (Cempes 1x1)
Analjezik (parol ya da dolorex 2x1)
An.histaminik (Bilaxten 1x1)
Nazal dekonjestan (ılıadın 2x1) (5 gün)
PPI (Esom 1x1)
Nazal steroid (nazoster 2x1)
Burun yıkama (Sterimar saat başı, her iki burun deliğine)

-Hastaya öneriler ve Kontrol tarihleri:
•
•
•

Burun temizliği için saatlik nazal yıkama kullanımı, aşırı ﬁziksel ak.viteden kaçınma önerilir.
1. hafta kontrolüne çağrılır. Krutlar kibarca temizlenir.
1.ay ve 2. ay kontrol muayenesi (Stent genellikle 2-3. ayda alınır)

6.`;
PROTOCOLS["timpanoplasti"]=`MİRİNGOPLASTİ, TİMPANOPLASTİ, MASTOİDEKTOMİ
Preoperatif
- Anamnez:
• Kulak akınvsı: En son ne zaman akJğı sorgulanır. Son 3 ayda geçirilen akınJ, gre~ başarısını olumsuz etkilemektedir. Bu
sebeple operasyon için 2-3 aylık kuruluk dönemi istenir. Fakat kolesteatomlu kronik o.tlerde (KOM) tedavi ile akınJ
tamamen geçmeyebilir. Bu durumda operasyon için kulağın kuruması beklenmez. Damla tedavileri ve toz borik
uygulamaları ile akınJ minimalize edilerek operasyon planlanır. 2-3 haftalık ilk medikal tedavi ile sonuç alınamayan
kolesteatomsuz akınJlarda kültür an.biyograma göre medikal tedavi yeniden düzenlenir.
• İşitme azlığı: İşitme, odyometri tes. ile değerlendirilir. Hem operasyon yapılacak kulaktaki işitme, hem de diğer kulaktaki
işitme önemlidir. Operasyon kararı verirken hem işitme hem de muayene bulguları taraf seçiminde oldukça önemlidir.
Eğer bir kulakta kolesteatom varsa olası komplikasyonlara yol açma potansiyeli nedeniyle öncelikle o kulak opere edilir.
Kolesteatom yoksa, her iki kulakta da ister KOM sekeli, ister retraksiyon veya adeziv o.t olsun işitmenin durumuna göre
karar verilir. Muayenesi benzer iki kulaktan işitmesi kötü kulak önce opere edilir. Diğer kulak da opere edilecekse, ilk
operasyondan en az 6-9 ay sonra opere edilir. Yani opere edilen kulak hem işitme hem enfeksiyon yönüyle stabil hale
ge.rilmeden genellikle acil durumlar dışında diğer kulağa geçilmez.
• Baş dönmesi: Kulağı akan her hastada baş dönmesi sorgulanmalıdır. Baş dönmesi tarif eden hasta perilenf ﬁstülü ve
labiren.t gibi KOM komplikasyonları açısından ﬁstül tes. ve temporal BT ile değerlendirilmelidir.
• Yüz felci: KOM’ lu hasta fasiyal paralizi geçirmiş yada başvuru sırasında paralizisi mevcut ise acil cerrahi endikasyonu
vardır. An.biyo.k, lokal tedavi ve steroidli tedaviyi içeren medikal tedavi başlanıp en kısa sürede operasyonu
planlanmalıdır. Ayrıca labirent ﬁstülü gibi diğer temporal komplikasyonlar yönünden uyanık olunmalıdır.
• Kulakla ilgili cerrahi öyküsü: Daha önce kulaktan operasyon geçirip geçirmediği sorulur. Geçirdiyse operasyonla ilgili
ayrınJlı bilgi alınır. Edinebiliyorlarsa epikriz ve ameliyat notu istenir.
• Sistemik hastalıklar: Varlığı sorgulanır. Diyabe.k hastalarda özellikle de kontrol alJnda değilse iyileşme problemleri sık
olmaktadır. Bu durumda hasta endokrin bölümü ile iş birliği içinde diyabe. kontrol alJna alındıktan sonra operasyon
planlanır.
- Muayene:
• Otoskopik ve mikroskopik otolojik muayene yapılır. Buşon varsa tamamen aspire edilir. Zarın tüm kadranları mutlaka
değerlendirilir. Endoskopik kulak kaydı alınır. Kulak çevresinde var olan insizyon skarları (Post aurikuler insizyon, tragal
insizyon, endaural insizyon) varsa kaydedilir.
• Fasiyal sinir fonksiyonu değerlendirilir.
• Baş dönmesi varsa ﬁstül tes. yapılır. Pozi.f ise kamera kaydına alınır.
- Tetkikler:
• Kulak muayenesinde akınJ varsa görüntüleme, ilk başvuruda eğer komplikasyon şüphesi yoksa istenmez, medikal tedavi
verilir. AkınJ geç.kten sonra Temporal BT istenir. Operasyon planlanan tarihten i.baren 6 ay içinde çekilmiş temporal
BT’si var ise yeterli kabul edilir. Eğer ﬁlmi olmasına rağmen KOM’a bağlı bir komplikasyon şüphesi var ise Temporal BT
tekrarlanır.
• Muayenede bariz kolesteatom şüphesi yok ancak dibi izlenemeyen retraksiyon poşları ve epitel migrasyonunda defekt
olan hastalarda temporal BT’de orta kulak ve mastoidde kolesteatom düşündüren yumuşak doku dansitesi varsa
difüzyon MR istenebilir
• Son 3 ayda yapılmış saf ses odyometrisi ve konuşma odyometrisi olmalıdır.
• Baş dönmesi olan hastada ﬁstülden şüpheleniliyorsa VNG ve VHIT istenir.
- Konsültasyonlar:
• Anestezi
• Hastanın diğer hastalıkları ile ilgili branşlara konsültasyonları yapılır.
• Kan sulandırıcı kullanan hastaların ilacı başlayan klinikle konsültasyonu ayrıca önem taşır, kan sulandırıcı ilaçlar kulak
ameliyatlarında cerrahiyi oldukça zorlaşJrabilir.
- Onam Formu: Timpanoplas. ve mastoidektomi onam formu olmadan ASLA cerrahiye başlanmaz.- KYS numarası
- Preopera.f Hasta Bilgilendirmesi:
• Gerekçe:

Timpanoplas. ameliyaJnda temel amaç perfore .mpan membranın kapaJlmasıdır. Zardaki perforasyonun
kapanma başarısı %80- %90 civarında iken, %10-20 ih.mal ile birden çok cerrahiye ih.yaç olabileceği;
o Zarı onarmak için tragustan kullanılan kar.lajın şekil bozukluğuna yol açabileceği ve kulaklık takmakta zorlanma
şikaye. olabileceği;
o İşitmede azalma varsa, bu semptoma yönelik de cerrahi sırasında yapılabilecek bir müdahale varsa bunun
yapılacağı fakat bu müdahale ile her zaman işitmenin daha iyi olmayabileceği, hala daha kötü olabileceği;
düşük bir ih.malle de işitmenin kalıcı olarak tamamen gidebileceği;
o Fasiyal paralizi ih.mali .mpanoplas.ler için düşük ih.malle, kolesteatomlu KOM ve adeziv o.t cerrahilerinde
ise .mpanoplas.ye göre daha yüksek bir ih.malle gerçekleşebileceği;
o Kolesteatomlu KOM larda tegmente defekt varsa, ameliyat sırasında beyin sıvısı gelebileceği ve bunun
onarılması gerekebileceği, menenjit riskinin postopera.f dönemde olabileceği;
o Tek taraﬂı tat kaybı ve kulak çevresinde his kaybının geçici veya kalıcı olarak meydana gelebileceği konusunda
hastalar ayrınJlı olarak bilgilendirilir.
Alterna.ﬂer:
o Eğer ameliyat olmak istemezse kolesteatomsuz kuru kulaklarda sudan korumak önerilir. Adeziv o.t ve
kolesteatomlu KOM larda ileriki dönemde gelişebilecek komplikasyonlar hakkında hastaya bilgi verilir ve
epikrize bu şekilde kaydedilir.
Postopera.f bilinmesi gereken durumlar:
o Kulağa en az 3 ay su kaçırılmaması önerilir.
o 3 ay uçak yolculuğu yapılmaması önerilir.
o Kulaktaki tamponlar nedeniyle 3 ay süreye kadar kulakta uğultu/çınlama hissedilebileceği hakkında bilgi verilir.
Hastanede kalış süresi: Ek hastalıklarla ilgili tedavi gereksinimi yoksa, ameliyalan 1 gece önce; ve ameliyat sonrası
yaJşın uzamasını gerek.recek komplikasyon ya da özel durum olmaması durumunda ameliyalan sonra 1 gece, totalde 2
gece hastanede yaJrılır
o

•

•

•

-Servise Kabul Sonrası:
o Ameliyat öncesi gün saat 00.00’dan sonra oral alımın kesilmesi, sigaranın bırakılması söylenir.
o Endoskopik kulak kaydı alınır.
o Ameliyat olacak kulağın ön tarauna, hastaya bakınca rahatça görülebilecek şekilde taraf işaretlemesi.
o Kulak arkası kabaca iki parmak genişliğindeki kısımdaki saçlar Jraş eXrilir.
o Uçuk kontrolü yapılır. Uçuğu var ise uzmanı bilgilendirilir ve hasta iptal edilir.
o Ak.f hastalık sorgulaması (ÜSYE, ASYE, İYE vs..) yapılır, varsa operasyon ekibi bilgilendirilir ve hasta iptal edilir.
o Bulaşıcı hastalık sorgulaması yapılır:
§ Eğer bulaşıcı bir kan hastalığı var ise operasyon ekibi bilgilendirilir.
§ Hasta opere edilecekse odanın son vakası olarak planlanır.
§ Operasyon sırasında gerekli tedbirlerin alınır: Gözlük takılması, Kalın eldiven giyilmesi, ameliyat
kapısına hastanın bulaşJrıcı durumunu ifade eden bir kağıt asılması.
Perioperaof
- Genel Ru.nler:
• Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı ve
hangi tarau ameliyat edeceği sorulur. İşaretli kulak ile karşılaşJrılır.
• Hastanın dosyasında muayene dosyasına bakılır ve endikasyon verilen kulak tekrar onaylanır.
• Hasta masasının herhangi bir tarafa eğimli olmadığından, düz olduğundan emin olunur. Sağ kulak opere edilecekse baş
sol tara~a, sol kulak opere edilecekse baş sağ tara~a olacak şekilde masaya pozisyon verilir. Hasta masaya alınır. Masada
hasta cerraha mümkün olan en yakın mesafede, kulak aksı yere paralel olacak şekilde hasta konumlandırılır.
• Kulak tarauna göre mikroskop ayarları yapılır, okülerlerin ayarı gözden geçirilir ve hazır hale ge.rilir.
• Hasta entübe edildikten sonra tüp tespi.nin opere olacak taraun tersi yönünde yapılması anesteziden rica edilir.
• Hastaya anestezi ekibi taraundan, IV sefazolin yapılır. (<20 kg: 500 mg, 20-40 kg: 1 gr, >40 kg: 2 gr, Erişkin: 2 gr)
• 20 mg/ml konsantrasyonda lidokain içeren 40 mg jetokainden 1 ampul çekilerek post aurikuler ve tragal bölgede cilt
alJna enjekte edilir.
• Fasiyal monitör kullanılacaksa elektrotlar takılıp monitöringe basılarak monitörizasyon hazır hale ge.rilir. Steril
örtünmeyi takiben prob hastaya dokundurularak s.mülatörün ak.f olup olmadığı kontrol edilir.

•

•
•

Hastanın alJndaki yeşil örtüden çekilerek hasta olabildiğince masanın kenarına doğru çekilir. Opere olacak tara~aki
omuz ayak ucuna doğru çekilir. Baş 45 derece karşı tarafa doğru bakJrılır. Baş karşı omuza doğru haﬁfçe lateral ﬂeksiyon
yapJrılır.
Operasyon sırasında patoloji alındıysa hemşire taraundan steril kaba koyularak dışarı verilir.
Ameliyat sonrası baskılı mastoid sargı yapılır.

- Malzeme:
• Mikroskop, .mpanoplas. se., koter, bipolar, aspirator uçları [(yeşil (2mm.), turuncu (1.4 mm.), sarı (1 mm.)], 1 ampul
rifosin, sargı bezi, ﬂaster, drape (mastoidektomilerde)
• Gerekli olabileceği düşünülen vakalarda pre op olarak protezlerin (PORP, TORP) ve bone semen.n varlığı ve son
kullanma tarihi geçmemiş olması kontrol edilmeli. Cerrah ih.yaç duyarsa masaya açılmalı.
• Kolesteatom hastalarında bone vax odada hazır bulundurulmalı.
Postoperatif
•
•

•

•

•

•

Patoloji alındıysa, patoloji girişi sistem üzerinden yapılır. Hastaya ve yakınlarına patoloji alındığı ve sonucun takip
edilmesi gerek.ği mutlaka haJrlaJlır.
Servise Kabul:
o Operasyon sonrası derlenmeden çıkan hasta durumu stabil ise servise alınır.
o Servise geldikten sonra 3 saat oral stop takip edilir.
o 3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
o Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi,
ardından ise yine refakatçilerinin eşliğinde koridorda yürümesi istenir.
o Hastaya ameliyat sırasında idrar sondası yerleş.rildiyse ve idrar takibi yapılması gerekmiyorsa, hastanın
yürüyüp tuvalet ih.yacını giderebileceğinden emin olunduğunda idrar sondası çıkarılır.
o BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.k (Ondansetron 2*1 ya da metoklopromid 2*1) ilaç IV
olarak uygulanır.
o Hasta kendine geldikten sonra fasyal sinir muayenesi ve weber tes. yapılır.
Postopera.f order:
o Ampisilin+sülbaktam IV, 3 x 50 mg/kg/gün (erişkinlerde 4X1-2 g)
o Dexketoprofen (50mg/2ml) amp IV, 2x1 veya 1x1
o Pantoprozol amp 40mg IV, 1X1
o Feniramin amp 45.5mg/2ml IV, 1X1
Pansuman:
o Postopera.f 1. Gün sabahı sargı açılır. Spanca gelen akınJnın rengi ve miktarına bakılır. Şüpheli perilenf ya da
BOS gelişi varsa operasyon ekibine haber verilir. Postaurikuler hematom, tragal hematom, konkal hematom
açısından değerlendirilir. Hematom bulgusu varsa bir tane sütür açılarak klemp ile açılarak hematom boşalJlır,
penröz diren yerleş.rilir ve dikilir, baskılı mastoid sargı yapılır. Eğer komplikasyon yoksa kulağa sadece spanç
koyularak ﬂaster ile yapışJrılır.
Taburculuk reçetesi:
o Exocine %0.3 damla, 3x3 damla
o Onadron simple %0.1 kulak damlası, 3x3 damla
o Oral an.biyo.k (Ör. Sefdinir 600 mg ﬁlm kaplı tablet (14 tablet), 1x1 tb)
o An.histaminik (Ör. Bilas.n 20 mg 20 tb, 1x1 tb)
o Analjezik (Ör. Diklofenak potasyum 50 mg 20 draje, 1x1 draje)
o Mide koruyucu (Ör. Esomeprazol 40 mg 28 enterik kaplı mikropellet, 1x1 kapsül)
o An.biyo.kli cild pomadı (Ör. Basitrasin + Neomisin sülfat deri pomadı 30 mg, 3x1)
Kontrol:
o Postopera.f 3 ve 7. Gün kontrole çağırılır. Komplikasyonlar açısından değerlendirilir. Weber yapılır. Fasyal sinir
muayenesi yapılır. Baş dönmesi sorgulanır. İnsizyon hatlarında herhangi enfeksiyon, hematoma iyileşme
problem var mı bakılır, pansumanı yapılır. 7. Gün pope tampon çıkarılır. Dış kulak yolu aspire edilmez. Yara
yerinde herhangi bir problem yoksa 7. Gün kontrolünde kulak kapaJlmaz, açık bırakılır. Hasta 14. Gün çağrılır,
spongostanları erimediyse kibarca aspire edilir, eğer temizlenmiyorsa zorlanmaz, bu işlem bir sonraki (bir ya da
iki hafta sonra) kontrolünde yapılır ve zar durumuna bakılır. Eğer varsa silas.k şeritler 3. ya da 4. haftasında

o
o
o

o

alınır. Silas.k şeritleri olan hastalarda postopera.f 2. haftada yapılan spongostan aspirasyon işlemi yapılmayıp
silas.k ﬁlmlerin alınacağı 3. veya 4. haftada bu işlem gerçekleş.rilir.
Postopera.f 1., 3., 6. 12. Ay kontrole çağrılır.
Postopera.f 3., 6., 12. Ay kontrollerinde odyometri ile işitme değerlendirilir.
Timpanoplas. ve ICWTM’de 3. Ay kontrolünde gre~ intakt ise kulağa su kaçması serbest bırakılır. Deniz, havuza
girmek ve uçak yolculuğu serbest bırakılır. Diğer kulağında perforasyon varsa ve operasyon planlanıyorsa 6.
aydaki kontrolunu takiben opere edilen kulak stabilse planlanabilir. CWDTM’lerde ise ömür boyu kulağa su
kaçırılmaması önerilir.
Kontrollerde kulak zarı ve dış kulak yolu enfekte izlenirse operasyon ekibi haberdar edilir. Kültür alınır. 3 haftalık
medikal tedavi verilir (exocin 3*3, onadron 3*3, eau borique 3*3 damla) (Hastanın diyabe. varsa şeker kontrolü
sağlanması elzemdir.) Bu süreçte haftalık olarak kontrole çağrılır. Gre~ henüz yapışmadıysa akınJlar çok kibarca
sarı aspirator ucuyla aspire edilebilir. Gre~ aspire edilmez. 3 haftalık medikal tedavi sonunda enfeksiyon devam
ediyorsa toz boriq uygulaması yapılır. Hasta 3 gün sonra çağrılır. Tozlar aspire edilir ve dış kulak yolu
değerlendirilir. Enfeksiyon geçene kadar 3 günde bir toz boriq uygulamasına devam edilir.

3-`;
PROTOCOLS["tonsillektomi"]=`TONSİLLEKTOMİ
PREOPERATİF
Anamnez:
•Sık tonsillit atakları , peritonsiller apse öyküsü, horlama / uyku apnesi, disfaji, o.t öyküsü, işitme kaybı, malignite şüphesi,
•OSAS daha geçerli bir endikasyon olduğu için aileden apne videosu İSTENECEK veya aile bu konuda sorgulanır. Video veya tanıklı
apne durumu muayene formuna ve sisteme kesinlikle yazılmaldır.
• Kanama diyatezi, kullanılan ilaçlar (özellikle aspirin, NSAİİ, an.koagülanlar, peritonsiller ödem/apse, nazofarenks muayenesi)
•Aile ve sosyoekonomik durum: bakım desteği, erişim, tedavi sonrası izlem durumu.
Kesin Endikasyonlar
•Obstrük.f uyku apne sendromu (OSAS)
• Kanıtlanmış Tonsil malignitesi
• Rekürren/durdurulamayan tonsil kanaması
Rölaof Endikasyonlar
•Rekürren tonsillit: Yılda ≥7 , 2 yıl üst üste yılda ≥5 , 3 yıl üst üste yılda ≥3 … erişkin ≥2
•Peritonsiller abse
•Tekrarlayan akut tonsillit ama kriterleri tam karşılamayan durumlar
•Kronik tonsillit
•Streptokok taşıyıcılığı + komplikasyon (roma.zmal ateş, glomerülonefrit )
•Tonsilloli.yazis
•PFAPA
•Tonsil hipertroﬁsine bağlı yutma bozukluğu, konuşma bozukluğu
Kontrendikasyonlar
•Akut tonsillit / üst solunum yolu enfeksiyonu döneminde
•Kontrolsüz koagülopa.
•3 yaş alJ çocuklarda (kanama/komplikasyon riski ↑)
•Dudak-damak yarığı olanlarda (velofaringeal yetmezlik gelişebilir)
•Anemi veya ciddi sistemik hastalık varlığı (önce düzel.lmeli)
Muayene:
• Tonsil büyüklüğü (örneğin Brodsky skoru), derinlik, asimetri var mı, peritonsiller alanın görünümü
•Baş-boyun muayenesi: boyun lenf nodu durumu, nazofarengeal muayene, adenoid durumu, kulak muayenesi
• OSAS şüphesi varsa mallampa., nsd, tonsil Brodsky skoru, nfxte dolgunluk, epiglot ve vk durumu
Tetkikler:
•Tam kan sayımı, kanama proﬁli (PT, aPTT, trombosit sayısı).
• Polisomnograﬁ OSAS şüphesi varsa(erişkin hasta)
•İşitme değerlendirmesi, özellikle çocukta efüzyonlu o.le
•Boyun USG veya kontrastlı boyun MR, eğer malignite şüphesi, asimetri veya hızlı büyüme varsa. Ancak scc şüphesi varsa bu
eksizyon değil insizyonel/punch bx olmalıdır. Gelen patoloji sonucuna göre tedavi planı yapılır.(tonsillektomi+bd/ ktrt). Ancak
lenfoma şüphesinde eksizyonel bx planlanmalıdır
Konsültasyonlar:
•Anestezi değerlendirmesi
•Hematoloji, eğer koagülopa.ler, düşük trombosit sayısı gibi bulgular var ise.
• İlgili hastalıklarda gerekli brans konsültasyonları
Onam Formu:
•Tonsillektomi onam formu(anne baba)
Preoperatif Hasta Bilgilendirmesi:
•Sıklıkla sık tonsillit geçiren ve apnesi olan çocukların aileleri başvurur. Bunun yanında bu çocuların mümkünse tonsil
skorlamasına ek olarak endoskopik nfx bakısı ile adenoidi değerlendirlimelidir. Kulak muayeneleri ile EOM varlığı
değerlendirlmelidir.İlk muayenede yarık damak dudak, dişlerin durumu, ek hastalıkları değerlendirlmelidir. Bunların hepsi
belgelenmelidir. OSAS daha geçerli bir endikasyon olduğu için aileden tanıklı apne videosu istenebilir veya aile bu konuda
sorgulanır. Video veya tanıklı apne durumu muayene formuna ve sisteme kesinlikle yazılmaldır.
•AmeliyaJn amacı: tekrarlayan tonsillit ataklarının azalması, uyku kalitesinin, yutma fonksiyonlarının iyileş.rilmesi. Anamnezinde
viral enfeksiyon tariﬂeyen hastaların endikasyonu gözden geçirilir. Viral enfeksiyon sayısında azalma olmayabilceği anlaJlmalıdır.

•Operasyon sonrası dönemde ağrı, yutma güçlüğü, sıvı alımı kısıtlaması olabileceği ve buna bağlı hospitalizasyonun artabileceği
anlaJlmaldır. Tonsillektomiye bağlı ciddi sekel bırakıcı durumlar ve ölümle sonuçlanabileceği kesinlikle anlaJlmalıdır. (ölüm
100binde 7). Bu kanamaların cerrah deneyimi ile ilgili olmadığı ve ilk 15 güne kadar her zaman kanayabilceği söylenmelidir.
Çocuğun bu süreçte diyet listesini çıkmasını engelleyecek ve denetleyecek kişinin olup olmadığı sorgulanmalıdır.
•Ailenin sosyokültürel seviyesi değerlendirilmeli, örneğin hasta bakımında, tonsil kanamasında ilk durumu yöne.p
yönetemeyeceği, ihmal edip etmeyeceği gibi öngörülürde bulunulmalıdır. Ayrıca ailenin tonsil kanamsı durumunda araç ile
hastanemize ulaşımları da değerlendirilmelidir.
•Kanama riski ve ne zaman acil başvurulacağı. Kanamada acile başvurması önerilir.
• Servis yaJşı sonrası: vizitlerde aileden ve hastadan hangi operasyonların olacağına emin olunmalı, adenoidektomi ve parasentez
açısından tekrar değerlendirlmelidir.
•Anestezi öncesi açlık durumu, sıvı alımı, ilaç düzenlemesi (varsa an.koagülanlar). Gece 12den sonar oral stop olacağı (en az 6-8
saat) son akşam vizi.nde söylenmeli.
•Ak.f hastalık, an.biyo.k kullanımı sorgulaması (ÜSYE, ASYE, İYE vs..) , , yapılır, varsa operasyon ekibi bilgilendirilir ve hasta iptal
edilir. Uçuk kontrolü yapılır.
•Bulaşıcı hastalık sorgulaması yapılır:
•Eğer bulaşıcı bir kan hastalığı var ise operasyon ekibi bilgilendirilir.
•Hasta opere edilecekse odanın son vakası olarak planlanır.
•Operasyon sırasında gerekli tedbirlerin alınır: Gözlük takılması, Kalın eldiven giyilmesi, ameliyat kapısına hastanın bulaşJrıcı
durumunu ifade eden bir kağıt asılması.
PERİOPERATİF
Genel Ruonler:
• Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı sorulur.
Hastanın dosyasında muayene kağıdına bakılır ve endikasyon tekrar onaylanır. Hasta masasının herhangi bir tarafa eğimli
olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masada hastanın başı ortada olacak şekilde konumlandırılır.
Omuz alJ yüksel. sonrası boyun ekstansiyona alınır.
• Proﬂaksisi: Cezol 30 mg/kg IV (maks 2 g) yada Clindamycin 10 mg/kg IV (maks 900 mg).
Cezol:(<20 kg: 500 mg, 20-40 kg: 1 gr, >40 kg: 2 gr, Erişkin: 2 gr) , 30 dakika içerisinde.
Cerrahi Teknik ve Malzeme:
• Amaç : tonsil ve kapsülünün kaslardan diseke edilmesidir . Rekürren tonsillile kapsül bırakıldığında/rezidü kaldığında
enfeksiyonların sebat edebilceği bilinmelidir. OSAS nedenli yapılıyor ise kapsülün ve tonsilin bir kısmının korunduğu koblatör ile
tonsillotomi yapılabilir.
•Tonsillektomi se.: ağzı açacağı, tonsil kaşığı, alis, 15 bistüri, bistüri sapı, klemp, portegü, kanama durdurucu toz, siper, bipolar
koter, aspirator, coblator
• Pozisyon: Boyun hiperekstansiyonda, ağız açacağı ile ekspojur.
• Adenotonsillektomi materyali patolojiye gönderilmeli ve sisteme girilmelidir.
• Tüpün orta hala ve spiralli olması istenir. Çarşa~an yapılmış omuz yüksel.si yerleş.rilir. Ağız açacağını asmak için siper/tahtakılıç yerleş.rilir. Klar takılır.Sallanan dişlere, yarık damak dudak anomalilerine/operasyonlarına dikkat edilir. Uygun ağız açacağı
ıslaJldıktan sonra dudakların sıkışmasına dikkat edilerek ağız açılır. Palpasyon ile tonsillerde, ofxte, nfxte pulsasyon bakılır. Bu
patolojiler yoksa adenoidektomiye geçilmeden anterior plikaya lokal anestezi yapılır. Eğer adenoidektomi yapılacaksa ofxe ofx ipli
tampon yerleş.rlebilir.
• Ağız açacağı dile baskı yapıp morarJyor ise postop dil ödemini azaltmak için aralıklı açacak gevşe.lmelidir. Gerek.ğinde
kanama durdurucu toz/ loja surgical koyulup, surgical ve pliklardan geçecek şekilde vicryl sütür ile sabitleme yapılabilir .
Konstrüktör kasa yakın işlemler/koterizasyon postop ağrıya bağlı oral alım azlığına ve ateşe neden olabilir. Bu da postop hastane
yaJş süresini uzaJr.
• Hasta uyanırken se.n sterilizasyonu bozulmamalı ve anesteziye tonsil lojunu aspire etmesinden kaçınması söylenir. Airwayden
aspire etmek loju korur. Anestezi aspirasyonu takip edilmeli kan gelirse, kanama kontrolü yapılmalıdır.
• ofx müdahelelerinde tüp ile yakın çalışJğımız için işlemde yanlışlıkla ekstübasyon olabilir. Fokurdama sesi köpürme uyarıcı
olabilir.
• Soğuk bıçak diseksiyon- thermal welding tonsillektomi / Koblatör ile tonsillotomi
Anestezi Yaklaşımı:
•Tüpün ağız açacağına uygunluğu için orta hala ve spiralli olması istenir
•Steroid: Tek doz intraopera.f me.lprednizolon 1mg /kg/gün post-op bulanJ ve ağrıyı azalJr.
POSTOPERATİF

Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, hava yolu ödemi ya da kanamanın olmadığı doğrulanmalı.
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım: İlk gün hastanede kalır, postop hemen- akşam üstü vizi.- akşam vizi.nde
postnazal bakılır. Ertesi gün taburculuk açısından değerlendirilen hastanın tonsil lojunda pıhJ, kanama riski, oral alım azlığı veya
ateşi varsa hastanede kalış süresi gözlem amaçlı uzaJlılır.
Medikal Orderlar / İlaç Dozları:
• Hasta postop sıurda cezol aldığı için o gün an.biyo.k verilmez,
• Parol süsp 4-6 saale bir( 10-15 mg/kg/doz, maks 60 mg/kg/gün)
Erişkinlerde: Parasetamol; gerekliyse contramal 1x1 kısa süreli.
• Gasvin süspansiyon 1x1
•An.biyo.k Tedavisi: Ak.f enfeksiyon yoksa ru.n postopera.f an.biyo.k gerekmez; proﬁlaksi çoğu çalışmada tek doz preop /
intraop ile sınırlı öneriliyor.
•Sıvı alımı: ameliyalan sonra ilk 24 saat sıvı ile başlanır; yumuşak gıdalara geçiş kontrollü yapılır.
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 süsp. (14 mg/kg/g, maks 600 mg).(20 kg alJna 125lik, 20-40 kg arası:250lik)
• Parol süsp 4-6 saale bir( 10-15 mg/kg/doz, maks 60 mg/kg/gün)(hastane orderından)
• Gasvin süspansiyon 1x1(hastane orderından)
• Tonsil diyet listesi verilir. Beslenme önerileri, sıvı-yumuşak diyet, sıcak- par.küllü-sert gıdalardan uzak durmak.
•Kanama riski ve ne zaman acil başvurulacağı. Kanama olduğunda acil servise hızlıca gelinmesi gerek.ği, bu esnada kbb servisine
bilgi vermesi söylenir. Hastanın evinin hastaneye uzaklığı, araç durumları sorgulanmalı.
• Kanama durumunda hastanın kanı aspirasyon riski olduğu anlaJlıp, küçük çocuklarda yan pozisyonda ge.rilmesi söylenir.
Servisimize değil acile başvurması önerilir
Kontrol ve İzlem:
•Primer kanama (ilk 24 saale, %0.2–2).
•Sekonder kanama (5–10. gün, %1–4).
•İlk kontrol: 7. gün ; ağrı, kanama, enfeksiyon belir.leri
• Hastaya 7. Gün . Lojlardaki granülasyon- pıhJ durumu değerlendirilir. Kontrolünde diye.nin devamı önerilir, 7. Gün sonrası
kanamaların sık görüldüğü söylenir.
•Uzun vadeli kontrol: 1. Ay, yara iyileşmesi, ses durumu (velofarengeal yetmezlik?), yutma fonksiyonu.
•Komplikasyonlar: kanama (erken / geç), peritonsiller abse gelişimi, postopera.f ateş, dehidratasyon.
Komplikasyon Riski ve Yöneomi:
•Erken kanama için: gargara-toz gerekirse ameliyathaneye dönülmesi.
•Geç kanama (5-10 gün sonra) durumunda acil değerlendirme.
•Dehidratasyon riski: oral alımı teşvik , hastane yaJşı ve sıvı desteği
TONSİLLEKTOMİ SONRASI KANAMA KONTROLÜ:
1-havayolu kontrolü sağlanır
2-damar yolu açılır
3-hemogram ve koagülasyon tetkikleri istenir
4- hastadan kısa bir anamnez alınarak müdehaleye geçilir
5- Operasyon ekibi hasta hakkında bilgilendirilir.
6-Eğer erişkin hasta ise pıhJların temizlenmesini takiben soğuk gargara, kanama durdurucu toz sıkılarak ya da adrenalinli
tamponlarla takip edilir
7-Ak.f kanama devam ederse ameliyathanede değerlendirilir. Elektrokote.zasyon, sütür ligasyon, surgicel yerleş.rildikten sonra
sütürasyon vb. uygulamalar ameliyathane şartlarında yapılır. Çocuk hastalar genellikle ameliyathanede değerlendirilir ve gerekli
müdahaleler yapılır.
8-Tüm hastalara yeni ameliyat olmuş gibi tonsil diye. başlanır ve hemogram takibi yapılır.

2.`;
PROTOCOLS["adenoidektomi"]=`ADENOİDEKTOMİ
PREOPERATİF
Anamnez:
•Burun Jkanıklığı, kronik ağızdan soluma, horlama, uyku apnesi, sık sinüzit/o.t öyküsü, işitme kaybı.
•Video veya tanıklı apne durumu muayene formuna ve sisteme kesinlikle yazılmaldır.
•İlaç kullanımı (özellikle an.koagülanlar), alerji, kanama diyatezi.
•Aile ve sosyoekonomik durum: bakım desteği, erişim, tedavi sonrası izlem durumu.
Endikasyonları:
•Pürülan adenoidit(4 atak>)
• Solunum yolu obstrüksiyonu, horlama, ağız solunumu, apne
• Sinüs os.umlarinin adenoidle .kanmasi
• Tedaviye dirençli efüzyonlu o.le hasta 4 yaş üstünde ise
Kontrendikasyonları:
• Kanama diyatezi
• Yarik damak, biﬁd uvula, nazal regürjit , hipernazalite: inferior av korunarak yapılabilir?
• Polio epidemileri
Fizik Muayene:
•Endoskopi ile adenoid hipertroﬁsi, sinüzit, nazofarenjit, Adenoid yüzdesi sisteme ve muayene formuna yazılır. Endoskopi
mümkün değilse adenoid graﬁ ile değerlendirilir.
• Kronik ağız solunumu ile adenoid face(long face) gelişir: yüksek platal ark+ dar damak, lateral çapı dar nazal kavite, ince burun,
hipoplas.k maksilla, dişler öne doğru ve dudaklar açık, nazolabial oluk silik olarak görülür
• Ağzı açık yan adenoid graﬁsi
• Tonsil büyüklüğü (örneğin Brodsky skoru)Endikasyon?
•Otoskopi: seröz o..s media bulguları.
•Erişkin hasta ise nfx mr istenebilir. Unilateral seröz o.t , ve seviye 5 lap bakılmalıdır.(nfx ca?)
• Muayenede rosanmmüller fossa kitleleri , orta meadan taşan kitlelere dikkat edilmelidir.
Tetkikler:
• Tam kan sayımı, kanama proﬁli (PT, aPTT, trombosit sayısı).
•İşitme kaybı şüphesi varsa odyometri / .mpanometri, yan graﬁ
• Erişkin hasta nfx mr sonrası bx?
Konsültasyon:
•Anestezi değerlendirmesi
•Hematoloji, eğer koagülopa.ler, düşük trombosit sayısı gibi bulgular var ise.
• İlgili hastalıklarda gerekli brans konsültasyonları
Onam Formu:
•Adenoidektomi onam formu
Perioperaof
Preoperatif Hasta Bilgilendirmesi:
• AmeliyaJn amacı: uyku kalitesinin, EOM ataklarının sıklığının azalacağı söylenmelidir.
•Operasyon sonrası dönemde ağrı, yutma güçlüğü, sıvı alımı kısıtlaması olabileceği, nazal regürjitasyon, hipernazal konuşma,
kronik ağrı yönünde bilgilendirme.
•Kanama riski ve ne zaman acil başvurulacağı. Kanama olduğunda acil servisimize hızlıca gelinmesi gerek.ği, hastanın evinin
hastaneye uzaklığı, araç durumları sorgulanmalı.
• Servis yaJşı sonrası: vizitlerde aileden ve hastadan hangi operasyonların olacağına emin olunmalı, adenoidektomi ve parasentez
açısından tekrar değerlendirilmelidir.
•Anestezi öncesi açlık durumu, sıvı alımı, ilaç düzenlemesi (varsa an.koagülanlar). Gece 12den sonra oral stop olacağı (en az 6-8
saat) son akşam vizi.nde söylenmeli.
•Ak.f hastalık, an.biyo.k kullanımı sorgulaması (ÜSYE, ASYE, İYE vs..) , , yapılır, varsa operasyon ekibi bilgilendirilir ve hasta iptal
edilir. Uçuk kontrolü yapılır.
•Bulaşıcı hastalık sorgulaması yapılır:
•Eğer bulaşıcı bir kan hastalığı var ise operasyon ekibi bilgilendirilir.
•Hasta opere edilecekse odanın son vakası olarak planlanır.

•Operasyon sırasında gerekli tedbirlerin alınır: Gözlük takılması, Kalın eldiven giyilmesi, ameliyat kapısına hastanın bulaşJrıcı
durumunu ifade eden bir kağıt asılması.
Genel Ruonler:
• Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı sorulur.
Hastanın dosyasında muayene kağıdına bakılır ve endikasyon tekrar onaylanır. Hasta masasının herhangi bir tarafa eğimli
olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masada hastanın başı ortada olacak şekilde konumlandırılır
•Hasta ameliyathane öncesi doğrulama (kimlik, operasyon tarau vs.).
• Proﬂaksisi: Cezol 30 mg/kg IV (maks 2 g) yada Clindamycin 10 mg/kg IV (maks 900 mg).
Cezol:(<20 kg: 500 mg, 20-40 kg: 1 gr, >40 kg: 2 gr, Erişkin: 2 gr) , 30 dakika içerisinde.
Cerrahi Teknik ve Malzeme:
• Amaç: Adenoid dokunun rezeke edilmesi. Nfx pasaj açıklığını arCrılması .
•Klasik küret ile adenoidektomi (adenotom).
•Tonsillektomi se.: ağzı açacağı, adenotomlar, klemp, portegü, siper, , aspirator,
• Pozisyon: Boyun hiperekstansiyonda, ağız açacağı ile ekspojur.
• Adenotonsillektomi materyali patolojie gönderilmeden sisteme girilmelidir.
• Tüpün orta hala ve spiralli olması istenir. Çarşa~an yapılmış omuz yüksel.si yerleş.rilir. Ağız açacağını asmak için siper/tahtakılıç yerleş.rilir. Klar takılır. Sre.l örtünme yapılır. Hasta boynu hiperekstansiyona, vücut tredelenburg pozisyonuna alınır.Sallanan
dişlere, yarık damak dudak anomalilerine/operasyonlarına dikkat edilir. Uygun ağız açacağı ıslaJldıktan sonra dudakların
sıkışmasına dikkat edilerek ağız açılır. Ağız açılmıyorsa ek doz esmeron istenebilir. Ağız açılınca ofx muayenesi, damak palpasyonu
ile yarık damak ih.mali olan orta hat damak zayıﬂıklarına dikkat edilir. Palpasyon ile tonsillerde, ofxte, nfxte pulsasyon bakılır.
Eğer adenoidektomi yapılacaksa ofxe ofx ipli tampon yerleş.rilebilir.
• Adenotom yerleş.rilirken uvula korunmalıdır.
• Ağız açacağı dile baskı yapıp morarJyor ise postop dil ödemini azaltmak için aralıklı açacak gevşe.lmelidir.
• Anestezi aspirasyonu takip edilmeli kan gelirse, kanama kontrolü yapılmalıdır.
• Ofx müdahelelerinde tüp ile yakın çalışJğımız için işlemde yanlışlıkla ekstübasyon olabilir. Fokurdama sesi köpürme uyarıcı
olabilir.
• Sıur derece endoskop ile kule kurulmadan göz ile adenoid bakısı yapılarak rezidü adenoid kontrol edilebilir.
Anestezi Yaklaşımı:
•Tüpün ağız açacağına uygunluğu için orta hala ve spiralli olması istenir
•Steroid: Tek doz intraopera.f deksametazon (0.15–0.5 mg/kg IV) post-op bulanJ ve ağrıyı azalJr.
Postoperatif
• Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, hava yolu ödemi ya da kanamanın olmadığı doğrulanmalı.
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, postnazal kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım: İlk gün hastanede kalır, ertesi gün taburculuk açısından değerlendirlen
hastanın postnazal kanaması, oral alım azlığı veya ateşi varsa hastanede kalış süresi gözlem amaçlı uzaJlılır. Uzman doktoru ile
görüştükten sonra postop sıurda taburculuk planlanabilir.
Medikal Orderlar / İlaç Dozları:
• Hasta postop sıurda cezol aldığı için o gün an.biyo.k verilmez,
• Parol süsp 4-6 saale bir( 10-15 mg/kg/doz, maks 60 mg/kg/gün)
•An.biyo.k Tedavisi: Ak.f enfeksiyon yoksa ru.n postopera.f an.biyo.k gerekmez; proﬁlaksi çoğu çalışmada tek doz preop /
intraop ile sınırlı öneriliyor.
•Sıvı alımı: ameliyalan sonra ilk 24 saat sıvı ile başlanır; yumuşak gıdalara geçiş kontrollü yapılır.
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 süsp. (14 mg/kg/g, maks 600 mg).(20 kg alJna 125lik, 20-40 kg arası:250lik)
• Parol süsp 4-6 saale bir( 10-15 mg/kg/doz, maks 60 mg/kg/gün)(hastane orderından)
• Tonsil diyet listesi verilir. Beslenme önerileri, sıvı-yumuşak diyet, sıcak- par.küllü-sert gıdalardan uzak durmak.

•Postopera.f kanama (%0.5–1): Kanama riski ve ne zaman acil başvurulacağı. Kanama olduğunda acil servisimize hızlıca
gelinmesi gerek.ği, hastanın evinin hastaneye uzaklığı, araç durumları sorgulanmalı.
• Kanama durumunda hastanın kanı aspirasyon riski olduğu anlaJlıp, küçük çocuklarda yan pozisyonda ge.rilmesi söylenir.
•Velofarengeal yetmezlik.: Özellikle yarık damak şüpheli çocuklarda dikkatli olunmalı
•Atlantoaksiyel subluksasyon (Grisel sendromu): özellikle Down sendromu olan çocuklarda dikkatli olunmalıdır.

3.`;
PROTOCOLS["osas"]=`HORLAMA / UYKU APNESİ CERRAHİSİ
Preoperatif
Anamnez:
•Horlama süresi, gece nefes durmaları, gündüz uyku hali
,•Kardiyovasküler risk faktörleri (HT, obezite, DM, dislipidemi).
• KOAH, asJm, merdiven çıkmakla yorulma: operasyon tarJşmalı
•İlaç kullanımı (seda.f, alkol, an.koagülanlar).
•Daha önceki cerrahi öykü (tonsillektomi, adenoidektomi, burun cerrahileri).
• PSG yapJrmış mı?, cpap kullanıyor mu?uyum sağlayabilmiş mi?
Fizik Muayene:
•Orofarenks muayenesi: tonsil büyüklüğü(brodsky), uvulada elongasyon, damak uzunluğu (Mallampa. sınıﬂaması), dil kökü
hipertroﬁsi
•Nazal pasaj muayenesi (septum deviasyonu, konka hipertroﬁsi, nfxte dolgunluk).
•Endoskopik üst hava yolu muayenesi (epiglot patolojisi, kord kitle- hareke.), mikrogna.- kısa kalın boyun,
Preoperatif Hasta Bilgilendirmesi:
• Amaç : uyku kalitesinin yüksel.lmesi, gündüz uykululuk halinin azalJlması, gelişebiclek kvh riskleri azaltma
•Operasyon sonrası dönemde ağrı, yutma güçlüğü, sıvı alımı kısıtlaması olabileceği ve buna bağlı servis yaJş süresinin
uzayabileceği, velum yetmezliğine bağlı nazal regürjitasyon, nazone konuşma olabileceği, hayaJ tehdit eden tonsil kanamaları
anlaJlmalıdır
•Kanama riski ve ne zaman acil başvurulacağı. Kanama olduğunda acil servisimize hızlıca gelinmesi gerek.ği, hastanın evinin
hastaneye uzaklığı, araç durumları sorgulanmalı.
• Şikayetlerinin tekrardan sebat edebileceği bildirilmeli
Tetkikler:
•Polisomnograﬁ (AHİ 5-15:haﬁf, 15-30: orta, 30+:ağır). Gece boyunca ortalama ve en düşük oksijen saturasyonları, apnenin
santral paterni var mı?
•Hemogram, biyokimya, koagülasyon.
•An.koagülan kesilmesi.
• Gerekliyse paranazal bt
Konsültasyon:
•Anestezi, Kardiyoloji?, göğüs hastalıkları?
• İlgili hastalıklarda gerekli brans konsültasyonları
Perioperaof
•Anestezi: Genel anestezi, orotrakeal entübasyon.
•Anestezi öncesi açlık durumu, sıvı alımı, ilaç düzenlemesi (varsa an.koagülanlar). Gece 12den sonar oral stop olacağı (en az 6-8
saat) son akşam vizi.nde söylenmeli.
•Uçuk kontrolü yapılır. Uçuğu var ise uzmanı bilgilendirilir ve hasta iptal edilir.
•Ak.f hastalık sorgulaması (ÜSYE, ASYE, İYE vs..) yapılır, varsa operasyon ekibi bilgilendirilir ve hasta iptal edilir.
•Bulaşıcı hastalık sorgulaması yapılır:
•Eğer bulaşıcı bir kan hastalığı var ise operasyon ekibi bilgilendirilir.
•Hasta opere edilecekse odanın son vakası olarak planlanır.
• Preop akşam müller kaydı alınır, an.histaminik ve nazal yıkama yapJrlır
• Ameliyat öncesi sedasyon alJnda bis yardımı ile uyku endoskopisi yapılır. Endoskopi kayıt alJna alınıp obstrüksüyon seviyesi
velum? Dil kökü? Epiglot patolojisi bakılır. Darlığın .pine bakılır sﬁnkter? Anteroposterior? Mediolateral?. Cerrahi bu
parametrelere göre belirlenir
Genel Ruonler:
• Hasta odaya alınırken bilekliğine ve dosyasına bakılır. Dosya ve hasta eşleşmesi doğru ise hastaya ne ameliyaJ olacağı sorulur.
Hastanın dosyasında muayene kağıdına bakılır ve endikasyon tekrar onaylanır. Hasta masasının herhangi bir tarafa eğimli
olmadığından, düz olduğundan emin olunur. Hasta masaya alınır. Masada hastanın başı ortada olacak şekilde konumlandırılır
• Proﬂaksisi: Cezol 30 mg/kg IV (maks 2 g) yada Clindamycin 10 mg/kg IV (maks 900 mg).
Cezol:(<20 kg: 500 mg, 20-40 kg: 1 gr, >40 kg: 2 gr, Erişkin: 2 gr) , 30 dakika içerisinde.
Cerrahi Seçenekler:
•Tonsillektomi, anterior platoplas. thermal welding ile yapılır.
•Malzeme:, Coblator, thermal welding, bipolar, unipolar, tonsillektomi se.
• Sﬁnkter palatoplas., anterior palatoplas.

• Uvulektomi, dil kökü rf
•Nazal cerrahiler: Septoplas., konka cerrahisi.
Anestezi Yaklaşımı:
•Tüpün ağız açacağına uygunluğu için orta hala olması istenir
•Steroid: Tek doz intraopera.f me.lprednizolon 1mg/kg/gün post-op bulanJ, ödem ve ağrıyı azalJr.
Postoperatif
• Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, hava yolu ödemi ya da kanamanın olmadığı doğrulanmalı.
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse orali rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım: İlk gün hastanede kalır, ertesi gün taburculuk açısından değerlendirlen
hastanın postnazal kanama , kanama riski, oral alım azlığı veya ateşi varsa hastanede kalış süresi gözlem amaçlı uzaJlılır.
Medikal Orderlar / İlaç Dozları:
• Devasid 200 mg/kg/gün (devasid 4x1)
• Flagyl 30mg/kg/g ( 3x500)
• Parol iv ( 10-15 mg/kg/doz, maks 60 mg/kg/gün)(2x1)
• Contramal 1x1
• Zygosis 1x1
• feniramin1x1
•1000 cc sf 1x1
•Sıvı alımı: ameliyalan sonra ilk 24 saat sıvı ile başlanır; yumuşak gıdalara geçiş kontrollü yapılır.
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 süsp. (14 mg/kg/g, maks 600 mg).(cempes 250 mg 1x2 )
• Flagyl 250 mg 3x1
• Parol süsp 4-6 saale bir( 10-15 mg/kg/doz, maks 60 mg/kg/gün)(parol plus 3x2)
• Deloday plus 2x1
• Gasvin süspansiyon 1x1
• Thiocilline 2x1
• Nazotol burun yıkaması 2x1
• Nazovin duo 2x1
• Tonsil diyet listesi verilir. Beslenme önerileri, sıvı-yumuşak diyet, sıcak- par.küllü-sert gıdalardan uzak durmak.
•Kanama riski ve ne zaman acil başvurulacağı. Kanama olduğunda acil servisimize hızlıca gelinmesi gerek.ği, hastanın evinin
hastaneye uzaklığı, araç durumları sorgulanmalı.
• Kanama durumunda hastanın kanı aspirasyon riski olduğu anlaJlıp, küçük çocuklarda yüzüstü pozisyonda ge.rimesi söylenir.
•kontrole geldiğinde oral alımı, ağrı, yumuşak damak durumu, sütürlerine bakılır.

4.`;
PROTOCOLS["dl_bx"]=`DİREKT LARENGOSKOPİ VE BİYOPSİ
Sıklıkla ses patolojilerinde lezyona müdahele amacıyla larenks blade’i ile yapılan işlem. Polip, intrakordal kist eksizyonu, reinke
boşalJlması,vallekula kist eksizyonu, tm şüphesinde bx-eksizyon(lazer?),
Preoperatif
Anamnez:
•Sigara öyküsü ve süresi, sesin nasıl kullanıldığı, çocuk?erişkin? çağrı personeli?öğretmen?ses sanatçısı?oyuncu?
•Ses kısıklığı, Seste , yorulma disfaji, stridor, dispne, öksürük, hemop.zi, reﬂü?
•Önceki RT/KT öyküsü.
• DL-BX ameliyat notu
Fizik Muayene:
•Endoskopik muayenede ilk rima gloXs açıklığı değerlendirilir.
•Kitlenin lokalizasyonu, kordların hareket durumu,
•Tümörün supra-subgloXk uzanımı. polip kist?
• Lenf nodu palpasyonu
• Pan endoskopik muayene
• Hasta kısa boyun?, dişler?
Tetkikler:
•Hemogram, biyokimya, koagülasyon.
•Görüntüleme: Benign lezyonlarda görüntüleme şart değil. Ancak malign larenks lezyon, hipofarenks ca şüphesi var ise
kontrastlı boyun mr ve bt
•Konsültasyon: Anestezi, onkoloji, gerekirse diş hekimliği
Alternaoﬂer
• Küçük hemorajik polipler sesi düzgün kullanması önerilerek takip edilebilir. Vokal nodüllerde ses terapisi önerilir. Reinke küçük
ise reﬂü tedavi ve sigara bırakma sonrası kontroller ile takip edilebilir. Ancak nodül harici kord lezyonlarının primer tedavisi
cerrahidir. Premalign lökoplazi, kanser vs lezyonlarda tanı amaçlı bx şarCr. Sıklıkla entübasyona sekonder kontakt granülomlarda
botox uygulanabilir.
Hazırlık:
•Trakeotomi ih.mali hasta ile konuşulur.
• Hastanın blade ile asılamayacağı durumda operasyonun başarısız olacağını
• Ameliyat sonrası seste bozulmalar, web, diş kırıkları, oral kavite yaralanmaları, yutma zorluğu hakkında bilgi verme
• 1 gece önceden yapıların seçilebileceği netlikte larenks kaydı asistan grubuna aJlır.
Perioperaof
•Anestezi: Orotrakeal en küçük orotrakeal entübasyon tüpü seçilmesi söylenir . Entübasyon tüpünün sol tara~a olması anestezi
ekibine söylenir. (kadın 6-6.5, erkek 6.5-7)
Cerrahi Teknik:
• Hastaya Dondurma yalama pozisyonu verilir, Mümkünse diş koruma aparaJ takılır eğer mümkün değil ise bir spanç yardımıyla
dişler korunur.
•Lezyon veya şüpheli alanın biyopsisi yapılır.Patolojiye gönderilir.
• op bi.nce blade çıkarılırken hipofarenks ofx oral kavite değerlendirilir., entübasyon tüpü sabitlenir.
•Kanama kontrolü: lokal epinefrin.
•Malzeme: Direkt larengoskop se..mikroskop
Postoperatif
Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, hava yolu ödemi ya da kanamanın olmadığı doğrulanmalı. Ofx muayene edilir.
Beslenme: Sıvı ve yumuşak gıda
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse ng den rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım

Medikal Orderlar / İlaç Dozları:
• Devasid 200 mg/kg/gün (devasid 4x2)
• Revafen 2x1
• Zygosis 1x1
• feniramin1x1
•Sıvı alımı: ameliyalan sonra ilk 24 saat sıvı ile başlanır; yumuşak gıdalara geçiş kontrollü yapılır.
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 tablet (14 mg/kg/g, maks 600 mg).(cempes 600 mg 1x1 )
• dolorex 2x1
• bilaxten 1X1
• nac-c 900 1x1
• Esom tb 1x1
Komplikasyon Takibi:
• Yumuşak gıdalarla diyet önerilir.
•Diş kırıkları-protez çıkması, yutma güçlüğü, Oral kavite hasarı, ,kanama, ödem, geçici ses değişikliği.
•Nadir: hava yolu obstrüksiyonu.
•Taburculuk: Aynı gün veya 1 gece gözlem.
•Kontrol: 7 gün yara ve ses değerlendirmesi; patoloji sonucu sonrası tedavi planı.

12.`;
PROTOCOLS["tiroid"]=`LOBEKTOMİ / TOTAL TİROİDEKTOMİ / PARATİROİD ADENOM EKSİZYONU
Preoperatif Süreç
Anamnez: Özellikle tiroid nodülü sebebiyle takip edilen hastalardan oluşan bu grupta öykü detaylı şekilde sorgulanmalıdır. Ailesel
bir tiroid hastalığı var mı, bası semptomları mevcut mu, radyasyona maruziyet veya geçirilmiş tiroid hastalığı var mı, hipotiroidi ve
hipertiroidiye ait bulgular var mı, kemik ağrısı, ses kısıklığı veya solunum sıkınJsı mevcut mu sorgulanmalıdır. Biyopsi alınmış mı,
alındıysa sonuçları neler? Tiroid patolojilerinin çoğu asemptoma.k seyreder ancak paratiroid adenomlarıyla ilgili klinik
hiperkalsemiye bağlı daha belirgin olabilir. Semptoma.k olsun veya olmasın paratiroid adenomunun varlığı cerrahi için yeterli bir
endikasyondur.
Muayene : Tam bir baş boyun muayenesi, endoskopik muayene yapılmalı (vokal kord hareketleri değerlendirilmeli). Boyunda ele
gelen LAP, kitle, nodül var mı bakılmalı. Tiroidin kıvamı değerlendirilmeli. Pemberton belir.si?
Tetkikler ve Konsültasyonlar: Daha önce istenmemişse ru.n kan ve tiroid fonksiyon testleri istenmelidir. Boyun-tiroid USG ile
görüntüleme başlanmalı; retrosternal tiroid varlığı durumunda kontrastlı Boyun BT ve toraks BT istenebilir. Paratiroid adenomu
için serum kalsiyum >11.5 mg/dL veya semptoma.k hiperkalsemisi olan olgularda hidrasyon ve diürez sonrası cerrahi
planlanmalıdır (öncesinde endokrinde yaJp cerrahiye hazırlanıp sonrasında bize devrediliyor hastalar), yer tayini için USG’de
görülmediği durumlarda sin.graﬁden faydalanılabilir.
Hasta Bilgilendirme ve Onam: Tiroid nodüllerinde Bethesda V–VI kategorilerinde cerrahi endikasyon kesindir. Operasyon
sırasında santral bölge gözden geçirilir. Patolojik görünümlü lenf nodu saptanması durumunda santral boyun diseksiyonu
yapılabilir. * Bethesda III–IV (AUS/FLUS, FN/SFN) kategorilerinde hastanın risk profiline göre diagnostik lobektomi düşünülebilir.
Hastaya sonrasında tamamlayıcı cerrahi gerekebileceği anlatılmalıdır. Hastaya kalıcı veya geçici kord paralizileri ve hipokalsemi
hakkında bilgi verilir. Olası kanama, enfeksiyon, konulacak dren ve hastanedeki yaJşı ve süresi hususunda bilgilendirilir. Sözlü ve
yazılı onam alınır.
Son hazırlık süreci: Hastanın boyun fotoğraﬂarı çekilmelidir. Boyunda sakal alan giriyorsa Jraş edilmeli. Taraf muhakkak dosya
üzerine ve hastaya kalemle işaretleme şeklinde konulmalı. Onamları ve anestezi formu kontrol edildikten sonra operasyona
alınmalı. Operasyon öncesi Paratiroid Adenomu içine me.len mavisi enjeksiyonu düşünülebilir ancak nörotoksik olması ve
uygulama zorluğu sebebiyle pek kullanılmamaktadır.
İntraoperaof Süreç
Ekipman ve hazırlık: Boyun se., bipolar ve gerekliyse LigaSure, nöromonitörizasyon hazır edilmeli ve anesteziye ek doz kas
gevşe.ci yapılmaması söylenmeli. Hasta nöromonitorizasyonlu entübasyon tüpü ile uyutulduktan sonra tesbit işlemi yapılmadan,
monitörün her iki kordu gördüğü ve s.mülatörün çalışır durumda olduğu kesinleş.rildikten sonra tüpün tesbi. yapılmalıdır. Steril
alanda çalışılacağından proﬁlak.k an.biyo.k (1. Kuşak sefalosporin; sefazolin 25-50 mg/kg- 4 saat sonra ek doz an.biyo.k
verilmelidir). Daha çok Koher’s inci insizyonu kullanıldığından insizyon yapılacak alan büyüklüğüne göre lokal anestezik madde
çekilerek dental enjektör ile alana yapılmalı. Ba.konla boyanmaya geçilmeden omuz alJ konulmalı, baş ve boyun alJ
desteklenerek pozisyon verilmeli, ardından çene ve meme ucu seviyesi dahil olacak şekilde bol ba.konla çalışma sahası
boyanmalı ve örtülmeye geçilmelidir. Boynun steril bir alan olduğunu unutmadan cerrahiye başlanmalıdır. Sarf Malzemeleri:
Vıcryl(0.3), Rapid vıcryl sütur (genellikle 4/0), s.mülatör ucu, 2-3.0 vikril bağlama süturu, 14 numara hemovak dren hazır
edilmelidir.
Ameliyat Teknik: Koher’s inci incisiyonu yapıldıktan sonra cilt ve cilt alJ geçilir; subpla.smal alanda boyun ﬂebi eleve edilir.
Sınırımız süperiorda .roit notch, inferior’da juguler çen.k ve laterallerde SKM olmalıdır. Flep elevasyonu sonrası orta hala
sternohyoid kaslar birbirinden ayrılır. Ardından sternohyoid kas sternotiroid kastan ayrılarak laterale ekarte edilir. Süperior pol
ortaya konur ve kapsüle sıur çalışılarak bağlama sonrası LigaSure ile kesilir. Orta polde middle tiroid ven bağlanır ve rekürren sinir
(RLS) aranmaya başlanır. RLS çekiş.rmelere de oldukça duyarlı olduğundan aşırı gerginlikten uzak kalınmaya çalışılmalı. Sinirin
larenkse girdiği görülene kadar dikkatlice takip edilmeli. Sonrasında Berry ligamanı dikkatlice trakea üzerinden sıyrılmalıdır.
Paratiroid bezler korunmalı, korunamadığı durumda dilimlenerek SKM kası içine ekilmelidir (ototransplante edilen doku 2-3 ay
içerisinde vaskülarizasyon kazanarak fonksiyon görmeye başlar). Bir taraf tiroid lobu çıkarılmadan hemen önce sinir monitörü ile
sinir uyarısının alındığından emin olunduktan sonra karşı tarafa geçilmelidir.
*Üst paratiroid bezi, .roit bezi arkasında RLS’nin berry ligamanı seviyesinde arkasında yerleşirken, alt paratiroid bezi genellikle
RLS anteriorunda yerleşir. Üst para.roit bezlerinin yerleri daha az değişkenlik gösterir. Intraopera.f PTH çalışılması önerilir.
Cerrahinin başarısını değerlendirmede kullanılabilir (adenom çıkarıldıktan sonra 15 dakika içerisinde ameliyat önceki seviyesine
göre %50 veya daha fazla düşmesi cerrahi yeterliliği gösterir). Hormon seviyesi düşmez ise ikinci bir adenomun varlığı

düşünülebilir. Paratiroid adenom eks. yapıldığında muhakkak kapsül ile birlikte alınmalıdır, kapsülün bırakıldığı durumlarda
para.romatozis oluşabilir. Adenomun bulunamadığı durumlarda bazı otörler aynı taraﬂı lobektomi önermektedirler ancak bu
tarJşmalı bir konu olup Frozen çalışılması ve intropera.f PTH bakılması daha doğru görülmektedir.
Operasyon bi.minde dikkatli kanama kontrolü yapılmalı ve dren konulmalıdır. P. Adenom eks. sonrası konulmayabilir.
Postoperatif Süreç
Servis Kabulü: Hastanın dreninin klipsinin açık olduğuna dikkat edilmeli, hematom açısından palpasyonla muayene yapılmalı aynı
zamanda boyun cildi renk değişiklikleri göz ardı edilmemeli. Hasta kendine geldikten sonra larengeal muayene yapılmalı ve vokal
kord hareketleri değerlendirilmelidir. Vaka esnasındaki kanama miktarına göre post-op hemogram takibi yapılabilir. Ancak
bunların dışında postopera.f PTH, Ca, Alb (6-8 saat aralıklı bakılabilir) bakılmalı. Total tiroidektomi yapılan hastalara tiroid
hormon replasmanına başlanmalıdır (malignite tanısı olanlar veya malignite şüphesi olanlar dışında). Bunun dışında erken
dönemde Rokatrol ve kalsiyum desteği verilmeli. Paratiroid adenom eksizyonlarından sonra aç kemik sendromundan (preopera.f
ALP değeri yüksek olan kişilerde daha sık görülür) korunmak amacıyla kalsiyum desteği verilmelidir (ardından kademeli şekilde
kesilmelidir). Hemovak drenlerde gelen mayi miktarı 20 cc alJna inince taburculuk planlanabilir. Taburculuk sonrası 1. Ha~ada ca,
alb, hb görülmeli ve hastada hipokalsemiye ait bulgular var mı sorgulanmalıdır. Patoloji sonucuyla kontrole gelmesi ve dahiliye
(endokrin) hekimince de takipte olması gerek.ği haJrlaJlmalıdır.
Komplikasyon Yöneomi: Hematom durumunda hastanın drenden gelen kan miktarında arJş, boynunda sertlik ve cille ekimo.k
görünüm (her zaman olmayabilir) olabilir. En önemlisi ise hastada solunum sıkınJsına sebep olabilir. Lojda önünde biriken kan
trakeaya bası yaparak solunum arres.ne sebep olabilir. Bu durumda hastaya yatak başı müdahale edilmeli ve süturleri açılarak
hematom boşalJlmalı, ardından ameliyathane şartlarında kanama kontrolü yapılmalıdır. Hipokalsemi durumunda ru.n
servisimizde başladığımız kalsiyum replasman tedavilerine yanıt alınamıyorsa dahiliyeden görüş rica edilmelidir (kalsiyum seviyesi
7 alJna düştüğünde iv kalsiyum glukonat tedavisi önerilir).
Tek taraﬂı vokal kord paralizilerinde tek doz steroid verilebilir. Ancak bilateral vokal kord paralizisi olması halinde hasta uyanır
uyanmaz bile oluşabilecek solunum sıkınJsı halinde acil trakeotomi gerekebilir. Bu hastalarda kontrollü ekstübasyon anestezi
işbirliğiyle planlanabilir. Paratiroid adenom eksizyonu sonrasında en korkulan komplikasyon %1-3 oranında cerrahi başarısızlıkJr.
Hasta Önerileri: İlk bir hafta insizyon alanına su değdirmemesi önerilir. Bu süreçte pansuman ve an.bo.kli kreme devam
etmelidir. Boyunda yeni oluşan şişlik, kızarıklık veya morarma, hareket kısıtlılığı olması halinde veya ellerde ve ayaklarda kasılma,
uyuşma, karıncalanma gibi durumlar olması halinde erken başvurması önerilir.
Taburculuk Reçetesi: Ağrı kesici, an.biyo.k, kalsiyum, rokatrol, levo.ron, an.biyo.kli krem
Takip: 1 hafta sonra poliklinik kontrolü önerilir ( kontrolde vokal kordları, boyun muayenesi ve kan tetkik kontrolleri yapılmalıdır).
Ayrıca patoloji sonucu ile aniden başvurması gerek.ği haJrlaJlır. Paratiroid adenom eksiz. sonrasında bir defa normokalsemi
sağlandıktan sonra 1-3-6- 12. aylarda kan kalsiyum değerlerine bakmak yeterlidir.

3.`;
PROTOCOLS["boyun"]=`Boyun diseksiyonu planlanan hastalarda aynı seansta ya da 3 hafta sonra planlanabilir.
• NG tüp planlaması.

• 1 Gece önceden kayıt alınıp asistan grubuna paylaşılır.
Perioperaof
•Anestezi: En küçük orotrakeal entübasyon tüpü seçilmesi söylenir . Entübasyon tüpünün sol tara~a olması anestezi ekibine
söylenir. (kadın 6-6.5, erkek 6.5-7). Lazer için kau serum ﬁzyolojikle şişirilir.
Cerrahi Teknik:
• T1-T2-seçilmiş T3N0(E3)
•Tümörün posterior paragloXk bosluga uzanmasi, tiroid kar.laj laminasimin iç kismini tutmasi preepigloXk bosluga, .rohyoid
membran ve hyoid kemige uzanmasi yapilacak cerrahi açidan kisitlama olusturmaktadir.
•Rezidü bırakılmayacığına emin olduğumuz dlbx işleminde kolay asılabilen(dl notunda belir.lmeli) hastalara uygulanmalıdır.
(RT?)
•Kontraslı boyun bt: Vasküler yapılara yakınlık/ met varlığı/senkron ikinci pimer. Preepiglo.k boşluk, kıkırdak inv, paragloXs,
subgloXs, retrofarenks, parafrengeal alan, TL endikasyon kriterlerinden T4a tiroid kar.laj dışına yayılım:ekstralarengeal ., inop
kriteri t4b prevertebral- karo.s kılıu- mediasten tutulumu
•Dl bx sonucu sonrası malignite : PET-CT, tüm kbb kanserlerinde insizyonel bx sonrası kanser kanıtlandığında pet istenir. Ancak
erken evre gloXk kanserlerde nodal met az olduğu için istenmeyebilir??
• Lazer sonrası RT : Vokalis kasının derini tutan, cerrahi sınır +
•Ayrıca primer RT tedavisinin 10 yıllık lokal kontrolü: T1de %90, T2de %70
•Kısıtlı kord hareke. olan T2de primer RT’ye KT eklenebilir.
Postoperatif
Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, kanamanın olmadığı doğrulanmalı.
• Hasta mobilitesi az /kvh/yaşlı ise oksopar açısından değerlendilmelidir.
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse ng den rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım: Hastaya 1 haftalık ses is.raha. önerilir. Yumuşak gıdalarla beslenir.
Medikal Orderlar / İlaç Dozları:
• Devasid 200 mg/kg/gün (devasid 4x2)
• Revafen 2x1
• Zygosis 1x1
• feniramin1x1
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 tablet (14 mg/kg/g, maks 600 mg).(cempes 600 mg 1x1 )
• Flagyl 500 mg 3x1
• dolorex 2x1
• bilaxten 1X1
• Esom tb 1x1
• Yumuşak gıdalarla diyet önerilir.
•Kontrol: 7–10 gün endoskopik muayene , 1 ay sonrası patoloji sonuçları, Düzenli onkoloji takibi, ilk yıl 2 ayda bir.

14. TOTAL LARENJEKTOMİ
Genel bilgiler
•Dl bx sonucu malign gelen; ileri evre larenks ca (evre 3-4), RT failure hastalarda ilk seçenek.r. Hasta cerrahiyi kabul etmez ve
organ koruma seçerse ise KTRT için onkoloji tm konseyine çıkarılır. RT failure hastalarda ﬁstülü önlemek için ﬂep çevrilmelidir.
•TL kalıcı stoma-ses kaybı, hasta memnuniye., depresyon açısından ilk seçenek olmamalıdır.
Ancak kıkırdağın dış yüzü tutulu ise TL+RT+KT? Planlanmalıdır. Bu durumda direkt RT vermek kıkırdak nekrozuna neden olabilir.
Preoperatif
Anamnez:
•Ses kısıklığı:sıklıkla başvuru nedeni, supra/sub’a göre erken evrede yakalama için ipucu
• Süre, aldığı tedaviler, stridor yaşıyor mu?,
•Disfaji, dispne, öksürük, hemop.zi.
•performans durumu ve uyum kötülüğü -yaşlılık- koah: parsiyel cerrahiler yerine TL’ ye yönlendirir
•Sigara, alkol öyküsü ve süresi
•Önceki RT/KT öyküsü.
• DL-BX ameliyat notu
Fizik Muayene:
•Pan- endoskopik muayene ile tümörün lokalizasyonu, kordların hareket durumu, supra-subgloXk uzanımı. Ancak TL öncesi
yapılan dl notu larenks için en iyi bilgiyi verir
•Lap palpasyonu , rt öyküsü varsa boyunda sertlik
Tetkikler:
•Hemogram, biyokimya, koagülasyon.
•Kontraslı boyun bt: Vasküler yapılara yakınlık/ metastaz varlığı/senkron ikinci pimer. Preepiglo.k boşluk, kıkırdak invazyonu,
paragloXs, subgloXs, retrofarenks, parafrengeal alan, TL endikasyon kriterlerinden T4a tiroid kar.laj dışına
yayılım:ekstralarengeal ., inop kriteri t4b prevertebral- karo.s kılıu- mediasten tutulumu
• Kontrastlı boyun MR özellikle yumuşak doku yapıların ve medüller kemik tutulumunda daha iyidir( kor.kal kemik içinm bt
iyidir) , BT’ye tamamlayıcıdır.
•Dl bx sonucu sonrası malignite : PET-CT, tüm kbb kanserlerinde insizyonel bx sonrası kanser kanıtlandığında pet istenir. Ancak
erken evre gloXk kanserlerde nodal met az olduğu için istenmeyebilir??
•Konsültasyon: Anestezi, göğüs hastalıkları, onkoloji, diş hekimliği , gastroentroloji
• Diş hekimi: Hasta rt alabileceği için diş hekimine yönlendirelerek gerekli dişlere müdahele yapılır.
• Gastroenroloji: kitlenin özagus proksimal kısmını tutup tutmadığı değerlendilir. Özellikle hipofarenks kanserlerinde bu sebeple
gastrik pull up planlanabilir.
Hazırlık:
• Hasta organ koruma seçeneği ile RT failure ise rt sonrası da dl bx ile malignite kanıtlanıp TL kararı alınır. RT aldıysa pectoral ﬂep
çevrilir. Primer hasta ise servikal fasya çevrilir.
• Hastanın bundan sonra trakeostoma ile yaşayacağı söylenir. GloXk sesin kaybolacağı, burun- ağızdan nefes alma, yutma, koku
alma fonksiyonun değişeceği söylenir. Konuşmanın mide havası/elektrolarenks ile olabileceği söylenir.
• Fistül sonrası uzamış hospitalizasyon hakkında bilgilendirilir. Fistül gerilemediğinde pectoral ﬂep seçeneğinin olduğu anlaJlır.
•İdrar sondası /NG tüp planlaması.
Perioperaof
•Anestezi: Genel anestezi, hastanın başında videolaryngoskop olmalı, gerekirse uyanık entübasyon için anestezi uyarılmalı,
trakeotomi se. hazır bir şekilde beklemeli, hastanın trakeotomisi mevcut ise trakeotomi üzerinden entübasyon yapılmalıdır.
Entübasyon tüpü 2/0 ipek ile hastaya sabitlenir.
Cerrahi Teknik:
•Dl bx sonucu malign gelen; ileri evre larenks ca (evre 3-4), RT failure hastalarda ilk seçenek.r. Hasta cerrahiyi kabul etmez ve
organ koruma seçerse ise KTRT için onkoloji`;
PROTOCOLS["total_larenj"]=`TOTAL LARENJEKTOMİ
Genel bilgiler
•Dl bx sonucu malign gelen; ileri evre larenks ca (evre 3-4), RT failure hastalarda ilk seçenek.r. Hasta cerrahiyi kabul etmez ve
organ koruma seçerse ise KTRT için onkoloji tm konseyine çıkarılır. RT failure hastalarda ﬁstülü önlemek için ﬂep çevrilmelidir.
•TL kalıcı stoma-ses kaybı, hasta memnuniye., depresyon açısından ilk seçenek olmamalıdır.
Ancak kıkırdağın dış yüzü tutulu ise TL+RT+KT? Planlanmalıdır. Bu durumda direkt RT vermek kıkırdak nekrozuna neden olabilir.
Preoperatif
Anamnez:
•Ses kısıklığı:sıklıkla başvuru nedeni, supra/sub’a göre erken evrede yakalama için ipucu
• Süre, aldığı tedaviler, stridor yaşıyor mu?,
•Disfaji, dispne, öksürük, hemop.zi.
•performans durumu ve uyum kötülüğü -yaşlılık- koah: parsiyel cerrahiler yerine TL’ ye yönlendirir
•Sigara, alkol öyküsü ve süresi
•Önceki RT/KT öyküsü.
• DL-BX ameliyat notu
Fizik Muayene:
•Pan- endoskopik muayene ile tümörün lokalizasyonu, kordların hareket durumu, supra-subgloXk uzanımı. Ancak TL öncesi
yapılan dl notu larenks için en iyi bilgiyi verir
•Lap palpasyonu , rt öyküsü varsa boyunda sertlik
Tetkikler:
•Hemogram, biyokimya, koagülasyon.
•Kontraslı boyun bt: Vasküler yapılara yakınlık/ metastaz varlığı/senkron ikinci pimer. Preepiglo.k boşluk, kıkırdak invazyonu,
paragloXs, subgloXs, retrofarenks, parafrengeal alan, TL endikasyon kriterlerinden T4a tiroid kar.laj dışına
yayılım:ekstralarengeal ., inop kriteri t4b prevertebral- karo.s kılıu- mediasten tutulumu
• Kontrastlı boyun MR özellikle yumuşak doku yapıların ve medüller kemik tutulumunda daha iyidir( kor.kal kemik içinm bt
iyidir) , BT’ye tamamlayıcıdır.
•Dl bx sonucu sonrası malignite : PET-CT, tüm kbb kanserlerinde insizyonel bx sonrası kanser kanıtlandığında pet istenir. Ancak
erken evre gloXk kanserlerde nodal met az olduğu için istenmeyebilir??
•Konsültasyon: Anestezi, göğüs hastalıkları, onkoloji, diş hekimliği , gastroentroloji
• Diş hekimi: Hasta rt alabileceği için diş hekimine yönlendirelerek gerekli dişlere müdahele yapılır.
• Gastroenroloji: kitlenin özagus proksimal kısmını tutup tutmadığı değerlendilir. Özellikle hipofarenks kanserlerinde bu sebeple
gastrik pull up planlanabilir.
Hazırlık:
• Hasta organ koruma seçeneği ile RT failure ise rt sonrası da dl bx ile malignite kanıtlanıp TL kararı alınır. RT aldıysa pectoral ﬂep
çevrilir. Primer hasta ise servikal fasya çevrilir.
• Hastanın bundan sonra trakeostoma ile yaşayacağı söylenir. GloXk sesin kaybolacağı, burun- ağızdan nefes alma, yutma, koku
alma fonksiyonun değişeceği söylenir. Konuşmanın mide havası/elektrolarenks ile olabileceği söylenir.
• Fistül sonrası uzamış hospitalizasyon hakkında bilgilendirilir. Fistül gerilemediğinde pectoral ﬂep seçeneğinin olduğu anlaJlır.
•İdrar sondası /NG tüp planlaması.
Perioperaof
•Anestezi: Genel anestezi, hastanın başında videolaryngoskop olmalı, gerekirse uyanık entübasyon için anestezi uyarılmalı,
trakeotomi se. hazır bir şekilde beklemeli, hastanın trakeotomisi mevcut ise trakeotomi üzerinden entübasyon yapılmalıdır.
Entübasyon tüpü 2/0 ipek ile hastaya sabitlenir.
Cerrahi Teknik:
•Dl bx sonucu malign gelen; ileri evre larenks ca (evre 3-4), RT failure hastalarda ilk seçenek.r. Hasta cerrahiyi kabul etmez ve
organ koruma seçerse ise KTRT için onkoloji tm konseyine çıkarılır
• Diş hekimi: Hasta rt alabileceği için diş hekimine yönlendirelerek gerekli dişlere müdahele yapılır.
• Gastroenroloji: kitlenin özagus proksimal kısmını tutup tutmadığı değerlendilir. Özellikle hipofarenks kanserlerinde bu sebeple
gastrik pull up planlanabilir.
performans durumu ve uyum kötülüğü -yaşlılık- koah: parsiyel cerrahiler yerine TL’ ye yönlendirir
Tiroid kıkırdağın dış yüzü tutulu ise TL+RT+KT? Planlanmalıdır. Bu durumda direkt RT vermek kıkırdak nekrozuna neden
olabilir.(hasta cerrahi istemediğinde)

• Hasta organ koruma seçeneği ile RT failure ise rt sonrası da dl bx ile malignite kanıtlanıp TL kararı alınır. RT aldıysa pectoral ﬂep
çevrilir. Primer hasta ise servikal fasya çevrilir.
Boyuna yaklaşım: TL yapılan hastaya bilateral 2-3-4 eklenir. SupragloXc ve gloXk tmlerde 2-4 diseksiyonu yeterli olur.
RT fail bd planlanmayan N0 Boyunda vertikal insziyon ile simple larenjektomi planlanır
•Malzeme: Baş boyun se. , koterler, ligaşür.aspiratör, 8/0 numara trakeostomi kanülü, drenler,
• Hasta uyuyunca ng sonda ve idrar sondası takılır. Çene sütürü aJlabilir.
Hasta yüz, boyun, omuzlar içine alınacak şekilde boyanır. Hasta radyoterapi failure ve pektoralis major myokutan ﬂep çevrilecekse
o bölgede boyanarak hasta usulüne uygun bir şekilde kapaJlır
• Operasyon sonunda drenler pozi.fe geliyor mu diye bakılır. Pozi.fe geliyorsa yeniden kontrol edilir.
Postoperatif
Servise Kabul ve İlk Bakım:
• Vital bulgular stabil izlenir, kanamanın olmadığı doğrulanmalı.
• Hasta sıklıkla postop ybüde takip edililir. Duruma göre belli aralıklarla vizit gezilmelidir.. Orderlanan ilaçlar gözden geçirilmelidir.
• Hastanın dreni varsa sıkı takip edilmelidir. Hemorajik gelenin fazlalığı, cerrahi alanda ekimoz-ﬂuktuasyon varlığında
hematomdan şüphelenilmelidir. İğne ile girilir. Yüksek şüphe varlığında ise sütürler açılarak drenaj sağlanır.
• Hasta mobilitesi az /kvh/yaşlı ise oksopar açısından değerlendilmelidir.
•Servise geldikten sonra 3 saat oral stop takip edilir.
•3 saat sonrasında hasta kendine geldiyse ng den rejim 2 olarak açılır.
•Hasta yemeğini yedikten sonra önce oturması, sonra kendi odasında refakatçilerinin eşliğinde yürümesi, ardından ise yine
refakatçilerinin eşliğinde koridorda yürümesi istenir.
•BulanJ kusma şikayetleri olup yemek yiyemezse an.eme.c (ondansetron 2*1 ya da metokloproamid 2*1) ilaç IV olarak
uygulanır
•İlk 24 saat şiddetli ağrı kontrolü, kanama ve sıvı alımı izlenmeli.
•Hastanede kalış süresi, taburculuk sonrası bakım: Hastanın boyundaki sütürleri, püy gelişi vs değerlendirilir.
Dren takibi: 20 ccnin alJna düşünce çekilir
Beslenme: Sıvı gıda, sıvı alımı yüklemesi yoksa 2500 cc olacak, NG tüp rejim 1-2 ile . Hastanın 7. Gün önceki akşamında ve
sabahında me.len içmesi istenir. Özafagus drenine me.len gelmezse dren çekilip hastanın orali rejim 1 ile açılır. 1 gün bunu
tolere edebilirse NG çekilir. Eğer hastanın NGsi yanlışlıkla 7. Gün öncesi çıkar ise 7. Güne kadar tpn ile beslemeye geçilir. Fistül var
ise NG devam eder.
Baskılı sarma: 2. Gün sarılmaya başlanır, ﬂep oturunca bırakılır.
• Faringokütanöz Fistül gelişimi (%10–30).: drenlere tükrük gelişi, drenlerin sürekli pozi.~e kalması, me.len gelişi farenks
seviyesinde kaçak olduğu konusunda uyarıcıdır. Öncesinde RT alan salvage larenjektomi hastalarında oranlar %50ye çıkar. Bunu
önlemek için RT’li hastada pectoral ﬂep / pimer hastada servikal fasya seçenek.r. Bu durumda oral beslenme var ise kesilmelidir,
NG ile takip edilir. Baskılı sarılır. Bariz faringokütanöz ﬁstül ise ﬁstül pansumanı yapılır.
Medikal Orderlar / İlaç Dozları:
• Devasid 200 mg/kg/gün (devasid 4x2)
• Flagyl 30mg/kg/g ( 3x500)
• Revafen 2x1
• Zygosis 1x1
• feniramin1x1
•1000 cc sf 1x1
•diye.syen mama önerisi
•oksopar 2x0.6
Taburculuk Reçetesi ve Öneriler:
• Cempes 1x1 tablet (14 mg/kg/g, maks 600 mg).(cempes 600 mg 1x1 )
• Flagyl 500 mg 3x1
• dolorex 2x1
• Bilaxten 1X1
• Esom tb 1x1
• Diye.syen mama raporu
• Aspirator raporu ve sondası
• Yumuşak gıdalarla diyet önerilir.

• Boyun sütürleri 7. Günde atlanarak 10-14. Günde tamamı alınır.Hasta gümüş kanülünü kullanmıyor ise stoma açıklığı
değerlendirilir.
•Kontrol: 7–10 gün yara değerlendirmesi- oral alım , 1 ay sonrası patoloji sonuçları, Düzenli onkoloji takibi, ilk yıl 2 ayda bir.
Komplikasyon Takibi:
• En sık yara yeri enfeksiyonu ve ﬁstül görülür.
•Farengeal ﬁstül
•Hemoraji.
•Aspirasyon.
•Stoma stenozu.
Rehabilitasyon
DKT ile mide havasından nasıl konuşacağı
• Faringokütanöz Fistül gelişimi (%10–30).: drenlere tükrük gelişi, drenlerin sürekli pozi.~e kalması, me.len gelişi farenks
seviyesinde kaçak olduğu konusunda uyarıcıdır. Öncesinde RT alan salvage larenjektomi hastalarında oranlar %50ye çıkar. Bunu
önlemek için RT’li hastada pectoral ﬂep / pimer hastada servikal fasya seçenek.r. Bu durumda oral beslenme var ise kesilmelidir,
NG ile takip edilir. Baskılı sarılır. Bariz faringokütanöz ﬁstül ise ﬁstül pansumanı yapılır.

15.`;
const PROTO_TITLES={"septoplasti": "Septoplasti ve Konka Cerrahisi", "acik_teknik": "Açık Teknik Septoplasti", "fess": "Fonksiyonel Endoskopik Sinüs Cerrahisi (FESS)", "srp": "Septorinooplasti (SRP)", "dsr": "Dakriyosistorinostomi (DSR)", "timpanoplasti": "Miringoplasti / Timpanoplasti / Mastoidektomi", "tonsillektomi": "Tonsillektomi / Adenotonsillektomi", "adenoidektomi": "Adenoidektomi", "osas": "Horlama / OSAS Cerrahisi", "dl_bx": "Direkt Larengoskopi ve Biyopsi (DL-BX)", "tiroid": "Lobektomi / Total Tiroidektomi / Paratiroid", "boyun": "Boyun Diseksiyonu", "total_larenj": "Total Larenjektomi"};
const DISCHARGE={"septoplasti": {"title": "Septoplasti / Konka Cerrahisi", "drugs": ["Cempes 1x1 (oral antibiyotik)", "Parol 2x1 veya Dolorex 2x1 (analjezik)", "Bilaxten 1x1 (antihistaminik)", "İliadın 2x1 × 5 gün (dekonjestan)", "Esom 1x1 (PPI)", "Nazoster 2x1 (nazal steroid)", "Nasatol / Nazorinse — saatlik her iki burun deliğine"], "notes": "1. haftada Doyle tampon alınır. 2 gün sonra septal hematom kontrolü. 1. ayda kontrol."}, "acik_teknik": {"title": "Açık Teknik Septoplasti / SRP / Rinoplasti", "drugs": ["Cempes 1x1 (oral antibiyotik)", "Dolorex 2x1 (analjezik)", "Bilaxten 1x1 (antihistaminik)", "Esom 1x1 (PPI)", "Nazoster 2x1 (nazal steroid)", "Thiocilline 2x1 (topikal antibiyotik)", "Hirudoid krem 2x1", "Nasatol / Nazorinse — saatlik"], "notes": "1. haftada Doyle tampon alınır. 2. haftada splint çıkarılır. 1-3-6-12. ay kontrol."}, "fess": {"title": "FESS / Sinüs Cerrahisi", "drugs": ["Cempes 1x1 (oral antibiyotik)", "Parol 2x1 (analjezik)", "Bilaxten 1x1 (antihistaminik)", "Esom 1x1 (PPI)", "Nazoster 2x1 (nazal steroid)", "Nasatol / Nazorinse — saatlik"], "notes": "1. haftada tampon çıkarımı. Patoloji takibi. Nazal polip vakalarında steroid 3 ay."}, "dsr": {"title": "Dakriyosistorinostomi (DSR)", "drugs": ["Cempes 1x1 (oral antibiyotik)", "Parol 2x1 veya Dolorex 2x1 (analjezik)", "Bilaxten 1x1 (antihistaminik)", "Esom 1x1 (PPI)", "Nazoster 2x1 (nazal steroid)", "Sterimar saatlik nazal yıkama"], "notes": "1. haftada kontrol. Stent 2-3. ayda alınır."}, "timpanoplasti": {"title": "Timpanoplasti / Mastoidektomi / Miringoplasti", "drugs": ["Exocine %0.3 kulak damlası — 3×3 damla", "Onadron Simple %0.1 kulak damlası — 3×3 damla", "Sefdinir 600 mg 1×1 (oral antibiyotik)", "Bilastın 20 mg 1×1 (antihistaminik)", "Diklofenak potasyum 50 mg 1×1 (analjezik)", "Esomeprazol 40 mg 1×1 (mide koruyucu)", "Basitrasin+Neomisin deri pomadı 3×1 (insizyon)"], "notes": "Postop 3. ve 7. gün kontrol. 7. günde Pope tampon. 3 ay kulağa su yok. 3 ay uçak yok."}, "tonsillektomi": {"title": "Tonsillektomi / Adenotonsillektomi", "drugs": ["Cempes süsp. — 14 mg/kg/gün, maks 600 mg", "Parol süsp. — 10-15 mg/kg/doz, 4-6 saatte bir", "Gasvin süspansiyon 1×1"], "notes": "Tonsil diyet listesi verildi. Sıvı-yumuşak diyet. Kanama → acil servis + KBB servisine bilgi."}, "adenoidektomi": {"title": "Adenoidektomi", "drugs": ["Cempes süsp. — 14 mg/kg/gün, maks 600 mg", "Parol süsp. — 10-15 mg/kg/doz, 4-6 saatte bir"], "notes": "Sıvı-yumuşak diyet. 1. haftada kontrol."}, "osas": {"title": "OSAS / Uyku Cerrahisi", "drugs": ["Cempes 1×1 (250 mg, oral antibiyotik)", "Flagyl 250 mg 3×1", "Parol Plus 3×2 (analjezik)", "Deloday Plus 2×1", "Gasvin süspansiyon 1×1", "Thiocilline 2×1", "Nazotol burun yıkama 2×1", "Nazovin Duo 2×1"], "notes": "Tonsil diyeti. CPAP takibi olan hastalara hatırlatılır. 7-10 gün kontrol."}, "dl_bx": {"title": "DL-BX / Direkt Larengoskopi", "drugs": ["Cempes 600 mg 1×1 (oral antibiyotik)", "Dolorex 2×1 (analjezik)", "Bilaxten 1×1 (antihistaminik)", "NAC-C 900 1×1", "Esom 1×1 (PPI)"], "notes": "Yumuşak gıda diyeti. 7. günde ses ve yara değerlendirmesi. Patoloji sonucu ile kontrol."}, "tiroid": {"title": "Tiroid / Paratiroid Cerrahisi", "drugs": ["Calcimax 1×1 (kalsiyum)", "Qalyviz 0.5 mg 2×1 (Ca+D3 — total tiroidektomi)", "Levotiron 1×1 (benign total tiroidektomi)", "Cempes 1×1 (oral antibiyotik)", "Parol 2×1 veya Dolorex 2×1 (analjezik)", "Esom 1×1 (PPI)", "Antibiyotikli krem (insizyon)"], "notes": "1. haftada Ca, Alb, Hgb kontrolü. Hipokalsemi bulguları sorgulanır. Patoloji + endokrin takibi."}, "boyun": {"title": "Boyun Diseksiyonu", "drugs": ["Cempes 600 mg 1×1 (oral antibiyotik)", "Flagyl 500 mg 3×1", "Dolorex 2×1 (analjezik)", "Bilaxten 1×1 (antihistaminik)", "Esom 1×1 (PPI)"], "notes": "7-10 gün endoskopik muayene. 1 ay patoloji sonucu. Onkoloji takibi — ilk yıl 2 ayda bir. Yumuşak diyet."}, "total_larenj": {"title": "Total Larenjektomi", "drugs": ["Cempes 600 mg 1×1 (oral antibiyotik)", "Flagyl 500 mg 3×1", "Dolorex 2×1 (analjezik)", "Bilaxten 1×1 (antihistaminik)", "Esom 1×1 (PPI)", "Diyetisyen mama raporu", "Aspiratör raporu ve sondası"], "notes": "Stoma bakımı eğitimi verildi. Boyun sütürleri 7. günde atlanarak 10-14. günde tamamı alınır. Onkoloji takibi."}};

function getDischargeKey(p){
  const op=(p.op||'').toLowerCase();
  if(p.totallarenj)return'total_larenj';
  if(p.boyun)return'boyun';
  if(p.tiroid||p.paratiroid)return'tiroid';
  if(op.includes('dl')||op.includes('larengoskopi')||op.includes('stripping')||op.includes('reinke'))return'dl_bx';
  if(p.osas||(op.includes('uyku')&&!op.includes('endoskopisi')))return'osas';
  if(op.includes('adenotonsil'))return'tonsillektomi';
  if(p.tonsil||op.includes('tonsillektomi'))return'tonsillektomi';
  if(op.includes('adenoidektomi'))return'adenoidektomi';
  if(p.fess||op.includes('fess'))return'fess';
  if(p.lavaj||op.includes('dsr'))return'dsr';
  if(p.acik||op.includes('srp')||op.includes('rinoplasti'))return'acik_teknik';
  if(p.kulak||op.includes('timpanoplasti')||op.includes('icwtm')||op.includes('miringoplasti'))return'timpanoplasti';
  if(p.rinomano||op.includes('septoplasti')||op.includes('konka'))return'septoplasti';
  return null;
}

function getProtoKey(p){
  const op=(p.op||'').toLowerCase();
  if(p.totallarenj)return'total_larenj';
  if(p.boyun)return'boyun';
  if(p.tiroid||p.paratiroid)return'tiroid';
  if(op.includes('dl')||op.includes('larengoskopi')||op.includes('stripping')||op.includes('reinke'))return'dl_bx';
  if(p.osas||(op.includes('uyku')&&!op.includes('endoskopisi')))return'osas';
  if(op.includes('adenotonsil')||op.includes('adenoidektomi+tonsil'))return'tonsillektomi';
  if(p.tonsil||op.includes('tonsillektomi'))return'tonsillektomi';
  if(op.includes('adenoidektomi'))return'adenoidektomi';
  if(p.fess||op.includes('fess'))return'fess';
  if(p.lavaj||op.includes('dsr'))return'dsr';
  if(p.acik||op.includes('srp')||op.includes('rinoplasti'))return'acik_teknik';
  if(p.kulak||op.includes('timpanoplasti')||op.includes('icwtm')||op.includes('miringoplasti'))return'timpanoplasti';
  if(p.rinomano||op.includes('septoplasti'))return'septoplasti';
  return null;
}


// ── Servis Odaları ─────────────────────────────────────────────
// ── Ameliyat Şablonları ──────────────────────────────────────
const AML_SABLON={};


// ── KBB Konsensus Klinik Protokolleri (Nisan 2026) ──
var KONSENSUS_PROTOKOL={}; // data/konsensus.json dosyasından yüklenir (kbbLoadKonsensus)


const ROOMS=[
  // ── Ana Servis (458–475) ──────────────────────────────────
  {id:'458',    label:'458',    section:'Ana Servis'},
  {id:'459-1',  label:'459-1',  section:'Ana Servis'},
  {id:'459-2',  label:'459-2',  section:'Ana Servis'},
  {id:'460',    label:'460',    section:'Ana Servis'},
  {id:'461',    label:'461',    section:'Ana Servis'},
  {id:'462-1',  label:'462-1',  section:'Ana Servis'},
  {id:'462-2',  label:'462-2',  section:'Ana Servis'},
  {id:'463-1',  label:'463-1',  section:'Ana Servis'},
  {id:'463-2',  label:'463-2',  section:'Ana Servis'},
  {id:'464-1',  label:'464-1',  section:'Ana Servis'},
  {id:'464-2',  label:'464-2',  section:'Ana Servis'},
  {id:'465-1',  label:'465-1',  section:'Ana Servis'},
  {id:'465-2',  label:'465-2',  section:'Ana Servis'},
  {id:'466-1',  label:'466-1',  section:'Ana Servis'},
  {id:'466-2',  label:'466-2',  section:'Ana Servis'},
  {id:'467',    label:'467',    section:'Ana Servis'},
  {id:'468',    label:'468',    section:'Ana Servis'},
  {id:'469',    label:'469',    section:'Ana Servis'},
  {id:'470',    label:'470',    section:'Ana Servis'},
  {id:'471',    label:'471',    section:'Ana Servis'},
  {id:'472',    label:'472',    section:'Ana Servis'},
  {id:'473',    label:'473',    section:'Ana Servis'},
  {id:'474',    label:'474',    section:'Ana Servis'},
  {id:'475',    label:'475',    section:'Ana Servis'},
  // ── Ek Servis (Ortopedi / 546–549) ───────────────────────
  {id:'orto-546-1', label:'546-1', section:'Ek Servis'},
  {id:'orto-546-2', label:'546-2', section:'Ek Servis'},
  {id:'orto-547-1', label:'547-1', section:'Ek Servis'},
  {id:'orto-547-2', label:'547-2', section:'Ek Servis'},
  {id:'orto-548',   label:'548',   section:'Ek Servis'},
  {id:'orto-549',   label:'549',   section:'Ek Servis'},
  // ── Diğer Servisler ──────────────────────────────────────
  {id:'cocuk-1', label:'Çocuk-1', section:'Diğer'},
  {id:'cocuk-2', label:'Çocuk-2', section:'Diğer'},
  {id:'gogus-1', label:'Göğüs-1', section:'Diğer'},
  {id:'gogus-2', label:'Göğüs-2', section:'Diğer'},
  {id:'pacu', label:'PACU', section:'Diğer'},
  {id:'rea-1', label:'REA-1 (KBB)', section:'Diğer'},
  {id:'pacu-2', label:'PACU-2', section:'Diğer'},
  {id:'rea-2', label:'REA-2', section:'Diğer'},
  {id:'mahkum', label:'Mahkum koğuşu', section:'Diğer'},
  {id:'diger-1', label:'Diğer-1', section:'Diğer'},
  {id:'diger-2', label:'Diğer-2', section:'Diğer'},
  {id:'diger-3', label:'Diğer-3', section:'Diğer'},
];

const BASE=[{"label": "Paz 29/3", "patients": []}, {"label": "Pzt 30/3", "patients": []}, {"label": "Sal 31/3", "patients": []}, {"label": "Çar 1/4", "patients": []}, {"label": "Per 2/4", "patients": []}, {"label": "Paz 5/4", "patients": []}, {"label": "Pzt 6/4", "patients": []}, {"label": "Sal 7/4", "patients": []}, {"label": "Çar 8/4", "patients": []}, {"label": "Per 9/4", "patients": []}, {"label": "Paz 12/4", "patients": []}, {"label": "Pzt 13/4", "patients": []}, {"label": "Sal 14/4", "patients": []}, {"label": "Çar 15/4", "patients": []}, {"label": "Per 16/4", "patients": []}, {"label": "Paz 19/4", "patients": []}, {"label": "Pzt 20/4", "patients": []}, {"label": "Sal 21/4", "patients": []}, {"label": "Çar 22/4", "patients": []}, {"label": "Per 23/4", "patients": []}, {"label": "Paz 26/4", "patients": []}, {"label": "Pzt 27/4", "patients": []}, {"label": "Sal 28/4", "patients": []}, {"label": "Çar 29/4", "patients": []}, {"label": "Per 30/4", "patients": []}, {"label": "Paz 3/5", "patients": []}, {"label": "Pzt 4/5", "patients": []}, {"label": "Sal 5/5", "patients": []}, {"label": "Çar 6/5", "patients": []}, {"label": "Per 7/5", "patients": []}, {"label": "Paz 21/6", "patients": []}, {"label": "Pzt 22/6", "patients": []}, {"label": "Sal 23/6", "patients": []}, {"label": "Çar 24/6", "patients": []}, {"label": "Per 25/6", "patients": []}];
BASE.forEach(d=>d.patients.forEach(p=>{p.tasks=bldTasks(p);}));


// ── State ─────────────────────────────────────────────────────
// S = {di: {checks:[], extraTasks:[], extraChecks:[], notes:[], alarms:{}, addedPts:[], deleted:[], cancelled:{}}}
let S={servis:{}};
let curDay=-20,pendAlarm=null,pendAdd=0,pendMove=null,searchQ='',noteT={};

function setSd(s){const d=document.getElementById('sd');if(d)d.className='sd '+s;}

// ── Firebase ──────────────────────────────────────────────────
async function initFb(){
  setSd('wait');
  try{
    const fb=await fbGet()||{};
    const config=fb.private_config||{};
    if(config.aml_templates && typeof config.aml_templates==='object'){
      Object.assign(AML_SABLON,config.aml_templates);
    }
    for (const [index,day] of BASE.entries()){
      const patients=config.base_patients?.[index];
      if(Array.isArray(patients)){
        day.patients=patients.map(patient=>({...patient,tasks:bldTasks(patient)}));
      }
    }
    kbbApplyPreopDays(fb.preop_gunler);
    const staff=config.staff||{};
    if(Array.isArray(staff.seniority)) KIDEM=staff.seniority;
    if(staff.doctors) Object.assign(HOCA_ADLAR,staff.doctors);
    if(staff.doctor_roster) Object.assign(HOCA_PRG,staff.doctor_roster);
    if(Array.isArray(staff.days)&&staff.days.length) DATA=staff.days;
    if(fb.asi_state) Object.assign(state,fb.asi_state);
    window.amePollSync?.(fb);
    // Load postop state
    S.po=fb.po||{};
    // Load morbi data
    if(fb.morbi&&typeof fb.morbi==='object'){
      Object.keys(fb.morbi).forEach(k=>{ MORBI[morbiKeyDecode(k)]=fb.morbi[k]; });
    }
    // Load morbi ozet
    if(fb.morbi_ozet&&typeof fb.morbi_ozet==='object'){
      Object.keys(fb.morbi_ozet).forEach(k=>{ MORBI_OZET[morbiKeyDecode(k)]=fb.morbi_ozet[k]; });
    }
    // Load hoca program overrides from Firebase
    if(fb.hoca_prg&&typeof fb.hoca_prg==='object'){
      Object.keys(fb.hoca_prg).forEach(tarih=>{
        if(fb.hoca_prg[tarih]&&Object.keys(fb.hoca_prg[tarih]).length>0)
          HOCA_PRG[tarih]=fb.hoca_prg[tarih];
      });
    }
    // Persisted ward records take precedence over demo or historical seed versions.
    S.servis=fb.servis||{};
    S.servis_taburcu=fb.servis_taburcu||{};

    // Load each day's state from Firebase
    BASE.forEach((d,di)=>{
      const x=fb[di]||{};
      S[di]={
        checks: x.checks || d.patients.map(p=>p.tasks.map(()=>false)),
        extraTasks: x.extraTasks || d.patients.map(()=>[]),
        extraOnam: x.extraOnam || d.patients.map(()=>[]),
        deletedOnam: x.deletedOnam || d.patients.map(()=>[]),
        asa: x.asa || {},
        ybuOverride: x.ybuOverride || {},
        extraChecks: x.extraChecks || d.patients.map(()=>[]),
        notes: x.notes || d.patients.map(()=>""),
        alarms: x.alarms || {},
        addedPts: x.addedPts || [],
        deleted: x.deleted || [],
        cancelled: x.cancelled || {}
      };
    });
    setSd('on');
    renderAll();
    startPoll();
  }catch(error){
    setSd('err');
    throw error;
  }
}

let pollInt=null,lastFbStr='',_kbbUnsub=null,_kbbPendingFb=null;
function kbbIsEditing(){
  return !!document.activeElement?.matches('textarea, input:not(#vizit-panel input):not(#sinp), [contenteditable=true], select');
}
function kbbApplyRemote(fb){
  fb=fb||{};
  const str=JSON.stringify(fb);
  if(str===lastFbStr)return;
  if(kbbIsEditing()){_kbbPendingFb=fb;return;}
  _kbbPendingFb=null;
  lastFbStr=str;
  window.KBB_FB=fb;
  if(fb.po)S.po=fb.po;
  S.servis=fb.servis||{};
  if(window.amePollSync)window.amePollSync(fb);
  S.servis_taburcu=fb.servis_taburcu||{};
  kbbApplyPreopDays(fb.preop_gunler);
  BASE.forEach((d,di)=>{
    const x=fb[di]||{};
    const cur=S[di]||{checks:d.patients.map(p=>p.tasks.map(()=>false)),extraTasks:d.patients.map(()=>[]),extraOnam:d.patients.map(()=>[]),deletedOnam:d.patients.map(()=>[]),asa:{},ybuOverride:{},extraChecks:d.patients.map(()=>[]),notes:d.patients.map(()=>""),alarms:{},addedPts:[],deleted:[],cancelled:{}};
    // Yalnızca Firebase'de olan alanları güncelle, kaydedilmemiş yerel değişikliklerin üzerine yazma
    ['checks','extraTasks','extraOnam','deletedOnam','asa','ybuOverride','extraChecks','notes','alarms','addedPts','deleted','cancelled','ptEdits'].forEach(k=>{if(x[k]!==undefined)cur[k]=x[k];});
    S[di]=cur;
  });
  renderAll();
  window.dispatchEvent(new CustomEvent('kbb:data',{detail:fb}));
}
// Anlık senkron: Firebase'deki her değişiklik birkaç yüz milisaniyede tüm cihazlara gelir.
function startPoll(){
  if(_kbbUnsub)_kbbUnsub();
  if(pollInt)clearInterval(pollInt);
  try{
    _kbbUnsub=window.kbbDatabase.subscribe('',fb=>{setSd('on');kbbApplyRemote(fb);},error=>{
      setSd('err');
      if(String(error&&error.code).toUpperCase().includes('PERMISSION_DENIED'))void window.kbbEndSession();
    });
  }catch(e){setSd('err');}
  // Düzenleme bitince bekleyen güncellemeyi uygula
  document.addEventListener('focusout',()=>setTimeout(()=>{if(_kbbPendingFb&&!kbbIsEditing())kbbApplyRemote(_kbbPendingFb);},50));
}

// ── Firebase'den gelen preop günleri (koddan bağımsız) ─────────────
// Yeni günler kbb2026/preop_gunler/<YYYY_MM_DD> = {idx,label,date,patients} olarak tutulur.
// idx >= 100 olur; gün durumları (checks, notlar...) eskisi gibi kbb2026/<idx> altında saklanır.
function kbbLabelToDate(label){
  const m=/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/.exec(label||'');
  if(!m)return '';
  let y=m[3]?parseInt(m[3]):2026; if(y<100)y+=2000;
  return y+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');
}
function kbbApplyPreopDays(gunler){
  BASE.forEach(d=>{if(d&&!d.date)d.date=kbbLabelToDate(d.label);});
  if(gunler&&typeof gunler==='object'){
    Object.values(gunler).forEach(g=>{
      if(!g||!Number.isInteger(g.idx)||g.idx<100)return;
      const patients=(g.patients||[]).filter(Boolean).map(p=>({...p,tasks:bldTasks(p)}));
      const old=BASE[g.idx];
      BASE[g.idx]={label:g.label,date:g.date,patients,_dyn:true,_imported:g.imported||null};
      if(!S[g.idx]||!old||old.patients.length!==patients.length){
        const x=(window.KBB_FB&&window.KBB_FB[g.idx])||{};
        S[g.idx]={
          checks:x.checks||patients.map(p=>p.tasks.map(()=>false)),
          extraTasks:x.extraTasks||patients.map(()=>[]),extraOnam:x.extraOnam||patients.map(()=>[]),
          deletedOnam:x.deletedOnam||patients.map(()=>[]),asa:x.asa||{},ybuOverride:x.ybuOverride||{},
          extraChecks:x.extraChecks||patients.map(()=>[]),notes:x.notes||patients.map(()=>""),
          alarms:x.alarms||{},addedPts:x.addedPts||[],deleted:x.deleted||[],cancelled:x.cancelled||{}
        };
      }
    });
  }
  kbbBuildWeeks();
}
const _TR_GUN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const _TR_AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
function kbbBuildWeeks(){
  const byWeek={};
  BASE.forEach((d,di)=>{
    if(!d||!d.date)return;
    const dt=new Date(d.date+'T12:00:00');
    const mon=new Date(dt);mon.setDate(dt.getDate()-((dt.getDay()+6)%7));
    const key=mon.toISOString().slice(0,10);
    (byWeek[key]=byWeek[key]||[]).push(di);
  });
  const keys=Object.keys(byWeek).sort().reverse();
  WEEKS.length=0;
  keys.forEach(k=>{
    const mon=new Date(k+'T12:00:00'),sun=new Date(mon);sun.setDate(mon.getDate()+6);
    const days=byWeek[k].sort((a,b)=>BASE[a].date.localeCompare(BASE[b].date)||a-b);
    const sub=mon.getMonth()===sun.getMonth()?mon.getDate()+'–'+sun.getDate()+' '+_TR_AY[mon.getMonth()]:mon.getDate()+' '+_TR_AY[mon.getMonth()]+' – '+sun.getDate()+' '+_TR_AY[sun.getMonth()];
    WEEKS.push({label:mon.getDate()+' '+_TR_AY[mon.getMonth()]+(mon.getFullYear()!==new Date().getFullYear()?' '+mon.getFullYear():''),sub,days,key:k});
  });
}
// Preop sekmesi açılınca gösterilecek gün: bugün > en yakın gelecek gün > en son gün
function kbbDefaultPreopDay(){
  const now=new Date();
  const t=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  let exact=-1,future=-1,latest=-1;
  BASE.forEach((d,di)=>{
    if(!d||!d.date)return;
    if(d.date===t)exact=di;
    if(d.date>t&&(future<0||d.date<BASE[future].date))future=di;
    if(latest<0||d.date>BASE[latest].date)latest=di;
  });
  if(exact>=0)return exact;
  if(future>=0)return future;
  return latest>=0?latest:0;
}
window.kbbDefaultPreopDay=kbbDefaultPreopDay;

function save(di,field,val){
  setSd('wait');
  fbPut(di+'/'+field,val).then(()=>setSd('on')).catch(()=>setSd('err'));
}

// ── Data helpers ──────────────────────────────────────────────
function getDay(di){return S[di]||(S[di]={checks:[],extraTasks:[],extraChecks:[],notes:[],alarms:{},addedPts:[],deleted:[],cancelled:{}});}
function getPts(di){
  if(!BASE[di])return[];
  const d=getDay(di);
  if(!d)return[];
  const base=BASE[di].patients
    .map((p,i)=>d.deleted.includes(i)?null:{...p,...(d.ptEdits&&d.ptEdits[i]||{}),_bi:i,_pi:i,_cx:!!d.cancelled[i]})
    .filter(Boolean);
  const added=(d.addedPts||[]).map((p,i)=>{
    const pi=base.length+i;
    return{...p,...(d.ptEdits&&d.ptEdits[pi]||{}),tasks:p.tasks||bldTasks(p),_pi:pi,_cx:!!d.cancelled[pi]};
  });
  const all=[...base,...added];
  // Sort: incomplete first, then complete, cancelled last
  return all.sort((a,b)=>{
    const aDone=!a._cx&&(()=>{const chk=d.checks&&d.checks[a._pi];return chk&&chk.every(Boolean)&&chk.length>0;})();
    const bDone=!b._cx&&(()=>{const chk=d.checks&&d.checks[b._pi];return chk&&chk.every(Boolean)&&chk.length>0;})();
    if(a._cx&&!b._cx)return 1;
    if(!a._cx&&b._cx)return -1;
    if(aDone&&!bDone)return 1;
    if(!aDone&&bDone)return -1;
    return 0;
  });
}
function getChk(di,pi){const d=getDay(di);if(d.checks&&d.checks[pi])return d.checks[pi];const pts=getPts(di);const p=pts.find(x=>x._pi===pi)||pts[pi];return p?p.tasks.map(()=>false):[];}
function getExT(di,pi){const d=getDay(di);return(d.extraTasks&&d.extraTasks[pi])||[];}
function getExOnam(di,pi){const d=getDay(di);return(d.extraOnam&&d.extraOnam[pi])||[];}
function getExC(di,pi){const d=getDay(di);return(d.extraChecks&&d.extraChecks[pi])||[];}
function getNote(di,pi){const d=getDay(di);return(d.notes&&d.notes[pi]!==undefined)?d.notes[pi]:"";}
function getAlarm(di,pi){const d=getDay(di);return(d.alarms&&d.alarms[pi])||{};}

// ── Render ────────────────────────────────────────────────────
function renderAll(){
  const tabsEl=document.getElementById('tabs');
  const daysEl=document.getElementById('days');
  tabsEl.innerHTML='';daysEl.innerHTML='';

  // Bugün tab (ana sayfa)
  const bugunTab=document.createElement('div');
  bugunTab.id='tab-bugun';
  bugunTab.className='tab'+(curDay===-20?' active':'');
  bugunTab.textContent='☀️ Bugün';
  bugunTab.onclick=()=>switchDay(-20);
  tabsEl.appendChild(bugunTab);

  // Preop tab
  const preopTab=document.createElement('div');
  preopTab.id='tab-preop';
  preopTab.className='tab'+(curDay>=0||curDay===-10?' active':'');
  preopTab.textContent='🗂 Preop';
  preopTab.onclick=()=>switchDay(-10);
  tabsEl.appendChild(preopTab);

  // Protokol tab
  const protoTab=document.createElement('div');
  protoTab.id='tab-proto';
  protoTab.className='tab'+(curDay===-4?' active':'');
  protoTab.textContent='📖 Protokol';
  protoTab.onclick=()=>switchDay(-4);
  tabsEl.appendChild(protoTab);

  const asistanTab=document.createElement('div');
  asistanTab.id='tab-asistan';
  asistanTab.className='tab'+(curDay===-3?' active':'');
  asistanTab.textContent='👨‍⚕️ Asistan';
  asistanTab.onclick=()=>switchDay(-3);
  tabsEl.appendChild(asistanTab);

  // Tümü tab
  const allTab=document.createElement('div');
  allTab.id='tab-all';
  allTab.className='tab'+(curDay===-1?' active':'');
  allTab.textContent='📋 Tümü';
  allTab.onclick=()=>switchDay(-1);
  tabsEl.appendChild(allTab);

  const servisTab=document.createElement('div');
  servisTab.id='tab-servis';
  servisTab.className='tab'+(curDay===-5?' active':'');
  servisTab.textContent='🏨 Servis';
  servisTab.onclick=()=>switchDay(-5);
  tabsEl.appendChild(servisTab);

  const morbiTab=document.createElement('div');
  morbiTab.id='tab-morbi';
  morbiTab.className='tab'+(curDay===-6?' active':'');
  morbiTab.textContent='📊 Morbidite';
  morbiTab.onclick=()=>switchDay(-6);
  tabsEl.appendChild(morbiTab);

  BASE.forEach((d,di)=>{
    const div=document.createElement('div');
    div.id='day-'+di;
    div.className='day'+(di===curDay?' active':'');
    daysEl.appendChild(div);
  });
  renderCalendarStrip();

  // Special tab divs
  [{id:'day-bugun',active:curDay===-20},{id:'day-proto',active:curDay===-4},{id:'day-asistan',active:curDay===-3},
   {id:'day-preop',active:curDay===-10},{id:'day-all',active:curDay===-1},{id:'day-servis',active:curDay===-5},{id:'day-morbi',active:curDay===-6}].forEach(({id,active})=>{
    const d=document.createElement('div');
    d.id=id; d.className='day'+(active?' active':'');
    daysEl.appendChild(d);
  });

  // Show calendar strip only for preop/day view
  const ww=document.getElementById('week-wrap');
  if(ww)ww.style.display=curDay>=0?'block':'none';
  if(curDay===-20)window.KBBBugun?.render();
  else if(curDay===-5)renderServis();
  else if(curDay===-6)renderMorbi();
  else if(curDay===-4)renderProtoPage();
  else if(curDay===-3)renderAsistan();
  else if(curDay===-1)renderAllPts();
  else if(curDay>=0){renderCalendarStrip();renderDay(curDay);}
  renderStats();
  updateSelects();
  window.refreshVizitPanel?.();
}

function renderDay(di){
  const el=document.getElementById('day-'+di);if(!el)return;
  const pts=getPts(di);
  const d=getDay(di);

  // Preserve note values
  const saved={};
  el.querySelectorAll('textarea.notarea').forEach(ta=>{saved[ta.dataset.key]=ta.value;});

  const active=pts.filter(p=>!p._cx);
  let td=0,tt=0,pd=0,ybu=0,cx=0;
  const dayState=getDay(di);
  pts.forEach((p,i)=>{
    const chk=getChk(di,i),et=getExT(di,i),ec=getExC(di,i);
    const dn=chk.filter(Boolean).length+ec.filter(Boolean).length;
    tt+=chk.length+et.length;td+=dn;
    if(dn===chk.length+et.length&&chk.length+et.length>0)pd++;
    const effectiveYbu=(dayState.ybuOverride&&dayState.ybuOverride[i]!==undefined)?dayState.ybuOverride[i]:p.ybu;
    if(effectiveYbu&&!p._cx)ybu++;
    if(p._cx)cx++;
  });

  let h=`<div class="sumrow">
    <div class="met"><div class="met-v">${active.length}</div><div class="met-l">hasta</div></div>
    <div class="met"><div class="met-v">${pd}</div><div class="met-l">hazır</div></div>
    <div class="met"><div class="met-v">${td}/${tt}</div><div class="met-l">görev</div></div>
    <div class="met red"><div class="met-v">${ybu}</div><div class="met-l">YBÜ</div></div>
    ${cx>0?`<div class="met grey"><div class="met-v">${cx}</div><div class="met-l">iptal</div></div>`:""}
  </div>`;

  if(ybu>0){
    const nm=pts.filter((p,i)=>{const ey=(dayState.ybuOverride&&dayState.ybuOverride[i]!==undefined)?dayState.ybuOverride[i]:p.ybu;return ey&&!p._cx;}).map(p=>p.name.split(' ')[0]).join(', ');
    h+=`<div class="ybubar">🏥 YBÜ: ${nm}</div>`;
  }
  h+=`<div class="dayacts">
    <button class="dbtn add" onclick="openAddPt(${di})">+ Hasta Ekle</button>
    <button class="dbtn" onclick="showDaySum(${di})">📋 Özet</button>
    <button class="dbtn" onclick="showAmList(${di})">🏥 Ameliyat Listesi</button>
    <button class="dbtn" onclick="toggleCompact(${di})">${compactMode[di]?'📋 Detay':'📋 Kompakt'}</button>
    <button class="dbtn" onclick="resetDay(${di})">Sıfırla</button>
  </div>`;

  // Kompakt mod
  if(compactMode[di]){
    const dayS0=getDay(di);
    h+=`<div style="background:#fff;border-radius:10px;overflow:hidden;border:.5px solid rgba(0,0,0,.1)">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="background:#1a1a18;color:#fff">
          <th style="padding:6px 8px;text-align:left;font-weight:500">#</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">Hasta</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">Tanı</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">Ameliyat</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">ASA</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">Dr</th>
          <th style="padding:6px 8px;text-align:left;font-weight:500">Durum</th>
        </tr></thead><tbody>`;
    pts.forEach((p,li)=>{
      const pi2=p._pi!==undefined?p._pi:li;
      const chk2=getChk(di,pi2),et2=getExT(di,pi2),ec2=getExC(di,pi2);
      const dn2=chk2.filter(Boolean).length+ec2.filter(Boolean).length;
      const tt2=chk2.length+et2.length;
      const done2=tt2>0&&dn2===tt2;
      const asa2=(dayS0.asa&&dayS0.asa[pi2])||p.asa||'';
      const tani=getDiagnosis(p);
      const dc2=drCls(p.dr||'');
      const bg2=li%2===0?'#fff':'#f9f9f7';
      h+=`<tr style="background:${done2?'#f0fdf4':bg2};cursor:pointer" onclick="switchDay(${di});toggleCompact(${di});setTimeout(()=>document.getElementById('c-${di}-${pi2}')?.scrollIntoView({behavior:'smooth',block:'center'}),100)">
        <td style="padding:5px 8px;color:#aaa">${li+1}</td>
        <td style="padding:5px 8px"><b>${esc(p.name||'')}</b>${p.age?', <span style=\"color:#888\">' +p.age+ '</span>':''}</td>
        <td style="padding:5px 8px;color:#5f5e5a">${esc(tani)}</td>
        <td style="padding:5px 8px">${esc(p.op||'')}${p.side?' <span style=\"color:#888\">('+p.side+')</span>':''}</td>
        <td style="padding:5px 8px;color:#5f5e5a">${esc(asa2?'ASA'+asa2:'—')}</td>
        <td style="padding:5px 8px"><span class="drbdg dr-${dc2}">${esc(p.dr||'')}</span></td>
        <td style="padding:5px 8px">${done2?'<span style=\"color:#16a34a;font-size:11px\">✓ Hazır</span>':'<span style=\"color:#aaa;font-size:11px\">'+dn2+'/'+tt2+'</span>'}</td>
      </tr>`;
    });
    h+=`</tbody></table></div>`;
    el.innerHTML=h;
    return;
  }

  pts.forEach((p,_li)=>{
    const pi=p._pi!==undefined?p._pi:_li; // use stored original index
    const chk=getChk(di,pi),et=getExT(di,pi),ec=getExC(di,pi),alarm=getAlarm(di,pi);
    const nk=`${di}-${pi}`;
    const note=saved[nk]!==undefined?saved[nk]:getNote(di,pi);
    const dn=chk.filter(Boolean).length+ec.filter(Boolean).length;
    const total=chk.length+et.length;
    const done=dn===total&&total>0;
    const pct=total>0?Math.round(dn/total*100):0;
    const sc=p.side==='SOL'?'sol':p.side==='SAĞ'?'sag':'';
    const sb=p.side?`<span class="bdg ${sc}">${p.side}</span>`:"";
    const yb=p.ybu?'<span class="bdg ybu">YBÜ</span>':"";
    const hb=p.hbsag?'<span class="bdg hb">⚠️ HBsAg+</span>':"";
    const cxb=p._cx?'<span class="bdg cx">İptal</span>':"";
    const dc=drCls(p.dr||"");
    const db=p.dr?`<span class="drbdg dr-${dc}">${p.dr}</span>`:"";
    // ASA badge
    const dayS=getDay(di);
    const ptAsa=(dayS.asa&&dayS.asa[pi])||p.asa||null;
    const asaB=ptAsa?`<span class="bdg" style="background:#f0f0ee;color:#5f5e5a;font-weight:500">ASA ${ptAsa}</span>`:"";
    // Runtime YBÜ override
    const ptYbu=(dayS.ybuOverride&&dayS.ybuOverride[pi]!==undefined)?dayS.ybuOverride[pi]:p.ybu;
    const yb2=ptYbu?'<span class="bdg ybu">YBÜ</span>':"";

    h+=`<div class="card${p._cx?' cx':''} dr-card-${dc}" id="c-${di}-${pi}">
      <div class="chead">
        <div class="cinfo">
          <button class="cname" style="${done&&!p._cx?'text-decoration:line-through;color:#888780':''}" onclick="openDet(${di},${pi})">${esc(p.name||'')}${p.age?', '+p.age:''}</button>
          <div class="cop">${esc(p.op||'')}  </div>
          <div class="cmeta">${sb}${yb2}${hb}${db}${asaB}${cxb}${p.salon?`<span class="bdg k-salon">Salon ${esc(p.salon)}${p.sira?' · '+esc(p.sira):''}</span>`:''}${p.ekip?`<span class="bdg k-ekip">${esc(p.ekip)}</span>`:''}</div>
          ${p.not?`<div class="k-note">${esc(p.not)}</div>`:''}
        </div>
        <div style="display:flex;align-items:center;gap:2px">
          <span class="cnt">${dn}/${total}</span>
          <button onclick="fullComplete(${di},${pi})" title="${done?'Tümünü geri al':'Tümünü tamamla'}" style="font-size:13px;color:${done?'#aaa':'#1d9e75'};cursor:pointer;padding:0 3px;border:none;background:transparent;flex-shrink:0;font-weight:600">${done?'↺':'✓✓'}</button>
          <button class="movebtn" onclick="openMove(${di},${pi})" title="Taşı">⇄</button>
          <button class="cbtn" onclick="openEdit(${di},${pi})" title="Düzenle" style="font-size:11px;color:#888;cursor:pointer;padding:0 3px;border:none;background:transparent;flex-shrink:0">✏️</button>
          <button class="cbtn" onclick="toggleYbu(${di},${pi})" title="${ptYbu?'YBÜ kaldır':'YBÜ ekle'}" style="font-size:11px;color:${ptYbu?'#a32d2d':'#aaa'};cursor:pointer;padding:0 3px;border:none;background:transparent;flex-shrink:0">🏥</button>
          <button class="cbtn" onclick="editAsa(${di},${pi})" title="ASA düzenle" style="font-size:10px;color:#888;cursor:pointer;padding:0 3px;border:.5px solid rgba(0,0,0,.15);border-radius:4px;background:transparent;flex-shrink:0">ASA</button>
          <button class="cbtn" onclick="cancelPt(${di},${pi})" title="${p._cx?'İptali Kaldır':'İptal'}">${p._cx?'↩':'⊘'}</button>
          <button class="delbtn" onclick="delPt(${di},${pi})" title="Sil">🗑</button>
        </div>
      </div>
      <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
      <div class="tasks">`;
    // Sadece bekleyen görevleri göster
    const pendingIdxs=p.tasks.map((_,ti)=>ti).filter(ti=>!chk[ti]);
    const doneCount=p.tasks.filter((_,ti)=>chk[ti]).length;
    if(pendingIdxs.length===0&&!et.filter((_,eti)=>!ec[eti]).length){
      h+=`<div style="font-size:11px;color:#16a34a;padding:6px 2px">✓ Tüm görevler tamamlandı</div>`;
    } else {
      pendingIdxs.forEach(ti=>{
        const t=p.tasks[ti];
        const ak='t_'+ti,ha=alarm[ak],ts=t.replace(/'/g,"\'");
        h+=`<div class="task" onclick="tgl(${di},${pi},${ti})">
          <input type="checkbox" onclick="event.stopPropagation();tgl(${di},${pi},${ti})">
          <label>${esc(t)}</label>
          ${ha?`<span class="atag" onclick="event.stopPropagation();openAlarm(${di},${pi},'${ak}','${ts}')">⏰${ha}</span>`:""}
          <span class="aico" onclick="event.stopPropagation();openAlarm(${di},${pi},'${ak}','${ts}')">🔔</span>
        </div>`;
      });
    }
    if(doneCount>0){
      h+=`<div style="font-size:10px;color:#bbb;padding:2px 2px;cursor:pointer" onclick="this.nextSibling.style.display=this.nextSibling.style.display==='none'?'block':'none'">▸ ${doneCount} tamamlanan</div><div style="display:none">`;
      p.tasks.forEach((t,ti)=>{
        if(!chk[ti])return;
        h+=`<div class="task done" onclick="tgl(${di},${pi},${ti})"><input type="checkbox" checked onclick="event.stopPropagation();tgl(${di},${pi},${ti})"><label>${esc(t)}</label></div>`;
      });
      h+=`</div>`;
    }
    h+='</div>';

    if(et.length){
      h+='<div class="etasks">';
      et.forEach((t,eti)=>{
        if(ec[eti])return;
        const ak='e_'+eti,ha=alarm[ak],ts=(t||'').replace(/'/g,"\'");
        h+=`<div class="etask">
          <input type="checkbox" onclick="tglEx(${di},${pi},${eti})">
          <label onclick="tglEx(${di},${pi},${eti})">${esc(t)}</label>
          ${ha?`<span class="atag" onclick="openAlarm(${di},${pi},'${ak}','${ts}')">⏰${ha}</span>`:""}
          <span class="aico" onclick="openAlarm(${di},${pi},'${ak}','${ts}')">🔔</span>
          <button class="edel" onclick="delEx(${di},${pi},${eti})">×</button>
        </div>`;
      });
      h+='</div>';
    }

    h+=`<div class="addrow"><input class="addinp" type="text" id="nt-${di}-${pi}" placeholder="Ekstra görev..." onkeydown="if(event.key==='Enter')addEx(${di},${pi})"><button class="addbtn" onclick="addEx(${di},${pi})">+</button></div>`;

    const{pre,post,ex}=bldOrders(p);
    const dayS2=getDay(di);
    const exOrd=(dayS2.extraOrders&&dayS2.extraOrders[pi])||[];
    h+='<div class="orders"><div class="otitle">Orderlar</div>';
    if(pre.length){h+='<div class="olbl">Preop:</div><div class="opills">';pre.forEach(o=>{h+=`<span class="opill pre">${o}</span>`;});h+='</div>';}
    h+='<div class="olbl">Postop:</div><div class="opills">';
    post.forEach(o=>{h+=`<span class="opill">${o}</span>`;});
    ex.forEach(o=>{h+=`<span class="opill ex">${o}</span>`;});
    exOrd.forEach((o,oi)=>{h+=`<span class="opill ex" style="cursor:pointer" onclick="delExOrder(${di},${pi},${oi})" title="Kaldır">${esc(o)} <span style="opacity:.4;font-size:10px">×</span></span>`;});
    h+='</div>';
    h+=`<div class="addrow" style="margin:4px 0 0"><input class="addinp" type="text" id="eo-ord-${di}-${pi}" placeholder="Ekstra order..." onkeydown="if(event.key==='Enter')addExOrder(${di},${pi})"><button class="addbtn" onclick="addExOrder(${di},${pi})">+</button></div>`;
    h+='</div>';

    // Onamlar
    const onamlar=bldOnam(p);
    const exOnam=getExOnam(di,pi);
    const allOnam=[...onamlar,...exOnam];
    h+='<div class="orders" style="border-top:.5px solid rgba(0,0,0,.07);padding-top:6px;margin-top:0">';
    h+='<div class="otitle">Alınacak Onamlar</div>';
    if(p.age!==null&&p.age!==undefined&&p.age<18){
      h+=`<div style="font-size:11px;padding:4px 8px;background:#fef3c7;border:.5px solid rgba(146,64,14,.2);border-radius:6px;color:#92400e;margin-bottom:6px;font-weight:500">👨‍👩‍👧 18 yaş altı — <b>Anne VE Baba imzası</b> ayrı ayrı alınacak</div>`;
    }
    if(allOnam.length){
      h+='<div class="opills" style="margin-bottom:6px">';
      onamlar.forEach((o,oi)=>{
        const delKey='del_onam_'+oi;
        const d2=getDay(di);
        const isDeleted=(d2.deletedOnam&&d2.deletedOnam[pi]&&d2.deletedOnam[pi].includes(oi));
        if(isDeleted)return;
        h+=`<span class="opill" style="background:#fef3c7;color:#92400e;border-color:rgba(146,64,14,.2);cursor:pointer" onclick="delAutoOnam(${di},${pi},${oi})" title="Kaldır">
          ${esc(o)} <span style="opacity:.4;margin-left:2px;font-size:11px">×</span>
        </span>`;
      });
      exOnam.forEach((o,oi)=>{
        h+=`<span class="opill" style="background:#fef3c7;color:#92400e;border-color:rgba(146,64,14,.2);cursor:pointer" onclick="delExOnam(${di},${pi},${oi})" title="Sil">
          ${esc(o)} <span style="opacity:.4;margin-left:2px;font-size:11px">×</span>
        </span>`;
      });
      h+='</div>';
    }
    h+=`<div class="addrow" style="margin:0 0 0 0">
      <input class="addinp" type="text" id="eo-${di}-${pi}" placeholder="Ek onam ekle..." 
        onkeydown="if(event.key==='Enter')addExOnam(${di},${pi})"
        style="font-size:11px;padding:5px 8px">
      <button class="addbtn" onclick="addExOnam(${di},${pi})" style="padding:5px 8px;font-size:11px">+</button>
    </div>`;
    h+='</div>';

    // Ameliyat Notu Şablonu (her hastaya özel, kaydedilebilir) — her zaman görünür
    h+=`<div style="margin-top:10px;padding:10px 12px;background:linear-gradient(135deg,#fef9c3,#fef3c7);border:.5px solid rgba(146,64,14,.25);border-radius:8px"><div style="font-size:12px;font-weight:700;color:#92400e;margin-bottom:8px;letter-spacing:.02em">🔪 Ameliyat Notu Şablonu</div>${buildAmlNotuHtml(di,pi,p)}</div>`;
    // Taburcu reçetesi
    h+=mkColl(`rx-${di}-${pi}`,'💊 Taburcu Reçetesi',buildRxHtml(p));
    // Cerrahi protokol
    h+=mkColl(`pr-${di}-${pi}`,'📖 Cerrahi Protokol',buildProtoHtml(p));

    h+=`<div class="note-wrap"><textarea class="notarea" data-key="${nk}" placeholder="Not..." oninput="noteInput(${di},${pi},this.value)" onblur="noteBlur(${di},${pi},this.value)">${esc(note)}</textarea></div>`;
    h+='</div>';
  });

  el.innerHTML=h;
}

// ── Tümü tab ──────────────────────────────────────────────────
let allQ='';
function renderAllPts(){
  const el=document.getElementById('day-all');if(!el)return;
  const q=allQ.toLowerCase().trim();
  let h=`<div style="padding:.75rem 1rem 1rem">
    <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center">
      <input id="all-q" type="text" value="${esc(allQ)}" placeholder="Ad, doktor veya ameliyat ara..."
        style="flex:1;font-size:13px;padding:7px 10px;border:.5px solid rgba(0,0,0,.15);border-radius:8px;background:#f9f9f7;font-family:inherit;outline:none"
        oninput="allQ=this.value;renderAllPts()">
      ${allQ?'<button onclick="allQ=\'\';renderAllPts()" style="font-size:14px;color:#aaa;background:none;border:none;cursor:pointer">✕</button>':''}
    </div>`;

  BASE.forEach((d,di)=>{
    const pts=getPts(di);
    const filtered=q?pts.filter(p=>(p.name||'').toLowerCase().includes(q)||(p.dr||''). toLowerCase().includes(q)||(p.op||''). toLowerCase().includes(q)):pts;
    if(!filtered.length)return;
    h+=`<div style="font-size:12px;font-weight:600;color:#1a1a18;padding:7px 0 5px;border-bottom:.5px solid rgba(0,0,0,.1);margin-bottom:8px;display:flex;justify-content:space-between"><span>${d.label}</span><span style="font-weight:400;color:#888780;font-size:11px">${filtered.filter(p=>!p._cx).length} hasta</span></div>`;
    filtered.forEach(p=>{
      const pi=pts.indexOf(p);
      const chk=getChk(di,pi),et=getExT(di,pi),ec=getExC(di,pi);
      const dn=chk.filter(Boolean).length+ec.filter(Boolean).length;
      const total=chk.length+et.length;
      const pct=total>0?Math.round(dn/total*100):0;
      const dc=drCls(p.dr||'');
      const db=p.dr?`<span class="drbdg dr-${dc}">${p.dr}</span>`:'';
      const hb=p.hbsag?'<span class="bdg hb">⚠️ HBsAg+</span>':'';
      const yb=p.ybu?'<span class="bdg ybu">YBÜ</span>':'';
      const cxb=p._cx?'<span class="bdg cx">İptal</span>':'';
      const sc=p.side==='SOL'?'sol':p.side==='SAĞ'?'sag':'';
      const sb=p.side?`<span class="bdg ${sc}">${p.side}</span>`:'';
      h+=`<div class="card${p._cx?' cx':''}" onclick="switchDay(${di});setTimeout(()=>openDet(${di},${pi}),100)" style="cursor:pointer">
        <div class="chead">
          <div class="cinfo">
            <div style="font-size:14px;font-weight:500;${p._cx?'color:#aaa':''}">${esc(p.name||'')}${p.age?', '+p.age:''}</div>
            <div class="cop">${esc(p.op||'')} </div>
            <div class="cmeta">${sb}${yb}${hb}${db}${cxb}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div class="cnt">${dn}/${total}</div>
            <div style="font-size:9px;color:#aaa">${pct}%</div>
          </div>
        </div>
        <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
      </div>`;
    });
  });
  h+='</div>';
  el.innerHTML=h;
  if(q){const i=document.getElementById('all-q');if(i){const l=i.value.length;i.focus();i.setSelectionRange(l,l);}}
}

// ── Stats bar ────────────────────────────────────────────────
function renderStats(){
  const el=document.getElementById('drstats');if(!el)return;
  let pts=[];
  if(curDay===-1){BASE.forEach((_,di)=>pts.push(...getPts(di)));}
  else pts=getPts(curDay);
  pts=pts.filter(p=>!p._cx);
  const drC={};pts.forEach(p=>{if(p.dr)drC[p.dr]=(drC[p.dr]||0)+1;});
  let h=curDay===-1?`<span style="font-size:10px;color:#888780;margin-right:4px">${pts.length} hasta · Dr:</span>`
    :'<span style="font-size:10px;color:#888780;margin-right:4px">Dr:</span>';
  if(!Object.keys(drC).length)h+='<span style="font-size:10px;color:#ccc">—</span>';
  Object.entries(drC).sort((a,b)=>b[1]-a[1]).forEach(([dr,n])=>{h+=`<span class="spill">${dr} (${n})</span>`;});
  el.innerHTML=h;
}

// ── Actions ───────────────────────────────────────────────────
let protoQ='';
function renderProtoPage(){
  const el=document.getElementById('day-proto');if(!el)return;
  const q=protoQ.toLowerCase().trim();
  let h=`<div class="proto-page">
    <div class="proto-search-wrap">
      <input class="proto-sinp" id="proto-q" type="text" value="${esc(protoQ)}"
        placeholder="Protokol veya anahtar kelime ara..."
        oninput="protoQ=this.value;renderProtoPage()">
    </div>`;
  let found=0;
  Object.keys(PROTOCOLS).forEach((key,idx)=>{
    const txt=PROTOCOLS[key]||'';
    const title=PROTO_TITLES[key]||key;
    if(q&&!title.toLowerCase().includes(q)&&!txt.toLowerCase().includes(q))return;
    found++;
    let dtxt=esc(txt);
    if(q){
      try{const re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');dtxt=dtxt.replace(re,'<mark>$1</mark>');}catch(e){}
    }
    const open=(!q&&idx===0)||!!(q);
    h+=`<div class="proto-section">
      <div class="proto-section-hdr" onclick="toggleProtoSec(this)">
        <span class="proto-section-title">${esc(title)}</span>
        <span style="color:#aaa">${open?'▲':'▼'}</span>
      </div>
      <div class="proto-section-body${open?' open':''}">
        <div class="proto-section-txt">${dtxt}</div>
      </div>
    </div>`;
  });
  if(q&&!found)h+=`<div style="text-align:center;padding:2rem;color:#888780">Sonuç bulunamadı.</div>`;
  h+=`</div>`;
  el.innerHTML=h;
  if(q){const i=document.getElementById('proto-q');if(i){const l=i.value.length;i.focus();i.setSelectionRange(l,l);}}
}
function toggleProtoSec(hdr){
  const body=hdr.nextElementSibling;
  const arr=hdr.querySelector('span:last-child');
  const open=body.classList.toggle('open');
  if(arr)arr.textContent=open?'▲':'▼';
}

// Week accordion
// Haftalar artık preop günlerinin tarihlerinden otomatik oluşturulur (kbbBuildWeeks)
const WEEKS=[];
let openWeeks=new Set(); // hepsi kapalı başlasın

function renderWeekAccordion(){
  const wrap=document.getElementById('week-wrap');
  if(!wrap)return;
  wrap.innerHTML='';
  WEEKS.forEach((w,wi)=>{
    const isOpen=openWeeks.has(wi);
    // Stats
    let totalPts=0,done=0,total=0;
    w.days.forEach(di=>{
      getPts(di).filter(p=>!p._cx).forEach((_,pi)=>{
        totalPts++;
        const chk=getChk(di,pi),ec=getExC(di,pi);
        done+=chk.filter(Boolean).length+ec.filter(Boolean).length;
        total+=chk.length+ec.length;
      });
    });
    const pct=total>0?Math.round(done/total*100):0;

    const grp=document.createElement('div');
    grp.className='week-grp';

    const hdr=document.createElement('div');
    hdr.className='week-hdr';
    hdr.innerHTML=`<div>
      <div class="week-hdr-lbl">${w.label} <span style="font-weight:400;color:#888">— ${w.sub}</span></div>
      <div class="week-hdr-sub">${totalPts} hasta · %${pct} tamamlandı</div>
    </div><span style="color:#aaa;font-size:12px">${isOpen?'▲':'▼'}</span>`;
    hdr.onclick=()=>{
      if(openWeeks.has(wi))openWeeks.delete(wi);
      else openWeeks.add(wi);
      renderCalendarStrip();
    };
    grp.appendChild(hdr);

    const daysDiv=document.createElement('div');
    daysDiv.className='week-days'+(isOpen?' open':'');
    w.days.forEach(di=>{
      const d=BASE[di];if(!d)return;
      const pts=getPts(di).filter(p=>!p._cx);
      let dn=0,tt=0;
      pts.forEach((_,pi)=>{
        const chk=getChk(di,pi),ec=getExC(di,pi);
        dn+=chk.filter(Boolean).length+ec.filter(Boolean).length;
        tt+=chk.length+ec.length;
      });
      const row=document.createElement('div');
      row.className='week-day-row'+(curDay===di?' active':'');
      row.innerHTML=`<span>${d.label}</span><span class="week-day-info">${pts.length?pts.length+' hasta · '+dn+'/'+tt:'boş'}</span>`;
      row.onclick=(i=>()=>switchDay(i))(di);
      daysDiv.appendChild(row);
    });
    grp.appendChild(daysDiv);
    wrap.appendChild(grp);
  });
}

function pickCalWeek(wi){
  window._calOpenWi=wi;
  window._calUserPicked=true;
  renderCalendarStrip();
}

function togglePreopMode(){
  window._preopMode=(window._preopMode==='compact')?'single':'compact';
  switchDay(-10);
}

function renderCalendarStrip(){
  const wrap=document.getElementById('week-wrap');
  if(!wrap)return;
  if(!WEEKS.length){wrap.innerHTML='';return;}
  const today=new Date().toISOString().slice(0,10);
  // Determine which week the current day belongs to
  let activeWi=0;
  WEEKS.forEach((w,wi)=>{ if(w.days.includes(curDay)) activeWi=wi; });
  if(typeof window._calOpenWi==='undefined') window._calOpenWi=activeWi;
  // Sync to curDay's week ONLY if user hasn't manually picked a week,
  // OR if the current day is now in that picked week (i.e., they navigated within it)
  if(!window._calUserPicked) window._calOpenWi=activeWi;
  // Safety: if picked week is out of bounds, reset
  if(window._calOpenWi<0||window._calOpenWi>=WEEKS.length) window._calOpenWi=activeWi;

  let h='<div style="padding:8px 12px;display:flex;align-items:center;gap:8px;flex-wrap:nowrap;overflow-x:auto">';
  // Compact view toggle button
  h+='<button type="button" onclick="togglePreopMode()" title="Kompakt görünüme geç" style="flex-shrink:0;padding:4px 10px;border-radius:14px;border:.5px solid rgba(0,0,0,.15);background:#fff;color:#5f5e5a;font-size:11px;cursor:pointer;white-space:nowrap;display:flex;align-items:center;gap:4px">⊞ Kompakt</button>';
  // Week selector chips
  h+='<div style="display:flex;gap:4px;flex-shrink:0">';
  WEEKS.forEach((w,wi)=>{
    const isAct=wi===window._calOpenWi;
    let wpts=0; w.days.forEach(di=>{wpts+=getPts(di).filter(p=>!p._cx).length;});
    h+='<button type="button" onclick="pickCalWeek('+wi+')" style="padding:4px 10px;border-radius:14px;border:.5px solid '+(isAct?'#1a1a18':'rgba(0,0,0,.15)')+';background:'+(isAct?'#1a1a18':'#fff')+';color:'+(isAct?'#fff':'#5f5e5a')+';font-size:11px;font-weight:'+(isAct?'600':'500')+';cursor:pointer;white-space:nowrap">'+w.label.replace('Hafta ','H')+'<span style="opacity:.6;font-weight:400;margin-left:4px;font-size:10px">'+wpts+'</span></button>';
  });
  h+='</div>';
  // Vertical divider
  h+='<div style="width:1px;height:18px;background:rgba(0,0,0,.1);flex-shrink:0;margin:0 4px"></div>';
  // Days of selected week
  h+='<div style="display:flex;gap:4px;flex:1;min-width:0">';
  const wsel=WEEKS[window._calOpenWi];
  wsel.days.forEach(di=>{
    const d=BASE[di];if(!d)return;
    const pts=getPts(di).filter(p=>!p._cx);
    let dn=0,tt=0;
    pts.forEach((_,pi)=>{const chk=getChk(di,pi),ec=getExC(di,pi);dn+=chk.filter(Boolean).length+ec.filter(Boolean).length;tt+=chk.length+ec.length;});
    const ready=tt>0&&dn===tt;
    const isCur=curDay===di;
    const isTd=d.date===today;
    h+='<button onclick="switchDay('+di+')" style="flex:1;min-width:0;padding:5px 6px;border-radius:8px;border:.5px solid '+(isCur?'#1a1a18':isTd?'#1a1a18':'rgba(0,0,0,.08)')+';background:'+(isCur?'#1a1a18':'#fff')+';color:'+(isCur?'#fff':'#1a1a18')+';font-size:10px;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">';
    h+='<div style="font-weight:600;font-size:10.5px;margin-bottom:1px">'+esc(d.label||'')+(isTd&&!isCur?' <span style="font-size:8px;background:#1a1a18;color:#fff;padding:0 4px;border-radius:3px;letter-spacing:.05em">●</span>':'')+'</div>';
    h+='<div style="font-size:9px;opacity:.7">'+(pts.length?pts.length+' hasta'+(ready?' ✓':'· '+dn+'/'+tt):'boş')+'</div>';
    h+='</button>';
  });
  h+='</div></div>';
  wrap.innerHTML=h;
}

// Backward-compat: some legacy code paths still call renderWeekAccordion
function renderWeekAccordionLegacy(){renderCalendarStrip();}


function switchDay(di){
  curDay=di;
  // When navigating to a real day, reset the manual week pick so the calendar
  // strip can follow the new day. (Week chip clicks still work via pickCalWeek.)
  if(di>=0)window._calUserPicked=false;
  // Use IDs for special tabs, indices for days
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.day').forEach(d=>d.classList.remove('active'));

  const ww=document.getElementById('week-wrap');
  if(di===-10){
    // Preop tab → if user previously chose "compact agenda", show it; else single-day view
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.day').forEach(d=>d.classList.remove('active'));
    document.getElementById('tab-preop')&&document.getElementById('tab-preop').classList.add('active');
    if(window._preopMode==='compact'){
      document.getElementById('day-preop')&&document.getElementById('day-preop').classList.add('active');
      if(ww)ww.style.display='none';
      renderPreopAgenda();
    } else {
      const targetDay=curDay>=0&&BASE[curDay]?curDay:kbbDefaultPreopDay();
      curDay=targetDay;
      document.getElementById('day-'+targetDay)&&document.getElementById('day-'+targetDay).classList.add('active');
      if(ww)ww.style.display='block';
      renderCalendarStrip();
      renderDay(targetDay);
    }
    renderStats();
    return;
  } else if(di===-20){
    document.getElementById('tab-bugun')?.classList.add('active');
    document.getElementById('day-bugun')?.classList.add('active');
    if(ww)ww.style.display='none';
    window.KBBBugun?.render();
  } else if(di===-4){
    document.getElementById('tab-proto').classList.add('active');
    document.getElementById('day-proto').classList.add('active');
    if(ww)ww.style.display='none';
    renderProtoPage();
  } else if(di===-3){
    document.getElementById('tab-asistan').classList.add('active');
    document.getElementById('day-asistan').classList.add('active');
    if(ww)ww.style.display='none';
    renderAsistan();
  } else if(di===-1){
    document.getElementById('tab-all').classList.add('active');
    document.getElementById('day-all').classList.add('active');
    if(ww)ww.style.display='none';
    renderAllPts();
  } else if(di===-5){
    document.getElementById('tab-servis').classList.add('active');
    document.getElementById('day-servis').classList.add('active');
    if(ww)ww.style.display='none';
    renderServis();
  } else if(di===-6){
    document.getElementById('tab-morbi').classList.add('active');
    document.getElementById('day-morbi').classList.add('active');
    if(ww)ww.style.display='none';
    renderMorbi();
  } else {
    document.getElementById('tab-preop')&&document.getElementById('tab-preop').classList.add('active');
    document.getElementById('day-'+di)&&document.getElementById('day-'+di).classList.add('active');
    if(ww)ww.style.display='block';
    renderDay(di);
  }
  renderCalendarStrip();
  renderStats();
  window.dispatchEvent(new CustomEvent('kbb:nav',{detail:di}));
  if(window.scrollY>200)window.scrollTo({top:0});
}

function addExOnam(di,pi){
  const inp=document.getElementById(`eo-${di}-${pi}`);
  const val=inp.value.trim();if(!val)return;
  const d=getDay(di);
  if(!d.extraOnam)d.extraOnam=[];
  if(!d.extraOnam[pi])d.extraOnam[pi]=[];
  d.extraOnam[pi].push(val);
  inp.value='';
  renderDay(di);
  save(di,'extraOnam',d.extraOnam);
}
function delAutoOnam(di,pi,oi){
  const d=getDay(di);
  if(!d.deletedOnam)d.deletedOnam=[];
  if(!d.deletedOnam[pi])d.deletedOnam[pi]=[];
  if(!d.deletedOnam[pi].includes(oi))d.deletedOnam[pi].push(oi);
  renderDay(di);
  save(di,'deletedOnam',d.deletedOnam);
}
function delExOnam(di,pi,oi){
  const d=getDay(di);
  if(!d.extraOnam||!d.extraOnam[pi])return;
  d.extraOnam[pi].splice(oi,1);
  renderDay(di);
  save(di,'extraOnam',d.extraOnam);
}

function toggleYbu(di,pi){
  const d=getDay(di);
  if(!d.ybuOverride)d.ybuOverride={};
  const current=(d.ybuOverride[pi]!==undefined)?d.ybuOverride[pi]:(getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi])).ybu;
  d.ybuOverride[pi]=!current;
  save(di,'ybuOverride',d.ybuOverride);
  renderDay(di);
  renderStats();
}

function editAsa(di,pi){
  const d=getDay(di);
  const current=(d.asa&&d.asa[pi])||(getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi])).asa||'';
  // Modal ile ASA seç
  const ov=document.createElement('div');
  ov.className='ov open';ov.id='asa-pick-ov';
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  const vals=['1','2','3','4','1E','2E','3E','4E'];
  let h=`<div class="modal"><h3 style="margin:0 0 4px">ASA Skoru</h3>
  <div style="font-size:12px;color:#888;margin-bottom:14px">${(getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi])).name||''}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">`;
  vals.forEach(v=>{
    const sel=v===current;
    h+=`<button onclick="setAsaVal(${di},${pi},'${v}')" style="padding:10px;border-radius:8px;border:.5px solid ${sel?'#1a1a18':'#ddd'};background:${sel?'#1a1a18':'#fff'};color:${sel?'#fff':'#333'};font-size:14px;font-weight:600;cursor:pointer">ASA ${v}</button>`;
  });
  h+=`</div><button onclick="setAsaVal(${di},${pi},'')" style="width:100%;padding:8px;border-radius:8px;border:.5px solid #ddd;background:#f5f5f3;color:#888;cursor:pointer;margin-bottom:4px">Temizle</button>
  <button onclick="document.getElementById('asa-pick-ov').remove()" style="width:100%;padding:8px;border-radius:8px;border:.5px solid #ddd;background:#fff;color:#333;cursor:pointer">İptal</button>
  </div>`;
  ov.innerHTML=h;
  document.body.appendChild(ov);
}
function setAsaVal(di,pi,v){
  const d=getDay(di);
  if(!d.asa)d.asa={};
  if(v==='')delete d.asa[pi]; else d.asa[pi]=v;
  save(di,'asa',d.asa);
  const ov=document.getElementById('asa-pick-ov');if(ov)ov.remove();
  renderDay(di);
}

function openEdit(di,pi){
  const p=getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  const d=getDay(di);
  const ov=document.createElement('div');
  ov.className='ov open';ov.id='edit-pt-ov';
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  const fld=(k,lbl,v,type='text')=>`<div style="margin-bottom:10px">
    <div style="font-size:11px;color:#888;margin-bottom:3px">${lbl}</div>
    <input id="ep-${k}" type="${type}" value="${(v||'').toString().replace(/"/g,'&quot;')}" style="width:100%;padding:7px 10px;border:.5px solid #ddd;border-radius:8px;font-size:13px;box-sizing:border-box">
  </div>`;
  const ta=(k,lbl,v)=>`<div style="margin-bottom:10px">
    <div style="font-size:11px;color:#888;margin-bottom:3px">${lbl}</div>
    <textarea id="ep-${k}" rows="3" style="width:100%;padding:7px 10px;border:.5px solid #ddd;border-radius:8px;font-size:12px;box-sizing:border-box;resize:vertical">${(v||'').replace(/</g,'&lt;')}</textarea>
  </div>`;
  ov.innerHTML=`<div class="modal" style="max-width:420px;width:95vw;max-height:88vh;overflow-y:auto">
    <h3 style="margin:0 0 14px">Hasta Düzenle</h3>
    ${fld('name','Ad Soyad',p.name)}
    ${fld('age','Yaş',p.age,'number')}
    ${fld('op','Ameliyat',p.op)}
    ${fld('dr','Doktor',p.dr)}
    ${fld('side','Taraf (SAĞ/SOL)',p.side)}
    ${ta('muayene','Muayene Notu',p.muayene)}
    <div style="display:flex;gap:8px;margin-top:4px">
      <button onclick="saveEdit(${di},${pi})" style="flex:1;padding:10px;background:#1a1a18;color:#fff;border:none;border-radius:8px;font-size:13px;cursor:pointer;font-weight:600">Kaydet</button>
      <button onclick="document.getElementById('edit-pt-ov').remove()" style="flex:1;padding:10px;background:#f5f5f3;color:#333;border:.5px solid #ddd;border-radius:8px;font-size:13px;cursor:pointer">İptal</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
}
function saveEdit(di,pi){
  const d=getDay(di);
  if(!d.ptEdits)d.ptEdits={};
  const get=k=>document.getElementById('ep-'+k)?.value||'';
  d.ptEdits[pi]={
    name:get('name'),age:get('age'),op:get('op'),
    dr:get('dr'),side:get('side'),muayene:get('muayene')
  };
  save(di,'ptEdits',d.ptEdits);
  const ov=document.getElementById('edit-pt-ov');if(ov)ov.remove();
  renderDay(di);
  renderStats();
}

function showAmList(di){
  const d=BASE[di];
  const pts=getPts(di).filter(p=>!p._cx);
  document.getElementById('amlist-title').textContent=d.label+' — Ameliyat Listesi ('+pts.length+' hasta)';

  // Table
  let tbl='<table class="amtbl"><thead><tr>';
  ['#','HASTA ADI-SOYADI','TANI','AMELİYAT','SER/ASA','MUAYENE','DR'].forEach(h=>{
    tbl+=`<th>${h}</th>`;
  });
  tbl+='</tr></thead><tbody>';

  pts.forEach((p,i)=>{
    const dayS=getDay(di);
    const ptAsa=(dayS.asa&&dayS.asa[p._pi])||p.asa||'';
    const ser=p.hbsag?'HBsAg+':'—';
    const asaTxt=ptAsa?`ASA${ptAsa}`:'';
    const serAsa=[ser!=='—'?ser:'',asaTxt].filter(Boolean).join('/') || '—/—';
    const muayene=(p.muayene||'').replace(/\n/g,' | ').substring(0,120)+(p.muayene&&p.muayene.length>120?'…':'');
    const op=p.op||'';
    const side=p.side?` (${p.side})`:'';
    tbl+=`<tr>
      <td style="color:#aaa;text-align:center">${i+1}</td>
      <td><b>${esc(p.name||'')}</b>${p.age?`<br><span style="color:#888;font-size:10px">${p.age} yaş</span>`:''}</td>
      <td>${esc(op)}</td>
      <td>${esc(op+side)}</td>
      <td style="white-space:nowrap">${esc(serAsa)}</td>
      <td class="muayene-cell">${esc(muayene)}</td>
      <td><span class="drbdg dr-${drCls(p.dr||'')}">${esc(p.dr||'')}</span></td>
    </tr>`;
  });
  tbl+='</tbody></table>';
  document.getElementById('amlist-table').innerHTML=tbl;

  // Plain text
  const pad=(s,n)=>(s||'').substring(0,n).padEnd(n);
  let txt=`${d.label} — AMELİYAT LİSTESİ\n${'─'.repeat(80)}\n`;
  txt+=`${'#'.padEnd(3)} ${'HASTA'.padEnd(22)} ${'AMELİYAT'.padEnd(35)} ${'DR'.padEnd(5)} ASA\n`;
  txt+='─'.repeat(80)+'\n';
  pts.forEach((p,i)=>{
    const dayS=getDay(di);
    const asa=(dayS.asa&&dayS.asa[p._pi])||p.asa||'';
    txt+=`${String(i+1).padEnd(3)} ${pad(p.name,22)} ${pad(p.op+(p.side?' ('+p.side+')':''),35)} ${pad(p.dr,5)} ${asa}\n`;
  });
  document.getElementById('amlist-txt').value=txt;
  openOv('amlist-ov');
}

// ── Otomatik TANI ────────────────────────────────────────────
function getDiagnosis(p){
  const op=(p.op||'').toLowerCase();
  const m=(p.muayene||'').toLowerCase();
  const side=p.side?p.side+' ':'';
  if(p.totallarenj||op.includes('larenjektomi'))return'Larenks Patolojisi';
  if(op.includes('salvage')||op.includes('parsiyel larenj'))return'Larenks Patolojisi';
  if(op.includes('temporal kemik')||op.includes('parotidektomi')&&op.includes('kemik'))return'Nüks Aurikula BCC';
  if(op.includes('parotid'))return'Parotis Patolojisi';
  if(p.tiroid&&p.boyun)return'Tiroid Patolojisi + Boyun Met.';
  if(p.tiroid||op.includes('tiroidektomi')||op.includes('lobektomi'))return'Tiroid Patolojisi';
  if(p.paratiroid||op.includes('paratiroid'))return'Paratiroid Adenomu';
  if(p.boyun||op.includes('boyun dis'))return'Boyun Patolojisi';
  if(op.includes('kohlear')||op.includes('implant'))return'Bilateral SNİK';
  if(op.includes('stapedot'))return side+'Otoskleroz';
  if(op.includes('fasiyal')||op.includes('dekompres'))return'Fasiyal Paralizi';
  // Kulak
  const isKulak=p.kulak||(op.includes('timpanoplasti')||op.includes('icwtm')||op.includes('miringoplasti')||/ tp[^a-z]/.test(op)||op.endsWith(' tp'));
  if(isKulak){
    const isVT=op.includes('vt')||op.includes('ventilasyon')||op.includes('miringotomi');
    if(isVT&&!op.includes('timpanoplasti')&&!op.includes('icwtm')&&!op.includes('miringoplasti'))
      return m.includes('eom')?'AV+EOM':'EOM';
    return side+'KOM';
  }
  // (VT tek başına — adenoid yoksa)
  // Nazal
  if(op.includes('frontal sinüs')||op.includes('mukosel'))return'Frontal Sinüs Patolojisi';
  if(op.includes('osteoplastik'))return'Frontal Sinüs Patolojisi';
  if(op.includes('dsr')||p.lavaj)return'Epifora';
  if(p.fess||op.includes('fess')){
    if(m.includes('polip')||op.includes('polip'))return'Nazal Polipozis';
    return'Nazal Polipozis / Kronik Sinüzit';
  }
  if(op.includes('bos')&&op.includes('rinore'))return'BOS Rinore';
  if(op.includes('koanal'))return'Koanal Atrezi';
  if(p.acik||op.includes('srp')||op.includes('septorinoplasti'))return'NSD';
  if(p.rinomano||op.includes('septoplasti')||op.includes('konka'))return'NSD';
  // Tonsil/Adenoid
  if(op.includes('adenotonsil')||(op.includes('adenoid')&&(op.includes('tonsil')||p.tonsil)))return'AV+KRT';
  if(p.tonsil||op.includes('tonsillektomi')||op.includes('tonsillotomi'))return'KRT';
  const isAdeno=op.includes('adenoidektomi')||op.includes('adenoid');
  const isVT2=op.includes(' vt')||op.includes('+vt')||op.includes('ventilasyon tüp')||op.includes('miringotomi');
  if(isAdeno&&isVT2)return'AV+EOM';
  if(isAdeno)return'AV';
  if(isVT2)return'EOM';
  if(p.osas||op.includes('uyku cerrahisi')||op.includes('uyku endoskopisi'))
    return'OSAS'+(p.rinomano||op.includes('sept')?'+NSD':'');
  if(op.includes('dl')||op.includes('larengoskopi')||op.includes('stripping')||op.includes('reinke')||op.includes('bx'))return'Larenks Patolojisi';
  if(op.includes('ranula'))return'Ranula';
  if(op.includes('submandib'))return'Submandibular Kitle';
  if(op.includes('stoma'))return'Stoma Darlığı';
  return'—';
}

// Hoca kıdem sırası (düşük = kıdemli)
const DR_KIDEM={'SG':0,'HEÖ':1,'FÖ':2,'SŞE':3,'SÇ':4,'RG':5,'EK':6,'HB':7,'MSG':8,'GKÇ':9};


// ── Kompakt görünüm ───────────────────────────────────────────
let compactMode={};
function toggleCompact(di){
  compactMode[di]=!compactMode[di];
  renderDay(di);
}


// ── Servis Sekmesi ─────────────────────────────────────────────
let _editRoom=null;

let _moveFromRoom = null;
function moveServisPatient(fromRoomId){
  _moveFromRoom = fromRoomId;
  const pt = (S.servis||{})[fromRoomId];
  document.getElementById('smove-title').textContent = 'Oda Değiştir: ' + (pt?.name||fromRoomId);
  const sel = document.getElementById('smove-room');
  sel.innerHTML = '';
  ROOMS.forEach(r=>{
    if(r.id === fromRoomId) return;
    const occupied = (S.servis||{})[r.id];
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = r.label + (occupied ? ' (Dolu: '+occupied.name+')' : ' — Boş');
    sel.appendChild(opt);
  });
  openOv('servis-move-ov');
}

function confirmServisMove(){
  if(!_moveFromRoom) return;
  const toRoomId = document.getElementById('smove-room').value;
  if(!S.servis) S.servis = {};
  const pt = S.servis[_moveFromRoom];
  if(!pt){ closeOv('servis-move-ov'); return; }
  if(S.servis[toRoomId]){
    if(!confirm('Hedef odada hasta var. Yine de taşınsın mı?')) return;
  }
  S.servis[toRoomId] = pt;
  delete S.servis[_moveFromRoom];
  _moveFromRoom = null;
  closeOv('servis-move-ov');
  saveServis();
  renderServis();
}




function updateVizitIzlem(roomId, text){
  if(!S.servis) S.servis={};
  if(!S.servis[roomId]) S.servis[roomId]={};
  S.servis[roomId].izlem = text.trim();
  saveServis();
}

// ── Collapsible sections (reçete & protokol) ─────────────────
function toggleColl(id){
  const b=document.getElementById('cb-'+id);
  const a=document.getElementById('ca-'+id);
  if(!b)return;
  const open=b.classList.toggle('open');
  if(a)a.textContent=open?'▲':'▼';
}

function buildRxHtml(p){
  const key=getDischargeKey(p);
  if(!key||!DISCHARGE[key])return'<div style="font-size:11px;color:#aaa">Bu ameliyat için reçete tanımlı değil.</div>';
  const d=DISCHARGE[key];
  let h='';
  d.drugs.forEach(drug=>{h+=`<div class="rx-drug">${esc(drug)}</div>`;});
  if(d.notes)h+=`<div class="rx-note">📋 ${esc(d.notes)}</div>`;
  return h;
}

// Hasta op string'inden en uygun konsensus protokolünü bul
function suggestKonsensus(op){
  if(typeof KONSENSUS_PROTOKOL==='undefined'||!op)return '';
  const oTokens=_opTokens(op);
  if(!oTokens.length)return '';
  let bestKey='';let bestScore=0;
  Object.keys(KONSENSUS_PROTOKOL).forEach(k=>{
    const tNorm=_normTr(KONSENSUS_PROTOKOL[k].title||k);
    let score=0;
    oTokens.forEach(tok=>{ if(tNorm.includes(tok)) score++; });
    if(score>bestScore){bestScore=score;bestKey=k;}
  });
  return bestScore>=1?bestKey:'';
}

function buildProtoHtml(p){
  // Önce KBB Konsensus 2026'dan eşleşme arar
  const kKey=(typeof suggestKonsensus==='function')?suggestKonsensus(p.op||''):'';
  if(kKey&&KONSENSUS_PROTOKOL[kKey]){
    const tpl=KONSENSUS_PROTOKOL[kKey];
    // Build a richer view with title + body, also offer dropdown to pick different
    const entries=Object.keys(KONSENSUS_PROTOKOL).map(k=>({k,t:(KONSENSUS_PROTOKOL[k].title||k)}));
    entries.sort((a,b)=>a.t.localeCompare(b.t,'tr'));
    let h='<div style="padding:4px 0">';
    h+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">';
    h+='<span style="font-size:10px;color:#0369a1;font-weight:600;background:#dbeafe;padding:2px 6px;border-radius:4px">KBB KONSENSUS 2026</span>';
    h+='<select onchange="window._kpSel=this.value;document.getElementById(\'kp-body\').innerText=KONSENSUS_PROTOKOL[this.value].body" style="flex:1;min-width:0;font-size:11px;padding:3px 5px;border:.5px solid rgba(0,0,0,.12);border-radius:5px;background:#fff">';
    entries.forEach(({k,t})=>{
      h+='<option value="'+k+'"'+(k===kKey?' selected':'')+'>'+esc(t)+'</option>';
    });
    h+='</select></div>';
    h+='<div style="font-size:11px;line-height:1.55;color:#1a1a18;white-space:pre-wrap;max-height:420px;overflow-y:auto;padding:8px 10px;background:#fafaf8;border:.5px solid rgba(0,0,0,.08);border-radius:6px" id="kp-body">'+esc(tpl.body)+'</div>';
    h+='</div>';
    return h;
  }
  // Fallback: eski PROTOCOLS sözlüğü
  const key=getProtoKey(p);
  if(key&&PROTOCOLS[key]){
    return'<div class="proto-txt">'+esc(PROTOCOLS[key])+'</div>';
  }
  return'<div style="font-size:11px;color:#aaa;padding:6px">Bu ameliyat için protokol tanımlı değil. Hastanın op alanını güncelleyin veya KBB Konsensus 2026\'dan farklı bir protokol seçin.</div>';
}

function mkColl(id,title,bodyHtml){
  return`<div>
    <div class="coll-hdr" onclick="toggleColl('${id}')">
      <span class="coll-title">${title}</span>
      <span class="coll-arr" id="ca-${id}">▼</span>
    </div>
    <div class="coll-body" id="cb-${id}">${bodyHtml}</div>
  </div>`;
}

function buildAmlNotuHtml(di,pi,p){
  if(!S[di])S[di]={};
  if(!S[di].amlNotu)S[di].amlNotu={};
  if(!S[di].amlSablon)S[di].amlSablon={};
  const savedKey=S[di].amlSablon[pi]||'';
  const savedNote=S[di].amlNotu[pi]||'';
  const suggestedKey=savedKey||suggestAmlSablon(p.op||'');
  const displayValue=savedNote||(suggestedKey&&AML_SABLON[suggestedKey]?(AML_SABLON[suggestedKey].body||''):'');
  // Build dropdown
  const entries=Object.keys(AML_SABLON).map(k=>({k,t:(AML_SABLON[k].title||k)}));
  entries.sort((a,b)=>a.t.localeCompare(b.t,'tr'));
  let opts='<option value="">— şablon seç —</option>';
  entries.forEach(({k,t})=>{
    opts+='<option value="'+k+'"'+(suggestedKey===k?' selected':'')+'>'+esc(t)+'</option>';
  });
  const taId='am-ta-'+di+'-'+pi;
  const selId='am-sel-'+di+'-'+pi;
  let h='<div style="padding:6px 0">';
  h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">';
  h+='<select id="'+selId+'" onchange="loadAmlNotuFromSablon('+di+','+pi+')" style="flex:1;min-width:200px;font-size:11px;padding:4px 6px;border:.5px solid rgba(0,0,0,.15);border-radius:6px;background:#fff">'+opts+'</select>';
  h+='</div>';
  h+='<textarea id="'+taId+'" placeholder="Şablon seçince otomatik doldurulur. Üzerinde değişiklik yapabilirsiniz." style="width:100%;box-sizing:border-box;min-height:160px;font-size:11px;line-height:1.4;padding:8px;border:.5px solid rgba(0,0,0,.15);border-radius:6px;font-family:inherit;resize:vertical">'+esc(displayValue)+'</textarea>';
  h+='<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">';
  h+='<button onclick="saveAmlNotu('+di+','+pi+')" style="font-size:11px;padding:5px 10px;border-radius:6px;border:0;background:#16a34a;color:#fff;cursor:pointer;font-weight:600">💾 Kaydet</button>';
  h+='<button onclick="copyAmlNotu('+di+','+pi+')" style="font-size:11px;padding:5px 10px;border-radius:6px;border:.5px solid rgba(0,0,0,.12);background:#fff;color:#5f5e5a;cursor:pointer">📋 Kopyala</button>';
  if(savedNote){h+='<span style="font-size:10px;color:#16a34a;align-self:center;margin-left:4px">✓ kaydedilmiş</span>';}
  h+='</div></div>';
  return h;
}

function loadAmlNotuFromSablon(di,pi){
  const sel=document.getElementById('am-sel-'+di+'-'+pi);
  const ta=document.getElementById('am-ta-'+di+'-'+pi);
  if(!sel||!ta)return;
  const key=sel.value;
  if(!key)return;
  if(ta.value.trim() && !confirm('Mevcut ameliyat notu üzerine yazılacak. Devam edilsin mi?'))return;
  const tpl=AML_SABLON[key];
  ta.value=tpl?(tpl.body||''):'';
}

function saveAmlNotu(di,pi){
  const sel=document.getElementById('am-sel-'+di+'-'+pi);
  const ta=document.getElementById('am-ta-'+di+'-'+pi);
  if(!ta)return;
  if(!S[di])S[di]={};
  if(!S[di].amlNotu)S[di].amlNotu={};
  if(!S[di].amlSablon)S[di].amlSablon={};
  S[di].amlNotu[pi]=ta.value;
  S[di].amlSablon[pi]=sel?sel.value:'';
  if(typeof fbPut==='function')fbPut(di,S[di]).catch(()=>{});
  // Visual feedback
  const btn=document.querySelector('button[onclick="saveAmlNotu('+di+','+pi+')"]');
  if(btn){const orig=btn.textContent;btn.textContent='✓ Kaydedildi';btn.style.background='#15803d';setTimeout(()=>{btn.textContent=orig;btn.style.background='#16a34a';},1500);}
}

function copyAmlNotu(di,pi){
  const ta=document.getElementById('am-ta-'+di+'-'+pi);
  if(!ta||!ta.value.trim()){alert('Kopyalanacak not yok');return;}
  navigator.clipboard.writeText(ta.value).then(()=>{
    const btn=document.querySelector('button[onclick="copyAmlNotu('+di+','+pi+')"]');
    if(btn){const orig=btn.textContent;btn.textContent='✓ Kopyalandı';setTimeout(()=>{btn.textContent=orig;},1500);}
  }).catch(()=>{ta.select();document.execCommand('copy');});
}

// ── Ekstra order ekleme/çıkarma ───────────────────────────────
function addExOrder(di,pi){
  const inp=document.getElementById(`eo-ord-${di}-${pi}`);
  const val=inp.value.trim();if(!val)return;
  const d=getDay(di);
  if(!d.extraOrders)d.extraOrders={};
  if(!d.extraOrders[pi])d.extraOrders[pi]=[];
  d.extraOrders[pi].push(val);
  inp.value='';
  renderDay(di);
  save(di,'extraOrders',d.extraOrders);
}

function delExOrder(di,pi,oi){
  const d=getDay(di);
  if(!d.extraOrders||!d.extraOrders[pi])return;
  d.extraOrders[pi].splice(oi,1);
  renderDay(di);
  save(di,'extraOrders',d.extraOrders);
}

// ── Postop toplu işaretleme ───────────────────────────────────
function poFullComplete(key){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  const parts=key.split('_');
  const di=parseInt(parts[1]),pi=parseInt(parts[2]);
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  if(!p)return;
  const poDay=getPostopDay(di);
  const tasks=bldPoTasks(p,poDay);
  const allDone=tasks.every(t=>S.po[key][t.id]&&S.po[key][t.id].done);
  tasks.forEach(t=>{
    if(!S.po[key][t.id])S.po[key][t.id]={};
    S.po[key][t.id].done=!allDone;
  });
  renderPostop();
  savePo();
}


function saveRoomField(el){
  el.style.background='#eff6ff';
  el.style.borderColor='transparent';
  const roomId=el.dataset.room;
  const field=el.dataset.field;
  if(!roomId||!field)return;
  if(!S.servis||!S.servis[roomId])return;
  S.servis[roomId][field]=el.innerText.trim();
  saveServis();
}


// ── Servis otomatik gün artışı ────────────────────────────────
function getEffectiveDay(pt){
  if(!pt||!pt.statusDay)return'';
  if(pt.status==='PREOP'||pt.status==='YBU')return pt.statusDay||'';
  const base=pt.baseDate;
  if(!base)return pt.statusDay||'';
  const today=new Date(); today.setHours(0,0,0,0);
  const bd=new Date(base+'T00:00:00'); bd.setHours(0,0,0,0);
  const diff=Math.round((today-bd)/(1000*60*60*24));
  const stored=parseInt(pt.statusDay)||0;
  return String(stored+diff);
}


let _servisUndo=[];
function saveServis(){
  // Push current state to undo stack before saving
  _servisUndo.push(JSON.stringify(S.servis||{}));
  if(_servisUndo.length>15)_servisUndo.shift();
  setSd('wait');
  fbPut('servis',S.servis||{}).then(()=>setSd('on')).catch(()=>setSd('err'));
}
function undoServis(){
  if(!_servisUndo.length){alert('Geri alınacak işlem yok.');return;}
  const prev=_servisUndo.pop();
  S.servis=JSON.parse(prev);
  setSd('wait');
  fbPut('servis',S.servis).then(()=>{setSd('on');renderServis();if(document.getElementById('vizit-ov').classList.contains('open'))showVizitListesi();}).catch(()=>setSd('err'));
}

function servisStatusChange(){
  const s=document.getElementById('sf-status').value;
  const lbl=document.getElementById('sf-day-lbl');
  const inp=document.getElementById('sf-day');
  if(s==='PREOP'||s==='YBU'){inp.style.display='none';if(lbl)lbl.style.display='none';}
  else{inp.style.display='';if(lbl)lbl.style.display='';}
}

function loadAmlSablon(){
  const key=document.getElementById('sf-aml-sablon').value;
  const ta=document.getElementById('sf-aml-notu');
  if(!key){return;}
  if(!ta)return;
  if(ta.value.trim() && !confirm('Mevcut ameliyat notu üzerine yazılacak. Devam edilsin mi?'))return;
  const tpl=AML_SABLON[key];
  ta.value=tpl?(tpl.body||''):'';
}

function openServisRoom(roomId){
  _editRoom=roomId;
  _editBekleyen=null;
  const r=ROOMS.find(r=>r.id===roomId);
  document.getElementById('servis-modal-title').textContent='Oda '+roomId;
  const pt=(S.servis||{})[roomId]||{};
  document.getElementById('sf-name').value=pt.name||'';
  document.getElementById('sf-age').value=pt.age||'';
  document.getElementById('sf-status').value=pt.status||'PREOP';
  document.getElementById('sf-day').value=(pt.status==='POSTOP'||pt.status==='MEDTED')&&pt.baseDate?getEffectiveDay(pt):(pt.statusDay||'');
  document.getElementById('sf-dr').value=pt.dr||'';
  document.getElementById('sf-tani').value=pt.tani||'';
  document.getElementById('sf-aml').value=pt.aml||'';
  // Populate ameliyat şablonu select
  const sel=document.getElementById('sf-aml-sablon');
  if(sel){
    let opts='<option value="">— şablon seç —</option>';
    const entries=Object.keys(AML_SABLON).map(k=>({k,t:(AML_SABLON[k].title||k)}));
    entries.sort((a,b)=>a.t.localeCompare(b.t,'tr'));
    entries.forEach(({k,t})=>{
      opts+='<option value="'+k+'"'+(pt.aml_sablon===k?' selected':'')+'>'+t+'</option>';
    });
    sel.innerHTML=opts;
  }
  document.getElementById('sf-aml-notu').value=pt.aml_notu||'';
  // Parse BH/DKİ/Alerji/KBB Op from ozgecmis
  const ozgLines=(pt.ozgecmis||'').split('\n');
  let bh='',dki='',alerji='',kbbop='',extra=[];
  ozgLines.forEach(l=>{
    const u=l.toUpperCase();
    if(u.startsWith('BH:'))bh=l.slice(3).trim();
    else if(u.startsWith('DKİ:'))dki=l.slice(4).trim();
    else if(u.startsWith('DKI:'))dki=l.slice(4).trim();
    else if(u.startsWith('ALERJİ:'))alerji=l.slice(7).trim();
    else if(u.startsWith('ALERJI:'))alerji=l.slice(7).trim();
    else if(u.startsWith('KBB OP:'))kbbop=l.slice(7).trim();
    else extra.push(l);
  });
  document.getElementById('sf-bh').value=bh;
  document.getElementById('sf-dki').value=dki;
  document.getElementById('sf-alerji').value=alerji;
  document.getElementById('sf-kbbop').value=kbbop;
  document.getElementById('sf-ozgecmis').value=extra.join('\n').trim();
  document.getElementById('sf-izlem').value=pt.izlem||'';
  document.getElementById('sf-hbsag').checked=!!pt.hbsag;
  document.getElementById('sf-pacu').checked=!!pt.pacu;
  servisStatusChange();
  kbbFillOneri(pt);
  openOv('servis-ov');
}

function saveServisPatient(){
  const name=document.getElementById('sf-name').value.trim();
  if(!S.servis)S.servis={};
  const buildPt=()=>({
    name,
    age:document.getElementById('sf-age').value||'',
    status:document.getElementById('sf-status').value,
    statusDay:document.getElementById('sf-day').value||'',
    baseDate:new Date().toISOString().slice(0,10),
    dr:document.getElementById('sf-dr').value,
    tani:document.getElementById('sf-tani').value.trim(),
    aml:document.getElementById('sf-aml').value.trim(),
    aml_sablon:document.getElementById('sf-aml-sablon').value,
    aml_notu:document.getElementById('sf-aml-notu').value.trim(),
    ozgecmis:(()=>{
      const bh=document.getElementById('sf-bh').value.trim();
      const dki=document.getElementById('sf-dki').value.trim();
      const alerji=document.getElementById('sf-alerji').value.trim();
      const kbbop=document.getElementById('sf-kbbop').value.trim();
      const extra=document.getElementById('sf-ozgecmis').value.trim();
      const parts=[];
      if(bh)parts.push('BH:'+bh);
      if(dki)parts.push('DKİ:'+dki);
      if(alerji)parts.push('ALERJİ:'+alerji);
      if(kbbop)parts.push('KBB OP:'+kbbop);
      if(extra)parts.push(extra);
      return parts.join('\n');
    })(),
    izlem:document.getElementById('sf-izlem').value.trim(),
    hbsag:document.getElementById('sf-hbsag').checked,
    pacu:document.getElementById('sf-pacu').checked,
  });

  // Bekleyen düzenleme modu
  if(_editBekleyen!==null){
    if(!S.servis._bekleyen)S.servis._bekleyen=[];
    if(name){
      S.servis._bekleyen[_editBekleyen]={
        ...S.servis._bekleyen[_editBekleyen],
        ...buildPt()
      };
    } else {
      S.servis._bekleyen.splice(_editBekleyen,1);
    }
    _editBekleyen=null;
    closeOv('servis-ov');
    saveServis();
    renderServis();
    return;
  }

  // Normal oda modu
  if(!_editRoom)return;
  if(!name){
    delete S.servis[_editRoom];
  } else {
    // Formda olmayan alanlar (ASA, YBÜ, hasta notu, ameliyat planı...) korunur
    S.servis[_editRoom]={...(S.servis[_editRoom]||{}),...buildPt()};
  }
  closeOv('servis-ov');
  saveServis();
  renderServis();
}

function clearServisRoom(roomId){
  if(!S.servis||!S.servis[roomId])return;
  const pt=S.servis[roomId];
  const choice=confirm(`"${pt.name}" taburcu edilsin mi?\n\n(İptal: sadece odayı boşalt)`);
  // Archive as taburcu
  if(!S.servis_taburcu)S.servis_taburcu={};
  const key=Date.now()+'_'+roomId;
  S.servis_taburcu[key]={...pt, taburcu_oda:roomId, taburcu_tarih:new Date().toLocaleDateString('tr-TR')};
  delete S.servis[roomId];
  saveServis();
  fbPut('servis_taburcu',S.servis_taburcu).catch(()=>{});
  renderServis();
}

function showTaburcu(){
  const tc=S.servis_taburcu||{};
  const list=Object.values(tc).sort((a,b)=>(b.taburcu_tarih||'').localeCompare(a.taburcu_tarih||''));
  if(!list.length){alert('Taburcu edilen hasta yok.');return;}
  let h='<div style="padding:8px 0">';
  list.forEach(pt=>{
    const stTxt={'PREOP':'PREOP','POSTOP':'POSTOP '+(pt.statusDay||''),'MEDTED':'MED TED '+(pt.statusDay||''),'YBU':'YBÜ'}[pt.status||'']||'';
    h+=`<div style="padding:8px 12px;border-bottom:.5px solid #eee;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-weight:500;font-size:13px">${esc(pt.name||'')}${pt.age?', '+pt.age:''}</div>
        <div style="font-size:11px;color:#888">${esc(pt.tani||'')} — Oda ${esc(pt.taburcu_oda||'')} — ${esc(stTxt)}</div>
        <div style="font-size:11px;color:#aaa">${esc(pt.taburcu_tarih||'')} taburcu</div>
      </div>
      <span class="drbdg dr-${drCls(pt.dr||'')}">${esc(pt.dr||'')}</span>
    </div>`;
  });
  h+='</div>';
  document.getElementById('taburcu-list').innerHTML=h;
  openOv('taburcu-ov');
}

// Oda kartında: planlanan ameliyat + konsensus önerilerinin özeti
function kbbRoomExtras(pt){
  let h='';
  const ap=pt.ameliyat_plan;
  if(ap&&ap.tarih){
    const d=new Date(ap.tarih+'T12:00:00');
    h+=`<div class="k-plan">🔪 ${esc(d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))} · ${ap.salon?'Salon '+esc(ap.salon)+' · ':''}${esc(ap.sira||'')} ${ap.ekip?'· '+esc(ap.ekip):''}${ap.not?'<br><span>'+esc(ap.not)+'</span>':''}</div>`;
  }
  if(window.KBBOneri){
    const it=window.KBBOneri.forServis(pt).filter(i=>i.tur==='acil'||i.tur==='bugun'||i.tur==='dikkat');
    if(it.length){
      const top=it.slice(0,4);
      h+=`<ul class="k-oneri-mini">${top.map(i=>`<li class="t-${i.tur}">${esc(i.metin)}</li>`).join('')}${it.length>4?`<li class="k-more">+${it.length-4} öneri daha — Tam düzenle</li>`:''}</ul>`;
    }
  }
  return h;
}

function renderServis(){
  const el=document.getElementById('day-servis');if(!el)return;
  const sr=S.servis||{};
  const today=new Date();
  const dateStr=today.getDate()+'/'+(today.getMonth()+1)+'/'+today.getFullYear();
  const totalPts=ROOMS.filter(room=>sr[room.id]).length;

  let h=`<div style="padding:.75rem 1rem 4rem">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px">
      <div>
        <div style="font-size:16px;font-weight:600">🏨 Servis</div>
        <div style="font-size:11px;color:#888;margin-top:2px">${dateStr} — ${totalPts} hasta yatıyor</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="vp-launch" onclick="openVizitPanel(this)">Vizit panosu</button>
        <button onclick="showTaburcu()" style="font-size:12px;padding:7px 14px;border-radius:8px;background:#16a34a;color:#fff;border:none;cursor:pointer">✓ Taburcu</button>
        <button onclick="showVizitListesi()" style="font-size:12px;padding:7px 14px;border-radius:8px;background:#1a1a18;color:#fff;border:none;cursor:pointer">📋 Vizit Listesi</button>
        <button onclick="undoServis()" style="font-size:12px;padding:7px 14px;border-radius:8px;background:#6b7280;color:#fff;border:none;cursor:pointer">↩ Geri Al</button>
      </div>
    </div>`;

  // Group by section
  const sections=[...new Set(ROOMS.map(r=>r.section))];
  sections.forEach(sec=>{
    const secRooms=ROOMS.filter(r=>r.section===sec);
    h+=`<div class="servis-section">
      <div class="servis-section-hdr">${sec} (${secRooms.filter(r=>sr[r.id]).length}/${secRooms.length} dolu)</div>
      <div class="room-grid">`;

    secRooms.forEach(room=>{
      const pt=sr[room.id];
      if(!pt){
        h+=`<div class="room-card empty">
          <div class="room-hdr"><span class="room-no">${room.label}</span><span style="font-size:11px;color:#ccc">Boş</span></div>
          <button class="room-empty-btn" onclick="openServisRoom('${room.id}')">＋ Hasta ekle</button>
        </div>`;
      } else {
        const stCls={'PREOP':'st-preop','POSTOP':'st-postop','MEDTED':'st-medted','YBU':'st-ybu'}[pt.status]||'st-medted';
        const effDay=getEffectiveDay(pt);
        const stTxt={'PREOP':'PREOP','POSTOP':'POSTOP '+effDay,'MEDTED':'MED TED '+effDay,'YBU':'YBÜ'}[pt.status]||pt.status;
        const dc=drCls(pt.dr||'');
        h+=`<div class="room-card" style="${pt.hbsag?'border-left:3px solid #f59e0b':''}">
          <div class="room-hdr">
            <span class="room-no">${room.label}</span>
            <span class="room-status ${stCls}">${esc(stTxt)}</span>
            ${pt.pacu?'<span class="room-status st-ybu">PACU</span>':''}
            ${pt.hbsag?'<span style="font-size:10px;color:#92400e;font-weight:600">⚠️ HBsAg+</span>':''}
            <span class="drbdg dr-${dc}" style="margin-left:auto">${esc(pt.dr||'')}</span>
          </div>
          <div class="room-body">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px">
              <div>
                <div class="room-name">${esc(pt.name||'')}${pt.age?', <span style="font-weight:400;color:#888;font-size:12px">'+pt.age+'</span>':''}</div>
                ${pt.hasta_notu!==undefined?`<div
                  contenteditable="true"
                  data-room="${room.id}"
                  data-field="hasta_notu"
                  onblur="saveRoomField(this)"
                  onfocus="this.style.background='#fef3c7'"
                  style="font-size:11px;color:#b45309;font-weight:500;background:#fff7ed;border-radius:5px;padding:3px 7px;margin:3px 0;white-space:pre-wrap;outline:none;border:.5px solid transparent;cursor:text;min-height:${pt.hasta_notu?'auto':'16px'}"
                  placeholder="Not ekle..."
                >${esc(pt.hasta_notu||'')}</div>`:''}
                ${pt.tani?`<div style="font-size:11px;color:#7c3aed;font-weight:500;margin:1px 0">${esc(pt.tani)}</div>`:''}
              </div>
              <div style="display:flex;gap:3px;flex-shrink:0">
                <button onclick="moveServisPatient('${room.id}')" title="Oda değiştir" style="font-size:11px;padding:2px 6px;border-radius:5px;border:.5px solid #ddd;background:#fff;cursor:pointer">⇄</button>
                <button onclick="clearServisRoom('${room.id}')" title="Taburcu/Boşalt" style="font-size:11px;padding:2px 6px;border-radius:5px;border:.5px solid #fca5a5;background:#fff;cursor:pointer;color:#dc2626">✓</button>
              </div>
            </div>
            ${(function(){var lines=(pt.ozgecmis||'').split('\n');var i=0;while(i<lines.length&&pt.tani&&lines[i].trim().toUpperCase()===pt.tani.trim().toUpperCase())i++;var txt=lines.slice(i).join('\n').trim();
              return'<div contenteditable="true" data-room="${room.id}" data-field="ozgecmis" onblur="saveRoomField(this)" onfocus="this.style.background=\'#f9f9f7\'" style="font-size:10px;color:#5f5e5a;white-space:pre-wrap;margin:4px 0;border-top:.5px solid #f0f0ee;padding-top:4px;outline:none;border-radius:4px;min-height:16px;cursor:text">'+esc(txt)+'</div>';}())}
            <div
              contenteditable="true"
              data-room="${room.id}"
              data-field="izlem"
              onblur="saveRoomField(this)"
              onfocus="this.style.background='#fffde7';this.style.borderColor='#fbbf24'"
              onblur2="this.style.background='';this.style.borderColor='transparent'"
              style="font-size:11px;color:#1e40af;white-space:pre-wrap;margin-top:4px;padding:4px 6px;border:.5px solid transparent;border-radius:6px;outline:none;background:#eff6ff;min-height:20px;cursor:text"
              placeholder="Tetkik / İzlem notu..."
            >${pt.izlem?esc(pt.izlem):''}</div>
            ${kbbRoomExtras(pt)}
            <div style="margin-top:5px;display:flex;align-items:center;gap:4px">
              <button onclick="openServisRoom('${room.id}')" style="font-size:10px;color:#7c3aed;background:none;border:.5px solid #ddd;cursor:pointer;padding:2px 7px;border-radius:5px">✏️ Tam düzenle</button>
            </div>
          </div>
        </div>`;
      }
    });
    h+=`</div></div>`;
  });
  h+=`</div>`;

  // ── Bekleyen Hastalar (yatış alındı ama odaya yerleştirilmedi) ──
  const bekleyen=(S.servis||{})._bekleyen||[];
  if(bekleyen.length){
    h+=`<div style="margin:16px 0 0;border-top:1.5px dashed #f59e0b;padding-top:12px">
      <div style="font-size:11px;font-weight:700;color:#92400e;text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px">
        🛏️ Odaya Yerleştirilmeyi Bekleyen Hastalar (${bekleyen.length})
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">`;
    bekleyen.forEach((pt,idx)=>{
      const dc=drCls(pt.dr||'');
      h+=`<div style="background:#fffbeb;border:.5px solid #fcd34d;border-radius:10px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div>
          <div style="font-size:13px;font-weight:600">${esc(pt.name||'—')}</div>
          <div style="font-size:11px;color:#666;margin-top:2px">
            ${pt.age?pt.age+' yaş · ':''}${pt.tani?esc(pt.tani):'Tanı girilmedi'}
            ${pt.dr?`<span class="drbdg dr-${dc}" style="margin-left:4px">${esc(pt.dr)}</span>`:''}
            ${pt.hbsag?'<span style="font-size:10px;color:#92400e;font-weight:600;margin-left:4px">⚠️ HBsAg+</span>':''}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button onclick="bekleyeniDuzenle(${idx})" style="font-size:11px;padding:5px 12px;border-radius:7px;background:#fff;border:.5px solid #ddd;cursor:pointer">✏️ Düzenle</button>
          <button onclick="bekleyeniOdayaYerlestir(${idx})" style="font-size:11px;padding:5px 12px;border-radius:7px;background:#1a1a18;color:#fff;border:none;cursor:pointer">🛏️ Odaya Yerleştir</button>
          <button onclick="bekleyeniKaldir(${idx})" style="font-size:11px;padding:5px 12px;border-radius:7px;background:#dc2626;color:#fff;border:none;cursor:pointer">✕</button>
        </div>
      </div>`;
    });
    h+=`</div></div>`;
  }

  h+=`</div>`;
  el.innerHTML=h;
}

// ── Bekleyen hasta yönetimi ───────────────────────────────────
function bekleyeniKaldir(idx){
  if(!confirm('Bu hasta bekleyen listesinden kaldırılsın mı?'))return;
  if(!S.servis)S.servis={};
  if(!S.servis._bekleyen)S.servis._bekleyen=[];
  S.servis._bekleyen.splice(idx,1);
  fbPut('servis',S.servis).catch(()=>{});
  renderServis();
}

function kbbFillOneri(pt){
  const box=document.getElementById('sf-oneri');
  if(!box)return;
  if(!window.KBBOneri||!pt||!pt.name){box.hidden=true;box.innerHTML='';return;}
  const it=window.KBBOneri.forServis(pt);
  const labs=window.KBBOneri.summaryLabs(pt);
  const grp={acil:'Acil',bugun:'Bugün',dikkat:'Dikkat',takip:'Takip',taburcu:'Taburculukta'};
  const protos=window.KBBOneri.matchProtocols(pt);
  let h=`<div class="k-oneri-head"><b>Yapılması gerekenler</b><span class="k-muted">konsensus + vizit notu</span></div>`;
  if(labs)h+=`<p class="k-lab">Son değerler: ${esc(labs)}</p>`;
  Object.keys(grp).forEach(k=>{
    const g=it.filter(i=>i.tur===k);
    if(!g.length)return;
    const open=k!=='taburcu'&&k!=='takip';
    h+=`<details class="k-og k-og-${k}"${open?' open':''}><summary>${grp[k]} <span class="k-count">${g.length}</span></summary><ul>${g.map(i=>`<li>${esc(i.metin)}<span class="k-src">${esc(i.kaynak)}</span></li>`).join('')}</ul></details>`;
  });
  if(protos.length)h+=`<p class="k-protos">${protos.map(p=>`<button type="button" class="k-link" onclick="kbbOpenProto('${p.kons}')">📖 ${esc(p.ad)} protokolü</button>`).join(' ')}</p>`;
  if(!it.length&&!protos.length)h+='<p class="k-muted">Bu hasta için eşleşen protokol bulunamadı.</p>';
  box.innerHTML=h;box.hidden=false;
}
// Konsensus metnini okunabilir bir pencerede açar
function kbbOpenProto(key){
  const pr=KONSENSUS_PROTOKOL[key];
  let d=document.getElementById('kbb-proto');
  if(!d){
    d=document.createElement('dialog');d.id='kbb-proto';d.className='k-dialog k-dialog-wide';
    d.innerHTML='<header class="k-dlg-head"><div><p class="k-eyebrow">Konsensus protokolü</p><h2 data-t></h2></div><button type="button" class="k-btn k-btn-ghost" data-c>Kapat</button></header><div class="k-dlg-body"><div class="k-proto-text" data-b></div></div>';
    document.body.appendChild(d);
    d.querySelector('[data-c]').onclick=()=>d.close();
  }
  d.querySelector('[data-t]').textContent=pr?pr.title:'Protokol';
  d.querySelector('[data-b]').textContent=pr?pr.body:'Protokol metni yükleniyor, birkaç saniye sonra tekrar deneyin.';
  if(!d.open)d.showModal();
}

function bekleyeniDuzenle(idx){
  if(!S.servis||!S.servis._bekleyen)return;
  const pt=S.servis._bekleyen[idx];
  _editRoom=null;
  _editBekleyen=idx;
  document.getElementById('servis-modal-title').textContent='Hasta Bilgileri';
  document.getElementById('sf-name').value=pt.name||'';
  document.getElementById('sf-age').value=pt.age||'';
  document.getElementById('sf-status').value=pt.status||'PREOP';
  document.getElementById('sf-day').value=(pt.status==='POSTOP'||pt.status==='MEDTED')&&pt.baseDate?getEffectiveDay(pt):(pt.statusDay||'');
  document.getElementById('sf-dr').value=pt.dr||'';
  document.getElementById('sf-tani').value=pt.tani||'';
  document.getElementById('sf-aml').value=pt.aml||'';
  document.getElementById('sf-bh').value='';
  document.getElementById('sf-dki').value='';
  document.getElementById('sf-alerji').value='';
  document.getElementById('sf-kbbop').value='';
  document.getElementById('sf-ozgecmis').value=pt.ozgecmis||'';
  document.getElementById('sf-izlem').value=pt.izlem||'';
  document.getElementById('sf-hbsag').checked=!!pt.hbsag;
  document.getElementById('sf-pacu').checked=!!pt.pacu;
  servisStatusChange();
  kbbFillOneri(pt);
  openOv('servis-ov');
}

function bekleyeniOdayaYerlestir(idx){
  if(!S.servis||!S.servis._bekleyen)return;
  const pt=S.servis._bekleyen[idx];
  // Boş odaları listele
  const bosOdalar=ROOMS.filter(r=>!(S.servis||{})[r.id]);
  if(!bosOdalar.length){alert('Boş oda yok!');return;}
  const ov=document.createElement('div');
  ov.className='ov open';ov.id='oda-sec-ov';
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  let h=`<div class="modal"><h3 style="margin:0 0 4px">Odaya Yerleştir</h3>
  <div style="font-size:12px;color:#888;margin-bottom:12px">${esc(pt.name||'')}</div>
  <div style="display:flex;flex-direction:column;gap:6px;max-height:60vh;overflow-y:auto">`;
  bosOdalar.forEach(r=>{
    h+=`<button onclick="yerleştir(${idx},'${r.id}')" style="padding:10px 14px;border-radius:8px;border:.5px solid #ddd;background:#fff;text-align:left;cursor:pointer;font-size:13px">🛏️ ${r.label}</button>`;
  });
  h+=`</div><button onclick="document.getElementById('oda-sec-ov').remove()" style="width:100%;margin-top:10px;padding:8px;border-radius:8px;border:.5px solid #ddd;background:#f5f5f3;cursor:pointer">İptal</button></div>`;
  ov.innerHTML=h;
  document.body.appendChild(ov);
}

function yerleştir(idx,roomId){
  if(!S.servis||!S.servis._bekleyen)return;
  const pt={...S.servis._bekleyen[idx]};
  delete pt._key;
  S.servis[roomId]=pt;
  S.servis._bekleyen.splice(idx,1);
  const ov=document.getElementById('oda-sec-ov');if(ov)ov.remove();
  fbPut('servis',S.servis).catch(()=>{});
  renderServis();
}

var _editBekleyen=null;

// ══════════════════════════════════════════════════════════════
// MORBİDİTE MODÜLÜ
// ══════════════════════════════════════════════════════════════
var MORBI = {};  // { "2026-04": [{id,tarih,isim,yas,op,patoloji,durum,takip,notlar},...], ... }
var _morbiAy = null; // "2026-05"

const MORBI_DURUMLAR = ['Bekleniyor','Patoloji Yok','Patoloji Çıkmadı','Benign','Displazi','Malign','İptal'];
const MORBI_RENK = {
  'Bekleniyor':'#f59e0b','Patoloji Yok':'#6b7280','Patoloji Çıkmadı':'#9ca3af',
  'Benign':'#16a34a','Displazi':'#0891b2','Malign':'#dc2626','İptal':'#9ca3af'
};

function morbiKey(){
  if(!_morbiAy){
    const t=new Date();
    _morbiAy=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0');
  }
  return _morbiAy;
}

function morbiAyLabel(key){
  const [y,m]=key.split('-');
  const AY=['','Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  return AY[parseInt(m)]+' '+y;
}

var MORBI_OZET = {};

function morbiPptxOlustur(key){
  if(typeof PptxGenJS!=='undefined'){_morbiDoPptx(key);return;}
  const urls=[
    'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
    'https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
    'https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'
  ];
  let i=0;
  showToast('📥 Sunum kütüphanesi yükleniyor…','#7c3aed');
  function tryNext(){
    if(i>=urls.length){
      showToast('PptxGenJS yüklenemedi. İnternet bağlantınızı kontrol edin.','#dc2626');
      return;
    }
    const s=document.createElement('script');
    s.src=urls[i++];
    s.onload=()=>{
      if(typeof PptxGenJS!=='undefined')_morbiDoPptx(key);
      else tryNext();
    };
    s.onerror=()=>{s.remove();tryNext();};
    document.head.appendChild(s);
  }
  tryNext();
}

function _morbiDoPptx(key){
  const aylarTR=['OCAK','ŞUBAT','MART','NİSAN','MAYIS','HAZİRAN','TEMMUZ','AĞUSTOS','EYLÜL','EKİM','KASIM','ARALIK'];
  const [yilStr,ayStr]=key.split('-');
  const ayIdx=parseInt(ayStr)-1;
  const ay=aylarTR[ayIdx];
  const yil=yilStr;
  // Önceki ay
  const prevAyIdx=ayIdx===0?11:ayIdx-1;
  const prevYil=ayIdx===0?String(parseInt(yilStr)-1):yilStr;
  const prevKey=prevYil+'-'+String(prevAyIdx+1).padStart(2,'0');
  const prevAy=aylarTR[prevAyIdx];

  const oz=MORBI_OZET[key]||{};
  const ozPrev=MORBI_OZET[prevKey]||{};
  const ptsCur=MORBI[key]||[];
  const ptsPrev=MORBI[prevKey]||[];

  const pptx=new PptxGenJS();
  pptx.layout='LAYOUT_WIDE'; // 13.333 x 7.5 inç
  const W=13.333, H=7.5;
  // Renk paleti: lacivert / beyaz
  const NAVY='1e3a5f', NAVY_DARK='0d2645', NAVY_LIGHT='2e4d7a';
  const WHITE='FFFFFF', ACCENT='e8eef5', TEXT='1a1a18', SOFT='f5f7fa';
  const FONT='Calibri';

  const SUNUM_KATEGORILER=[
    {id:'rinoloji', baslik:'RİNOLOJİK MÜDAHALELER', satirlar:[
      'Septoplasti','Açık Teknik Septoplasti','FESS','SRP (Septorinoplasti)',
      'NFX Biyopsi','Nazal Fraktür Redüksiyonu','DSR','Diğer Rinolojik'
    ]},
    {id:'oral', baslik:'ORAL KAVİTE / OROFARENKS / HİPOFARENKS', satirlar:[
      'Adenoidektomi','Adenotonsillektomi','Tonsillektomi','Tonsillotomi',
      'Uyku Cerrahisi','Frenuloplasti','Ağız İçinden Kitle Eksizyonu','Diğer Orofarenks'
    ]},
    {id:'boyun', baslik:'BOYUN VE LARİNKS LEZYONLARINA YAPILAN MÜDAHALELER', satirlar:[
      'Direkt Laringoskopi + Biyopsi','Total / Tamamlayıcı Tiroidektomi','Lobeisthmektomi',
      'Parotidektomi','Boyundan Kitle Eksizyonu','Total Larenjektomi + BD',
      'Paratiroid Adenom Eksizyonu','DL + Stripping','DL + Polip Eksizyonu',
      'DL + Kordektomi','Trakeotomi Açılması','Boyun Diseksiyonu','Diğer Boyun/Larenks'
    ]},
    {id:'otoloji', baslik:'OTOLOJİK MÜDAHALELER', satirlar:[
      'Timpanoplasti / Miringoplasti','VT Tatbiki / Parasentez','CWDTM / CWUTM',
      'Eksploratif Timpanotomi','Koklear İmplant','Stapedektomi / Stapedotomi',
      'Otoplasti','Diğer Otoloji'
    ]},
    {id:'gun', baslik:'GÜN AMELİYATHANESİNDE YAPILAN MÜDAHALELER', satirlar:[
      'Konka Müdahalesi','Miringoplasti (Gün)','Yüzden / Dudaktan Kitle Eksizyonu',
      'Preauriküler / Auriküler Kitle','VT / Parasentez (Gün)',
      'Burun / Burun İçi Kitle','Minör Tükürük Bezi BX','Ağız İçi İnsiz Biyopsi',
      'Dilden Biyopsi / Kitle','Nazal Sineşi Açılması','Diğer Gün'
    ]},
    {id:'medikal', baslik:'MEDİKAL TEDAVİ ALAN HASTALAR', satirlar:[
      'Peritonsilller / Parafarengeal / Submandibular Apse','Baş Dönmesi',
      'Ani İşitme Kaybı','Epistaksis','Otit','Fasiyal Paralizi',
      'Perikondrit','Trakeotomi Kanül Değişimi','Trakeotomi Kapatılması',
      'Sinüzit','Diğer Medikal'
    ]}
  ];

  // Yardımcı: kategori toplamı
  const sumKat=(o,k)=>{
    if(!o[k])return 0;
    let t=0;
    Object.keys(o[k]).forEach(i=>{if(i!=='_ekstra')t+=parseInt(o[k][i]||0)||0;});
    return t;
  };

  // ── Slayt 1: Kapak ─────────────────────────────────────────
  const s1=pptx.addSlide();
  s1.background={color:NAVY};
  // Üst süs çubuğu
  s1.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:.15,fill:{color:ACCENT}});
  s1.addShape(pptx.ShapeType.rect,{x:0,y:H-.15,w:W,h:.15,fill:{color:ACCENT}});
  s1.addText('KOCAELİ ŞEHİR HASTANESİ',{x:.5,y:2.4,w:W-1,h:.8,fontSize:32,bold:true,color:WHITE,align:'center',fontFace:FONT,charSpacing:6});
  s1.addText('KBB KLİNİĞİ MORBİDİTE SUNUMU',{x:.5,y:3.4,w:W-1,h:.8,fontSize:26,color:WHITE,align:'center',fontFace:FONT});
  // Ayırıcı çizgi
  s1.addShape(pptx.ShapeType.line,{x:5.5,y:4.5,w:2.3,h:0,line:{color:ACCENT,width:1.5}});
  s1.addText(ay+' '+yil,{x:.5,y:4.7,w:W-1,h:.8,fontSize:22,bold:true,color:ACCENT,align:'center',fontFace:FONT,charSpacing:4});

  // ── Slayt 2: Genel Toplam Karşılaştırma ────────────────────
  const opereCur=sumKat(oz,'rinoloji')+sumKat(oz,'oral')+sumKat(oz,'boyun')+sumKat(oz,'otoloji');
  const operePrev=sumKat(ozPrev,'rinoloji')+sumKat(ozPrev,'oral')+sumKat(ozPrev,'boyun')+sumKat(ozPrev,'otoloji');
  const gunCur=sumKat(oz,'gun'), gunPrev=sumKat(ozPrev,'gun');
  const medCur=sumKat(oz,'medikal'), medPrev=sumKat(ozPrev,'medikal');
  const iptalCur=ptsCur.filter(p=>p.durum==='İptal').length;
  const iptalPrev=ptsPrev.filter(p=>p.durum==='İptal').length;
  const totalCur=opereCur+gunCur+medCur+iptalCur;
  const totalPrev=operePrev+gunPrev+medPrev+iptalPrev;

  const s2=pptx.addSlide();
  s2.background={color:WHITE};
  s2.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:1.1,fill:{color:NAVY}});
  s2.addText('TOPLAM HASTA YATIŞI VE TOPLAM OPERASYON SAYISI',{x:.4,y:.2,w:W-.8,h:.7,fontSize:18,bold:true,color:WHITE,align:'center',valign:'middle',fontFace:FONT});

  const headerOpts={fill:{color:NAVY},bold:true,color:WHITE,align:'center',valign:'middle',fontSize:16,fontFace:FONT};
  const labelOpts={bold:true,color:TEXT,align:'left',valign:'middle',fontSize:14,fontFace:FONT,fill:{color:SOFT}};
  const numOpts={align:'center',valign:'middle',fontSize:18,bold:true,color:NAVY,fontFace:FONT};
  const totalLbl={bold:true,color:WHITE,align:'left',valign:'middle',fontSize:15,fontFace:FONT,fill:{color:NAVY_DARK}};
  const totalNum={align:'center',valign:'middle',fontSize:20,bold:true,color:WHITE,fontFace:FONT,fill:{color:NAVY_DARK}};

  s2.addTable([
    [{text:'',options:{...headerOpts,fill:{color:NAVY_DARK}}},
     {text:prevAy,options:headerOpts},
     {text:ay,options:headerOpts}],
    [{text:'  OPERE EDİLEN HASTA SAYISI',options:labelOpts},{text:String(operePrev),options:numOpts},{text:String(opereCur),options:numOpts}],
    [{text:'  GÜN AMELİYATHANESİ',options:labelOpts},{text:String(gunPrev),options:numOpts},{text:String(gunCur),options:numOpts}],
    [{text:'  MEDİKAL TEDAVİ SAYISI',options:labelOpts},{text:String(medPrev),options:numOpts},{text:String(medCur),options:numOpts}],
    [{text:'  İPTAL OLAN HASTA SAYISI',options:labelOpts},{text:String(iptalPrev),options:numOpts},{text:String(iptalCur),options:numOpts}],
    [{text:'  TOPLAM HASTA SAYISI',options:totalLbl},{text:String(totalPrev),options:totalNum},{text:String(totalCur),options:totalNum}],
  ],{x:.6,y:1.5,w:W-1.2,colW:[6.5,2.8,2.8],rowH:.85,border:{pt:1,color:'cccccc'}});

  // ── Kategori slaytları ─────────────────────────────────────
  SUNUM_KATEGORILER.forEach(kat=>{
    const katOz=oz[kat.id]||{};
    const katOzPrev=ozPrev[kat.id]||{};
    // Tüm satırlar (extralar dahil), sıfır olanlar da gözüksün
    const ekstra=katOz._ekstra||katOzPrev._ekstra||[];
    const satirlar=[...kat.satirlar,...ekstra];
    const rows=satirlar.map((s,i)=>({
      s, prev:parseInt(katOzPrev[i]||0)||0, cur:parseInt(katOz[i]||0)||0
    }));
    const toplamCur=rows.reduce((a,r)=>a+r.cur,0);
    const toplamPrev=rows.reduce((a,r)=>a+r.prev,0);

    // Satırı slaytlara böl (max 11 satır + toplam)
    const SAYFA=11;
    const sayfaSayisi=Math.max(1,Math.ceil(rows.length/SAYFA));
    for(let p=0;p<sayfaSayisi;p++){
      const sl=pptx.addSlide();
      sl.background={color:WHITE};
      // Başlık bandı
      sl.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:1.1,fill:{color:NAVY}});
      const baslikText=kat.baslik+(sayfaSayisi>1?` (${p+1}/${sayfaSayisi})`:'');
      sl.addText(baslikText,{x:.4,y:.2,w:W-.8,h:.7,fontSize:18,bold:true,color:WHITE,align:'center',valign:'middle',fontFace:FONT});

      const chunk=rows.slice(p*SAYFA,(p+1)*SAYFA);
      const tableData=[
        [{text:'',options:{...headerOpts,fill:{color:NAVY_DARK},fontSize:14}},
         {text:prevAy,options:{...headerOpts,fontSize:14}},
         {text:ay,options:{...headerOpts,fontSize:14}}],
        ...chunk.map((r,i)=>{
          const altRow=i%2===1;
          const rowFill=altRow?{color:SOFT}:{color:WHITE};
          return [
            {text:'  '+r.s,options:{align:'left',valign:'middle',fontSize:13,color:TEXT,fontFace:FONT,fill:rowFill}},
            {text:String(r.prev),options:{align:'center',valign:'middle',fontSize:14,color:TEXT,fontFace:FONT,fill:rowFill}},
            {text:String(r.cur),options:{align:'center',valign:'middle',fontSize:14,bold:true,color:NAVY,fontFace:FONT,fill:rowFill}}
          ];
        }),
        // Toplam satırı (sadece son sayfada)
        ...(p===sayfaSayisi-1?[[
          {text:'  TOPLAM',options:totalLbl},
          {text:String(toplamPrev),options:totalNum},
          {text:String(toplamCur),options:totalNum}
        ]]:[])
      ];
      const tabloY=1.4;
      const kalanH=H-tabloY-.4;
      sl.addTable(tableData,{x:.6,y:tabloY,w:W-1.2,colW:[7.5,2.3,2.3],rowH:.5,border:{pt:.5,color:'dddddd'}});
    }
  });

  // ── Son slayt: Teşekkürler ─────────────────────────────────
  const sLast=pptx.addSlide();
  sLast.background={color:NAVY};
  sLast.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:.15,fill:{color:ACCENT}});
  sLast.addShape(pptx.ShapeType.rect,{x:0,y:H-.15,w:W,h:.15,fill:{color:ACCENT}});
  sLast.addText('TEŞEKKÜRLER',{x:.5,y:3,w:W-1,h:1.5,fontSize:60,bold:true,color:WHITE,align:'center',valign:'middle',fontFace:FONT,charSpacing:8});

  pptx.writeFile({fileName:`KBB_Morbidite_${ay}_${yil}.pptx`});
  showToast('📑 Sunum oluşturuldu','#7c3aed');
}

function morbiOzetGuncelle(key, katId, si, val){
  if(!MORBI_OZET[key])MORBI_OZET[key]={};
  if(!MORBI_OZET[key][katId])MORBI_OZET[key][katId]={};
  MORBI_OZET[key][katId][si]=parseInt(val)||0;
  morbiOzetSave(key);
  // Toplamı anlık güncelle (yeniden render etmeden)
  const rows=document.querySelectorAll('[data-ozetkat="'+katId+'"]');
  // basit toplam güncelleme — renderMorbi yeniden çağrılabilir
}

function morbiOzetSatirEkle(key, katId){
  const isim=prompt('Yeni satır adı:');
  if(!isim)return;
  if(!MORBI_OZET[key])MORBI_OZET[key]={};
  if(!MORBI_OZET[key][katId])MORBI_OZET[key][katId]={};
  if(!MORBI_OZET[key][katId]._ekstra)MORBI_OZET[key][katId]._ekstra=[];
  MORBI_OZET[key][katId]._ekstra.push(isim);
  morbiOzetSave(key);
  renderMorbi();
}

function morbiOzetSifirla(key){
  MORBI_OZET[key]={};
  morbiOzetSave(key);
  renderMorbi();
}

async function morbiOzetSave(key){
  try{
    await fbPut('morbi_ozet/'+morbiKeyEncode(key),MORBI_OZET[key]||{});
  }catch(e){console.warn('morbi ozet kayıt hatası',e);}
}

function morbiKeyEncode(key){ return key.replace(/-/g,'_'); }
function morbiKeyDecode(k){ return k.replace(/_/g,'-'); }

async function morbiSave(key){
  if(!MORBI[key])MORBI[key]=[];
  try{
    await fbPut('morbi/'+morbiKeyEncode(key),MORBI[key]);
  }catch(e){console.warn('morbi kayıt hatası',e);}
}

async function morbiLoadAll(){
  try{
    const d=await fbGet('morbi');
    if(d&&typeof d==='object'){
      Object.keys(d).forEach(k=>{
        const key=morbiKeyDecode(k);
        MORBI[key]=d[k];
      });
    }
  }catch(e){}
}

function morbiTarihSirala(pts){
  return pts.slice().sort((a,b)=>{
    // Tarihi parse et (GG.AA.YYYY veya GG/AA/YYYY)
    const parse=t=>{
      if(!t)return 0;
      const p=t.replace(/\//g,'.').split('.');
      if(p.length<3)return 0;
      return new Date(p[2],p[1]-1,p[0]).getTime();
    };
    return parse(a.tarih)-parse(b.tarih);
  });
}

var _morbiSubTab = 'liste'; // 'liste' | 'malign'

function renderMorbi(){
  const el=document.getElementById('day-morbi');if(!el)return;
  const key=morbiKey();
  const aylar=Object.keys(MORBI).sort().reverse();
  if(!aylar.includes(key)){aylar.unshift(key);}

  const tumMalignler=[];
  Object.entries(MORBI).sort().reverse().forEach(([ay,pts])=>{
    (pts||[]).filter(p=>p.durum==='Malign').forEach(p=>tumMalignler.push({...p,_ay:ay}));
  });

  const pts=morbiTarihSirala(MORBI[key]||[]);
  const malignler=pts.filter(p=>p.durum==='Malign');
  const diger=pts.filter(p=>p.durum!=='Malign');

  const DURUMLAR=['Bekleniyor','Patoloji Yok','Patoloji Çıkmadı','Benign','Displazi','Malign','İptal'];
  const DURUM_CLR={Bekleniyor:'#f59e0b','Patoloji Yok':'#6b7280','Patoloji Çıkmadı':'#9ca3af',Benign:'#16a34a',Displazi:'#0891b2',Malign:'#dc2626','İptal':'#9ca3af'};

  let h=`<div style="padding:.75rem 1rem 2rem">
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
    <div style="font-size:15px;font-weight:600">Morbidite</div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
      ${_morbiSubTab==='liste'?`<select onchange="morbiSetAy(this.value)" style="font-size:12px;padding:6px 10px;border:.5px solid #ddd;border-radius:8px;background:#fff">
        ${aylar.map(a=>`<option value="${a}" ${a===key?'selected':''} >${morbiAyLabel(a)}</option>`).join('')}
        <option value="__yeni__">+ Yeni Ay</option>
      </select>
      <button onclick="morbiExcelIndir('${key}')" style="font-size:12px;padding:6px 12px;border-radius:8px;background:#16a34a;color:#fff;border:none;cursor:pointer;font-weight:600">📥 Excel</button>
      <button onclick="morbiEkle()" style="font-size:12px;padding:6px 14px;border-radius:8px;background:#1a1a18;color:#fff;border:none;cursor:pointer;font-weight:600">+ Ekle</button>`
      :`<button onclick="morbiMalignExcel()" style="font-size:12px;padding:6px 12px;border-radius:8px;background:#dc2626;color:#fff;border:none;cursor:pointer;font-weight:600">📥 Excel</button>`}
    </div>
  </div>

  <div style="display:flex;border-bottom:.5px solid #e5e7eb;margin-bottom:12px">
    <button onclick="_morbiSubTab='liste';renderMorbi()" style="padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;font-weight:500;border-bottom:2px solid ${_morbiSubTab==='liste'?'#1a1a18':'transparent'};color:${_morbiSubTab==='liste'?'#1a1a18':'#888'}">📋 Aylık Liste</button>
    <button onclick="_morbiSubTab='malign';renderMorbi()" style="padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;font-weight:500;border-bottom:2px solid ${_morbiSubTab==='malign'?'#dc2626':'transparent'};color:${_morbiSubTab==='malign'?'#dc2626':'#888'}">🔴 Malign${tumMalignler.length?` (${tumMalignler.length})`:''}</button>
  </div>`;

  // ── MALİGN TAB ─────────────────────────────────────────
  if(_morbiSubTab==='malign'){
    if(!tumMalignler.length){
      h+=`<div style="padding:3rem;text-align:center;color:#888">Hiç malign vaka yok.</div>`;
    } else {
      let lastAy='';
      tumMalignler.forEach(p=>{
        if(p._ay!==lastAy){
          if(lastAy)h+=`</div>`;
          h+=`<div style="margin-bottom:14px"><div style="font-size:10px;font-weight:700;color:#dc2626;text-transform:uppercase;letter-spacing:.08em;padding:4px 0 8px;border-bottom:.5px solid #fca5a5;margin-bottom:8px">${morbiAyLabel(p._ay)}</div>`;
          lastAy=p._ay;
        }
        const idx=(MORBI[p._ay]||[]).findIndex(x=>x.id===p.id);
        h+=`<div style="background:#fef2f2;border:.5px solid #fca5a5;border-radius:10px;padding:10px 14px;margin-bottom:7px">
          <div style="display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap">
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:700;color:#991b1b">${esc(p.isim||'')} <span style="font-weight:400;color:#888;font-size:12px">${p.yas?p.yas+' yaş':''}</span> <span style="font-size:10px;color:#aaa">${p.tarih||''}</span></div>
              <div style="font-size:11px;color:#555;margin-top:2px">${esc(p.op||'')}</div>
              ${p.ekip?`<div style="font-size:11px;color:#6b7280">👥 ${esc(p.ekip)}</div>`:''}
              ${p.patoloji?`<div style="font-size:11px;color:#7f1d1d;background:#fee2e2;border-radius:6px;padding:3px 8px;margin-top:4px;font-weight:500">${esc(p.patoloji)}</div>`:''}
              ${p.takip?`<div style="font-size:11px;color:#0891b2;margin-top:3px">📋 ${esc(p.takip)}</div>`:''}
            </div>
            <button onclick="morbiDuzenle('${p._ay}',${idx})" style="font-size:11px;padding:4px 9px;border-radius:7px;border:.5px solid #fca5a5;background:#fff;cursor:pointer;flex-shrink:0">✏️</button>
          </div>
        </div>`;
      });
      if(lastAy)h+=`</div>`;
      const opSay={};
      tumMalignler.forEach(p=>{if(p.op)opSay[p.op.trim()]=(opSay[p.op.trim()]||0)+1;});
      h+=`<div style="margin-top:12px;border:.5px solid #fca5a5;border-radius:10px;padding:12px;background:#fff5f5">
        <div style="font-size:10px;font-weight:700;color:#dc2626;text-transform:uppercase;margin-bottom:6px">Toplam ${tumMalignler.length} Malign</div>
        ${Object.entries(opSay).sort((a,b)=>b[1]-a[1]).map(([op,n])=>`<div style="display:flex;justify-content:space-between;font-size:11px;padding:2px 0;border-bottom:.5px solid #fee2e2"><span>${esc(op)}</span><b>${n}</b></div>`).join('')}
      </div>`;
    }
    h+=`</div>`;
    el.innerHTML=h;
    return;
  }

  // ── LİSTE TAB — TABLO GÖRÜNÜMÜ ──────────────────────────
  if(!pts.length){
    h+=`<div style="padding:2rem;text-align:center;color:#888;font-size:13px">Bu ay henüz hasta eklenmedi.</div>`;
  } else {
    h+=`<div style="overflow-x:auto;margin-bottom:16px">
    <table style="width:100%;border-collapse:collapse;font-size:12px;min-width:600px">
      <thead>
        <tr style="background:#f5f5f3;border-bottom:1.5px solid #e5e7eb">
          <th style="padding:7px 10px;text-align:left;font-weight:600;color:#555;white-space:nowrap">Tarih</th>
          <th style="padding:7px 10px;text-align:left;font-weight:600;color:#555">Ad Soyad</th>
          <th style="padding:7px 6px;text-align:center;font-weight:600;color:#555">Yaş</th>
          <th style="padding:7px 10px;text-align:left;font-weight:600;color:#555">Ameliyat</th>
          <th style="padding:7px 10px;text-align:left;font-weight:600;color:#555">Ekip</th>
          <th style="padding:7px 10px;text-align:left;font-weight:600;color:#555">Patoloji</th>
          <th style="padding:7px 8px;text-align:left;font-weight:600;color:#555;white-space:nowrap">Durum</th>
          <th style="padding:7px 8px;text-align:left;font-weight:600;color:#555">Takip</th>
          <th style="padding:7px 4px"></th>
        </tr>
      </thead>
      <tbody>`;

    pts.forEach((p,ri)=>{
      const idx=(MORBI[key]||[]).findIndex(x=>x.id===p.id);
      const clr=DURUM_CLR[p.durum]||'#888';
      const iptal=p.durum==='İptal';
      const rowBg=p.durum==='Malign'?'#fff5f5':p.durum==='İptal'?'#f9fafb':ri%2===0?'#fff':'#fafaf9';
      h+=`<tr style="background:${rowBg};border-bottom:.5px solid #f0f0ee;${iptal?'opacity:.55':''}">
        <td style="padding:5px 10px;white-space:nowrap;color:#666">
          <input value="${esc(p.tarih||'')}" onchange="morbiInlineEdit('${key}',${idx},'tarih',this.value)" style="width:80px;border:none;background:transparent;font-size:12px;color:#666;font-family:inherit">
        </td>
        <td style="padding:5px 10px">
          <input value="${esc(p.isim||'')}" onchange="morbiInlineEdit('${key}',${idx},'isim',this.value.toUpperCase())" style="width:100%;min-width:120px;border:none;background:transparent;font-size:12px;font-weight:600;font-family:inherit;${iptal?'text-decoration:line-through':''}">
        </td>
        <td style="padding:5px 6px;text-align:center">
          <input value="${esc(p.yas||'')}" onchange="morbiInlineEdit('${key}',${idx},'yas',this.value)" type="number" style="width:36px;border:none;background:transparent;font-size:12px;text-align:center;font-family:inherit">
        </td>
        <td style="padding:5px 10px">
          <textarea onchange="morbiInlineEdit('${key}',${idx},'op',this.value)" rows="1" style="width:100%;min-width:140px;border:none;background:transparent;font-size:11px;font-family:inherit;resize:none;overflow:hidden">${esc(p.op||'')}</textarea>
        </td>
        <td style="padding:5px 10px">
          ${(()=>{
            const raw=(p.ekip||'').trim();
            const parts=raw.split(/[,،\s]+/).map(x=>x.trim()).filter(Boolean);
            const hoca=parts[0]||'';
            const asistanlar=parts.slice(1).join(', ');
            return `<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
              <input value="${esc(hoca)}"
                title="Hoca kodu (değiştirilebilir)"
                onchange="morbiEkipGuncelle('${key}',${idx},this.value,this.closest('td').querySelector('input:last-of-type').value)"
                style="width:38px;border:.5px solid #1a1a1830;border-radius:5px;background:#1a1a1808;font-size:11px;font-weight:700;font-family:inherit;padding:2px 5px;text-align:center;color:#1a1a18">
              <input value="${esc(asistanlar)}"
                placeholder="asistanlar..."
                onchange="morbiEkipGuncelle('${key}',${idx},this.closest('td').querySelector('input:first-of-type').value,this.value)"
                style="flex:1;min-width:60px;border:none;border-bottom:.5px dashed #ccc;background:transparent;font-size:11px;font-family:inherit;padding:1px 2px;outline:none;color:#666">
            </div>`;
          })()}
        </td>
        <td style="padding:5px 10px">
          <textarea onchange="morbiInlineEdit('${key}',${idx},'patoloji',this.value)" rows="1" style="width:100%;min-width:120px;border:none;background:transparent;font-size:11px;font-family:inherit;resize:none;overflow:hidden">${esc(p.patoloji||'')}</textarea>
        </td>
        <td style="padding:5px 8px;white-space:nowrap">
          <select onchange="morbiInlineEdit('${key}',${idx},'durum',this.value);renderMorbi()" style="font-size:11px;padding:3px 5px;border:.5px solid ${clr};border-radius:6px;background:${clr}18;color:${clr};font-weight:600;cursor:pointer;font-family:inherit">
            ${DURUMLAR.map(d=>`<option value="${d}" ${p.durum===d?'selected':''}>${d}</option>`).join('')}
          </select>
        </td>
        <td style="padding:5px 10px">
          <textarea onchange="morbiInlineEdit('${key}',${idx},'takip',this.value)" rows="1" style="width:100%;min-width:100px;border:none;background:transparent;font-size:11px;font-family:inherit;resize:none;overflow:hidden">${esc(p.takip||'')}</textarea>
        </td>
        <td style="padding:5px 4px;white-space:nowrap">
          <div style="display:flex;gap:2px;align-items:center">
            <button onclick="morbiSiraDegistir('${key}',${ri},-1)" style="font-size:10px;padding:2px 4px;border-radius:4px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#aaa">↑</button>
            <button onclick="morbiSiraDegistir('${key}',${ri},1)" style="font-size:10px;padding:2px 4px;border-radius:4px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#aaa">↓</button>
            <button onclick="morbiSil('${key}',${ri})" style="font-size:11px;padding:2px 7px;border-radius:5px;border:none;background:#fee2e2;color:#dc2626;cursor:pointer">✕</button>
          </div>
        </td>
      </tr>`;
    });

    h+=`</tbody></table></div>`;
  }

  // ── Özet & İstatistikler ─────────────────────────────────────
  {
    if(!MORBI_OZET)MORBI_OZET={};
    if(!MORBI_OZET[key])MORBI_OZET[key]={};
    const oz=MORBI_OZET[key];
    // Otomatik sayım bloğu
    const _allPts=MORBI[key]||[];
    const _aktif=_allPts.filter(p=>p.durum!=='İptal');
    const _durumSay={};
    _allPts.forEach(p=>{_durumSay[p.durum]=(_durumSay[p.durum]||0)+1;});
    const _DCLR={Bekleniyor:'#f59e0b','Patoloji Yok':'#6b7280','Patoloji Çıkmadı':'#9ca3af',Benign:'#16a34a',Displazi:'#0891b2',Malign:'#dc2626','İptal':'#9ca3af','Medikal Tedavi':'#0891b2'};
    const _chips=Object.entries(_durumSay).map(([d,n])=>'<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:3px 10px;border-radius:99px;background:'+(_DCLR[d]||'#888')+'18;color:'+(_DCLR[d]||'#888')+';font-weight:600;border:.5px solid '+(_DCLR[d]||'#888')+'44">'+d+': <b>'+n+'</b></span>').join('');
    h+='<div style="margin-top:14px;padding:12px 14px;background:#f9f9f6;border:.5px solid #e8e8e0;border-radius:10px;margin-bottom:10px"><div style="font-size:10px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px">Otomatik Özet</div><div style="font-size:13px;font-weight:700;color:#1a1a18;margin-bottom:6px">Toplam: '+_allPts.length+' vaka <span style="font-size:11px;color:#888;font-weight:400">('+_aktif.length+' aktif, '+(_durumSay['İptal']||0)+' iptal)</span></div><div style="display:flex;flex-wrap:wrap;gap:5px">'+_chips+'</div></div>';
    const SUNUM_KATEGORILER=[
      {id:'rinoloji', baslik:'Rinolojik Müdahaleler', satirlar:['Septoplasti','Açık Teknik Septoplasti','FESS','SRP (Septorinoplasti)','NFX Biyopsi','Nazal Fraktür Redüksiyonu','DSR','Diğer Rinolojik']},
      {id:'oral', baslik:'Oral Kavite / Orofarenks / Hipofarenks', satirlar:['Adenoidektomi','Adenotonsillektomi','Tonsillektomi','Tonsillotomi','Uyku Cerrahisi','Frenuloplasti','Ağız İçinden Kitle Eksizyonu','Diğer Orofarenks']},
      {id:'boyun', baslik:'Boyun ve Larenks', satirlar:['Direkt Laringoskopi + Biyopsi','Total / Tamamlayıcı Tiroidektomi','Lobeisthmektomi','Parotidektomi','Boyundan Kitle Eksizyonu','Total Larenjektomi + BD','Paratiroid Adenom Eksizyonu','DL + Stripping','DL + Polip Eksizyonu','DL + Kordektomi','Trakeotomi Açılması','Boyun Diseksiyonu','Diğer Boyun/Larenks']},
      {id:'otoloji', baslik:'Otolojik Müdahaleler', satirlar:['Timpanoplasti / Miringoplasti','VT Tatbiki / Parasentez','CWDTM / CWUTM','Eksploratif Timpanotomi','Koklear İmplant','Stapedektomi / Stapedotomi','Otoplasti','Diğer Otoloji']},
      {id:'gun', baslik:'Gün Ameliyathanesi', satirlar:['Konka Müdahalesi','Miringoplasti (Gün)','Yüzden / Dudaktan Kitle Eksizyonu','Preauriküler / Auriküler Kitle','VT / Parasentez (Gün)','Burun / Burun İçi Kitle','Minör Tükürük Bezi BX','Ağız İçi İnsiz Biyopsi','Dilden Biyopsi / Kitle','Nazal Sineşi Açılması','Diğer Gün']},
      {id:'medikal', baslik:'Medikal Tedavi Alan Hastalar', satirlar:['Peritonsilller / Parafarengeal / Submandibular Apse','Baş Dönmesi','Ani İşitme Kaybı','Epistaksis','Otit','Fasiyal Paralizi','Perikondrit','Trakeotomi Kanül Değişimi','Trakeotomi Kapatılması','Sinüzit','Diğer Medikal']}
    ];
    h+=`<div style="margin-top:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <div style="font-size:13px;font-weight:700">📊 ${morbiAyLabel(key)} — Sunum Özeti</div>
        <div style="display:flex;gap:6px">
          <button onclick="morbiOzetSifirla('${key}')" style="font-size:11px;padding:5px 12px;border-radius:7px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#888">↺ Sıfırla</button>
          <button onclick="morbiAutoFill('${key}')" style="font-size:11px;padding:5px 12px;border-radius:7px;border:none;background:#1d9e75;color:#fff;cursor:pointer;font-weight:600">⚡ Otomatik Doldur</button>
          <button onclick="morbiPptxOlustur('${key}')" style="font-size:12px;padding:6px 14px;border-radius:8px;background:#7c3aed;color:#fff;border:none;cursor:pointer;font-weight:600">📑 Sunum Oluştur</button>
        </div>
      </div>
      <div style="font-size:11px;color:#888;margin-bottom:12px">Sayıları elle düzenleyebilirsiniz — otomatik kaydedilir.</div>`;
    SUNUM_KATEGORILER.forEach(kat=>{
      const katOz=oz[kat.id]||{};
      const satirlar=[...kat.satirlar,...(katOz._ekstra||[])];
      h+=`<div style="margin-bottom:14px;border:.5px solid #e5e7eb;border-radius:10px;overflow:hidden">
        <div style="background:#1a1a18;color:#fff;padding:8px 14px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;display:flex;align-items:center;justify-content:space-between">
          <span>${kat.baslik}</span>
          <button onclick="morbiOzetSatirEkle('${key}','${kat.id}')" style="font-size:10px;padding:2px 8px;border-radius:5px;background:rgba(255,255,255,.15);color:#fff;border:none;cursor:pointer">+ Satır</button>
        </div>
        <table style="width:100%;border-collapse:collapse">`;
      satirlar.forEach((satir,si)=>{
        const n=(katOz[si]!==undefined)?katOz[si]:'';
        h+=`<tr style="border-bottom:.5px solid #f0f0ee">
            <td style="padding:5px 12px;font-size:12px;color:#374151">${esc(satir)}</td>
            <td style="padding:5px 8px;text-align:right;width:60px">
              <input type="number" min="0" value="${n}"
                onchange="morbiOzetGuncelle('${key}','${kat.id}',${si},this.value)"
                style="width:50px;text-align:right;border:.5px solid #e5e7eb;border-radius:6px;padding:3px 6px;font-size:12px;font-weight:600;color:#1a1a18;background:#fff">
            </td>
          </tr>`;
      });
      const toplam=satirlar.reduce((a,_,si)=>a+(parseInt(katOz[si]||0)||0),0);
      h+=`<tr style="background:#f5f5f3;border-top:1.5px solid #e5e7eb">
            <td style="padding:6px 12px;font-size:12px;font-weight:700">TOPLAM</td>
            <td style="padding:6px 8px;text-align:right;font-size:13px;font-weight:700;color:#1a1a18">${toplam||''}</td>
          </tr>
        </table>
      </div>`;
    });
    h+=`</div>`;
  }

  h+=`</div>`;
  el.innerHTML=h;
}


// ── Morbidite Otomatik Doldur ─────────────────────────────────
function morbiAutoFill(key){
  if(!MORBI_OZET)MORBI_OZET={};
  if(!MORBI_OZET[key])MORBI_OZET[key]={};
  const counts={rinoloji:{},oral:{},boyun:{},otoloji:{},gun:{},medikal:{}};
  function matchOp(op){
    const s=(op||'').toLowerCase();
    if(s.includes('apse'))return{k:'medikal',i:0};
    if(s.includes('baş dön')||s.includes('vertigo')||s.includes('bppv'))return{k:'medikal',i:1};
    if(s.includes('ani işitme')||s.includes('sensorinöral')||s.includes('sensorineural'))return{k:'medikal',i:2};
    if(s.includes('epistaksis')||s.includes('burun kana'))return{k:'medikal',i:3};
    if(s.includes('otit'))return{k:'medikal',i:4};
    if(s.includes('fasiyal paralizi')||s.includes('fasyal paralizi'))return{k:'medikal',i:5};
    if(s.includes('perikondrit'))return{k:'medikal',i:6};
    if(s.includes('kanül değiş'))return{k:'medikal',i:7};
    if(s.includes('trakeo')&&s.includes('kapat'))return{k:'medikal',i:8};
    if(s.includes('sinüzit'))return{k:'medikal',i:9};
    if(s.includes('srp')||s.includes('septorinoplasti'))return{k:'rinoloji',i:3};
    if(s.includes('açık teknik'))return{k:'rinoloji',i:1};
    if(s.includes('septoplasti'))return{k:'rinoloji',i:0};
    if(s.includes('fess')||s.includes('sinüs cerrah'))return{k:'rinoloji',i:2};
    if(s.includes('dsr'))return{k:'rinoloji',i:6};
    if(s.includes('nfx')||s.includes('nazal fraktür'))return{k:'rinoloji',i:5};
    if(s.includes('adenotonsillektomi')||s.includes('adenotonsil'))return{k:'oral',i:1};
    if(s.includes('adenoidektomi'))return{k:'oral',i:0};
    if(s.includes('tonsillotomi'))return{k:'oral',i:3};
    if(s.includes('tonsillektomi'))return{k:'oral',i:2};
    if(s.includes('uyku cerrah')||s.includes('uppp')||s.includes('lateral faringoplasti'))return{k:'oral',i:4};
    if(s.includes('frenul'))return{k:'oral',i:5};
    if((s.includes('dl')||s.includes('direkt laringoskopi'))&&s.includes('strip'))return{k:'boyun',i:7};
    if((s.includes('dl')||s.includes('direkt laringoskopi'))&&s.includes('polip'))return{k:'boyun',i:8};
    if((s.includes('dl')||s.includes('direkt laringoskopi'))&&s.includes('kordekto'))return{k:'boyun',i:9};
    if((s.includes('dl')||s.includes('direkt laringoskopi'))&&(s.includes('biyopsi')||s.includes('bx')))return{k:'boyun',i:0};
    if(s.includes('total tiroid')||s.includes('tamamlayıcı tiroid'))return{k:'boyun',i:1};
    if(s.includes('lobektomi')||s.includes('lobeisthmektomi'))return{k:'boyun',i:2};
    if(s.includes('parotid'))return{k:'boyun',i:3};
    if(s.includes('larenjektomi'))return{k:'boyun',i:5};
    if(s.includes('paratiroid'))return{k:'boyun',i:6};
    if(s.includes('trakeotomi')&&(s.includes('açıl')||s.includes('aç')))return{k:'boyun',i:10};
    if(s.includes('boyun dis'))return{k:'boyun',i:11};
    if(s.includes('boyun')&&s.includes('kitle'))return{k:'boyun',i:4};
    if(s.includes('timpanoplasti')||(s.includes('miringoplasti')&&!s.includes('gün')))return{k:'otoloji',i:0};
    if((s.includes('vt')&&!s.includes('gün'))||(s.includes('parasentez')&&!s.includes('gün')))return{k:'otoloji',i:1};
    if(s.includes('cwdtm')||s.includes('cwutm'))return{k:'otoloji',i:2};
    if(s.includes('eksploratif'))return{k:'otoloji',i:3};
    if(s.includes('koklear'))return{k:'otoloji',i:4};
    if(s.includes('stapedektomi')||s.includes('stapedotomi'))return{k:'otoloji',i:5};
    if(s.includes('konka'))return{k:'gun',i:0};
    if(s.includes('miringoplasti')&&s.includes('gün'))return{k:'gun',i:1};
    if(s.includes('preaurik')||s.includes('aurik'))return{k:'gun',i:3};
    if((s.includes('vt')||s.includes('parasentez'))&&s.includes('gün'))return{k:'gun',i:4};
    if(s.includes('sineşi'))return{k:'gun',i:9};
    return null;
  }
  (MORBI[key]||[]).forEach(p=>{
    if(p.durum==='İptal')return;
    const m=matchOp(p.op);
    if(m){counts[m.k][m.i]=(counts[m.k][m.i]||0)+1;}
  });
  Object.keys(counts).forEach(k=>{
    if(!MORBI_OZET[key][k])MORBI_OZET[key][k]={};
    Object.keys(counts[k]).forEach(i=>{MORBI_OZET[key][k][i]=counts[k][i];});
  });
  morbiOzetSave(key);
  renderMorbi();
}


function morbiOpKategori(op){
  const s=(op||'').toLowerCase();
  if(s.includes('timpanoplast')||s.includes('mastoid')||s.includes('stapedo')||s.includes('stapede')||
     s.includes('vt tatbik')||s.includes('ventilasyon tüp')||s.includes('parasentez')||
     s.includes('koklear')||s.includes('otoplast')||s.includes('cwdtm')||s.includes('kanaloplast')||
     s.includes('kulaktan')||s.includes('dky')||s.includes('orta kulak'))
    return 'Kulak';
  if(s.includes('tonsil')||s.includes('adenoid')||s.includes('adenotonsil')||
     s.includes('uvule')||s.includes('uvula')||s.includes('faringo')||
     s.includes('peritonsi')||s.includes('sfinkter'))
    return 'Boğaz/Tonsil';
  if(s.includes('laringoskop')||s.includes('laringektomi')||s.includes('larenj')||
     s.includes('larenk')||s.includes('vokal')||s.includes('trakeot')||
     s.includes('kordekto')||s.includes('epiglot')||s.includes('reinke'))
    return 'Larenks/Trakea';
  if(s.includes('septoplast')||s.includes('rinoplast')||s.includes('sinüs')||s.includes('sinus')||
     s.includes('fess')||s.includes('esc')||s.includes('dsr')||s.includes('dakriyo')||
     s.includes('konka')||s.includes('burun')||s.includes('nazal')||s.includes('antrostom')||
     (s.includes('polip')&&!s.includes('vokal'))||s.includes('antroana')||s.includes('rinomanom'))
    return 'Burun/Sinüs';
  if(s.includes('tiroid')||s.includes('paratiroid'))
    return 'Tiroid/Paratiroid';
  if(s.includes('boyun')||s.includes('parotid')||s.includes('submandib')||
     s.includes('brankial')||s.includes('tiroglossal')||s.includes('lap ')||
     s.includes('lap ek')||s.includes('servikal')||s.includes('boyun disk')||
     s.includes('boyun eks')||s.includes('boyun kitle'))
    return 'Boyun/Tükrük Bezi';
  if(s.includes('blefaroplast')||s.includes('frenul')||s.includes('otoplast')||
     s.includes('flep')||s.includes('rekonstr'))
    return 'Yüz/Plastik';
  return 'Diğer';
}

function morbiEkipGuncelle(key,idx,hoca,asistanlar){
  if(!MORBI[key]||!MORBI[key][idx])return;
  const h=(hoca||'').replace('—','').trim();
  const a=(asistanlar||'').trim();
  MORBI[key][idx].ekip=a?h+(h?', ':'')+a:h;
  morbiSave(key);
}

function morbiInlineEdit(key,idx,field,val){
  if(!MORBI[key]||!MORBI[key][idx])return;
  MORBI[key][idx][field]=val;
  morbiSave(key);
}

// Satır ekleme: ameliyat veya medikal tedavi
function morbiEkle(tip){
  if(!tip){
    // Önce tip seç
    const ov=document.createElement('div');
    ov.className='ov open';ov.id='morbi-tip-ov';
    ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
    ov.innerHTML=`<div class="modal" style="max-width:300px">
      <h3 style="margin:0 0 14px">Ne eklenecek?</h3>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button onclick="document.getElementById('morbi-tip-ov').remove();_morbiFormModal(morbiKey(),null,'ameliyat')" style="padding:12px;border-radius:8px;background:#1a1a18;color:#fff;border:none;cursor:pointer;font-size:13px;font-weight:600">🔪 Ameliyat Hastası</button>
        <button onclick="document.getElementById('morbi-tip-ov').remove();_morbiFormModal(morbiKey(),null,'medikal')" style="padding:12px;border-radius:8px;background:#0891b2;color:#fff;border:none;cursor:pointer;font-size:13px;font-weight:600">💊 Medikal Tedavi</button>
        <button onclick="document.getElementById('morbi-tip-ov').remove()" style="padding:10px;border-radius:8px;background:#f5f5f3;color:#333;border:.5px solid #ddd;cursor:pointer;font-size:13px">İptal</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    return;
  }
  _morbiFormModal(morbiKey(),null,tip);
}

function morbiDuzenle(key,idx){ _morbiFormModal(key,idx); }

function _morbiFormModal(key,idx,forceTip){
  const orig=(MORBI[key]||[]);
  const p=idx!==null?orig[idx]:null;
  const tip=forceTip||(p?.tip)||'ameliyat';
  const isMedikal=tip==='medikal';
  const ov=document.createElement('div');
  ov.className='ov open';ov.id='morbi-form-ov';
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  const fi=(id,lbl,val,type='text')=>`<div style="margin-bottom:10px">
    <div style="font-size:11px;color:#888;margin-bottom:3px">${lbl}</div>
    <input id="mf-${id}" type="${type}" value="${(val||'').toString().replace(/"/g,'&quot;')}"
      style="width:100%;padding:7px 10px;border:.5px solid #ddd;border-radius:8px;font-size:13px;box-sizing:border-box">
  </div>`;
  const ta=(id,lbl,val,rows=2)=>`<div style="margin-bottom:10px">
    <div style="font-size:11px;color:#888;margin-bottom:3px">${lbl}</div>
    <textarea id="mf-${id}" rows="${rows}" style="width:100%;padding:7px 10px;border:.5px solid #ddd;border-radius:8px;font-size:12px;box-sizing:border-box;resize:vertical;font-family:inherit">${(val||'').replace(/</g,'&lt;')}</textarea>
  </div>`;

  const DURUMLAR=isMedikal?['Medikal Tedavi','İptal']:['Bekleniyor','Patoloji Yok','Patoloji Çıkmadı','Benign','Displazi','Malign','İptal'];
  const curDurum=p?.durum||(isMedikal?'Medikal Tedavi':'Bekleniyor');

  ov.innerHTML=`<div class="modal" style="max-width:440px;width:95vw;max-height:90vh;overflow-y:auto">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="margin:0">${p?'Düzenle':(isMedikal?'💊 Medikal Tedavi':'🔪 Ameliyat')} Ekle</h3>
      <span style="font-size:10px;padding:3px 10px;border-radius:99px;background:${isMedikal?'#e0f2f1':'#f0f0ee'};color:${isMedikal?'#0891b2':'#666'}">${isMedikal?'Medikal Tedavi':'Ameliyat'}</span>
    </div>
    <input type="hidden" id="mf-tip" value="${tip}">
    ${fi('tarih','Tarih',p?.tarih||new Date().toLocaleDateString('tr-TR'))}
    ${fi('isim','Ad Soyad',p?.isim)}
    ${fi('yas','Yaş',p?.yas,'number')}
    ${ta('op',isMedikal?'Tanı/Tedavi':'Ameliyat',p?.op,2)}
    ${isMedikal?'':`${fi('ekip','Ameliyat Ekibi',p?.ekip)}`}
    <div style="margin-bottom:10px">
      <div style="font-size:11px;color:#888;margin-bottom:3px">Durum</div>
      <select id="mf-durum" style="width:100%;padding:7px 10px;border:.5px solid #ddd;border-radius:8px;font-size:13px;background:#fff">
        ${DURUMLAR.map(d=>`<option value="${d}" ${curDurum===d?'selected':''}>${d}</option>`).join('')}
      </select>
    </div>
    ${isMedikal?'':`${ta('patoloji','Patoloji Sonucu (varsa)',p?.patoloji,2)}`}
    ${ta('takip','Takip / Not',p?.takip,2)}
    <div style="display:flex;gap:8px;margin-top:4px">
      <button onclick="_morbiFormKaydet('${key}',${idx===null?'null':idx})" style="flex:1;padding:10px;background:#1a1a18;color:#fff;border:none;border-radius:8px;font-size:13px;cursor:pointer;font-weight:600">Kaydet</button>
      <button onclick="document.getElementById('morbi-form-ov').remove()" style="flex:1;padding:10px;background:#f5f5f3;color:#333;border:.5px solid #ddd;border-radius:8px;font-size:13px;cursor:pointer">İptal</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
}

function _morbiFormKaydet(key,idx){
  const g=id=>document.getElementById('mf-'+id)?.value||'';
  const tip=g('tip')||'ameliyat';
  const isMedikal=tip==='medikal';
  const pt={
    id: idx===null?Date.now():((MORBI[key]||[])[idx]?.id||Date.now()),
    tip, tarih:g('tarih'), isim:g('isim').toUpperCase(), yas:g('yas'),
    op:g('op'), ekip:isMedikal?'':g('ekip'),
    patoloji:isMedikal?'':g('patoloji'),
    durum:g('durum'), takip:g('takip')
  };
  if(!MORBI[key])MORBI[key]=[];
  if(idx===null) MORBI[key].push(pt);
  else MORBI[key][idx]=pt;
  morbiSave(key);
  document.getElementById('morbi-form-ov').remove();
  renderMorbi();
}

function morbiSil(key,idx){
  MORBI[key].splice(idx,1);
  morbiSave(key);
  renderMorbi();
}

function morbiSetAy(val){
  if(val==='__yeni__'){
    const inp=prompt('Yeni ay (YYYY-MM formatında, örn: 2026-06):');
    if(!inp||!/^\d{4}-\d{2}$/.test(inp))return;
    _morbiAy=inp;
    if(!MORBI[inp])MORBI[inp]=[];
  } else {
    _morbiAy=val;
  }
  renderMorbi();
}

function morbiExcelIndir(key){
  // SheetJS CDN yükle, sonra indir
  if(typeof XLSX==='undefined'){
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload=()=>_morbiDoExcel(key);
    s.onerror=()=>showToast('SheetJS yüklenemedi','#dc2626');
    document.head.appendChild(s);
  } else {
    _morbiDoExcel(key);
  }
}

function _morbiDoExcel(key){
  const pts=morbiTarihSirala(MORBI[key]||[]);
  const ay=morbiAyLabel(key);
  const wb=XLSX.utils.book_new();

  // Ana liste
  const rows=[['TARİH','İSİM','YAŞ','AMELİYAT','EKİP','PATOLOJİ','DURUM','TAKİP']];
  pts.forEach(p=>rows.push([
    p.tarih||'',p.isim||'',p.yas||'',p.op||'',
    p.ekip||'',p.patoloji||'',p.durum||'',p.takip||''
  ]));

  // İstatistik
  rows.push([]);
  rows.push(['',`${ay} - Toplam: ${pts.length}`]);
  const durumSay={};
  MORBI_DURUMLAR.forEach(d=>{const n=pts.filter(p=>p.durum===d).length;if(n)durumSay[d]=n;});
  rows.push(['',...Object.entries(durumSay).map(([d,n])=>`${d}: ${n}`)]);
  rows.push([]);
  rows.push(['AMELİYAT','ADET']);
  const opSay={};
  pts.forEach(p=>{if(p.op)opSay[p.op.trim()]=(opSay[p.op.trim()]||0)+1;});
  Object.entries(opSay).sort((a,b)=>b[1]-a[1]).forEach(([op,n])=>rows.push([op,n]));
  rows.push(['TOPLAM',pts.length]);

  const ws=XLSX.utils.aoa_to_sheet(rows);
  // Sütun genişlikleri
  ws['!cols']=[{wch:12},{wch:28},{wch:5},{wch:55},{wch:20},{wch:55},{wch:18},{wch:50}];
  XLSX.utils.book_append_sheet(wb,ws,ay);

  // Malign sayfası
  const malignler=pts.filter(p=>p.durum==='Malign');
  if(malignler.length){
    const mrows=[['TARİH','İSİM','YAŞ','AMELİYAT','EKİP','PATOLOJİ','TAKİP']];
    malignler.forEach(p=>mrows.push([p.tarih||'',p.isim||'',p.yas||'',p.op||'',p.ekip||'',p.patoloji||'',p.takip||'']));
    const mws=XLSX.utils.aoa_to_sheet(mrows);
    mws['!cols']=[{wch:12},{wch:28},{wch:5},{wch:55},{wch:20},{wch:55},{wch:50}];
    XLSX.utils.book_append_sheet(wb,mws,'Malign');
  }

  XLSX.writeFile(wb,`KBB_Morbidite_${key}.xlsx`);
  showToast('📥 Excel indirildi','#16a34a');
}

function showVizitListesi(){

  // ── header ────────────────────────────────────────────────
  let h=`<div style="padding:.75rem 1rem 2rem">
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
    <div>
      <div style="font-size:15px;font-weight:600">Morbidite</div>
      <div style="font-size:11px;color:#888;margin-top:2px">${morbiAyLabel(key)}</div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <select onchange="morbiSetAy(this.value)" style="font-size:12px;padding:6px 10px;border:.5px solid #ddd;border-radius:8px;background:#fff">
        ${aylar.map(a=>`<option value="${a}" ${a===key?'selected':''}>${morbiAyLabel(a)}</option>`).join('')}
        <option value="__yeni__">+ Yeni Ay</option>
      </select>
      <button onclick="morbiEkle()" style="font-size:12px;padding:6px 14px;border-radius:8px;background:#1a1a18;color:#fff;border:none;cursor:pointer;font-weight:600">+ Hasta Ekle</button>
    </div>
  </div>`;

  // ── Aktif liste (Malign olmayanlar) ──────────────────────
  const malignler=pts.filter(p=>p.durum==='Malign');
  const diger=pts.filter(p=>p.durum!=='Malign');

  if(!diger.length && !malignler.length){
    h+=`<div style="padding:2rem;text-align:center;color:#888;font-size:13px">Bu ay henüz hasta eklenmedi.</div>`;
  }

  if(diger.length){
    h+=`<div style="margin-bottom:16px">
      <div style="font-size:10px;font-weight:700;color:#444;text-transform:uppercase;letter-spacing:.07em;padding:4px 0 8px;border-bottom:.5px solid #eee;margin-bottom:8px">Hasta Listesi (${diger.length})</div>`;
    diger.forEach((p,ri)=>{
      const idx=pts.indexOf(p);
      const clr=MORBI_RENK[p.durum]||'#888';
      const bek=p.durum==='Bekleniyor'||p.durum==='Patoloji Çıkmadı';
      h+=`<div style="background:${bek?'#fffbeb':'#fafaf8'};border:.5px solid ${bek?'#fcd34d':'#eee'};border-radius:10px;padding:10px 14px;margin-bottom:7px">
        <div style="display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span style="font-size:13px;font-weight:600">${esc(p.isim||'')}</span>
              ${p.yas?`<span style="font-size:12px;color:#888">${p.yas} yaş</span>`:''}
              <span style="font-size:10px;padding:2px 8px;border-radius:99px;background:${clr}22;color:${clr};font-weight:700">${p.durum||'?'}</span>
              ${p.tarih?`<span style="font-size:10px;color:#aaa">${p.tarih}</span>`:''}
            </div>
            <div style="font-size:11px;color:#555;margin-top:3px">${esc(p.op||'')}</div>
            ${p.patoloji?`<div style="font-size:11px;color:#374151;margin-top:4px;background:#f5f5f3;border-radius:6px;padding:4px 8px">${esc(p.patoloji)}</div>`:''}
            ${p.takip?`<div style="font-size:11px;color:#0891b2;margin-top:3px">📋 ${esc(p.takip)}</div>`:''}
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            <button onclick="morbiDuzenle('${key}',${idx})" style="font-size:11px;padding:4px 9px;border-radius:7px;border:.5px solid #ddd;background:#fff;cursor:pointer">✏️</button>
            <button onclick="morbiSil('${key}',${idx})" style="font-size:11px;padding:4px 9px;border-radius:7px;border:none;background:#fee2e2;color:#dc2626;cursor:pointer">✕</button>
          </div>
        </div>
      </div>`;
    });
    h+=`</div>`;
  }

  // ── Malign bölümü ──────────────────────────────────────────
  if(malignler.length){
    h+=`<div style="margin-top:16px;border-top:2px solid #dc2626;padding-top:12px">
      <div style="font-size:10px;font-weight:700;color:#dc2626;text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px">🔴 Malign Vakalar (${malignler.length})</div>`;
    malignler.forEach((p)=>{
      const idx=pts.indexOf(p);
      h+=`<div style="background:#fef2f2;border:.5px solid #fca5a5;border-radius:10px;padding:10px 14px;margin-bottom:7px">
        <div style="display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap">
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:700;color:#991b1b">${esc(p.isim||'')}${p.yas?` <span style="font-weight:400;font-size:12px;color:#888">(${p.yas} yaş)</span>`:''}</div>
            <div style="font-size:11px;color:#555;margin-top:2px">${esc(p.op||'')}</div>
            ${p.patoloji?`<div style="font-size:11px;color:#7f1d1d;margin-top:4px;background:#fee2e2;border-radius:6px;padding:4px 8px;font-weight:500">${esc(p.patoloji)}</div>`:''}
            ${p.takip?`<div style="font-size:11px;color:#0891b2;margin-top:3px">📋 ${esc(p.takip)}</div>`:''}
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            <button onclick="morbiDuzenle('${key}',${idx})" style="font-size:11px;padding:4px 9px;border-radius:7px;border:.5px solid #fca5a5;background:#fff;cursor:pointer">✏️</button>
            <button onclick="morbiSil('${key}',${idx})" style="font-size:11px;padding:4px 9px;border-radius:7px;border:none;background:#fee2e2;color:#dc2626;cursor:pointer">✕</button>
          </div>
        </div>
      </div>`;
    });
    h+=`</div>`;
  }

  h+=`</div>`;
  el.innerHTML=h;
}

function showVizitListesi(){
  const sr=S.servis||{};
  const today=new Date();
  const dateStr=String(today.getDate()).padStart(2,'0')+'/'+(today.getMonth()+1)+'/'+today.getFullYear();
  document.getElementById('vizit-title').textContent=dateStr+' KBB KLİNİĞİ VİZİT LİSTESİ';

  const stColor={'PREOP':'#7c2d12','POSTOP':'#14532d','MEDTED':'#1e3a5f','YBU':'#7f1d1d'};
  const stBg={'PREOP':'#fff7ed','POSTOP':'#f0fdf4','MEDTED':'#eff6ff','YBU':'#fef2f2'};

  let tbl=`<table id="vizit-tbl" style="width:100%;border-collapse:collapse;font-size:11px;min-width:700px">
    <thead><tr style="background:#1a1a18;color:#fff;position:sticky;top:0;z-index:1">
      <th style="padding:7px 8px;width:72px;text-align:left">ODA</th>
      <th style="padding:7px 8px;width:130px;text-align:left">HASTA ADI</th>
      <th style="padding:7px 8px;text-align:left">AML — ORDER — ÖZGEÇMİŞ</th>
      <th style="padding:7px 8px;text-align:left">TETKİK — İZLEM</th>
    </tr></thead><tbody id="vizit-tbody">`;

  ROOMS.forEach(room=>{
    const pt=sr[room.id];
    const stTxt=pt?({'PREOP':'PREOP','POSTOP':'POSTOP '+getEffectiveDay(pt),'MEDTED':'MED TED '+getEffectiveDay(pt),'YBU':'YBÜ'}[pt.status||'']||pt.status||''):'';
    const bgRow=pt?stBg[pt.status||'']||'#fff':'#fafaf8';
    const stC=pt?stColor[pt.status||'']||'#555':'#ddd';
    const hbTag=pt&&pt.hbsag?'<span style="color:#dc2626;font-size:9px;font-weight:700">⚠️HBsAg+</span>':'';
    const pacuTag=pt&&pt.pacu?'<span style="color:#dc2626;font-size:9px;font-weight:700"> PACU</span>':'';
    
    tbl+=`<tr id="vrow-${room.id}" draggable="true"
      ondragstart="vizitDragStart(event,'${room.id}')"
      ondragover="vizitDragOver(event)"
      ondrop="vizitDrop(event,'${room.id}')"
      ondragleave="vizitDragLeave(event)"
      style="background:${bgRow};vertical-align:top;border-bottom:.5px solid rgba(0,0,0,.07);cursor:grab">
      <td style="padding:6px 8px;font-weight:700;font-size:12px;color:#1a1a18;white-space:nowrap">
        ${room.label}
      </td>
      <td style="padding:6px 8px;border-left:.5px solid #eee">
        ${pt?`<div style="font-weight:600;font-size:12px">${esc(pt.name||'')}</div>
        <div style="color:#888;font-size:10px">${pt.age||''}</div>
        <div style="color:${stC};font-weight:600;font-size:10px;margin:1px 0">${stTxt}</div>
        <div style="margin:2px 0"><span class="drbdg dr-${drCls(pt.dr||'')}" style="font-size:10px">${esc(pt.dr||'')}</span></div>
        ${pt.hasta_notu?`<div style="font-size:9px;color:#b45309;font-weight:600;background:#fff7ed;padding:2px 5px;border-radius:3px;margin:2px 0;white-space:pre-wrap">${esc(pt.hasta_notu)}</div>`:''}
        ${hbTag}${pacuTag}
        <button onclick="openServisRoom('${room.id}')" 
          style="margin-top:4px;font-size:10px;color:#7c3aed;background:none;border:.5px solid #ddd;cursor:pointer;padding:2px 6px;border-radius:4px">✏️</button>`
        :'<span style="color:#ccc;font-size:11px">Boş</span>'}
      </td>
      <td style="padding:0;border-left:.5px solid #eee">
        <div contenteditable="${pt?'true':'false'}"
          data-room="${room.id}" data-field="ozgecmis"
          onblur="saveVizitCell(this)"
          onfocus="this.style.background='#fffde7'"
          style="padding:6px 8px;min-height:40px;outline:none;font-size:10px;line-height:1.6;white-space:pre-wrap;color:#3a3a38"
          >${pt?esc(pt.ozgecmis||''):''}</div>
      </td>
      <td style="padding:0;border-left:.5px solid #eee">
        <div contenteditable="${pt?'true':'false'}"
          data-room="${room.id}" data-field="izlem"
          onblur="saveVizitCell(this)"
          onfocus="this.style.background='#fffde7'"
          style="padding:6px 8px;min-height:40px;outline:none;font-size:10px;line-height:1.6;white-space:pre-wrap;color:#3a3a38"
          >${pt?esc(pt.izlem||''):''}</div>
      </td>
    </tr>`;
  });
  tbl+=`</tbody></table>`;
  document.getElementById('vizit-content').innerHTML=tbl;
  openOv('vizit-ov');
}

let _dragRoom=null;
function vizitDragStart(e, roomId){
  _dragRoom=roomId;
  e.dataTransfer.effectAllowed='move';
  e.currentTarget.style.opacity='0.5';
}
function vizitDragOver(e){
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  e.currentTarget.style.background='#fef9c3';
}
function vizitDragLeave(e){
  e.currentTarget.style.background='';
}
function vizitDrop(e, targetRoomId){
  e.preventDefault();
  e.currentTarget.style.background='';
  if(!_dragRoom||_dragRoom===targetRoomId)return;
  if(!S.servis)S.servis={};
  const srcPt=S.servis[_dragRoom];
  const dstPt=S.servis[targetRoomId];
  if(dstPt){
    if(!confirm('Hedef odada hasta var. Hastalar yer değiştirsin mi?'))return;
    S.servis[_dragRoom]=dstPt;
    S.servis[targetRoomId]=srcPt;
  } else {
    S.servis[targetRoomId]=srcPt;
    delete S.servis[_dragRoom];
  }
  _dragRoom=null;
  saveServis();
  showVizitListesi();
  renderServis();
}

function saveVizitCell(el){
  el.style.background='';
  const roomId=el.dataset.room;
  const field=el.dataset.field;
  if(!roomId||!field)return;
  if(!S.servis)S.servis={};
  if(!S.servis[roomId])return;
  S.servis[roomId][field]=el.innerText.trim();
  saveServis();
}




var KIDEM=[];
var HOCA_ADLAR={"SG": "SG", "HEÖ": "HEÖ", "FÖ": "FÖ", "SŞE": "SŞE", "SÇ": "SÇ", "RG": "RG", "EK": "EK", "HB": "HB", "MSG": "MSG", "GKÇ": "GKÇ"};
var HOCA_PRG={};
var DATA=[{"tarih": "2026-04-01", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-02", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-03", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-04", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-05", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-06", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-07", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-08", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-09", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-10", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-11", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-12", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-13", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-14", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-15", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-16", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-17", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-18", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-19", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-20", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-21", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-22", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-23", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-24", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-25", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-26", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-27", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-28", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-29", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-04-30", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": []}, {"tarih": "2026-05-01", "gun": "Cuma", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-02", "gun": "Cumartesi", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-03", "gun": "Pazar", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-04", "gun": "Pazartesi", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-05", "gun": "Salı", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-06", "gun": "Çarşamba", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-07", "gun": "Perşembe", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-08", "gun": "Cuma", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-09", "gun": "Cumartesi", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-10", "gun": "Pazar", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-11", "gun": "Pazartesi", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-12", "gun": "Salı", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-13", "gun": "Çarşamba", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-14", "gun": "Perşembe", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-15", "gun": "Cuma", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-16", "gun": "Cumartesi", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-17", "gun": "Pazar", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-18", "gun": "Pazartesi", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-19", "gun": "Salı", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-20", "gun": "Çarşamba", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-21", "gun": "Perşembe", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-22", "gun": "Cuma", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-23", "gun": "Cumartesi", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-24", "gun": "Pazar", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-25", "gun": "Pazartesi", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-26", "gun": "Salı", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-27", "gun": "Çarşamba", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-28", "gun": "Perşembe", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-29", "gun": "Cuma", "nobetci": [], "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-30", "gun": "Cumartesi", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-05-31", "gun": "Pazar", "nobetci": [], "nobet_ertesi": [], "ameliyat": [], "poliklinik": [], "servis": [], "lokal": [], "gozlemci": null, "rotasyon_anestezi": [], "rotasyon_acil": []}, {"tarih": "2026-06-01", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-02", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-03", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-04", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-05", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-06", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-07", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-08", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-09", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-10", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-11", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-12", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-13", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-14", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-15", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-16", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-17", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-18", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-19", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-20", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-21", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-22", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-23", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-24", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-25", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-26", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-27", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-28", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-29", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-06-30", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_beyincerrahi": []}, {"tarih": "2026-07-01", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-02", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-03", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-04", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-05", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-06", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-07", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-08", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-09", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-10", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-11", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-12", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-13", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-14", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-15", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "tatil": null, "rotasyon_plastik": []}, {"tarih": "2026-07-16", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-17", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-18", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-19", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-20", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-21", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-22", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-23", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-24", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-25", "gun": "Cumartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-26", "gun": "Pazar", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-27", "gun": "Pazartesi", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-28", "gun": "Salı", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-29", "gun": "Çarşamba", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-30", "gun": "Perşembe", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}, {"tarih": "2026-07-31", "gun": "Cuma", "servis": [], "gozlemci": null, "lokal": [], "ameliyat": [], "poliklinik": [], "nobet_ertesi": [], "nobetci": [], "izinli": [], "rotasyon_plastik": []}];
// ── Injected from base ──
function showDaySum(di){
  const pts=getPts(di);
  const d=BASE[di];
  let txt=`📋 ${d.label} — GÜN ÖZETİ
${'─'.repeat(35)}

`;
  let hasContent=false;

  pts.forEach((p,pi)=>{
    if(p._cx)return; // skip cancelled
    const chk=getChk(di,pi);
    const et=getExT(di,pi);
    const ec=getExC(di,pi);
    const note=getNote(di,pi);

    // Pending tasks
    const pendStd=p.tasks.filter((_,ti)=>!chk[ti]);
    const pendExtra=et.filter((_,eti)=>!ec[eti]);
    const allPend=[...pendStd,...pendExtra];

    if(allPend.length>0||note.trim()){
      hasContent=true;
      txt+=`• ${p.name||''}${p.age?', '+p.age:''}`;
      if(p.dr)txt+=` (${p.dr})`;
      txt+=`
  ${p.op||''}
`;
      if(allPend.length){
        txt+=`  ⏳ Eksik: ${allPend.join(' · ')}
`;
      }
      if(note.trim()){
        txt+=`  📝 ${note.trim()}\n`;
      }
      txt+='\n';
    }
  });

  if(!hasContent){
    txt+='✓ Tüm görevler tamamlandı, ek not yok.';
  }

  document.getElementById('daysum-txt').value=txt;
  document.getElementById('daysum-title').textContent=d.label+' Özet';
  openOv('daysum-ov');
}


function fullComplete(di,pi){
  const d=getDay(di);
  // pi = p._pi — find by original index
  const p=getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  if(!p)return;
  const chk=getChk(di,pi);
  const et=getExT(di,pi);
  const ec=getExC(di,pi);
  const allDone=chk.every(Boolean)&&ec.every(Boolean);
  const yatisIdx=(p.tasks||[]).indexOf('Yatış');
  const yatisWasDone=yatisIdx>=0&&chk[yatisIdx];
  if(allDone){
    d.checks[pi]=p.tasks.map(()=>false);
    if(et.length)d.extraChecks[pi]=et.map(()=>false);
    // Yatış işareti kaldırıldıysa servisten çıkar
    if(yatisIdx>=0&&yatisWasDone) removeFromBekleyen(p,di);
  } else {
    d.checks[pi]=p.tasks.map(()=>true);
    if(et.length)d.extraChecks[pi]=et.map(()=>true);
    // Yatış yeni işaretlendiyse servise ve morbiye al
    if(yatisIdx>=0&&!yatisWasDone) admitToServis(p,di);
  }
  renderDay(di);
  save(di,'checks',d.checks);
  if(et.length)save(di,'extraChecks',d.extraChecks);
}


function tgl(di,pi,ti){
  const d=getDay(di);
  // pi = p._pi (orijinal indeks), sıralı dizide pozisyon değil
  const p=getPts(di).find(x=>(x._pi!==undefined?x._pi:x)===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  const task=(p?.tasks||[])[ti]||'';
  if(!d.checks[pi])d.checks[pi]=(p?.tasks||[]).map(()=>false);
  d.checks[pi][ti]=!d.checks[pi][ti];
  renderDay(di);
  save(di,'checks',d.checks);
  if(task==='Yatış'&&p){
    if(d.checks[pi][ti]) admitToServis(p,di);
    else removeFromBekleyen(p,di);
  }
}

function removeFromBekleyen(p, di){
  if(!S.servis||!S.servis._bekleyen)return;
  const key=(p.name||'')+'_'+di;
  const idx=S.servis._bekleyen.findIndex(x=>x._key===key);
  if(idx!==-1){
    S.servis._bekleyen.splice(idx,1);
    fbPut('servis',S.servis).catch(()=>{});
  }
  // Morbidite'den de sil
  removeFromMorbi(p, di);
  showToast('↩ '+(p.name||'Hasta')+' geri alındı','#6b7280');
}

function removeFromMorbi(p, di){
  const label=BASE[di]?.label||'';
  const m=label.match(/(\d+)\/(\d+)/);
  if(!m)return;
  const amlDate=new Date(2026,parseInt(m[2])-1,parseInt(m[1])+1);
  const ayKey=amlDate.getFullYear()+'-'+String(amlDate.getMonth()+1).padStart(2,'0');
  if(!MORBI[ayKey])return;
  const idx=MORBI[ayKey].findIndex(x=>x.isim===(p.name||'').toUpperCase()&&x.op===(p.op||''));
  if(idx===-1)return;
  MORBI[ayKey].splice(idx,1);
  morbiSave(ayKey);
}

function morbiSiraDegistir(key,idx,yon){
  if(!MORBI[key])return;
  const hedef=idx+yon;
  if(hedef<0||hedef>=MORBI[key].length)return;
  const tmp=MORBI[key][idx];
  MORBI[key][idx]=MORBI[key][hedef];
  MORBI[key][hedef]=tmp;
  morbiSave(key);
  renderMorbi();
}

function admitToServis(p, di){
  if(!S.servis)S.servis={};
  if(!S.servis._bekleyen)S.servis._bekleyen=[];
  const key=(p.name||'')+'_'+di;
  if(S.servis._bekleyen.find(x=>x._key===key)){
    showToast((p.name||'Hasta')+' zaten beklemede!','#f59e0b');
    return;
  }

  // Tüm preop alanlarını aktır
  const ozgecmisParts=[];
  if(p.hbsag) ozgecmisParts.push('HBsAg(+)');
  if(p.dm)    ozgecmisParts.push('DM');
  if(p.hta)   ozgecmisParts.push('HTA');
  if(p.kalp)  ozgecmisParts.push('KY');
  if(p.ozgecmis) ozgecmisParts.push(p.ozgecmis);

  const izlemParts=[];
  if(p.bt)    izlemParts.push('BT: '+p.bt);
  if(p.mr)    izlemParts.push('MR: '+p.mr);
  if(p.us)    izlemParts.push('USG: '+p.us);
  if(p.lab)   izlemParts.push('Lab: '+p.lab);
  if(p.muayene) izlemParts.push('Muayene: '+p.muayene);
  if(p.izlem) izlemParts.push(p.izlem);

  const pt={
    _key:   key,
    name:   p.name||'',
    age:    p.age!=null ? String(p.age) : '',
    dr:     p.dr||'',
    tani:   p.tani||p.op||'',
    aml:    p.op||'',
    side:   p.side||'',
    asa:    p.asa||'',
    ozgecmis: ozgecmisParts.join(' | '),
    izlem:  izlemParts.join('\n'),
    hasta_notu: p.hasta_notu||p.muayene||'',
    hbsag:  !!p.hbsag,
    pacu:   !!p.ybu,
    status: 'PREOP',
    statusDay: '',
    baseDate: new Date().toISOString().slice(0,10),
  };

  S.servis._bekleyen.push(pt);
  fbPut('servis',S.servis).catch(()=>{});

  // Morbiditeye de ekle
  admitToMorbi(p, di);

  showToast('🛏️ '+(p.name||'Hasta')+' servise alındı','#16a34a');
}

function admitToMorbi(p, di){
  // Ameliyat tarihi = preop günü + 1
  // BASE[di].label örn: "Paz 29/3", "Sal 5/5"
  let amlDate;
  const label=BASE[di]?.label||'';
  const m=label.match(/(\d+)\/(\d+)/);
  if(m){
    const gun=parseInt(m[1]),ay=parseInt(m[2]);
    const yil=2026;
    amlDate=new Date(yil,ay-1,gun+1); // preop + 1 = ameliyat günü
  } else {
    amlDate=new Date();
    amlDate.setDate(amlDate.getDate()+1);
  }
  const ayKey=amlDate.getFullYear()+'-'+String(amlDate.getMonth()+1).padStart(2,'0');
  const tarihStr=String(amlDate.getDate()).padStart(2,'0')+'.'+String(amlDate.getMonth()+1).padStart(2,'0')+'.'+amlDate.getFullYear();
  if(!MORBI[ayKey])MORBI[ayKey]=[];
  const zaten=MORBI[ayKey].find(x=>x.isim===(p.name||'').toUpperCase()&&x.op===(p.op||''));
  if(zaten)return;
  const morbiPt={
    id: Date.now(),
    tarih: tarihStr,
    isim: (p.name||'').toUpperCase(),
    yas: p.age!=null?String(p.age):'',
    op: p.op||p.tani||'',
    ekip: p.dr||'',  // Hoca kodu otomatik gelir, asistanlar sonradan eklenir
    patoloji: '',
    durum: 'Bekleniyor',
    takip: ''
  };
  MORBI[ayKey].push(morbiPt);
  morbiSave(ayKey);
}

function showToast(msg,color){
  const t=document.createElement('div');
  t.style.cssText=`position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:${color||'#1a1a18'};color:#fff;padding:10px 20px;border-radius:10px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25);pointer-events:none`;
  t.textContent=msg;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),2500);
}

function tglEx(di,pi,eti){
  const d=getDay(di);
  if(!d.extraChecks[pi])d.extraChecks[pi]=[];
  d.extraChecks[pi][eti]=!d.extraChecks[pi][eti];
  renderDay(di);
  save(di,'extraChecks',d.extraChecks);
}

function addEx(di,pi){
  const inp=document.getElementById(`nt-${di}-${pi}`);
  const val=inp.value.trim();if(!val)return;
  const d=getDay(di);
  if(!d.extraTasks[pi])d.extraTasks[pi]=[];
  if(!d.extraChecks[pi])d.extraChecks[pi]=[];
  d.extraTasks[pi].push(val);d.extraChecks[pi].push(false);
  renderDay(di);
  save(di,'extraTasks',d.extraTasks);
  save(di,'extraChecks',d.extraChecks);
}

function delEx(di,pi,eti){
  const d=getDay(di);
  d.extraTasks[pi].splice(eti,1);d.extraChecks[pi].splice(eti,1);
  renderDay(di);
  save(di,'extraTasks',d.extraTasks);
  save(di,'extraChecks',d.extraChecks);
}

function noteInput(di,pi,val){
  clearTimeout(noteT[`${di}-${pi}`]);
  noteT[`${di}-${pi}`]=setTimeout(()=>noteBlur(di,pi,val),2000);
}

function noteBlur(di,pi,val){
  clearTimeout(noteT[`${di}-${pi}`]);
  const d=getDay(di);
  if(!d.notes)d.notes=[];
  d.notes[pi]=val;
  save(di,'notes',d.notes);
}

function delPt(di,pi){
  if(!confirm('Bu hasta silinsin mi?'))return;
  const d=getDay(di);
  const baseCount=BASE[di]?.patients?.length||0;
  if(pi<baseCount){
    if(!d.deleted)d.deleted=[];
    if(!d.deleted.includes(pi))d.deleted.push(pi);
    save(di,'deleted',d.deleted);
  } else {
    d.addedPts.splice(pi-baseCount,1);
    save(di,'addedPts',d.addedPts);
  }
  renderDay(di);renderStats();
}

function cancelPt(di,pi){
  const d=getDay(di);
  if(!d.cancelled)d.cancelled={};
  d.cancelled[pi]=!d.cancelled[pi];
  renderDay(di);renderStats();
  save(di,'cancelled',d.cancelled);
  // Morbidite'de de iptal/aktif yap
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  if(!p)return;
  const label=BASE[di]?.label||'';
  const m=label.match(/(\d+)\/(\d+)/);
  if(!m)return;
  const amlDate=new Date(2026,parseInt(m[2])-1,parseInt(m[1])+1);
  const ayKey=amlDate.getFullYear()+'-'+String(amlDate.getMonth()+1).padStart(2,'0');
  if(!MORBI[ayKey])return;
  const idx=MORBI[ayKey].findIndex(x=>x.isim===(p.name||'').toUpperCase()&&x.op===(p.op||''));
  if(idx===-1)return;
  if(d.cancelled[pi]){
    MORBI[ayKey][idx].durum='İptal';
  } else {
    if(MORBI[ayKey][idx].durum==='İptal') MORBI[ayKey][idx].durum='Bekleniyor';
  }
  morbiSave(ayKey);
}

function resetDay(di){
  if(!confirm('Bu günün tikleri sıfırlansın mı?'))return;
  const d=getDay(di);
  const pts=getPts(di);
  d.checks=pts.map(p=>p.tasks.map(()=>false));
  d.extraChecks=pts.map(()=>[]);
  renderDay(di);
  save(di,'checks',d.checks);
  save(di,'extraChecks',d.extraChecks);
}

// ── Search ────────────────────────────────────────────────────

function doSearch(){
  const q=document.getElementById('sinp').value.trim().toLowerCase();
  searchQ=q;
  document.getElementById('sclr').style.display=q?'block':'none';
  if(!q){document.querySelectorAll('.day').forEach((d,i)=>d.classList.toggle('active',i===curDay));return;}
  // Focus all-day with filter
  allQ=q;
  switchDay(-1);
  document.getElementById('sinp').focus();
}

function clearSearch(){
  searchQ='';allQ='';
  document.getElementById('sinp').value='';
  document.getElementById('sclr').style.display='none';
  switchDay(0);
}

// ── Move ──────────────────────────────────────────────────────

function openMove(tarih,isim){
  // ASI modülünden çağrılıyorsa (tarih string, isim string)
  if(typeof tarih==='string'){
    ASI_openMove(tarih,isim);
    return;
  }
  // Preop modülünden çağrılıyorsa (di=int, pi=int)
  const di=tarih,pi=isim;
  pendMove={di,pi};
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  document.getElementById('move-info').textContent=(p.name||'')+(p.op?' — '+p.op:'');
  updateSelects();
  document.getElementById('move-day').value=di;
  openOv('move-ov');
}

function confirmMove(){
  if(!pendMove)return;
  const{di,pi}=pendMove;
  const toDi=parseInt(document.getElementById('move-day').value);
  const pts=getPts(di);
  const p={...pts[pi]};delete p._bi;delete p._cx;
  p.tasks=p.tasks||bldTasks(p);
  const baseCount=BASE[di]?.patients?.length||0;
  const dSrc=getDay(di),dDst=getDay(toDi);
  if(pi<baseCount){
    if(!dSrc.deleted)dSrc.deleted=[];
    dSrc.deleted.push(pi);
    save(di,'deleted',dSrc.deleted);
  } else {
    dSrc.addedPts.splice(pi-baseCount,1);
    save(di,'addedPts',dSrc.addedPts);
  }
  if(!dDst.addedPts)dDst.addedPts=[];
  dDst.addedPts.push(p);
  save(toDi,'addedPts',dDst.addedPts);
  closeOv('move-ov');
  renderAll();
}

// ── Alarm ─────────────────────────────────────────────────────

function updateSelects(){
  ['al-day','move-day'].forEach(id=>{
    const s=document.getElementById(id);if(!s)return;
    if(id==='al-day'){s.innerHTML='';BASE.forEach((d,i)=>{const o=document.createElement('option');o.value=i;o.textContent=d.label;s.appendChild(o);});}
  });
}

function openAlarm(di,pi,key,tn){
  pendAlarm={di,pi,key};
  document.getElementById('al-task').value=tn;
  document.getElementById('al-day').value=di;
  document.getElementById('al-time').value=getAlarm(di,pi)[key]||'';
  document.getElementById('al-warn').style.display=('Notification'in window&&Notification.permission==='granted')?'none':'block';
  openOv('alarm-ov');
}

function saveAlarm(){
  if(!pendAlarm)return;
  const time=document.getElementById('al-time').value;
  const day=parseInt(document.getElementById('al-day').value);
  const{pi,key}=pendAlarm;
  if(!time){alert('Saat seçin.');return;}
  if('Notification'in window&&Notification.permission!=='granted')Notification.requestPermission();
  const d=getDay(day);
  if(!d.alarms)d.alarms={};
  if(!d.alarms[pi])d.alarms[pi]={};
  d.alarms[pi][key]=time;
  save(day,'alarms',d.alarms);
  schedNotif(day,pi,key,time);
  closeOv('alarm-ov');
  renderDay(day);
}

function clearAlarm(){
  if(!pendAlarm)return;
  const{di,pi,key}=pendAlarm;
  const d=getDay(di);
  if(d.alarms&&d.alarms[pi])delete d.alarms[pi][key];
  save(di,'alarms',d.alarms);
  closeOv('alarm-ov');
  renderDay(di);
}

function schedNotif(di,pi,key,time){
  const[h,m]=time.split(':').map(Number);
  const now=new Date(),t=new Date();t.setHours(h,m,0,0);
  if(t<=now)t.setDate(t.getDate()+1);
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  const et=getExT(di,pi);
  const tn=key.startsWith('t_')?p.tasks[parseInt(key.slice(2))]:et[parseInt(key.slice(2))]||'';
  alert(`⏰ ${p.name} — ${tn}\nSaat: ${time} (~${Math.round((t-now)/60000)} dk)`);
  setTimeout(()=>{
    if('Notification'in window&&Notification.permission==='granted'){
      try{new Notification('KBB — '+p.name,{body:tn});}catch(e){alert('⏰ '+p.name+'\n'+tn);}
    }else alert('⏰ '+p.name+'\n'+tn);
  },t-now);
}

// ── Add Patient ───────────────────────────────────────────────

function openAddPt(di){
  pendAdd=di;
  ['np-ad','np-op','np-dr'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('np-yas').value='';
  document.getElementById('np-side').value='';
  ['np-ybu','np-hbsag','np-kayit','np-yfodyo','np-muller','np-foto','np-rino','np-lavaj','np-kulak','np-osas','np-tonsil','np-fess','np-boyun','np-acik','np-tiroid','np-para','np-benign','np-larenj'].forEach(id=>document.getElementById(id).checked=false);
  openOv('add-ov');
}

function saveNewPt(){
  const name=document.getElementById('np-ad').value.trim();
  const op=document.getElementById('np-op').value.trim();
  if(!name||!op){alert('Ad ve ameliyat zorunlu.');return;}
  const sv=document.getElementById('np-side').value;
  const p={name,op,dr:document.getElementById('np-dr').value.trim().toUpperCase()||null,
    age:parseInt(document.getElementById('np-yas').value)||null,side:sv||null,
    ybu:document.getElementById('np-ybu').checked,hbsag:document.getElementById('np-hbsag').checked,
    kayit:document.getElementById('np-kayit').checked,yfodyo:document.getElementById('np-yfodyo').checked,
    muller:document.getElementById('np-muller').checked,fotograf:document.getElementById('np-foto').checked,
    rinomano:document.getElementById('np-rino').checked,lavaj:document.getElementById('np-lavaj').checked,
    isaret:!!sv,kulak:document.getElementById('np-kulak').checked,
    osas:document.getElementById('np-osas').checked,tonsil:document.getElementById('np-tonsil').checked,
    fess:document.getElementById('np-fess').checked,boyun:document.getElementById('np-boyun').checked,
    acik:document.getElementById('np-acik').checked,tiroid:document.getElementById('np-tiroid').checked,
    paratiroid:document.getElementById('np-para').checked,benign:document.getElementById('np-benign').checked,
    totallarenj:document.getElementById('np-larenj').checked,muayene:''};
  p.tasks=bldTasks(p);
  const d=getDay(pendAdd);
  if(!d.addedPts)d.addedPts=[];
  d.addedPts.push(p);
  save(pendAdd,'addedPts',d.addedPts);
  closeOv('add-ov');
  renderDay(pendAdd);renderStats();
}

// ── Detail ────────────────────────────────────────────────────

// ── Otomatik şablon önerisi: hasta op string'ine göre eşleştirme ──
// Türkçe karakterleri normalize et ve büyük harfe çevir
function _normTr(s){
  return (s||'').toUpperCase()
    .replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/İ/g,'I').replace(/I/g,'I')
    .replace(/Ö/g,'O').replace(/Ş/g,'S').replace(/Ü/g,'U');
}

// Hasta op string'ine en uygun şablon anahtarını bul
// Hasta op string'inden anlamlı token'lar üret (Türkçe karakterler normalize)
function _opTokens(op){
  const oNorm=_normTr(op||'');
  // Stop words — şablon eşleşmesinde bilgi vermez
  const stop=new Set(['ILE','VE','BIR','BU','OP','POSTOP','PREOP','SAG','SOL','BIL','BILATERAL','HEM','TAM','TIP','TIPI','TR','GR']);
  return oNorm.split(/[\s+./\-,()]+/).filter(t=>t.length>=3 && !stop.has(t));
}

// Hasta op string'ine en uygun şablon anahtarını bul (en az 1 eşleşme yeterli)
function suggestAmlSablon(op){
  const oTokens=_opTokens(op);
  if(!oTokens.length)return '';
  let bestKey='';let bestScore=0;
  Object.keys(AML_SABLON).forEach(k=>{
    const tNorm=_normTr(AML_SABLON[k].title||k);
    let score=0;
    oTokens.forEach(tok=>{ if(tNorm.includes(tok)) score++; });
    if(score>bestScore){bestScore=score;bestKey=k;}
  });
  return bestScore>=1?bestKey:'';
}

// En benzer N şablonu döndür — AI bağlamı için
function findSimilarTemplates(op, n){
  n=n||3;
  const oTokens=_opTokens(op);
  if(!oTokens.length)return [];
  const scored=Object.keys(AML_SABLON).map(k=>{
    const tNorm=_normTr(AML_SABLON[k].title||k);
    let score=0;
    oTokens.forEach(tok=>{ if(tNorm.includes(tok)) score++; });
    return {k,score,title:AML_SABLON[k].title||k,body:AML_SABLON[k].body||''};
  });
  scored.sort((a,b)=>b.score-a.score);
  return scored.filter(s=>s.score>0).slice(0,n);
}

let _detCurDi=null,_detCurPi=null;

function openDet(di,pi){
  const p=getPts(di).find(x=>x._pi===pi)||(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  _detCurDi=di;_detCurPi=pi;
  document.getElementById('det-name').textContent=(p.name||'')+( p.age?', '+p.age:'')+(p.dr?' — '+p.dr:'');
  document.getElementById('det-op').textContent=p.op||'';
  document.getElementById('det-txt').textContent=p.muayene||'—';

  // Ameliyat Notu Şablonu — dropdown + textarea
  const sel=document.getElementById('det-aml-sablon');
  const ta=document.getElementById('det-aml-notu');
  if(sel&&ta){
    // Get saved note (per patient, persisted in S[di].amlNotu[pi])
    if(!S[di])S[di]={};
    if(!S[di].amlNotu)S[di].amlNotu={};
    if(!S[di].amlSablon)S[di].amlSablon={};
    const savedKey=S[di].amlSablon[pi]||'';
    const savedNote=S[di].amlNotu[pi]||'';
    const suggestedKey=savedKey||suggestAmlSablon(p.op||'');

    let opts='<option value="">— şablon seç —</option>';
    const entries=Object.keys(AML_SABLON).map(k=>({k,t:(AML_SABLON[k].title||k)}));
    entries.sort((a,b)=>a.t.localeCompare(b.t,'tr'));
    entries.forEach(({k,t})=>{
      opts+='<option value="'+k+'"'+(suggestedKey===k?' selected':'')+'>'+t+'</option>';
    });
    sel.innerHTML=opts;

    // Auto-fill if no saved note exists but a template is suggested
    if(savedNote){ta.value=savedNote;}
    else if(suggestedKey&&AML_SABLON[suggestedKey]){ta.value=AML_SABLON[suggestedKey].body||'';}
    else{ta.value='';}
  }

  // Day picker — only show non-current days within ±2 weeks
  const wrap=document.getElementById('det-move-days');
  if(wrap){
    let h='';
    let activeWi=0; WEEKS.forEach((w,wi)=>{ if(w.days.includes(di)) activeWi=wi; });
    const showWis=[Math.max(0,activeWi-1),activeWi,Math.min(WEEKS.length-1,activeWi+1)];
    const seen=new Set();
    showWis.forEach(wi=>{
      WEEKS[wi].days.forEach(targetDi=>{
        if(seen.has(targetDi))return;seen.add(targetDi);
        if(targetDi===di)return;
        const d=BASE[targetDi];if(!d)return;
        h+='<button onclick="movePtToDay('+di+','+pi+','+targetDi+')" style="font-size:10.5px;padding:4px 9px;border-radius:6px;border:.5px solid rgba(0,0,0,.12);background:#fff;color:#5f5e5a;cursor:pointer;white-space:nowrap">'+esc(d.label||'')+'</button>';
      });
    });
    wrap.innerHTML=h||'<div style="font-size:10px;color:#aaa;font-style:italic">başka gün yok</div>';
  }
  openOv('det-ov');
}

function movePtToDay(fromDi,fromPi,toDi){
  const pts=getPts(fromDi);
  const p=pts.find(x=>x._pi===fromPi)||pts[fromPi];
  if(!p){alert('Hasta bulunamadı');return;}
  if(!confirm((p.name||'')+' → '+(BASE[toDi].label||'')+'\n\nHastayı taşımak istediğinden emin misin?'))return;
  // Build a new patient entry (clone), default empty tasks
  const newPt={
    name:p.name||'',age:p.age||'',dr:p.dr||'',op:p.op||'',side:p.side||'',
    ybu:p.ybu||false,hbsag:p.hbsag||false,muayene:p.muayene||'',
    tasks:Array.isArray(p.tasks)&&p.tasks.length?p.tasks.slice():[],
    asa:p.asa||'',
    kayit:p.kayit||false,yfodyo:p.yfodyo||false,muller:p.muller||false,
    fotograf:p.fotograf||false,rinomano:p.rinomano||false,lavaj:p.lavaj||false,
    isaret:p.isaret||false,kulak:p.kulak||false,osas:p.osas||false,
    tonsil:p.tonsil||false,fess:p.fess||false,boyun:p.boyun||false,
    acik:p.acik||false,tiroid:p.tiroid||false,paratiroid:p.paratiroid||false,
    benign:p.benign||false,totallarenj:p.totallarenj||false
  };
  // Add to destination's addedPts
  if(!S[toDi])S[toDi]={};
  if(!S[toDi].addedPts)S[toDi].addedPts=[];
  if(!S[toDi].extraTasks)S[toDi].extraTasks=[];
  if(!S[toDi].extraChecks)S[toDi].extraChecks=[];
  if(!S[toDi].extraOnam)S[toDi].extraOnam=[];
  if(!S[toDi].deletedOnam)S[toDi].deletedOnam=[];
  if(!S[toDi].notes)S[toDi].notes=[];
  if(!S[toDi].checks)S[toDi].checks=[];
  S[toDi].addedPts.push(newPt);
  // Mark original as cancelled (soft delete to preserve data)
  if(!S[fromDi].cancelled)S[fromDi].cancelled={};
  S[fromDi].cancelled[fromPi]=true;
  // Persist & re-render
  if(typeof fbPut==='function'){fbPut(toDi,S[toDi]).catch(()=>{});fbPut(fromDi,S[fromDi]).catch(()=>{});}
  closeOv('det-ov');
  switchDay(toDi);
}

// ── Preop det modal: Ameliyat şablonu helpers ──
function loadDetAmlSablon(){
  const sel=document.getElementById('det-aml-sablon');
  const ta=document.getElementById('det-aml-notu');
  if(!sel||!ta)return;
  const key=sel.value;
  if(!key)return;
  if(ta.value.trim() && !confirm('Mevcut ameliyat notu üzerine yazılacak. Devam edilsin mi?'))return;
  const tpl=AML_SABLON[key];
  ta.value=tpl?(tpl.body||''):'';
}

function saveDetAmlNotu(){
  if(_detCurDi===null||_detCurPi===null){alert('Hasta seçili değil');return;}
  const sel=document.getElementById('det-aml-sablon');
  const ta=document.getElementById('det-aml-notu');
  if(!ta)return;
  if(!S[_detCurDi])S[_detCurDi]={};
  if(!S[_detCurDi].amlNotu)S[_detCurDi].amlNotu={};
  if(!S[_detCurDi].amlSablon)S[_detCurDi].amlSablon={};
  S[_detCurDi].amlNotu[_detCurPi]=ta.value;
  S[_detCurDi].amlSablon[_detCurPi]=sel?sel.value:'';
  if(typeof fbPut==='function')fbPut(_detCurDi,S[_detCurDi]).catch(()=>{});
  // Brief visual feedback
  const btn=document.querySelector('button[onclick="saveDetAmlNotu()"]');
  if(btn){const orig=btn.textContent;btn.textContent='✓ Kaydedildi';btn.style.background='#15803d';setTimeout(()=>{btn.textContent=orig;btn.style.background='#16a34a';},1500);}
}

function copyDetAmlNotu(){
  const ta=document.getElementById('det-aml-notu');
  if(!ta||!ta.value.trim()){alert('Kopyalanacak not yok');return;}
  navigator.clipboard.writeText(ta.value).then(()=>{
    const btn=document.querySelector('button[onclick="copyDetAmlNotu()"]');
    if(btn){const orig=btn.textContent;btn.textContent='✓ Kopyalandı';setTimeout(()=>{btn.textContent=orig;},1500);}
  }).catch(()=>{
    ta.select();document.execCommand('copy');
  });
}

function openOv(id){document.getElementById(id).classList.add('open');}

function closeOv(id){document.getElementById(id).classList.remove('open');pendAlarm=null;pendMove=null;}
async function reqNotif(){
  if(!('Notification'in window)){alert('Desteklenmiyor.');return;}
  if(Notification.permission==='granted'){alert('✓ İzin zaten var!');return;}
  const p=await Notification.requestPermission();
  alert(p==='granted'?'✓ İzin verildi!':' ❌ Reddedildi.');
}

// ── Search bar input ──────────────────────────────────────────
document.getElementById('sinp').addEventListener('input',doSearch);

// ── Postop State ─────────────────────────────────────────────
// poS[ptKey] = {day0:{tasks:{},results:{},note}, day1:{...}, discharged:false, addedAt: timestamp, manual:false}
// ptKey = "di-pi-name"


function getPoKey(di,pi){
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  return `po_${di}_${pi}_${(p.name||'').replace(/\s/g,'_')}`;
}


function getPoS(key){
  const d=getDay(-99); // use special index for postop
  if(!S.po)S.po={};
  return S.po[key]||{};
}


function isPostopToday(di,pi){
  // Check if this patient's surgery date is today or past
  // BASE[di] label is admission day, surgery is next day
  // For simplicity: patient is postop if they're in a day whose surgery date <= today
  const d=getDay(di);
  if(d.cancelled&&d.cancelled[pi])return false;
  // Check if manually added/removed from postop
  if(!S.po)S.po={};
  const key=getPoKey(di,pi);
  if(S.po[key]&&S.po[key].manual===false)return false; // manually removed
  if(S.po[key]&&S.po[key].manual===true)return true; // manually added
  // Auto: check surgery date
  const p=(getPts(di).find(x=>x._pi===pi)||getPts(di)[pi]);
  const today=new Date();
  const label=BASE[di]?BASE[di].label:'';
  // Parse date from label e.g. "Paz 29/3" -> day/month
  const m=label.match(/(\d+)\/(\d+)/);
  if(!m)return false;
  const day=parseInt(m[1]),month=parseInt(m[2]);
  const year=2026;
  const admDate=new Date(year,month-1,day);
  const surgDate=new Date(admDate);
  surgDate.setDate(surgDate.getDate()+1); // surgery = admission + 1
  surgDate.setHours(0,0,0,0);
  today.setHours(0,0,0,0);
  return surgDate<=today;
}


function getPostopDay(di){
  // Returns how many days post-op (0,1,2...)
  const label=BASE[di]?BASE[di].label:'';
  const m=label.match(/(\d+)\/(\d+)/);
  if(!m)return 0;
  const day=parseInt(m[1]),month=parseInt(m[2]);
  const surgDate=new Date(2026,month-1,day+1); // surgery day
  surgDate.setHours(0,0,0,0);
  const today=new Date();today.setHours(0,0,0,0);
  return Math.max(0,Math.round((today-surgDate)/(1000*60*60*24)));
}


function getProtocol(p){
  if(p.tiroid||p.paratiroid)return'tiroid';
  if(p.boyun)return'boyun';
  if(p.kulak||(p.op&&(p.op.toLowerCase().includes('timpanoplasti')||p.op.toLowerCase().includes('icwtm'))))return'kulak';
  if(p.totallarenj)return'larenj';
  // Nazal grup: septum, srp, fess, osas, adenoid, konka
  if(p.rinomano||p.fess||p.osas||p.acik||
    (p.op&&(p.op.toLowerCase().includes('sept')||p.op.toLowerCase().includes('srp')||
            p.op.toLowerCase().includes('fess')||p.op.toLowerCase().includes('konka')||
            p.op.toLowerCase().includes('adenoid')||p.op.toLowerCase().includes('rinoplasti')||
            p.op.toLowerCase().includes('dsr')||p.op.toLowerCase().includes('okb'))))return'nazal';
  if(p.tonsil||(p.op&&(p.op.toLowerCase().includes('tonsil')||p.op.toLowerCase().includes('adenotonsil'))))return'tonsil';
  return'standart';
}


function getTodayStr(){
  const t=new Date();
  return `${t.getFullYear()}${String(t.getMonth()+1).padStart(2,'0')}${String(t.getDate()).padStart(2,'0')}`;
}


function bldPoTasks(p,poDay){
  const proto=getProtocol(p);
  const tasks=[];
  const d=poDay;
  const dt=getTodayStr(); // e.g. "20260405" - unique per day

  // ── Her günkü ortak görevler ──
  tasks.push({id:'vital_'+dt,label:'Vital takip (nabız, TA, ateş, SpO2)',result:false});
  tasks.push({id:'pain_'+dt,label:'Ağrı değerlendirmesi (VAS)',result:'score',placeholder:'0-10'});

  // ── Nazal grup: OFX postnazal kanama her gün ──
  if(proto==='nazal'){
    tasks.push({id:'ofx_'+dt,label:'OFX — Postnazal kanama kontrolü',result:'select',
      options:['Kanama yok ✓','Az miktarda kanama','Belirgin kanama','Aktif kanama — haber verildi']});
    if(d===0){
      tasks.push({id:'tampon_'+dt,label:'Tampon/splint kontrolü',result:false});
      tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma kontrolü',result:false});
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı kontrolü',result:'text',placeholder:'cc/saat'});
    }
    if(d===1){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti yapıldı',result:false});
      tasks.push({id:'recete_'+dt,label:'Reçete yazıldı',result:false});
      tasks.push({id:'taburcu_info_'+dt,label:'Hasta bilgilendirildi (bakım talimatları)',result:false});
    }
    if(d>=2){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Tonsil / Adenotonsil ──
  else if(proto==='tonsil'){
    tasks.push({id:'ofx_ton_'+dt,label:'OFX — Tonsillar fossa kanama kontrolü',result:'select',
      options:['Kanama yok ✓','Az miktarda kanama','Belirgin kanama','Aktif kanama — haber verildi']});
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma kontrolü',result:false});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
      tasks.push({id:'oral_'+dt,label:'Oral alım başladı',result:false});
    }
    if(d===1){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
      tasks.push({id:'recete_'+dt,label:'Reçete yazıldı',result:false});
    }
    if(d>=2){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Tiroid / Paratiroid ──
  else if(proto==='tiroid'){
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma',result:false});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
      tasks.push({id:'drain_'+dt,label:'Dren kontrolü',result:'text',placeholder:'cc / renk'});
      tasks.push({id:'ca_ist_'+dt,label:'Ca + Albumin + Hemogram istendi',result:false});
      tasks.push({id:'ca_res_'+dt,label:'Ca + Albumin + Hemogram sonucu bakıldı',result:'ca',placeholder:''});
    }
    if(d===1){
      tasks.push({id:'drain_'+dt,label:'Dren kontrolü',result:'text',placeholder:'cc / renk'});
      tasks.push({id:'ca1_ist_'+dt,label:'Ca + Albumin + PTH istendi',result:false});
      tasks.push({id:'ca1_res_'+dt,label:'Ca + Albumin + PTH sonucu bakıldı',result:'ca1',placeholder:''});
      tasks.push({id:'drain_check_'+dt,label:'Dren çekilebilir mi? (< 30cc/gün)',result:'select',
        options:['Çekildi ✓','Yarın tekrar bakılacak','Henüz değil']});
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
    }
    if(d>=2){
      tasks.push({id:'drain_d_'+dt,label:'Dren kontrolü',result:'text',placeholder:'cc / renk'});
      tasks.push({id:'ca_d_'+dt,label:'Ca kontrolü',result:'text',placeholder:'Ca: '});
      tasks.push({id:'drain_check_d_'+dt,label:'Dren çekilebilir mi?',result:'select',
        options:['Çekildi ✓','Yarın tekrar','Henüz değil']});
      tasks.push({id:'vizit_d_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Boyun diseksiyonu ──
  else if(proto==='boyun'){
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma',result:false});
    tasks.push({id:'drain_'+dt,label:'Dren kontrolü',result:'text',placeholder:'cc / renk'});
    tasks.push({id:'swelling_'+dt,label:'Boyun şişlik / kızarıklık / ekimoz',result:'select',
      options:['Normal ✓','Hafif şişlik','Belirgin şişlik','Kızarıklık mevcut','Ekimoz mevcut','Birden fazla bulgu']});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
    }
    if(d===1){
      tasks.push({id:'vk_'+dt,label:'3. saatte VK kaydı (yeme+yürüme sonrası)',result:'select',
        options:['Normal bilateral ✓','Sağ parezi','Sol parezi','Sağ paralizi','Sol paralizi','Değerlendirilemedi']});
      tasks.push({id:'drain_check_'+dt,label:'Dren çekilebilir mi? (< 30cc/gün)',result:'select',
        options:['Çekildi ✓','Yarın tekrar','Henüz değil']});
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
    }
    if(d>=2){
      tasks.push({id:'drain_check_d_'+dt,label:'Dren çekilebilir mi?',result:'select',
        options:['Çekildi ✓','Yarın tekrar','Henüz değil']});
      tasks.push({id:'vizit_d_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Kulak (TP, Miringoplasti, VT) ──
  else if(proto==='kulak'){
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma/vertigo',result:false});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
      tasks.push({id:'dress_'+dt,label:'Pansuman kontrolü',result:false});
    }
    if(d===1){
      tasks.push({id:'weber_'+dt,label:'Weber testi',result:'select',
        options:['Opere tarafa lateralize ✓','Karşı tarafa lateralize ⚠️','Orta hatta','Yapılamadı']});
      tasks.push({id:'dress1_'+dt,label:'Pansuman değişimi',result:false});
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
      tasks.push({id:'recete_'+dt,label:'Reçete yazıldı',result:false});
    }
    if(d>=2){
      tasks.push({id:'vizit_d_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Total Larenjektomi ──
  else if(proto==='larenj'){
    tasks.push({id:'stoma_'+dt,label:'Stoma kontrolü',result:false});
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma',result:false});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
      tasks.push({id:'hgb_ist_'+dt,label:'Hemogram istendi',result:false});
    }
    if(d===1){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
    }
    if(d>=2){
      tasks.push({id:'vizit_d_'+dt,label:'Hekim viziti',result:false});
    }
  }

  // ── Standart ──
  else {
    tasks.push({id:'nausea_'+dt,label:'Bulantı/kusma',result:false});
    if(d===0){
      tasks.push({id:'urine_'+dt,label:'İdrar çıkışı',result:'text',placeholder:'cc/saat'});
    }
    if(d===1){
      tasks.push({id:'vizit_'+dt,label:'Hekim viziti',result:false});
      tasks.push({id:'recete_'+dt,label:'Reçete yazıldı',result:false});
    }
    if(d>=2){
      tasks.push({id:'vizit_d_'+dt,label:'Hekim viziti',result:false});
    }
  }

  return tasks;
}


function buildPoHistory(pos,proto,curPoDay){
  if(curPoDay===0)return'';
  const today=new Date();
  let h='';
  for(let backDay=1;backDay<=curPoDay;backDay++){
    const pastDate=new Date(today);
    pastDate.setDate(today.getDate()-backDay);
    const dt=`${pastDate.getFullYear()}${String(pastDate.getMonth()+1).padStart(2,'0')}${String(pastDate.getDate()).padStart(2,'0')}`;
    const items=[];
    // Check common keys for this date
    const keys=Object.keys(pos).filter(k=>k.endsWith('_'+dt));
    if(!keys.length)continue;
    keys.forEach(k=>{
      const ts=pos[k];if(!ts||!ts.done)return;
      const label=k.replace('_'+dt,'').replace(/_/g,' ');
      let val='✓';
      if(ts.pulledDrains&&ts.pulledDrains.length){
        // Find drain labels from sibling drain task
        const drainKey=Object.keys(pos).find(k=>k.startsWith('drain_')&&!k.startsWith('drain_check')&&pos[k]&&pos[k].drains);
        const drains=(drainKey&&pos[drainKey].drains)||[];
        const pulled=ts.pulledDrains.map(i=>drains[i]?drains[i].label||'Dren '+(i+1):'Dren '+(i+1));
        val=(ts.value||'')+(pulled.length?' — çekilen: '+pulled.join(', '):'');
      } else if(ts.drains&&ts.drains.length)val=ts.drains.map(d=>(d.label?d.label+': ':'')+d.value).filter(x=>x.trim()).join(' | ');
      else if(ts.value)val=ts.value;
      if(ts.ca)val=`Ca:${ts.ca}${ts.alb?' Alb:'+ts.alb:''}${ts.hgb?' Hgb:'+ts.hgb:''}${ts.pth?' PTH:'+ts.pth:''}`;
      items.push(`<span style="font-size:11px;color:#5f5e5a">${label}: <b>${val}</b></span>`);
    });
    if(items.length){
      const dayLabel=backDay===1?'Dün':backDay+' gün önce';
      h+=`<div style="margin-bottom:4px"><span style="font-size:10px;font-weight:600;color:#888">${dayLabel}</span><br>${items.join(' · ')}</div>`;
    }
  }
  return h;
}



function renderPreopAgenda(){
  const el=document.getElementById('day-preop');if(!el)return;
  // Latest week first (WEEKS already in reverse-chronological order)
  const sorted=WEEKS;
  const today=new Date().toISOString().slice(0,10);

  let totPts=0,totDn=0,totTt=0,activeWeeks=0;
  sorted.forEach(w=>{
    let any=false;
    w.days.forEach(di=>getPts(di).filter(p=>!p._cx).forEach((_,pi)=>{
      any=true;totPts++;
      const chk=getChk(di,pi),ec=getExC(di,pi);
      totDn+=chk.filter(Boolean).length+ec.filter(Boolean).length;
      totTt+=chk.length+ec.length;
    }));
    if(any)activeWeeks++;
  });
  const overallPct=totTt>0?Math.round(totDn/totTt*100):0;

  let h='<div style="padding:14px 16px 32px;max-width:1280px;margin:0 auto">';
  // Hero header — compact, modern
  h+='<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px;padding-bottom:14px;border-bottom:.5px solid rgba(0,0,0,.08)">';
  h+='<div><div style="font-size:10px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.12em;margin-bottom:2px;display:flex;align-items:center;gap:8px">Ameliyat Programı <button type="button" onclick="togglePreopMode()" title="Takvim görünümüne geç" style="font-size:10px;padding:3px 9px;border-radius:12px;border:.5px solid rgba(0,0,0,.15);background:#fff;color:#5f5e5a;cursor:pointer;font-weight:500;letter-spacing:0;text-transform:none">📅 Takvim</button></div>';
  h+='<div style="font-size:22px;font-weight:700;color:#1a1a18;letter-spacing:-.02em">'+totPts+' <span style="font-weight:400;color:#888;font-size:14px">hasta</span> <span style="color:#ddd">·</span> '+activeWeeks+' <span style="font-weight:400;color:#888;font-size:14px">hafta</span></div></div>';
  h+='<div style="text-align:right"><div style="font-size:10px;color:#888;letter-spacing:.05em;margin-bottom:1px">HAZIRLIK</div>';
  const oPctCol=overallPct===100?'#16a34a':overallPct>=70?'#0369a1':overallPct>=40?'#92400e':'#b91c1c';
  h+='<div style="font-size:22px;font-weight:700;color:'+oPctCol+';letter-spacing:-.02em">%'+overallPct+'</div></div></div>';

  sorted.forEach((w,wi)=>{
    let wPts=0,wDn=0,wTt=0;
    w.days.forEach(di=>{
      getPts(di).filter(p=>!p._cx).forEach((_,pi)=>{
        wPts++;
        const chk=getChk(di,pi),ec=getExC(di,pi);
        wDn+=chk.filter(Boolean).length+ec.filter(Boolean).length;
        wTt+=chk.length+ec.length;
      });
    });
    if(!wPts)return;
    const wPct=wTt>0?Math.round(wDn/wTt*100):0;
    const pctCol=wPct===100?'#16a34a':wPct>=70?'#0369a1':wPct>=40?'#92400e':'#888';

    h+='<div style="margin-bottom:20px">';
    // Week strip — mono row with progress bar
    h+='<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">';
    h+='<div style="font-size:11px;font-weight:700;color:#1a1a18;letter-spacing:.04em;white-space:nowrap">'+w.label+'</div>';
    h+='<div style="font-size:10px;color:#aaa;white-space:nowrap">'+w.sub+'</div>';
    h+='<div style="flex:1;height:2px;background:#eee;border-radius:2px;overflow:hidden;min-width:20px"><div style="height:100%;width:'+wPct+'%;background:'+pctCol+';transition:width .3s"></div></div>';
    h+='<div style="font-size:10px;color:'+pctCol+';font-weight:600;white-space:nowrap">%'+wPct+'</div>';
    h+='<div style="font-size:10px;color:#aaa;white-space:nowrap">'+wPts+' hasta</div>';
    h+='</div>';

    w.days.forEach(di=>{
      const d=BASE[di];if(!d)return;
      const pts=getPts(di).filter(p=>!p._cx);
      if(!pts.length)return;
      const isToday=d.date===today;
      let dayDn=0,dayTt=0;
      pts.forEach((_,pi)=>{const chk=getChk(di,pi),ec=getExC(di,pi);dayDn+=chk.filter(Boolean).length+ec.filter(Boolean).length;dayTt+=chk.length+ec.length;});
      const dayPct=dayTt>0?Math.round(dayDn/dayTt*100):0;

      // Day row — minimal pill
      h+='<div style="margin-bottom:10px">';
      h+='<div onclick="switchDay('+di+')" style="display:flex;align-items:center;gap:8px;padding:3px 4px 6px;cursor:pointer;border-bottom:.5px solid '+(isToday?'#1a1a18':'transparent')+';margin-bottom:6px">';
      h+='<span style="font-size:11px;font-weight:'+(isToday?700:600)+';color:'+(isToday?'#1a1a18':'#5f5e5a')+';letter-spacing:.01em">'+esc(d.label||d.date||'')+'</span>';
      if(isToday)h+='<span style="font-size:8px;background:#1a1a18;color:#fff;border-radius:3px;padding:1.5px 5px;font-weight:700;letter-spacing:.08em">BUGÜN</span>';
      h+='<span style="font-size:10px;color:#aaa">'+pts.length+'</span>';
      h+='<span style="flex:1"></span>';
      h+='<span style="font-size:10px;color:'+(dayPct===100?'#16a34a':'#aaa')+';font-weight:'+(dayPct===100?600:400)+'">'+(dayPct===100?'✓':dayDn+'/'+dayTt)+'</span>';
      h+='</div>';

      // Patient cards — tight grid, monochrome
      h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:5px">';
      pts.forEach((p,li)=>{
        const pi=p._pi!==undefined?p._pi:li;
        const chk=getChk(di,pi),ec=getExC(di,pi);
        const dn=chk.filter(Boolean).length+ec.filter(Boolean).length;
        const tt=chk.length+ec.length;
        const ready=tt>0&&dn===tt;
        const dc=drCls(p.dr||'');
        const op=p.op||'';
        const dayS=getDay(di);
        const ybuFlag=(dayS.ybuOverride&&dayS.ybuOverride[pi]!==undefined)?dayS.ybuOverride[pi]:p.ybu;
        const firstName=(p.name||'').split(' ').slice(0,2).join(' ');

        h+='<div onclick="switchDay('+di+');setTimeout(()=>openDet('+di+','+pi+'),120)" '
          +'style="background:#fff;border:.5px solid '+(ready?'#1a1a18':'rgba(0,0,0,.08)')+';border-left:2.5px solid '+(ready?'#16a34a':ybuFlag?'#b91c1c':'#d4d4d0')+';border-radius:6px;padding:7px 9px;cursor:pointer;transition:all .15s" onmouseover="this.style.background=\'#fafaf8\'" onmouseout="this.style.background=\'#fff\'">';
        // Top row: name + status dot
        h+='<div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:3px">';
        h+='<div style="font-size:11.5px;font-weight:600;color:#1a1a18;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(firstName)+'</div>';
        h+='<div style="display:flex;align-items:center;gap:4px;flex-shrink:0">';
        if(ybuFlag)h+='<span style="font-size:8px;color:#b91c1c;font-weight:700;letter-spacing:.05em">YBÜ</span>';
        h+='<span class="drbdg dr-'+dc+'" style="font-size:8.5px;padding:1px 4px;letter-spacing:.02em">'+esc(p.dr||'')+'</span>';
        h+='</div></div>';
        // Surgery — primary content
        h+='<div style="font-size:10.5px;color:'+(op?'#5f5e5a':'#bbb')+';line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">'+(op?esc(op):'<i>ameliyat girilmemiş</i>')+'</div>';
        // Bottom row: minimal progress
        if(tt>0){
          h+='<div style="display:flex;align-items:center;gap:5px;margin-top:5px">';
          h+='<div style="flex:1;height:1.5px;background:#f0f0ee;border-radius:1px;overflow:hidden"><div style="height:100%;width:'+Math.round(dn/tt*100)+'%;background:'+(ready?'#16a34a':'#1a1a18')+'"></div></div>';
          h+='<div style="font-size:9px;color:'+(ready?'#16a34a':'#aaa')+';font-weight:'+(ready?600:400)+';letter-spacing:.02em">'+(ready?'✓':dn+'/'+tt)+'</div>';
          h+='</div>';
        }
        h+='</div>';
      });
      h+='</div></div>'; // close grid + day
    });
    h+='</div>'; // close week
  });
  h+='</div>';
  el.innerHTML=h;
}

function renderPostop(){
  const el=document.getElementById('day-po');if(!el)return;
  if(!S.po)S.po={};

  // Bugün postop olan hastaları topla
  const pts=[];
  BASE.forEach((d,di)=>{
    getPts(di).forEach((p,pidx)=>{
      if(!isPostopToday(di,pidx))return;
      const key=getPoKey(di,pidx);
      const poDay=getPostopDay(di);
      const pos=S.po[key]||{};
      pts.push({di,pi:pidx,p,key,poDay,pos});
    });
  });

  pts.sort((a,b)=>a.poDay-b.poDay);

  const today=new Date();
  const dateStr=today.getDate()+'/'+(today.getMonth()+1)+'/'+today.getFullYear();

  if(!pts.length){
    el.innerHTML=`<div style="padding:2rem 1rem;text-align:center;color:#888">
      <div style="font-size:32px;margin-bottom:8px">🏥</div>
      <div>Bugün postop hasta yok.</div>
    </div>`;
    return;
  }

  const DAY_COLOR=['#7c3aed','#0369a1','#047857','#92400e','#6b7280','#6b7280'];
  const DAY_BG=['#f5f3ff','#eff6ff','#f0fdf4','#fffbeb','#f9fafb','#f9fafb'];

  let h=`<div style="padding:.75rem 1rem 2rem">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div>
        <div style="font-size:15px;font-weight:600">Postop Takip</div>
        <div style="font-size:11px;color:#888;margin-top:2px">${dateStr} — ${pts.length} hasta</div>
      </div>
    </div>`;

  let lastDay=-1;
  pts.forEach(({di,pi,p,key,poDay,pos})=>{
    const dc=drCls(p.dr||'');
    const discharged=!!pos.discharged;
    if(poDay!==lastDay){
      if(lastDay!==-1)h+=`</div>`;
      const dayLbl=poDay===0?'Ameliyat Günü':`Postop ${poDay}. Gün`;
      h+=`<div style="margin-bottom:16px">
        <div style="font-size:10px;font-weight:700;color:${DAY_COLOR[Math.min(poDay,5)]};text-transform:uppercase;letter-spacing:.08em;padding:5px 0 8px;border-bottom:.5px solid #eee;margin-bottom:8px">${dayLbl}</div>`;
      lastDay=poDay;
    }

    h+=`<div style="background:${discharged?'#f9fafb':DAY_BG[Math.min(poDay,5)]};border:.5px solid #e5e7eb;border-radius:10px;padding:10px 14px;margin-bottom:8px;opacity:${discharged?.6:1}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:13px;font-weight:600${discharged?';text-decoration:line-through;color:#999':''}">${esc(p.name||'')}${p.age?'<span style="font-weight:400;color:#999;font-size:12px">, '+p.age+'</span>':''}</span>
            ${p.dr?`<span class="drbdg dr-${dc}">${esc(p.dr)}</span>`:''}
            ${p.hbsag?'<span style="font-size:10px;color:#92400e;font-weight:600">⚠️HBsAg+</span>':''}
            ${p.ybu||pos.pacu?'<span style="font-size:10px;background:#fef2f2;color:#991b1b;padding:1px 6px;border-radius:4px;font-weight:600">YBÜ</span>':''}
            ${discharged?'<span style="font-size:10px;background:#f0fdf4;color:#166534;padding:1px 6px;border-radius:4px;font-weight:600">✓ Taburcu</span>':''}
          </div>
          <div style="font-size:11px;color:#6b7280;margin-top:3px">${esc(p.op||'')}</div>
          <textarea
            placeholder="Not..."
            oninput="poNoteInput('${key}',this.value)"
            onblur="poNoteSave('${key}',this.value)"
            style="margin-top:7px;width:100%;box-sizing:border-box;font-size:11px;color:#374151;border:.5px solid #e5e7eb;border-radius:7px;padding:5px 8px;resize:vertical;min-height:32px;font-family:inherit;background:#fff;outline:none"
            rows="1">${esc(pos.note||'')}</textarea>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0">
          ${discharged
            ? `<button onclick="poDischarge('${key}',false)" style="font-size:10px;padding:4px 9px;border-radius:6px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#666">↩ İptal</button>`
            : `<button onclick="poDischarge('${key}',true)" style="font-size:10px;padding:4px 9px;border-radius:6px;border:none;background:#16a34a;color:#fff;cursor:pointer;font-weight:600">✓ Taburcu</button>`
          }
          <button onclick="poManualToggle('${key}','${di}','${pi}')" style="font-size:10px;padding:4px 9px;border-radius:6px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#aaa">Çıkar</button>
        </div>
      </div>
    </div>`;
  });
  h+=`</div></div>`;
  el.innerHTML=h;
}

let poNoteTimers={};


function poDrainPull(key,taskId,drainIdx,checked){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={};
  if(!S.po[key][taskId].pulledDrains)S.po[key][taskId].pulledDrains=[];
  if(checked){
    if(!S.po[key][taskId].pulledDrains.includes(drainIdx))
      S.po[key][taskId].pulledDrains.push(drainIdx);
  } else {
    S.po[key][taskId].pulledDrains=S.po[key][taskId].pulledDrains.filter(i=>i!==drainIdx);
  }
  renderPostop();savePo();
}


function poDrainAdd(key,taskId){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={done:true,drains:[{label:'',value:''}]};
  if(!S.po[key][taskId].drains)S.po[key][taskId].drains=[{label:'',value:''}];
  S.po[key][taskId].drains.push({label:'',value:''});
  renderPostop();savePo();
}

function poDrainDel(key,taskId,idx){
  if(!S.po||!S.po[key]||!S.po[key][taskId]||!S.po[key][taskId].drains)return;
  S.po[key][taskId].drains.splice(idx,1);
  renderPostop();savePo();
}

function poDrainLabel(key,taskId,idx,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={done:true,drains:[]};
  if(!S.po[key][taskId].drains)S.po[key][taskId].drains=[];
  if(!S.po[key][taskId].drains[idx])S.po[key][taskId].drains[idx]={};
  S.po[key][taskId].drains[idx].label=val;
  savePo();
}

function poDrainValue(key,taskId,idx,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={done:true,drains:[]};
  if(!S.po[key][taskId].drains)S.po[key][taskId].drains=[];
  if(!S.po[key][taskId].drains[idx])S.po[key][taskId].drains[idx]={};
  S.po[key][taskId].drains[idx].value=val;
  savePo();
}


function poToggle(key,taskId){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={};
  S.po[key][taskId].done=!S.po[key][taskId].done;
  // Initialize drains array for drain tasks
  if(S.po[key][taskId].done&&taskId.startsWith('drain')&&!taskId.startsWith('drain_check')){
    if(!S.po[key][taskId].drains)S.po[key][taskId].drains=[{label:'',value:''}];
  }
  renderPostop();
  savePo();
}

function poResult(key,taskId,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={done:true};
  S.po[key][taskId].value=val;
  savePo();
}

function poCaResult(key,taskId,field,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key][taskId])S.po[key][taskId]={done:true};
  S.po[key][taskId][field]=val;
  savePo();
}

function poKonsultAdd(key){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key].konsult)S.po[key].konsult=[];
  S.po[key].konsult.push({dept:'',status:'İstendi',note:''});
  renderPostop();savePo();
}

function poKonsultDel(key,idx){
  if(!S.po||!S.po[key]||!S.po[key].konsult)return;
  S.po[key].konsult.splice(idx,1);
  renderPostop();savePo();
}

function poKonsultField(key,idx,field,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  if(!S.po[key].konsult)S.po[key].konsult=[];
  if(!S.po[key].konsult[idx])S.po[key].konsult[idx]={};
  S.po[key].konsult[idx][field]=val;
  savePo();
}


function poNoteInput(key,val){
  clearTimeout(poNoteTimers[key]);
  poNoteTimers[key]=setTimeout(()=>poNoteSave(key,val),2000);
}

function poNoteSave(key,val){
  clearTimeout(poNoteTimers[key]);
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  S.po[key].note=val;
  savePo();
}

function poDischarge(key,val){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  S.po[key].discharged=val;
  renderPostop();
  savePo();
}

function poManualToggle(key,di,pi){
  if(!S.po)S.po={};
  if(!S.po[key])S.po[key]={};
  // Remove from postop
  S.po[key].manual=false;
  renderPostop();
  savePo();
}

function savePo(){
  if(!S.po)return;
  fbPut('po',S.po).then(()=>setSd('on')).catch(()=>setSd('err'));
}

// ── Nöbet Devir ───────────────────────────────────────────────

function showDevir(){
  const today=new Date();
  const days=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  let txt=`🏥 KBB SERVİS NÖBET DEVİR NOTU
${days[today.getDay()]} ${today.getDate()}/${today.getMonth()+1}/${today.getFullYear()} — ${today.getHours()}:${String(today.getMinutes()).padStart(2,'0')}
${'─'.repeat(40)}

`;

  // ── BUGÜNKÜ PREOP (sadece aktif gün) ──────────────────────────
  txt+=`📋 PREOP HASTALARI (Bugün)\n`;
  let hasPreop=false;

  // Bugüne ait day index'i bul
  const todayStr=today.toISOString().slice(0,10).replace(/-/g,'');
  // curDay geçerliyse onu kullan, değilse tüm günleri tara ama sadece bugün operasyonu olanları al
  const diList=curDay>=0?[curDay]:BASE.map((_,i)=>i);

  diList.forEach(di=>{
    if(!BASE[di])return;
    const d=BASE[di];
    const pts=getPts(di).filter(p=>!p._cx);
    const pending=[];
    pts.forEach((p,pidx)=>{
      const chk=getChk(di,pidx);
      const et=getExT(di,pidx);
      const ec=getExC(di,pidx);
      const pendTasks=p.tasks.filter((_,ti)=>!chk[ti]);
      const pendExtra=et.filter((_,eti)=>!ec[eti]);
      const allPend=[...pendTasks,...pendExtra];
      if(allPend.length>0){
        pending.push({p,allPend,note:getNote(di,pidx)});
        hasPreop=true;
      }
    });
    if(pending.length){
      txt+=`\n[${d.label}]\n`;
      pending.forEach(({p,allPend,note})=>{
        txt+=`• ${p.name||''}${p.age?', '+p.age:''} — ${p.op||''}\n`;
        txt+=`  Bekleyen: ${allPend.join(', ')}\n`;
        if(note)txt+=`  Not: ${note}\n`;
      });
    }
  });
  if(!hasPreop)txt+=`  Tüm görevler tamamlandı ✓\n`;

  // ── SERVİS ────────────────────────────────────────────────────
  txt+=`\n🏥 SERVİS HASTALARI\n`;
  const sr=S.servis||{};
  const srvPts=ROOMS.map(r=>({room:r,pt:sr[r.id]})).filter(x=>x.pt);
  if(!srvPts.length){
    txt+=`  Serviste hasta yok.\n`;
  } else {
    // Kritik önce
    const kritik=srvPts.filter(({pt})=>pt.status==='YBU'||pt.pacu);
    const diger=srvPts.filter(({pt})=>pt.status!=='YBU'&&!pt.pacu);
    if(kritik.length){
      txt+=`\n⚠️ KRİTİK HASTALAR (YBÜ/PACU)\n`;
      kritik.forEach(({room,pt})=>{
        const effDay=getEffectiveDay(pt);
        const st={'PREOP':'PREOP','POSTOP':'POSTOP '+effDay,'MEDTED':'MED TED '+effDay,'YBU':'YBÜ'}[pt.status||'']||pt.status;
        txt+=`• Oda ${room.label}: ${pt.name||''}${pt.age?', '+pt.age:''} [${st}] Dr:${pt.dr||'?'}\n`;
        txt+=`  ${pt.tani||''}\n`;
        if(pt.hasta_notu)txt+=`  📌 ${pt.hasta_notu}\n`;
      });
    }
    txt+=`\nDiğer Hastalar (${diger.length})\n`;
    diger.forEach(({room,pt})=>{
      const effDay=getEffectiveDay(pt);
      const st={'PREOP':'PREOP','POSTOP':'POSTOP '+effDay,'MEDTED':'MED TED '+effDay,'YBU':'YBÜ'}[pt.status||'']||pt.status;
      txt+=`• Oda ${room.label}: ${pt.name||''}${pt.age?', '+pt.age:''} [${st}] Dr:${pt.dr||'?'} — ${pt.tani||''}\n`;
      if(pt.hasta_notu)txt+=`  📌 ${pt.hasta_notu}\n`;
    });
  }

  // ── POSTOP ────────────────────────────────────────────────────
  if(!S.po)S.po={};
  const poPts=[];
  BASE.forEach((d,di)=>{
    getPts(di).forEach((p,pi)=>{
      if(!isPostopToday(di,pi))return;
      const key=getPoKey(di,pi);
      const pos=S.po[key]||{};
      if(!pos.discharged) poPts.push({p,poDay:getPostopDay(di),pos});
    });
  });
  if(poPts.length){
    txt+=`\n🔬 POSTOP TAKIP (${poPts.length} hasta)\n`;
    poPts.sort((a,b)=>a.poDay-b.poDay).forEach(({p,poDay,pos})=>{
      txt+=`• ${p.name||''}${p.age?', '+p.age:''} — Postop ${poDay}. gün — ${p.op||''}\n`;
      if(p.hbsag)txt+=`  ⚠️ HBsAg+\n`;
      if(pos.note)txt+=`  Not: ${pos.note}\n`;
    });
  }

  txt+=`\n${'─'.repeat(40)}\nDevir eden: ___________\n`;

  document.getElementById('devir-txt').value=txt;
  openOv('devir-ov');
}

async function kbbLoadKonsensus(){
  if(Object.keys(KONSENSUS_PROTOKOL).length)return;
  try{
    const r=await fetch('./data/konsensus.json?v='+(window.KBB_VER||''));
    if(r.ok)Object.assign(KONSENSUS_PROTOKOL,await r.json());
  }catch(e){console.warn('Konsensus yüklenemedi',e);}
}
async function startApp(){
  kbbLoadKonsensus();
  await initFb();
  window.dispatchEvent(new CustomEvent('kbb:ready'));
}

// ── Asistan Listesi ────────────────────────────────────────────


var MONTHS=["Ocak","Subat","Mart","Nisan","Mayis","Haziran","Temmuz","Agustos","Eylul","Ekim","Kasim","Aralik"];
var MONTHS_TR=["Ocak","\u015eubat","Mart","Nisan","May\u0131s","Haziran","Temmuz","A\u011fustos","Eyl\u00fcl","Ekim","Kas\u0131m","Aral\u0131k"];
var GRPLBL={ameliyat:"Ameliyathane",poliklinik:"Poliklinik",servis:"Servis",lokal:"Lokal",nobet:"N\u00f6bet ertesi"};
var GRPDOT={ameliyat:"da",poliklinik:"dp",servis:"ds",lokal:"dl",nobet:"dn"};
var state={};var ASI_curIdx=0,ASI_curTab="atama",ASI_moveTarget=null;

// ── ASI Firebase kalıcılık ────────────────────────────────────
var _asiSaveTimer=null;
function ASI_saveState(tarih){
  var el=document.getElementById('asi-sync');
  if(el){el.textContent='💾 Kaydediliyor...';el.style.color='#888';}
  clearTimeout(_asiSaveTimer);
  _asiSaveTimer=setTimeout(async function(){
    try{
      var s=state[tarih];if(!s)return;
      await fbPut('asi_state/'+tarih,s);
      var el2=document.getElementById('asi-sync');
      if(el2){el2.textContent='✓ Kaydedildi';el2.style.color='#16a34a';setTimeout(function(){if(el2)el2.textContent='';},2000);}
    }catch(e){
      var el2=document.getElementById('asi-sync');
      if(el2){el2.textContent='⚠️ Kayıt hatası';el2.style.color='#dc2626';}
    }
  },800);
}
async function ASI_loadState(tarih){
  try{
    var saved=await fbGet('asi_state/'+tarih);
    if(saved&&typeof saved==='object'&&Object.keys(saved).length>0){
      state[tarih]=saved;
      if(DATA[ASI_curIdx].tarih===tarih)ASI_renderBody();
    }
  }catch(e){console.warn('ASI yükleme hatası',e);}
}


function kidemIdx(n){var i=KIDEM.indexOf(n);return i<0?999:i}

function kidemSirala(arr){return arr.slice().sort(function(a,b){return kidemIdx(a)-kidemIdx(b)})}

function fmtDate(t,g){var d=new Date(t+"T00:00:00");return d.getDate()+" "+MONTHS_TR[d.getMonth()]+" "+d.getFullYear()+" \u2014 "+g}

function fmtShort(t){var d=new Date(t+"T00:00:00");return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear()}


function initDay(idx){
  var d=DATA[idx];
  if(!d)return;
  if(state[d.tarih])return;
  var s={};
  var ne=d.nobet_ertesi||[];
  var ns=new Set(ne);
  ne.forEach(function(n){s[n]={grup:"nobet",hoca:"",pol:""}});
  (d.ameliyat||[]).forEach(function(n){if(!ns.has(n))s[n]={grup:"ameliyat",hoca:"",pol:""}});
  if(d.gozlemci&&!ns.has(d.gozlemci))s[d.gozlemci]={grup:"ameliyat",hoca:"",pol:"(gözlemci)"};
  (d.poliklinik||[]).forEach(function(n){if(!ns.has(n))s[n]={grup:"poliklinik",hoca:"",pol:""}});
  (d.servis||[]).forEach(function(n){if(!ns.has(n))s[n]={grup:"servis",hoca:"",pol:""}});
  (d.lokal||[]).forEach(function(n){if(!ns.has(n))s[n]={grup:"lokal",hoca:"",pol:""}});
  if(d.rotasyon_anestezi)d.rotasyon_anestezi.forEach(function(n){s[n]={grup:"rotasyon",hoca:"",pol:"ANESTEZİ"}});
  if(d.rotasyon_acil)d.rotasyon_acil.forEach(function(n){s[n]={grup:"rotasyon",hoca:"",pol:"ACİL"}});
  if(d.rotasyon_beyincerrahi)d.rotasyon_beyincerrahi.forEach(function(n){s[n]={grup:"rotasyon",hoca:"",pol:"BEYİN CERRAHİSİ"}});
  if(d.rotasyon_plastik)d.rotasyon_plastik.forEach(function(n){s[n]={grup:"rotasyon",hoca:"",pol:"PLASTİK CERRAHİ"}});
  if(d.izinli)d.izinli.forEach(function(n){if(!s[n])s[n]={grup:"nobet",hoca:"",pol:"",izinli:true}});
  state[d.tarih]=s;
}

function getGroups(tarih){
  var s=state[tarih];if(!s)return{ameliyat:[],poliklinik:[],servis:[],lokal:[],nobet:[],nobetci:[],diger:[]};
  var g={ameliyat:[],poliklinik:[],servis:[],lokal:[],nobet:[],nobetci:[],diger:[]};
  Object.keys(s).forEach(function(n){var v=s[n];if(g[v.grup])g[v.grup].push(n)});
  Object.keys(g).forEach(function(k){g[k]=kidemSirala(g[k])});
  return g;
}

function getAll(tarih){return state[tarih]?kidemSirala(Object.keys(state[tarih])):[];}

function getPolOpts(tarih,h){
  if(!h)return[];
  if(h==="MUDAHALE")return["Müdahale"];
  if(h==="HASTA_ARAMA")return["Hasta Arama"];
  var p=HOCA_PRG[tarih];
  if(!p||!p[h])return[];
  var raw=p[h].filter(function(g){return g!=="Lokal"&&g!=="lokal"});
  var ekTot=raw.filter(function(x){return x.indexOf("Ek Pol")>=0}).length;
  var ekN=0;
  return raw.map(function(g){
    if(g.indexOf("Ek Pol")>=0){ekN++;return ekTot===1?g.replace("Ek Pol","Ek"):g.replace("Ek Pol","Ek-"+ekN)}
    return g;
  });
}

function getHocaOpts(tarih){
  var prg=HOCA_PRG[tarih]||{};
  var DISARI=new Set(["Ameliyat","Yıllık İzin","kongre"]);
  var h=Object.keys(prg).filter(function(kod){
    // En az bir görevi pol/lokal/icap/sk tipindeyse listele
    return prg[kod].some(function(g){return !DISARI.has(g);});
  });
  h.push("MUDAHALE");h.push("HASTA_ARAMA");
  return h;
}

function calcStats(tarih){
  var s=state[tarih];if(!s)return{ameli:0,goz:0,pol:0,servis:0,nobet:0,lokal:0,rot:0};
  var ameli=0,goz=0,pol=0,servis=0,nobet=0,lokal=0,rot=0;
  Object.keys(s).forEach(function(n){
    var v=s[n];
    if(v.grup==="ameliyat"){if(v.pol==="(g\u00f6zlemci)")goz++;else ameli++;}
    else if(v.grup==="poliklinik")pol++;
    else if(v.grup==="servis")servis++;
    else if(v.grup==="nobet")nobet++;
    else if(v.grup==="lokal")lokal++;
    else if(v.grup==="nobetci")nobet++;
    else if(v.grup==="diger")nobet++;
    else if(v.grup==="rotasyon")rot++;
  });
  return{ameli:ameli,goz:goz,pol:pol,servis:servis,nobet:nobet,lokal:lokal,rot:rot};
}

function buildHocaOzet(tarih){
  var prg=HOCA_PRG[tarih]||{},lines=[];
  Object.keys(prg).forEach(function(kod){
    var gorevler=prg[kod];
    var polN=gorevler.filter(function(x){return x.indexOf("Pol")>=0}).length;
    var icap=gorevler.indexOf("\u0130cap")>=0,sk=gorevler.indexOf("SK")>=0;
    var parts=[];
    if(polN>0)parts.push(polN===1?"1 pol":polN+" pol");
    if(icap)parts.push("icap");if(sk)parts.push("SK");
    var soyad=(HOCA_ADLAR[kod]||kod).split(" ").pop();
    if(parts.length)lines.push(kod+" ("+soyad+"): "+parts.join(", "));
  });
  return lines;
}

function gorevStr(n,tarih){
  var info=state[tarih][n],g=info.grup;
  if(info.izinli)return"İzinli";
  if(g==="ameliyat")return info.pol==="(gözlemci)"?"ameliyathane(gözlemci)":"ameliyathane";
  if(g==="poliklinik"){
    if(info.hoca==="MUDAHALE")return"Pol(müdahale)";
    if(info.hoca==="HASTA_ARAMA")return"hasta arama";
    if(info.hoca&&info.pol){
      const isEk=info.pol.toLowerCase().includes("ek");
      return isEk?"Pol("+info.hoca+") - Ek":"Pol("+info.hoca+")";
    }
    if(info.hoca)return"Pol("+info.hoca+")";
    return"Pol(?)";
  }
  if(g==="servis")return"servis";
  if(g==="lokal")return"lokal";
  if(g==="nobet")return"nöbet ertesi";
  if(g==="nobetci")return"nöbetçi";
  if(g==="diger")return"?";
  if(g==="rotasyon")return info.pol+" rotasyonu";
  return"";
}

function isHS(d){return d.ameliyat.length===0&&d.poliklinik.length===0&&d.nobetci&&d.nobetci.length>0}

function isTatil(d){return d.ameliyat.length===0&&d.poliklinik.length===0&&(!d.nobetci||d.nobetci.length===0)&&d.nobet_ertesi.length===0}


function chDay(dir){curIdx=Math.max(0,Math.min(DATA.length-1,curIdx+dir));initDay(curIdx);render()}

function setTab(t,el){
  curTab=t;
  document.querySelectorAll(".tab").forEach(function(b){b.classList.remove("active")});
  el.classList.add("active");
  document.getElementById("tab-atama").style.display=t==="atama"?"":"none";
  document.getElementById("tab-liste").style.display=t==="liste"?"":"none";
  render();
}

function render(){
  var d=DATA[curIdx];
  document.getElementById("dlbl").textContent=fmtDate(d.tarih,d.gun);
  if(curTab==="atama")renderAtama();else renderListe();
}

function renderAtama(){
  var d=DATA[curIdx],s=state[d.tarih];
  if(isTatil(d)){document.getElementById("tab-atama").innerHTML="<div class='tatil'>Tatil</div>";return}
  if(isHS(d)){
    var ne=kidemSirala(d.nobet_ertesi),nb=kidemSirala(d.nobetci),h="";
    if(ne.length){
      h+="<div class='grp'><div class='grp-head'><span class='dot dn'></span>N\u00f6bet ertesi ("+ne.length+")</div>";
      ne.forEach(function(n){h+="<div class='prow'><span class='pname'>"+n+"</span><span style='font-size:11px;color:#888'>n\u00f6bet ertesi</span></div>"});
      h+="</div>";
    }
    h+="<div class='grp'><div class='grp-head'><span class='dot da'></span>Bug\u00fcnk\u00fc n\u00f6bet\u00e7iler ("+nb.length+")</div>";
    nb.forEach(function(n){h+="<div class='prow'><span class='pname'>"+n+"</span><span style='font-size:11px;color:#2563eb'>n\u00f6bet\u00e7i</span></div>"});
    h+="</div>";
    document.getElementById("tab-atama").innerHTML=h;return;
  }
  var hocaOpts=getHocaOpts(d.tarih),g=getGroups(d.tarih);
  var ozet=buildHocaOzet(d.tarih),toplam=Object.keys(s).length,h="";
  if(ozet.length){
    h+="<div class='hozet'><div class='hozet-title'>Hoca program\u0131</div>";
    ozet.forEach(function(l){h+="<div class='hozet-line'>"+l+"</div>"});
    h+="</div>";
  } else {
    h+="<div class='hozet'><div class='hozet-title'>Hoca program\u0131</div><div class='hozet-line' style='color:#bbb;font-style:italic'>Program henüz girilmedi</div></div>";
  }
  h+="<div style='font-size:11px;color:#888;margin-bottom:12px'>Toplam: <b style='color:#1a1a1a'>"+toplam+" ki\u015fi</b></div>";
  ["ameliyat","poliklinik","servis","lokal","nobet"].forEach(function(grp){
    var list=g[grp];if(!list.length)return;
    h+="<div class='grp'><div class='grp-head'><span class='dot "+GRPDOT[grp]+"'></span>"+GRPLBL[grp]+" ("+list.length+")</div>";
    list.forEach(function(n){
      var info=s[n],isGoz=info.pol==="(g\u00f6zlemci)",isPol=grp==="poliklinik";
      var selH="",selP="";
      if(isPol&&!isGoz){
        var hOpts="<option value=''>-- Hoca --</option>";
        hocaOpts.forEach(function(k){
          var lbl=k==="MUDAHALE"?"M\u00fcdahale":k==="HASTA_ARAMA"?"Hasta Arama":(k+" - "+(HOCA_ADLAR[k]||k));
          hOpts+="<option value='"+k+"'"+(info.hoca===k?" selected":"")+">"+lbl+"</option>";
        });
        selH="<select class='sel-hoca' onchange=\"setHoca('"+d.tarih+"','"+n+"',this.value)\">"+hOpts+"</select>";
        var pl=info.hoca?getPolOpts(d.tarih,info.hoca):[];
        var pOpts="<option value=''>-- Pol --</option>";
        pl.forEach(function(p){pOpts+="<option value='"+p+"'"+(info.pol===p?" selected":"")+">"+p+"</option>"});
        selP="<select class='sel-pol' onchange=\"setPol('"+d.tarih+"','"+n+"',this.value)\""+(info.hoca?"":" disabled")+">"+pOpts+"</select>";
      }
      var gozLbl=isGoz?"<span style='font-size:11px;color:#888;margin-left:4px'>(g\u00f6zlemci)</span>":"";
      h+="<div class='prow'><span class='pname'>"+n+"</span>"+gozLbl+selH+selP;
      h+="<button class='mbtn' onclick=\"openMove('"+d.tarih+"','"+n+"')\">Ta\u015f\u0131 \u25be</button></div>";
    });
    h+="</div>";
  });
  document.getElementById("tab-atama").innerHTML=h;
}

function setHoca(tarih,isim,hoca){
  state[tarih][isim].hoca=hoca;
  state[tarih][isim].pol=hoca==="MUDAHALE"?"M\u00fcdahale":hoca==="HASTA_ARAMA"?"Hasta Arama":"";
  renderAtama();
}

function setPol(tarih,isim,pol){state[tarih][isim].pol=pol}

function doMove(yg){
  if(!moveTarget)return;
  var tarih=moveTarget.tarih,isim=moveTarget.isim;
  state[tarih][isim].grup=yg;
  if(yg!=="poliklinik"){state[tarih][isim].hoca="";state[tarih][isim].pol=""}
  closeModal();render();
}

function closeModal(){document.getElementById("modal").style.display="none";moveTarget=null}

function kopyala(){
  var d=DATA[curIdx],lines=[fmtShort(d.tarih)];
  if(isHS(d)){
    var ne=kidemSirala(d.nobet_ertesi),nb=kidemSirala(d.nobetci);
    lines.push("");lines.push("N\u00f6bet ertesi:");
    ne.forEach(function(n,i){lines.push((i+1)+". "+n+": n\u00f6bet ertesi")});
    lines.push("");lines.push("Bug\u00fcnk\u00fc n\u00f6bet\u00e7iler:");
    nb.forEach(function(n,i){lines.push((i+1)+". "+n+": n\u00f6bet\u00e7i")});
  } else {
    var ozet=buildHocaOzet(d.tarih);
    if(ozet.length){lines.push("");lines.push("[ HOCA PROGRAMI ]");ozet.forEach(function(l){lines.push(l)});lines.push("")}
    var liste=getAll(d.tarih);
    liste.forEach(function(n,i){lines.push((i+1)+". "+n+": "+gorevStr(n,d.tarih))});
    var st=calcStats(d.tarih);
    lines.push("");
    lines.push("Ameliyathanede g\u00f6revli asistan say\u0131s\u0131: "+(st.ameli+st.goz));
    lines.push("Poliklinikte g\u00f6revli asistan say\u0131s\u0131: "+st.pol);
    lines.push("Serviste g\u00f6revli asistan say\u0131s\u0131: "+st.servis);
    lines.push("Aktif g\u00f6revli olmayan asistan say\u0131s\u0131: "+st.nobet);
    lines.push("Günübirlik Ameliyathanedeki Asistan Sayısı: "+st.lokal);
    var acilRot=(d.rotasyon_acil||[]).length;var anestRot=(d.rotasyon_anestezi||[]).length;var beynRot=(d.rotasyon_beyincerrahi||[]).length;var plastikRot=(d.rotasyon_plastik||[]).length;
    if(acilRot)lines.push("Acil rotasyonundaki asistan sayısı: "+acilRot);
    if(anestRot)lines.push("Anestezi rotasyonundaki asistan sayısı: "+anestRot);
    if(beynRot)lines.push("Beyin Cerrahisi rotasyonundaki asistan sayısı: "+beynRot);
    if(plastikRot)lines.push("Plastik Cerrahisi rotasyonundaki asistan sayısı: "+plastikRot);
  }
  var metin=lines.join("\n"),btn=document.getElementById("kopya-btn");
  navigator.clipboard.writeText(metin).then(function(){btn.textContent="\u2713 Kopya";setTimeout(function(){btn.textContent="Kopyala"},2000)}).catch(function(){var ta=document.createElement("textarea");ta.value=metin;document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);btn.textContent="\u2713 Kopya";setTimeout(function(){btn.textContent="Kopyala"},2000)});
}

function renderListe(){
  var d=DATA[curIdx];
  if(isTatil(d)){document.getElementById("tab-liste").innerHTML="<div class='tatil'>Tatil</div>";return}
  var h="<div class='abar'><button class='btn btn-p' onclick='window.print()'>Yazdir</button><button class='btn btn-c' id='kopya-btn' onclick='kopyala()'>Kopyala</button>";
  if(isHS(d)){
    var ne=kidemSirala(d.nobet_ertesi),nb=kidemSirala(d.nobetci);
    h+="</div><div class='grp-head'><span class='dot dn'></span>N\u00f6bet ertesi</div>";
    ne.forEach(function(n,i){h+="<div class='litem'><span class='lnum'>"+(i+1)+".</span><span class='lname'>"+n+"</span><span class='lgorev'>: n\u00f6bet ertesi</span></div>"});
    h+="<div class='grp-head' style='margin-top:12px'><span class='dot da'></span>Bug\u00fcnk\u00fc N\u00f6bet\u00e7iler</div>";
    nb.forEach(function(n,i){h+="<div class='litem'><span class='lnum'>"+(i+1)+".</span><span class='lname'>"+n+"</span><span class='lgorev'>: n\u00f6bet\u00e7i</span></div>"});
  } else {
    var liste=getAll(d.tarih);
    h+="<span class='sayac'>"+liste.length+" ki\u015fi</span></div>";
    var ozet=buildHocaOzet(d.tarih);
    if(ozet.length){h+="<div class='hozet'><div class='hozet-title'>Hoca Program\u0131</div>";ozet.forEach(function(l){h+="<div class='hozet-line'>"+l+"</div>"});h+="</div>"}
    else{h+="<div class='hozet'><div class='hozet-title'>Hoca Program\u0131</div><div class='hozet-line' style='color:#bbb;font-style:italic'>Program henüz girilmedi</div></div>"}
    liste.forEach(function(n,i){h+="<div class='litem'><span class='lnum'>"+(i+1)+".</span><span class='lname'>"+n+"</span><span class='lgorev'>: "+gorevStr(n,d.tarih)+"</span></div>"});
    var st=calcStats(d.tarih);
    h+="<div class='stats-block'><div class='stats-title'>Özet</div>";
    h+="<div class='stats-line'>Ameliyathanede görevli asistan sayısı: <b>"+(st.ameli+st.goz)+"</b></div>";
    h+="<div class='stats-line'>Poliklinikte görevli asistan sayısı: <b>"+st.pol+"</b></div>";
    h+="<div class='stats-line'>Serviste görevli asistan sayısı: <b>"+st.servis+"</b></div>";
    h+="<div class='stats-line'>Aktif görevli olmayan asistan sayısı: <b>"+st.nobet+"</b></div>";
    h+="<div class='stats-line'>Günübirlik Ameliyathanedeki Asistan Sayısı: <b>"+st.lokal+"</b></div>";
    var acilRot=(d.rotasyon_acil||[]).length;var anestRot=(d.rotasyon_anestezi||[]).length;var beynRot=(d.rotasyon_beyincerrahi||[]).length;var plastikRot=(d.rotasyon_plastik||[]).length;
    if(acilRot)h+="<div class='stats-line'>Acil rotasyonundaki asistan sayısı: <b>"+acilRot+"</b></div>";
    if(anestRot)h+="<div class='stats-line'>Anestezi rotasyonundaki asistan sayısı: <b>"+anestRot+"</b></div>";
    if(beynRot)h+="<div class='stats-line'>Beyin Cerrahisi rotasyonundaki asistan sayısı: <b>"+beynRot+"</b></div>";
    if(plastikRot)h+="<div class='stats-line'>Plastik Cerrahisi rotasyonundaki asistan sayısı: <b>"+plastikRot+"</b></div>";
    h+="</div>";
  }
  document.getElementById("tab-liste").innerHTML=h;
}

function getToday(){var t=new Date().toISOString().slice(0,10);var i=DATA.findIndex(function(d){return d.tarih===t});return i>=0?i:Math.max(0,DATA.length-1)}




function renderAsistan(){
  // Auto-set to today on first render
  if(ASI_curIdx===0){var td=getToday();if(td>=0){ASI_curIdx=td;initDay(ASI_curIdx);}}
  const el=document.getElementById('day-asistan');
  if(!el)return;
  if(!state[DATA[ASI_curIdx].tarih]) initDay(ASI_curIdx);
  el.innerHTML=`
  <div style="padding:.75rem 1rem 1rem">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      <div>
        <div style="font-size:15px;font-weight:600">Günlük Asistan Listesi</div>
        <div id="asi-ay-lbl" style="font-size:11px;color:#888;margin-top:2px">Asistan Listesi</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <button onclick="ASI_chDay(-1)" style="width:30px;height:30px;border-radius:8px;border:0.5px solid #ddd;background:#fff;cursor:pointer;font-size:14px">←</button>
        <span id="asi-dlbl" style="font-size:12px;font-weight:600;min-width:160px;text-align:center"></span>
        <button onclick="ASI_chDay(1)" style="width:30px;height:30px;border-radius:8px;border:0.5px solid #ddd;background:#fff;cursor:pointer;font-size:14px">→</button>
      </div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:0.5px solid #e0e0d8;margin-bottom:12px">
      <div style="display:flex">
        <button id="asi-tab-atama" onclick="ASI_setTab('atama')" style="padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;font-weight:500;border-bottom:2px solid #1a1a18;color:#1a1a18">Pol Ataması</button>
        <button id="asi-tab-liste" onclick="ASI_setTab('liste')" style="padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;color:#888;border-bottom:2px solid transparent">Günlük Liste</button>
      </div>
      <span id="asi-sync" style="font-size:10px;color:#888;padding-right:4px"></span>
    </div>
    <div id="asi-body"></div>
  </div>`;
  ASI_updateDlbl();
  ASI_renderBody();
  ASI_loadState(DATA[ASI_curIdx].tarih);
}


function ASI_updateDlbl(){
  const d=DATA[ASI_curIdx];
  const el=document.getElementById('asi-dlbl');
  if(!el)return;
  const MONTHS=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const dt=new Date(d.tarih+"T00:00:00");
  el.textContent=dt.getDate()+" "+MONTHS[dt.getMonth()]+" — "+d.gun;
  const ayEl=document.getElementById('asi-ay-lbl');
  if(ayEl)ayEl.textContent=MONTHS[dt.getMonth()]+" "+dt.getFullYear();
}


function ASI_chDay(dir){
  ASI_curIdx=Math.max(0,Math.min(DATA.length-1,ASI_curIdx+dir));
  initDay(ASI_curIdx);
  ASI_updateDlbl();
  ASI_renderBody();
  ASI_loadState(DATA[ASI_curIdx].tarih);
}


function ASI_setTab(t){
  ASI_curTab=t;
  const ta=document.getElementById('asi-tab-atama');
  const tl=document.getElementById('asi-tab-liste');
  if(!ta||!tl)return;
  if(t==='atama'){
    ta.style.cssText='padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;font-weight:500;border-bottom:2px solid #1a1a18;color:#1a1a18';
    tl.style.cssText='padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;color:#888;border-bottom:2px solid transparent';
  } else {
    tl.style.cssText='padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;font-weight:500;border-bottom:2px solid #1a1a18;color:#1a1a18';
    ta.style.cssText='padding:8px 16px;font-size:12px;cursor:pointer;border:none;background:none;color:#888;border-bottom:2px solid transparent';
  }
  ASI_renderBody();
}


function ASI_renderBody(){
  const el=document.getElementById('asi-body');
  if(!el)return;
  if(ASI_curTab==='atama') el.innerHTML=ASI_buildAtama();
  else el.innerHTML=ASI_buildListe();
}


function ASI_buildAtama(){
  const d=DATA[ASI_curIdx];
  const s=state[d.tarih];
  if(!s)return'<div style="text-align:center;padding:2rem;color:#888">Yükleniyor...</div>';
  if(isHS(d)){return ASI_buildHS(d,'atama')}
  if(isTatil(d)){return "<div style='text-align:center;padding:2rem;color:#888'>Tatil</div>"}
  const hocaOpts=getHocaOpts(d.tarih);
  const g=getGroups_asi(d.tarih);
  const ozet=buildHocaOzet(d.tarih);
  const toplam=Object.keys(s).length;
  let h='';
  h+="<div style='background:#f9f9f6;border-radius:10px;padding:10px 14px;margin-bottom:14px;border:0.5px solid #e8e8e0'>";
  h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px'>Hoca programı</div>";
  if(ozet.length){ozet.forEach(l=>{h+="<div style='font-size:12px;color:#444;padding:1px 0'>"+l+"</div>"});}
  else{h+="<div style='font-size:12px;color:#bbb;font-style:italic;padding:1px 0'>Program henüz girilmedi</div>";}
  h+="</div>";
  h+="<div style='font-size:11px;color:#888;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between'>"+
     "<span>Toplam: <b style='color:#1a1a1a'>"+toplam+" kişi</b></span>"+
     "<button onclick=\"openHocaPrgEdit('"+d.tarih+"')\" style='font-size:11px;padding:4px 10px;border-radius:7px;border:.5px solid #ddd;background:#fff;cursor:pointer;color:#555'>✏️ Hoca Programı</button>"+
     "</div>";
  const GRPLBL={ameliyat:"Ameliyathane",poliklinik:"Poliklinik",servis:"Servis",lokal:"Lokal",nobet:"Nöbet ertesi"};
  const GRPDOT={ameliyat:"#2563eb",poliklinik:"#16a34a",servis:"#d97706",lokal:"#7c3aed",nobet:"#dc2626"};
  ["ameliyat","poliklinik","servis","lokal","nobet"].forEach(grp=>{
    const list=g[grp];if(!list.length)return;
    h+="<div style='margin-bottom:1rem'>";
    h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.08em;padding:5px 0;border-bottom:0.5px solid #eee;margin-bottom:6px;display:flex;align-items:center;gap:6px'>";
    h+="<span style='width:7px;height:7px;border-radius:50%;flex-shrink:0;display:inline-block;background:"+GRPDOT[grp]+"'></span>"+GRPLBL[grp]+" ("+list.length+")</div>";
    list.forEach(n=>{
      const info=s[n];
      const isGoz=info.pol==="(gözlemci)";
      const isPol=grp==="poliklinik";
      let selH="",selP="";
      if(isPol&&!isGoz){
        let hOpts="<option value=''>— Hoca —</option>";
        hocaOpts.forEach(k=>{
          const lbl=k==="MUDAHALE"?"Müdahale":k==="HASTA_ARAMA"?"Hasta Arama":(k+" — "+(HOCA_ADLAR[k]||k));
          hOpts+="<option value='"+k+"'"+(info.hoca===k?" selected":"")+">"+lbl+"</option>";
        });
        selH='<select style="font-size:12px;padding:4px 6px;border:0.5px solid #ddd;border-radius:6px;background:#fff;max-width:160px" onchange="ASI_setHoca(\'' + d.tarih + '\',\''+n+'\',this.value)">' + hOpts + '</select>';
        const pl=info.hoca?getPolOpts(d.tarih,info.hoca):[];
        let pOpts="<option value=''>— Pol —</option>";
        pl.forEach(p=>{pOpts+="<option value='"+p+"'"+(info.pol===p?" selected":"")+">"+p+"</option>"});
        selP='<select style="font-size:12px;padding:4px 6px;border:0.5px solid #ddd;border-radius:6px;background:#fff;max-width:130px" onchange="ASI_setPol(\'' + d.tarih + '\',\''+n+'\',this.value)"'+(info.hoca?'':' disabled')+'>' + pOpts + '</select>';
      }
      const gozLbl=isGoz?"<span style='font-size:11px;color:#888;margin-left:4px'>(gözlemci)</span>":"";
      const izinli=info.izinli||false;
      h+="<div style='display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;margin-bottom:3px;border:0.5px solid "+(izinli?'#fcd34d':'#eee')+";background:"+(izinli?'#fffbeb':'#fafaf8')+";flex-wrap:wrap;opacity:"+(izinli?.6:1)+"'>";
      h+="<span style='font-size:13px;font-weight:500;flex:1;min-width:130px"+(izinli?";text-decoration:line-through;color:#aaa":"")+"'>"+n+"</span>";
      h+=gozLbl+selH+selP;
      h+='<button style="font-size:11px;padding:3px 8px;border-radius:99px;border:0.5px solid #ddd;background:#fff;color:#888;cursor:pointer" onclick="ASI_openMove(\'' + d.tarih + '\',\''+n+'\')">' + 'Taşı ▾</button>';
      h+='<button style="font-size:10px;padding:3px 8px;border-radius:99px;border:0.5px solid '+(izinli?'#f59e0b':'#ddd')+';background:'+(izinli?'#fef3c7':'#fff')+';color:'+(izinli?'#92400e':'#aaa')+';cursor:pointer" onclick="ASI_toggleIzin(\'' + d.tarih + '\',\''+n+'\')">'+(izinli?'✓ İzinli':'İzin')+'</button>';
      h+="</div>";
    });
    h+="</div>";
  });
  // Rotasyon bölümü
  if(g.rotasyon&&g.rotasyon.length){
    const byType={};
    g.rotasyon.forEach(n=>{const t=s[n].pol;if(!byType[t])byType[t]=[];byType[t].push(n)});
    const ROTCLR={"ANESTEZİ":"#0891b2","ACİL":"#dc2626","BEYİN CERRAHİSİ":"#7c3aed","PLASTİK CERRAHİ":"#db2777"};
    const ROTBG={"ANESTEZİ":"#e0f2f1","ACİL":"#fee2e2","BEYİN CERRAHİSİ":"#ede9fe","PLASTİK CERRAHİ":"#fce7f3"};
    h+="<div style='margin-bottom:1rem;margin-top:4px'>";
    h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.08em;padding:5px 0;border-bottom:0.5px solid #eee;margin-bottom:6px'>Rotasyon ("+g.rotasyon.length+")</div>";
    Object.keys(byType).sort().forEach(tip=>{
      byType[tip].forEach(n=>{
        h+="<div style='display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;margin-bottom:3px;border:0.5px solid #ddd;background:#fafaf8;opacity:.75'>";
        h+="<span style='font-size:13px;font-weight:500;flex:1'>"+n+"</span>";
        h+="<span style='font-size:10px;padding:2px 8px;border-radius:99px;font-weight:600;background:"+(ROTBG[tip]||"#f0f0ee")+";color:"+(ROTCLR[tip]||"#888")+"'>"+tip+"</span></div>";
      });
    });
    h+="</div>";
  }
  // Özet
  const _st=calcStats(d.tarih);
  const _acilRot=(d.rotasyon_acil||[]).length;
  const _anestRot=(d.rotasyon_anestezi||[]).length;
  const _beynRot=(d.rotasyon_beyincerrahi||[]).length;
  const _plastikRot=(d.rotasyon_plastik||[]).length;
  h+="<div style='margin-top:14px;padding-top:12px;border-top:1px dashed #ddd'>";
  h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px'>Özet</div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Ameliyathanede görevli asistan sayısı: <b>"+(_st.ameli+_st.goz)+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Poliklinikte görevli asistan sayısı: <b>"+_st.pol+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Serviste görevli asistan sayısı: <b>"+_st.servis+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Aktif görevli olmayan asistan sayısı: <b>"+_st.nobet+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Günübirlik Ameliyathanedeki Asistan Sayısı: <b>"+_st.lokal+"</b></div>";
  if(_acilRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Acil rotasyonundaki asistan sayısı: <b>"+_acilRot+"</b></div>";
  if(_anestRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Anestezi rotasyonundaki asistan sayısı: <b>"+_anestRot+"</b></div>";
  if(_beynRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Beyin Cerrahisi rotasyonundaki asistan sayısı: <b>"+_beynRot+"</b></div>";
  if(_plastikRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Plastik Cerrahisi rotasyonundaki asistan sayısı: <b>"+_plastikRot+"</b></div>";
  h+="</div>";
  return h;
}


function ASI_buildListe(){
  const d=DATA[ASI_curIdx];
  if(isTatil(d))return"<div style='text-align:center;padding:2rem;color:#888'>Tatil</div>";
  if(isHS(d)){return ASI_buildHS(d,'liste')}
  const liste=getAll(d.tarih);
  const st=calcStats(d.tarih);
  const ozet=buildHocaOzet(d.tarih);
  let h="<div style='display:flex;gap:8px;margin-bottom:1rem;flex-wrap:wrap;align-items:center'>";
  h+="<button onclick='window.print()' style='font-size:12px;padding:7px 16px;border-radius:8px;border:0.5px solid #ddd;background:#1a1a18;color:#fff;cursor:pointer;font-weight:500'>Yazdır</button>";
  h+="<button id='asi-kopya-btn' onclick='ASI_kopyala()' style='font-size:12px;padding:7px 16px;border-radius:8px;border:0.5px solid #16a34a;background:#16a34a;color:#fff;cursor:pointer;font-weight:500'>Kopyala</button>";
  h+="<span style='font-size:11px;color:#888'>"+liste.length+" kişi</span></div>";
  h+="<div style='background:#f9f9f6;border-radius:10px;padding:10px 14px;margin-bottom:14px;border:0.5px solid #e8e8e0'>";
  h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px'>Hoca Programı</div>";
  if(ozet.length){ozet.forEach(l=>{h+="<div style='font-size:12px;color:#444;padding:1px 0'>"+l+"</div>"});}
  else{h+="<div style='font-size:12px;color:#bbb;font-style:italic;padding:1px 0'>Program henüz girilmedi</div>";}
  h+="</div>";
  liste.forEach((n,i)=>{
    h+="<div style='display:flex;align-items:baseline;gap:6px;padding:5px 0;border-bottom:0.5px solid #eee'>";
    h+="<span style='font-size:11px;color:#aaa;min-width:24px;text-align:right;flex-shrink:0'>"+(i+1)+".</span>";
    h+="<span style='font-weight:600;font-size:13px;flex:1'>"+n+"</span>";
    const gstr=gorevStr(n,d.tarih);const gcol=gstr==='?'?'#ddd':gstr==='nöbetçi'?'#dc2626':gstr==='nöbet ertesi'?'#f59e0b':gstr.includes('rotasyon')?'#0891b2':'#666';
    h+="<span style='font-size:12px;color:"+gcol+"'>: "+gstr+"</span></div>";
  });
  h+="<div style='margin-top:14px;padding-top:12px;border-top:1px dashed #ddd'>";
  h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px'>Özet</div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Ameliyathanede görevli asistan sayısı: <b>"+(st.ameli+st.goz)+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Poliklinikte görevli asistan sayısı: <b>"+st.pol+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Serviste görevli asistan sayısı: <b>"+st.servis+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Aktif görevli olmayan asistan sayısı: <b>"+st.nobet+"</b></div>";
  h+="<div style='font-size:12px;color:#444;padding:2px 0'>Günübirlik Ameliyathanedeki Asistan Sayısı: <b>"+st.lokal+"</b></div>";
  const acilRot=(d.rotasyon_acil||[]).length;
  const anestRot=(d.rotasyon_anestezi||[]).length;
  const beynRot=(d.rotasyon_beyincerrahi||[]).length;
  const plastikRot=(d.rotasyon_plastik||[]).length;
  if(acilRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Acil rotasyonundaki asistan sayısı: <b>"+acilRot+"</b></div>";
  if(anestRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Anestezi rotasyonundaki asistan sayısı: <b>"+anestRot+"</b></div>";
  if(beynRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Beyin Cerrahisi rotasyonundaki asistan sayısı: <b>"+beynRot+"</b></div>";
  if(plastikRot)h+="<div style='font-size:12px;color:#444;padding:2px 0'>Plastik Cerrahisi rotasyonundaki asistan sayısı: <b>"+plastikRot+"</b></div>";
  h+="</div>";
  return h;
}


function ASI_buildHS(d,mode){
  const ne=kidemSirala(d.nobet_ertesi),nb=kidemSirala(d.nobetci);
  let h='';
  if(mode==='atama'||mode==='liste'){
    if(mode==='liste'){
      h+="<div style='display:flex;gap:8px;margin-bottom:1rem'>";
      h+="<button id='asi-kopya-btn' onclick='ASI_kopyala()' style='font-size:12px;padding:7px 16px;border-radius:8px;background:#16a34a;color:#fff;border:none;cursor:pointer;font-weight:500'>Kopyala</button></div>";
    }
    h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;margin-bottom:6px'>Nöbet ertesi</div>";
    ne.forEach((n,i)=>{
      if(mode==='atama') h+="<div style='display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;margin-bottom:3px;border:0.5px solid #eee;background:#fafaf8'><span style='font-size:13px;font-weight:500;flex:1'>"+n+"</span><span style='font-size:11px;color:#888'>nöbet ertesi</span></div>";
      else h+="<div style='display:flex;gap:6px;padding:5px 0;border-bottom:0.5px solid #eee'><span style='font-size:11px;color:#aaa;min-width:24px;text-align:right'>"+(i+1)+".</span><span style='font-weight:600;font-size:13px;flex:1'>"+n+"</span><span style='font-size:12px;color:#666'>: nöbet ertesi</span></div>";
    });
    h+="<div style='font-size:10px;font-weight:600;color:#888;text-transform:uppercase;margin:12px 0 6px'>Bugünkü nöbetçiler</div>";
    nb.forEach((n,i)=>{
      if(mode==='atama') h+="<div style='display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;margin-bottom:3px;border:0.5px solid #eee;background:#fafaf8'><span style='font-size:13px;font-weight:500;flex:1'>"+n+"</span><span style='font-size:11px;color:#2563eb'>nöbetçi</span></div>";
      else h+="<div style='display:flex;gap:6px;padding:5px 0;border-bottom:0.5px solid #eee'><span style='font-size:11px;color:#aaa;min-width:24px;text-align:right'>"+(i+1)+".</span><span style='font-weight:600;font-size:13px;flex:1'>"+n+"</span><span style='font-size:12px;color:#666'>: nöbetçi</span></div>";
    });
  }
  return h;
}


function getGroups_asi(tarih){
  const s=state[tarih];
  const g={ameliyat:[],poliklinik:[],servis:[],lokal:[],nobet:[],rotasyon:[]};
  Object.keys(s).forEach(n=>{const v=s[n];if(g[v.grup])g[v.grup].push(n)});
  Object.keys(g).forEach(k=>{g[k]=kidemSirala(g[k])});
  return g;
}


const HOCA_GOREV_OPTS=["Pol","Ek Pol","SK","Lokal","İcap","Ameliyat","Yıllık İzin","kongre","Vertigo Pol","Vertigo Ek Pol","Tiroid Pol","Tiroid Ek Pol","Uyku Pol","Uyku PLK"];

function openHocaPrgEdit(tarih){
  const prg=HOCA_PRG[tarih]||{};
  const ov=document.createElement('div');
  ov.className='ov open';ov.id='hocaprg-ov';
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});

  const buildRows=()=>{
    const cur=HOCA_PRG[tarih]||{};
    let r='';
    Object.keys(HOCA_ADLAR).forEach(kod=>{
      const gorevler=cur[kod]||[];
      const soyad=(HOCA_ADLAR[kod]||kod).split(' ').pop();
      r+=`<tr>
        <td style="padding:6px 8px;font-size:12px;font-weight:600;white-space:nowrap">${kod}</td>
        <td style="padding:6px 8px;font-size:11px;color:#666;white-space:nowrap">${soyad}</td>
        <td style="padding:4px 8px">
          <div id="gorev-tags-${kod}" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px">
            ${gorevler.map((g,i)=>`<span style="display:inline-flex;align-items:center;gap:3px;background:#f0f0ee;border-radius:6px;padding:2px 8px;font-size:11px">
              ${g}<button onclick="removeGorev('${tarih}','${kod}',${i})" style="background:none;border:none;cursor:pointer;color:#aaa;font-size:13px;padding:0;line-height:1">×</button>
            </span>`).join('')}
          </div>
          <select onchange="addGorev('${tarih}','${kod}',this)" style="font-size:11px;padding:3px 6px;border:.5px solid #ddd;border-radius:6px;background:#fff;max-width:140px">
            <option value="">+ Görev ekle</option>
            ${HOCA_GOREV_OPTS.map(g=>`<option value="${g}">${g}</option>`).join('')}
          </select>
        </td>
      </tr>`;
    });
    return r;
  };

  ov.innerHTML=`<div class="modal" style="max-width:520px;width:95vw;max-height:88vh;overflow-y:auto">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="margin:0">Hoca Programı — ${tarih.split('-').reverse().join('/')}</h3>
      <span id="hocaprg-sync" style="font-size:10px;color:#888"></span>
    </div>
    <table id="hocaprg-table" style="width:100%;border-collapse:collapse">
      <thead><tr style="border-bottom:.5px solid #eee">
        <th style="padding:4px 8px;font-size:10px;color:#888;text-align:left;font-weight:500">Kod</th>
        <th style="padding:4px 8px;font-size:10px;color:#888;text-align:left;font-weight:500">Hoca</th>
        <th style="padding:4px 8px;font-size:10px;color:#888;text-align:left;font-weight:500">Görevler</th>
      </tr></thead>
      <tbody id="hocaprg-body">${buildRows()}</tbody>
    </table>
    <div style="display:flex;gap:8px;margin-top:14px">
      <button onclick="document.getElementById('hocaprg-ov').remove()" style="flex:1;padding:10px;border-radius:8px;border:.5px solid #ddd;background:#f5f5f3;color:#333;cursor:pointer">Kapat</button>
    </div>
  </div>`;

  // Store buildRows so mutations can refresh
  ov._tarih=tarih;
  ov._build=buildRows;
  document.body.appendChild(ov);
}

function addGorev(tarih,kod,sel){
  const val=sel.value;if(!val)return;
  if(!HOCA_PRG[tarih])HOCA_PRG[tarih]={};
  if(!HOCA_PRG[tarih][kod])HOCA_PRG[tarih][kod]=[];
  HOCA_PRG[tarih][kod].push(val);
  sel.value='';
  _refreshHocaPrgModal(tarih);
  _saveHocaPrg(tarih);
}

function removeGorev(tarih,kod,idx){
  if(!HOCA_PRG[tarih]||!HOCA_PRG[tarih][kod])return;
  HOCA_PRG[tarih][kod].splice(idx,1);
  if(HOCA_PRG[tarih][kod].length===0)delete HOCA_PRG[tarih][kod];
  _refreshHocaPrgModal(tarih);
  _saveHocaPrg(tarih);
}

function _refreshHocaPrgModal(tarih){
  const ov=document.getElementById('hocaprg-ov');
  if(!ov||ov._tarih!==tarih)return;
  document.getElementById('hocaprg-body').innerHTML=ov._build();
}

var _hocaSaveTimer=null;
function _saveHocaPrg(tarih){
  const sync=document.getElementById('hocaprg-sync');
  if(sync){sync.textContent='💾 Kaydediliyor...';sync.style.color='#888';}
  clearTimeout(_hocaSaveTimer);
  _hocaSaveTimer=setTimeout(async()=>{
    try{
      await fbPut('hoca_prg/'+tarih,HOCA_PRG[tarih]||{});
      const s=document.getElementById('hocaprg-sync');
      if(s){s.textContent='✓ Kaydedildi';s.style.color='#16a34a';setTimeout(()=>{if(s)s.textContent='';},2000);}
      // Yeniden render
      initDay(ASI_curIdx);ASI_renderBody();
    }catch(e){
      const s=document.getElementById('hocaprg-sync');
      if(s){s.textContent='⚠️ Hata';s.style.color='#dc2626';}
    }
  },600);
}

// Sayfa açılırken Firebase'den hoca_prg yükle
async function loadHocaPrg(){
  try{
    const saved=await fbGet('hoca_prg');
    if(saved&&typeof saved==='object'){
      Object.keys(saved).forEach(tarih=>{
        if(saved[tarih]&&Object.keys(saved[tarih]).length>0)
          HOCA_PRG[tarih]=saved[tarih];
      });
      if(typeof ASI_renderBody==='function')ASI_renderBody();
    }
  }catch(e){console.warn('hoca_prg yüklenemedi',e);}
}

function ASI_toggleIzin(tarih,isim){
  const s=state[tarih];
  s[isim].izinli=!s[isim].izinli;
  ASI_renderBody();
  ASI_saveState(tarih);
}

function ASI_setHoca(tarih,isim,hoca){
  const s=state[tarih];
  s[isim].hoca=hoca;
  s[isim].pol=hoca==="MUDAHALE"?"Müdahale":hoca==="HASTA_ARAMA"?"Hasta Arama":"";
  ASI_renderBody();
  ASI_saveState(tarih);
}

function ASI_setPol(tarih,isim,pol){
  const s=state[tarih];
  s[isim].pol=pol;
  ASI_saveState(tarih);
}


function ASI_openMove(tarih,isim){
  ASI_moveTarget={tarih:tarih,isim:isim};
  var s=state[tarih];
  var cur=s[isim].grup;
  var GRPLBL={ameliyat:"Ameliyathane",poliklinik:"Poliklinik",servis:"Servis",lokal:"Lokal",nobet:"N\u00f6bet ertesi"};
  var opts=["ameliyat","poliklinik","servis","lokal","nobet"].filter(function(g){return g!==cur});
  var ov=document.createElement('div');
  ov.id='asi-move-ov';ov.className='ov open';
  ov.addEventListener('click',function(e){if(e.target===ov)ASI_closeMove()});
  var modal=document.createElement('div');
  modal.className='modal';
  var title=document.createElement('h3');
  title.textContent=isim;modal.appendChild(title);
  var sub=document.createElement('p');
  sub.style.cssText='font-size:11px;color:#888;margin-bottom:12px';
  sub.textContent='\u015eu an: '+GRPLBL[cur];modal.appendChild(sub);
  opts.forEach(function(g){
    var b=document.createElement('button');
    b.className='mbtn no';b.style.cssText='width:100%;margin-bottom:6px;display:block';
    b.textContent=GRPLBL[g]+"'e ta\u015f\u0131";
    b.addEventListener('click',(function(gg){return function(){ASI_doMove(gg)}})(g));
    modal.appendChild(b);
  });
  var cancel=document.createElement('button');
  cancel.className='mbtn no';cancel.textContent='\u0130ptal';
  cancel.addEventListener('click',ASI_closeMove);
  modal.appendChild(cancel);
  ov.appendChild(modal);
  document.body.appendChild(ov);
}


function ASI_doMove(yg){
  if(!ASI_moveTarget)return;
  const {tarih,isim}=ASI_moveTarget;
  const s=state[tarih];
  s[isim].grup=yg;
  if(yg!=='poliklinik'){s[isim].hoca='';s[isim].pol=''}
  ASI_closeMove();
  ASI_renderBody();
  ASI_saveState(tarih);
}

function ASI_closeMove(){
  const ov=document.getElementById('asi-move-ov');
  if(ov)ov.remove();
  ASI_moveTarget=null;
}
var ASI_moveTarget=null;


function ASI_kopyala(){
  const d=DATA[ASI_curIdx];
  const dt=new Date(d.tarih+"T00:00:00");
  const dd=String(dt.getDate()).padStart(2,"0"),mm=String(dt.getMonth()+1).padStart(2,"0");
  const lines=[dd+"/"+mm+"/"+dt.getFullYear()];
  if(isHS(d)){
    const ne=kidemSirala(d.nobet_ertesi),nb=kidemSirala(d.nobetci);
    lines.push("");lines.push("Nöbet ertesi:");
    ne.forEach((n,i)=>lines.push((i+1)+". "+n+": nöbet ertesi"));
    lines.push("");lines.push("Bugünkü nöbetçiler:");
    nb.forEach((n,i)=>lines.push((i+1)+". "+n+": nöbetçi"));
  } else {
    const ozet=buildHocaOzet(d.tarih);
    if(ozet.length){lines.push("");lines.push("[ HOCA PROGRAMI ]");ozet.forEach(l=>lines.push(l));lines.push("")}
    const liste=getAll(d.tarih);
    liste.forEach((n,i)=>lines.push((i+1)+". "+n+": "+gorevStr(n,d.tarih)));
    const st=calcStats(d.tarih);
    lines.push("");
    lines.push("Ameliyathanede görevli asistan sayısı: "+(st.ameli+st.goz));
    lines.push("Poliklinikte görevli asistan sayısı: "+st.pol);
    lines.push("Serviste görevli asistan sayısı: "+st.servis);
    lines.push("Aktif görevli olmayan asistan sayısı: "+st.nobet);
    lines.push("Günübirlik Ameliyathanedeki Asistan Sayısı: "+st.lokal);
    const acilRot=(d.rotasyon_acil||[]).length,anestRot=(d.rotasyon_anestezi||[]).length;
    const beynRot=(d.rotasyon_beyincerrahi||[]).length,plastikRot=(d.rotasyon_plastik||[]).length;
    if(acilRot)lines.push("Acil rotasyonundaki asistan sayısı: "+acilRot);
    if(anestRot)lines.push("Anestezi rotasyonundaki asistan sayısı: "+anestRot);
    if(beynRot)lines.push("Beyin Cerrahisi rotasyonundaki asistan sayısı: "+beynRot);
    if(plastikRot)lines.push("Plastik Cerrahisi rotasyonundaki asistan sayısı: "+plastikRot);
  }
  const metin=lines.join("\n");
  const btn=document.getElementById('asi-kopya-btn');
  navigator.clipboard.writeText(metin).then(()=>{if(btn){btn.textContent="✓ Kopyalandı";setTimeout(()=>{btn.textContent="Kopyala"},2000)}}).catch(()=>{
    const ta=document.createElement("textarea");ta.value=metin;document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);
    if(btn){btn.textContent="✓ Kopyalandı";setTimeout(()=>{btn.textContent="Kopyala"},2000)}
  });
}


// ══════════════════════════════════════════════════════════
// AMELİYAT MODÜLÜ — Inline editing v2
// ══════════════════════════════════════════════════════════
(function(){
const AME_FB='ameli_2026_06',AME_Y=2026,AME_M=6,AME_D=30;
const AME_DOCS=['SG','HEÖ','FÖ','SŞE','EK','SÇ','RG','HB','MSG','GKÇ'];
const AME_DFN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const AME_CLRS={FÖ:'#7c3aed',SG:'#2563eb','HEÖ':'#db2777','SŞE':'#ea580c',SÇ:'#16a34a',RG:'#65a30d',HB:'#ca8a04','GKÇ':'#0ea5e9',EK:'#0891b2',MSG:'#dc2626'};
const AME_DATE_DOCS={
  1:['FÖ','RG','HB','GKÇ'],2:['SG','SŞE','EK','HB'],3:['HEÖ','SÇ','RG','EK'],4:['SG','FÖ','MSG','GKÇ'],5:['FÖ','SÇ','HB','MSG'],
  8:['FÖ','RG','EK','HB'],9:['SG','SŞE','SÇ','HB'],10:['HEÖ','FÖ','RG','EK'],11:['SG','SŞE','MSG','GKÇ'],12:['HEÖ','RG','MSG','GKÇ'],
  15:['SG','FÖ','EK','HB'],16:['SG','SŞE','SÇ','HB'],17:['HEÖ','FÖ','SÇ','RG'],18:['SG','SŞE','MSG','GKÇ'],19:['HEÖ','FÖ','RG','HB'],
  22:['HEÖ','FÖ','EK','MSG'],23:['SG','SŞE','SÇ','HB'],24:['HEÖ','RG','EK','HB'],25:['SG','FÖ','MSG','GKÇ'],26:['SŞE']
};
const AME_STATUSES=['Aranacak','Arandı','Ulaşılamadı','ASA Bekleniyor','Onaylı','Ertelendi','İptal'];
const AME_ASA_OPTS=['','ASA 1','ASA 2','ASA 3','ASA Düşük'];
const AME_ATTN_STATUSES=['Aranacak','Ulaşılamadı','Arandı','ASA Bekleniyor'];




let S={},W=[],DOC='tüm',_moveRef=null;

function dot(st,pr){
  if(pr==='Malign/Acil')return'#dc2626';
  return{'Aranacak':'#dc2626','Arandı':'#f0a500','Ulaşılamadı':'#dc2626','ASA Bekleniyor':'#2563eb','Onaylı':'#16a34a','Ertelendi':'#888','İptal':'#bbb','Post-op YBÜ':'#7c3aed','Yedek':'#aaa','Mahkum':'#888'}[st]||'#ccc';
}
function stBg(st,pr){
  if(pr==='Malign/Acil')return'background:#fee2e2;color:#991b1b';
  return{'Aranacak':'background:#fee2e2;color:#991b1b','Arandı':'background:#fef3c7;color:#92400e','Ulaşılamadı':'background:#fee2e2;color:#991b1b','ASA Bekleniyor':'background:#dbeafe;color:#1e40af','Onaylı':'background:#dcfce7;color:#166534','Ertelendi':'background:#f3f4f6;color:#6b7280','İptal':'background:#f0f0ee;color:#9ca3af','Post-op YBÜ':'background:#f3e5f5;color:#6a1b9a','Yedek':'background:#f0f0ee;color:#888','Mahkum':'background:#f0f0ee;color:#555'}[st]||'background:#f0f0ee;color:#888';
}
function asaStyle(a){if(!a)return'background:transparent;color:#bbb;border:.5px dashed #ddd';if(a.includes('3'))return'background:#fee2e2;color:#991b1b';if(a.includes('2'))return'background:#fef3c7;color:#92400e';return'background:#dcfce7;color:#166534';}
function workDays(){const d=[];for(let i=1;i<=AME_D;i++){const dw=new Date(AME_Y,AME_M-1,i).getDay();if(dw!==0&&dw!==6)d.push(i);}return d;}

// ─── Firebase ────
let _svT=null;
function fbSave(){clearTimeout(_svT);setSd('wait');_svT=setTimeout(()=>fbPut(AME_FB,{schedule:S,waiting:W,updated:Date.now()}).then(()=>setSd('on')).catch(()=>setSd('err')),900);}

window.amePollSync=function(fb){
  if(fb&&fb[AME_FB]&&fb[AME_FB].schedule){
    if(document.activeElement&&document.activeElement.classList.contains('am-inp'))return;
    S=fb[AME_FB].schedule;W=fb[AME_FB].waiting||[];
    if(document.getElementById('ameli-panel').classList.contains('vis'))render();
  }
};

// ─── Render ─────
function render(){
  const body=document.getElementById('ameli-body');
  if(!body)return;
  const days=workDays();
  const all=Object.values(S).flatMap(d=>Object.values(d).flat());
  const total=all.length,onay=all.filter(p=>p.st==='Onaylı').length;
  const bekle=all.filter(p=>AME_ATTN_STATUSES.includes(p.st)).length;
  const ml=all.filter(p=>p.pr==='Malign/Acil').length;

  let h='';
  // Stat strip
  h+='<div style="display:flex;gap:6px;margin-bottom:10px;overflow-x:auto">';
  h+=sc('#ebebea','',total,'Toplam');
  h+=sc('#dcfce7','color:#16a34a',onay,'Onaylı','color:#16a34a');
  if(bekle)h+=sc('#fef3c7','color:#d97706',bekle,'İlgi gerek.','color:#d97706');
  if(ml)h+=sc('#fee2e2','color:#dc2626',ml,'Malign','color:#dc2626');
  h+=`<div style="flex:0 0 auto;background:#fff;border:.5px solid #ddd;border-radius:8px;padding:8px 12px;text-align:center"><div style="font-size:15px">📋</div><div style="font-size:10px;color:#888">Bekleme${W.length?' ('+W.length+')':''}</div></div>`;
  h+='</div>';

  // Hoca filter
  h+='<div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;scrollbar-width:none">';
  h+=`<button class="am-fbtn${DOC==='tüm'?' sel':''}" onclick="window.ameSetDoc('tüm')">🗂 Tümü</button>`;
  AME_DOCS.forEach(d=>{
    const n=Object.values(S).reduce((s,dd)=>s+(dd[d]?dd[d].length:0),0);
    const sel=DOC===d,clr=AME_CLRS[d]||'#888';
    h+=`<button class="am-fbtn${sel?' sel':''}" onclick="window.ameSetDoc('${d}')" ${sel?'':'style="border-left:3px solid '+clr+'"'}>${d}${n?` <span style="opacity:.6;font-size:10px">${n}</span>`:''}</button>`;
  });
  h+='</div>';

  // Attention section (ÜST)
  h+=attnSection();

  // Ana içerik
  h+= DOC==='tüm' ? gridView(days) : docView(DOC,days);

  // Bekleme listesi (ALT)
  h+=waitSection();

  body.innerHTML=h;
}
window.ameRender=render;
window.ameSetDoc=function(d){DOC=d;render();};

function sc(bg2,nvs,v,lbl,lvs='color:#888'){return `<div style="flex:0 0 auto;background:${bg2};border-radius:8px;padding:8px 12px;text-align:center;min-width:52px"><div style="font-size:17px;font-weight:600;${nvs}">${v}</div><div style="font-size:10px;${lvs}">${lbl}</div></div>`;}

// ─── Patient row (vertical stacked) ─────
function ptRow(p,day,doc,idx,wIdx,showContext){
  const isWait=wIdx>=0;
  const ref=isWait?`'wait',${wIdx}`:`${day},'${doc}',${idx}`;
  const d2=dot(p.st,p.pr);
  const rc='am-pt-row'+(p.pr==='Malign/Acil'?' ml':p.st==='İptal'?' cx':p.st==='Ertelendi'?' et':'');
  const filter=DOC!=='tüm'&&isWait;
  let h=`<div class="${rc}">`;
  // Sol kolon: status dot + more menu
  h+=`<div class="am-st-col">`;
  h+=`<button class="am-st-dot" style="background:${d2}" title="${p.st||'Durum'}" onclick="window.ameStMenu(this,${ref})"></button>`;
  h+=`<button class="am-more" onclick="window.ameMore(this,${ref})" title="Diğer">⋮</button>`;
  h+=`</div>`;
  // Ana içerik dikey
  h+=`<div class="am-pt-body">`;
  if(showContext&&!isWait){
    h+=`<div class="am-pt-ctx">${day} Haziran · <strong>${doc}</strong></div>`;
  }
  if(isWait&&DOC==='tüm'){
    h+=`<div class="am-pt-ctx">⏳ Bekleme · <strong>${p.hoca||'?'}</strong></div>`;
  }
  // Ad
  h+=`<input class="am-inp am-inp-name" type="text" value="${escAttr(p.n||'')}" placeholder="Hasta adı" onblur="window.ameSetField(${ref},'n',this.value)" onkeydown="if(event.key==='Enter')this.blur()">`;
  // Ameliyat
  h+=`<input class="am-inp am-inp-proc" type="text" value="${escAttr(p.a||'')}" placeholder="Ameliyat / girişim" onblur="window.ameSetField(${ref},'a',this.value.toUpperCase())">`;
  // Telefon (inline + ara butonu)
  h+=`<div class="am-tel-row">`;
  h+=`<input class="am-inp am-inp-tel" type="tel" inputmode="numeric" value="${escAttr(p.tel||'')}" placeholder="📞 telefon" onblur="window.ameSetField(${ref},'tel',this.value.replace(/\\D/g,'').replace(/^0/,''))" oninput="window.ameUpdateCallBtn(this)">`;
  h+=`<a class="am-call-btn" href="${p.tel?'tel:0'+p.tel:'#'}" style="${p.tel?'':'display:none'}" onclick="${p.tel?'':'return false'}">☎ Ara</a>`;
  h+=`</div>`;
  // Not
  h+=`<input class="am-inp am-inp-note" type="text" value="${escAttr(p.not_||'')}" placeholder="📝 not (örn: postop YBÜ, grip geçirdi...)" onblur="window.ameSetField(${ref},'not_',this.value)">`;
  // Durum + ASA badges
  h+=`<div class="am-pt-badges">`;
  h+=`<button class="am-stat-badge" style="${stBg(p.st,p.pr)}" onclick="window.ameStMenu(this,${ref})">${p.pr==='Malign/Acil'?'🔴 Malign/Acil':p.st||'Aranacak'}</button>`;
  h+=`<button class="am-asa-badge" style="${asaStyle(p.asa)}" onclick="window.ameAsaMenu(this,${ref})">${p.asa||'ASA ?'}</button>`;
  h+=`</div>`;
  h+=`</div>`;
  h+=`</div>`;
  return h;
}

// Hot update for call button visibility as user types
window.ameUpdateCallBtn=function(inp){
  const btn=inp.parentElement.querySelector('.am-call-btn');
  if(!btn)return;
  const v=inp.value.replace(/\D/g,'').replace(/^0/,'');
  if(v.length>=10){btn.style.display='';btn.href='tel:0'+v;btn.onclick=null;}
  else{btn.style.display='none';btn.onclick=function(){return false;};}
};

// ─── Attention section (TOP) ──────
function attnSection(){
  const attn=[];
  Object.entries(S).forEach(([day,docs])=>{
    Object.entries(docs).forEach(([doc,pts])=>{
      pts.forEach((p,idx)=>{
        if(AME_ATTN_STATUSES.includes(p.st)){
          if(DOC!=='tüm'&&doc!==DOC)return;
          attn.push({p,day:parseInt(day),doc,idx});
        }
      });
    });
  });
  if(!attn.length)return '';
  const ord={'Ulaşılamadı':1,'Aranacak':2,'Arandı':3,'ASA Bekleniyor':4};
  attn.sort((a,b)=>(ord[a.p.st]||9)-(ord[b.p.st]||9));

  let h=`<div class="am-attn-sec">
    <div class="am-attn-hdr">
      <span style="font-size:13px;font-weight:600;color:#92400e">📞 İlgilenilmesi Gereken Hastalar</span>
      <span style="font-size:11px;color:#888">${attn.length} hasta</span>
    </div>`;
  attn.forEach(({p,day,doc,idx})=>{h+=ptRow(p,day,doc,idx,-1,true);});
  h+='</div>';
  return h;
}

// ─── Grid view ─────
function gridView(days){
  let h='';
  days.forEach(day=>{
    const dd=S[String(day)]||{};
    const dw=new Date(AME_Y,AME_M-1,day).getDay();
    const dateDocs=AME_DATE_DOCS[day]||[];
    const extraDocs=AME_DOCS.filter(d=>!dateDocs.includes(d)&&dd[d]&&dd[d].length>0);
    const docs=[...dateDocs,...extraDocs];
    const all=Object.values(dd).flat();
    const ml2=all.filter(p=>p.pr==='Malign/Acil').length;
    const bk2=all.filter(p=>AME_ATTN_STATUSES.includes(p.st)).length;
    h+=`<div class="am-day-card"><div class="am-day-hdr">`;
    h+=`<div class="am-dnum">${day}</div>`;
    h+=`<div style="flex:1"><div class="am-dname">${AME_DFN[dw]}</div>`;
    h+=`<div class="am-dsub">${all.length?all.length+' hasta':'Hasta yok'}${ml2?' · <span style="color:#dc2626">'+ml2+' malign</span>':''}${bk2?' · <span style="color:#d97706">'+bk2+' bekl.</span>':''}</div></div>`;
    h+=`</div>`;
    if(docs.length){
      h+='<div class="am-doc-grid">';
      docs.forEach((doc,docIdx)=>{
        const pts=dd[doc]||[];
        const dc=drCls(doc);
        h+=`<div class="am-doc-col">`;
        h+=`<div class="am-doc-hd">
          <button class="drbdg dr-${dc} am-doc-change" onclick="window.ameDocMenu(this,${day},'${doc}',${docIdx})">${doc} ▾</button>
          <span style="font-size:10px;opacity:.6">${pts.length||''}</span>
        </div>`;
        pts.forEach((p,pi)=>{h+=ptRow(p,day,doc,pi,-1,false);});
        const waitSuggest=W.filter(w=>w.hoca===doc);
        h+=`<button class="am-slot" onclick="window.ameAdd(${day},'${doc}')">＋ Hasta ekle${waitSuggest.length?` <span style="background:#f0a500;color:#fff;font-size:9px;padding:1px 5px;border-radius:8px;margin-left:3px">⏳ ${waitSuggest.length}</span>`:''}</button>`;
        h+=`</div>`;
      });
      h+='</div>';
    }else{
      h+=`<div style="padding:14px;font-size:11px;color:#bbb;font-style:italic">Bu güne hoca atanmamış</div>`;
    }
    h+='</div>';
  });
  return h;
}

// ─── Doctor view ─────
function docView(doc,days){
  let h='';
  days.forEach(day=>{
    const pts=((S[String(day)]||{})[doc])||[];
    const dateDocs=AME_DATE_DOCS[day]||[];
    const isOnDay=dateDocs.includes(doc);
    if(!pts.length&&!isOnDay)return;
    const dw=new Date(AME_Y,AME_M-1,day).getDay();
    h+=`<div class="am-day-card"><div class="am-day-hdr">`;
    h+=`<div class="am-dnum">${day}</div>`;
    h+=`<div style="flex:1"><div class="am-dname">${AME_DFN[dw]}</div>`;
    h+=`<div class="am-dsub">${pts.length} hasta${isOnDay?'':' · <span style="color:#d97706">listede değil</span>'}</div></div>`;
    h+=`</div>`;
    pts.forEach((p,pi)=>{h+=ptRow(p,day,doc,pi,-1,false);});
    h+=`<button class="am-slot" onclick="window.ameAdd(${day},'${doc}')">＋ Hasta ekle</button>`;
    h+='</div>';
  });
  return h;
}

// ─── Waiting list section (BOTTOM) ─────
function waitSection(){
  let h=`<div class="am-wait-sec">
    <div class="am-wait-shdr">
      <span style="font-size:14px;font-weight:600">📋 Bekleme Listesi</span>
      <span style="font-size:11px;color:#888">${W.length} hasta</span>
    </div>`;
  const docs=DOC==='tüm'?AME_DOCS:[DOC];
  docs.forEach(doc=>{
    const list=W.map((w,i)=>({w,i})).filter(x=>x.w.hoca===doc);
    const dc=drCls(doc);
    h+=`<div class="am-wait-group">
      <div class="am-wait-doc-hdr">
        <span class="drbdg dr-${dc}">${doc}</span>
        <span style="font-size:11px;color:#888">${list.length?list.length+' bekleyen':'—'}</span>
        <button class="am-wait-add-btn" onclick="window.ameAddWait('${doc}')">＋ Bekleyen ekle</button>
      </div>`;
    list.forEach(({w,i})=>{h+=ptRow(w,null,null,null,i,false);});
    h+='</div>';
  });
  if(DOC==='tüm'){
    const noDoc=W.map((w,i)=>({w,i})).filter(x=>!x.w.hoca||!AME_DOCS.includes(x.w.hoca));
    if(noDoc.length){
      h+=`<div class="am-wait-group"><div class="am-wait-doc-hdr"><span style="color:#888">Hoca atanmamış</span><span style="font-size:11px;color:#888">${noDoc.length}</span></div>`;
      noDoc.forEach(({w,i})=>{h+=ptRow(w,null,null,null,i,false);});
      h+='</div>';
    }
  }
  h+='</div>';
  return h;
}

// ─── Field edit handlers ─────
window.ameSetField=function(...args){
  if(args[0]==='wait'){
    const [_,wIdx,field,val]=args;
    if(W[wIdx])W[wIdx][field]=val;
  } else {
    const [day,doc,idx,field,val]=args;
    if(S[String(day)]&&S[String(day)][doc]&&S[String(day)][doc][idx]){
      S[String(day)][doc][idx][field]=val;
    }
  }
  fbSave();
};

// ─── Status menu ─────
window.ameStMenu=function(btn,...ref){
  closePopovers();
  const pop=document.createElement('div');
  pop.className='am-popover';
  AME_STATUSES.forEach(st=>{
    const item=document.createElement('div');
    item.className='am-pop-item';
    item.innerHTML=`<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${dot(st)};margin-right:7px;vertical-align:middle"></span>${st}`;
    item.onclick=()=>{setStatusOf(ref,st);pop.remove();render();};
    pop.appendChild(item);
  });
  const ml=document.createElement('div');
  ml.className='am-pop-item';
  ml.style.borderTop='.5px solid #eee';ml.style.marginTop='3px';ml.style.paddingTop='6px';
  const p=getPt(ref);
  ml.innerHTML=`<span style="margin-right:6px">🔴</span>${p&&p.pr==='Malign/Acil'?'Malign / Acil ✓':'Malign / Acil yap'}`;
  ml.onclick=()=>{toggleMalign(ref);pop.remove();render();};
  pop.appendChild(ml);
  positionPop(pop,btn);
};

function getPt(ref){
  if(ref[0]==='wait')return W[ref[1]];
  return S[String(ref[0])]&&S[String(ref[0])][ref[1]]&&S[String(ref[0])][ref[1]][ref[2]];
}
function setStatusOf(ref,st){const p=getPt(ref);if(p){p.st=st;fbSave();}}
function toggleMalign(ref){const p=getPt(ref);if(p){p.pr=p.pr==='Malign/Acil'?'Elektif':'Malign/Acil';fbSave();}}

// ─── ASA menu ─────
window.ameAsaMenu=function(btn,...ref){
  closePopovers();
  const pop=document.createElement('div');
  pop.className='am-popover';
  AME_ASA_OPTS.forEach(asa=>{
    const item=document.createElement('div');
    item.className='am-pop-item';
    item.innerHTML=`<span class="am-asa-mini" style="${asaStyle(asa)}">${asa||'—'}</span>`;
    item.onclick=()=>{const p=getPt(ref);if(p){p.asa=asa;fbSave();render();}pop.remove();};
    pop.appendChild(item);
  });
  positionPop(pop,btn);
};

// ─── More menu (with MOVE option) ─────
window.ameMore=function(btn,...ref){
  closePopovers();
  const pop=document.createElement('div');
  pop.className='am-popover';
  const isWait=ref[0]==='wait';

  // 📅 Başka güne/hocaya taşı
  const moveItem=document.createElement('div');
  moveItem.className='am-pop-item';
  moveItem.innerHTML='📅 Tarih/Hoca değiştir';
  moveItem.onclick=()=>{showMoveDialog(ref);pop.remove();};
  pop.appendChild(moveItem);

  if(!isWait){
    const toWait=document.createElement('div');
    toWait.className='am-pop-item';
    toWait.innerHTML='↩️ Bekleme listesine taşı';
    toWait.onclick=()=>{moveToWait(ref);pop.remove();render();};
    pop.appendChild(toWait);
  }

  const delItem=document.createElement('div');
  delItem.className='am-pop-item';
  delItem.style.color='#dc2626';
  delItem.style.borderTop='.5px solid #eee';
  delItem.style.marginTop='3px';
  delItem.style.paddingTop='6px';
  delItem.innerHTML='🗑 Sil';
  delItem.onclick=()=>{if(confirm('Bu hasta silinsin mi?')){delPt(ref);pop.remove();render();}};
  pop.appendChild(delItem);
  positionPop(pop,btn);
};

function moveToWait(ref){
  const p=getPt(ref);if(!p)return;
  const [day,doc,idx]=ref;
  W.push({hoca:doc,n:p.n,a:p.a,tel:p.tel||'',pr:p.pr,asa:p.asa||'',not_:p.not_||''});
  S[String(day)][doc].splice(idx,1);
  if(!S[String(day)][doc].length)delete S[String(day)][doc];
  fbSave();
}
function delPt(ref){
  if(ref[0]==='wait'){W.splice(ref[1],1);}
  else{
    const [day,doc,idx]=ref;
    S[String(day)][doc].splice(idx,1);
    if(!S[String(day)][doc].length)delete S[String(day)][doc];
  }
  fbSave();
}

// ─── Move dialog (Tarih + Hoca taşıma) ─────
function showMoveDialog(ref){
  _moveRef=ref;
  const p=getPt(ref);if(!p)return;
  const isWait=ref[0]==='wait';
  const curDay=isWait?null:ref[0];
  const curDoc=isWait?(p.hoca||AME_DOCS[0]):ref[1];

  closePopovers();
  document.querySelectorAll('.am-add-ov').forEach(el=>el.remove());

  const ov=document.createElement('div');
  ov.className='am-add-ov';
  ov.onclick=(e)=>{if(e.target===ov)ov.remove();};

  let dayOpts='<option value="">— Bekleme listesine —</option>';
  workDays().forEach(d=>{
    const dw=new Date(AME_Y,AME_M-1,d).getDay();
    const sel=d===curDay?' selected':'';
    dayOpts+=`<option value="${d}"${sel}>${d} Haziran ${AME_DFN[dw]}</option>`;
  });

  let docOpts='';
  AME_DOCS.forEach(d=>{
    const sel=d===curDoc?' selected':'';
    docOpts+=`<option value="${d}"${sel}>${d}</option>`;
  });

  ov.innerHTML=`<div class="am-add-box" style="max-width:380px">
    <h3 style="margin:0 0 4px;font-size:14px">📅 Tarih / Hoca değiştir</h3>
    <div style="font-size:11px;color:#888;margin-bottom:14px">${esc(p.n||'(adsız)')}</div>
    <div style="margin-bottom:10px">
      <label style="font-size:11px;font-weight:500;color:#5f5e5a;display:block;margin-bottom:4px">Tarih</label>
      <select id="ame-mv-day" style="width:100%;padding:8px 10px;border:.5px solid #ddd;border-radius:7px;font-size:13px;font-family:inherit">${dayOpts}</select>
    </div>
    <div style="margin-bottom:14px">
      <label style="font-size:11px;font-weight:500;color:#5f5e5a;display:block;margin-bottom:4px">Hoca</label>
      <select id="ame-mv-doc" style="width:100%;padding:8px 10px;border:.5px solid #ddd;border-radius:7px;font-size:13px;font-family:inherit">${docOpts}</select>
    </div>
    <div style="display:flex;gap:8px">
      <button onclick="this.closest('.am-add-ov').remove()" style="flex:1;padding:10px;background:#f0f0ee;color:#1a1a18;border:none;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit">İptal</button>
      <button onclick="window.ameDoMove()" style="flex:1;padding:10px;background:#1a1a18;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit">Taşı</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
}

window.ameDoMove=function(){
  if(!_moveRef)return;
  const ref=_moveRef;
  const p=getPt(ref);if(!p)return;
  const newDay=document.getElementById('ame-mv-day').value;
  const newDoc=document.getElementById('ame-mv-doc').value;

  // Eski yerinden kaldır
  const carry={n:p.n,a:p.a||'',asa:p.asa||'',tel:p.tel||'',st:p.st||'Aranacak',pr:p.pr||'Elektif',not_:p.not_||''};
  if(ref[0]==='wait'){W.splice(ref[1],1);}
  else{
    const [d,dc,i]=ref;
    S[String(d)][dc].splice(i,1);
    if(!S[String(d)][dc].length)delete S[String(d)][dc];
  }
  // Yeni yere ekle
  if(newDay){
    if(!S[newDay])S[newDay]={};
    if(!S[newDay][newDoc])S[newDay][newDoc]=[];
    S[newDay][newDoc].push(carry);
  } else {
    W.push(Object.assign({hoca:newDoc},carry));
  }
  _moveRef=null;
  fbSave();
  document.querySelectorAll('.am-add-ov').forEach(el=>el.remove());
  render();
  showToast('✓ Taşındı','#16a34a');
};

// ─── Doctor column change ─────
window.ameDocMenu=function(btn,day,curDoc,docIdx){
  closePopovers();
  const pop=document.createElement('div');
  pop.className='am-popover am-popover-wide';
  const hdr=document.createElement('div');
  hdr.style.cssText='padding:4px 10px;font-size:10px;color:#888;text-transform:uppercase;letter-spacing:.5px;border-bottom:.5px solid #eee';
  hdr.textContent='Sütun hocasını değiştir';
  pop.appendChild(hdr);
  AME_DOCS.forEach(newDoc=>{
    if(newDoc===curDoc)return;
    const item=document.createElement('div');
    item.className='am-pop-item';
    const dc=drCls(newDoc);
    item.innerHTML=`<span class="drbdg dr-${dc}" style="margin-right:6px">${newDoc}</span>`;
    item.onclick=()=>{changeDocCol(day,curDoc,newDoc);pop.remove();render();};
    pop.appendChild(item);
  });
  positionPop(pop,btn);
};

function changeDocCol(day,oldDoc,newDoc){
  const dKey=String(day);
  if(!S[dKey])S[dKey]={};
  const pts=S[dKey][oldDoc]||[];
  delete S[dKey][oldDoc];
  if(S[dKey][newDoc]){S[dKey][newDoc]=[...S[dKey][newDoc],...pts];}
  else{S[dKey][newDoc]=pts;}
  // AME_DATE_DOCS güncelle
  if(AME_DATE_DOCS[day]){
    const i=AME_DATE_DOCS[day].indexOf(oldDoc);
    if(i>=0)AME_DATE_DOCS[day][i]=newDoc;
  }
  fbSave();
}

// ─── Add patient with suggestions ─────
window.ameAdd=function(day,doc){
  closePopovers();
  const sugg=W.map((w,i)=>({w,i})).filter(x=>x.w.hoca===doc);
  const ov=document.createElement('div');
  ov.className='am-add-ov';
  ov.onclick=(e)=>{if(e.target===ov)ov.remove();};
  let h=`<div class="am-add-box">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
      <h3 style="margin:0;font-size:14px;flex:1">${day} Haziran · ${doc} hocaya hasta ekle</h3>
      <button onclick="this.closest('.am-add-ov').remove()" style="background:#f0f0ee;border:none;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer">✕</button>
    </div>`;
  if(sugg.length){
    h+=`<div style="font-size:11px;font-weight:600;color:#92400e;text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px">⏳ ${doc} için bekleyenler (${sugg.length})</div>`;
    sugg.forEach(({w,i})=>{
      const ml=w.pr==='Malign/Acil';
      h+=`<div class="am-sugg-row${ml?' ml':''}" onclick="window.ameAcceptSugg(${day},'${doc}',${i})">
        <div style="flex:1;min-width:0">
          <div style="font-size:13px;font-weight:500">${esc(w.n)}</div>
          <div style="font-size:11px;color:#888">${esc(w.a||'—')}${w.not_?' · '+esc(w.not_):''}</div>
        </div>
        ${ml?'<span style="font-size:10px;padding:2px 6px;border-radius:10px;background:#fee2e2;color:#991b1b">🔴</span>':''}
        <span style="font-size:18px;color:#16a34a;flex-shrink:0">＋</span>
      </div>`;
    });
    h+=`<div style="border-top:.5px solid #eee;margin:10px 0"></div>`;
  }
  h+=`<button onclick="window.ameAddNew(${day},'${doc}')" style="width:100%;padding:10px;background:#1a1a18;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit">＋ Yeni hasta ekle</button>`;
  h+='</div>';
  ov.innerHTML=h;
  document.body.appendChild(ov);
};

window.ameAcceptSugg=function(day,doc,wIdx){
  const w=W[wIdx];if(!w)return;
  if(!S[String(day)])S[String(day)]={};
  if(!S[String(day)][doc])S[String(day)][doc]=[];
  S[String(day)][doc].push({n:w.n,a:w.a||'',asa:w.asa||'',tel:w.tel||'',st:'Onaylı',pr:w.pr||'Elektif',not_:w.not_||''});
  W.splice(wIdx,1);
  fbSave();
  document.querySelectorAll('.am-add-ov').forEach(el=>el.remove());
  render();
};

window.ameAddNew=function(day,doc){
  if(!S[String(day)])S[String(day)]={};
  if(!S[String(day)][doc])S[String(day)][doc]=[];
  S[String(day)][doc].push({n:'',a:'',asa:'',tel:'',st:'Aranacak',pr:'Elektif',not_:''});
  fbSave();
  document.querySelectorAll('.am-add-ov').forEach(el=>el.remove());
  render();
  setTimeout(()=>{const inputs=document.querySelectorAll('.am-inp-name');if(inputs.length)inputs[inputs.length-1].focus();},50);
};

window.ameAddWait=function(doc){
  W.push({hoca:doc,n:'',a:'',asa:'',tel:'',pr:'Elektif',not_:''});
  fbSave();render();
  setTimeout(()=>{const inputs=document.querySelectorAll('.am-wait-sec .am-inp-name');if(inputs.length)inputs[inputs.length-1].focus();},50);
};

// ─── Popover positioning ─────
function positionPop(pop,btn){
  document.body.appendChild(pop);
  const r=btn.getBoundingClientRect();
  let top=r.bottom+4, left=r.left;
  const pw=pop.offsetWidth, ph=pop.offsetHeight;
  if(left+pw>window.innerWidth-10)left=window.innerWidth-pw-10;
  if(top+ph>window.innerHeight-10)top=r.top-ph-4;
  pop.style.top=top+'px';pop.style.left=Math.max(8,left)+'px';
  setTimeout(()=>{
    document.addEventListener('click',function close(e){
      if(!pop.contains(e.target)){pop.remove();document.removeEventListener('click',close);}
    });
  },10);
}
function closePopovers(){document.querySelectorAll('.am-popover').forEach(p=>p.remove());}

function escAttr(s){return String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;');}

})();


// Service worker kaydı js/arayuz.js içinde yapılır.
