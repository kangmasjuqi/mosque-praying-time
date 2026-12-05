# RahmaTimer

RahmaTimer adalah tampilan jadwal shalat untuk layar masjid. Aplikasi ini berjalan di browser, bekerja **offline** setelah dimuat, dan dibuat dari **HTML, JSON, dan CSV** saja tanpa framework atau dependensi.

> **Gratis digunakan.** RahmaTimer dapat dipakai, disalin, dan disesuaikan oleh DKM atau siapa pun tanpa biaya.

## Tangkapan Layar

| Timer Shalat | Laporan Keuangan |
|---|---|
| ![Timer shalat](docs/screenshots/01-timer_v2.png) | ![Laporan keuangan](docs/screenshots/02-keuangan_v2.png) |
| **Pengurus DKM** | **Mode Tidur** |
| ![Pengurus DKM](docs/screenshots/03-pengurus_v2.png) | ![Mode tidur](docs/screenshots/04-mode-tidur.png) |

Semua tangkapan layar berukuran 16:9 (1920×1080).

## Fitur

- **Timer Shalat**: enam kartu waktu shalat hari ini (Subuh, Terbit, Dzuhur, Ashar, Maghrib, Isya). Kartu shalat berikutnya ditandai **Berikutnya**. Panel kanan menampilkan **ayat harian**.
- **Ayat harian**: 365 ayat pendek dengan teks Arab dan terjemahan Bahasa Indonesia. Hari ke-N dalam setahun menampilkan ayat ke-N.
- **Laporan Keuangan**: total pemasukan, pengeluaran, dan saldo bulan berjalan, dengan rincian per kategori. Kategori dikenali otomatis dari kata kunci pada keterangan transaksi.
- **Pengurus DKM**: tabel jabatan dan nama pengurus.
- **Mode Tidur**: layar hitam hanya menampilkan tanggal dan jam. Aktif dari 1 jam setelah Subuh sampai 1 jam sebelum Dzuhur, dan dari 1 jam setelah Isya sampai 1 jam sebelum Subuh. Tombol **Intip Timer** menampilkan timer selama 10 detik lalu kembali ke mode tidur.
- **Rotasi otomatis**: Laporan Keuangan tampil 60 detik setiap 10 menit (menit ke-0), Pengurus DKM tampil 30 detik setiap 10 menit (menit ke-5), dan sisanya Timer Shalat.
- **Navigasi manual**: tombol **Sebelumnya**, **Otomatis**, dan **Selanjutnya** di bagian bawah, atau tombol panah kiri dan kanan di keyboard.

## Setup

**Kebutuhan**

- Browser modern: Chrome, Edge, atau Firefox.
- Python 3 atau Node.js (hanya untuk menjalankan server lokal dan membuat data baru).

**Langkah**

1. Unduh atau clone repositori ini.
2. Sesuaikan identitas masjid di [data/konfigurasi.json](data/konfigurasi.json) (lihat bagian [Konfigurasi](#konfigurasi)).
3. Isi data pengurus di [data/personel-dkm.csv](data/personel-dkm.csv) dan laporan keuangan di [data/laporan-keuangan.csv](data/laporan-keuangan.csv).
4. Jalankan server lokal dari folder proyek:

   ```bash
   python3 -m http.server 8080
   ```

5. Buka `http://localhost:8080` di browser.
6. Untuk layar masjid, tekan **F11** agar browser masuk mode layar penuh.

> **Mengapa perlu server lokal?** Browser memblokir pemuatan file JSON dan CSV saat halaman dibuka langsung dari `file://`. Server lokal sederhana sudah cukup. Server statis apa pun juga bisa dipakai, misalnya `npx serve`.

Setelah server berjalan, aplikasi tidak memerlukan internet.

## Konfigurasi

### `data/konfigurasi.json`

| Kunci | Keterangan |
|---|---|
| `namaAplikasi` | Judul aplikasi di tab browser |
| `masjid.nama` | Nama masjid, tampil di footer |
| `masjid.alamat.desa` | Nama desa, tanpa awalan "Desa" (ditambahkan otomatis) |
| `masjid.alamat.kecamatan` | Nama kecamatan, tanpa awalan "Kec." (ditambahkan otomatis) |
| `masjid.alamat.kabupaten` | Nama kabupaten/kota, tampil apa adanya |
| `masjid.alamat.provinsi` | Nama provinsi |
| `zonaWaktu` | Label zona waktu di footer, misalnya `WIB` |
| `zonaWaktuIana` | Zona waktu untuk jam dan tanggal, misalnya `Asia/Jakarta` |
| `jedaModeTidurMenit` | Jeda mode tidur dari waktu Subuh, Dzuhur, dan Isya, dalam menit (default 60) |
| `tampilKeuangan` | `setiapMenit` dan `durasiDetik` untuk slide keuangan |
| `tampilPengurus` | `setiapMenit`, `mulaiMenit`, dan `durasiDetik` untuk slide pengurus |
| `kategoriPemasukan` / `kategoriPengeluaran` | Daftar kategori dengan kata kunci (`kata`). Transaksi dimasukkan ke kategori pertama yang kata kuncinya cocok di awal kata pada keterangan. Yang tidak cocok masuk ke "Lainnya" |

### `data/personel-dkm.csv`

Kolom: `no,nama,jabatan`. Kolom `no` hanya untuk urutan di file. Tabel di layar menampilkan jabatan lalu nama.

### `data/laporan-keuangan.csv`

Kolom: `tanggal,jenis,keterangan,jumlah`.

- `tanggal`: format `YYYY-MM-DD`.
- `jenis`: `Masuk` untuk pemasukan atau `Keluar` untuk pengeluaran.
- `keterangan`: uraian transaksi. Dipakai untuk mengelompokkan ke kategori.
- `jumlah`: angka rupiah tanpa titik atau koma.

Laporan menampilkan bulan terbaru yang ada di file. Untuk bulan berikutnya, cukup tambahkan baris baru.

## Jadwal Shalat dan Ayat Harian

Data jadwal shalat dan ayat harian dibuat oleh [scripts/generate-data.mjs](scripts/generate-data.mjs). Script ini tidak memerlukan dependensi, hanya Node.js 18 atau lebih baru.

> **Catatan: jadwal bawaan adalah untuk Kota Jakarta (WIB).**
> `data/jadwal-sholat.json` berisi jadwal shalat 365 hari untuk **Kota Jakarta** (provinsi DKI Jakarta), zona WIB, mulai 2026-12-05 sampai 2027-12-04. Jika masjid berada di kota atau provinsi lain, buat ulang jadwalnya dengan langkah berikut.

### Membuat jadwal untuk kota lain

1. Cari nama provinsi yang tepat:

   ```bash
   curl https://equran.id/api/v2/shalat/provinsi
   ```

2. Cari nama kabupaten/kota di provinsi tersebut (ganti `Jawa Barat` dengan provinsi Anda):

   ```bash
   curl -X POST https://equran.id/api/v2/shalat/kabkota \
     -H "Content-Type: application/json" \
     -d '{"provinsi":"Jawa Barat"}'
   ```

3. Jalankan generator dengan nama yang tepat dari langkah 1 dan 2:

   ```bash
   node scripts/generate-data.mjs --provinsi "Jawa Barat" --kabkota "Kota Bandung"
   ```

4. Perbarui `masjid.alamat` dan, jika kota berada di luar WIB, `zonaWaktu` dan `zonaWaktuIana` di `data/konfigurasi.json`. Contoh untuk WITA: `Asia/Makassar`. Contoh untuk WIT: `Asia/Jayapura`.

**Opsi generator**

| Opsi | Default | Keterangan |
|---|---|---|
| `--provinsi` | `DKI Jakarta` | Nama provinsi sesuai equran.id |
| `--kabkota` | `Kota Jakarta` | Nama kabupaten/kota sesuai equran.id |
| `--mulai` | Hari ini (WIB) | Tanggal awal jadwal, format `YYYY-MM-DD` |
| `--hari` | `365` | Jumlah hari jadwal |
| `--seed` | `20261205` | Seed pengacakan ayat. Seed yang sama menghasilkan urutan yang sama |
| `--keluar` | `data/` | Folder tujuan output |
| `--berkas` | `jadwal-sholat.json` | Nama file jadwal di folder tujuan |
| `--hanya-jadwal` | mati | Tanpa nilai. Lewati pengambilan ayat dan tulis jadwal saja |

Generator menulis `jadwal-sholat.json` dan `quran.json`. Jika menjalankannya untuk kota lain, `quran.json` juga ditulis ulang. Hasilnya tetap sama selama `--seed` tidak berubah. Dengan `--hanya-jadwal`, hanya file jadwal yang ditulis.

**Perbarui jadwal setiap tahun.** Jadwal 365 hari habis pada tanggal terakhir di `periode.sampai`. Sesudah itu kartu waktu menampilkan `--:--`. Jalankan ulang generator sebelum tanggal tersebut, misalnya dengan `--mulai` diisi tanggal baru.

### Cadangan jadwal untuk provinsi lain (`jadwalsholat/`)

Folder [jadwalsholat/](jadwalsholat/) berisi jadwal 365 hari (2026-12-05 s/d 2027-12-04) yang sudah diunduh untuk 22 wilayah. Tujuannya sebagai cadangan jika equran.id atau sumber data tidak dapat diakses di masa depan. Dengan cadangan ini, masjid dapat langsung memakai jadwal wilayahnya tanpa mengunduh ulang.

| Wilayah | Kota acuan | Berkas |
|---|---|---|
| Jawa Barat | Kota Bandung | `jadwal-sholat-jawa-barat.json` |
| Jawa Tengah | Kota Semarang | `jadwal-sholat-jawa-tengah.json` |
| Jawa Timur | Kota Surabaya | `jadwal-sholat-jawa-timur.json` |
| DKI Jakarta | Kota Jakarta | `jadwal-sholat-dki-jakarta.json` (sama dengan `data/jadwal-sholat.json`) |
| Banten | Kota Serang | `jadwal-sholat-banten.json` |
| D.I. Yogyakarta | Kota Yogyakarta | `jadwal-sholat-di-yogyakarta.json` |
| Bali | Kota Denpasar | `jadwal-sholat-bali.json` |
| Sumatera Utara | Kota Medan | `jadwal-sholat-sumatera-utara.json` |
| Sumatera Selatan | Kota Palembang | `jadwal-sholat-sumatera-selatan.json` |
| Lampung | Kota Bandar Lampung | `jadwal-sholat-lampung.json` |
| Kalimantan Barat | Kota Pontianak | `jadwal-sholat-kalimantan-barat.json` |
| Kalimantan Selatan | Kota Banjarmasin | `jadwal-sholat-kalimantan-selatan.json` |
| Kalimantan Timur | Kota Samarinda | `jadwal-sholat-kalimantan-timur.json` |
| Sulawesi Selatan | Kota Makassar | `jadwal-sholat-sulawesi-selatan.json` |
| Sulawesi Tengah | Kota Palu | `jadwal-sholat-sulawesi-tengah.json` |
| Sulawesi Tenggara | Kota Kendari | `jadwal-sholat-sulawesi-tenggara.json` |
| Nusa Tenggara Barat | Kota Mataram | `jadwal-sholat-nusa-tenggara-barat.json` |
| Nusa Tenggara Timur | Kota Kupang | `jadwal-sholat-nusa-tenggara-timur.json` |
| Maluku | Kota Ambon | `jadwal-sholat-maluku.json` |
| Maluku Utara | Kota Ternate | `jadwal-sholat-maluku-utara.json` |
| Papua | Kota Jayapura | `jadwal-sholat-papua.json` |
| Papua Barat | Kota Sorong | `jadwal-sholat-papua-barat.json` |

Cara memakai cadangan: salin berkas yang sesuai ke `data/jadwal-sholat.json`, lalu perbarui `lokasi` dan `zonaWaktu` di `data/konfigurasi.json` bila perlu. Kota acuan dipilih satu per provinsi. Jika masjid berada di kota lain dalam provinsi yang sama, jadwalnya bisa berbeda beberapa menit, jadi jalankan generator dengan `--kabkota` yang sesuai.

Cadangan dibuat dengan perintah berikut. Semua unduhan dijalankan paralel:

```bash
node scripts/generate-data.mjs --provinsi "Jawa Barat" --kabkota "Kota Bandung" \
  --mulai 2026-12-05 --hari 365 --keluar jadwalsholat --hanya-jadwal \
  --berkas jadwal-sholat-jawa-barat.json
```

Pemilihan wilayah: tujuh wilayah pertama adalah permintaan khusus (Jawa, Jakarta, Banten, Yogyakarta, dan Bali). Untuk pulau lain dipilih tiga provinsi terbesar berdasarkan jumlah penduduk. Nusa Tenggara, Maluku, dan Papua hanya memiliki dua provinsi yang tersedia di equran.id di luar Bali, sehingga masing-masing hanya dua. Papua Selatan, Papua Tengah, Papua Pegunungan, dan Papua Barat Daya belum tersedia di daftar equran.id.

## Struktur Folder

```
index.html                  Aplikasi (HTML, CSS, dan JS dalam satu file)
data/
  konfigurasi.json          Identitas masjid, zona waktu, dan pengaturan tampilan
  jadwal-sholat.json        Jadwal shalat 365 hari
  quran.json                365 ayat harian (Arab dan terjemahan)
  personel-dkm.csv          Data pengurus DKM
  laporan-keuangan.csv      Transaksi keuangan
scripts/
  generate-data.mjs         Pembuat jadwal-sholat.json dan quran.json
jadwalsholat/               Cadangan jadwal 365 hari untuk 22 wilayah
docs/screenshots/           Tangkapan layar untuk README
```

## Sumber Data

| Data | Sumber | Catatan |
|---|---|---|
| Jadwal shalat (`data/jadwal-sholat.json`) | API jadwal shalat equran.id, https://equran.id/apidev/shalat | Data bersumber dari Kementerian Agama RI (Kemenag). Diambil lewat endpoint `POST https://equran.id/api/v2/shalat`. |
| Daftar provinsi dan kab/kota | API equran.id, https://equran.id/api/v2/shalat/provinsi dan `/shalat/kabkota` | Dipakai untuk memilih nama wilayah di generator. |
| Teks ayat Arab dan terjemahan Bahasa Indonesia (`data/quran.json`) | API Al-Qur'an equran.id, https://equran.id/apidev/v2 (endpoint `GET /api/v2/surat/{nomor}`) | Terjemahan dan teks Arab dari Kementerian Agama RI. |
| Pemilihan 365 ayat | `scripts/generate-data.mjs` | Dari seluruh 114 surat, dipilih ayat dengan teks Arab maksimal 10 kata dan terjemahan tidak kosong, lalu diacak dengan seed tetap. |
| Data pengurus dan keuangan (`data/*.csv`) | Contoh buatan | Nama dan angka hanya contoh untuk demo. Ganti dengan data masjid Anda. |
| Cadangan jadwal 22 wilayah (`jadwalsholat/`) | API jadwal shalat equran.id (Kemenag RI), diunduh pada 2026-12-05 | Dipakai sebagai cadangan jika equran.id tidak dapat diakses. |

Layanan equran.id bersifat publik dan tidak memerlukan kunci API. Jika layanan berubah atau tidak tersedia, generator akan berhenti dengan pesan galat dan file data lama tidak ditimpa. Dalam kondisi itu, gunakan berkas di `jadwalsholat/` seperti dijelaskan di atas.

## Lisensi Penggunaan

RahmaTimer gratis digunakan oleh masjid, DKM, dan pihak lain. Data jadwal shalat dan teks Al-Qur'an berasal dari sumber publik yang disebutkan di atas.
