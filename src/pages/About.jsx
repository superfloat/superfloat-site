import { Link } from "react-router-dom";
import leadPortrait from "../assets/about/alosh-denny-lead.webp";
import alosh from "../assets/about/alosh-denny.webp";
import poojith from "../assets/about/poojith-devan.webp";
import karthik from "../assets/about/karthik-prakash.webp";
import projectReport from "../assets/about/project-report.webp";
import FAQ from "../content/faq";
import heroDie from "../assets/home/hero-die-130.webp";
import "./Home.css";
import "./Pages.css";

// The same figures as the home page's raise section and the investors page ("Superfloat for Investors", December 2026).
const ROUNDS = [
  { when: "JUL 2024 TO DEC 2026", title: "Bootstrapped", amount: "≈ $20K", detail: "Paid by the founders: $15K for the tape-out of the first three test chips, $5K for cloud compute and team." },
  { when: "DECEMBER 2026", title: "Seed", amount: "$5M", now: true, detail: "At a $25M pre-money valuation. 14 nm MPW silicon with a respin reserve, design-service NRE, packaging, bring-up and the core team." },
  { when: "H1 2027", title: "Atreides on 14 nm", amount: "TARGET", detail: "Atreides, the E-class edge chip, on a 14 nm multi-project wafer." },
  { when: "H2 2027", title: "Bring-up", amount: "TARGET", detail: "First silicon measured, for defence and trading pilots." },
  { when: "2028 ONWARDS", title: "Production", amount: "PLAN", detail: "Aurora on 14 nm, then Caelides and Thalassides on 2 nm, for defence, trading, vehicle and factory customers." },
];

const TEAM = [
  { name: "Alosh Denny", role: "Founder and CEO", photo: alosh, linkedin: "https://www.linkedin.com/in/aloshdenny/" },
  { name: "Poojith Devan", role: "Director of R&D", photo: poojith, linkedin: "https://www.linkedin.com/in/poojith-devan/" },
  { name: "Karthik Prakash", role: "Director of Compiler Design", photo: karthik, linkedin: "https://www.linkedin.com/in/karthikp751/" },
];

export default function About() {
  return (
    <div className="technical-home about-page an-page">
      <section className="an-wrap an-intro">
        <div>
          <div className="an-intro__label">About</div>
          <h1>Faster intelligence starts with better numbers.</h1>
        </div>
        <span className="an-intro__arrow" aria-hidden="true">↓</span>
      </section>

      <div className="an-bleed"><img src={heroDie} alt="Layout of the Atreides 130 nm die" /></div>

      <div className="an-wrap">
        <section className="an-row">
          <div className="an-row__label">Who we are</div>
          <div><p className="an-row__big">Superfloat designs number formats for AI and the chips that compute in them. Every answer a model gives is billions of multiply-adds, and each one costs time, silicon and power. We make each of them cost less.</p></div>
        </section>
      </div>

      <div className="an-dark">
        <section className="about-lead" aria-labelledby="about-lead-quote">
          <div className="about-lead__portrait">
            <img src={leadPortrait} width="1120" height="1000" alt="Alosh Denny, Founder and CEO of Superfloat" />
          </div>
          <div className="about-lead__copy">
            <h2>The infrastructure datatype for ultrafast intelligence.</h2>
            <svg className="about-lead__mark" width="56" height="44" viewBox="0 0 56 44" aria-hidden="true"><path d="M0 44V27C0 12 7 3 21 0l3 6c-7 3-11 8-11 15h10v23H0zm32 0V27C32 12 39 3 53 0l3 6c-7 3-11 8-11 15h10v23H32z" /></svg>
            <blockquote id="about-lead-quote">“Ultrafast sub-millisecond reasoning at twice the speed and half the price.”</blockquote>
            <div className="about-lead__by"><strong>Alosh Denny</strong><span>Founder and CEO, Superfloat</span></div>
          </div>
        </section>
      </div>

      <div className="an-wrap">
        <section className="an-row">
          <div className="an-row__label">Our story</div>
          <div>
            <p className="an-row__big">It began in 2024 as a college project on quantization.</p>
            <p>Superfloat began as a college major project on quantization: making large language models run faster by holding each weight in fewer bits, without losing what the model had learned. Along the way we saw that trained networks keep almost every weight in a narrow band of values, while standard formats spend much of each number on range those weights never reach.</p>
            <p>That took us past compression to the numbers themselves, and to a family of numerics, from 4 to 16 bits, that keeps models accurate while making every multiply-add simpler and faster. A better number pays off only on hardware built for it, so we built the Atreides accelerator around ours. Our first three test chips taped out on SkyWater&apos;s 130 nm process on 7 December 2026.</p>
            <figure className="about-story__figure">
              <img src={projectReport} width="950" height="760" loading="lazy" alt="Cover of the major project report: Weight-Aware Selective Quantization to Improve Performance of Deep Learning Models" />
              <figcaption>THE MAJOR PROJECT REPORT WHERE SUPERFLOAT STARTED</figcaption>
            </figure>
          </div>
        </section>

        <section className="an-row">
          <div className="an-row__label">Our vision</div>
          <div>
            <p className="an-row__big">Intelligence fast enough to reason in real time, and cheap enough to run everywhere.</p>
            <p>Reasoning that returns in under a millisecond, an answer priced by the work in it with nothing lost to unused bits, and the same efficiency from hyperscale clusters to the devices in people&apos;s hands.</p>
          </div>
        </section>

        <section className="an-row">
          <div className="an-row__label">Our mission</div>
          <div>
            <p className="an-row__big">Make every bit count, from the number format to the chip.</p>
            <p>We design the numerics, the silicon and the software as one system: a family of number formats, from 4 to 16 bits, that holds a model&apos;s accuracy while making the arithmetic beneath it simpler; accelerators designed around those formats from the processing element up, taped out at 130 nm and headed for 14 nm; and compilers, kernels and Python tooling that take a trained model onto Superfloat hardware without rebuilding it.</p>
          </div>
        </section>

        <section id="team" className="an-row about-team">
          <div className="an-row__label">Our team</div>
          <div>
            <ul className="about-team__grid">
              {TEAM.map((person) => (
                <li key={person.name}>
                  <a className="about-person" href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name}, ${person.role}, on LinkedIn`}>
                    <div className="about-person__photo"><img src={person.photo} width="720" height="900" loading="lazy" alt="" /></div>
                    <h3>{person.name} <span aria-hidden="true">↗</span></h3>
                    <span className="about-person__role">{person.role}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="about-team__join">Building with us, or backing us? <a href="mailto:alosh@superfloat.si">alosh@superfloat.si</a> · <Link to="/investors">Investors ↗</Link></p>
          </div>
        </section>

        <section className="an-row about-money">
          <div className="an-row__label">Financial model</div>
          <div>
            <p className="an-row__big">The founders paid for the first chips. The $5M seed takes them to 14 nm.</p>
            <p>Superfloat builds AI inference chips and the software to program them. Each stage after the seed pays for the silicon the next one builds on. Dates after the seed are targets and plans, not orders.</p>
            <ol className="about-money__rounds">
              {ROUNDS.map((round) => (
                <li key={round.title} className={round.now ? "is-now" : ""}>
                  <span className="about-money__when">{round.when}</span>
                  <div><strong>{round.title}</strong><p>{round.detail}</p></div>
                  <span className={`about-money__amount ${round.amount.includes("$") ? "" : "is-tag"}`}>{round.amount}</span>
                </li>
              ))}
            </ol>
            <p style={{ marginTop: 32 }}><Link className="an-outline-dark" to="/investors">For investors <span aria-hidden="true">↗</span></Link></p>
          </div>
        </section>

        <section className="an-row about-faq" aria-labelledby="about-faq-title">
          <div className="an-row__label" id="about-faq-title">Questions</div>
          <dl className="about-faq__list">
            {FAQ.map(({ q, a, more }) => (
              <div key={q}>
                <dt><h3>{q}</h3></dt>
                <dd>{a}{more && <> <Link className="about-faq__more" to={more}>Read the note →</Link></>}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="an-statement-band"><h2>Every bit<br />spent on value</h2></section>
    </div>
  );
}
