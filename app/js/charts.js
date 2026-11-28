// Charts drawn as inline SVG strings: a donut for category shares and grouped
// bars for the monthly trend. No library, no canvas — the markup is the chart,
// so it prints, scales and screenshots exactly as written.

import { formatYen } from './money.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

// segments: [{ label, value, color }] — values are drawn in order, clockwise.
export function donutSVG(segments, { size = 220, thickness = 34, centerLabel = '', centerValue = '' } = {}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 2;
  const rInner = rOuter - thickness;
  if (total <= 0) {
    return `<svg class="chart donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="No data"><circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="#e5ddcb" stroke-width="${thickness}"/></svg>`;
  }
  let angle = 0;
  const paths = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const path = sweep >= 359.95
        ? `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="${s.color}" stroke-width="${thickness}"/>`
        : `<path d="${arcPath(cx, cy, rOuter, rInner, angle, angle + sweep)}" fill="${s.color}"><title>${s.label}: ${formatYen(s.value)}</title></path>`;
      angle += sweep;
      return path;
    })
    .join('');
  const center = centerValue
    ? `<text x="${cx}" y="${cy - 4}" class="donut-value" text-anchor="middle">${centerValue}</text><text x="${cx}" y="${cy + 18}" class="donut-label" text-anchor="middle">${centerLabel}</text>`
    : '';
  return `<svg class="chart donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${paths}${center}</svg>`;
}

// series: [{ label, income, expenses, balance }] drawn as paired bars with a
// balance dot above each month.
export function trendSVG(series, { width = 640, height = 260 } = {}) {
  const max = Math.max(1, ...series.flatMap((s) => [s.income, s.expenses]));
  const padLeft = 8;
  const padBottom = 26;
  const padTop = 18;
  const plotH = height - padBottom - padTop;
  const groupW = (width - padLeft * 2) / Math.max(1, series.length);
  const barW = Math.min(34, groupW / 3.4);
  const parts = [];
  series.forEach((s, i) => {
    const gx = padLeft + i * groupW + groupW / 2;
    const incomeH = (s.income / max) * plotH;
    const expenseH = (s.expenses / max) * plotH;
    const base = height - padBottom;
    parts.push(`<rect x="${(gx - barW - 3).toFixed(1)}" y="${(base - incomeH).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" fill="#2e7d6b"><title>Income ${formatYen(s.income)}</title></rect>`);
    parts.push(`<rect x="${(gx + 3).toFixed(1)}" y="${(base - expenseH).toFixed(1)}" width="${barW}" height="${expenseH.toFixed(1)}" rx="3" fill="#c73e2e"><title>Expenses ${formatYen(s.expenses)}</title></rect>`);
    const balY = base - Math.max(incomeH, expenseH) - 8;
    parts.push(`<text x="${gx}" y="${balY}" class="trend-balance" text-anchor="middle">${s.balance >= 0 ? '+' : ''}${formatYen(s.balance)}</text>`);
    parts.push(`<text x="${gx}" y="${height - 8}" class="trend-month" text-anchor="middle">${s.label}</text>`);
  });
  return `<svg class="chart trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly income and expenses">${parts.join('')}</svg>`;
}

export function progressBar(ratio, color, { height = 10 } = {}) {
  const pct = Math.max(0, Math.min(100, ratio * 100));
  const over = ratio > 1;
  return `<span class="bar" style="height:${height}px"><span class="bar-fill${over ? ' over' : ''}" style="width:${pct}%;${color ? `background:${color};` : ''}"></span></span>`;
}
