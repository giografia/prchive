import { Link } from "react-router";
import { usePageTitle } from "../utils/title";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <div className="page-head">
      <div>
        <h1>No page here</h1>
        <p>The address might be mistyped, or the session was deleted.</p>
      </div>
      <Link to="/" className="btn btn--primary">
        Go to this week
      </Link>
    </div>
  );
}
