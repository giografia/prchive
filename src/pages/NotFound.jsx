import Barbell from "../components/Barbell";
import PageLink from "../components/PageLink";
import "./NotFound.css";

export default function NotFound() {
  return (
    <section className="notfound">
      <Barbell items={[]} />
      <h1 className="page-title">Page not found</h1>
      <p className="empty-note">
        Nothing is loaded at this address. Your split and sessions are safe.
      </p>
      <PageLink to="/split" className="btn">
        Back to split
      </PageLink>
    </section>
  );
}
