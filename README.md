# Deprem Hazırlık Kartları

Tarayıcıda çalışan artırılmış gerçeklik (AR) eğitim uygulaması. Basılı bir kartı telefonun kamerasına gösterince o kartın üç boyutlu oyunu kartın üstünde açılır. Uygulama yüklemek gerekmez, kartsız da oynanabilir.

| Kart | Oyun |
| --- | --- |
| 1. Deprem Çantası | Eşyaları incele, çantaya gireceklere karar ver |
| 2. Çök, Kapan, Tutun | Sarsıntı sırasında doğru yeri ve hareketi seç |
| 3. Evimdeki Tehlikeler | Odadaki tehlikeleri düzelt, sonra sarsıntıyla sına |
| 4. Toplanma Alanı | Güvenli yolu parmağınla çiz |
| 5. Mini Quiz | Sekiz soruyla bina kur, sarsma masasında sına |

Kamera görüntüsü cihazda işlenir, hiçbir yere gönderilmez.

## Bilgisayarda çalıştırma

```bash
python3 -m http.server 8080
```

Sonra `http://localhost:8080` adresini aç. Kartlar `yazdir.html` sayfasından yazdırılır.

## Kullanılan araçlar

three.js 0.170 ve MindAR 1.2.5. Kartlar, üç boyutlu modeller ve sesler bu proje için kodla üretildi.

Bu bir ders projesidir, resmî afet eğitiminin yerini tutmaz.
