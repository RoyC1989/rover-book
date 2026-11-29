import { Link } from 'react-router';

export function NotFound() {
  return (
    <div className="status glass" role="status">
      <title>Not found · RoverBook</title>
      <p className="status-title">There's nothing here, not even a rover track.</p>
      <Link to="/" className="button">
        Back to the rovers
      </Link>
    </div>
  );
}
