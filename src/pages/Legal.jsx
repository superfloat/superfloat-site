import { Link } from "react-router-dom";
import "./Home.css";
import "./Pages.css";

// Company details that need a home on the site but not a place in its navigation: reached only from the
// footer's legal row, as on anduril.com.
export default function Legal() {
  return (
    <div className="an-page">
      <section className="an-wrap an-intro">
        <div>
          <div className="an-intro__label">Legal</div>
          <h1>Company information</h1>
        </div>
      </section>
      <div className="an-wrap">
        <section className="an-row">
          <div className="an-row__label">Registered office</div>
          <address className="an-address">
            Superfloat Private Limited<br />
            Building No. XXI/152, Corrazone,<br />
            Panadans, Cochin University P.O.,<br />
            Kalamassery, Ernakulam 682022,<br />
            Kerala, India
          </address>
        </section>
        <section className="an-row">
          <div className="an-row__label">Contact</div>
          <div>
            <p><a className="an-link" href="mailto:alosh@superfloat.si">alosh@superfloat.si</a></p>
            <p>For investment enquiries, see <Link className="an-link" to="/investors">Investors</Link>.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
