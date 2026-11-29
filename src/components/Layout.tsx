import { Link, Outlet } from 'react-router';
import logo from '../assets/logo.svg';

export function Layout() {
  return (
    <>
      <header className="site-header glass">
        <Link to="/" className="brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>RoverBook</span>
        </Link>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        RoverBook by{' '}
        <a href="https://royca.be/" target="_blank" rel="noreferrer">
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
