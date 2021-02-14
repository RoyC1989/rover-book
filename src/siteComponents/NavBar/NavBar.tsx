import React from 'react';
import { useHistory } from 'react-router-dom';
import './NavBar.scss';

export default function NavBar() {
  const history = useHistory();
  
  return(
    <nav className="navbar has-backdrop-blur is-family-code is-fixed-top" role="navigation" aria-label="main navigation">
      <div className="has-text-primary-light navbar-brand navbar-item is-size-4 has-text-justify" onClick={() => {history.push('/')}}>
        RoverBook
      </div>
    </nav>
  )
}