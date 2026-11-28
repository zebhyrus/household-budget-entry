import { CATEGORIES, GOALS_DEFAULT, MONTHLY, MONTH_NAMES, MONTH_SHORT, buildTransactions, categoryById, formatDate, formatRupiah, formatShort, monthLabel, monthShortLabel, monthTotals } from "./data.js";
import { drawBars, drawDonut } from "./charts.js";
const STORE_KEY = "dompetRumahV1";
export const state = {
  monthIndex: MONTHLY.length - 1,
  transactions: buildTransactions(),
  goals: JSON.parse(JSON.stringify(GOALS_DEFAULT)),
  budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  editingId: null,
  txFilterCat: "semua",
  txFilterKind: "semua",
  wiCat: "makan",
  wiCut: 200000,
  reportMonth: MONTHLY.length - 1
};
export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.transactions) && saved.transactions.length > 0) state.transactions = saved.transactions;
    if (Array.isArray(saved.goals) && saved.goals.length > 0) state.goals = saved.goals;
    if (saved.budgets) state.budgets = { ...state.budgets, ...saved.budgets };
  } catch {
    return;
  }
}
export function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ transactions: state.transactions, goals: state.goals, budgets: state.budgets }));
  } catch {
    return;
  }
}
export function resetDemo() {
  state.transactions = buildTransactions();
  state.goals = JSON.parse(JSON.stringify(GOALS_DEFAULT));
  state.budgets = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
  state.editingId = null;
  saveState();
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function currentMonth() {
  return MONTHLY[state.monthIndex];
}
function totals() {
  const m = currentMonth();
  return monthTotals(state.transactions, m.year, m.month);
}
function savingsRate(t) {
  return t.income > 0 ? Math.round((t.saved / t.income) * 100) : 0;
}
function monthOptions(selected) {
  return MONTHLY.map((m, i) => `<option value="${i}"${i === selected ? " selected" : ""}>${monthLabel(m)}</option>`).join("");
}
function catOptions(selected) {
  const all = `<option value="semua"${selected === "semua" ? " selected" : ""}>Semua kategori</option>`;
  const cats = CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? " selected" : ""}>${c.name}</option>`).join("");
  return all + cats;
}
export function route() {
  const hash = location.hash || "#/ringkasan";
  const name = hash.replace("#/", "").split("/")[0] || "ringkasan";
  return ["ringkasan", "transaksi", "anggaran", "tujuan", "laporan"].includes(name) ? name : "ringkasan";
}
export function render() {
  const view = document.getElementById("view");
  const name = route();
  document.querySelectorAll(".mainnav a").forEach((a) => a.classList.toggle("active", a.dataset.route === name));
  const select = document.getElementById("monthSelect");
  if (select && select.value !== String(state.monthIndex)) select.value = String(state.monthIndex);
  if (name === "ringkasan") view.innerHTML = viewSummary();
  else if (name === "transaksi") view.innerHTML = viewTransactions();
  else if (name === "anggaran") view.innerHTML = viewBudget();
  else if (name === "tujuan") view.innerHTML = viewGoals();
  else view.innerHTML = viewReport();
  drawCharts(name);
  bindForms(name);
}
function viewSummary() {
  const t = totals();
  const m = currentMonth();
  const rate = savingsRate(t);
  const over = CATEGORIES.filter((c) => t.byCat[c.id] > state.budgets[c.id]);
  const near = CATEGORIES.filter((c) => t.byCat[c.id] <= state.budgets[c.id] && t.byCat[c.id] > state.budgets[c.id] * 0.85);
  const months = MONTHLY.map((mm) => monthTotals(state.transactions, mm.year, mm.month));
  const saved6 = months.reduce((s, x) => s + x.saved, 0);
  const income6 = months.reduce((s, x) => s + x.income, 0);
  const recent = state.transactions.filter((x) => x.year === m.year && x.month === m.month).slice(0, 4);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id], color: c.color })).filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const alertLines = [];
  if (over.length > 0) alertLines.push(`<strong>Perhatian, ${over.length} kategori lewat anggaran:</strong> ${over.map((c) => `${c.name} ${formatShort(t.byCat[c.id])} / ${formatShort(state.budgets[c.id])}`).join(" &middot; ")}.`);
  if (near.length > 0) alertLines.push(`Mendekati batas, di atas 85 persen anggaran: ${near.map((c) => c.name).join(", ")}.`);
  const alertHtml = alertLines.length > 0
    ? `<div class="alert ${over.length > 0 ? "bad" : "warn"}">${alertLines.join("<br>")}</div>`
    : `<div class="alert good"><strong>Semua kategori masih dalam anggaran.</strong> Belanja bulan ini terkendali, sisa anggaran bisa dialihkan ke tabungan atau tujuan.</div>`;
  const rows = recent.map((x) => {
    const cat = categoryById(x.cat);
    const label = x.kind === "in" ? "Pemasukan" : (cat ? cat.name : x.cat);
    const color = x.kind === "in" ? "#166534" : (cat ? cat.color : "#57534e");
    const amount = (x.kind === "in" ? "+ " : "− ") + formatRupiah(x.amount);
    return `<tr><td>${formatDate(x)}</td><td>${esc(x.desc)}</td><td><span class="dot" style="background:${color}"></span>${label}</td><td class="num">${amount}</td></tr>`;
  }).join("");
  const goalsSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const goalRows = state.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    return `<div class="minigoal"><div class="rowline"><span><strong>${esc(g.name)}</strong></span><span>${formatShort(g.saved)} dari ${formatShort(g.target)} &middot; ${pct}%</span></div><div class="bar"><span style="width:${Math.min(100, pct)}%"></span></div></div>`;
  }).join("");
  return `
  <div class="summary">
  <span class="kicker">Ringkasan ${monthLabel(m)}</span>
  <h1>${monthLabel(m)}: sisa ${formatRupiah(t.saved)} dari pemasukan ${formatRupiah(t.income)}</h1>
  <p class="lede">${state.transactions.length} transaksi, ${CATEGORIES.length} kategori, ${state.goals.length} tujuan, ${MONTHLY.length} bulan. Total ditabung ${formatRupiah(saved6)} dari pemasukan ${formatRupiah(income6)}.</p>
  ${alertHtml}
  <div class="grid4">
    <div class="card stat good"><div class="label">Pemasukan</div><div class="value">${formatRupiah(t.income)}</div><div class="sub">Gaji, jasa desain, dan penjualan barang bekas</div></div>
    <div class="card stat warn"><div class="label">Belanja</div><div class="value">${formatRupiah(t.expense)}</div><div class="sub">${CATEGORIES.length} kategori, terbesar ${slices[0] ? slices[0].label : ""} ${slices[0] ? formatRupiah(slices[0].value) : ""}</div></div>
    <div class="card stat ${rate >= 25 ? "good" : "bad"}"><div class="label">Sisa ditabung</div><div class="value">${formatRupiah(t.saved)}</div><div class="subline"><span class="pill ${rate >= 25 ? "good" : "bad"}">${rate}% dari pemasukan</span><span>Target sehat 20%+</span></div></div>
    <div class="card stat"><div class="label">Jatah harian</div><div class="value">${formatRupiah(Math.round(budgetTotal() / 30))}</div><div class="sub">per hari &middot; Anggaran ${formatRupiah(budgetTotal())} &divide; 30 hari</div></div>
  </div>
  <div class="grid2">
    <section class="card chartbox"><h2>Belanja per kategori</h2><div class="donutwrap"><canvas id="donutChart" class="chart" height="180" aria-label="Diagram belanja per kategori"></canvas><div class="legendcol">${slices.map((s) => `<span><span class="dot" style="background:${s.color}"></span>${s.label} <strong>${formatShort(s.value)}</strong> &middot; ${t.expense > 0 ? Math.round((s.value / t.expense) * 100) : 0}%</span>`).join("")}</div></div></section>
    <section class="card chartbox"><h2>Tabungan 6 bulan</h2><canvas id="barChart" class="chart" height="160" aria-label="Grafik batang tabungan enam bulan"></canvas><figcaption>Sisa tiap bulan yang masuk tabungan. Rata rata ${formatShort(Math.round(saved6 / 6))} per bulan.</figcaption></section>
  </div>
  <div class="grid2">
    <section class="card"><h2>Tabungan &amp; tujuan &middot; ${formatShort(goalsSaved)} dari ${formatShort(goalsTarget)}</h2>${goalRows}<p class="mt"><a href="#/tujuan">Lihat semua tujuan</a></p></section>
    <section class="card"><h2>Transaksi terbaru</h2><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>${rows}</tbody></table><p class="mt"><a href="#/transaksi">Lihat semua transaksi bulan ini</a></p></section>
  </div>
  </div>`;
}
function viewTransactions() {
  const m = currentMonth();
  const t = totals();
  let list = state.transactions.filter((x) => x.year === m.year && x.month === m.month);
  if (state.txFilterCat !== "semua") list = list.filter((x) => x.cat === state.txFilterCat || (state.txFilterCat === "pemasukan" && x.kind === "in"));
  if (state.txFilterKind !== "semua") list = list.filter((x) => x.kind === state.txFilterKind);
  const rows = list.map((x) => {
    const cat = categoryById(x.cat);
    const label = x.kind === "in" ? "Pemasukan" : (cat ? cat.name : x.cat);
    const color = x.kind === "in" ? "#166534" : (cat ? cat.color : "#57534e");
    const amount = (x.kind === "in" ? "+ " : "− ") + formatRupiah(x.amount);
    return `<tr><td>${formatDate(x)}</td><td>${esc(x.desc)}</td><td><span class="dot" style="background:${color}"></span>${label}</td><td class="num">${amount}</td><td><button class="small ghost" data-action="edit-tx" data-id="${x.id}">Ubah</button> <button class="small danger" data-action="del-tx" data-id="${x.id}">Hapus</button></td></tr>`;
  }).join("");
  const editing = state.editingId ? state.transactions.find((x) => x.id === state.editingId) : null;
  const formTitle = editing ? "Ubah transaksi: " + editing.desc : "Tambah transaksi baru";
  const formDate = editing ? `${editing.year}-${String(editing.month + 1).padStart(2, "0")}-${String(editing.day).padStart(2, "0")}` : `${m.year}-${String(m.month + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
  const formKind = editing ? editing.kind : "out";
  const formCat = editing ? editing.cat : "belanja";
  return `
  <span class="kicker">Transaksi ${monthLabel(m)}</span>
  <h1>Semua uang masuk dan keluar, tercatat rapi</h1>
  <p class="lede">${list.length} transaksi bulan ini. Pemasukan ${formatRupiah(t.income)}, belanja ${formatRupiah(t.expense)}, sisa ${formatRupiah(t.saved)}.</p>
  <section class="card">
    <h2>${esc(formTitle)}</h2>
    <form id="txForm" class="formgrid">
      <div><label class="f" for="txDate">Tanggal</label><input id="txDate" name="date" type="date" value="${formDate}" required></div>
      <div><label class="f" for="txDesc">Keterangan</label><input id="txDesc" name="desc" type="text" maxlength="80" placeholder="Contoh: Belanja mingguan pasar" value="${editing ? esc(editing.desc) : ""}" required></div>
      <div><label class="f" for="txAmount">Jumlah (Rp)</label><input id="txAmount" name="amount" type="number" min="1000" step="1000" placeholder="250000" value="${editing ? editing.amount : ""}" required></div>
      <div><label class="f" for="txKind">Jenis</label><select id="txKind" name="kind"><option value="out"${formKind === "out" ? " selected" : ""}>Pengeluaran</option><option value="in"${formKind === "in" ? " selected" : ""}>Pemasukan</option></select></div>
      <div><label class="f" for="txCat">Kategori</label><select id="txCat" name="cat">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === formCat ? " selected" : ""}>${c.name}</option>`).join("")}<option value="pemasukan"${formCat === "pemasukan" ? " selected" : ""}>Pemasukan</option></select></div>
      <div class="btnrow" style="align-self:end"><button type="submit">${editing ? "Simpan perubahan" : "Tambah transaksi"}</button>${editing ? `<button type="button" class="ghost" data-action="cancel-edit">Batal</button>` : ""}</div>
    </form>
    <p class="small muted">Transaksi baru langsung mengubah ringkasan, anggaran, dan laporan. Semua tersimpan di peramban ini.</p>
  </section>
  <section class="card mt">
    <h2>Saring daftar</h2>
    <div class="toolbar">
      <div class="field"><label class="f" for="filterCat">Kategori</label><select id="filterCat">${catOptions(state.txFilterCat)}<option value="pemasukan"${state.txFilterCat === "pemasukan" ? " selected" : ""}>Pemasukan</option></select></div>
      <div class="field"><label class="f" for="filterKind">Jenis</label><select id="filterKind"><option value="semua"${state.txFilterKind === "semua" ? " selected" : ""}>Semua</option><option value="in"${state.txFilterKind === "in" ? " selected" : ""}>Pemasukan saja</option><option value="out"${state.txFilterKind === "out" ? " selected" : ""}>Pengeluaran saja</option></select></div>
      <div class="btnrow"><button type="button" class="ghost" data-action="reset-demo">Kembalikan data contoh</button></div>
    </div>
    ${list.length === 0 ? `<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>` : `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th class="hidephone">Aksi</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="total"><td colspan="3">Sisa bulan ini</td><td class="num">${formatRupiah(t.saved)}</td><td></td></tr></tfoot></table>`}
  </section>`;
}
function budgetTotal() {
  return CATEGORIES.reduce((sum, c) => sum + (state.budgets[c.id] || 0), 0);
}
function viewBudget() {
  const t = totals();
  const m = currentMonth();
  const totalBudget = budgetTotal();
  const rows = CATEGORIES.map((c) => {
    const spent = t.byCat[c.id] || 0;
    const budget = state.budgets[c.id];
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const left = budget - spent;
    const cls = pct > 100 ? "over" : (pct > 85 ? "near" : "");
    const status = pct > 100 ? `<span class="pill bad">Lewat ${formatRupiah(-left)}</span>` : (pct > 85 ? `<span class="pill warn">Hampir habis</span>` : `<span class="pill good">Aman, sisa ${formatRupiah(left)}</span>`);
    return `<div class="budgetrow"><div class="rowline"><span><span class="dot" style="background:${c.color}"></span><strong>${c.name}</strong></span><span>${formatRupiah(spent)} dari ${formatRupiah(budget)} &middot; ${pct}%</span></div><div class="bar ${cls}"><span style="width:${Math.min(100, pct)}%"></span></div><div class="rowline"><span class="pct">${status}</span><span class="pct">Ubah anggaran: <input type="number" min="0" step="50000" value="${budget}" data-budget="${c.id}" style="width:130px;display:inline-block;padding:5px 8px"> <button class="small ghost" data-action="save-budget" data-id="${c.id}">Simpan</button></span></div></div>`;
  }).join("");
  return `
  <span class="kicker">Anggaran ${monthLabel(m)}</span>
  <h1>Anggaran tiap kategori, terpantau sampai akhir bulan</h1>
  <p class="lede">Total anggaran belanja ${formatRupiah(totalBudget)} per bulan. Terpakai ${formatRupiah(t.expense)} atau ${Math.round((t.expense / totalBudget) * 100)} persen. Ubah angka anggaran kapan saja, bilah langsung menyesuaikan.</p>
  <div class="grid3">
    <div class="card stat"><div class="label">Total anggaran</div><div class="value">${formatRupiah(totalBudget)}</div><div class="sub">Untuk ${CATEGORIES.length} kategori belanja</div></div>
    <div class="card stat warn"><div class="label">Terpakai bulan ini</div><div class="value">${formatRupiah(t.expense)}</div><div class="sub">${Math.round((t.expense / totalBudget) * 100)}% dari total anggaran</div></div>
    <div class="card stat ${t.expense <= totalBudget ? "good" : "bad"}"><div class="label">Sisa anggaran</div><div class="value">${formatRupiah(totalBudget - t.expense)}</div><div class="sub">${t.expense <= totalBudget ? "Masih di jalur yang benar" : "Sudah lewat total anggaran bulan ini"}</div></div>
  </div>
  <section class="card"><h2>Per kategori</h2>${rows}</section>
  <div class="tip"><strong>Cara membaca bilah</strong>Hijau berarti aman, kuning berarti sudah di atas 85 persen, merah berarti lewat anggaran. Belanja yang lewat satu kategori sebaiknya diimbangi dengan menahan kategori lain yang masih longgar.</div>`;
}
function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    const left = g.target - g.saved;
    return `<section class="card"><div class="goalhead"><h2>${esc(g.name)}</h2><span class="target">Terkumpul <strong>${formatRupiah(g.saved)}</strong> dari ${formatRupiah(g.target)}</span></div><div class="bar ${pct >= 100 ? "" : (pct > 75 ? "near" : "")}"><span style="width:${Math.min(100, pct)}%"></span></div><p>${pct}% tercapai &middot; Sisa ${formatRupiah(Math.max(0, left))} &middot; Target selesai ${esc(g.deadline)}</p><p class="muted">${esc(g.note)}</p><form class="formgrid" data-goal-form="${g.id}"><div><label class="f" for="add-${g.id}">Tambah tabungan (Rp)</label><input id="add-${g.id}" name="amount" type="number" min="1000" step="1000" placeholder="100000" required></div><div class="btnrow" style="align-self:end"><button type="submit">Tambah ke tujuan ini</button></div></form><p class="mt"><button class="small danger" data-action="del-goal" data-id="${g.id}">Hapus tujuan ini</button></p></section>`;
  }).join("");
  return `
  <span class="kicker">Tujuan menabung</span>
  <h1>Menabung untuk hal besar, sedikit demi sedikit</h1>
  <p class="lede">Total terkumpul ${formatRupiah(totalSaved)} dari target ${formatRupiah(totalTarget)}. Setiap rupiah yang ditambahkan di sini langsung memperbarui bilah kemajuan.</p>
  <div class="grid2">${cards}</div>
  <section class="card mt">
    <h2>Buat tujuan baru</h2>
    <form id="goalForm" class="formgrid">
      <div><label class="f" for="goalName">Nama tujuan</label><input id="goalName" name="name" type="text" maxlength="60" placeholder="Contoh: Umrah keluarga" required></div>
      <div><label class="f" for="goalTarget">Target (Rp)</label><input id="goalTarget" name="target" type="number" min="100000" step="50000" placeholder="10000000" required></div>
      <div><label class="f" for="goalSaved">Sudah terkumpul (Rp)</label><input id="goalSaved" name="saved" type="number" min="0" step="50000" placeholder="0" value="0" required></div>
      <div><label class="f" for="goalDeadline">Target selesai</label><input id="goalDeadline" name="deadline" type="text" maxlength="20" placeholder="Contoh: Des 2027" required></div>
      <div class="full"><label class="f" for="goalNote">Catatan</label><input id="goalNote" name="note" type="text" maxlength="120" placeholder="Untuk apa tujuan ini"></div>
      <div class="full btnrow"><button type="submit">Simpan tujuan baru</button></div>
    </form>
  </section>`;
}
function viewReport() {
  const m = MONTHLY[state.reportMonth];
  const t = monthTotals(state.transactions, m.year, m.month);
  const rate = savingsRate(t);
  const wiCat = state.wiCat;
  const wiCut = state.wiCut;
  const wiCatName = (categoryById(wiCat) || {}).name || wiCat;
  const wiSaved = t.saved + wiCut;
  const wiRate = t.income > 0 ? Math.round((wiSaved / t.income) * 100) : 0;
  const all = MONTHLY.map((mm) => ({ label: monthLabel(mm), ...monthTotals(state.transactions, mm.year, mm.month) }));
  const best = all.reduce((a, b) => (b.saved > a.saved ? b : a), all[0]);
  const worst = all.reduce((a, b) => (b.saved < a.saved ? b : a), all[0]);
  const rows = all.map((x) => `<tr><td>${x.label}</td><td class="num">${formatRupiah(x.income)}</td><td class="num">${formatRupiah(x.expense)}</td><td class="num">${formatRupiah(x.saved)}</td><td class="num">${x.income > 0 ? Math.round((x.saved / x.income) * 100) + "%" : "0%"}</td></tr>`).join("");
  const cats = CATEGORIES.map((c) => ({ name: c.name, color: c.color, value: t.byCat[c.id] || 0 })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const catRows = cats.map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${c.name}</td><td class="num">${formatRupiah(c.value)}</td><td class="num">${t.expense > 0 ? Math.round((c.value / t.expense) * 100) + "%" : "0%"}</td></tr>`).join("");
  const tips = [];
  if (cats[0]) tips.push(`Belanja terbesar bulan ini adalah ${cats[0].name} sebesar ${formatRupiah(cats[0].value)}. Cek struk belanja dan pisahkan kebutuhan dari keinginan.`);
  if (rate >= 25) tips.push(`Tingkat tabungan ${rate}% sudah sangat baik, di atas target sehat 20%. Pertahankan pola ini dan naikkan sedikit tujuan dana darurat.`);
  else if (rate >= 10) tips.push(`Tingkat tabungan ${rate}% masih di bawah target sehat 20%. Potong satu kategori hiburan atau makan luar bulan depan.`);
  else tips.push(`Tingkat tabungan ${rate}% sangat rendah. Susun ulang anggaran bulan depan dan dahulukan tabungan di awal bulan.`);
  const over = CATEGORIES.filter((c) => (t.byCat[c.id] || 0) > state.budgets[c.id]);
  if (over.length > 0) tips.push(`Kategori yang lewat anggaran: ${over.map((c) => c.name).join(", ")}. Turunkan anggarannya bulan depan hanya bila memang kebutuhan naik, kalau tidak, tahan belanjanya.`);
  else tips.push("Tidak ada kategori yang lewat anggaran bulan ini. Kerja bagus, pertahankan.");
  return `
  <span class="kicker">Laporan ${monthLabel(m)}</span>
  <h1>Laporan bulanan, dari angka menjadi langkah nyata</h1>
  <p class="lede">Bulan terbaik menabung adalah ${best.label} dengan sisa ${formatRupiah(best.saved)}. Bulan paling berat adalah ${worst.label} dengan sisa ${formatRupiah(worst.saved)}.</p>
  <section class="card">
    <h2>Pilih bulan laporan</h2>
    <div class="toolbar"><div class="field"><label class="f" for="reportMonth">Bulan</label><select id="reportMonth">${monthOptions(state.reportMonth)}</select></div></div>
  </section>
  <div class="grid3 mt">
    <div class="card stat good"><div class="label">Pemasukan ${monthLabel(m)}</div><div class="value">${formatRupiah(t.income)}</div><div class="sub">Semua uang masuk bulan ini</div></div>
    <div class="card stat warn"><div class="label">Belanja ${monthLabel(m)}</div><div class="value">${formatRupiah(t.expense)}</div><div class="sub">${cats.length} kategori terpakai</div></div>
    <div class="card stat ${rate >= 20 ? "good" : "bad"}"><div class="label">Sisa ditabung</div><div class="value">${formatRupiah(t.saved)}</div><div class="sub"><span class="pill ${rate >= 20 ? "good" : "bad"}">${rate}% dari pemasukan</span></div></div>
  </div>
  <div class="grid2">
    <section class="card"><h2>Per bulan, Juni sampai November 2026</h2><table><thead><tr><th>Bulan</th><th class="num">Masuk</th><th class="num">Keluar</th><th class="num">Sisa</th><th class="num">Tabung</th></tr></thead><tbody>${rows}</tbody></table></section>
    <section class="card"><h2>Rincian kategori ${monthLabel(m)}</h2><table><thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">Bagian</th></tr></thead><tbody>${catRows}</tbody></table></section>
  </div>
  <section class="card mt"><h2>Kalkulator Seandainya</h2>
  <p>Potong satu kategori bulan depan, langsung lihat tabungan naik berapa.</p>
  <form id="whatifForm" class="formgrid">
    <div><label class="f" for="wiCat">Kategori yang dipotong</label><select id="wiCat" name="cat">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === wiCat ? " selected" : ""}>${c.name}</option>`).join("")}</select></div>
    <div><label class="f" for="wiCut">Potong sebesar (Rp/bulan)</label><input id="wiCut" name="cut" type="number" min="0" step="50000" value="${wiCut}" required></div>
    <div class="btnrow" style="align-self:end"><button type="submit">Hitung</button></div>
  </form>
  <p class="calcresult">Kalau ${esc(wiCatName)} dipotong ${formatRupiah(wiCut)} per bulan, tabungan ${monthLabel(m)} jadi <strong>${formatRupiah(wiSaved)}</strong>, naik ${formatRupiah(wiCut)}. Tingkat tabungan naik dari ${rate}% menjadi ${wiRate}%.</p>
  </section>
  <section class="card mt"><h2>Saran untuk bulan depan</h2>${tips.map((tip) => `<p>${esc(tip)}</p>`).join("")}<p><a href="#/anggaran">Atur ulang anggaran sekarang</a></p></section>`;
}
function drawCharts(name) {
  if (name !== "ringkasan") return;
  const donut = document.getElementById("donutChart");
  const bar = document.getElementById("barChart");
  const t = totals();
  if (donut) {
    const slices = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id] || 0, color: c.color })).filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
    drawDonut(donut, slices, 180);
  }
  const months = MONTHLY.map((mm) => monthTotals(state.transactions, mm.year, mm.month));
  if (bar) drawBars(bar, MONTHLY.map((mm) => monthShortLabel(mm)), months.map((x) => x.saved), "#166534", 160);
}
function bindForms(name) {
  const txForm = document.getElementById("txForm");
  if (txForm) {
    txForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(txForm);
      const dateVal = String(data.get("date") || "");
      const year = Number(dateVal.slice(0, 4));
      const month = Number(dateVal.slice(5, 7)) - 1;
      const day = Number(dateVal.slice(8, 10));
      const desc = String(data.get("desc") || "").trim();
      const amount = Math.round(Number(data.get("amount") || 0));
      const kind = String(data.get("kind") || "out");
      const cat = String(data.get("cat") || "belanja");
      if (!desc || !amount || amount <= 0 || !year) return;
      if (state.editingId) {
        const tx = state.transactions.find((x) => x.id === state.editingId);
        if (tx) {
          tx.year = year; tx.month = month; tx.day = day; tx.desc = desc; tx.amount = amount; tx.kind = kind; tx.cat = kind === "in" ? "pemasukan" : cat;
        }
        state.editingId = null;
      } else {
        const nextId = state.transactions.reduce((mx, x) => Math.max(mx, x.id), 0) + 1;
        state.transactions.push({ id: nextId, year, month, day, desc, cat: kind === "in" ? "pemasukan" : cat, amount, kind });
        state.transactions.sort((a, b) => (b.year - a.year) || (b.month - a.month) || (b.day - a.day) || (a.id - b.id));
      }
      saveState();
      render();
    });
  }
  const filterCat = document.getElementById("filterCat");
  if (filterCat) filterCat.addEventListener("change", () => { state.txFilterCat = filterCat.value; render(); });
  const filterKind = document.getElementById("filterKind");
  if (filterKind) filterKind.addEventListener("change", () => { state.txFilterKind = filterKind.value; render(); });
  const goalForm = document.getElementById("goalForm");
  if (goalForm) {
    goalForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(goalForm);
      const gname = String(data.get("name") || "").trim();
      const target = Math.round(Number(data.get("target") || 0));
      const saved = Math.round(Number(data.get("saved") || 0));
      const deadline = String(data.get("deadline") || "").trim();
      const note = String(data.get("note") || "").trim() || "Tujuan baru keluarga.";
      if (!gname || target <= 0 || !deadline) return;
      state.goals.push({ id: "goal" + Date.now(), name: gname, target, saved, deadline, note });
      saveState();
      render();
    });
  }
  document.querySelectorAll("[data-goal-form]").forEach((form) => {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const amount = Math.round(Number(data.get("amount") || 0));
      if (amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goalForm);
      if (!goal) return;
      goal.saved += amount;
      saveState();
      render();
    });
  });
  const whatifForm = document.getElementById("whatifForm");
  if (whatifForm) {
    whatifForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(whatifForm);
      state.wiCat = String(data.get("cat") || "makan");
      state.wiCut = Math.max(0, Math.round(Number(data.get("cut") || 0)));
      render();
    });
  }
  const reportMonth = document.getElementById("reportMonth");
  if (reportMonth) reportMonth.addEventListener("change", () => { state.reportMonth = Number(reportMonth.value); render(); });
}
export function bindGlobal() {
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const id = Number(btn.dataset.id || 0);
    if (action === "edit-tx") {
      state.editingId = id;
      render();
    } else if (action === "del-tx") {
      const tx = state.transactions.find((x) => x.id === id);
      if (tx && window.confirm("Hapus transaksi " + tx.desc + " sebesar " + formatRupiah(tx.amount) + "?")) {
        state.transactions = state.transactions.filter((x) => x.id !== id);
        saveState();
        render();
      }
    } else if (action === "cancel-edit") {
      state.editingId = null;
      render();
    } else if (action === "reset-demo") {
      if (window.confirm("Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.")) {
        resetDemo();
        render();
      }
    } else if (action === "save-budget") {
      const input = document.querySelector(`input[data-budget="${btn.dataset.id}"]`);
      if (!input) return;
      const value = Math.round(Number(input.value || 0));
      if (value < 0) return;
      state.budgets[btn.dataset.id] = value;
      saveState();
      render();
    } else if (action === "del-goal") {
      if (window.confirm("Hapus tujuan ini?")) {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.id);
        saveState();
        render();
      }
    }
  });
}
export function redrawCharts() {
  drawCharts(route());
}
