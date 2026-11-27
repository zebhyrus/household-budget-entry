import { MONTHLY, monthLabel } from "./data.js";
import { bindGlobal, loadState, redrawCharts, render, state } from "./views.js";
function fillMonthSelect() {
  const select = document.getElementById("monthSelect");
  select.innerHTML = MONTHLY.map((m, i) => `<option value="${i}">${monthLabel(m)}</option>`).join("");
  select.value = String(state.monthIndex);
  select.addEventListener("change", () => {
    state.monthIndex = Number(select.value);
    state.editingId = null;
    render();
  });
}
loadState();
fillMonthSelect();
bindGlobal();
render();
window.addEventListener("hashchange", () => {
  state.editingId = null;
  render();
});
let resizeTimer = null;
window.addEventListener("resize", () => {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(redrawCharts, 150);
});
