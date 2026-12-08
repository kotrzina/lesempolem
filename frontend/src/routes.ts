/** Paths of all pages. URLs are kept as they were on the old site (Czech names with `.html`). */
export const routes = {
    homepage: '/',
    registration: '/registrace.html',
    info: '/informace.html',
    results: '/vysledky.html',
    video: '/video.html',
    track: '/trat.html',
    contacts: '/kontakty.html',
    rules: '/podminky.html',
} as const

/** Path of the results page of one edition, e.g. `resultsPath('2013')` → `/vysledky-2013.html`. */
export function resultsPath(slug: string): string {
    return `/vysledky-${slug}.html`
}
