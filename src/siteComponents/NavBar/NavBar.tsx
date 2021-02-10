import React from 'react';

export default function NavBar() {
  return(
    <nav className="has-background-dark navbar is-family-code is-fixed-top" role="navigation" style={{opacity:0.8}} aria-label="main navigation">
      <div className="has-text-primary-light navbar-brand navbar-item is-size-4 has-text-justify" style={{height:"100%"}}>
        RoverBook
      </div>
    </nav>
  )
}