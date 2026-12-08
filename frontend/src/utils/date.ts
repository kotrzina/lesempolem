/** No-break space: keeps "18. 5. 2013" on one line. */
const NBSP = ' '

/** Czech month names in the genitive ("18. května 2013"), January first. */
const MONTHS_GENITIVE = [
    'ledna', 'února', 'března', 'dubna', 'května', 'června',
    'července', 'srpna', 'září', 'října', 'listopadu', 'prosince',
] as const

export type DateFormat = 'short' | 'long'

/**
 * Formats an ISO date `YYYY-MM-DD` the Czech way: `short` → `18. 5. 2013`, `long` → `18. května 2013`, with
 * no-break spaces. The string is split instead of parsed with `new Date()`, which would read it as UTC midnight and
 * could shift the day in other time zones.
 */
export function formatRaceDate(isoDate: string, format: DateFormat): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
    if (!match) {
        throw new Error(`invalid ISO date: ${isoDate}`)
    }
    const [, year, month, day] = match
    const monthNumber = Number(month)
    if (monthNumber < 1 || monthNumber > 12) {
        throw new Error(`invalid month in ISO date: ${isoDate}`)
    }
    const dayNumber = Number(day)
    const monthText = format === 'short' ? String(monthNumber) : MONTHS_GENITIVE[monthNumber - 1]

    return `${dayNumber}.${NBSP}${monthText}${format === 'short' ? '.' : ''}${NBSP}${year}`
}
