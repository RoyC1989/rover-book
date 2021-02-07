import React, { useEffect, useState } from 'react';
import './App.scss';
import { NavBar } from './siteComponents';
import RoverTile from './siteComponents/RoverTile/RoverTile'
import { BrowserRouter as Router } from "react-router-dom";
import RoverManifest from './interfaces/RoverManifest';

//must be server functions
import NASAMarsRoverApi from './classes/NASAMarsRoverApi'

const NASAApi = new NASAMarsRoverApi();

function App() {
  const [curiosityManifest, setCuriosityManifest] = useState({} as RoverManifest)
  const [opportunityManifest, setOpportunityManifest] = useState({} as RoverManifest)
  const [spiritManifest, setSpiritManifest] = useState({} as RoverManifest)

  useEffect(() => {
    NASAApi.CuriosityManifest().then((manifest) => {
      setCuriosityManifest(manifest)
    });
    
    NASAApi.OpportunityManifest().then((manifest) => {
      setOpportunityManifest(manifest)
    });
    
    NASAApi.SpiritManifest().then((manifest) => {
      setSpiritManifest(manifest)
    });
  },[]);

  return (
    <div className="App">
      <Router>
        <NavBar></NavBar>
        <div className="content">
          <div className="section">
            <div className="columns">
              <div className="column">
                <RoverTile {...curiosityManifest}></RoverTile>
              </div>
              <div className="column">
                <RoverTile {...opportunityManifest}></RoverTile>
              </div>
              <div className="column">
                <RoverTile {...spiritManifest}></RoverTile>
              </div>
            </div>

          </div>
        </div>
      </Router>
    </div>
  );
}

export default App;