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
  // Chase camera low behind a fighter's tail, after a reference clip: the jet holds still in frame
  // (faceted, like a low-poly model) while the sky rolls behind it, wingmen pull contrails overhead,
  // and both afterburners fire toward the camera. Coordinates are in display heights, origin top left.
  defence: (t, a) => {
    const polyHit = (x, y, pts) => {
      let inside = false, edge = 9;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        edge = Math.min(edge, seg(x, y, xi, yi, xj, yj));
      }
      return inside ? edge : -1;
    };
    const ox = Math.max(0, (a - 1.82) / 2) + 0.004 * Math.sin(t * 53), oy = 0.004 * Math.sin(t * 41);
    // traced from the reference frame (4:3, in frame heights); the wing runs on past its right edge
    const F = (pts) => pts.map(([px, py]) => [px * 0.86 + ox + 0.03, py * 0.86 + oy]);
    const facets = [
      [F([[0, 0.55], [0.14, 0.57], [0.14, 0.7], [0, 0.73]]), 0.3], // far wing, off to the left
      [F([[0.4, 0.76], [0.78, 0.62], [1.2, 0.68], [0.85, 1.1], [0.45, 1.1]]), 0.22], // belly
      [F([[0.72, 0.76], [1.2, 0.68], [1.95, 1.12], [0.85, 1.12]]), 0.36], // main wing
      [F([[1.2, 0.68], [1.26, 0.68], [1.95, 1.06], [1.95, 1.12]]), 0.8], // wing leading edge
      [F([[0.06, 0.66], [0.62, 0.74], [0.74, 1.1], [0.02, 1.1]]), 0.14], // engine nacelles
      [F([[0.58, 0.62], [0.88, 0.53], [1.04, 0.52], [1.2, 0.68], [0.78, 0.62]]), 0.52], // spine
      [F([[0.98, 0.53], [1.06, 0.47], [1.15, 0.49], [1.22, 0.6], [1.2, 0.68], [1.04, 0.52]]), 0.7], // canopy hump
      [F([[1.07, 0.48], [1.14, 0.5], [1.1, 0.52]]), 1], // canopy glint
      [F([[0.09, 0.03], [0.42, 0.1], [0.74, 0.72], [0.5, 0.8], [0.12, 0.8]]), 0.4], // fin, shadow side
      [F([[0.09, 0.03], [0.34, 0.08], [0.6, 0.76], [0.5, 0.8], [0.12, 0.8]]), 0.72], // fin, lit side
    ];
    const nozzles = F([[0.22, 0.84], [0.56, 0.99]]).map(([x, y], i) => [x, y, (i ? 0.15 : 0.13) * 0.86]);
    const flick = 0.85 + 0.15 * Math.sin(t * 47) * Math.sin(t * 29);
    // the sky rolls about a point above the nose
    const roll = t * 0.35, cr = Math.cos(roll), sr = Math.sin(roll);
    const pcx = a * 0.62, pcy = 0.25;
    const mates = [0, 1, 2].map((i) => {
      const ph = frac(t / 5 + i * 0.37);
      return { x: lerp(-0.5, 0.6, ph) + i * 0.18, y: lerp(0.35, -0.45, ph) - i * 0.12, s: 0.15 - i * 0.03, dir: -0.9 + i * 0.25 };
    });
    return (x, y) => {
      // sky in the rolling frame
      const dx = x - pcx, dy = y - pcy;
      const sx = dx * cr + dy * sr, sy = -dx * sr + dy * cr;
      let k = 0;
      const n = Math.sin(sx * 5.1 + 1.3) * Math.sin(sy * 4.3 - 0.7) + 0.55 * Math.sin(sx * 11.7 - sy * 8.9) + 0.3 * Math.sin(sx * 23 + sy * 19);
      if (n > 0.95) k = n > 1.3 ? 0.75 : 0.32;
      for (const m of mates) {
        const c = Math.cos(m.dir), sn = Math.sin(m.dir);
        const lx = ((sx - m.x) * c + (sy - m.y) * sn) / m.s, ly = (-(sx - m.x) * sn + (sy - m.y) * c) / m.s;
        // contrails behind each wingtip, curving with the roll
        if (ly > 0.5 && ly < 9 && Math.abs(Math.abs(lx + 0.04 * (ly - 0.5) ** 1.5) - 0.42) < 0.05 + ly * 0.004) k = Math.max(k, 0.6 * (1 - ly / 9));
        if (Math.abs(lx) < 1.1 && Math.abs(ly) < 0.8) {
          // a small fighter seen from below: dark body, white outline, two lit nozzles
          const shape = (qx, qy) => {
            const ax = Math.abs(qx);
            return (ax < 0.07 && qy > -0.6 && qy < 0.5) ||
              (qy > -0.2 && qy < 0.2 && ax < 0.08 + (qy + 0.2) * 1.6 && ax < 0.55) ||
              (qy > 0.28 && qy < 0.5 && ax < 0.08 + (qy - 0.28) * 1.1);
          };
          if (shape(lx, ly)) k = 0.95;
          for (const side of [-0.05, 0.05]) if (Math.hypot(lx - side, ly - 0.52) < 0.06) k = 1;
        }
      }
      // the jet
      for (const [pts, shade] of facets) {
        const e = polyHit(x, y, pts);
        if (e >= 0) k = e < 0.01 ? 0 : shade; // dark seams between facets
      }
      for (const [nx, ny, nr] of nozzles) {
        const ddx = x - nx, ddy = y - ny;
        // octagonal housing
        const oct = Math.max(Math.abs(ddx), Math.abs(ddy), (Math.abs(ddx) + Math.abs(ddy)) * 0.7071);
        if (oct < nr) k = oct > nr * 0.88 ? 0.95 : oct > nr * 0.62 ? 0.04 : oct > nr * 0.54 ? 0.95 : 1;
        // plume toward the lower left
        const ux = -0.75, uy = 0.66;
        const along = ddx * ux + ddy * uy, across = Math.abs(ddx * uy - ddy * ux);
        if (along > nr * 0.3 && along < 0.6) {
          const w = nr * 0.45 + along * 0.16;
          const ragged = w * (0.88 + 0.12 * Math.sin(along * 60 - t * 55 + nx * 30));
          if (across < ragged) {
            const core = across < w * 0.5 && along < 0.36 * flick;
            const band = 0.5 + 0.5 * Math.cos(along * 30 - t * 34);
            k = core ? 1 : Math.max(k * 0.3, clamp((1 - along / 0.6) * (band > 0.5 ? 1.05 : 0.55)));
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

// One scene on a canvas. `pitch` is the pixel cell size in css px; `fps` caps the frame rate. Drawing pauses
// while the canvas is off screen.
export function PixelScene({ id, pitch = PITCH, fps = 60, className = "xy-canvas" }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, visible = true, last = 0;
    const start = performance.now();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); }
    });
    io.observe(el);
    const draw = (now) => {
      if (!visible) return;
      if (!reduce && now - last < 1000 / fps - 2) { frame = requestAnimationFrame(draw); return; }
      last = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cols = Math.floor(w / pitch), rows = Math.floor(h / pitch);
      const a = cols / rows;
      const field = SCENES[id](reduce ? 2 : (now - start) / 1000 + 0.6, a);
      const size = pitch - 0.9;
      const ox = (w - cols * pitch) / 2, oy = (h - rows * pitch) / 2;
      ctx.fillStyle = "#f2f1ec";
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) / rows;
        for (let i = 0; i < cols; i++) {
          const k = field(((i + 0.5) / cols) * a, y);
          const on = k > BAYER[(j & 3) * 4 + (i & 3)];
          ctx.globalAlpha = on ? 0.45 + 0.55 * Math.min(1, k) : 0.07;
          ctx.fillRect(ox + i * pitch, oy + j * pitch, size, size);
        }
      }
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); io.disconnect(); };
  }, [id, pitch, fps]);
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}

// Hovering (or focusing, or tapping) a letter plays its own sequence once, through every scene, and it
// keeps playing after the pointer leaves; then the letter comes back. x and y play independently.
const SCENE_MS = 3400;

function Slot({ letter, items, label }) {
  const [index, setIndex] = useState(null);
  const timer = useRef(null);
  const step = useRef(0);
  const finish = () => { clearTimeout(timer.current); timer.current = null; setIndex(null); };
  const advance = () => {
    step.current += 1;
    if (step.current >= items.length) return finish();
    setIndex(step.current);
    timer.current = setTimeout(advance, SCENE_MS);
  };
  const play = () => {
    if (timer.current) return; // already playing: let it run
    step.current = 0;
    setIndex(0);
    timer.current = setTimeout(advance, SCENE_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const item = index === null ? null : items[index];
  return (
    <button
      type="button"
      className={`xy-slot ${item ? "is-on" : ""}`}
      aria-label={`${label}: ${items.map((i) => i.label.toLowerCase()).join(", ")}`}
      onMouseEnter={play}
      onFocus={play}
      onClick={play}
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
