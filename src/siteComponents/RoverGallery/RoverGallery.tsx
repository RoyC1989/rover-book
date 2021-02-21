import React, { useState } from 'react';
import RoverManifest from '../../interfaces/RoverManifest';
import SolRenderer from './SolRenderer/SolRenderer';
import './RoverGallery.scss'
import { Rovers } from '../../enums/Rovers';
import NASAMarsRoverApi from '../../classes/NASAMarsRoverApi';

interface RoverGalleryProps {
  manifest: RoverManifest,
  roverName: Rovers,
  nasaApi: NASAMarsRoverApi
}

export default function RoverGallery(props: RoverGalleryProps) {
  const [maxSolsRendered, setMaxSolsRendered] = useState(0);

  const manifest = props.manifest;
  let Rendering: JSX.Element[] = [];

  if (manifest.photos !== undefined && manifest.photos.length !== 0) {
    manifest.photos.slice().reverse().forEach((Photos, index) => {
      if(index <= maxSolsRendered){
        Rendering.push(
        <SolRenderer nasaApi={props.nasaApi} roverName={props.roverName} manifestPhotos={Photos} key = { Photos.sol } didReachEnd={() => {
          if(index === maxSolsRendered){
            setTimeout(() => {
              setMaxSolsRendered(maxSolsRendered + 1);
            }, 100);
          }
        }}/>)
      }
  })
}

return (
  <div id="RoverGallery">
    <div style={{ height: 52 }}></div>
    {Rendering}
  </div>
)
}