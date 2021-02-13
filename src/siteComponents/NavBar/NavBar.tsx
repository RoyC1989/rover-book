import React from 'react';
import './NavBar.scss';

export default function NavBar() {
  return(
    <nav className="navbar has-backdrop-blur is-family-code is-fixed-top" role="navigation" aria-label="main navigation">
      <div className="has-text-primary-light navbar-brand navbar-item is-size-4 has-text-justify">
        RoverBook
      </div>
    </nav>
  )
}