import React from 'react';
import RoverManifest from '../../../interfaces/RoverManifest';
import './RoverTile.scss';
import { useHistory } from 'react-router-dom';

interface RovertileProps extends RoverManifest {
  roverPicture960p?: string,
  roverPicture96p?: string
}

export default function RoverTile(props: RovertileProps) {
  const history = useHistory()
  let statusClassName = "level-right is-capitalized"
  switch (props.status) {
    case "complete":
      statusClassName += " has-text-success"
      break;
    case "active":
      statusClassName += " has-text-info"
      break;

    default:
      break;
  }

  return (
    <div className="card has-background-dark is-family-code has-text-primary-light is-clickable" onClick={() => {history.push(`/${props.name}`)}}>
      <div className="card-image is-hidden-touch">
        <img src={(props.roverPicture960p) ? props.roverPicture960p : "https://bulma.io/images/placeholders/1280x960.png"} alt="Placeholder" />
      </div>
      <div className="card-content">
        <div className="media m-0">
          <div className="media-left is-4 is-hidden-desktop">
            <img style={{ borderRadius: "0.25rem" }} src={(props.roverPicture96p) ? props.roverPicture96p : "https://bulma.io/images/placeholders/96x96.png"} alt="Placeholder" />
          </div>
          <div className="media-content hide-overflow">
            <p className="title has-text-centered has-text-primary-light" style={{textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace:'nowrap'}}>{props.name}</p>
            <div className="level subtitle is-mobile">
              <div className="level-left has-text-primary-light">Mission</div>
              <div className={statusClassName}>{props.status}</div>
            </div>
          </div>
        </div>
        <div className="content">
          <div className="level is-mobile m-0">
            <div className="level-left">Launch date</div>
            <div className="level-right">{props.launch_date}</div>
          </div>
          <div className="level is-mobile m-0">
            <div className="level-left">Landing date</div>
            <div className="level-right">{props.landing_date}</div>
          </div>
          <div className="level is-mobile m-0">
            <div className="level-left">Last mission</div>
            <div className="level-right">{(props.status === "active") ? "Ongoing" : props.max_date}</div>
          </div>
          <div className="level is-mobile m-0">
            <div className="level-left">Photo count</div>
            <div className="level-right">{(props.total_photos) ? props.total_photos.toLocaleString() : ''}</div>
          </div>
        </div>
      </div>
    </div>
  )
}