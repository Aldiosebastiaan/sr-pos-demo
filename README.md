# SUMBER REJEKI POS

Aplikasi POS dan persediaan berbasis Vue 3 + Vite + Tailwind CSS 4, dengan acuan tampilan dan perilaku pada [design.md](./design.md).

## Menjalankan proyek

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Struktur folder

```text
src/
├── App.vue                    # Komposisi halaman dan penyedia konteks aplikasi
├── main.js                    # Entry point Vue
├── components/
│   ├── layout/                # Sidebar, header, dan footer
│   ├── ui/                    # Ikon dan dialog barang
│   └── invoice/               # Invoice bersama untuk pratinjau dan cetak
├── views/                     # Tampilan per halaman / area kerja
├── composables/
│   ├── usePos.js              # Menghubungkan state, navigasi, dan modul fitur
│   ├── usePosContext.js       # Kontrak provide/inject untuk mengakses konteks
│   ├── useCatalog.js          # Tambah, edit, dan nonaktifkan barang
│   ├── useSales.js            # Keranjang, penjualan, dan cetak ulang
│   ├── useExpenses.js         # Pencatatan dan perubahan pengeluaran
│   ├── useStockMovements.js   # Penerimaan, transfer, dan pengajuan restok
│   ├── useStocktake.js        # Penyesuaian stok fisik dan riwayatnya
│   └── useReports.js          # Ekspor laporan sesuai periode
├── services/
│   └── storage.js             # Akses penyimpanan browser
├── data/
│   └── initialState.js        # Katalog dan state awal
├── utils/
│   └── formatters.js          # Format Rupiah, angka, dan tanggal Jakarta
└── styles/
    ├── tokens.css             # Palet biru langit dan warna semantik
    ├── tailwind-theme.css     # Pemetaan token ke utility Tailwind CSS 4
    ├── index.css              # Entry stylesheet
    ├── app.css                # Tampilan dasar dan komponen
    ├── responsive.css         # Penyesuaian tablet dan ponsel
    ├── dashboard-theme.css    # Detail khusus komposisi dashboard
    ├── sidebar.css            # Rail, lekukan menu aktif, dan collapse sidebar
    └── print.css              # Layout cetak nota gulung 80 mm
```

## Alur arsitektur

`App.vue` membuat satu konteks melalui `usePos()` dan membagikannya menggunakan `provide`. Halaman dan komponen mengambil referensi yang dibutuhkan melalui `usePosContext()`. Semua halaman mengakses state yang sama sehingga perubahan stok dan transaksi langsung tercermin pada halaman terkait.

Logika fitur berada pada composable masing-masing, sedangkan `usePos.js` mengatur komposisi dan state bersama. Modul fitur menerima dependensinya melalui parameter sehingga tidak perlu mengakses komponen halaman. Akses `localStorage` dibatasi di `services/storage.js`.

Untuk menambah fitur, buat tampilan di `views/`, tempatkan logikanya di `composables/`, lalu hubungkan navigasi dan konteks melalui `usePos.js`. Komponen yang bisa digunakan ulang masuk ke `components/`; fungsi format tanpa state masuk ke `utils/`.

## Batas implementasi

Data masih disimpan pada `localStorage` dengan kunci `sr-pos-v1`. Login Owner/Kasir memakai akun uji lokal dan belum merupakan autentikasi atau otorisasi server. Ekspor laporan saat ini berupa CSV yang dapat dibuka di Excel. Backend, basis data, dan kelengkapan alur produksi perlu dikembangkan terpisah.

## Pratinjau dan penyimpanan penjualan

Pratinjau nota bersifat draft: keranjang tetap dapat diubah dan isi nota mengikuti perubahan barang. Penjualan disimpan dan stok dikurangi satu kali saat **Selesaikan Penjualan** ditekan, tanpa membuka dialog cetak. Setelah tersimpan, keranjang dikosongkan. **Cetak Nota** dan **Cetak Ulang Nota** hanya membuka dialog cetak untuk transaksi tersimpan yang sama tanpa mengurangi stok lagi. Tombol cetak nonaktif selama nota masih draft. Penjualan juga dapat diselesaikan langsung dari keranjang tanpa membuka pratinjau. Membatalkan dialog cetak tidak membatalkan transaksi yang sudah tersimpan.

Jalankan `npm test` untuk memeriksa alur pratinjau, penyimpanan transaksi, validasi stok, dan cetak ulang.

## Design token warna

Warna aplikasi terpusat pada `src/styles/tokens.css`. Tujuh token `--blue-*` mengikuti palet referensi; token semantik seperti `--color-primary`, `--color-text`, dan `--color-surface` dipakai oleh komponen. Untuk mengganti tema, ubah token tersebut tanpa mengganti warna di setiap selector. Tampilan cetak tetap menggunakan warna monokrom.

## Tailwind CSS

Tailwind CSS 4 terintegrasi melalui `@tailwindcss/vite` pada `vite.config.js`. Entry stylesheet tetap `src/styles/index.css`. Tidak diperlukan `tailwind.config.js`; konfigurasi tema menggunakan `@theme` pada `src/styles/tailwind-theme.css`.

Utility seperti `bg-brand`, `bg-page`, `text-ink`, `text-muted`, `border-line`, dan `shadow-card` menggunakan design token yang sama dengan CSS aplikasi. Satuan jarak Tailwind ditetapkan 4px agar konsisten dengan desain POS.

```html
<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
  <section class="panel">
    <div class="overflow-x-auto">...</div>
    <button class="primary">Simpan</button>
  </section>
</div>
```

Gunakan utility langsung untuk layout dan responsivitas. Kelas bersama seperti `.panel`, `.primary`, `.secondary`, dan `.icon-button` memakai `@apply` agar konsisten pada semua halaman. CSS khusus tetap digunakan untuk lekukan sidebar, ilustrasi dashboard, dan invoice cetak.

Urutan layer adalah `theme`, `base`, `components`, lalu `utilities`. Styles aplikasi berada pada layer `components`, sehingga utility pada template dapat mengganti propertinya. Preflight tidak diimpor karena aplikasi sudah mempunyai base styles sendiri; ini menjaga formulir, tabel, dan nota cetak selama integrasi. Aturan cetak tetap di luar layer agar layout invoice mengalahkan utility tampilan layar.

Referensi: [instalasi Vite](https://tailwindcss.com/docs/installation/using-vite), [theme variables](https://tailwindcss.com/docs/theme), dan [integrasi tanpa Preflight](https://tailwindcss.com/docs/preflight).

### Penerapan di seluruh UI

Seluruh halaman menggunakan utility Tailwind untuk layout, jarak, responsivitas, tipografi, dan perataan tabel. Komponen bersama seperti tombol, kartu, input, dan sidebar menggunakan utility langsung atau `@apply`. CSS yang tersisa menangani base styles, detail turunan komponen, bentuk lekukan sidebar, dekorasi dashboard, serta cetak. Aturan layout lama yang sudah dipindahkan ke template dan selector yang tidak lagi dipakai telah dihapus; style sidebar dipusatkan pada `sidebar.css`.

Logo dikelola oleh `StoreLogo.vue` menggunakan `/public/logo.png`: ukuran sidebar 32px dan nota 60px. Gambar memakai `object-cover` dalam bingkai persegi agar simbol tetap proporsional tanpa ruang kosong berlebih. Hamburger hanya terlihat pada sidebar yang diciutkan; tombol layout di kanan identitas toko digunakan untuk menciutkan sidebar penuh.

Tipografi global menggunakan Poppins dengan bobot 400, 500, 600, dan 700. Keluarga font dikelola melalui `--font-family-sans` di `tokens.css` dan dipakai oleh utility `font-sans`, seluruh kontrol formulir, sidebar, dan nota.

## Ikon

Semua ikon UI menggunakan Lucide (`@lucide/vue`) melalui `AppIcon.vue`, dengan garis outline 2px, ujung membulat, dan warna mengikuti konteks. Hanya ikon yang digunakan aplikasi yang diimpor. Efek glassmorphism ikon telah dihapus; logo toko tetap menggunakan `StoreLogo.vue`.

## Login Owner dan Kasir

Halaman awal adalah `LoginView.vue` dengan pilihan Owner dan Kasir. Akun lokal untuk pengujian UI:

| Peran | Nama pengguna | Kata sandi | Halaman setelah masuk |
| ----- | ------------- | ---------- | --------------------- |
| Owner | `owner`       | `owner123` | Dashboard             |
| Kasir | `kasir`       | `kasir123` | Penjualan / POS       |

`useLocalAuth.js` menangani alur login prototipe, validasi peran akun uji, dan keluar akun. Login tidak disimpan saat halaman dimuat ulang. Tombol Keluar di sidebar menghapus state formulir dan keranjang yang belum disimpan; data transaksi yang telah tersimpan tetap tersedia.

Akun di atas bersifat publik untuk mencoba UI, bukan akun produksi. Sebelum digunakan untuk operasional, ganti validasi lokal dengan autentikasi backend, sesi aman, dan otorisasi setiap API di server. Pergantian peran melalui dropdown sidebar sudah dihapus.

## Animasi antarmuka

`src/styles/motion.css` mengatur animasi masuk pada login, pergantian halaman, kartu, enam baris pertama tabel, dialog, pratinjau nota, dan pesan status. Kontainer halaman menggunakan key menu agar animasi berjalan kembali saat berpindah halaman; state transaksi tetap dikelola pada composable bersama. Durasi utama 360ms dengan stagger singkat pada kartu. Animasi dinonaktifkan saat mencetak dan ketika `prefers-reduced-motion` aktif.

## Dasar stok dan harga penjualan

`src/utils/salesCalculation.js` menjadi sumber perhitungan per barang. Dakron dengan satuan stok kg memakai berat hasil penimbangan untuk qty nota dan pengurangan stok; input jumlah terpisah tidak ditampilkan. Busa dengan satuan lembar memakai jumlah lembar utuh untuk stok, serta berat aktual untuk harga berbasis kg. Busa D30 memakai lembar untuk stok maupun harga. Jumlah lembar, berat, satuan stok, dan dasar harga disimpan secara terpisah pada detail penjualan.

Validasi menolak nilai kosong, nol, negatif, bukan angka, dan tak hingga; jumlah barang dengan satuan lembar/pcs/kaleng harus bilangan bulat. Kebutuhan stok dijumlahkan per produk di seluruh keranjang dan diperiksa lagi sebelum penyimpanan. Jika stok tidak cukup atau satuan master berubah, penjualan tidak disimpan dan stok tetap utuh. Cetak ulang menggunakan detail tersimpan tanpa pengurangan stok baru.

## Kartu stok demo

Menu **Kartu Stok** dan tombol pada daftar Persediaan membuka riwayat per barang. Owner memilih Gudang, Toko, atau Transit; Kasir hanya melihat Toko. Ringkasan periode berisi saldo awal, masuk, keluar, penyesuaian, dan saldo akhir. Periode tanpa mutasi tetap membawa saldo terakhir sebelumnya.

`services/stockLedger.js` memvalidasi seluruh perubahan sebelum menerapkannya, memperbarui saldo, dan mencatat referensi, waktu, lokasi, satuan, pelaku, serta keterangan. Penjualan, penerimaan supplier, kedua tahap transfer, dan opname memakai layanan ini. Draft dan persetujuan restok belum mengubah stok. Cetak ulang tidak menambah mutasi. Penyesuaian stok opname menyimpan angka selisih bertanda positif/negatif dan referensi yang sama dengan riwayat opname.

Saat pertama dijalankan setelah pembaruan, saldo lokal yang sudah ada menjadi **Saldo awal**. Riwayat transaksi sebelum kartu stok diaktifkan tidak diputar ulang agar stok tidak berubah dua kali. Ledger disimpan bersama data demo pada `localStorage`; tidak memerlukan backend atau database. Barang nonaktif tetap tersedia dalam pilihan kartu stok untuk penelusuran riwayat. Satuan stok barang yang memiliki saldo atau riwayat mutasi tidak dapat diganti agar saldo tetap konsisten.

## Harga eceran dan grosir

Master Barang memiliki harga eceran (`price`) dan harga grosir (`wholesalePrice`) untuk dasar harga yang sama. Harga grosir boleh dikosongkan; pilihan Grosir pada POS nonaktif sampai nilainya diatur. Data lama tetap memakai harga awal sebagai harga eceran tanpa membuat harga grosir otomatis.

Kasir memilih jenis harga per barang sebelum menambah ke keranjang. Keranjang boleh berisi eceran dan grosir sekaligus, termasuk untuk barang yang sama. Detail nota menyimpan `priceType`, harga satuan, qty, dan total sebagai snapshot. Perubahan harga master atau pilihan jenis harga berikutnya tidak menghitung ulang baris yang sudah ditambahkan atau transaksi tersimpan. Kuantitas dan pengurangan stok tetap mengikuti satuan barang, tanpa dipengaruhi jenis harga.

## Metode pembayaran demo

POS menyediakan Tunai, Transfer, QRIS, dan KasBon per transaksi, dengan default Tunai. Metode disimpan saat Selesaikan Penjualan dan ditampilkan pada nota, Riwayat Penjualan, Laporan, serta kolom Pembayaran pada ekspor CSV. Pergantian metode saat draft memperbarui pratinjau; transaksi tersimpan dan cetak ulang mempertahankan metode aslinya. Penjualan lama tanpa field metode ditampilkan sebagai Tunai sesuai perilaku demo sebelumnya. Transaksi berikutnya kembali ke default Tunai.

Pilihan ini hanya mencatat metode pembayaran untuk demo, tanpa integrasi bank atau payment gateway dan tanpa menghasilkan kode QR pembayaran.

## KasBon pelanggan

Menu **KasBon** tersedia untuk Owner dan Kasir. Keduanya dapat membuat, melihat, mengedit, dan menghapus catatan kasbon manual. Kasbon yang dihasilkan POS mempertahankan identitas nota dan nominal asal; pembayaran, kontak, jatuh tempo, dan catatan dapat diperbarui, sedangkan penghapusan diblokir untuk menjaga keterkaitan transaksi. Form mencakup tanggal, nama pelanggan, kontak opsional, nominal, jumlah yang sudah dibayar, jatuh tempo opsional, referensi nota opsional, serta catatan. Nama pelanggan yang pernah dicatat tersedia sebagai saran input. Nomor referensi kasbon dibuat otomatis dan tidak berubah saat diedit.

Status **Belum lunas**, **Sebagian dibayar**, atau **Lunas** dihitung dari nominal dan jumlah dibayar. Sisa kasbon serta tiga kartu ringkasan mengikuti periode dan pencarian pada tabel. Filter default Hari ini memakai pola periode bersama, termasuk rentang tanggal. Pembayaran dalam tahap demo dicatat sebagai total manual melalui formulir edit, belum berupa riwayat cicilan terpisah.

Data disimpan pada array `kasbons` dalam penyimpanan browser yang sama. Catatan lama tetap dipertahankan saat field baru ditambahkan. Kasbon manual tetap merupakan catatan tersendiri. Penjualan POS dengan metode KasBon otomatis menghasilkan satu catatan utang. Pembayaran melalui formulir edit tidak membuat penjualan, mutasi stok, atau penerimaan uang baru di laporan.

### KasBon dari POS

Kasir memilih KasBon pada Metode pembayaran, lalu memilih pelanggan yang sudah tercatat atau **+ Pelanggan baru** untuk mengisi nama dan kontak opsional. Pratinjau menyimpan snapshot pelanggan tanpa mencatat utang. Selesaikan Penjualan memvalidasi pelanggan dan stok, menyimpan nota, mengurangi stok satu kali, serta membuat kasbon sejumlah total nota dengan pembayaran awal nol dan status Belum lunas. Pelanggan baru kemudian tersedia pada pilihan transaksi berikutnya.

Detail penjualan menyimpan `customer` dan `kasbonId`; catatan kasbon menyimpan `sourceSaleId` serta `invoiceRef`. Cetak ulang maupun penekanan tombol selesai berulang tidak menambah utang. Perubahan metode menjadi pembayaran biasa sebelum penyelesaian tidak menghasilkan kasbon. Laporan tetap menghitung nilai seluruh penjualan, termasuk KasBon; angka Pemasukan bukan saldo kas diterima.

## Pagination tabel

`components/ui/PaginatedTable.vue` menyediakan pagination bersama menggunakan `composables/usePagination.js`. Tabel memakai scoped slot `rows` untuk menampilkan halaman aktif dan `start` untuk offset indeks pada aksi yang mengakses array asli. Default 10 baris (ringkasan stok rendah 5), dengan pilihan 5, 10, 25, atau 50 baris serta navigasi pertama/sebelumnya/nomor/berikutnya/terakhir.

Pagination diterapkan setelah filter dan pencarian. Perubahan filter mengembalikan halaman pertama; penghapusan data menyesuaikan nomor halaman agar tidak membuka halaman kosong. Ringkasan, subtotal, dan ekspor CSV tetap menghitung seluruh data yang sesuai filter. Konfirmasi mutasi memproses seluruh baris yang memenuhi syarat dalam periode terpilih, termasuk halaman lainnya, dengan jumlah ditampilkan sebelum konfirmasi.

Keranjang dan pratinjau nota menampilkan seluruh barang tanpa pagination. Pratinjau dan nota cetak menggunakan `InvoiceItems.vue` agar seluruh detail barang tetap konsisten.

```vue
<PaginatedTable :items="products" :reset-key="[search, period]" label="Barang" v-slot="{ rows }">
  <div class="overflow-x-auto">
    <table>
      <tbody>
        <tr v-for="product in rows" :key="product.id">
          <td>{{ product.name }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</PaginatedTable>
```

## Nota kertas gulung

Nota menggunakan lebar nominal 80 mm dengan area isi 72 mm dan margin dalam 4 mm di setiap sisi. Pratinjau dan cetak memakai layout yang sama: tabel bergaris dengan kolom Nama Barang/Harga, Lbr, Qty beserta satuan harga, dan Jumlah. Harga satuan berada di bawah nama barang. Tinggi konten mengikuti banyaknya barang.

Pilih media roll 80 mm yang sesuai pada driver printer dan cetak pada skala 100%, tanpa header/footer browser. CSS tidak memaksa tinggi halaman tertentu atau ukuran A5; panjang halaman dan pemotongan tetap mengikuti kemampuan driver printer. Lebar area cetak perlu dikonfirmasi melalui model printer dan uji cetak fisik.
