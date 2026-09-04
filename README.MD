# POS App - Aplikasi Kasir

Aplikasi Point of Sale (POS) berbasis web yang dibuat untuk membantu para pedagang mencatat dan mengelola penjualan mereka secara lebih spesifik dan terstruktur.

## 📋 Fitur

- **Manajemen Produk** — kelola data produk yang dijual
- **Kasir** — proses transaksi penjualan
- **Dashboard** — ringkasan data penjualan dan aktivitas toko
- **Riwayat Transaksi** — catatan lengkap semua transaksi yang pernah terjadi
- **Kelola Pengguna** — manajemen akses pengguna/karyawan
- **Kelola Supplier** — data supplier/pemasok barang

## 🛠️ Tech Stack

- **Frontend:** Next.js, Tailwind CSS
- **Backend:** Node.js
- **ORM:** Prisma
- **Database:** PostgreSQL

## 💡 Latar Belakang

Project ini dibuat untuk membantu pedagang yang ingin mengetahui dan mencatat lebih spesifik tentang apa yang mereka jual, sehingga pengelolaan bisnis jadi lebih rapi dan terukur.

## 🚀 Cara Menjalankan

1. Clone repository ini
   \`\`\`bash
   git clone https://github.com/Disaspersyy/pos-app-tugas.git
   \`\`\`
2. Install dependencies
   \`\`\`bash
   npm install
   \`\`\`
3. Setup environment variables (database URL, dll) di file `.env`
4. Jalankan migrasi database
   \`\`\`bash
   npx prisma migrate dev
   \`\`\`
5. Jalankan aplikasi
   \`\`\`bash
   npm run dev
   \`\`\`

## 👤 Dibuat oleh

Muhammad Affan Salim
