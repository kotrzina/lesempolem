/**
 * Types of the results data files in `src/data/results/<slug>.json`, written from the data of all editions
 * 2013–2026 (the shape is checked for every file by `src/data/results/results.test.ts`).
 *
 * The files come from different timing exports, so several fields are loosely typed on purpose: places are numbers
 * in most years but strings in 2025 (`"12"`, `""` for a runner without a place, `"-"` / `"."` for no category
 * place), and `null` for disqualified runners. The results table renders such values as they are.
 */

/** Time of one lap (single-lap races have exactly one). */
export type Lap = {
    /** Lap number, 1-based; `laps[i].lap === i + 1`. */
    lap: number;
    /** Cumulative time at the end of the lap (`"01:19:45"`); `""` when the lap was not timed, `"DNF"` in 2025. */
    time: string;
    /** Gap to the winner (`"+ 12m 5s"`); single-lap races only, missing in some years. */
    diff?: string;
    /** Overall position after the lap; `null` or `"DNF"` when there is none. */
    position?: number | string | null;
    /** Time of this lap alone. Not shown on the site. */
    lapTime?: string;
}

/** One runner in one race. */
export type Result = {
    /** Overall place; `null` / `""` / missing for runners without a place (DNF). */
    place?: number | string | null;
    /** Place in the category; missing in years without categories, `"-"`, `"."`, `""` or `null` when none. */
    category_place?: number | string | null;
    /** Starting number (`"115"`, children's numbers `"D12"`); unique within a race. */
    sn: string;
    name: string;
    club?: string;
    category?: string;
    /** Only in races where runners chose a discipline (the 2026 "Čárkaři"); the race then has no gap column. */
    discipline?: string;
    /** Lap times in lap order; empty for `dnf` runners. */
    laps: Lap[];
    /** Did not finish. (2025 marks DNF in the lap times instead: `time: "DNF"`.) */
    dnf?: boolean;
}

export type Race = {
    /** Race name; missing in older years, where the distance alone is the heading. */
    title?: string;
    /** Total distance in meters; `0` when the race has no fixed distance. */
    distance: number;
    /** Number of laps; the results table shows one column per lap when there is more than one. */
    laps: number;
    /** Lap length — in meters in most files, in kilometres in 2022, 2023 and Borák 2024. Not used by the site. */
    lapDistance: number;
    results: Result[];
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
