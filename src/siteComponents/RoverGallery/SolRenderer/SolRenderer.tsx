import React, { useEffect, useState } from 'react';
import ManifestPhotos from '../../../interfaces/ManifestPhotos';

//must be server functions
import NASAMarsRoverApi from '../../../classes/NASAMarsRoverApi';
import { Rovers } from '../../../enums/Rovers';
import Photo from '../../../interfaces/Photo';
import PhotoRenderer from '../PhotoRenderer/PhotoRenderer';
import useIntersectObserver from '../../../hooks/useIntersectObserver';

const NASAApi = new NASAMarsRoverApi('STATIC_DATA');

interface SolPhotoRendererProps {
  manifestPhotos: ManifestPhotos,
  roverName: Rovers,
  didReachEnd: Function
}

export default function SolRenderer(props: SolPhotoRendererProps) {
  const [photos, setPhotos] = useState<Photo[]>();
  const [renderingPhotos, setRenderingPhotos] = useState<JSX.Element[]>();

  const [toObserve, observer] = useIntersectObserver({root: null, rootMargin: '0px', threshold: [0.5]})

  if (observer) {
    if ((observer as IntersectionObserverEntry).isIntersecting){
      if(props.didReachEnd !== undefined){
        props.didReachEnd();
      }
    }
  }

  useEffect(() => {
    if (props.manifestPhotos !== undefined && props.roverName) {
      NASAApi.GetPhotosBySol(props.roverName, props.manifestPhotos.sol).then((response) => {
        setPhotos(response.photos);
      });
    }
  }, [props.manifestPhotos, props.roverName]);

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
        <div className='level is-mobile is-hidden-touch is-family-code has-text-primary-light' style={{ position: 'sticky', top: 3, zIndex: 50 }}>
          <div className='level-item has-text-centered is-2'>
            <div>
              <p className='heading'>Earth Date</p>
              <p className='subtitle has-text-primary-light'>{props.manifestPhotos.earth_date}</p>
            </div>
          </div>
          <div className='level-item has-text-centered is-8'>
            <div>
              <p className='heading'>Total Photos</p>
              <p className='subtitle has-text-primary-light'>{props.manifestPhotos.total_photos}</p>
            </div>
          </div>
          <div className='level-item has-text-centered is-2'>
            <div>
              <p className='heading'>Sol</p>
              <p className='subtitle has-text-primary-light'>{props.manifestPhotos.sol}</p>
            </div>
          </div>
        </div>

        <div className='level is-mobile is-hidden-desktop is-family-code has-text-primary-light' style={{ position: 'sticky', top: 3, zIndex: 50, right: "2px", pointerEvents: "none" }}>
          <div className='level-left'></div>
          <div className='level-right'>
            <div className='level-item has-text-centered is-2'>
              <div>
                <p className='heading'>Sol</p>
                <p className='subtitle has-text-primary-light'>{props.manifestPhotos.sol}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ height: 52 }}></div>
        <div className='columns is-multiline is-mobile is-variable is-1'>
          {renderingPhotos}
          <div ref={ toObserve as any } className='column is-3'></div>
        </div>
      </div>
    </div>
  )
}