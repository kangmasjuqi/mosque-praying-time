#!/usr/bin/env node
/**
 * Generator data RahmaTimer: jadwal shalat 365 hari & ayat Al-Qur'an harian.
 *
 * Sumber: API publik equran.id (data Kementerian Agama RI).
 *   - Jadwal shalat : POST https://equran.id/api/v2/shalat
 *   - Teks ayat     : GET  https://equran.id/api/v2/surat/{nomor}
 *   - Daftar wilayah: POST https://equran.id/api/v2/shalat/kabkota
 *
 * Pemakaian (Node.js 18+, tanpa dependensi):
 *   node scripts/generate-data.mjs
 *   node scripts/generate-data.mjs --provinsi "Jawa Barat" --kabkota "Kota Bandung"
 *   node scripts/generate-data.mjs --mulai 2027-01-01 --keluar /tmp/data-baru
 *
 * Opsi:
 *   --provinsi  Nama provinsi sesuai equran.id   (default: DKI Jakarta)
 *   --kabkota   Nama kab/kota sesuai equran.id   (default: Kota Jakarta)
 *   --mulai     Tanggal awal YYYY-MM-DD, zona WIB (default: hari ini)
 *   --hari      Jumlah hari jadwal               (default: 365)
 *   --seed      Seed pengacakan ayat             (default: 20261205)
 *   --keluar    Folder output                    (default: data/)
 *   --berkas    Nama file jadwal                 (default: jadwal-sholat.json)
 *   --hanya-jadwal  Lewati ayat, tulis jadwal saja (tanpa nilai)
 *
 * Output: jadwal-sholat.json dan quran.json. Ayat dipilih secara acak
 * dengan seed tetap, sehingga hasil dapat diulang.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://equran.id/api/v2';
const JUMLAH_AYAT = 365;
const MAKS_KATA_ARAB = 10;
const BASIS_LOKASI = dirname(dirname(fileURLToPath(import.meta.url)));

const args = {};
const daftarArgumen = process.argv.slice(2);
for (let i = 0; i < daftarArgumen.length; i++) {
  if (!daftarArgumen[i].startsWith('--')) continue;
  const nilai = daftarArgumen[i + 1];
  if (nilai === undefined || nilai.startsWith('--')) {
    args[daftarArgumen[i].slice(2)] = 'true';
  } else {
    args[daftarArgumen[i].slice(2)] = nilai;
    i++;
  }
}

const provinsi = args.provinsi ?? 'DKI Jakarta';
const kabkota = args.kabkota ?? 'Kota Jakarta';
const hari = Number(args.hari ?? 365);
const seed = Number(args.seed ?? 20261205);
const keluar = resolve(BASIS_LOKASI, args.keluar ?? 'data');
const berkasJadwal = args.berkas ?? 'jadwal-sholat.json';
const hanyaJadwal = args['hanya-jadwal'] === 'true';

const hariIniWib = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
const mulai = args.mulai ?? hariIniWib();

const ambilJson = async (url, opsi) => {
  const r = await fetch(url, opsi);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const body = await r.json();
  return body.data;
};

// Jadwal: satu permintaan per bulan, lalu disaring ke rentang tanggal
async function ambilJadwal() {
  const awal = new Date(`${mulai}T00:00:00Z`);
  const akhir = new Date(awal.getTime() + (hari - 1) * 86400000);
  const baris = new Map();
  for (let bulan = new Date(Date.UTC(awal.getUTCFullYear(), awal.getUTCMonth(), 1));
    bulan <= akhir; bulan = new Date(Date.UTC(bulan.getUTCFullYear(), bulan.getUTCMonth() + 1, 1))) {
    const data = await ambilJson(`${API}/shalat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        provinsi, kabkota, bulan: bulan.getUTCMonth() + 1, tahun: bulan.getUTCFullYear()
      })
    });
    data.jadwal.forEach(h => baris.set(h.tanggal_lengkap, h));
  }
  const jadwal = [];
  for (let t = awal.getTime(); t <= akhir.getTime(); t += 86400000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const h = baris.get(iso);
    if (!h) throw new Error(`Jadwal tidak ditemukan untuk ${iso}`);
    jadwal.push({
      tanggal: iso, subuh: h.subuh, terbit: h.terbit, dzuhur: h.dzuhur,
      ashar: h.ashar, maghrib: h.maghrib, isya: h.isya
    });
  }
  return jadwal;
}

// Ayat: ambil seluruh 114 surat, saring ayat pendek yang punya terjemahan,
// lalu acak dengan Fisher-Yates memakai LCG berseed
async function ambilAyat() {
  const kandidat = [];
  for (let n = 1; n <= 114; n++) {
    const surat = await ambilJson(`${API}/surat/${n}`);
    for (const a of surat.ayat) {
      const kataArab = a.teksArab.trim().split(/\s+/).length;
      if (kataArab > MAKS_KATA_ARAB || !a.teksIndonesia?.trim()) continue;
      kandidat.push({
        surah: surat.namaLatin, nomorSurah: surat.nomor, nomorAyat: a.nomorAyat,
        arab: a.teksArab.trim(), terjemahan: a.teksIndonesia.trim()
      });
    }
  }
  let status = seed >>> 0;
  const acak = () => {
    status = (Math.imul(1664525, status) + 1013904223) >>> 0;
    return status / 4294967296;
  };
  for (let i = kandidat.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [kandidat[i], kandidat[j]] = [kandidat[j], kandidat[i]];
  }
  return kandidat.slice(0, JUMLAH_AYAT);
}

const jadwal = await ambilJadwal();
const ayat = hanyaJadwal ? [] : await ambilAyat();
const akhirTanggal = jadwal.at(-1).tanggal;

const dataJadwal = {
  keterangan: `Jadwal shalat ${hari} hari untuk wilayah ${kabkota} (WIB). Sumber: equran.id (data Kementerian Agama RI).`,
  sumber: 'https://equran.id/apidev/shalat',
  zonaWaktu: 'WIB',
  lokasi: { provinsi, kabkota },
  periode: { dari: mulai, sampai: akhirTanggal },
  jadwal
};
const dataQuran = {
  keterangan: `${ayat.length} ayat pendek acak. Hari ke-N dalam tahun menampilkan ayat ke-N dari daftar ini.`,
  sumber: 'https://equran.id/apidev/v2 (teks Arab & terjemahan Kementerian Agama RI)',
  ayat
};

await mkdir(keluar, { recursive: true });
await writeFile(join(keluar, berkasJadwal), JSON.stringify(dataJadwal, null, 2) + '\n');
if (!hanyaJadwal) {
  await writeFile(join(keluar, 'quran.json'), JSON.stringify(dataQuran, null, 2) + '\n');
}
console.log(`Selesai: ${jadwal.length} hari jadwal (${mulai} s/d ${akhirTanggal}) ${kabkota} -> ${join(keluar, berkasJadwal)}`);
