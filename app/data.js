export const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const CATEGORIES = [
  { id: "belanja", name: "Belanja", color: "#166534", budget: 3200000 },
  { id: "listrik", name: "Listrik", color: "#b45309", budget: 650000 },
  { id: "air", name: "Air", color: "#0369a1", budget: 180000 },
  { id: "internet", name: "Internet", color: "#6d28d9", budget: 350000 },
  { id: "transport", name: "Transport", color: "#be185d", budget: 900000 },
  { id: "sekolah", name: "Sekolah", color: "#0f766e", budget: 1500000 },
  { id: "kesehatan", name: "Kesehatan", color: "#b91c1c", budget: 400000 },
  { id: "makan", name: "Makan luar", color: "#a16207", budget: 600000 },
  { id: "hiburan", name: "Hiburan", color: "#4d7c0f", budget: 350000 },
  { id: "lainnya", name: "Lainnya", color: "#57534e", budget: 300000 }
];
export const BUDGET_TOTAL = CATEGORIES.reduce((sum, c) => sum + c.budget, 0);
export const GOALS_DEFAULT = [
  { id: "darurat", name: "Dana darurat", target: 20000000, saved: 12400000, deadline: "Des 2027", note: "Enam kali belanja bulanan, untuk keadaan tak terduga." },
  { id: "liburan", name: "Liburan keluarga", target: 8000000, saved: 3250000, deadline: "Jun 2027", note: "Liburan ke Yogyakarta, empat orang, lima hari." },
  { id: "laptop", name: "Laptop anak", target: 7500000, saved: 5100000, deadline: "Mar 2027", note: "Laptop untuk tugas sekolah dan belajar coding." },
  { id: "dapur", name: "Renovasi dapur", target: 15000000, saved: 2800000, deadline: "Des 2027", note: "Ganti meja dapur, keran, dan cat ulang." }
];
export const DESCRIPTIONS = {
  belanja: ["Belanja mingguan pasar", "Belanja bulanan supermarket", "Beras dan minyak goreng", "Sayur dan buah pasar pagi", "Belanja mingguan pasar"],
  listrik: ["Tagihan listrik PLN", "Token listrik", "Tagihan listrik PLN"],
  air: ["Tagihan air PDAM", "Tagihan air PDAM"],
  internet: ["Tagihan internet rumah", "Paket data keluarga"],
  transport: ["Bensin motor", "Bensin mobil", "Tol dan parkir", "Ojek online"],
  sekolah: ["SPP sekolah anak", "Buku dan alat tulis", "Les matematika", "Seragam dan sepatu"],
  kesehatan: ["Periksa ke puskesmas", "Obat apotek", "Vitamin keluarga"],
  makan: ["Makan malam keluarga", "Jajan akhir pekan", "Makan siang di luar"],
  hiburan: ["Langganan film", "Bermain di taman rekreasi", "Buku cerita anak"],
  lainnya: ["Potong rambut", "Sabun dan kebutuhan rumah", "Hadiah ulang tahun"]
};
export const MONTHLY = [
  { year: 2026, month: 5, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain logo", 600000, 18]], spend: { belanja: 2980000, listrik: 588000, air: 162000, internet: 349000, transport: 860000, sekolah: 1500000, kesehatan: 320000, makan: 540000, hiburan: 290000, lainnya: 241000 } },
  { year: 2026, month: 6, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain poster", 400000, 21]], spend: { belanja: 3120000, listrik: 605000, air: 170000, internet: 349000, transport: 910000, sekolah: 1500000, kesehatan: 410000, makan: 620000, hiburan: 330000, lainnya: 276000 } },
  { year: 2026, month: 7, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain logo", 700000, 15], ["Penjualan barang bekas", 450000, 24]], spend: { belanja: 2890000, listrik: 575000, air: 158000, internet: 349000, transport: 840000, sekolah: 1500000, kesehatan: 295000, makan: 510000, hiburan: 265000, lainnya: 248000 } },
  { year: 2026, month: 8, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain poster", 500000, 19], ["Bonus proyek", 200000, 27]], spend: { belanja: 3210000, listrik: 640000, air: 175000, internet: 349000, transport: 930000, sekolah: 1500000, kesehatan: 365000, makan: 680000, hiburan: 340000, lainnya: 331000 } },
  { year: 2026, month: 9, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain logo", 650000, 16], ["Penjualan barang bekas", 350000, 25]], spend: { belanja: 3050000, listrik: 598000, air: 168000, internet: 349000, transport: 890000, sekolah: 1500000, kesehatan: 430000, makan: 590000, hiburan: 305000, lainnya: 290000 } },
  { year: 2026, month: 10, income: [["Gaji bulanan", 12500000, 5], ["Jasa desain poster", 850000, 14], ["Penjualan barang bekas", 500000, 22]], spend: { belanja: 3410000, listrik: 612000, air: 175000, internet: 349000, transport: 940000, sekolah: 1500000, kesehatan: 385000, makan: 720000, hiburan: 310000, lainnya: 265000 } }
];
export function monthLabel(m) {
  return MONTH_NAMES[m.month] + " " + m.year;
}
export function monthShortLabel(m) {
  return MONTH_SHORT[m.month] + " " + String(m.year).slice(2);
}
function splitAmount(total, parts) {
  const out = [];
  let left = total;
  for (let i = 0; i < parts; i++) {
    if (i === parts - 1) {
      out.push(left);
    } else {
      const share = Math.round(total / parts);
      out.push(share);
      left -= share;
    }
  }
  return out;
}
export function buildTransactions() {
  const list = [];
  let id = 1;
  for (const m of MONTHLY) {
    for (const item of m.income) {
      list.push({ id: id++, year: m.year, month: m.month, day: item[2], desc: item[0], cat: "pemasukan", amount: item[1], kind: "in" });
    }
    for (const cat of CATEGORIES) {
      const total = m.spend[cat.id] || 0;
      if (total <= 0) continue;
      const names = DESCRIPTIONS[cat.id];
      const parts = names.length > 3 ? 3 : names.length;
      const shares = splitAmount(total, parts);
      for (let i = 0; i < parts; i++) {
        const day = Math.min(28, 3 + i * 9 + (cat.id.length % 3));
        list.push({ id: id++, year: m.year, month: m.month, day, desc: names[i % names.length], cat: cat.id, amount: shares[i], kind: "out" });
      }
    }
  }
  list.sort((a, b) => (b.year - a.year) || (b.month - a.month) || (b.day - a.day) || (a.id - b.id));
  return list;
}
export function formatRupiah(n) {
  const sign = n < 0 ? "Rp−" : "Rp";
  const abs = Math.abs(Math.round(n));
  return sign + String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
export function formatShort(n) {
  if (Math.abs(n) >= 1000000) {
    const v = n / 1000000;
    const txt = Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ",");
    return "Rp" + txt + " jt";
  }
  return formatRupiah(n);
}
export function formatDate(t) {
  return t.day + " " + MONTH_SHORT[t.month] + " " + t.year;
}
export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}
export function monthTotals(transactions, year, month) {
  let income = 0;
  let expense = 0;
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of transactions) {
    if (t.year !== year || t.month !== month) continue;
    if (t.kind === "in") income += t.amount;
    else {
      expense += t.amount;
      if (byCat[t.cat] !== undefined) byCat[t.cat] += t.amount;
    }
  }
  return { income, expense, saved: income - expense, byCat };
}
