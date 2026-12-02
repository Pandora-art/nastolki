// Фигуры и масти: шахматные силуэты, карточные масти, стрелки, короны.
// Всё — векторные контуры, поэтому одинаково печатается и на А4, и на термопринтере.

// ───────────────────────── шахматы ─────────────────────────

const R = (k) => k;

/** Основание фигуры. */
function base(g, cx, y, w, h, st) {
  g.shape(
    [
      ['M', cx - w / 2, y],
      ['C', cx - w / 2, y - h * 0.4, cx - w * 0.3, y - h, cx, y - h],
      ['C', cx + w * 0.3, y - h, cx + w / 2, y - h * 0.4, cx + w / 2, y],
      ['Z'],
    ],
    st,
  );
  g.rect(cx - w / 2 - 0.01, y, w + 0.02, h * 0.55, { ...st, r: h * 0.2, w: st.w });
}

/**
 * Шахматная фигура. Высота h, основание на yBase.
 * kind: pawn | rook | knight | bishop | queen | king
 */
export function chessPiece(g, kind, cx, yBase, h, st) {
  const u = h; // 1 единица = высота фигуры
  const y = yBase;
  const s = { ...st };
  if (kind === 'pawn') {
    base(g, cx, y, u * 0.34, u * 0.06, s);
    g.path(
      [
        { x: cx - u * 0.09, y: y - u * 0.07 },
        { x: cx + u * 0.09, y: y - u * 0.07 },
        { x: cx + u * 0.13, y: y - u * 0.3 },
        { x: cx + u * 0.1, y: y - u * 0.42 },
        { x: cx - u * 0.1, y: y - u * 0.42 },
        { x: cx - u * 0.13, y: y - u * 0.3 },
      ],
      { ...s, closed: true },
    );
    g.circle(cx, y - u * 0.58, u * 0.15, s);
    g.rect(cx - u * 0.12, y - u * 0.45, u * 0.24, u * 0.035, { ...s, r: u * 0.01 });
    return;
  }
  if (kind === 'rook') {
    base(g, cx, y, u * 0.42, u * 0.07, s);
    const w = u * 0.18;
    g.rect(cx - w, y - u * 0.62, w * 2, u * 0.52, s);
    // зубцы
    for (let i = 0; i < 3; i++) g.rect(cx - w + i * w * 0.72, y - u * 0.78, w * 0.5, u * 0.17, s);
    g.rect(cx - w, y - u * 0.66, w * 2, u * 0.05, { ...s, r: u * 0.01 });
    g.rect(cx - w * 0.75, y - u * 0.5, w * 1.5, u * 0.04, { ...s, r: u * 0.01 });
    return;
  }
  if (kind === 'knight') {
    base(g, cx, y, u * 0.44, u * 0.07, s);
    // голова коня — один контур
    g.path(
      [
        { x: cx - u * 0.1, y: y - u * 0.55 },
        { x: cx - u * 0.2, y: y - u * 0.52 },
        { x: cx - u * 0.22, y: y - u * 0.62 },
        { x: cx - u * 0.12, y: y - u * 0.76 },
        { x: cx + u * 0.02, y: y - u * 0.84 },
        { x: cx + u * 0.14, y: y - u * 0.82 },
        { x: cx + u * 0.2, y: y - u * 0.7 },
        { x: cx + u * 0.22, y: y - u * 0.55 },
        { x: cx + u * 0.14, y: y - u * 0.45 },
        { x: cx + u * 0.1, y: y - u * 0.32 },
        { x: cx + u * 0.1, y: y - u * 0.1 },
        { x: cx - u * 0.1, y: y - u * 0.1 },
      ],
      { ...s, closed: true },
    );
    // глаз и грива
    g.circle(cx + u * 0.1, y - u * 0.68, u * 0.022, { fill: st.stroke === st.fill ? '#ffffff' : st.stroke, stroke: null });
    g.path(
      [
        { x: cx - u * 0.06, y: y - u * 0.8 },
        { x: cx - u * 0.02, y: y - u * 0.6 },
        { x: cx - u * 0.04, y: y - u * 0.28 },
      ],
      { stroke: st.stroke, w: st.w, closed: false },
    );
    return;
  }
  if (kind === 'bishop') {
    base(g, cx, y, u * 0.4, u * 0.07, s);
    g.path(
      [
        { x: cx - u * 0.1, y: y - u * 0.08 },
        { x: cx + u * 0.1, y: y - u * 0.08 },
        { x: cx + u * 0.13, y: y - u * 0.26 },
        { x: cx + u * 0.1, y: y - u * 0.4 },
        { x: cx - u * 0.1, y: y - u * 0.4 },
        { x: cx - u * 0.13, y: y - u * 0.26 },
      ],
      { ...s, closed: true },
    );
    g.rect(cx - u * 0.13, y - u * 0.42, u * 0.26, u * 0.035, { ...s, r: u * 0.01 });
    // митра
    g.path(
      [
        { x: cx, y: y - u * 0.86 },
        { x: cx + u * 0.13, y: y - u * 0.66 },
        { x: cx + u * 0.1, y: y - u * 0.47 },
        { x: cx - u * 0.1, y: y - u * 0.47 },
        { x: cx - u * 0.13, y: y - u * 0.66 },
      ],
      { ...s, closed: true },
    );
    g.line(cx - u * 0.035, y - u * 0.8, cx + u * 0.05, y - u * 0.6, { stroke: st.stroke, w: st.w * 1.1 });
    g.circle(cx, y - u * 0.9, u * 0.035, s);
    return;
  }
  if (kind === 'queen') {
    base(g, cx, y, u * 0.46, u * 0.08, s);
    g.path(
      [
        { x: cx - u * 0.12, y: y - u * 0.1 },
        { x: cx + u * 0.12, y: y - u * 0.1 },
        { x: cx + u * 0.16, y: y - u * 0.34 },
        { x: cx + u * 0.13, y: y - u * 0.5 },
        { x: cx - u * 0.13, y: y - u * 0.5 },
        { x: cx - u * 0.16, y: y - u * 0.34 },
      ],
      { ...s, closed: true },
    );
    g.rect(cx - u * 0.15, y - u * 0.52, u * 0.3, u * 0.035, { ...s, r: u * 0.01 });
    // корона с пятью зубцами
    const zy = y - u * 0.56;
    const pts = [
      { x: cx - u * 0.2, y: zy },
      { x: cx - u * 0.2, y: zy - u * 0.18 },
      { x: cx - u * 0.11, y: zy - u * 0.04 },
      { x: cx - u * 0.06, y: zy - u * 0.22 },
      { x: cx, y: zy - u * 0.06 },
      { x: cx + u * 0.06, y: zy - u * 0.22 },
      { x: cx + u * 0.11, y: zy - u * 0.04 },
      { x: cx + u * 0.2, y: zy - u * 0.18 },
      { x: cx + u * 0.2, y: zy },
    ];
    g.path(pts, { ...s, closed: true });
    for (const dx of [-0.2, 0, 0.2]) g.circle(cx + u * dx, zy - (dx === 0 ? u * 0.3 : u * 0.24), u * 0.035, s);
    return;
  }
  // king
  base(g, cx, y, u * 0.48, u * 0.08, s);
  g.path(
    [
      { x: cx - u * 0.13, y: y - u * 0.1 },
      { x: cx + u * 0.13, y: y - u * 0.1 },
      { x: cx + u * 0.17, y: y - u * 0.36 },
      { x: cx + u * 0.13, y: y - u * 0.52 },
      { x: cx - u * 0.13, y: y - u * 0.52 },
      { x: cx - u * 0.17, y: y - u * 0.36 },
    ],
    { ...s, closed: true },
  );
  g.rect(cx - u * 0.16, y - u * 0.54, u * 0.32, u * 0.035, { ...s, r: u * 0.01 });
  const ky = y - u * 0.58;
  g.path(
    [
      { x: cx - u * 0.18, y: ky },
      { x: cx - u * 0.18, y: ky - u * 0.14 },
      { x: cx - u * 0.07, y: ky - u * 0.02 },
      { x: cx, y: ky - u * 0.16 },
      { x: cx + u * 0.07, y: ky - u * 0.02 },
      { x: cx + u * 0.18, y: ky - u * 0.14 },
      { x: cx + u * 0.18, y: ky },
    ],
    { ...s, closed: true },
  );
  // крест
  g.rect(cx - u * 0.025, ky - u * 0.34, u * 0.05, u * 0.14, { ...s, r: 0 });
  g.rect(cx - u * 0.08, ky - u * 0.3, u * 0.16, u * 0.05, { ...s, r: 0 });
  return;
}

// ───────────────────────── карты ─────────────────────────

/** Сердце/пика/треф — готовые контуры (для карт и мастей). */
export function drawSuit(g, name, cx, cy, size, { fill, stroke = null, w = 0, pattern = null } = {}) {
  const k = size;
  const p = (x, y) => ({ x: cx + (x - 0.5) * k, y: cy + (y - 0.5) * k });
  if (name === 'diamond') {
    g.path([p(0.5, 0.03), p(0.95, 0.5), p(0.5, 0.97), p(0.05, 0.5)], { fill, stroke, w, pattern, closed: true });
    return;
  }
  if (name === 'heart') {
    g.shape(
      [
        ['M', ...Object.values(p(0.5, 0.9))],
        ['C', ...Object.values(p(0.08, 0.62)), ...Object.values(p(0.1, 0.2)), ...Object.values(p(0.3, 0.12))],
        ['C', ...Object.values(p(0.44, 0.06)), ...Object.values(p(0.5, 0.16)), ...Object.values(p(0.5, 0.24))],
        ['C', ...Object.values(p(0.5, 0.16)), ...Object.values(p(0.56, 0.06)), ...Object.values(p(0.7, 0.12))],
        ['C', ...Object.values(p(0.9, 0.2)), ...Object.values(p(0.92, 0.62)), ...Object.values(p(0.5, 0.9))],
        ['Z'],
      ],
      { fill, stroke, w, pattern },
    );
    return;
  }
  if (name === 'spade') {
    g.shape(
      [
        ['M', ...Object.values(p(0.5, 0.05))],
        ['C', ...Object.values(p(0.3, 0.22)), ...Object.values(p(0.05, 0.4)), ...Object.values(p(0.05, 0.6))],
        ['C', ...Object.values(p(0.05, 0.78)), ...Object.values(p(0.22, 0.88)), ...Object.values(p(0.4, 0.82))],
        ['C', ...Object.values(p(0.46, 0.8)), ...Object.values(p(0.5, 0.76)), ...Object.values(p(0.5, 0.72))],
        ['C', ...Object.values(p(0.5, 0.8)), ...Object.values(p(0.54, 0.86)), ...Object.values(p(0.48, 0.92))],
        ['L', ...Object.values(p(0.38, 0.97))],
        ['L', ...Object.values(p(0.62, 0.97))],
        ['C', ...Object.values(p(0.56, 0.86)), ...Object.values(p(0.5, 0.8)), ...Object.values(p(0.5, 0.72))],
        ['C', ...Object.values(p(0.5, 0.76)), ...Object.values(p(0.54, 0.8)), ...Object.values(p(0.6, 0.82))],
        ['C', ...Object.values(p(0.78, 0.88)), ...Object.values(p(0.95, 0.78)), ...Object.values(p(0.95, 0.6))],
        ['C', ...Object.values(p(0.95, 0.4)), ...Object.values(p(0.7, 0.22)), ...Object.values(p(0.5, 0.05))],
        ['Z'],
      ],
      { fill, stroke, w, pattern },
    );
    return;
  }
  // треф
  const r = size * 0.22;
  g.circle(cx, cy - size * 0.2, r, { fill, stroke, w, pattern });
  g.circle(cx - size * 0.21, cy + size * 0.08, r, { fill, stroke, w, pattern });
  g.circle(cx + size * 0.21, cy + size * 0.08, r, { fill, stroke, w, pattern });
  g.path([p(0.45, 0.72), p(0.55, 0.72), p(0.6, 0.94), p(0.4, 0.94)], { fill, stroke, w, pattern, closed: true });
}

/** Маленькая корона (дамка в шашках, «король»). */
export function crown(g, cx, cy, size, { fill, stroke = null, w = 0 } = {}) {
  const s = size;
  g.path(
    [
      { x: cx - s * 0.5, y: cy + s * 0.34 },
      { x: cx - s * 0.5, y: cy - s * 0.2 },
      { x: cx - s * 0.26, y: cy + s * 0.02 },
      { x: cx, y: cy - s * 0.36 },
      { x: cx + s * 0.26, y: cy + s * 0.02 },
      { x: cx + s * 0.5, y: cy - s * 0.2 },
      { x: cx + s * 0.5, y: cy + s * 0.34 },
    ],
    { fill, stroke, w, closed: true },
  );
  g.rect(cx - s * 0.5, cy + s * 0.34 - 0.02, s, 0.06, { fill, stroke, w });
}

/** Стрелка (для правил и направлений). */
export function arrow(g, x1, y1, x2, y2, { stroke = '#111', w = 0.035, head = 0.22 } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.line(x1, y1, x2, y2, { stroke, w, cap: 'round' });
  const h = head;
  g.line(x2, y2, x2 - Math.cos(a - 0.5) * h, y2 - Math.sin(a - 0.5) * h, { stroke, w, cap: 'round' });
  g.line(x2, y2, x2 - Math.cos(a + 0.5) * h, y2 - Math.sin(a + 0.5) * h, { stroke, w, cap: 'round' });
}

/** Волнистая линия (змея, река). */
export function wavy(g, x1, y1, x2, y2, amp, waves, { stroke = '#111', w = 0.05 } = {}) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const pts = [];
  const n = waves * 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = Math.sin(t * Math.PI * 2 * waves) * amp;
    pts.push({ x: x1 + dx * t + nx * off, y: y1 + dy * t + ny * off });
  }
  g.path(pts, { closed: false, stroke, w, cap: 'round', join: 'round' });
  return pts;
}
