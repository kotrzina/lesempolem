#!/usr/bin/env node
// normalize-sn.mjs — one-off normalisation of the starting numbers in the results files (not bundled into the site).
//
// The timing exports wrote the starting number (`sn`) as a JSON number in some years and as a string in others
// (2015, 2016, 2018, 2022 and 2023 even mix both, because children's numbers look like "D12"). The site types `sn`
// as a string (`src/types/results.ts`), so this script rewrites every numeric `"sn": 123` into `"sn": "123"`.
//
// It edits the text instead of re-serialising the JSON, so the formatting of the files stays untouched and
// `git diff` shows only the `sn` lines. Running it again is a no-op. Run it from the frontend/ directory on all
// files, or pass the files to rewrite:
//
//     node scripts/normalize-sn.mjs
//     node scripts/normalize-sn.mjs src/data/results/2027.json
//
// Check the result: `git diff --stat` and the type guard test in `src/data/results/results.test.ts`.

import fs from "node:fs"
import path from "node:path"

const RESULTS_DIR = "src/data/results"

const files = process.argv.length > 2
    ? process.argv.slice(2)
    : fs.readdirSync(RESULTS_DIR).filter((f) => f.endsWith(".json")).toSorted().map((f) => path.join(RESULTS_DIR, f))

/** JSON with every `sn` as a string: equal for the file before and after a correct rewrite. */
function stringify(data) {
    return JSON.stringify(data, (key, value) => (key === "sn" ? String(value) : value))
}

for (const file of files) {
    const before = fs.readFileSync(file, "utf8")
    let count = 0
    const after = before.replace(/("sn"\s*:\s*)(-?\d+)(?=\s*[,}\n])/g, (_match, prefix, number) => {
        count++
        return `${prefix}"${number}"`
    })

    // Safety net: the rewrite must not change anything but the type of `sn`.
    if (stringify(JSON.parse(before)) !== stringify(JSON.parse(after))) {
        console.error(`${file}: the rewrite changed more than sn, file left as it was`)
        process.exitCode = 1
        continue
    }

    if (count > 0) {
        fs.writeFileSync(file, after, "utf8")
    }
    console.log(`${file}: ${count} sn rewritten`)
}
