import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="page not-found">
      <h1>404</h1>
      <p>That page doesn't exist.</p>
      <Link to="/">
        <button type="button" className="primary">
          Go home
        </button>
      </Link>
    </div>
  );
}
