import { formatShort } from "./data.js";
function setupCanvas(canvas, height) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}
export function drawDonut(canvas, slices, height = 260) {
  const size = height;
  const { ctx, width } = setupCanvas(canvas, size);
  const cx = width / 2;
  const cy = size / 2;
  const outer = Math.min(104, Math.floor(size / 2) - 8, Math.floor(width / 2) - 4);
  const inner = Math.round(outer * 0.6);
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = "#5b6b60";
    ctx.font = "15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Belum ada belanja bulan ini", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#1c2b21";
  ctx.font = "700 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Total belanja", cx, cy - 6);
  ctx.font = "700 21px Georgia, serif";
  ctx.fillText(formatShort(total), cx, cy + 20);
}
export function drawBars(canvas, labels, values, color, height = 240) {
  const { ctx, width } = setupCanvas(canvas, height);
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 30;
  const max = Math.max(...values, 1);
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const gap = plotW / values.length;
  const barW = Math.min(52, gap * 0.58);
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "center";
  for (let i = 0; i < values.length; i++) {
    const h = Math.max(3, (values[i] / max) * plotH);
    const x = padLeft + gap * i + (gap - barW) / 2;
    const y = padTop + plotH - h;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, 5);
    ctx.fill();
    ctx.fillStyle = "#1c2b21";
    ctx.fillText(formatShort(values[i]), padLeft + gap * i + gap / 2, y - 7);
    ctx.fillStyle = "#5b6b60";
    ctx.fillText(labels[i], padLeft + gap * i + gap / 2, height - 10);
  }
  ctx.strokeStyle = "#e3dcc9";
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop + plotH);
  ctx.lineTo(width - padRight, padTop + plotH);
  ctx.stroke();
}
export function drawLine(canvas, labels, values, color) {
  const height = 200;
  const { ctx, width } = setupCanvas(canvas, height);
  const padLeft = 10;
  const padRight = 10;
  const padTop = 26;
  const padBottom = 30;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const step = values.length > 1 ? plotW / (values.length - 1) : 0;
  const points = values.map((v, i) => [padLeft + step * i, padTop + plotH - ((v - min) / span) * plotH]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "center";
  for (let i = 0; i < points.length; i++) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(points[i][0], points[i][1], 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fffdf8";
    ctx.beginPath();
    ctx.arc(points[i][0], points[i][1], 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c2b21";
    ctx.fillText(formatShort(values[i]), points[i][0], points[i][1] - 11);
    ctx.fillStyle = "#5b6b60";
    ctx.fillText(labels[i], points[i][0], height - 10);
  }
}
