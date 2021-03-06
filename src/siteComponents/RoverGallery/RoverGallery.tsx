import React, { useState } from 'react';
import RoverManifest from '../../interfaces/RoverManifest';
import SolRenderer from './SolRenderer/SolRenderer';
import './RoverGallery.scss'
import { Rovers } from '../../enums/Rovers';
import API from '../../interfaces/API';

interface RoverGalleryProps {
  manifest: RoverManifest,
  roverName: Rovers,
  nasaApi: API
}

export default function RoverGallery(props: RoverGalleryProps) {
  const [solRendered, setSolRendered] = useState(0);

  const manifest = props.manifest;
  let Rendering: JSX.Element | null = null;

  let solRenderedMinusOne: Function | null = null;
  let solRenderedPlusOne: Function | null = null;
  
  if (solRendered > 0) {
    solRenderedMinusOne = () => { setSolRendered(solRendered - 1) };
  } 
  if(manifest.photos){
    if (solRendered < (manifest.photos.length - 1)){
      solRenderedPlusOne = () => { setSolRendered(solRendered + 1) };
    }
  }

  if (manifest.photos !== undefined && manifest.photos.length !== 0) {
    const reverseManifestPhotos = manifest.photos.slice().reverse();
    Rendering =
      <SolRenderer
        roverName={props.roverName}
        manifestPhotos={reverseManifestPhotos[solRendered]}
        nasaApi={props.nasaApi}
        previousSol={(solRenderedMinusOne) ? solRenderedMinusOne : undefined}
        nextSol={(solRenderedPlusOne) ? solRenderedPlusOne : undefined }
      />
  }

  return (
    <div id="RoverGallery">
      <div style={{ height: 52 }}></div>
      {Rendering}
    </div>
  )
}