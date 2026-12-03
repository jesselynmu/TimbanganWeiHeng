# Manual Book: Timbangan BLE

## Daftar isi
1. Pendahuluan
2. Persiapan
3. Panduan Petugas
4. Hak akses
5. Pertanyaan umum dan pemecahan masalah
6. Kontak bantuan

## 1. Pendahuluan

Aplikasi ini dipakai untuk menimbang dengan timbangan gantung WeiHeng dan menyimpan hasilnya. Setiap hasil timbangan tercatat lengkap dengan waktu dan nama petugas, jadi tidak perlu menulis manual.

Pengguna: petugas penimbangan.

## 2. Persiapan

**Yang dibutuhkan**
- Timbangan WeiHeng yang sudah menyala dan berisi baterai.
- Laptop atau HP Android dengan Bluetooth aktif.
- Browser **Chrome** atau **Edge**. Safari di iPhone belum bisa.
- Username dan password dari pengelola.

**Masuk (login)**
1. Buka alamat aplikasi di browser.
2. Isi **Username** dan **Password**. Klik ikon mata untuk melihat password.
3. Klik **Masuk**.

[Screenshot: halaman Masuk]

Anda tetap masuk selama 24 jam atau sampai menutup tab. Setelah itu masuk lagi.

## 3. Panduan Petugas

### Tugas 1: Menyambungkan timbangan
1. Nyalakan timbangan. Pastikan aplikasi bawaan timbangan di HP **tidak sedang terhubung**.
2. Buka menu **Timbang**.
3. Klik **Hubungkan Timbangan**.
4. Browser menampilkan daftar perangkat. Pilih **WeiHeng**, lalu klik **Pair** atau **Hubungkan**.
5. Tunggu sampai tulisan **Timbangan terhubung** muncul dan angka berat tampil.

Jika HP meminta izin **Perangkat di sekitar** atau **Lokasi**, pilih **Izinkan**. Ini diperlukan supaya Bluetooth bisa mencari timbangan.

[Screenshot: halaman Timbang, sudah terhubung]

### Tugas 2: Menimbang dan menyimpan
1. Gantungkan beban pada timbangan.
2. Tunggu angka diam. Tulisan **Terkunci** berarti berat sudah stabil.
3. Klik **Simpan Berat**.
4. Pesan hijau **Tersimpan** muncul, dan hasilnya tampil di bagian **Terakhir disimpan**.

Jika berat masih bergoyang, aplikasi akan menahan angkanya sebentar sebelum menyimpan.

[Screenshot: pesan Tersimpan]

### Tugas 3: Mengganti satuan
Klik **kg**, **lb**, atau **oz** di bawah angka berat. Satuan di layar timbangan ikut berubah.

Satuan lain di timbangan (mis. jin atau lb:oz) tidak bisa disimpan. Aplikasi akan meminta Anda memilih kg, lb, atau oz.

### Tugas 4: Menolkan (Tare)
Untuk menolkan timbangan, mis. saat memakai wadah: pasang wadah, tunggu diam, lalu klik **Tare**. Angka menjadi 0 dan beban berikutnya dihitung tanpa wadah.

### Tugas 5: Melihat riwayat
1. Buka menu **Riwayat**.
2. Secara bawaan tampil data satu bulan terakhir.
3. Untuk tanggal lain, isi **Dari** dan **Sampai**, lalu klik **Terapkan**.
4. Klik **Reset** untuk kembali ke satu bulan terakhir.
5. Klik **Detail** (di HP: ketuk baris) untuk melihat rincian.

Kolom **Setara (kg)** menunjukkan berat dalam kilogram. Angka memakai **titik sebagai desimal**: `1.3` artinya satu koma tiga kilogram.

[Screenshot: halaman Riwayat]

### Tugas 6: Menghapus data yang salah
1. Buka **Riwayat**, lalu **Detail** pada data yang salah.
2. Klik **Hapus**, lalu **Ya, hapus**.

Data yang dihapus tidak tampil lagi di Riwayat. Hapus hanya data yang benar-benar salah.

### Tugas 7: Memutus dan keluar
- Klik **Putus** di halaman Timbang untuk memutus timbangan.
- Klik lingkaran huruf nama Anda di kanan atas, lalu **Keluar**.

## 4. Hak akses

| Tugas | Petugas | Admin |
|---|---|---|
| Masuk | Ya | Ya |
| Menimbang dan menyimpan | Ya | Ya |
| Melihat riwayat milik sendiri | Ya | Ya |
| Melihat riwayat petugas lain | Tidak | Ya |
| Menghapus data milik sendiri | Ya | Ya |

Akun dibuat dan dinonaktifkan oleh pengelola sistem, bukan dari aplikasi.

## 5. Pertanyaan umum dan pemecahan masalah

**Timbangan tidak muncul di daftar perangkat**
- Pastikan timbangan menyala dan Bluetooth HP atau laptop aktif.
- Putuskan aplikasi bawaan timbangan (satu timbangan hanya bisa disambung ke satu aplikasi).
- Matikan lalu nyalakan lagi timbangan, lalu klik **Hubungkan Timbangan** lagi.
- Di HP, izinkan **Perangkat di sekitar** atau **Lokasi** untuk browser.

**Muncul pesan "Browser ini tidak mendukung Web Bluetooth"**
Pakai Chrome atau Edge di laptop atau Android. Safari di iPhone belum bisa.

**Koneksi putus sendiri**
Aplikasi mencoba menyambung ulang otomatis. Jika gagal, klik **Sambung ulang**. Pastikan timbangan masih menyala dan dekat.

**Angka berat menjadi redup**
Timbangan sedang terputus. Angka yang tampil adalah yang terakhir. Sambungkan lagi sebelum menyimpan.

**Tulisan O_Ld**
Beban melebihi batas timbangan. Kurangi beban. Data overload tidak bisa disimpan.

**Pesan "Timbangan tidak mengunci"**
Tunggu beban benar-benar diam, lalu klik **Simpan Berat** lagi.

**Pesan "Satuan ... tidak bisa disimpan"**
Ganti satuan ke kg, lb, atau oz.

**Pesan "Berat harus lebih dari 0"**
Tidak ada beban atau berat 0. Timbang dulu bebannya.

**Tidak bisa masuk**
Periksa username dan password (huruf besar dan kecil dibedakan). Jika tetap gagal, hubungi pengelola, mungkin akun Anda dinonaktifkan.

**Tiba-tiba kembali ke halaman Masuk**
Masa masuk (24 jam) sudah habis. Masuk lagi.

**Pesan "Tidak dapat terhubung ke server"**
Periksa koneksi internet. Jika internet baik, hubungi pengelola.

**Berat di Riwayat berbeda dengan angka di timbangan**
Riwayat menampilkan angka dan satuan yang sama seperti saat disimpan. Kolom Setara hanya perubahan ke kg, jadi bisa tampak berbeda kalau Anda menimbang dalam lb atau oz (1 lb = 0.454 kg, 1 oz = 0.028 kg).

## 6. Kontak bantuan

Nama pengelola : Jesselyn Mu