import { useParams, Link } from "react-router-dom";
import { POSTS } from "./blogs";
import { noteImage } from "../content/noteImages";
import "./Home.css";
import "./Pages.css";

const formatDate = (iso) => iso.split("-").reverse().join("/");

// A research note, laid out like an Anduril article: title, date and byline, a full-width picture, then the
// title again in a sticky left column beside the body.
export default function BlogPost() {
  const { slug } = useParams();
  const post = POSTS[slug];

  if (!post) {
    return (
      <div className="an-page">
        <section className="an-wrap an-article-head">
          <h1>Note not found.</h1>
          <Link className="an-link" to="/blogs">Back to research</Link>
        </section>
      </div>
    );
  }

  const image = noteImage(slug);
  return (
    <div className="an-page">
      <header className="an-wrap an-article-head">
        <h1>{post.title}</h1>
        <span className="an-mono">{formatDate(post.dateModified || post.datePublished)}</span>
        <span className="an-mono">{post.note} · {post.byline}</span>
      </header>
      <div className="an-wrap"><div className="an-bleed"><img src={image.src} alt={image.alt} /></div></div>
      <div className="an-wrap an-article-body">
        <aside className="an-article-aside">
          <strong>{post.title}</strong>
          <Link to="/blogs" className="an-link">← All research notes</Link>
        </aside>
        <article className="research-article" dangerouslySetInnerHTML={{ __html: post.body }} />
      </div>
    </div>
  );
}
