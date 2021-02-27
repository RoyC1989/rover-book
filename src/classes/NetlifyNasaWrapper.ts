import Photos from '../interfaces/Photos';
import RoverManifest from '../interfaces/RoverManifest';
import {Rovers} from '../enums/Rovers';
import API from '../interfaces/API'

export default class NetlifyNasaWrapper implements API {

  private manifestEndpoint = '/.netlify/functions/manifest';
  private photosBySol = '/.netlify/functions/photosBySol';

  constructor() {
    
  }

  private CallApi(path: string, queryParameters?: any): Promise<Response> {
    var url = new URL(window.location.origin + path);
    if (queryParameters) {
      url.search = new URLSearchParams(queryParameters).toString();
    }

    return fetch(url.toString())
  }

  /**
   * Retrieves the manifest of the requested rover, costs 1 api Call.
   */
  public async Manifest(rover: Rovers): Promise<RoverManifest> {
      const manifestResponse = await this.CallApi(this.manifestEndpoint, {rover: rover});
      const manifest = await manifestResponse.json();
      return manifest.photo_manifest as RoverManifest;
  }

  /**
   * 
   * @param rover desired rover you want to retrieve photos from.
   * @param sol desired sol you want to have the photos of.
   */
  public async GetPhotosBySol(rover: Rovers, sol: Number): Promise<Photos> {
    const photosResponse = await this.CallApi(this.photosBySol, { rover: rover, sol: sol });
    const photos = await photosResponse.json();
    return photos as Photos;;
  }
}