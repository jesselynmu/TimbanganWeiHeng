# Timbangan BLE

Aplikasi web untuk menimbang lewat timbangan gantung **WeiHeng** (Bluetooth BLE) dan menyimpan riwayat penimbangan. Kasus pertama: menimbang ayam. Satuan: kg, lb, oz.

- **frontend/**: React + Vite + TypeScript + Tailwind, memakai Web Bluetooth
- **backend/**: Spring Boot (Java 21) + Spring Security + JWT + MySQL

Dokumen lengkap:
- [Dokumentasi Teknis](docs/DOKUMENTASI-TEKNIS.md) (API, deploy aaPanel, backup, backlog)
- [Manual Book](docs/MANUAL-BOOK.md) (untuk pengguna akhir)
- [CHANGELOG](CHANGELOG.md)

## Prasyarat

| Komponen | Versi |
|---|---|
| Java (JDK) | 21 |
| Node.js | 20.19+ atau 22+ |
| MySQL | 8 |
| Browser | Chrome atau Edge (laptop atau Android) |

Web Bluetooth hanya jalan di `https://` atau `http://localhost`. iOS Safari belum didukung.

## Setup dari nol

### 1. Database
Buat database MySQL, lalu buat tabel `user_weiheng` dan `weihings` (skema ada di Dokumentasi Teknis bagian Database). Tambahkan akun petugas (bagian Akun awal).

### 2. Backend
```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
# isi nilai DB_* dan JWT_SECRET di .env
./mvnw spring-boot:run    # Windows: mvnw.cmd spring-boot:run
```
Backend berjalan di `http://localhost:8080`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173`. Permintaan `/api` diteruskan otomatis ke `localhost:8080` oleh Vite.

## Environment variable (backend/.env)

Lihat `backend/.env.example`. Jangan pernah meng-commit `.env`.

## Menjalankan test

```bash
# frontend (27 test: protokol BLE, format, satuan, rentang tanggal)
cd frontend && npm test && npm run typecheck

# backend
cd backend && ./mvnw test
```

Jika `npm test` belum ada, tambahkan `"test": "vitest run"` di bagian `scripts` pada `frontend/package.json`.

## Build produksi

```bash
cd frontend && npm run build          # hasil di frontend/dist
cd backend && ./mvnw -DskipTests package   # hasil di backend/target/*.jar
```
Langkah deploy ke aaPanel ada di Dokumentasi Teknis.

## Peringatan sebelum deploy

Selama pengembangan, backend menerima password teks biasa di kolom `password`. **Ganti semua password ke hash BCrypt dan hapus blok "SEMENTARA" di `SecurityConfig.java` sebelum aplikasi bisa diakses dari internet.**