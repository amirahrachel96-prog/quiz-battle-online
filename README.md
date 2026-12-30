# Quiz Battle Online

Game kuiz multiplayer (Bahasa Melayu), tema Black Minimalist.

## Jalankan di komputer
1. Pasang Node.js 18 atau lebih baru.
2. Dalam folder ini jalankan `npm install`.
3. Jalankan `npm start`.
4. Buka `http://localhost:3000`.

## Main online
Deploy folder ini sebagai **Node Web Service** di Render. Build command: `npm install`. Start command: `npm start`. Kongsi URL Render dengan pemain lain. Socket.IO menggunakan sambungan langsung ke server yang sama. Gunakan satu instance server.

## Ciri dan batasan
- 35 soalan tersedia, host boleh tambah hingga 100 soalan per bilik.
- Pilih 5 hingga 50 soalan, tertakluk kepada bilangan soalan dalam kategori yang dipilih.
- Maksimum 30 pemain per bilik; 15 saat menjawab, 4.5 saat papar keputusan.
- Skor betul 500 hingga 1000 berdasarkan masa yang tinggal.
- Data bilik dan soalan host disimpan dalam memori sahaja. Restart server atau host terputus akan menutup bilik.
- Tiada akaun, pangkalan data atau sistem anti-penipuan lanjutan.
