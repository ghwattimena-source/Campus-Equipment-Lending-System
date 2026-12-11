
# Campus Equipment Lending System

## Informasi Kelompok

**Nama Kelompok:** [Masukkan Nama Kelompok]

### Anggota Kelompok

| No. | Nama | NIM |
|---|---|---|
| 1 | Riffqi Dava Sundara | 103012580028 |
| 2 | Maharani Tyasworo | 103012580043 |
| 3 | Godwin Halley Wattimena | 103012580020 |
| 4 | Rafie Novianto Sudrajat | 103012500133 |

---

# Panduan Instalasi dan Penggunaan

## 1. Persiapan

Sebelum menjalankan aplikasi, pastikan perangkat sudah memiliki perangkat lunak berikut:

- Python versi 3.11 atau lebih baru.
- pip (Python Package Installer).
- Visual Studio Code.
- Web Browser (Google Chrome, Microsoft Edge, atau lainnya).
- Ekstensi Live Server pada Visual Studio Code.

## 2. Mengunduh dan Membuka Project

1. Unduh atau clone repository project dari GitHub.
2. Jika project diunduh dalam bentuk ZIP, ekstrak terlebih dahulu.
3. Buka Visual Studio Code.
4. Pilih menu **File → Open Folder**.
5. Pilih folder `Campus-Equipment-Lending-System`.

## 3. Konfigurasi Backend

1. Buka terminal pada Visual Studio Code.
2. Pastikan terminal berada di direktori utama project.
3. Buat virtual environment menggunakan perintah:

```bash
python -m venv venv
```

4. Aktifkan virtual environment menggunakan perintah berikut (Windows PowerShell):

```powershell
.\venv\Scripts\Activate.ps1
```

5. Instal seluruh library yang dibutuhkan:

```bash
pip install -r backend/requirements.txt
```

## 4. Menjalankan Backend

1. Pastikan virtual environment sudah aktif.
2. Jalankan server Flask menggunakan perintah:

```bash
python backend/app.py
```

3. Jika berhasil, backend dapat diakses melalui alamat:

http://127.0.0.1:5000/

4. Biarkan terminal tetap berjalan selama aplikasi digunakan.

## 5. Menjalankan Frontend

1. Buka folder `frontend` pada Visual Studio Code.
2. Buka file `index.html`.
3. Klik kanan pada area editor.
4. Pilih **Open with Live Server**.
5. Aplikasi akan terbuka secara otomatis melalui browser.

Pastikan backend Flask sudah berjalan sebelum mengakses aplikasi.

## 6. Akun untuk Pengujian

Berikut akun yang dapat digunakan untuk mengakses aplikasi.

### Akun Admin

- Email: admin@campus.ac.id
- Password: admin123

### Akun Mahasiswa

- Email: student@campus.ac.id
- Password: student123

## 7. Catatan

- Backend harus tetap berjalan selama aplikasi digunakan.
- Aplikasi menggunakan penyimpanan data sementara (in-memory).
- Data akan kembali ke kondisi awal ketika server backend dijalankan ulang.
- Akun di atas disediakan untuk keperluan pengujian aplikasi.
