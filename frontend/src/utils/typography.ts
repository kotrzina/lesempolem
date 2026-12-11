/** No-break space. */
const NBSP = ' '

/** A one-letter preposition or conjunction (v, s, k, z, o, u, a, i) followed by a space. */
const ONE_LETTER = /(^|[\s („])([vskzouaiVSKZOUAI]) /g

/** A number followed by a space and a unit. */
const NUMBER_UNIT = /(\d) (km|kilometr\p{L}*|m|hodin\p{L}*|Kč)(?=$|[^\p{L}])/gu

/**
 * Applies Czech typography rules to plain text: binds one-letter prepositions and conjunctions to the following word
 * and numbers to their units with a no-break space, so a line never ends with "v" or starts with "km".
 */
export function czechNbsp(text: string): string {
    // Twice: in "a k rybníku" the first pass consumes the space before "k", so "k" is matched only by the second one.
    return text
        .replace(ONE_LETTER, `$1$2${NBSP}`)
        .replace(ONE_LETTER, `$1$2${NBSP}`)
        .replace(NUMBER_UNIT, `$1${NBSP}$2`)
}
