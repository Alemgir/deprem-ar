// Mini Quiz soruları. sec[0] her zaman doğru cevaptır, ekranda karıştırılır.
export const KONU = { canta: 'Deprem çantası', tatbikat: 'Çök, kapan, tutun', tehlike: 'Evdeki tehlikeler', alan: 'Toplanma alanı' };
export const SORULAR = [
  { id: 'c1', konu: 'canta', soru: 'Depremden sonra elektrik kesildi. Neyle aydınlanırsın?', sec: ['El feneri', 'Mum', 'Çakmak'], neden: 'Gaz kaçağı olabilir ve alev yangın çıkarabilir. El feneri ateş yakmadan ışık verir.' },
  { id: 'c2', konu: 'canta', soru: 'Yerini en az yorularak nasıl duyurursun?', sec: ['Düdük çalarak', 'Sürekli bağırarak', 'Alkışlayarak'], neden: 'Bağırmak seni çabuk yorar. Düdükle daha az enerji harcarsın.' },
  { id: 'c3', konu: 'canta', soru: 'Hangisi deprem çantasına girmez?', sec: ['Cam vazo', 'Pilli radyo', 'Battaniye'], neden: 'Cam kırılıp yaralayabilir. Radyo haber almanı, battaniye ısınmanı sağlar.' },
  { id: 'c4', konu: 'canta', soru: 'Çantaya hangi yiyeceği koyarsın?', sec: ['Konserve', 'Dondurulmuş pizza', 'Taze et'], neden: 'Bozulmayan ve pişirme istemeyen yiyecek seç. Konserve buna uygundur.' },
  { id: 't1', konu: 'tatbikat', soru: 'Evdesin ve sarsıntı başladı. İlk ne yaparsın?', sec: ['Çök, kapan, tutun', 'Merdivene koşarım', 'Balkona çıkarım'], neden: 'Sarsıntıda koşarken düşebilir, yaralanabilirsin. Sarsıntı bitene kadar içeride korun.' },
  { id: 't2', konu: 'tatbikat', soru: 'Masanın altındasın. Elinle ne yaparsın?', sec: ['Masaya tutunurum', 'Birini ararım', 'Yerden destek alırım'], neden: 'Masa sarsıntıda kayabilir. Tutunursan onunla birlikte hareket edersin.' },
  { id: 't3', konu: 'tatbikat', soru: 'Sarsıntı sırasında neyden uzak durursun?', sec: ['Pencereden', 'Sağlam masadan', 'İç duvardan'], neden: 'Cam sarsıntıda kırılabilir. Pencerelerden ve dış duvarlardan uzak dur.' },
  { id: 't4', konu: 'tatbikat', soru: 'Kapı eşiği korunmak için iyi bir yer mi?', sec: ['Hayır, daha sağlam değil', 'Evet, en sağlam yer', 'Evet, kapı açıksa'], neden: 'Eşik evin öbür yerlerinden daha sağlam değildir. Savrulan kapı da sana çarpabilir.' },
  { id: 'e1', konu: 'tehlike', soru: 'Gardırop devrilmesin diye ne yaparsın?', sec: ['Duvara sabitlerim', 'Önüne puf koyarım', 'Kapağını kilitlerim'], neden: 'Puf ya da kilit, devrilen dolabı tutamaz. Dolap duvara bağlanmalı.' },
  { id: 'e2', konu: 'tehlike', soru: 'Ağır eşyaları nereye koyarsın?', sec: ['En alt rafa', 'Dolabın üstüne', 'En üst rafa'], neden: 'Yüksekten düşen ağır eşya yaralar. Ağır olanlar aşağıda durmalı.' },
  { id: 'e3', konu: 'tehlike', soru: 'Yatağın yeri neresi olmalı?', sec: ['Pencereden uzak', 'Pencerenin altı', 'Ağır rafın altı'], neden: 'Kırılan cam ya da düşen raf uyurken üstüne gelebilir.' },
  { id: 'e4', konu: 'tehlike', soru: 'Televizyonu sarsıntıya nasıl hazırlarsın?', sec: ['Kayışla bağlarım', 'Geriye iterim', 'Altına örtü sererim'], neden: 'İtilen televizyon yine kayar. Kayış, öne devrilmesini engeller.' },
  { id: 'a1', konu: 'alan', soru: 'Toplanma alanına nasıl gidersin?', sec: ['Yürüyerek', 'Arabayla', 'Taksiyle'], neden: 'Yollar ambulans ve itfaiyeye kalmalı.' },
  { id: 'a2', konu: 'alan', soru: 'Yolda kopuk bir elektrik kablosu var. Ne yaparsın?', sec: ['Başka yoldan giderim', 'Üstünden atlarım', 'Sopayla kenara iterim'], neden: 'Kopuk kabloda elektrik olabilir. Yaklaşma ve dokunma.' },
  { id: 'a3', konu: 'alan', soru: 'İyi olduğunu ailene nasıl bildirirsin?', sec: ['Kısa mesajla', 'Herkesi tek tek arayarak', 'Eve geri dönerek'], neden: 'Çok arama hatları kilitler. Hasarlı olabilecek binaya dönmek de tehlikelidir.' },
  { id: 'a4', konu: 'alan', soru: 'Toplanma alanını ne zaman öğrenmelisin?', sec: ['Bugün, e-Devlet’ten', 'Deprem olunca sorarak', 'Kalabalığı izleyerek'], neden: 'Depremden sonra internet çalışmayabilir. Alanını şimdiden öğren.' },
];
