import RoverManifest from "../interfaces/RoverManifest";
import { Rovers } from '../enums/Rovers';

export default class NASAMarsRoverApi {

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
    if (this._APIKey === this._StaticAPIKey){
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
   * CuriosityManifest retrieves the manifest of the Curiosity rover, costs 1 api Call.
   */
  public async CuriosityManifest(): Promise<RoverManifest> {
    if (this._APIKey !== this._StaticAPIKey) {
      const manifestResponse = await this.CallApi(this.manifestEndpoint + "/" + Rovers.Curiosity);
      const manifest = await manifestResponse.json();
      return manifest.photo_manifest as RoverManifest;
    } else {
      const staticRespone = (await import('./NASAMarsRoverApiStatic/CuriosityManifest')).default as any;
      return staticRespone.photo_manifest as RoverManifest;
    }
  }

  /**
   * OpportunityManifest retrieves the manifest of the Opportunity rover, costs 1 api Call.
   */
  public async OpportunityManifest(): Promise<RoverManifest> {
    if (this._APIKey !== this._StaticAPIKey) {
      const manifestResponse = await this.CallApi(this.manifestEndpoint + "/" + Rovers.Opportunity);
      const manifest = await manifestResponse.json();
      return manifest.photo_manifest as RoverManifest;
    } else {
      const staticRespone = (await import('./NASAMarsRoverApiStatic/OpportunityManifest')).default as any;
      return staticRespone.photo_manifest as RoverManifest;
    }
  }

  /**
   * SpiritManifest retrieves the manifest of the Spirit rover, costs 1 api Call.
   */
  public async SpiritManifest(): Promise<RoverManifest> {
    if (this._APIKey !== this._StaticAPIKey) {
      const manifestResponse = await this.CallApi(this.manifestEndpoint + "/" + Rovers.Spirit);
      const manifest = await manifestResponse.json();
      return manifest.photo_manifest as RoverManifest;
    } else {
      const staticRespone = (await import('./NASAMarsRoverApiStatic/SpiritManifest')).default as any;
      return staticRespone.photo_manifest as RoverManifest;
    }
  }
}