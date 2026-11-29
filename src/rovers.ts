import { cachedSolSource } from './api/cachedSolSource';
import { createCuriositySource } from './api/curiosity';
import { createImageLibrarySource } from './api/imageLibrary';
import { createPerseveranceSource } from './api/perseverance';
import { createTraverseSource } from './api/traverse';
import type { CuratedPhotoSource, FetchJson, SolPhotoSource, TraverseSource } from './api/types';
import type { MissionClock } from './marsClock';
import curiosityImage from './assets/curiosity.webp';
import opportunityImage from './assets/opportunity.webp';
import perseveranceImage from './assets/perseverance.webp';
import spiritImage from './assets/spirit.webp';

interface RoverInfo {
  id: string;
  name: string;
  landingSite: string;
  /** ISO date */
  landed: string;
  image: string;
}

/** An active rover with a raw image feed, browsed per sol. */
export interface ActiveRover extends RoverInfo, MissionClock {
  kind: 'active';
  source: SolPhotoSource;
  traverse: TraverseSource;
}

/** A rover whose mission ended; shows a curated NASA Image Library gallery. */
export interface RetiredRover extends RoverInfo {
  kind: 'retired';
  /** ISO date */
  missionEnded: string;
  source: CuratedPhotoSource;
}

export type Rover = ActiveRover | RetiredRover;

const MAPS = 'https://mars.nasa.gov/mmgis-maps';

/** All rovers, as data. Adding a rover means adding an entry here. */
export function createRovers(fetchJson: FetchJson): Rover[] {
  return [
    {
      kind: 'active',
      id: 'perseverance',
      name: 'Perseverance',
      landingSite: 'Jezero Crater',
      landed: '2021-02-18',
      solZero: '2021-02-18T04:24:17Z',
      image: perseveranceImage,
      source: cachedSolSource(createPerseveranceSource(fetchJson)),
      traverse: createTraverseSource(
        fetchJson,
        `${MAPS}/M20/Layers/json/M20_waypoints_current.json`,
      ),
    },
    {
      kind: 'active',
      id: 'curiosity',
      name: 'Curiosity',
      landingSite: 'Gale Crater',
      landed: '2012-08-06',
      solZero: '2012-08-05T13:50:00Z',
      image: curiosityImage,
      source: cachedSolSource(createCuriositySource(fetchJson)),
      traverse: createTraverseSource(
        fetchJson,
        `${MAPS}/MSL/Layers/json/MSL_waypoints_current.json`,
      ),
    },
    {
      kind: 'retired',
      id: 'opportunity',
      name: 'Opportunity',
      landingSite: 'Meridiani Planum',
      landed: '2004-01-25',
      missionEnded: '2019-02-13',
      image: opportunityImage,
      source: createImageLibrarySource(fetchJson, 'opportunity rover'),
    },
    {
      kind: 'retired',
      id: 'spirit',
      name: 'Spirit',
      landingSite: 'Gusev Crater',
      landed: '2004-01-04',
      missionEnded: '2011-05-25',
      image: spiritImage,
      source: createImageLibrarySource(
        fetchJson,
        'spirit rover',
        // Opportunity's own images that mention Spirit (Spirit Point, Spirit Mound at Endeavour).
        /opportunity|endeavour|spirit (point|mound)/i,
      ),
    },
  ];
}
