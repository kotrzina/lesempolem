import type {ResultsFile} from '../../types/results'

/**
 * Typed view of a loaded results JSON module. The parameter type makes TypeScript check every file's inferred JSON
 * type against `ResultsFile` at compile time; `results.test.ts` checks the details the types cannot express.
 */
function asResultsFile(module: {default: ResultsFile}): ResultsFile {
    return module.default
}

/** One edition with published results. */
export interface ResultsEdition {
    /** URL slug: the page is `resultsPath(slug)`, the data is `./<slug>.json`. */
    slug: string
    /** Button text in the results list and the heading while the data is loading. */
    label: string
    /** Loads the results data (a separate chunk per edition). */
    load: () => Promise<ResultsFile>
}

/** All editions with results, newest first (order of the buttons on the results page). */
export const resultsEditions: ResultsEdition[] = [
    {slug: '2026', label: '2026', load: () => import('./2026.json').then(asResultsFile)},
    {slug: '2025', label: '2025', load: () => import('./2025.json').then(asResultsFile)},
    {slug: '2024-borak', label: 'Borák 2024', load: () => import('./2024-borak.json').then(asResultsFile)},
    {slug: '2024', label: '2024', load: () => import('./2024.json').then(asResultsFile)},
    {slug: '2023', label: '2023', load: () => import('./2023.json').then(asResultsFile)},
    {slug: '2022', label: '2022', load: () => import('./2022.json').then(asResultsFile)},
    {slug: '2021', label: '2021', load: () => import('./2021.json').then(asResultsFile)},
    {slug: '2019', label: '2019', load: () => import('./2019.json').then(asResultsFile)},
    {slug: '2018', label: '2018', load: () => import('./2018.json').then(asResultsFile)},
    {slug: '2017', label: '2017', load: () => import('./2017.json').then(asResultsFile)},
    {slug: '2016', label: '2016', load: () => import('./2016.json').then(asResultsFile)},
    {slug: '2015', label: '2015', load: () => import('./2015.json').then(asResultsFile)},
    {slug: '2014', label: '2014', load: () => import('./2014.json').then(asResultsFile)},
    {slug: '2013', label: '2013', load: () => import('./2013.json').then(asResultsFile)},
]

/** Edition with the given slug, `undefined` for an unknown slug. */
export function findResultsEdition(slug: string): ResultsEdition | undefined {
    return resultsEditions.find((e) => e.slug === slug)
}
