import React, { useEffect, useState } from 'react';
import ManifestPhotos from '../../../interfaces/ManifestPhotos';

//must be server functions
import { Rovers } from '../../../enums/Rovers';
import Photo from '../../../interfaces/Photo';
import PhotoRenderer from '../PhotoRenderer/PhotoRenderer';
import API from '../../../interfaces/API';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleUp, faAngleDown } from '@fortawesome/free-solid-svg-icons'

interface SolPhotoRendererProps {
  manifestPhotos: ManifestPhotos,
  roverName: Rovers,
  nasaApi: API,
  previousSol?: Function,
  nextSol?: Function
}

export default function SolRenderer(props: SolPhotoRendererProps) {
  const [photos, setPhotos] = useState<Photo[]>();
  const [renderingPhotos, setRenderingPhotos] = useState<JSX.Element[]>();

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (props.manifestPhotos !== undefined && props.roverName) {
        props.nasaApi.GetPhotosBySol(props.roverName, props.manifestPhotos.sol).then((response) => {
          setPhotos(response.photos);
        });
      }
    }, 350);
    return () => {
      clearTimeout(timeout);
    }
  }, [props.manifestPhotos, props.roverName, props.nasaApi]);

  useEffect(() => {
    let Rendering: JSX.Element[] = [];
    photos?.forEach((photo, index) => {
      Rendering.push(
        <PhotoRenderer key={index} srcImage={photo.img_src}></PhotoRenderer>
      )
    })
    setRenderingPhotos(Rendering);
  }, [photos]);

  return (
    <div id='SolPhotoRenderer' className='section'>
      <div className='container'>
        <div className='level is-mobile is-family-code has-text-primary-light' style={{ position: 'sticky', top: 3, zIndex: 50, right: "2px" }}>
          <div className='level-left'></div>
          <div className='level-right'>
            <div className='level-item has-text-centered' style={{ width: 130 }}>
              {props.previousSol ?
                <button
                  onClick={() => { if (props.previousSol) props.previousSol(); }}
                  className='is-clickable front button is-dark'
                  style={{ width: 40, height: 40, borderRadius: "50%" }}>
                  <FontAwesomeIcon icon={faAngleUp} />
                </button> : <div style={{ width: 40, height: 40, borderRadius: "50%" }} />
              }
              <div style={{ minWidth: 55 }}>
                <p className='heading'>Sol</p>
                <p className='subtitle has-text-primary-light'>{props.manifestPhotos.sol}</p>
              </div>
              {props.nextSol ?
                <button
                  onClick={() => { if (props.nextSol) props.nextSol(); }}
                  className='is-clickable front button is-dark'
                  style={{ width: 40, height: 40, borderRadius: "50%" }}>
                  <FontAwesomeIcon icon={faAngleDown} />
                </button> : <div style={{ width: 40, height: 40, borderRadius: "50%" }} />
              }
            </div>
          </div>
        </div>
        <div className='columns is-multiline is-mobile is-variable is-1'>
          {renderingPhotos}
        </div>
      </div>
    </div>
  )
}