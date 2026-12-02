import { Link, Outlet, useLocation } from 'react-router';
import logo from '../assets/logo.svg';
import roy from '../assets/roy.svg';
import { ErrorBoundary } from './ErrorBoundary';

export function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <header className="site-header glass">
        <Link to="/" className="brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>RoverBook</span>
        </Link>
        <a href="https://royc1989.github.io/" className="home-link">
          <span className="home-link-text">Roy's corner of the universe</span>
          <img src={roy} alt="" width={32} height={32} />
        </a>
      </header>
      <main className="site-main">
        {/* Going to another page clears a crash. (A `key` would remount the gallery on every sol.) */}
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <footer className="site-footer">
        RoverBook by{' '}
        <a href="https://royc1989.github.io/" target="_blank" rel="noreferrer">
          Roy C.
        </a>{' '}
        · Images courtesy of{' '}
        <a href="https://mars.nasa.gov/" target="_blank" rel="noreferrer">
          NASA/JPL-Caltech
        </a>
      </footer>
    </>
  );
}
