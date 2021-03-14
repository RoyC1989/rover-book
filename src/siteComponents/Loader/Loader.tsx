import React from 'react';
import './Loader.scss';

export default function Loader(props: {hidden?: Boolean}) {
    return (
        <div className='Loader' hidden={props.hidden ? true : false} style={{borderRadius:'0.75rem', backgroundColor:'#00000088'}}>
            <div className='LoaderContainer'>
                <div className='LoaderProp'></div>
                <div className='LoaderProp delay1'></div>
                <div className='LoaderProp delay2'></div>
                <div className='LoaderProp delay3'></div>
            </div>
        </div>
    )
}