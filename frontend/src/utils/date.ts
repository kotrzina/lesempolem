/** No-break space: keeps "18. 5. 2013" on one line. */
const NBSP = ' '

/** Czech month names in the genitive ("18. května 2013"), January first. */
const MONTHS_GENITIVE = [
    'ledna', 'února', 'března', 'dubna', 'května', 'června',
    'července', 'srpna', 'září', 'října', 'listopadu', 'prosince',
] as const

/** Czech weekday names, Sunday first (the order of `Date.getUTCDay`). */
const WEEKDAYS = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'] as const

export type DateFormat = 'short' | 'long' | 'dayMonth' | 'weekday'

/**
 * Formats an ISO date `YYYY-MM-DD` the Czech way: `short` → `18. 5. 2013`, `long` → `18. května 2013`,
 * `dayMonth` → `18. května`, `weekday` → `sobota 18. května 2013`, with no-break spaces inside the date. The string
 * is split instead of parsed with `new Date()`, which would read it as UTC midnight and could shift the day in other
 * time zones; the weekday comes from `Date.UTC`, which has no time zone to shift.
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

    if (format === 'short') {
        return `${dayNumber}.${NBSP}${monthText}.${NBSP}${year}`
    }
    const dayMonth = `${dayNumber}.${NBSP}${monthText}`
    if (format === 'dayMonth') {
        return dayMonth
    }
    const long = `${dayMonth}${NBSP}${year}`
    if (format === 'long') {
        return long
    }
    const weekday = WEEKDAYS[new Date(Date.UTC(Number(year), monthNumber - 1, dayNumber)).getUTCDay()]
    return `${weekday} ${long}`
}
