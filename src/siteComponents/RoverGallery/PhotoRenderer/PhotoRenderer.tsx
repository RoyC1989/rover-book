import { render } from '@testing-library/react';
import React, { useEffect, useState } from 'react';
import useIntersectObserver from '../../../hooks/useIntersectObserver';

interface PhotoRendererProps {
  srcImage: string
}

export default function PhotoRenderer(props: PhotoRendererProps) {

  return (
    <figure id='PhotoRenderer' className='image column is-3'>
      <img className='' src={props.srcImage} style={{ borderRadius: '0.25rem' }} alt='' />
    </figure>
  )
}