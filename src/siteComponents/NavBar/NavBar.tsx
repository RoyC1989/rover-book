import React from 'react';
import { useHistory } from 'react-router-dom';
import './NavBar.scss';
import icon from '../../resources/images/roverbook_icon.svg';

export default function NavBar() {
  const history = useHistory();
  
  return(
    <nav className="navbar has-backdrop-blur is-family-code is-fixed-top front" role="navigation" aria-label="main navigation">
      <div className="navbar-brand is-size-4 has-text-justify front">
        <div className="has-text-primary-light navbar-item front is-clickable" onClick={() => {history.push('/')}}>
          <img src={icon} alt="" className="front is-clickable" onClick={() => {history.push('/')}}></img>
          <label className="front is-clickable" onClick={() => {history.push('/')}}>overBook</label>
        </div>
      </div>
      <div className="navbar-menu"></div>
    </nav>
  )
}