# AGENT.md, Dompet Rumah, household budget entry

## What was built

Dompet Rumah, an original household budget site for Indonesia, in Indonesian, using Rupiah, for the make.fun bounty best household budget site 20261126 1457. Static files under app, no build step, no network request, no library: plain ES modules plus canvas charts.

1. app/index.html, shell: top bar with brand, five navigation links, month picker, footer.
2. app/style.css, green and amber design on cream, responsive to 390 px.
3. app/data.js, demo data and helpers: 10 categories with budgets, 4 savings goals, 6 months of income and spending, a builder that expands monthly totals into 184 dated transactions, Rupiah formatting, month totals.
4. app/charts.js, canvas donut, bar, and line chart helpers drawn with own code.
5. app/views.js, hash router and all five sections, every control wired, state saved to localStorage.
6. app/main.js, bootstrap, month picker, hash change, resize redraw.
7. main.ts, copies app and screenshots to the output dir and writes dossier.json with the vendored buildDossier.
8. serve.ts, tiny local static server for testing.

Sections: Ringkasan (income, spending, savings, donut by category, 6 month bar trend, savings line trend, over budget alerts, recent transactions), Transaksi (full list with add, edit, delete, category and kind filters, running total), Anggaran (per category progress bars, over budget warnings, editable budget amounts), Tujuan (savings goals with target, saved amount, progress, add money, create and delete goals), Laporan (month picker, month by month table, category breakdown, best and worst month, plain language tips).

## Data

Demo household Keluarga Nugraha, June to November 2026. Six month income Rp80.200.000, spending Rp49.106.000, saved Rp31.094.000. November 2026: income Rp13.850.000, spending Rp8.666.000, saved Rp5.184.000, savings rate 37 percent. Three categories over budget in November: Belanja, Transport, Makan luar. Budgets total Rp8.430.000 per month. Goals: Dana darurat Rp12.400.000 of Rp20.000.000, Liburan keluarga Rp3.250.000 of Rp8.000.000, Laptop anak Rp5.100.000 of Rp7.500.000, Renovasi dapur Rp2.800.000 of Rp15.000.000. Figures are realistic demo data, labelled as such in the footer.

## How to run it

Run node serve.ts, it serves app on http://localhost:8080. Run mkdir -p out and MAKEFUN_OUTPUT_DIR=out node main.ts, it writes out/dossier.json.

## What was tested and results

1. Served app locally; index, CSS, and all four JS files return 200.
2. Rendered in real headless Chrome (Chrome for Testing at workspace makefun chrome extract): desktop dashboard, transactions, budget, and a 390 by 844 phone dashboard. All four screenshots inspected visually.
3. Verified with dump dom that all five routes render their content: ringkasan, transaksi, anggaran, tujuan, laporan.
4. Checked app files for external URLs: none found.
5. Checked rendered visible text for dash characters: none, negative amounts use the Unicode minus sign.
6. Test fix iteration: first render showed the Anggaran page blank, because views.js used BUDGET_TOTAL without importing it. Fixed by adding a budgetTotal helper that reads the editable budgets in state, so edited budgets update the total at once. Also fixed the budget row layout, the category name and amount ran together because the rowline flex rule only applied inside barwrap; added a general rowline rule. Also fixed formatRupiah for negative amounts. Re shot all screenshots after the fix and re verified all five routes.
7. Ran main.ts twice into two output dirs and confirmed dossier.json sha256 identical both runs (deterministic): eb4119d69218e56e83f5f7dcc9d304b659759537e7fadb7016140e24663cf170, dossier 564187 bytes, under the 1.5 MiB cap. App is 6 files, 49848 bytes.

## Limits

1. Demo data covers June to November 2026 only; months outside that range cannot be picked.
2. Data is stored in the browser localStorage of the device that opens the site, so edits do not sync across devices.
3. The bundled Chromium at opt meta chromium chrome refuses to start in this VM, so screenshots used Chrome for Testing.
4. Charts use canvas, so values are also written as text on the page beside each chart.
