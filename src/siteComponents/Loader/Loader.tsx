import React from 'react';
import './Loader.scss';

export default function Loader(props: {}) {
    return (
        <div className='Loader'>
            <div className='LoaderContainer'>
                <div className='LoaderProp'></div>
                <div className='LoaderProp delay1'></div>
                <div className='LoaderProp delay2'></div>
                <div className='LoaderProp delay3'></div>
            </div>
        </div>
    )
}