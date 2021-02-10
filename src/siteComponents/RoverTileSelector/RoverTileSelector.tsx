import React, { useState, useEffect } from 'react';
import RoverTile from './RoverTile/RoverTile';
import RoverManifest from '../../interfaces/RoverManifest';
import './RoverTileSelector.scss';

import CuriosityFoto from '../../resources/images/Curiosity.jpg';
import CuriosityFotoMini from '../../resources/images/CuriosityMini.jpg';
import OpportunityFoto from '../../resources/images/Opportunity.jpg';
import OpportunityFotoMini from '../../resources/images/OpportunityMini.jpg';
import SpiritFoto from '../../resources/images/Spirit.jpg';
import SpiritFotoMini from '../../resources/images/SpiritMini.jpg';


//must be server functions
import NASAMarsRoverApi from '../../classes/NASAMarsRoverApi'

const NASAApi = new NASAMarsRoverApi("STATIC_DATA");

export default function RoverTileSelector() {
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
  }, []);

  return (
    <div id="roverSelection" className="section">
      <div className="container">
        <div className="columns is-desktop">
          <div className="column">
            <RoverTile {...curiosityManifest} roverPicture960p={CuriosityFoto} roverPicture96p={CuriosityFotoMini}></RoverTile>
          </div>
          <div className="column">
            <RoverTile {...opportunityManifest} roverPicture960p={OpportunityFoto} roverPicture96p={OpportunityFotoMini}></RoverTile>
          </div>
          <div className="column">
            <RoverTile {...spiritManifest} roverPicture960p={SpiritFoto} roverPicture96p={SpiritFotoMini}></RoverTile>
          </div>
        </div>
      </div>
    </div>
  )
}