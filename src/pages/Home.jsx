import { Suspense } from "react";
import { Link } from "react-router-dom";
import GlyphHero from "../components/glyph-hero/GlyphHero";
import lazyWhenNear from "../components/lazyWhenNear";
// The explainers' styles stay in the main stylesheet so their prerendered HTML is styled before their code loads.
import "../components/FormatExplorer.css";
import "../components/format-race/FormatRace.css";
import { scrollToSection } from "../smoothScroll";
import "./Home.css";

// Below the fold: prerendered, then loaded and hydrated as they scroll near (see lazyWhenNear).
const FormatExplorer = lazyWhenNear("#technology", () => import("../components/FormatExplorer"));
const ComputeArray = lazyWhenNear("#architecture", () => import("../components/ComputeArray"));
const FormatRace = lazyWhenNear("#architecture", () => import("../components/format-race/FormatRace"));

// The raise, from "Superfloat for Investors" (December 2026).
const RAISE_NOW = [
  {
    when: "JUL 2024 TO DEC 2026", title: "Bootstrapped", badge: "DONE", label: "SPENT BY THE FOUNDERS", amount: "≈ $20K",
    detail: "The first three Atreides test chips taped out on 7 December 2026 on a 130 nm multi-project shuttle. Parts back May 2027.",
    breakdown: [
      { amount: "$15K", what: "Tape-out of the first three test chips" },
      { amount: "$5K", what: "Cloud compute and team, over the past year" },
    ],
  },
  {
    when: "DECEMBER 2026", title: "Seed", badge: "RAISING NOW", label: "RAISING", amount: "$5M",
    detail: "At a $25M pre-money valuation, $30M post-money. Takes Atreides from its first taped-out chips to measured 14 nm silicon, with a respin reserve.",
    breakdown: [
      { amount: "$3.2M", what: "14 nm MPW silicon: the first shuttle plus a respin reserve, dozens of dies for bring-up" },
      { amount: "$1.2M", what: "Design-service NRE: PDK access, 14 nm sign-off and tape-out handling" },
      { amount: "$300K", what: "Packaging and bring-up: packages, boards and lab measurement" },
      { amount: "$300K", what: "Team and engineering: a lean core team to tape-out and lab validation" },
    ],
    cta: true,
  },
];
const RAISE_LATER = [
  { when: "H1 2027", title: "14 nm MPW chip", label: "TARGET", detail: "The SF16 matrix unit, SRAM and clock, taped out on a 14 nm multi-project wafer." },
  { when: "H2 2027", title: "Bring-up", label: "TARGET", detail: "Dies back and measured against the models: first silicon for defence and trading pilots." },
  { when: "2028 ONWARDS", title: "Production", label: "PLAN", detail: "The production die for defence, trading and vehicle customers." },
  { when: "TO FOLLOW", title: "2 nm", label: "PLAN", detail: "The next node after 14 nm, for 2028." },
];

export default function Home() {
  return (
    <div className="technical-home">
      <section className="sf-hero sf-container">
        <div className="hero-copy">
          <h1 data-reveal="1">Super <em>Intelligence.</em><span className="hero-sub">Done <em>Better</em></span></h1>
          <p className="hero-description" data-reveal="2">The infrastructure datatype for ultrafast intelligence at scale</p>
        </div>
        <div className="hero-stage" data-reveal="3"><GlyphHero /></div>
      </section>
      <section id="technology" className="sf-section sf-container">
        <div className="section-label" data-reveal="">THE NUMBER FORMAT</div>
        <div className="section-heading" data-reveal="1"><h2>Precision is a<br /><em>design variable.</em></h2><p>Every stored bit has a cost. Superfloat lets you explore word widths from SF4 to SF16, making numerical representation part of the hardware design space.</p></div>
        <div data-reveal="2"><Suspense fallback={null}><FormatExplorer /></Suspense></div>
        <div className="format-notes" data-reveal="1"><p><span>READ THE WORD</span>BF16 separates sign, exponent, and fraction. The Superfloat view highlights the sign and scalable value field.</p><p><span>CHOOSE THE TRADEOFF</span>Fewer bits reduce raw storage per value. Model accuracy and realized speed depend on the workload and implementation.</p></div>
      </section>
      <section className="architecture-band" id="architecture">
        <div className="sf-container sf-section">
          <div className="section-label" data-reveal="">THE COMPUTE LAB</div>
          <div className="section-heading" data-reveal="1"><h2>2× faster<br /><em>at ½ the price.</em></h2><p>The same multiply-accumulate, without the exponent hardware. Watch an SF16 unit and a BF16 unit run side by side, then flip to the systolic arrays they build.</p></div>
          <div className="lab-array" data-reveal="2"><Suspense fallback={null}><ComputeArray /></Suspense></div>
          <div data-reveal="2"><Suspense fallback={null}><FormatRace /></Suspense></div>
        </div>
      </section>
      <section id="applications" className="sf-section sf-container">
        <div className="section-label" data-reveal="">THE DESIGN SPACE</div>
        <div className="section-heading" data-reveal="1"><h2>Big models.<br /><em>Finite resources.</em></h2><p>Edge inference lives inside constraints. A configurable datatype gives hardware designers another variable to investigate.</p></div>
        <div className="use-case-grid">
          <article data-reveal="1"><div className="case-glyph" aria-hidden="true">[ W ] → [ W′ ]</div><span className="section-label">MEMORY / REPRESENTATION</span><h3>Make every bit count.</h3><p>Explore smaller representations for weights and activations. Evaluate storage savings alongside the numerical behavior of your workload.</p><span className="case-tag">WEIGHTS · ACTIVATIONS · STORAGE</span></article>
          <article data-reveal="2"><div className="case-glyph" aria-hidden="true">Σ aᵢ · bᵢ</div><span className="section-label">COMPUTE / DATAFLOW</span><h3>Look inside the operation.</h3><p>Trace multiplication and accumulation, then inspect how repeated operations move through a processing-element array.</p><span className="case-tag">MAC · PIPELINING · SYSTOLIC ARRAYS</span></article>
          <article data-reveal="3"><div className="case-glyph" aria-hidden="true">sensor → ƒ(x)</div><span className="section-label">EDGE / DEPLOYMENT</span><h3>Design for the constraint.</h3><p>Investigate precision choices for robotics, wearables, and embedded sensing, where memory, latency, and energy budgets matter.</p><span className="case-tag">ROBOTICS · IOT · EMBEDDED AI</span></article>
        </div>
      </section>
      <section className="research-section sf-container">
        <div data-reveal="1"><div className="section-label">FIELD NOTES</div><h2>Under the hood.</h2><p>Ideas, architecture, and the details behind the datapath.</p></div>
        <Link to="/blogs/accelerated-hardware" className="research-link" data-reveal="2"><span className="section-label">ARCHITECTURE / IMPLEMENTATION NOTES</span><h3>Inside the Superfloat compute model <span>↗</span></h3><span>Read the model, math, and limitations</span></Link>
      </section>
      <section id="raise" className="sf-section sf-container raise-section">
        <div className="section-label" data-reveal="">THE RAISE</div>
        <div className="section-heading" data-reveal="1"><h2>From 130 nm to 2 nm,<br /><em>one stage at a time.</em></h2><p>Each stage puts the format in silicon that the next stage builds on. We paid for the first chips ourselves; the seed takes them to 14 nm.</p></div>
        <ol className="raise-now">
          {RAISE_NOW.map((stage, i) => (
            <li key={stage.title} className={`raise-stage is-now ${stage.cta ? "" : "is-done"}`} data-reveal={String(i + 1)}>
              <div className="raise-stage__top"><span className="raise-stage__when">{stage.when}</span><span className="raise-stage__badge">{stage.badge}</span></div>
              <h3>{stage.title}</h3>
              <span className="raise-stage__label">{stage.label}</span>
              <strong className="raise-stage__amount">{stage.amount}</strong>
              <p>{stage.detail}</p>
              {stage.breakdown && (
                <dl className="raise-breakdown">
                  {stage.breakdown.map((item) => <div key={item.what}><dt>{item.amount}</dt><dd>{item.what}</dd></div>)}
                </dl>
              )}
              {stage.cta && <div className="raise-stage__cta"><Link className="sf-button primary" to="/investors">Talk to us about the seed <span>↗</span></Link></div>}
            </li>
          ))}
        </ol>
        <div className="raise-gate" data-reveal="1">
          <Link to="/investors" className="raise-gate__icon" aria-label="Investors: the roadmap after seed">
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="3" y="14" width="5" height="9" rx="1.5" /><rect x="10.5" y="9" width="5" height="14" rx="1.5" /><rect x="18" y="3" width="5" height="20" rx="1.5" /></svg>
          </Link>
          <Link to="/investors" className="raise-gate__label">INVESTORS · THE ROADMAP <span>↗</span></Link>
        </div>
        <div className="raise-carousel" data-reveal="2">
          <ul className="raise-track">
            {[...RAISE_LATER, ...RAISE_LATER].map((stage, i) => (
              <li key={i} className="raise-stage is-later" aria-hidden={i >= RAISE_LATER.length || undefined}>
                <div className="raise-stage__top"><span className="raise-stage__when">{stage.when}</span></div>
                <h3>{stage.title}</h3>
                <span className="raise-stage__label">{stage.label}</span>
                <p>{stage.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="sf-container closing-section" data-reveal="1"><span className="section-label">PRECISION IS ONLY THE BEGINNING.</span><h2>Get closer to<br /><em>the computation.</em></h2><div className="sf-actions"><a className="sf-button primary" href="#architecture" onClick={(event) => { event.preventDefault(); scrollToSection("architecture"); }}>Open the compute lab <span>↑</span></a></div><span className="closing-code" aria-hidden="true">01010011<br />01000110</span></section>
    </div>
  );
}
