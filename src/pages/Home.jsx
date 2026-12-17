import { Link } from "react-router-dom";
import { POSTS } from "./blogs";
import heroDie from "../assets/home/hero-die-130.webp";
import die130 from "../assets/home/die-130-full.webp";
import macro14 from "../assets/home/macro-2nm.webp";
import units from "../assets/home/units-2nm.webp";
import arrayStrip from "../assets/home/strip-array.webp";
import "./Home.css";
import SolvingXY from "../components/SolvingXY";
// Market photos, free under the Unsplash License: NASA (SR-71), kimi lee (highway at night),
// Tötös Ádám (candlestick chart), Simon Kadula (robot line).
import mDefence from "../assets/markets/defence.webp";
import mVehicles from "../assets/markets/vehicles.webp";
import mTrading from "../assets/markets/trading.webp";
import mIndustrial from "../assets/markets/industrial.webp";
import "./Home2.css";

// The four chips, by class. Figures are the spec sheet's (~/Superfloat/specsheet, December 2026):
// clocks from post-route runs, decode latency from the die simulator. Nothing is measured on silicon yet.
const CHIPS = [
  { letter: "E", name: "Atreides", cls: "E-CLASS · EDGE", node: "14 NM", for: "On board vehicles, drones and defence systems.", rows: [["Compute", "2 matrix units, 8,192 MACs at 1,063 MHz"], ["Memory", "768 KiB SRAM, LPDDR5X at 68 GB/s"], ["Peak", "17.4 TOPS dense in a 10 W budget"], ["Decode", "16.5 ms per token, Llama‑3.2‑1B"]] },
  { letter: "M", name: "Aurora", cls: "M-CLASS · INDUSTRIAL", node: "14 NM", for: "In robots, machines and factory lines.", rows: [["Compute", "9 matrix units, 147,456 MACs at 1,063 MHz"], ["Memory", "27 MiB SRAM, LPDDR5X at 273 GB/s"], ["Peak", "314 TOPS dense in a 125 W budget"], ["Decode", "48.9 ms per token, Llama‑3.1‑8B"]] },
  { letter: "M", name: "Caelides", cls: "M-CLASS · INDUSTRIAL", node: "2 NM", for: "Aurora's footprint on 2 nm, at nearly twice the clock.", rows: [["Compute", "9 matrix units, 147,456 MACs at 1,997 MHz"], ["Memory", "27 MiB SRAM, 2 HBM3E stacks at 2.46 TB/s"], ["Peak", "589 TOPS dense in a 125 W budget"], ["Decode", "9.2 ms per token, Llama‑3.1‑8B"]] },
  { letter: "D", name: "Thalassides", cls: "D-CLASS · DATACENTRE", node: "2 NM", for: "In racks, next to the market and the model.", rows: [["Compute", "128 matrix units, 2,097,152 MACs at 829 MHz"], ["Memory", "384 MiB SRAM, 6 HBM3E stacks at 7.37 TB/s"], ["Peak", "3,477 TOPS dense in a 700 W budget"], ["Decode", "3.7 ms per token, Llama‑3.1‑8B"]] },
];

// The silicon so far, and what comes next.
const SILICON = [
  { name: "Atreides test chips", meta: "130 NM · TAPED OUT 7 DEC 2026", image: die130, alt: "Layout of the Atreides 130 nm test die" },
  { name: "Atreides and Aurora", meta: "14 NM · ATREIDES MPW H1 2027", image: macro14, alt: "Layout of a routed matrix unit" },
  { name: "Caelides and Thalassides", meta: "2 NM · PRODUCTION FROM 2028", image: arrayStrip, alt: "Systolic array routing" },
];

const LINEUP = [
  { chip: "Atreides test chips", node: "SkyWater 130 nm", compute: "4 tiles, 256 MACs at 50 MHz. SF16, FP16 and BF16 from one design", memory: "On-tile scratchpads", status: "Taped out 7 Dec 2026. Parts back May 2027" },
  { chip: "Atreides", node: "14 nm · E-class · 10 W", compute: "2 matrix units, 17.4 TOPS", memory: "768 KiB SRAM, LPDDR5X 68 GB/s", status: "14 nm MPW, target H1 2027" },
  { chip: "Aurora", node: "14 nm · M-class · 125 W", compute: "9 matrix units, 314 TOPS", memory: "27 MiB SRAM, LPDDR5X 273 GB/s", status: "Routed and simulated" },
  { chip: "Caelides", node: "2 nm · M-class · 125 W", compute: "9 matrix units, 589 TOPS", memory: "27 MiB SRAM, 2 × HBM3E 2.46 TB/s", status: "Routed and simulated. Production from 2028" },
  { chip: "Thalassides", node: "2 nm · D-class · 700 W", compute: "128 matrix units, 3,477 TOPS", memory: "384 MiB SRAM, 6 × HBM3E 7.37 TB/s", status: "Routed and simulated. Production from 2028" },
];

// One line per sector, then the small print. In the same order as the y scenes.
const MARKETS = [
  { photo: mDefence, alt: "An SR-71 Blackbird above snow-covered mountains", domain: "AUTONOMOUS DEFENCE", budget: "< 1 MS", line: "Your pilots are only as quick as their reaction time.", tag: "Sub-millisecond decisions at 85,000 feet and Mach 3." },
  { photo: mVehicles, alt: "Light trails on a highway at night", domain: "AUTONOMOUS VEHICLES", budget: "< 10 MS", line: "Nobody brakes for a loading spinner.", tag: "At 100 km/h, every millisecond of thinking is 2.8 cm of road." },
  { photo: mTrading, alt: "A candlestick price chart on a trading screen", domain: "ALGORITHMIC TRADING", budget: "< 1 µS", line: "In markets, second place is a loss.", tag: "Inference inside a microsecond, before the price moves." },
  { photo: mIndustrial, alt: "Industrial robot arms along a production line", domain: "INDUSTRIAL AUTOMATION", budget: "< 1 MS", line: "Downtime is the most expensive part on the line.", tag: "See, decide and move a thousand times a second." },
];

const STACK = [
  { title: "PyTorch plugin", detail: "Models run on Superfloat without rewrites." },
  { title: "sf", detail: "The Python library, bit-exact with the chip, so software is tested before silicon." },
  { title: "Compiler", detail: "Our LLVM 18 fork with SF16 as a native type." },
  { title: "ISA and silicon", detail: "A custom 16-bit ISA, SIMT threads and 8 × 8 systolic arrays. Bit-identical outputs on every run." },
];

const formatDate = (iso) => iso.split("-").reverse().join("/");
const notes = Object.entries(POSTS)
  .map(([slug, post]) => ({ slug, ...post }))
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || b.note.localeCompare(a.note, undefined, { numeric: true }));
const [latest, ...earlier] = notes;

function Mark({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="an-mark">
      <rect x="5" y="5" width="54" height="54" rx="14" fill="none" stroke="currentColor" strokeWidth="3" />
      <text x="32" y="43" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="30" fill="currentColor">sf</text>
    </svg>
  );
}

export default function Home() {
  return (
    <div className="an-home">
      <section className="an-wrap an-hero-wrap" aria-labelledby="hero-title">
        <div className="an-hero">
          <img src={heroDie} alt="" className="an-hero__image" fetchPriority="high" />
          <div className="an-hero__copy">
            <h1 id="hero-title" className="an-hero__name">© Superfloat</h1>
            <p className="an-hero__line">AI inference chips<br />for decisions that<br />can&apos;t wait</p>
            <Mark />
          </div>
        </div>
      </section>

      <section className="an-wrap an-xy" aria-label="What we solve, and for whom">
        <SolvingXY />
      </section>

      <section id="chips" className="an-wrap an-section">
        <div className="an-rule"><span>Chips</span></div>
        <div className="an-classes">
          {CHIPS.map((c) => (
            <article key={c.name} className="an-class">
              <span className="an-class__letter" aria-hidden="true">{c.letter}</span>
              <div className="an-class__top"><span>{c.cls}</span><span>{c.node}</span></div>
              <h3>{c.name}</h3>
              <p className="an-class__for">{c.for}</p>
              <dl>{c.rows.map(([k, v]) => <div key={k}><dt>{k.toUpperCase()}</dt><dd>{v}</dd></div>)}</dl>
            </article>
          ))}
        </div>
        <p className="an-chips__note">Clocks from post-route runs, latency from our die simulator at batch 1 with 8-bit weights. Measured figures follow first silicon.</p>
        <div className="an-silicon" aria-label="Silicon so far">
          {SILICON.map((chip) => (
            <a key={chip.name} href="#lineup"><img src={chip.image} alt={chip.alt} loading="lazy" /><div><strong>{chip.name}</strong><span>{chip.meta}</span></div></a>
          ))}
        </div>
      </section>

      <section id="lineup" className="an-wrap an-section">
        <div className="an-rule"><span>The lineup</span></div>
        <div className="an-table" role="table" aria-label="The Superfloat chip lineup">
          <div className="an-table__row an-table__head" role="row">{["Chip", "Node", "Compute", "Memory", "Status"].map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
          {LINEUP.map((row) => (
            <div key={row.chip} className="an-table__row" role="row">
              <strong role="cell">{row.chip}</strong><span role="cell">{row.node}</span><span role="cell">{row.compute}</span><span role="cell">{row.memory}</span><span role="cell">{row.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="markets" className="an-wrap an-section">
        <div className="an-rule"><span>Markets</span></div>
        <div className="an-markets">
          {MARKETS.map((m) => (
            <article key={m.domain} className="an-market an-market--scene">
              <img src={m.photo} alt={m.alt} className="an-market__scene" loading="lazy" />
              <div className="an-market__top"><span>{m.domain}</span><span>{m.budget}</span></div>
              <div>
                <h2 className="an-market__line">{m.line}</h2>
                <p className="an-market__tag">{m.tag}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="format" className="an-light">
        <div className="an-wrap an-split an-split--labelled">
          <div className="an-label">The format</div>
          <div className="an-huge">0.51×</div>
          <div>
            <h2>The energy of FP8 per multiply-add.</h2>
            <p>Superfloat drops the exponent and spends every bit on value. Our 8-bit unit uses 108 fJ per multiply-add against FP8&apos;s 214 fJ, and 0.48× MXFP8&apos;s, in a unit 42% smaller. Same process, same clock, same data.</p>
            <p className="an-mono an-fine">GATE-LEVEL RESULTS ON A PREDICTIVE 2 NM PROCESS. NOT MEASURED SILICON. <Link to="/blogs/sf8-energy-2nm">READ THE NOTE ↗</Link></p>
          </div>
        </div>
      </section>

      <section id="stack" className="an-wrap an-section an-section--tall">
        <div className="an-rule"><span>Software</span></div>
        <h2 className="an-statement">One stack. Every layer is ours.</h2>
        <div className="an-stack">
          {STACK.map((s) => <div key={s.title}><h3>{s.title}</h3><p>{s.detail}</p></div>)}
        </div>
      </section>

      <section id="research" className="an-light">
        <div className="an-wrap an-research">
          <div className="an-research__head"><h2>Research</h2><Link to="/blogs">All notes ↗</Link></div>
          <div className="an-split an-split--top">
            <div>
              <div className="an-mono">{formatDate(latest.datePublished)}</div>
              <h3>{latest.title}</h3>
              <p>{latest.description}</p>
              <Link to={`/blogs/${latest.slug}`} className="an-underline">Read more ↗</Link>
            </div>
            <div className="an-research__image"><img src={units} alt="" loading="lazy" /></div>
          </div>
          <div className="an-research__list">
            {earlier.slice(0, 3).map((n) => (
              <Link key={n.slug} to={`/blogs/${n.slug}`}><span className="an-mono">{formatDate(n.datePublished)}</span><strong>{n.title}</strong></Link>
            ))}
          </div>
        </div>
      </section>

      <section id="seed" className="an-seed">
        <div className="an-wrap an-split an-split--labelled">
          <div className="an-label">Seed · December 2026</div>
          <h2 className="an-seed__title">$5M to first<br />14 nm silicon</h2>
          <div>
            <p>At a $25M pre-money valuation. We paid for our first three test chips ourselves, about $20K. The seed takes Atreides to measured 14 nm silicon, with a respin reserve.</p>
            <Link to="/investors" className="an-outline">For investors <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
