# Dokumentasi Teknis: Timbangan BLE

## 1. Arsitektur

```
Browser (React, Web Bluetooth) --BLE--> Timbangan WeiHeng
        |
        | HTTPS /api (JWT)
        v
Nginx (aaPanel) --> Spring Boot :8080 --> MySQL
```

- Browser membaca berat langsung dari timbangan (BLE), lalu mengirim hasilnya ke backend.
- Backend tidak berbicara dengan timbangan.
- Frontend dan backend sebaiknya satu domain (Nginx meneruskan `/api`), jadi tidak butuh CORS.

### Protokol timbangan (ringkas)
- Service `0xFFE0`. Notifikasi di `0xFFE1` (5 byte: berat, unit, status). Perintah ke `0xFFE2` (1 byte: tare, lock, ganti satuan).
- Satuan yang boleh disimpan: kg, lb, oz. Layar dua bagian (mis. lb:oz) ditolak.
- Detail kode ada di `frontend/src/ble/weiheng-protocol.ts`.

## 2. Database (MySQL 8)

Tabel yang dipakai:

- `user_weiheng`: `id`, `username`, `full_name`, `password`, `role` (`ADMIN` atau `PETUGAS`), `active`, `created_at`, `updated_at`
- `weihings`: data penimbangan (`user_id`, `weight_value`, `unit`, `weight_grams`, `weighed_at`, `raw_packet`, `battery_level`, `batch_label`, `note`, `created_at`, `deleted_at`, dan seterusnya)

Skema dikelola manual (`ddl-auto=none`, tanpa Flyway). Waktu disimpan **UTC**; tampilan WIB.

Kolom `unit` harus menerima `OZ`. Jika bertipe ENUM:
```sql
ALTER TABLE weihings MODIFY unit ENUM('G','KG','LB','OZ') NOT NULL;
```

Disarankan (sesuaikan nama kolom dengan tabel Anda):
```sql
ALTER TABLE user_weiheng ADD UNIQUE KEY uq_user_username (username);
CREATE INDEX idx_weihings_user_time ON weihings (user_id, weighed_at);
```

## 3. Akun awal

Akun dibuat langsung lewat SQL (tidak ada seeder atau halaman daftar). Satu petugas sekarang, skema mendukung banyak.

**Produksi (wajib): password di-hash BCrypt.**
```powershell
pip install bcrypt
python -c "import bcrypt; print(bcrypt.hashpw(b'PASSWORD_ANDA', bcrypt.gensalt(10)).decode())"
```
```sql
INSERT INTO user_weiheng (username, full_name, password, role, active, created_at, updated_at)
VALUES ('petugas1', 'Nama Petugas', '<HASH_BCRYPT>', 'PETUGAS', '1', UTC_TIMESTAMP(), UTC_TIMESTAMP());
```

**Ganti password:** `UPDATE user_weiheng SET password='<HASH_BARU>', updated_at=UTC_TIMESTAMP() WHERE username='petugas1';`

**Menonaktifkan petugas:** `UPDATE user_weiheng SET active='0' WHERE username='petugas1';` (berlaku langsung, karena status dicek di database tiap permintaan).

> Mode pengembangan: `SecurityConfig` menerima password teks biasa jika isi kolom tidak diawali `$2`. Hapus perilaku itu sebelum deploy (kembalikan ke `new BCryptPasswordEncoder()`).

## 4. Dokumentasi API

Base URL: `/api`. Semua endpoint kecuali login butuh header `Authorization: Bearer <token>`.

Format error seragam:
```json
{ "status": 400, "message": "...", "errors": [], "timestamp": "..." }
```

| Method | Path | Role | Keterangan |
|---|---|---|---|
| POST | `/api/auth/login` | publik | Login, mengembalikan token |
| GET | `/api/auth/me` | login | Data pengguna dari token |
| POST | `/api/weighings` | login | Simpan penimbangan |
| GET | `/api/weighings?from&to&page&size` | login | Daftar (filter tanggal, paginasi) |
| GET | `/api/weighings/{id}` | login | Detail |
| DELETE | `/api/weighings/{id}` | login | Hapus (soft delete) |

### Login
```json
// request
{ "username": "petugas1", "password": "..." }
// response 200
{ "token": "<jwt>", "user": { "id": 1, "username": "petugas1", "fullName": "...", "role": "PETUGAS" } }
```
Error: 400 (isian kosong), 401 (username atau password salah, atau akun nonaktif).

### Simpan penimbangan
```json
// request
{ "weightValue": 1.5, "unit": "KG", "weighedAt": "2026-12-03T08:40:00Z", "rawPacket": "0000960224", "batteryLevel": 3 }
```
- `unit`: `KG`, `LB`, `OZ` (`G` tetap dikenali untuk data lama)
- `weightValue`: lebih dari 0, maksimal 9 digit dengan 3 desimal
- `rawPacket`: 10 karakter hex
- `batteryLevel`: 0 sampai 4
- `weighedAt`: waktu ISO UTC, tidak boleh lebih dari 5 menit ke masa depan

Respons berisi `id`, `weightValue`, `unit`, `weightGrams`, `batteryLevel`, `rawPacket`, `batchLabel`, `note`, `weighedAt`, `createdAt`, `userId`, `recordedBy`. Error: 400 (validasi), 401.

### Daftar
Query `from` dan `to` berformat `yyyy-MM-dd` (zona `APP_TIMEZONE`). Respons:
```json
{ "items": [ ... ], "page": 0, "size": 20, "totalElements": 4, "totalPages": 1 }
```
`PETUGAS` hanya melihat data miliknya. `ADMIN` melihat semua.

### Detail dan hapus
Data milik orang lain (untuk `PETUGAS`) dan data yang sudah dihapus dijawab **404**.

### Konversi gram
1 lb = 453.59237 g, 1 oz = 28.349523125 g, 1 kg = 1000 g. Dihitung di server dengan `BigDecimal`, 3 desimal, pembulatan HALF_UP.

## 5. Panduan deploy (aaPanel)

Syarat: **domain atau subdomain** yang mengarah ke server dan **HTTPS**. Tanpa HTTPS, Bluetooth di HP dan tablet tidak akan jalan.

### a. Siapkan database
1. aaPanel > Database > MySQL > Add database. Catat nama, user, password.
2. Import tabel (bagian 2), lalu buat akun awal (bagian 3, dengan hash).

### b. Backend
1. Di laptop: `cd backend && ./mvnw -DskipTests package`. Ambil `backend/target/*.jar`.
2. Di server buat folder, mis. `/www/wwwroot/timbangan-api/`, lalu unggah jar dan buat `.env` di folder yang sama (isi dari `.env.example`, dengan `JWT_SECRET` baru yang kuat). `.env` dibaca dari folder tempat aplikasi dijalankan.
3. Jalankan sebagai layanan (salah satu):
   - aaPanel > Website > Java project (kalau tersedia di versi Anda), atau
   - Supervisor (App Store) dengan perintah `java -jar timbangan-api.jar` dan direktori kerja folder tadi.
4. Pastikan hanya Nginx yang boleh mengakses port 8080. Jangan buka 8080 di firewall. Opsional: tambah `server.address=127.0.0.1` di `application.properties`.

### c. Frontend
1. Di laptop: `cd frontend && npm run build`.
2. aaPanel > Website > Add site (domain Anda, PHP: Static). Unggah isi folder `dist/` ke root situs.

### d. Nginx (Website > Settings > Configuration file, di dalam blok `server`)
```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
location / {
    try_files $uri $uri/ /index.html;
}
```
Bagian `try_files` penting supaya membuka alamat seperti `/riwayat` langsung tidak 404.

### e. HTTPS
Website > SSL > Let's Encrypt > pilih domain > Apply, lalu aktifkan **Force HTTPS**.

### f. Uji
Buka `https://domain-anda` di Chrome Android, login, lalu coba Hubungkan Timbangan.

### Checklist sebelum go-live
- [ ] Semua password di-hash BCrypt dan blok "SEMENTARA" dihapus
- [ ] `JWT_SECRET` baru, kuat, berbeda dari lokal
- [ ] User database khusus aplikasi (bukan root)
- [ ] Port 8080 tertutup dari luar
- [ ] HTTPS aktif dan Force HTTPS menyala
- [ ] Backup database terjadwal

## 6. Backup database

aaPanel > Cron > Add task > Backup database, harian, simpan beberapa salinan terakhir. Atau manual:
```bash
mysqldump -u USER -p NAMA_DB > backup-$(date +%F).sql
```
Pulihkan: `mysql -u USER -p NAMA_DB < backup-YYYY-MM-DD.sql`. Simpan salinan di luar server.

## 7. Keputusan penting

| Keputusan | Alasan |
|---|---|
| Web (bukan aplikasi native) | Satu kode untuk laptop, HP, dan tablet |
| Web Bluetooth langsung dari browser | Tidak butuh perangkat tambahan |
| JWT stateless 24 jam, disimpan di `sessionStorage` | Sederhana; hilang saat tab ditutup |
| Status aktif dan role dicek ke database tiap permintaan | Menonaktifkan akun langsung berlaku |
| Gram dihitung di server | Satu sumber kebenaran |
| Soft delete | Data tidak benar-benar hilang |
| Waktu UTC di database | Menghindari masalah zona waktu |
| Berat disimpan dalam satuan aslinya + gram | Riwayat sesuai yang dilihat petugas |

## 8. Keterbatasan

- Hanya Chrome dan Edge (laptop dan Android). iOS Safari belum didukung.
- Butuh HTTPS atau localhost.
- Satu timbangan sekaligus, satu perangkat per sambungan BLE. Aplikasi bawaan timbangan harus diputus lebih dulu.
- Tidak ada mode offline: simpan butuh koneksi ke server.
- Jam perangkat dipakai sebagai waktu penimbangan; jam yang meleset lebih dari 5 menit ke depan ditolak.
- Tidak ada halaman admin; akun dikelola lewat SQL.

## 9. Backlog

| Prioritas | Item |
|---|---|
| Tinggi | Ganti password teks biasa ke BCrypt sebelum deploy (BUG-02) |
| Sedang | Batas percobaan login (BUG-05) |
| Sedang | Jumlah ekor, batch, dan catatan di form Timbang (butuh kolom `bird_count`) |
| Sedang | Test controller (MockMvc) dan test komponen React (BUG-07) |
| Sedang | Ubah password dari aplikasi |
| Rendah | Ekspor CSV, tampilan baterai di Riwayat |
| Rendah | Waktu penimbangan dari server (BUG-06) |
| Rendah | Dukungan iOS (Capacitor atau Bluefy), mode offline |
| Rendah | Halaman admin dan banyak role |
| Opsional | Unique username, indeks, dan foreign key di database |