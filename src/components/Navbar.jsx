import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { scrollToSection, scrollToTop } from "../smoothScroll";
import "./Shell.css";

// Home sections the bar jumps to; on other pages they route home first.
const SECTIONS = [["chips", "Chips"], ["markets", "Markets"], ["format", "Format"], ["stack", "Stack"]];

// The Company panel holds what Anduril keeps out of its hero: who we are, when we started, the raise.
const COMPANY = [
  { heading: "COMPANY", links: [["About", "/about"], ["Team", "/about#team"], ["Careers", "mailto:alosh@superfloat.si?subject=Careers%20at%20Superfloat"]] },
  { heading: "INVESTORS", links: [["Seed, December 2026", "/investors"], ["Register interest", "/investors#interest"]] },
  { heading: "RESOURCES", links: [["Research", "/blogs"], ["Docs", "https://docs.superfloat.si"]] },
];

function Mark() {
  return (
    <svg width="18" height="18" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="5" y="5" width="54" height="54" rx="14" fill="none" stroke="currentColor" strokeWidth="5" />
      <text x="32" y="43" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="30" fill="currentColor">sf</text>
    </svg>
  );
}

function PanelLink({ to, children }) {
  if (/^(https?:|mailto:)/.test(to)) return <a href={to}>{children}</a>;
  return <Link to={to}>{children}</Link>;
}

export default function Navbar() {
  const [open, setOpen] = useState(null); // null, "company" or "menu"
  const companyButton = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const onHome = location.pathname === "/";
  const toTop = (event) => {
    if (!onHome) return;
    event.preventDefault();
    scrollToTop();
  };
  const toSection = (id) => (event) => {
    event.preventDefault();
    setOpen(null);
    if (onHome) scrollToSection(id);
    else navigate("/", { state: { section: id } });
  };
  useEffect(() => { setOpen(null); }, [location]);
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape" && open) { setOpen(null); companyButton.current?.focus(); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  const toggle = (which) => setOpen(open === which ? null : which);

  return (
    <header className={`an-header ${onHome ? "" : "an-header--light"} ${open ? "is-open" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav className="an-nav" aria-label="Main navigation">
        <Link to="/" className="an-brand" aria-label="Superfloat home" onClick={toTop}><Mark />SUPERFLOAT</Link>
        <div className="an-nav__links">
          {SECTIONS.map(([id, label]) => <a key={id} href={`/#${id}`} onClick={toSection(id)}>{label}</a>)}
          <Link to="/blogs" aria-current={location.pathname.startsWith("/blogs") ? "page" : undefined}>Research</Link>
        </div>
        <div className="an-nav__tools">
          <Link to="/investors" className="an-nav__desk" aria-current={location.pathname.startsWith("/investors") ? "page" : undefined}>Investors</Link>
          <button ref={companyButton} type="button" className="an-nav__desk an-nav__toggle" aria-expanded={open === "company"} aria-controls="company-panel" onClick={() => toggle("company")}>Company {open === "company" ? "−" : "+"}</button>
          <button type="button" className="an-nav__burger" aria-label={open === "menu" ? "Close navigation" : "Open navigation"} aria-expanded={open === "menu"} aria-controls="company-panel" onClick={() => toggle("menu")}>
            <span className={`burger ${open === "menu" ? "is-open" : ""}`} aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </nav>
      {open && (
        <div id="company-panel" className="an-panel">
          <div className="an-panel__inner">
            {open === "menu" && (
              <div className="an-panel__group an-panel__sections">
                {SECTIONS.map(([id, label]) => <a key={id} href={`/#${id}`} onClick={toSection(id)}>{label}</a>)}
              </div>
            )}
            <p className="an-panel__about">Superfloat is a semiconductor company building AI inference chips, and the software to program them, for sub-millisecond decisions. Founded in 2024.</p>
            {COMPANY.map((group) => (
              <div key={group.heading} className="an-panel__group">
                <div className="an-panel__heading">{group.heading}</div>
                {group.links.map(([label, to]) => <PanelLink key={label} to={to}>{label}</PanelLink>)}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
