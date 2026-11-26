// Hand-drawn SVG charts: a donut for spending by category, vertical bars for
// monthly income vs spending, and a progress ring for savings goals. Zero deps.

export function donut(segments, size = 220) {
  // segments: [{ label, value, color }], values > 0 only.
  const total = segments.reduce((a, s) => a + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  if (!total) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ece5d2" stroke-width="34"/><text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#5a6b62">No spending yet</text></svg>`;
  }
  let offset = -Math.PI / 2;
  const parts = segments.map((s) => {
    const frac = s.value / total;
    const a0 = offset;
    const a1 = offset + frac * Math.PI * 2;
    offset = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a1);
    const yi0 = cy + inner * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a0);
    const yi1 = cy + inner * Math.sin(a0);
    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi0.toFixed(1)} ${yi0.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi1.toFixed(1)} ${yi1.toFixed(1)} Z`;
    return `<path d="${d}" fill="${s.color}"><title>${s.label}</title></path>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">${parts.join('')}
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5a6b62">Total spent</text>
  <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="21" font-weight="700" fill="#22302a" font-family="Georgia, serif">$${Math.round(total).toLocaleString('en-US')}</text></svg>`;
}

export function ring(percent, size = 92) {
  const p = Math.max(0, Math.min(100, percent));
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const done = (p / 100) * c;
  const color = p >= 100 ? '#2e7d4f' : p >= 75 ? '#1e4d3b' : '#e9a13b';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${Math.round(p)} percent saved">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#ece5d2" stroke-width="10"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${done.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="${size / 2}" y="${size / 2 + 5}" text-anchor="middle" font-size="17" font-weight="700" fill="#22302a">${Math.round(p)}%</text>
  </svg>`;
}

export function monthBars(months, incomeByMonth, spentByMonth, money0) {
  // months: [{ key, label }]; two bars per month (income sage, spending coral).
  const max = Math.max(1, ...months.map((m) => Math.max(incomeByMonth[m.key] || 0, spentByMonth[m.key] || 0)));
  const cols = months.map((m) => {
    const inc = incomeByMonth[m.key] || 0;
    const out = spentByMonth[m.key] || 0;
    const incH = Math.max(3, Math.round((inc / max) * 132));
    const outH = Math.max(3, Math.round((out / max) * 132));
    return `<div class="bar-col">
      <span class="bar-val">${money0(inc)}</span>
      <div style="display:flex; gap:4px; align-items:flex-end; height:132px;">
        <div class="bar inc" style="height:${incH}px; width:22px;" title="Income ${money0(inc)}"></div>
        <div class="bar" style="height:${outH}px; width:22px; background:#d95d39;" title="Spent ${money0(out)}"></div>
      </div>
      <span class="bar-lbl">${m.label}</span>
    </div>`;
  });
  return `<div class="bars">${cols.join('')}</div>
  <p class="small muted tight"><span class="dot" style="background:#7a9b57"></span>Income &nbsp; <span class="dot" style="background:#d95d39"></span>Spent</p>`;
}
