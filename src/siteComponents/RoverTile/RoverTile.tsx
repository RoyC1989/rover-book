import React from 'react';
import RoverManifest from '../../interfaces/RoverManifest'

interface RovertileProps extends RoverManifest {
  roverPicture960p?: string,
  roverPicture96p?: string
}

export default function RoverTile(props: RovertileProps) {


  const cardContent = [] as JSX.Element[];

  Object.keys(props).forEach((value, index, array) => {
    console.log(`value: ${value}, index: ${index},array: ${array}`)
  });

  return (
    <div>
      <div className="card has-background-dark has-text-primary-light">
        <div className="card-image">
          <img src={(props.roverPicture960p) ? props.roverPicture960p : "https://bulma.io/images/placeholders/1280x960.png"} alt="Placeholder" />
        </div>
        <div className="card-content">
          <div className="media">
            <div className="media-left">
                <img src={(props.roverPicture96p) ? props.roverPicture96p : "https://bulma.io/images/placeholders/96x96.png"} alt="Placeholder" />
            </div>
            <div className="media-content">
              <p className="title is-8 has-text-primary-light">{props.name}</p>
            </div>
          </div>

          <div className="content">
            {cardContent}
          </div>
        </div>
      </div>
    </div>
  )
}