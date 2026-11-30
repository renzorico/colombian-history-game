// APPROXIMATE ridge lines for the pencil underdrawing's hachures (lon, lat). Hand-placed from
// general geography to give the sketch its cordilleras; not survey data. Replace with ridges
// derived from a public-domain DEM (e.g. SRTM) before any claim depends on exact relief.
import type { LonLat } from "../game/types";

export interface Cordillera {
  readonly nombre: string;
  readonly cresta: readonly LonLat[];
  readonly anchoKm: number; // how far hachures reach down each flank
}

export const CORDILLERAS: readonly Cordillera[] = [
  { nombre: "Cordillera Occidental", anchoKm: 26, cresta: [[-77.7, 0.9], [-77.1, 2.6], [-76.5, 4.3], [-76.0, 5.8], [-75.8, 7.0], [-75.9, 7.9]] },
  { nombre: "Cordillera Central", anchoKm: 32, cresta: [[-77.2, 1.1], [-76.3, 2.4], [-75.7, 3.9], [-75.4, 5.0], [-75.3, 6.1], [-75.1, 7.2], [-74.9, 8.2]] },
  { nombre: "Cordillera Oriental", anchoKm: 40, cresta: [[-76.2, 1.5], [-75.3, 2.7], [-74.6, 3.7], [-74.0, 4.6], [-73.5, 5.5], [-72.9, 6.4], [-72.6, 7.4], [-72.8, 8.6], [-72.9, 9.6], [-72.7, 10.6]] },
  { nombre: "Sierra Nevada de Santa Marta", anchoKm: 30, cresta: [[-74.15, 10.75], [-73.8, 10.9], [-73.45, 10.95], [-73.2, 10.8]] },
  { nombre: "Macizo y nudo de los Pastos", anchoKm: 30, cresta: [[-77.9, 0.8], [-77.3, 1.4], [-76.6, 1.9]] },
];
