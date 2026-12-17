import { useState } from "react";
import { scrollToSection } from "../smoothScroll";
import units from "../assets/home/units-2nm.webp";
import "./Home.css";
import "./Pages.css";

const CONTACT = "alosh@superfloat.si";

const SHARED = [
  { title: "Investor deck", detail: "Superfloat for Investors, December 2026: the markets, the stack, the team and the seed round." },
  { title: "Sign-off evidence", detail: "The three 130 nm test chips: DRC, LVS and antenna reports, timing across nine corners, post-layout power." },
  { title: "2 nm results", detail: "Gate-level SF8 against FP8 and MXFP8 on a predictive 2 nm process: energy per multiply-add, area and clock." },
  { title: "14 nm plan", detail: "The MPW shuttle, design-service NRE, packaging and bring-up budget, and the route to 2 nm." },
];

// The seed and the roadmap after it, from "Superfloat for Investors" (December 2026).
const ROUNDS = [
  { when: "DECEMBER 2026", title: "Seed", label: "RAISING", amount: "$5M", now: true, detail: "At a $25M pre-money valuation, $30M post-money: 14 nm MPW silicon $3.2M, design-service NRE $1.2M, packaging and bring-up $300K, team and engineering $300K." },
  { when: "H1 2027", title: "Atreides on 14 nm", label: "TARGET", detail: "Atreides, the E-class edge chip, taped out on a 14 nm multi-project wafer." },
  { when: "H2 2027", title: "Bring-up", label: "TARGET", detail: "Dies back and measured against the models: first silicon for defence and trading pilots." },
  { when: "2028 ONWARDS", title: "Production", label: "PLAN", detail: "Aurora on 14 nm, then Caelides and Thalassides on 2 nm, for defence, trading, vehicle and factory customers." },
];

const STEPS = [
  { title: "Intro call", detail: "Thirty minutes on what we have built, what we measured and what the rounds pay for." },
  { title: "NDA and data room", detail: "The budget model, sign-off reports and 2 nm results, under NDA." },
  { title: "Technical diligence", detail: "RTL, verification and physical design walk-throughs with your engineers, if you want them." },
  { title: "Terms", detail: "Round terms and documents agreed through counsel, for each investor individually." },
];

const TICKETS = ["Under $25K", "$25K to $100K", "$100K to $500K", "$500K to $2M", "Over $2M"];
const TYPES = ["Angel", "Venture fund", "Family office", "Corporate or strategic", "Foundry, design-service or IP partner", "Other"];
const INTERESTS = ["Seed round", "Strategic partnership", "Pilot or design partner"];

export default function Investors() {
  const [sent, setSent] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const lines = [
      `Name: ${form.get("name")}`,
      `Email: ${form.get("email")}`,
      `Organisation: ${form.get("organisation") || "-"}`,
      `Investor type: ${form.get("type")}`,
      `Country of residence: ${form.get("country")}`,
      `Typical cheque: ${form.get("ticket")}`,
      `Interested in: ${form.getAll("interest").join(", ") || "-"}`,
      "Self-declaration: accredited, qualified or professional investor where I live, or strategic partner",
      "",
      form.get("message") || "",
    ];
    const subject = `Investor enquiry: ${form.get("name")}${form.get("organisation") ? `, ${form.get("organisation")}` : ""}`;
    window.location.href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
  };

  return (
    <div className="technical-home investors-page an-page">
      <section className="an-wrap an-intro">
        <div>
          <div className="an-intro__label">Investors</div>
          <h1>Raising $5M to reach first 14 nm silicon.</h1>
        </div>
        <a className="an-intro__arrow" href="#interest" aria-label="Register your interest" onClick={(event) => { event.preventDefault(); scrollToSection("interest"); }}>↓</a>
        <p className="an-intro__lede">We paid for our first three test chips ourselves, and they taped out on 7 December 2026. The $5M seed, at a $25M pre-money valuation, takes Atreides to measured 14 nm silicon. We take those conversations one investor at a time, and share the data room and terms privately.</p>
      </section>

      <div className="an-bleed"><img src={units} alt="Sixteen routed matrix units on a predictive 2 nm process" /></div>

      <div className="an-wrap">
        <section className="an-row">
          <div className="an-row__label">The seed and the roadmap</div>
          <div>
            <div className="investors-rounds">
              {ROUNDS.map((round) => (
                <article key={round.title} className={`raise-stage ${round.now ? "is-now" : "is-later"}`}>
                  <div className="raise-stage__top"><span className="raise-stage__when">{round.when}</span>{round.now && <span className="raise-stage__badge">RAISING NOW</span>}</div>
                  <h3>{round.title}</h3>
                  <span className="raise-stage__label">{round.label}</span>
                  {round.amount && <strong className="raise-stage__amount">{round.amount}</strong>}
                  <p>{round.detail}</p>
                </article>
              ))}
            </div>
            <p className="investors-fine">Bootstrapped so far: about $20K from the founders, $15K for the tape-out of the first three test chips and $5K for cloud compute and team. Dates after the seed are targets and plans, not orders.</p>
          </div>
        </section>

        <section className="an-row">
          <div className="an-row__label">What we share after an intro</div>
          <div className="investors-grid">
            {SHARED.map((item) => <article key={item.title} className="investors-card"><h3>{item.title}</h3><p>{item.detail}</p></article>)}
          </div>
        </section>

        <section className="an-row">
          <div className="an-row__label">How it works</div>
          <ol className="investors-steps">
            {STEPS.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.detail}</p></li>)}
          </ol>
        </section>

        <section id="interest" className="an-row">
          <div className="an-row__label">Register your interest</div>
          <div>
            <form className="investors-form" onSubmit={submit}>
              <label>Name<input name="name" required autoComplete="name" /></label>
              <label>Email<input name="email" type="email" required autoComplete="email" /></label>
              <label>Organisation<input name="organisation" autoComplete="organization" /></label>
              <label>Country of residence<input name="country" required autoComplete="country-name" /></label>
              <label>Investor type<select name="type" required defaultValue=""><option value="" disabled>Choose one</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label>Typical cheque<select name="ticket" required defaultValue=""><option value="" disabled>Choose one</option>{TICKETS.map((t) => <option key={t}>{t}</option>)}</select></label>
              <fieldset className="investors-form__wide"><legend>Interested in</legend>{INTERESTS.map((i) => <label key={i} className="investors-check"><input type="checkbox" name="interest" value={i} />{i}</label>)}</fieldset>
              <label className="investors-form__wide">Anything else<textarea name="message" rows="4" /></label>
              <label className="investors-check investors-form__wide"><input type="checkbox" name="declaration" required />I am an accredited, qualified or professional investor under the rules where I live, or I am writing as a strategic partner.</label>
              <div className="investors-form__wide investors-form__submit">
                <button className="sf-button primary" type="submit">Send <span>↗</span></button>
                <p>{sent ? `Your email app should now be open with your details filled in. If it isn't, write to ${CONTACT}.` : `This opens your email app with your answers, addressed to ${CONTACT}.`}</p>
              </div>
            </form>
            <p className="investors-fine investors-legal">Nothing on this page is an offer to sell, or a solicitation of an offer to buy, any securities. Any investment in Superfloat is offered only to identified persons, through definitive documents, under the laws that apply to them and to the company.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
