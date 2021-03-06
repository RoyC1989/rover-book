import React from 'react';
import RoverTile from './RoverTile/RoverTile';
import RoverManifest from '../../interfaces/RoverManifest';
import './RoverTileSelector.scss';

import PerseveranceFoto from '../../resources/images/Perseverance.jpg';
import PerseveranceFotoMini from '../../resources/images/PerseveranceMini.jpg';
import CuriosityFoto from '../../resources/images/Curiosity.jpg';
import CuriosityFotoMini from '../../resources/images/CuriosityMini.jpg';
import OpportunityFoto from '../../resources/images/Opportunity.jpg';
import OpportunityFotoMini from '../../resources/images/OpportunityMini.jpg';
import SpiritFoto from '../../resources/images/Spirit.jpg';
import SpiritFotoMini from '../../resources/images/SpiritMini.jpg';

interface RoverTileSelectorProps {
  curiosityManifest: RoverManifest,
  opportunityManifest: RoverManifest,
  spiritManifest: RoverManifest,
  perseveranceManifest: RoverManifest
}

export default function RoverTileSelector(prop: RoverTileSelectorProps) {
  return (
    <div id="roverSelection" className="section">
      <div className="is-hidden-desktop" style={{ height: 24 }}></div>
      <div className="container is-widescreen">
        <div className="columns is-multiline is-desktop">
          <div className="column">
            <RoverTile {...prop.perseveranceManifest} roverPicture960p={PerseveranceFoto} roverPicture96p={PerseveranceFotoMini}></RoverTile>
          </div>
          <div className="column">
            <RoverTile {...prop.curiosityManifest} roverPicture960p={CuriosityFoto} roverPicture96p={CuriosityFotoMini}></RoverTile>
          </div>
          <div className="column">
            <RoverTile {...prop.opportunityManifest} roverPicture960p={OpportunityFoto} roverPicture96p={OpportunityFotoMini}></RoverTile>
          </div>
          <div className="column">
            <RoverTile {...prop.spiritManifest} roverPicture960p={SpiritFoto} roverPicture96p={SpiritFotoMini}></RoverTile>
          </div>
        </div>
      </div>
    </div>
  )
}