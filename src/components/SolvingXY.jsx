import { useEffect, useRef, useState } from "react";

// "Solving x for y". Hover (or tap) a letter and it becomes a small dot-matrix display cycling through
// what we solve (x) or who it is for (y). Every picture is one brightness field over a grid of dots,
// so they share one look: the field for each concept is a function of position (u, v in 0..1) and time.
const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
const segDist = (u, v, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const k = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(u - (ax + k * dx), v - (ay + k * dy));
};
const frac = (x) => x - Math.floor(x);

const FIELDS = {
  // a single pulse crossing between two endpoints
  latency: (u, v, t) => {
    const c = frac(t * 0.55) * 1.2 - 0.1;
    const line = gauss(v - 0.5, 0.035) * 0.28 * (u > 0.12 && u < 0.88 ? 1 : 0);
    const ends = gauss(Math.hypot(u - 0.12, (v - 0.5) * 0.55), 0.03) + gauss(Math.hypot(u - 0.88, (v - 0.5) * 0.55), 0.03);
    const d = c - u;
    const tail = d > 0 && d < 0.3 ? (1 - d / 0.3) * gauss(v - 0.5, 0.05) * 0.8 : 0;
    return Math.max(line, ends, tail, gauss(u - c, 0.03) * gauss(v - 0.5, 0.12));
  },
  // a spectrum whose envelope settles to half
  power: (u, v, t) => {
    const a = 0.72 - 0.36 * (0.5 - 0.5 * Math.cos(Math.min(1, frac(t / 3.2) * 1.6) * Math.PI));
    const h = a * (0.45 + 0.55 * Math.abs(Math.sin(u * 23 + t * 1.3) * Math.cos(u * 7 - t * 0.6)));
    return Math.abs(v - 0.5) < h / 2 ? 0.95 : 0;
  },
  // a fast carrier
  speed: (u, v, t) => {
    const y = 0.5 + 0.28 * Math.sin((u * 5 - t * 2.4) * Math.PI * 2) * (0.35 + 0.65 * u);
    return gauss(v - y, 0.05);
  },
  // tokens streaming out, row by row
  tokens: (u, v, t) => {
    const row = Math.floor(v * 7);
    if (row % 2 === 0) return 0;
    const speed = 0.25 + ((row * 37) % 5) * 0.09;
    const x = frac(u * 3.2 + t * speed + row * 0.37);
    return x < 0.18 + ((row * 13) % 4) * 0.06 ? 0.95 : 0;
  },
  // a delta wing on a climbing path, with its trail
  jets: (u, v, t) => {
    const p = frac(t / 2.6) * 1.4 - 0.2;
    const cx = p, cy = 0.7 - p * 0.4;
    const lu = (u - cx) * 1, lv = (v - cy) * 1.8;
    const wing = lu < 0.04 && lu > -0.12 && Math.abs(lv) < (lu + 0.12) * 1.1 ? 1 : 0;
    const trail = u < cx - 0.1 && u > cx - 0.6 ? gauss(v - (0.7 - (u + 0.06) * 0.4), 0.03) * (1 - (cx - u) / 0.6) * 0.7 : 0;
    return Math.max(wing, trail);
  },
  // a road running to its vanishing point
  vehicles: (u, v, t) => {
    if (v < 0.22) return 0;
    const depth = (v - 0.22) / 0.78;
    const edge = (x) => gauss(u - (0.5 + x * depth), 0.02);
    const z = 1 / (depth + 0.05);
    const dash = frac(z * 0.35 - t * 1.6) < 0.5 ? gauss(u - 0.5, 0.012 + 0.01 * depth) : 0;
    return Math.max(edge(-0.46) * 0.8, edge(0.46) * 0.8, dash);
  },
  // a sweep finding a contact
  defence: (u, v, t) => {
    const x = (u - 0.5) * 1.9, y = v - 0.5;
    const r = Math.hypot(x, y);
    if (r > 0.46) return 0;
    const ang = Math.atan2(y, x);
    const sweep = frac((t * 0.45) - (ang / (Math.PI * 2)));
    const trail = Math.max(0, 1 - sweep / 0.28) * 0.85;
    const rings = Math.max(gauss(r - 0.44, 0.012), gauss(r - 0.27, 0.012)) * 0.4;
    const blipAge = frac(t * 0.45 - 0.62);
    const blip = gauss(Math.hypot(x - 0.18, y + 0.16), 0.035) * (blipAge < 0.5 ? 1 - blipAge * 2 : 0);
    return Math.max(trail * (r > 0.02 ? 1 : 0), rings, blip);
  },
  // a price trace being written
  trading: (u, v, t) => {
    const head = frac(t / 3) * 1.15;
    if (u > head) return gauss(v - 0.5, 0.01) * 0.15;
    const y = 0.5 + 0.18 * Math.sin(u * 9 + 1.3) + 0.1 * Math.sin(u * 23 - 0.4) + 0.05 * Math.sin(u * 61);
    return Math.max(gauss(v - y, 0.035), gauss(Math.hypot(u - head, v - y), 0.03));
  },
  // a two-link arm reaching
  robots: (u, v, t) => {
    const x = u * 1.9, y = v;
    const a1 = -Math.PI / 2 + 0.55 * Math.sin(t * 1.1);
    const a2 = a1 + 1.2 + 0.7 * Math.sin(t * 1.1 + 1.2);
    const bx = 0.95, by = 0.9;
    const jx = bx + 0.42 * Math.cos(a1), jy = by + 0.42 * Math.sin(a1);
    const ex = jx + 0.38 * Math.cos(a2), ey = jy + 0.38 * Math.sin(a2);
    const d = Math.min(segDist(x, y, bx, by, jx, jy), segDist(x, y, jx, jy, ex, ey));
    const joints = Math.max(gauss(Math.hypot(x - jx, y - jy), 0.04), gauss(Math.hypot(x - ex, y - ey), 0.035));
    return Math.max(gauss(d, 0.03), joints, gauss(y - 0.92, 0.012) * (Math.abs(x - 0.95) < 0.3 ? 0.6 : 0));
  },
};

const X = [
  { id: "latency", label: "LATENCY" },
  { id: "power", label: "POWER" },
  { id: "speed", label: "SPEED" },
  { id: "tokens", label: "TOKENS / S" },
];
const Y = [
  { id: "jets", label: "AUTONOMOUS JETS" },
  { id: "vehicles", label: "VEHICLES" },
  { id: "defence", label: "DEFENCE" },
  { id: "trading", label: "ALGORITHMIC TRADING" },
  { id: "robots", label: "ROBOTS" },
];

const PITCH = 7; // css px between dots

function DotField({ id }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const field = FIELDS[id];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const draw = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const t = reduce ? 1.2 : (now - start) / 1000;
      const cols = Math.floor(w / PITCH), rows = Math.floor(h / PITCH);
      const ox = (w - (cols - 1) * PITCH) / 2, oy = (h - (rows - 1) * PITCH) / 2;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = Math.max(0, Math.min(1, field(i / (cols - 1), j / (rows - 1), t)));
          ctx.globalAlpha = 0.14 + 0.86 * k;
          ctx.beginPath();
          ctx.arc(ox + i * PITCH, oy + j * PITCH, 0.7 + 1.5 * k, 0, Math.PI * 2);
          ctx.fillStyle = "#f2f1ec";
          ctx.fill();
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
    timer.current = setInterval(() => setIndex((i) => ((i ?? -1) + 1) % items.length), 2600);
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
          <DotField id={item.id} />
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
