# Changelog

## v1.0.0 (2026-12-03)

### Ditambahkan
- Koneksi BLE ke timbangan WeiHeng (Web Bluetooth) dengan sambung ulang otomatis.
- Halaman Timbang: berat langsung, ganti satuan, Tare, Simpan Berat.
- Alur simpan: jika berat belum terkunci, aplikasi mengunci dulu, menyimpan, lalu membuka kunci.
- Login petugas (JWT, berlaku 24 jam) dari tabel `user_weiheng`.
- Riwayat penimbangan: filter tanggal (bawaan satu bulan terakhir), paginasi, detail, hapus (soft delete).
- Backend menghitung berat dalam gram (BigDecimal) dari kg, lb, atau oz.
- Halaman `/debug` untuk melihat paket mentah dari timbangan.

### Diubah
- Tampilan frontend didesain ulang dengan skema hijau `#005b24`.
- Satuan yang bisa disimpan: kg, lb, oz (sebelumnya direncanakan g; ternyata satuan ketiga di alat adalah oz).
- Kolom "Setara (kg)" tidak lagi menampilkan `1.300` untuk 1,3 kg (titik terbaca ribuan di Indonesia); kini `1.3`.
- Riwayat dan tombol Reset memakai rentang satu bulan terakhir.

### Diketahui / ditunda
Lihat bagian Backlog di Dokumentasi Teknis.