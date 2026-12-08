#!/usr/bin/env node
// update-results.mjs — one-off post-processing of a results file (not bundled into the site).
//
// The timing software exports the gap to the winner of every lap as a plain clock time ("0:12:05").
// This script rewrites the `diff` of every lap in the first three races of a results JSON file into
// the human-readable form the results table shows ("+ 12m 5s") and writes the file back in place,
// keeping the existing `}, {` formatting of the results files.
//
// Run it once on a freshly exported file, from the frontend/ directory:
//
//     node scripts/update-results.mjs src/pages/Result/results/2025.json
//
// Running it twice on the same file breaks the diffs (an already converted "+ 12m 5s" no longer parses
// as a time and becomes "+ "), so commit the original export first and check `git diff` afterwards.

import fs from "node:fs"

const filename = process.argv[2]
if (!filename) {
    console.error("Usage: node scripts/update-results.mjs <path to results JSON>")
    process.exit(1)
}

const f = fs.readFileSync(filename, 'utf8')
let c = JSON.parse(f)

function getTime(v) {
    const re = '(\\d{1,2}):(\\d{1,2}):(\\d{1,2})'
    const thisRegex = new RegExp(re);
    const matches = thisRegex.exec(v);
    if (matches) {
        return (parseInt(matches[1]) * 60 * 60) + (parseInt(matches[2]) * 60) + (parseInt(matches[3]));
    }

    return 0;
}

function makeBeautiful(v) {
    const r = getTime(v)

    const h = Math.floor(r / 60 / 60)
    const m = Math.floor((r - (h * 60 * 60)) / 60)
    const s = Math.floor(r - (h * 60 * 60) - (m * 60))

    let str = []
    if (h > 0) {
        str.push(h + "h")
    }
    if (m > 0) {
        str.push(m + "m")
    }
    if (s > 0) {
        str.push(s + "s")
    }

    return str.join(" ")
}

// The original script handled races 0, 1 and 2 explicitly (ultramarathon, marathon, one lap).
for (const race of c.races.slice(0, 3)) {
    race.results.forEach(result => {
        result.laps.forEach(lap => {
            lap.diff = "+ " + makeBeautiful(lap.diff)
        })
    })
}

const outputJson = JSON.stringify(c, null, 2).split('},{').join('}, {')
fs.writeFileSync(filename, outputJson, 'utf8')
