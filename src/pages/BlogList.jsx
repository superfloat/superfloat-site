import { Link } from "react-router-dom";
import { POSTS } from "./blogs";
import { noteImage } from "../content/noteImages";
import "./Home.css";
import "./Pages.css";

const formatDate = (iso) => iso.split("-").reverse().join("/");

// Every note in src/pages/blogs, newest first: the latest as a feature, the rest as a list.
const notes = Object.entries(POSTS)
  .map(([slug, post]) => ({ slug, ...post }))
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || b.note.localeCompare(a.note, undefined, { numeric: true }));

export default function BlogList() {
  const [latest] = notes;
  const image = noteImage(latest.slug);
  return (
    <div className="an-page">
      <section className="an-wrap an-intro">
        <div>
          <div className="an-intro__label">Research</div>
          <h1>Research notes</h1>
        </div>
      </section>
      <section className="an-wrap an-feature">
        <div>
          <span className="an-mono">{formatDate(latest.datePublished)}</span>
          <h2>{latest.title}</h2>
          <p>{latest.description}</p>
          <Link to={`/blogs/${latest.slug}`} className="an-link">Read more ↗</Link>
        </div>
        <Link to={`/blogs/${latest.slug}`} className="an-feature__image" aria-label={latest.title}><img src={image.src} alt={image.alt} /></Link>
      </section>
      <section className="an-wrap an-all">
        <h2>All notes</h2>
        {notes.map((note) => (
          <Link key={note.slug} to={`/blogs/${note.slug}`} className="an-note-row">
            <span className="an-mono">{formatDate(note.datePublished)}</span>
            <strong>{note.title}</strong>
            <span>{note.note} · {note.byline}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
