import ManifestPhotos from './ManifestPhotos'

export default interface RoverManifest {
  name: string,
  landing_date: string,
  launch_date: string,
  status: string,
  max_sol: number,
  max_date: string,
  total_photos: number,
  photos: ManifestPhotos[],
  meta: any
}