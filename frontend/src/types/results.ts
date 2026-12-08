/** Types of the results data files in `src/data/results/<slug>.json`. */

export type Lap = {
    lap: number;
    time: string;
    diff: string;
    position?: number;
    lapTime?: string;
}

export type Result = {
    place?: number;
    category_place?: number;
    sn: string; // starting number
    name: string;
    club?: string;
    category?: string;
    discipline?: string;
    laps: Lap[];
    dnf?: boolean;
    dns?: boolean;
}

export type Race = {
    title: string;
    distance: number; // in meters
    laps: number;
    lapDistance: number;
    results: Result[]
}

export type PhotoAlbum = {
    author: string;
    url: string;
}

/** One results file = results of one edition. */
export type ResultsFile = {
    title: string;
    year: number;
    races: Race[];
    photoAlbums?: PhotoAlbum[];
}
