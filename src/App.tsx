import React, { useState, useEffect } from 'react';
import './App.scss';
import { NavBar, RoverTileSelector } from './siteComponents';
import {
  BrowserRouter as Router,
  Switch,
  Route,
} from "react-router-dom";
import { Rovers } from './enums/Rovers';
import RoverManifest from './interfaces/RoverManifest';
import RoverGallery from './siteComponents/RoverGallery/RoverGallery';

import NetlifyNasaWrapper from './classes/NetlifyNasaWrapper';

const NASAApi = new NetlifyNasaWrapper();

function App() {
  const [curiosityManifest, setCuriosityManifest] = useState({ name: 'Curiosity' } as RoverManifest)
  const [opportunityManifest, setOpportunityManifest] = useState({ name: 'Opportunity' } as RoverManifest)
  const [spiritManifest, setSpiritManifest] = useState({ name: 'Spirit' } as RoverManifest)
  const [perseveranceManifest, setPerseveranceManifest] = useState({ name: 'Perseverance' } as RoverManifest)

  useEffect(() => {
    NASAApi.Manifest(Rovers.Curiosity).then((manifest) => {
      setCuriosityManifest(manifest)
    });

    NASAApi.Manifest(Rovers.Opportunity).then((manifest) => {
      setOpportunityManifest(manifest)
    });

    NASAApi.Manifest(Rovers.Spirit).then((manifest) => {
      setSpiritManifest(manifest)
    });

    NASAApi.Manifest(Rovers.Perserverance).then((manifest) => {
      setPerseveranceManifest(manifest)
    });
  }, []);

  return (
    <div className="App is-unselectable">
      <Router>
        <NavBar></NavBar>
        <Switch>
          <Route path="/perseverance">
            <RoverGallery nasaApi={NASAApi} roverName={Rovers.Perserverance} manifest={perseveranceManifest} />
          </Route>
          <Route path="/curiosity">
            <RoverGallery nasaApi={NASAApi} roverName={Rovers.Curiosity} manifest={curiosityManifest} />
          </Route>
          <Route path="/opportunity">
            <RoverGallery nasaApi={NASAApi} roverName={Rovers.Opportunity} manifest={opportunityManifest} />
          </Route>
          <Route path="/spirit">
            <RoverGallery nasaApi={NASAApi} roverName={Rovers.Spirit} manifest={spiritManifest} />
          </Route>
          <Route path="/">
            <RoverTileSelector perseveranceManifest={perseveranceManifest} curiosityManifest={curiosityManifest} opportunityManifest={opportunityManifest} spiritManifest={spiritManifest} />
          </Route>
        </Switch>
      </Router>
      <label className='has-backdrop-blur has-text-light has-text-right' style={{ position: "fixed", bottom: '0.25rem', right: 16, padding: '2px 8px', zIndex: 50, borderRadius: 5 }}>
        RoverBook created by <a href="https://royca.be/" target="_blank" rel="noreferrer">Roy C.</a>
        <br></br>
        Images and Api provided by <a href="https://api.nasa.gov/" target="_blank" rel="noreferrer">Nasa</a>
      </label>
    </div>
  );
}

export default App;