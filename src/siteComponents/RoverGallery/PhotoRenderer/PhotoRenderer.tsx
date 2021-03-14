import React, { useEffect, useState } from 'react';
import Loader from '../../Loader/Loader';
import './PhotoRenderer.scss';

interface PhotoRendererProps {
  srcImage: string
}

export default function PhotoRenderer(props: PhotoRendererProps) {
  const [urlLoaded, setUrlLoaded] = useState(false);
  const [modalClassName, setModalClassName] = useState('modal');

  useEffect(() => {
    setUrlLoaded(false);
  }, [props.srcImage])

  function onImageLoaded(event: unknown) {
    setUrlLoaded(true);
  }

  function openModal() {
    setModalClassName('modal is-active');
  }

  function closeModal() {
    setModalClassName('modal');
  }

  return (
    <figure id='PhotoRenderer' className='image column is-3 is-flex'>
      <img className='align-content justify-content' onClick={openModal} hidden={!urlLoaded} loading="lazy" onLoad={(event) => { onImageLoaded(event) }} src={props.srcImage} style={{ borderRadius: '0.25rem' }} alt='' />
      <Loader hidden={urlLoaded} />
      <div className={modalClassName} style={{ zIndex: 1000 }}>
        <div className="modal-background"></div>
        <div className="modal-content smallest-Viewport-Square">
          <p className="image" style={{ borderRadius: '0.25rem'}}>
            <img src={props.srcImage} style={{ borderRadius: '0.25rem'}} alt="" />
          </p>
        </div>
        <button className="modal-close is-large" onClick={closeModal} aria-label="close"></button>
      </div>
    </figure>
  )
}