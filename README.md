# JobTrack — İş Başvuru Takip Panosu

İş başvurularını Kanban sütunlarında takip eden, tamamen tarayıcıda çalışan React uygulaması. Backend veya hesap gerektirmez.

**Canlı Demo:** https://jobtrack-software-persona.vercel.app/

## Çalıştırma

Node.js 20+ ile:

```sh
npm ci
npm run dev
```

```sh
npm test       # Veri bütünlüğü ve geri alma regresyon testleri
npm run build # Üretim çıktısı: dist/
npm run preview
```

## Özellikler

- Şirket ve pozisyon doğrulamasıyla başvuru ekleme, düzenleme, onaylı silme.
- Sütunlar arasında sürükle-bırak ve sütun içi sıralama; formdan aşama değiştirme.
- Sütun ekleme, yeniden adlandırma, silme ve WIP kapasite uyarıları.
- Şirket/pozisyon araması, öncelik filtresi, etiketler, maaş, notlar ve alt görevler.
- Geçmiş, bugün ve yaklaşan mülakatlar için tarih rozetleri.
- Toplam/aktif başvuru, teklif oranı, aşama/öncelik dağılımı ve bekleme süresi grafikleri.
- Geri alma/yineleme, aktivite geçmişi, komut paleti, açık/koyu tema.
- Doğrulanmış JSON yedek içe aktarma ve dışa aktarma.
- Mobilde yatay kaydırılan pano; 320 px genişliğe kadar uyumlu form ve kontroller.

## Veri saklama

`useLocalStorage` aracılığıyla `jobtrack:board` anahtarına kayıt yapılır. Tema `jobtrack:theme` anahtarındadır. İlk kullanımda demo verileri gösterilir. Veriler tarayıcıya ve site adresine özeldir; cihazlar arasında senkronize edilmez. Tarayıcı verilerini temizlemeden önce JSON yedeği alın. İçe aktarma mevcut panoyu değiştirir; aynı oturumda geri alınabilir. Geri alma geçmişi sayfa yenilendiğinde sıfırlanır.

Sütun ayarlarında aktif, mülakat, teklif veya reddedildi türü seçilebilir. Eski verilerde varsayılan sütun kimlikleri geriye uyumluluk sağlar. İsim değişikliği istatistikleri bozmaz. Teklif dönüşüm oranı teklif kartları / toplam başvurudur.

## Teknolojiler ve yapı

React 18, Vite, Tailwind CSS v4, dnd-kit, React Router, Recharts, lucide-react, date-fns.

- `src/components/`: kart, sütun, formlar ve diğer arayüz parçaları.
- `src/pages/`: pano, istatistik, 404.
- `src/interfaces/`: JSDoc veri modeli.
- `src/context/`: sayfalar arasında paylaşılan pano durumu.
- `src/hooks/`: depolama, tema, pano erişimi ve diyalog odağı.
- `src/utils/`: saf reducer, içe aktarma doğrulaması, tarihler ve demo veri.
- `tests/`: 23 veri bütünlüğü/regresyon testi.

## Ekran görüntüleri

### Masaüstü pano
![Masaüstü pano](docs/screenshots/board.jpg)

### Mobil pano
![Mobil pano](docs/screenshots/mobile.jpg)

### İstatistikler
![İstatistikler](docs/screenshots/stats.jpg)
