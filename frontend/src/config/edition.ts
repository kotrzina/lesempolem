/**
 * The current edition of the race: the single source of the race date, the homepage phase and the links to the
 * last finished edition. Change this file (and only this file) when switching to a new year.
 */

export type EditionPhase = 'pre-race' | 'post-race'

export interface PhotoAlbum { author: string; url: string }

export interface Edition {
    /** Year of the upcoming (or just finished) edition. */
    year: number
    /** Race day, ISO date YYYY-MM-DD (Europe/Prague). */
    raceDate: string
    /** pre-race = homepage promotes registration; post-race = homepage promotes results + photos of `year`. */
    phase: EditionPhase
    /** Results slug shown on the homepage as secondary link in pre-race (last finished edition). */
    previousResultsSlug: string
    /** Photo albums of the last finished edition (homepage links). */
    photoAlbums: PhotoAlbum[]
}

export const edition: Edition = {
    year: 2026,
    raceDate: '2026-05-16',
    phase: 'post-race',
    previousResultsSlug: '2025',
    photoAlbums: [{author: 'Dan Orálek', url: 'https://www.rajce.idnes.cz/dao/album/lesempolem-2026'}],
}
