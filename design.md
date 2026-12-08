# Pedoman Desain Aplikasi SUMBER REJEKI

## 1. Tujuan

Aplikasi POS dan persediaan untuk toko busa serta material jok SUMBER REJEKI. Aplikasi membantu owner memantau gudang dan toko, serta membantu kasir menjalankan penjualan, penerimaan barang, pengajuan restok, pengeluaran, dan laporan.

Dokumen ini mempertahankan kebutuhan dan interaksi yang sudah disepakati pada desain demo. Gambar **Ultimate Football Manager Ui Kit Dashboard.jpg** menjadi referensi arah visual untuk pengembangan tampilan berikutnya. Arahan visual di dokumen ini belum berarti seluruh gaya referensi sudah diterapkan pada demo.

## 2. Referensi dan karakter visual

Ambil karakter berikut dari gambar referensi:

- Sidebar vertikal yang tenang dengan ikon dan label menu.
- Warna biru langit sebagai aksen utama untuk navigasi aktif dan tindakan penting.
- Latar lembut biru langit sesuai palet terbaru dari referensi Холст.jpg.
- Kartu berwarna terang, sudut membulat, dan bayangan halus.
- Judul jelas, ruang kosong cukup, serta susunan informasi berbentuk grid.
- Ringkasan angka yang mudah dipindai, diikuti tabel atau aktivitas terkait.

Adaptasikan gaya tersebut untuk pekerjaan toko sehari-hari. Tabel, nominal uang, pencarian barang, dan tombol transaksi harus tetap jelas. Ilustrasi olahraga, statistik pertandingan, banner promosi, dan elemen dekoratif 3D pada referensi tidak diperlukan untuk aplikasi ini. Efek kaca cukup tipis pada kerangka aplikasi; tabel, formulir, dan invoice menggunakan permukaan solid agar terbaca.

## 3. Identitas

| Elemen | Ketentuan |
| --- | --- |
| Nama aplikasi/toko | SUMBER REJEKI |
| Logo | Yin & Yang monokrom |
| Bahasa | Bahasa Indonesia |
| Peran | Owner dan Kasir / petugas toko |
| Mata uang | Rupiah, misalnya Rp 325.000 |
| Desimal | Koma, misalnya 6,5 kg |
| Tanggal dan waktu | Zona waktu Asia/Jakarta |

Logo muncul di samping nama toko pada kerangka aplikasi dan invoice. Jangan menampilkan “Ruang Busa”, keterangan desain demo, “Data ilustrasi”, atau identitas peran/lokasi berulang di bawah nama toko. Pilihan peran pada demo merupakan kontrol simulasi; aplikasi produksi menyesuaikan menu berdasarkan akun yang masuk.

## 4. Token desain aplikasi

Palet dasar mengikuti referensi Холст.jpg: `#04202E`, `#0A3C55`, `#0F5E83`, `#1786B4`, `#4FB3DA`, `#98D5EE`, dan `#E1F2FA`. Definisi implementasi berada di `src/styles/tokens.css`. Biru gelap dipakai untuk tombol bertulisan putih agar kontras tetap jelas. Warna status sukses, peringatan, dan kesalahan tetap memakai token semantik tersendiri.

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `color.background` | `#FCFCFC` | Latar halaman |
| `color.surface` | `#FFFFFF` | Formulir dan tabel |
| `color.surface-soft` | `#E1F2FA` | Kartu ringkasan atau area pendukung |
| `color.primary` | `#0F5E83` | Tombol utama dan menu aktif |
| `color.primary-hover` | `#0A3C55` | Hover tombol utama |
| `color.primary-soft` | `#E1F2FA` | Pilihan dan sorotan lembut |
| `color.text` | `#04202E` | Judul dan isi utama |
| `color.text-muted` | `#0F5E83` | Keterangan pendukung |
| `color.border` | `#98D5EE` | Batas input dan tabel |
| `color.success` | `#246B4A` | Status selesai/diterima |
| `color.warning` | `#875B16` | Status menunggu atau stok rendah |
| `color.danger` | `#B13737` | Hapus, penolakan, dan kesalahan |

- Biru `#1786B4` dan `#4FB3DA` untuk aksen; permukaan tabel dan formulir tetap putih. Border ringan dapat memakai campuran `#98D5EE` dengan putih.
- Jenis huruf: Poppins dengan cadangan `system-ui, sans-serif`.
- Judul halaman: 26–30 px, bobot 600. Judul bagian: 16–18 px, bobot 600. Isi: 14 px. Keterangan: 12–13 px.
- Angka menggunakan tabular numerals agar sejajar.
- Skala jarak: 4, 8, 12, 16, 24, dan 32 px.
- Radius: kerangka 24 px, kartu 16 px, tombol/input 10 px, badge 999 px.
- Bayangan kartu ringan, misalnya `0 8px 24px rgba(4, 32, 46, 0.08)`.
- Input dan tombol utama memiliki tinggi sekitar 40–44 px; target sentuh minimal 44 px.
- Gunakan kontras teks minimal 4,5:1 dan fokus keyboard yang terlihat. Status selalu memakai teks selain warna.

## 5. Kerangka dan tata letak

Desktop menggunakan sidebar sekitar 220–240 px, identitas toko di bagian atas, dan area konten fleksibel. Menu aktif berwarna biru gelap dengan teks serta ikon putih. Menu lain memakai teks gelap redup dan ikon sederhana. Gunakan ikon dari satu keluarga yang konsisten, misalnya Lucide.

Urutan konten halaman: judul, filter/pencarian jika diperlukan, ringkasan yang relevan, formulir, tabel, lalu tombol konfirmasi kelompok di bawah tabel. Tombol penambahan item berada di dekat formulir. Jangan mengisi halaman dengan kartu angka yang tidak membantu pekerjaan pengguna.

Pada POS desktop, tempatkan pencarian dan pemilihan barang di kiri, keranjang di kanan, serta pratinjau invoice sesudahnya. Pada layar sempit, susun seluruh bagian vertikal. Tabel lebar boleh bergulir horizontal dalam wadahnya sendiri. Sidebar berubah menjadi navigasi ringkas atau panel menu pada tablet dan ponsel.

## 6. Hak akses dan navigasi

| Menu | Owner | Kasir |
| --- | --- | --- |
| Dashboard | Ya | — |
| Persediaan / Stok toko | Gudang, toko, dan transit | Stok toko |
| Penjualan / POS | — | Ya |
| Penerimaan Barang | Penerimaan dari supplier | Penerimaan dari gudang |
| Transfer ke toko | Ya | — |
| Pengajuan Restok | Meninjau dan menyetujui | Membuat dan mengirim |
| Stok opname | Ya | Ya, untuk toko |
| Pengeluaran / Pengeluaran toko | Memantau serta edit/hapus sesuai rancangan demo | Mencatat, edit, dan hapus |
| Riwayat Penjualan | — | Ya |
| Laporan | Ya | Ya |
| Master Barang | Ya | Ya |

Gudang langsung dikelola oleh owner; tidak ada peran atau browser petugas gudang. Menu Laporan hanya satu, menggantikan nama Catatan Keuangan.

## 7. Komponen bersama

### Pencarian barang

Label **Cari Barang:** berada di samping kolom pencarian pada desktop. Input memiliki ikon search dan placeholder **Cari kode atau nama barang**. Lebarnya cukup untuk menampilkan placeholder utuh. Pada ponsel, label boleh berada di atas input. Terapkan pada POS, Master Barang, Penerimaan Barang owner, dan Transfer ke toko. Hasil kosong menampilkan pesan singkat tanpa menghilangkan input.

### Filter periode

Gunakan pola yang sama pada Laporan, Riwayat Penjualan, Pengeluaran, Transfer ke toko, Penerimaan Barang kedua peran, dan Pengajuan Restok kedua peran.

Pilihan: **Hari ini** sebagai default, **Kemarin**, **7 hari terakhir**, **Bulan ini**, dan **Rentang tanggal**. Pilihan terakhir menampilkan tanggal awal dan akhir. Tabel, ringkasan, serta ekspor mengikuti periode aktif. Tampilkan validasi jika tanggal akhir lebih awal dari tanggal awal.

### Tombol dan tabel

- **Tambah +** untuk memasukkan item ke daftar sebelum konfirmasi.
- Ikon **pencil** untuk edit dan **trash** untuk hapus; beri nama aksesibel dan tooltip.
- Gunakan satu tombol utama per tahapan pekerjaan.
- Angka dan nominal rata kanan, nama barang rata kiri, status memakai badge berlabel.
- Aksi draft dapat diedit/dihapus. Barang yang telah diproses tidak boleh diproses ulang lewat tombol yang sama.
- Tampilkan keadaan kosong, pemuatan, berhasil, dan gagal dengan pesan singkat di dekat konteksnya.
- Hapus memerlukan konfirmasi yang menyebut barang atau catatan terkait.

## 8. Rancangan per halaman

### 8.1 Dashboard owner

Tampilkan ringkasan penjualan, pengeluaran, dan persediaan yang relevan; lanjutkan dengan stok rendah serta aktivitas terbaru. Gunakan grid kartu seperti referensi, dengan warna aksen terkendali. Data harus mengikuti transaksi dan persediaan aktual pada implementasi produksi.

### 8.2 Penjualan / POS kasir

Alur: cari barang → pilih barang dan jenis harga → isi jumlah → timbang jika dasar harga kg → **Tambah +** → tinjau keranjang dan **Pratinjau Nota** bila diperlukan → **Selesaikan Penjualan** → **Cetak Nota** bila diperlukan.

Busa selalu dijual per lembar utuh. Untuk busa berbasis kg, jumlah lembar mengurangi stok, sedangkan berat hasil penimbangan menentukan nilai penjualan. Busa D30 menggunakan harga per lembar. Jangan menghitung berat transaksi dari density atau menganggap berat setiap lembar selalu sama.

Keranjang menampilkan barang, harga, qty yang diperlukan, dan jumlah. Label total antara menggunakan **Subtotal: Rp 325.000** sesuai nilai aktual. Jangan menampilkan baris “Dibayar” dan “Kembalian”, serta keterangan tambahan “2 lembar · timbang 6,5 kg”, “1 lembar”, atau label harga “per kg / per lembar” pada tampilan ringkas yang telah disederhanakan. Input yang dibutuhkan untuk menghitung transaksi tetap tersedia di formulir.

### 8.3 Invoice dinamis dan cetak

Header berisi logo Yin & Yang di samping **SUMBER REJEKI**, diikuti **BUSA & SUPLIER MATERIAL JOK** serta **HP/WA 085 225 687 060**. Nomor nota, tanggal, dan waktu terisi otomatis.

| Nama Barang | Harga | Qty | Jumlah |
| --- | --- | --- | --- |
| Nama barang transaksi | Harga satuan transaksi | Qty dasar perhitungan | Harga × qty |

Untuk penjualan berbasis kg, Qty invoice berisi berat yang ditimbang; untuk penjualan per lembar, Qty berisi jumlah lembar. Detail transaksi tetap menyimpan jumlah lembar dan berat secara terpisah agar pengurangan stok serta laporan benar.

Gunakan garis pembatas vertikal dan horizontal pada seluruh sel, termasuk header, dengan garis hitam saat dicetak. Total harga ditempatkan di bawah tabel dan mudah ditemukan. Footer: **Perhatian: Cek barang sebelum membayar**.

Jangan menampilkan “Pelanggan: Pelanggan umum” atau “Kasir: Petugas toko”. Cetak hanya area invoice, tanpa sidebar, formulir, atau tombol aplikasi. Acuan awal ukuran cetak adalah A5 portrait; sesuaikan margin dengan printer yang digunakan. Invoice panjang dapat berlanjut halaman tanpa memotong baris barang.

**Selesaikan Penjualan** menyimpan transaksi, mencatat mutasi kartu stok, dan mengurangi stok satu kali tanpa membuka dialog cetak. **Cetak Nota** hanya tersedia setelah transaksi diselesaikan dan hanya membuka dialog cetak. Cetak ulang menggunakan nomor dan data transaksi yang sama. Pembatalan dialog cetak tidak membatalkan penjualan yang sudah disimpan. Keberhasilan penyimpanan dan pembukaan dialog cetak harus dapat dibedakan oleh pengguna.

### 8.4 Master Barang — kedua peran

Bagian atas berisi **Jumlah Barang : N** dan pencarian kode/nama. Form tambah/edit mencakup kode barang dan nama barang pada kolom terpisah, dropdown satuan stok, dropdown dasar harga, serta harga yang diinput manual. Harga eceran dan grosir diatur terpisah untuk dasar harga yang sama. Harga grosir yang belum diisi tidak tersedia pada pilihan POS. Jenis harga dipilih per baris barang dan disimpan bersama harga satuan sebagai snapshot transaksi; nota serta cetak ulang mengikuti snapshot tersebut.

Tabel menampilkan kode, nama, satuan stok, dasar harga, harga, dan aksi pencil/trash. Kode wajib unik. Harga tidak negatif. Barang yang sudah dipakai transaksi harus mempertahankan keterkaitan riwayatnya; implementasi dapat menonaktifkan barang untuk pemakaian berikutnya.

### 8.5 Persediaan dan stok toko

Owner melihat stok gudang, toko, dan transit; kasir melihat stok toko. Busa dicatat dalam lembar, dakron berbasis berat dalam kg, dan aksesori mengikuti satuan master. Kemasan pack/ball dicatat terpisah dari jumlah fisik. Perpindahan stok harus dapat ditelusuri melalui referensi transaksi.

### 8.6 Penerimaan Barang owner — supplier ke gudang

Sediakan supplier, catatan, pencarian barang, pilihan barang, jumlah kemasan, isi kemasan untuk menghitung penerimaan, serta jumlah/berat terkait. Busa menggunakan **pack**, dakron menggunakan **ball**. Tidak ada kolom **Nilai pembelian barang (Rp)** pada halaman ini.

**Tambah +** memasukkan item draft ke **Daftar Barang**. Tabel berisi tanggal, kode, barang, jumlah pack, jumlah ball, isi/kemasan, jumlah lembar, jumlah kg, status, dan aksi pencil/trash. Gunakan tanda “—” untuk satuan yang tidak berlaku.

Filter periode berada di atas daftar. **Konfirmasi Penerimaan** berada di bawah tabel dan memproses draft dalam daftar periode aktif. Setelah berhasil, stok gudang bertambah satu kali dan baris terkunci dari pemrosesan ulang.

### 8.7 Transfer ke toko — owner

Barang dipilih dari data persediaan gudang, dengan pencarian kode/nama. Gunakan **Jumlah dikirim (pack)** untuk busa dan **Jumlah dikirim (ball)** untuk dakron. Catat juga jumlah lembar dan jumlah kg busa, serta jumlah kg dakron. Jangan menganggap isi tiap pack/ball selalu sama.

**Tambah +** memasukkan item ke **Daftar Transfer**. Tabel berisi nomor, tanggal, barang, rute, jumlah dikirim beserta kemasannya, jumlah lembar, jumlah kg, status, dan aksi pencil/trash untuk draft. **Konfirmasi Pengiriman** berada di bawah tabel dan memproses draft yang tampil pada periode aktif.

Konfirmasi memindahkan stok gudang ke transit. Tidak ada biaya atau pengeluaran pengiriman gudang ke toko. Jangan menampilkan teks “Draft → Dikirim → Diterima · Transfer tanpa biaya”, pesan simulasi pengiriman, atau “Dalam draft lain: 0”. Status tetap tampil pada masing-masing baris.

### 8.8 Penerimaan Barang kasir — gudang ke toko

Nama menu adalah **Penerimaan Barang**. Tampilkan filter periode dengan default hari ini. **Daftar Penerimaan** berisi nomor transfer, tanggal kirim, tanggal terima, barang, jumlah pack, jumlah ball, jumlah lembar, jumlah kg, dan status.

**Konfirmasi Terima Barang** berada di bawah tabel. Satu tindakan mengonfirmasi seluruh baris berstatus Dikirim yang ditampilkan oleh filter aktif, memindahkan stok transit ke toko, lalu mengubah status menjadi Diterima. Baris yang telah diterima tidak diproses ulang. Tombol nonaktif jika tidak ada penerimaan yang dapat diproses. Beri penjelasan jumlah baris yang akan dikonfirmasi saat meminta konfirmasi kelompok.

### 8.9 Pengajuan Restok

Kasir memilih barang, mengisi **Jumlah diajukan (pack)** untuk busa atau **Jumlah diajukan (ball)** untuk dakron, lalu menekan **Tambah +**. Tidak ada input **Isi per pack (lembar)** maupun **Isi per ball (kg)** pada formulir pengajuan.

**Daftar Pengajuan Restok** memiliki filter periode, barang, jumlah kemasan, status, serta aksi pencil/trash untuk draft. Tabel kasir tidak menampilkan stok gudang. Tombol **Kirim Pengajuan** berada di bawah tabel dan mengirim seluruh draft yang tampil pada periode aktif menjadi Menunggu.

Pada owner, tombol **Setujui** berada di bawah tabel untuk menyetujui seluruh pengajuan Menunggu yang tampil pada periode aktif. Persetujuan menghasilkan draft transfer; jumlah fisik lembar/kg diperiksa dan dilengkapi sebelum pengiriman. Persetujuan sendiri belum mengurangi stok gudang. Penolakan harus mencatat alasan.

### 8.10 Stok opname

Gunakan untuk membandingkan stok sistem dengan hasil hitung fisik pada lokasi yang menjadi kewenangan pengguna. Tampilkan stok sistem, stok fisik, selisih, dan catatan penyesuaian. Penyesuaian memerlukan alasan dan riwayat agar dapat ditelusuri. Halaman ini perlu dirinci lebih lanjut saat implementasi karena demo masih menunjukkan alur dasar.

### 8.11 Pengeluaran

Kategori: **Perlengkapan toko**, **Makan**, dan **Lainnya**. Kasir mengisi tanggal, kategori, nominal, dan keterangan. Owner tidak memiliki formulir **Catat pengeluaran** untuk menambah catatan baru pada halaman awal.

Tabel **Pengeluaran terbaru** memiliki filter periode default hari ini serta ikon pencil/trash. Perubahan dan penghapusan memperbarui Laporan. Dalam rancangan demo, owner tetap dapat meninjau serta mengedit/menghapus catatan; batas kewenangan produksi perlu diterapkan secara konsisten di server.

### 8.12 Riwayat Penjualan

Filter periode default hari ini, dengan pilihan rentang tanggal. Tampilkan daftar penjualan, nomor invoice, waktu, serta nilai transaksi. Data invoice harus dapat ditelusuri dan dicetak ulang tanpa membuat penjualan baru. Jangan tampilkan teks **Transaksi kasir ini**.

### 8.13 Laporan — kedua peran

Laporan terisi otomatis dari transaksi penjualan dan pengeluaran. Filter periode default hari ini, dapat memilih rentang tanggal. Tombol **Ekspor Excel** mengekspor data sesuai filter.

Kartu ringkasan: **Total penjualan**, **Total pengeluaran**, dan **Pemasukan**. Pada demo, Pemasukan dihitung dari penjualan dikurangi pengeluaran; angka ini bukan laba bersih karena belum menghitung harga pokok barang. Definisi ini harus konsisten di aplikasi dan ekspor.

Tabel **Catatan Transaksi** memiliki kolom:

1. Waktu.
2. Referensi.
3. Jenis/kategori.
4. Keterangan.
5. Qty.
6. Harga Satuan.
7. Pembayaran.
8. Penjualan.
9. Pengeluaran.

Ekspor Excel mempertahankan Qty dan Harga Satuan serta menambahkan tanggal untuk identifikasi rentang data. Qty dan harga harus tetap berpasangan per barang. Untuk transaksi beberapa barang, gunakan urutan detail yang sama; bila diekspor per baris barang, jangan menggandakan total transaksi saat menjumlahkan laporan. Nominal dan qty numerik disimpan sebagai angka pada Excel. Pengeluaran tanpa qty/harga satuan ditampilkan “—” di antarmuka.

Jangan tampilkan kalimat **Otomatis terintegrasi dengan penjualan dan pengeluaran harian.** pada halaman. Keterhubungan datanya tetap berlaku.

## 9. Aturan data yang memengaruhi desain

- Supplier pertama dapat mengirim satu pack berisi 6 lembar dengan berat total 19,2 kg. Supplier kedua dapat mengirim dua pack, masing-masing 12 lembar. Simpan jumlah kemasan, jumlah lembar, dan berat secara terpisah.
- Density dan ukuran merupakan identitas varian barang, misalnya D16 200 × 200 × 4,8 cm. Density tidak menggantikan penimbangan saat penjualan.
- Busa dijual utuh; jumlah lembar harus bilangan bulat positif. Berat dapat desimal positif.
- Kemasan dipakai saat penerimaan, transfer, dan pengajuan; dasar stok serta dasar harga mengikuti master barang.
- Jangan mengizinkan penjualan atau pengiriman melebihi stok yang tersedia, termasuk jumlah yang sudah dialokasikan pada draft terkait.
- Nomor transaksi unik dan status proses harus mencegah konfirmasi berulang.
- Penambahan, perubahan, pembatalan, dan penyesuaian stok perlu menyimpan waktu, pelaku, serta referensi pada implementasi produksi.

## 10. Batas rancangan dan kriteria penerimaan

Dokumen ini menjadi acuan tampilan dan perilaku, bukan pernyataan bahwa demo sudah menjadi aplikasi produksi. Demo masih memakai data simulasi dan penyimpanan terbatas; autentikasi, basis data, otorisasi server, pencadangan, serta konsistensi transaksi perlu diimplementasikan terpisah.

Desain siap diterapkan ketika:

- Kedua peran memperoleh menu sesuai kewenangan.
- Gaya biru langit, sidebar, kartu membulat, dan ruang kosong mengikuti arah referensi dengan teks yang tetap terbaca.
- Kode/nama barang dapat dicari pada halaman yang ditentukan.
- Filter periode, tabel, ringkasan, dan ekspor menampilkan cakupan yang sama.
- Aksi kelompok jelas hanya memproses baris yang memenuhi status dan filter aktif.
- Jumlah pack/ball, lembar, dan kg tidak tercampur dalam penghitungan stok.
- Transaksi dan penerimaan tidak mengubah stok lebih dari satu kali.
- Invoice menampilkan logo, identitas toko, data dinamis, garis seluruh sel, dan hasil cetak yang rapi.
- Tampilan desktop dan ponsel tidak saling menimpa; tabel lebar tetap dapat diakses.
- Tombol ikon memiliki label aksesibel, fokus terlihat, dan status tidak mengandalkan warna saja.

## 11. Pembaruan referensi UI dashboard

Referensi terbaru adalah **DASHBOARD UI DESIGN.jpg**. Adaptasi aplikasi memakai sidebar biru dengan menu aktif lebih terang, header ringkas beserta pencarian katalog, banner ringkasan penjualan biru, kartu operasional, akses cepat, aktivitas terbaru, serta bagian pekerjaan yang perlu ditindaklanjuti. Konten tetap mengikuti kebutuhan toko dan data transaksi aktual; statistik pengguna, seller, konversi, serta persentase pertumbuhan dari referensi tidak disalin. Background halaman tetap `#FCFCFC`. Sidebar tetap setinggi layar dengan profil di bagian bawah dan menu yang dapat bergulir.

## 12. Implementasi Tailwind dan logo

Semua halaman memakai Tailwind CSS 4 untuk layout dan styling bersama. Token warna tetap dikelola terpusat. Logo sidebar, pratinjau, dan hasil cetak nota menggunakan `public/logo.png` melalui komponen `StoreLogo.vue`, dengan ukuran sesuai konteks. Pada sidebar penuh, hamburger disembunyikan; tombol collapse layout berada di kanan logo dan nama toko. Pada sidebar ringkas, hamburger muncul untuk membuka menu kembali.
