import { Link } from "react-router-dom";
import { POSTS } from "./blogs";
import heroDie from "../assets/home/hero-die-130.webp";
import die130 from "../assets/home/die-130-full.webp";
import macro14 from "../assets/home/macro-2nm.webp";
import units from "../assets/home/units-2nm.webp";
import arrayStrip from "../assets/home/strip-array.webp";
import "./Home.css";
import "./Home2.css";

// The Atreides family, from "Superfloat for Investors" and the readiness plans (December 2026).
const CHIPS = [
  { name: "Atreides 130", tagline: "First silicon, taped out", meta: "130 NM · TAPED OUT 7 DEC 2026", image: die130, alt: "Layout of the Atreides 130 nm die", size: "is-large" },
  { name: "Atreides 14", tagline: "The matrix unit at 14 nm", meta: "14 NM MPW · TARGET H1 2027", image: macro14, alt: "Layout of a 128 by 128 matrix unit" },
  { name: "Production die", tagline: "128 matrix units, one die", meta: "819 MM² · PROJECTED", image: units, alt: "Sixteen routed matrix units" },
  { name: "Atreides 2 nm", tagline: "The next node", meta: "NEXT NODE · TO FOLLOW", image: arrayStrip, alt: "Systolic array routing at 130 nm", size: "is-wide" },
];

const LINEUP = [
  { chip: "Atreides 130", node: "SkyWater 130 nm", compute: "4 tiles, 256 MACs at 50 MHz. SF16, FP16 and BF16 from one design", memory: "On-tile scratchpads", status: "Taped out 7 Dec 2026. Parts back May 2027" },
  { chip: "Atreides 14", node: "14 nm MPW, about 10 mm²", compute: "One 128 × 128 SF16 matrix unit", memory: "12 MB SRAM", status: "Target H1 2027" },
  { chip: "Production die", node: "819 mm²", compute: "128 matrix units, 4.19 dense 16-bit PFLOPS at 1 GHz", memory: "1.38 GB SRAM, four HBM3E stacks, 4.92 TB/s", status: "Projected. Production from 2028" },
  { chip: "Atreides 2 nm", node: "2 nm", compute: "The production die on the next node", memory: "To be set", status: "Plan, to follow" },
];

const MARKETS = [
  { domain: "DEFENCE DOMAIN", budget: "< 1 ms", title: "Autonomous defence", detail: "Seekers and swarms recognise, rank and re-plan inside the terminal window, with no link back to base." },
  { domain: "MARKETS DOMAIN", budget: "< 1 µs", title: "Algorithmic trading", detail: "The shortest path from market data to order wins. Inference has to fit that budget." },
  { domain: "ROAD DOMAIN", budget: "< 10 ms", title: "Autonomous vehicles", detail: "Perceive, predict and plan within each sensor frame, on board, with no round trip to a data centre." },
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
            <h1 id="hero-title">© Superfloat<br />AI inference chips<br />for decisions that<br />can&apos;t wait</h1>
            <Mark />
          </div>
        </div>
      </section>

      <section id="chips" className="an-wrap an-section">
        <div className="an-rule"><span>Chips</span><span className="an-muted">Atreides family</span></div>
        <div className="an-tiles">
          {CHIPS.map((chip) => (
            <a key={chip.name} href="#lineup" className={`an-tile ${chip.size || ""}`}>
              <img src={chip.image} alt={chip.alt} loading="lazy" />
              <span className="an-tile__meta">{chip.meta}</span>
              <span className="an-tile__name"><strong>{chip.name}</strong><span>{chip.tagline}</span></span>
            </a>
          ))}
        </div>
      </section>

      <section id="lineup" className="an-wrap an-section">
        <div className="an-rule"><span>The lineup</span></div>
        <div className="an-table" role="table" aria-label="The Atreides lineup">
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
            <article key={m.title} className="an-market">
              <span className="an-mono an-muted">{m.domain}</span>
              <div>
                <div className="an-market__budget">{m.budget}</div>
                <h2>{m.title}</h2>
                <p>{m.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="format" className="an-light">
        <div className="an-wrap an-split">
          <div>
            <div className="an-label">The format</div>
            <div className="an-huge">0.51×</div>
          </div>
          <div>
            <h2>The energy of FP8 per multiply-add.</h2>
            <p>Superfloat drops the exponent and spends every bit on value. Our 8-bit unit uses 108 fJ per multiply-add against FP8&apos;s 214 fJ, and 0.48× MXFP8&apos;s, in a unit 42% smaller. Same process, same clock, same data.</p>
            <p className="an-mono an-fine">GATE-LEVEL RESULTS ON A PREDICTIVE 2 NM PROCESS. NOT MEASURED SILICON. <Link to="/blogs/sf8-energy-2nm">READ THE NOTE ↗</Link></p>
          </div>
        </div>
      </section>

      <section id="stack" className="an-wrap an-section an-section--tall">
        <div className="an-rule"><span>Software</span><span className="an-muted">PyTorch to silicon</span></div>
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
        <div className="an-wrap an-split">
          <div>
            <div className="an-label">Seed · December 2026</div>
            <h2 className="an-seed__title">$5M to first<br />14 nm silicon</h2>
          </div>
          <div>
            <p>At a $25M pre-money valuation. We paid for our first three test chips ourselves, about $20K. The seed takes Atreides to measured 14 nm silicon, with a respin reserve.</p>
            <Link to="/investors" className="an-outline">For investors <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
