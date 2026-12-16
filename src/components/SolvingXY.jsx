import { useEffect, useRef, useState } from "react";

// "Solving x for y": hover (or tap) a letter and it cycles through small black-and-white animations,
// x for what we solve (latency, power, speed, tokens per second), y for who it is for.
const X = [
  { id: "latency", label: "LATENCY" },
  { id: "power", label: "POWER" },
  { id: "speed", label: "SPEED" },
  { id: "tokens", label: "TOK/S" },
];
const Y = [
  { id: "jets", label: "AUTONOMOUS JETS" },
  { id: "vehicles", label: "VEHICLES" },
  { id: "defence", label: "DEFENCE" },
  { id: "trading", label: "ALGORITHMIC TRADING" },
  { id: "robots", label: "ROBOTS" },
];

function Picture({ id }) {
  switch (id) {
    case "latency": // a single pulse racing along the line, and the gap it closes
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <path className="xy-line xy-faint" d="M0 60H200" />
          <path className="xy-line xy-pulse" d="M0 60H70l8-34 8 54 8-20H200" />
          <path className="xy-line" d="M40 84v-6M160 84v-6M40 81H160" />
        </svg>
      );
    case "power": // bars stepping down to half
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <rect key={i} className="xy-bar" x={22 + i * 18} y="14" width="8" height="72" style={{ animationDelay: `${i * 0.06}s` }} />)}
        </svg>
      );
    case "speed": // a clock running away
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <g className="xy-scroll">
            <path className="xy-line" d={`M0 70${Array.from({ length: 16 }, (_, i) => `h12V30h12V70`).join("")}`} />
          </g>
          <path className="xy-line xy-faint" d="M0 84H200" />
        </svg>
      );
    case "tokens": // tokens streaming out
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          {[24, 44, 64].map((y, r) => (
            <g key={y} className="xy-stream" style={{ animationDuration: `${1.1 - r * 0.25}s` }}>
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 34} y={y} width={14 + ((i * 7 + r * 5) % 13)} height="8" className="xy-fill" />)}
            </g>
          ))}
        </svg>
      );
    case "jets": // a delta wing crossing with its contrails
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <g className="xy-fly">
            <path className="xy-line xy-faint" d="M-120 62H40M-120 70H40" />
            <path className="xy-fill" d="M78 66 40 54l6 12-6 12z" />
          </g>
        </svg>
      );
    case "vehicles": // a car on a moving road
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <g className="xy-road"><path className="xy-line xy-dash" d="M100 -40V140" /></g>
          <path className="xy-line" d="M64 0V100M136 0V100" />
          <rect className="xy-fill" x="114" y="40" width="14" height="26" rx="3" />
        </svg>
      );
    case "defence": // a radar sweep finding a contact
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <circle className="xy-line xy-faint" cx="100" cy="50" r="40" />
          <circle className="xy-line xy-faint" cx="100" cy="50" r="22" />
          <g className="xy-sweep"><path className="xy-line" d="M100 50V10" /></g>
          <circle className="xy-fill xy-blip" cx="124" cy="30" r="3.5" />
        </svg>
      );
    case "trading": // candles ticking past
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <g className="xy-scroll">
            {Array.from({ length: 22 }, (_, i) => {
              const top = 22 + ((i * 37) % 38);
              const body = 10 + ((i * 13) % 18);
              return <g key={i}><path className="xy-line" d={`M${8 + i * 18} ${top - 8}V${top + body + 8}`} /><rect x={4 + i * 18} y={top} width="8" height={body} className={i % 3 ? "xy-fill" : "xy-hollow"} /></g>;
            })}
          </g>
        </svg>
      );
    case "robots": // an arm reaching
      return (
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <path className="xy-line" d="M70 90H130" />
          <g className="xy-arm1">
            <path className="xy-line xy-thick" d="M100 88V50" />
            <g className="xy-arm2">
              <path className="xy-line xy-thick" d="M100 50H136" />
              <path className="xy-line" d="M136 50l8-6M136 50l8 6" />
            </g>
          </g>
          <circle className="xy-hollow" cx="100" cy="50" r="4" />
        </svg>
      );
    default:
      return null;
  }
}

function Slot({ letter, items, label }) {
  const [index, setIndex] = useState(null);
  const timer = useRef(null);
  const stop = () => { clearInterval(timer.current); timer.current = null; setIndex(null); };
  const start = () => {
    if (timer.current) return;
    setIndex(0);
    timer.current = setInterval(() => setIndex((i) => ((i ?? -1) + 1) % items.length), 1600);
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
          <Picture id={item.id} />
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
    <div className="xy">
      <p className="xy-sentence">
        <span>Solving</span>
        <Slot letter="x" items={X} label="What we solve" />
        <span>for</span>
        <Slot letter="y" items={Y} label="Who it is for" />
      </p>
      <span className="xy-hint">HOVER X AND Y</span>
    </div>
  );
}
