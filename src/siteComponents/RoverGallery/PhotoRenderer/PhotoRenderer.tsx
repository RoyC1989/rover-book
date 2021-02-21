import React from 'react';

interface PhotoRendererProps {
  srcImage: string
}

export default function PhotoRenderer(props: PhotoRendererProps) {

  return (
    <figure id='PhotoRenderer' className='image column is-3'>
      <img className='' loading="lazy" src={props.srcImage} style={{ borderRadius: '0.25rem' }} alt='' />
    </figure>
  )
}