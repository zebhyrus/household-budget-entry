# household-budget-entry

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zebhyrus/household-budget-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zebhyrus/household-budget-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Dompet Rumah adalah situs anggaran rumah tangga berbahasa Indonesia, memakai Rupiah, untuk keluarga yang ingin uangnya tertata rapi setiap bulan. Data contoh keluarga Nugraha sudah terisi untuk Juni sampai November 2026: 184 transaksi, 10 kategori, 4 tujuan, 6 bulan, pemasukan Rp80,2 juta, belanja Rp49,1 juta, sisa ditabung Rp31,1 juta.

Lima bagian, semua lewat tautan di bilah atas. Ringkasan menampilkan pemasukan, belanja, sisa, dan jatah harian bulan ini, donat belanja per kategori lengkap dengan legenda nilai dan persen, tren batang tabungan enam bulan, panel tabungan dan tujuan, peringatan kategori yang lewat anggaran, dan transaksi terbaru. Transaksi berisi daftar lengkap dengan formulir tambah, ubah, dan hapus, plus saringan kategori dan jenis. Anggaran menampilkan bilah kemajuan tiap kategori, peringatan lewat anggaran, dan angka anggaran yang bisa diubah langsung. Tujuan menampilkan empat target menabung dengan bilah kemajuan, formulir tambah uang, dan formulir buat tujuan baru. Laporan menampilkan tabel per bulan, rincian kategori bulan terpilih, bulan terbaik dan terberat, kalkulator Seandainya untuk melihat efek memotong satu kategori, dan saran berbahasa sederhana untuk bulan depan.

Semua perubahan tersimpan di peramban lewat localStorage, tanpa akun dan tanpa jaringan. Grafik digambar di canvas dengan kode sendiri, tanpa pustaka luar. Tampilan responsif sampai lebar ponsel 390 px.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `app/` with any static server.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=9srzvfjv&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
