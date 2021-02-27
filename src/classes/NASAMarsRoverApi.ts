import RoverManifest from "../interfaces/RoverManifest";
import { Rovers } from '../enums/Rovers';
import Photos from "../interfaces/Photos";
import API from "../interfaces/API";

export default class NASAMarsRoverApi implements API {

  private apiEndpoint = "https://api.nasa.gov/mars-photos/api/v1";
  private manifestEndpoint = this.apiEndpoint + "/manifests";
  private roverEndpoint = this.apiEndpoint + "/rovers";

  private _APIKey: string;
  private _StaticAPIKey = "STATIC_DATA";

  /**
   * Sets up the api to communicate with the Nasa Mars Rover Backend,
   * more information @ https://api.nasa.gov/
   * @param APIKey use you own api key, else use 'DEMO_KEY' which is very limited in calls.
   */
  constructor(APIKey?: string) {
    this._APIKey = (APIKey) ? APIKey : "DEMO_KEY"
    if (this._APIKey === this._StaticAPIKey) {
      console.warn("Using mock data.")
    }
  }

  private CallApi(path: string, queryParameters?: any): Promise<Response> {
    var url = new URL(path);
    if (queryParameters) {
      queryParameters.api_key = this._APIKey;
      url.search = new URLSearchParams(queryParameters).toString();
    }
    else {
      url.search = new URLSearchParams({ api_key: this._APIKey }).toString();
    }

    console.log(`Calling api endpoint: ${url}`)

    return fetch(url.toString())
  }

  /**
   * Retrieves the manifest of the requested rover, costs 1 api Call.
   */
  public async Manifest(rover: Rovers): Promise<RoverManifest> {
    if (this._APIKey !== this._StaticAPIKey) {
      const manifestResponse = await this.CallApi(this.manifestEndpoint + "/" + rover);
      const manifest = await manifestResponse.json();
      return manifest.photo_manifest as RoverManifest;
    } else {
      console.log("static manifest")
      const staticRespone = (await import(`./NASAMarsRoverApiStatic/${rover}Manifest`)).default as any;
      return staticRespone.photo_manifest as RoverManifest;
    }
  }

  /**
   * 
   * @param rover desired rover you want to retrieve photos from.
   * @param sol desired sol you want to have the photos of.
   */
  public async GetPhotosBySol(rover: Rovers, sol: Number): Promise<Photos> {
    if (this._APIKey !== this._StaticAPIKey) {
      const photosResponse = await this.CallApi(this.roverEndpoint + "/" + rover + "/photos", { sol: sol });
      const photos = await photosResponse.json();
      return photos as Photos;
    } else {
      console.log("static photos")
      const staticRespone = (await import(`./NASAMarsRoverApiStatic/${rover}PhotosSol`)).default as any;
      return staticRespone as Photos;
    }
  }
}