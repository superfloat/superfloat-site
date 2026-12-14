import { Link, useLocation } from "react-router-dom";
import { scrollToTop } from "../smoothScroll";
import "./Shell.css";

export default function Footer() {
  const { pathname } = useLocation();
  const toTop = (event) => {
    if (pathname !== "/") return;
    event.preventDefault();
    scrollToTop();
  };
  return (
    <footer className="an-footer">
      <div className="an-footer__inner">
        <div className="an-footer__grid">
          <Link className="an-footer__brand" to="/" onClick={toTop}>SUPERFLOAT</Link>
          <nav aria-label="Company"><div className="an-panel__heading">COMPANY</div><Link to="/about">About</Link><Link to="/about#team">Team</Link><Link to="/blogs">Research</Link></nav>
          <nav aria-label="Work with us"><div className="an-panel__heading">WORK WITH US</div><Link to="/investors">Investors</Link><a href="mailto:alosh@superfloat.si?subject=Careers%20at%20Superfloat">Careers</a><a href="https://docs.superfloat.si">Docs</a></nav>
          <nav aria-label="Contact"><div className="an-panel__heading">CONTACT</div><a href="mailto:alosh@superfloat.si">alosh@superfloat.si</a><a href="https://www.linkedin.com/company/143979780">LinkedIn</a></nav>
        </div>
        <div className="an-footer__legal">COPYRIGHT © {new Date().getFullYear()} SUPERFLOAT PRIVATE LIMITED · EST. 2024</div>
        <nav className="an-footer__fine" aria-label="Legal"><Link to="/legal">Company information</Link></nav>
      </div>
    </footer>
  );
}
