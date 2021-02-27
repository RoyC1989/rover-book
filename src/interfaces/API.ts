import { Rovers } from '../enums/Rovers'
import Photos from './Photos';
import RoverManifest from './RoverManifest';

export default interface API {
  Manifest: ManifestFunction,
  GetPhotosBySol: GetPhotosBySolFunction
}

interface ManifestFunction {
  (rover: Rovers): Promise<RoverManifest>
}

interface GetPhotosBySolFunction {
  (rover: Rovers, sol: Number) : Promise<Photos>
}