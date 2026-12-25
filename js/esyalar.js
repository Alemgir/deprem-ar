// İçerik: ad, kısa tanım, doğru yer (true = çantaya girer) ve öğretici geri bildirim.
export const ESYALAR = [
  { id: 'su', ad: 'İçme suyu', tanim: 'Kapalı şişede temiz su', canta: true, neden: 'İlk günlerde temiz suya ulaşamayabilirsin. Suyu son kullanma tarihine göre yenile.' },
  { id: 'vazo', ad: 'Cam vazo', tanim: 'Salondan, çiçekleriyle birlikte', canta: false, neden: 'Kırılan cam yaralar. Evde de cam eşyaları yüksek raflardan aşağı indir.' },
  { id: 'fener', ad: 'El feneri', tanim: 'Pille çalışır', canta: true, neden: 'Elektrik kesilebilir. Fener, ateş yakmadan ışık sağlar. Yanına yedek pil koy.' },
  { id: 'konserve', ad: 'Konserve', tanim: 'Açma halkalı, uzun ömürlü yiyecek', canta: true, neden: 'Bozulmayan ve pişirme istemeyen yiyecek seç. Açma halkalı olanlar en pratiği.' },
  { id: 'mum', ad: 'Mum', tanim: 'Işık verir, kibritle yakılır', canta: false, neden: 'Depremden sonra gaz kaçağı olabilir ve alev yangın çıkarabilir. Işık için fener kullan.' },
  { id: 'ilkyardim', ad: 'İlk yardım çantası', tanim: 'Sargı bezi, yara bandı, eldiven', canta: true, neden: 'Yardım gelene kadar küçük yaralarla ilgilenebilirsin. Düzenli kullandığın ilaçları da ekle.' },
  { id: 'radyo', ad: 'Pilli radyo', tanim: 'İnternet ve priz istemez', canta: true, neden: 'Telefon hatları çalışmayabilir. Resmî duyuruları radyodan dinleyebilirsin.' },
  { id: 'kol', ad: 'Oyun kolu', tanim: 'Konsolla birlikte çalışır', canta: false, neden: 'Elektrik olmadan işe yaramaz. Çantada yer ve ağırlık, ihtiyaçların için gerekli.' },
  { id: 'duduk', ad: 'Düdük', tanim: 'Boyna asılır, pil istemez', canta: true, neden: 'Bağırmak seni çabuk yorar. Düdükle yerini daha az enerji harcayarak duyurursun.' },
  { id: 'battaniye', ad: 'Battaniye', tanim: 'Rulo yapılıp kayışla bağlanmış', canta: true, neden: 'Geceyi dışarıda geçirebilirsin. Battaniye vücut ısını korumana yardım eder.' },
];
