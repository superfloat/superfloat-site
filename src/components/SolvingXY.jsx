import { useEffect, useRef, useState } from "react";

// "Solving x for y". Hover (or tap) a letter and it becomes a small pixel display cycling through what we
// solve (x) or who it is for (y). Each scene is a brightness field rendered on a fine pixel grid with an
// ordered (Bayer) dither, so soft edges and fills come out as pixel texture. A scene is built once per frame
// from (t, a), time in seconds and the display's aspect ratio, and returns a function of pixel position:
// x in 0..a across, y in 0..1 down.

const g = (d, w) => Math.exp(-(d * d) / (w * w));
const frac = (x) => x - Math.floor(x);
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const ease = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (n) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const seg = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(x - (ax + k * dx), y - (ay + k * dy));
};
const inRect = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const rectEdge = (x, y, x0, y0, x1, y1, w) =>
  inRect(x, y, x0 - w, y0 - w, x1 + w, y1 + w) && !inRect(x, y, x0 + w, y0 + w, x1 - w, y1 - w);
const brackets = (x, y, cx, cy, hw, hh, arm, w) => {
  const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
  const onV = Math.abs(dx - hw) < w && dy <= hh + w && dy >= hh - arm;
  const onH = Math.abs(dy - hh) < w && dx <= hw + w && dx >= hw - arm;
  return onV || onH;
};

const SCENES = {
  // Oscilloscope: an input pulse and the response, the gap between them closing.
  latency: (t, a) => {
    const p = frac(t / 4.2);
    const gap = lerp(a * 0.62, a * 0.1, ease((p - 0.12) / 0.55));
    const x0 = a * 0.12, w = a * 0.045, hi = 0.28, lo = 0.6;
    const edges = [x0, x0 + w, x0 + gap, x0 + gap + w];
    return (x, y) => {
      const grid = (frac(x / (a * 0.1)) < 0.03 || frac(y / 0.125) < 0.04) && frac((x + y) * 40) < 0.5 ? 0.2 : 0;
      const up = (x > edges[0] && x < edges[1]) || (x > edges[2] && x < edges[3]);
      const trace = g(y - (up ? hi : lo), 0.018);
      let vert = 0;
      for (const e of edges) if (Math.abs(x - e) < 0.009 && y > hi && y < lo) vert = 1;
      const fill = up && y > hi && y < lo ? 0.3 : 0;
      const by = 0.82;
      const bracket = (Math.abs(y - by) < 0.01 && x > x0 + w && x < x0 + gap) || ((Math.abs(x - x0 - w) < 0.008 || Math.abs(x - x0 - gap) < 0.008) && Math.abs(y - by) < 0.05) ? 0.85 : 0;
      return Math.max(grid, trace, vert, fill, bracket);
    };
  },
  // A dense spectrum whose energy settles to half, under the old ceiling.
  power: (t) => {
    const p = frac(t / 5);
    const amp = lerp(0.36, 0.18, ease((p - 0.15) / 0.3) - ease((p - 0.85) / 0.15));
    return (x, y) => {
      const s = 0.55 + 0.45 * Math.abs(Math.sin(x * 9.1 + t * 2.1) * Math.cos(x * 3.3 - t * 0.9) + 0.35 * Math.sin(x * 27 - t * 3.7));
      const h = amp * clamp(s);
      const d = Math.abs(y - 0.5);
      const body = d < h ? 0.25 + 0.75 * (d / h) ** 3 : 0;
      const ceiling = Math.abs(d - 0.36) < 0.008 && frac(x * 14) < 0.5 ? 0.6 : 0;
      return Math.max(body, ceiling, g(y - 0.5, 0.006) * 0.4);
    };
  },
  // Warp: streaks leaving the centre, longer and brighter as they speed up.
  speed: (t, a) => {
    const N = 140, cx = a / 2, cy = 0.5;
    return (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1;
      const b = Math.floor(ang * N);
      if (Math.abs(ang - (b + 0.5) / N) * Math.PI * 2 * r > 0.006 + r * 0.004) return 0;
      const head = frac(t * (0.35 + hash(b) * 0.5) + hash(b + 7)) ** 2 * 1.2;
      const len = 0.03 + head * 0.35;
      if (r > head || r < head - len || r < 0.04) return 0;
      return (0.3 + 0.7 * (1 - (head - r) / len)) * clamp(head * 2.2);
    };
  },
  // Tokens written line by line, fast, scrolling up.
  tokens: (t, a) => {
    const rows = 9, s = t * 2.6;
    return (x, y) => {
      const fy = y * rows + frac(s);
      const line = Math.floor(fy) + Math.floor(s);
      const ly = frac(fy);
      if (ly < 0.3 || ly > 0.72) return 0;
      const reveal = clamp(s - (line - rows + 1));
      const head = reveal * a * 0.94 + a * 0.03;
      if (x < a * 0.03 || x > head + 0.03) return 0;
      if (x > head) return reveal < 1 ? 1 : 0;
      const slot = Math.floor(x / 0.11 + hash(line) * 3);
      const on = frac(x / 0.11 + hash(line) * 3) < 0.25 + 0.6 * hash(slot * 13.7 + line);
      return on ? (head - x < 0.12 && reveal < 1 ? 1 : 0.62) : 0;
    };
  },
  // Chase camera low behind a jet's tail at speed: the fin fills the left, the fuselage runs to the nose
  // at upper right, both afterburners fire at the camera, and wingmen pull contrails across the sky.
  defence: (t, a) => {
    const sx = a / 1.82; // the scene is drawn for a 1.82:1 display; stretch x to fit others
    const shake = [0.004 * Math.sin(t * 53), 0.004 * Math.sin(t * 41 + 1)];
    const J = (pts) => pts.map(([px, py]) => [px * sx + shake[0], py + shake[1]]);
    const polyHit = (x, y, pts) => {
      let inside = false, edge = 9;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        edge = Math.min(edge, seg(x, y, xi, yi, xj, yj));
      }
      return inside ? edge : -1;
    };
    const wing = J([[0.5, 0.6], [1.0, 0.62], [1.82, 0.86], [1.82, 1], [0.55, 1]]);
    const body = J([[0.04, 0.55], [0.55, 0.42], [1.05, 0.36], [1.24, 0.38], [1.3, 0.43], [1.14, 0.5], [0.7, 0.7], [0.42, 1], [0, 1], [0, 0.62]]);
    const spine = J([[0.4, 0.47], [1.1, 0.37]]);
    const canopy = J([[1.04, 0.37], [1.18, 0.355], [1.26, 0.39], [1.12, 0.41]]);
    const fin = J([[0.03, 0.06], [0.2, 0.0], [0.45, 0.52], [0.36, 0.6], [0.1, 0.62]]);
    const finPanel = J([[0.08, 0.14], [0.19, 0.1], [0.28, 0.32], [0.13, 0.36]]);
    const nozzles = [[0.27 * sx, 0.69, 0.075], [0.47 * sx, 0.82, 0.08]].map(([x, y, r]) => [x + shake[0], y + shake[1], r]);
    const flick = 0.85 + 0.15 * Math.sin(t * 47) * Math.sin(t * 29);
    const vx = 1.55 * sx, vy = 0.22; // heading
    const mates = [
      { x: 1.22 * sx + 0.03 * Math.sin(t * 0.8), y: 0.13 + 0.02 * Math.sin(t * 1.1), s: 0.07, bank: 0.4 },
      { x: 1.55 * sx + 0.02 * Math.sin(t * 0.9 + 2), y: 0.3 + 0.02 * Math.sin(t * 0.7), s: 0.09, bank: -0.3 },
      { x: 1.12 * sx + 0.025 * Math.sin(t * 1.2 + 1), y: 0.22 + 0.015 * Math.sin(t), s: 0.055, bank: 0.1 },
    ];
    return (x, y) => {
      let k = 0;
      // clouds sweeping past, low in the frame
      const cx = x * 2.4 + t * 2.2, cy = y * 2.4 - t * 0.9;
      const n = Math.sin(cx) * Math.sin(cy * 1.3 + Math.sin(cx * 0.7)) + 0.6 * Math.sin(cx * 2.3 + cy * 1.7);
      if (n > 0.95) k = 0.16 + 0.2 * clamp(n - 0.95);
      // speed streaks out of the heading
      const dx = x - vx, dy = y - vy, r = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) / 6.2832 + 1) % 1, bin = Math.floor(ang * 110);
      if (r > 0.12 && Math.abs(ang - (bin + 0.5) / 110) * 6.2832 * r < 0.0045 && hash(bin) > 0.45) {
        const head = frac(t * (0.9 + hash(bin + 3)) + hash(bin + 9)) * 1.8;
        if (r < head && r > head - 0.3) k = Math.max(k, 0.6 * (1 - (head - r) / 0.3));
      }
      // wingmen and contrails
      for (const m of mates) {
        const cb = Math.cos(m.bank), sb = Math.sin(m.bank);
        const lx = ((x - m.x) * cb + (y - m.y) * sb) / m.s, ly = (-(x - m.x) * sb + (y - m.y) * cb) / m.s;
        const delta = ly > -0.5 && ly < 0.35 && Math.abs(lx) < 0.12 + (ly + 0.5) * 1.1;
        const tails = ly > 0.15 && ly < 0.5 && Math.abs(Math.abs(lx) - 0.28) < 0.1;
        if (delta || tails) k = Math.max(k, delta && ly > 0.25 ? 1 : 0.8);
        for (const side of [-0.18, 0.18]) if (Math.hypot(lx - side, ly - 0.38) < 0.1) k = 1;
        if (ly > 0.5 && ly < 14) {
          const curve = lx - 0.015 * (ly - 0.5) ** 2 * Math.sign(m.bank || 1);
          if (Math.abs(Math.abs(curve) - 0.3) < 0.05 + ly * 0.004) k = Math.max(k, 0.55 * (1 - ly / 14));
        }
      }
      // our jet
      const hw = polyHit(x, y, wing);
      if (hw >= 0) k = hw < 0.012 ? 1 : frac((x - y * 0.4) * 9) < 0.05 ? 0.5 : 0.24;
      const hb = polyHit(x, y, body);
      if (hb >= 0) k = hb < 0.012 ? 1 : seg(x, y, ...spine[0], ...spine[1]) < 0.006 ? 0.9 : 0.16 + 0.12 * (1 - y);
      const hc = polyHit(x, y, canopy);
      if (hc >= 0) k = hc < 0.01 ? 1 : 0.75;
      const hf = polyHit(x, y, fin);
      if (hf >= 0) k = hf < 0.013 ? 1 : polyHit(x, y, finPanel) >= 0 ? 0.5 : 0.32;
      // nozzles and plumes toward the lower left
      for (const [nx, ny, nr] of nozzles) {
        const d = Math.hypot(x - nx, y - ny);
        if (d < nr) k = d > nr * 0.82 ? 1 : d < nr * 0.62 * flick ? 1 : 0.3;
        const ux = -0.45, uy = 0.89; // plume direction
        const along = (x - nx) * ux + (y - ny) * uy, across = Math.abs((x - nx) * uy - (y - ny) * ux);
        if (along > nr * 0.2 && along < 0.62) {
          const w = nr * 0.85 + along * 0.32;
          const ragged = w * (0.85 + 0.15 * Math.sin(along * 70 - t * 50 + nx * 40));
          if (across < ragged) {
            const fade = 1 - along / 0.62;
            const core = across < w * 0.42 && along < 0.42 * flick;
            const diamond = 0.5 + 0.5 * Math.cos(along * 42 - t * 38);
            k = core ? 1 : Math.max(k === 1 ? 0.3 : k, clamp(fade * (diamond > 0.55 ? 1.1 : 0.5)));
          }
        }
      }
      return k;
    };
  },
  // A road in perspective, the car ahead seen from behind and tracked.
  vehicles: (t, a) => {
    const h = 0.26, cx = a / 2;
    const zc = 1.45 + 0.35 * Math.sin(t * 0.9);
    const vc = h + 0.7 / zc;
    const sc = (vc - h) / (1 - h);
    const drift = 0.05 * Math.sin(t * 0.7);
    const ccx = cx + drift * sc;
    const W = a * 0.36 * sc, H = 0.42 * sc;
    const top = vc - H;
    return (x, y) => {
      if (y < h) return Math.abs(y - h) < 0.006 ? 0.5 : 0;
      const depth = (y - h) / (1 - h);
      const z = 0.7 / (y - h);
      const half = a * 0.62 * depth;
      const px = Math.abs(x - cx - drift * depth);
      const move = frac(z * 0.8 - t * 2.6);
      let k = 0;
      if (Math.abs(px - half) < 0.008 + 0.012 * depth) k = 0.95;
      if (Math.abs(px - half * 0.34) < 0.006 + 0.01 * depth && move < 0.45) k = 0.85;
      if (px < half && move < 0.05) k = Math.max(k, 0.12);
      // car: cabin, body, lights, bumper, wheels
      const rx = x - ccx, ax = Math.abs(rx);
      if (y > top && y < vc) {
        const fy = (y - top) / H;
        if (fy < 0.4) { if (ax < W * (0.3 + 0.12 * fy / 0.4)) k = fy > 0.1 && ax < W * 0.34 - 0.012 ? 0.3 : 0.95; }
        else if (fy < 0.85) { if (ax < W / 2) k = fy > 0.52 && fy < 0.66 && ax > W * 0.3 ? 1 : 0.7; }
        else if (ax > W * 0.3 && ax < W * 0.46) k = 1;
      }
      if (brackets(x, y, ccx, top + H / 2, W / 2 + 0.05, H / 2 + 0.05, 0.05, 0.008)) k = 1;
      return k;
    };
  },
  // A price trace scrolling with its fill, and the book on the right.
  trading: (t, a) => {
    const headX = a * 0.72;
    const price = (wx) => 0.5 + 0.16 * Math.sin(wx * 4.1) + 0.08 * Math.sin(wx * 11.3 + 1) + 0.035 * Math.sin(wx * 29.7) + 0.015 * Math.sin(wx * 71);
    const shift = t * 0.35;
    const last = price(headX + shift);
    const tick = Math.floor(t * 6);
    return (x, y) => {
      let k = frac(y / 0.125) < 0.04 && frac(x * 30) < 0.4 ? 0.16 : 0;
      if (x <= headX) {
        const p = price(x + shift);
        if (y > p) k = Math.max(k, 0.32 * (1 - (y - p) / (1 - p + 0.001)) * clamp(x / 0.3));
        if (Math.abs(y - p) < 0.014) k = 1;
      } else if (x < headX + 0.06) {
        if (Math.abs(y - last) < 0.006) k = 0.8;
      } else {
        const lvl = Math.round((y - last) / 0.035);
        if (lvl !== 0 && Math.abs(y - (last + lvl * 0.035)) < 0.012) {
          const size = (0.15 + 0.6 * hash(lvl * 3.1 + tick * 0.37) * Math.exp(-Math.abs(lvl) * 0.1)) * (a - headX - 0.08);
          if (x - headX - 0.08 < size) k = lvl > 0 ? 0.95 : 0.45;
        }
      }
      return Math.max(k, g(Math.hypot(x - headX, y - last), 0.024) * (0.7 + 0.3 * Math.sin(t * 9)));
    };
  },
  // A two-link arm picking boxes off a conveyor and placing them.
  industrial: (t, a) => {
    const p = frac(t / 3.2);
    const base = [a * 0.85, 0.92], L1 = 0.56, L2 = 0.54;
    const pick = [a * 0.36, 0.58], pickUp = [a * 0.36, 0.36], drop = [a * 0.62, 0.5];
    let tgt;
    if (p < 0.3) tgt = [lerp(drop[0], pickUp[0], ease(p / 0.3)), lerp(drop[1], pickUp[1], ease(p / 0.3))];
    else if (p < 0.4) tgt = [pick[0], lerp(pickUp[1], pick[1], ease((p - 0.3) / 0.1))];
    else if (p < 0.5) tgt = [pick[0], lerp(pick[1], pickUp[1], ease((p - 0.4) / 0.1))];
    else if (p < 0.8) tgt = [lerp(pickUp[0], drop[0], ease((p - 0.5) / 0.3)), lerp(pickUp[1], drop[1], ease((p - 0.5) / 0.3))];
    else tgt = drop;
    const dx = tgt[0] - base[0], dy = tgt[1] - base[1];
    const d = clamp(Math.hypot(dx, dy), 0.05, L1 + L2 - 0.001);
    const off = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const a0 = Math.atan2(dy, dx);
    const e1 = [base[0] + L1 * Math.cos(a0 + off), base[1] + L1 * Math.sin(a0 + off)];
    const elbow = e1; // targets are always left of the base, so this keeps the elbow up
    const spacing = a * 0.3;
    const boxes = [];
    for (let n = -3; n <= 0; n++) {
      if (n === 0 && p >= 0.4) continue;
      const bx = pick[0] + (p - 0.4) * spacing + n * spacing;
      if (bx > -0.1) boxes.push(bx);
    }
    const carried = p >= 0.4 && p < 0.8;
    const bw = 0.07, bh = 0.12, belt = 0.7;
    const placed = p >= 0.8 ? 1 - (p - 0.8) / 0.2 : 0;
    const box = (x, y, cx, top) => (inRect(x, y, cx - bw, top, cx + bw, top + bh) ? (rectEdge(x, y, cx - bw, top, cx + bw, top + bh, 0.013) ? 1 : 0.38) : -1);
    return (x, y) => {
      let k = 0;
      if (x < a * 0.5 && (Math.abs(y - belt) < 0.007 || Math.abs(y - belt - 0.07) < 0.007)) k = 0.7;
      if (x < a * 0.5 && Math.abs(y - belt - 0.035) < 0.014 && frac(x * 14 - t * 1.2) < 0.3) k = 0.5;
      for (const bx of boxes) { const b = box(x, y, bx, belt - bh); if (b >= 0) k = b; }
      if (carried) { const b = box(x, y, tgt[0], tgt[1] + 0.02); if (b >= 0) k = b; }
      if (placed > 0) { const b = box(x, y, drop[0], drop[1] + 0.02); if (b >= 0) k = Math.max(k, b * placed); }
      if (inRect(x, y, base[0] - 0.08, base[1] - 0.02, base[0] + 0.08, 1)) k = 0.55;
      const arm = Math.min(seg(x, y, base[0], base[1], elbow[0], elbow[1]), seg(x, y, elbow[0], elbow[1], tgt[0], tgt[1]));
      if (arm < 0.02) k = 1;
      if (Math.hypot(x - elbow[0], y - elbow[1]) < 0.035) k = 1;
      if (Math.hypot(x - elbow[0], y - elbow[1]) < 0.015) k = 0;
      const grip = carried ? bw + 0.012 : bw + 0.04;
      if (Math.abs(y - tgt[1] - 0.045) < 0.045 && (Math.abs(x - tgt[0] - grip) < 0.011 || Math.abs(x - tgt[0] + grip) < 0.011)) k = 1;
      if (Math.abs(y - tgt[1]) < 0.011 && Math.abs(x - tgt[0]) < grip) k = 1;
      return k;
    };
  },
};

const X = [
  { id: "latency", label: "LATENCY" },
  { id: "power", label: "POWER" },
  { id: "speed", label: "SPEED" },
  { id: "tokens", label: "TOKENS / S" },
];
const Y = [
  { id: "defence", label: "AUTONOMOUS DEFENCE" },
  { id: "vehicles", label: "AUTONOMOUS VEHICLES" },
  { id: "trading", label: "ALGORITHMIC TRADING" },
  { id: "industrial", label: "INDUSTRIAL AUTOMATION" },
];

const PITCH = 3; // css px per pixel cell
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((b) => (b + 0.5) / 16);

function PixelScene({ id }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const draw = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cols = Math.floor(w / PITCH), rows = Math.floor(h / PITCH);
      const a = cols / rows;
      const field = SCENES[id](reduce ? 2 : (now - start) / 1000 + 0.6, a);
      const size = PITCH - 0.9;
      const ox = (w - cols * PITCH) / 2, oy = (h - rows * PITCH) / 2;
      ctx.fillStyle = "#f2f1ec";
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) / rows;
        for (let i = 0; i < cols; i++) {
          const k = field(((i + 0.5) / cols) * a, y);
          const on = k > BAYER[(j & 3) * 4 + (i & 3)];
          ctx.globalAlpha = on ? 0.45 + 0.55 * Math.min(1, k) : 0.07;
          ctx.fillRect(ox + i * PITCH, oy + j * PITCH, size, size);
        }
      }
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [id]);
  return <canvas ref={canvas} className="xy-canvas" aria-hidden="true" />;
}

function Slot({ letter, items, label }) {
  const [index, setIndex] = useState(null);
  const timer = useRef(null);
  const stop = () => { clearInterval(timer.current); timer.current = null; setIndex(null); };
  const start = () => {
    if (timer.current) return;
    setIndex(0);
    timer.current = setInterval(() => setIndex((i) => ((i ?? -1) + 1) % items.length), 3400);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  const item = index === null ? null : items[index];
  return (
    <button
      type="button"
      className={`xy-slot ${item ? "is-on" : ""}`}
      aria-label={`${label}: ${items.map((i) => i.label.toLowerCase()).join(", ")}`}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
      onClick={() => (timer.current ? stop() : start())}
    >
      {item ? (
        <span key={item.id} className="xy-frame">
          <PixelScene id={item.id} />
          <span className="xy-label">{item.label}</span>
        </span>
      ) : (
        <span className="xy-letter">{letter}</span>
      )}
    </button>
  );
}

export default function SolvingXY() {
  return (
    <p className="xy-sentence">
      <span className="xy-pair"><span>Solving</span><Slot letter="x" items={X} label="What we solve" /></span>
      <span className="xy-pair"><span>for</span><Slot letter="y" items={Y} label="Who it is for" /></span>
    </p>
  );
}
