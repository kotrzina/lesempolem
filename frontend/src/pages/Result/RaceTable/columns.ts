import type {ReactNode} from "react";
import type {Race, Result} from "../../../types/results";

/** One column of the results table: its header and how to render a result in it. */
export interface Column {
    key: string;
    header: ReactNode;
    cell(result: Result, index: number): ReactNode;
    className?: string;
}

/** Distance label: `1 350 m` below 2 km, `10,5 km` (Czech decimal comma) from 2 km up. */
export function formatDistance(meters: number): string {
    if (meters < 2000) {
        const km = Math.floor(meters / 1000);
        return (km > 0 ? `${km} ` : "") + `${meters - km * 1000} m`;
    }
    return formatKm(meters / 1000);
}

/** Heading of a race table: title and distance, either of them alone when the other is missing. */
export function raceHeading(race: Race): string {
    if (race.title && race.distance <= 0) {
        return race.title;
    }
    return race.title ? `${race.title} - ${formatDistance(race.distance)}` : formatDistance(race.distance);
}

function formatKm(km: number): string {
    return `${String(km).replace(".", ",")} km`;
}

/** Text of an optional value; missing, `null` and `""` render as an empty cell. */
function text(value: string | number | null | undefined): string {
    return value ? String(value) : "";
}

/** A disqualified runner shows `DNF` in the first time column and nothing in the others. */
function disqualified(result: Result): boolean {
    return result.dnf === true;
}

/**
 * Columns of the results table of one race. Optional columns (category, category place, club, discipline) are
 * shown when at least one result of the race has the value. A single-lap race has a time column (plus the gap to
 * the winner unless the race has disciplines); a multi-lap race has one column per lap with the cumulative time
 * and the position after that lap.
 */
export function buildColumns(race: Race): Column[] {
    const has = (field: "category" | "category_place" | "club" | "discipline") =>
        race.results.some((r) => r[field] !== undefined && r[field] !== null);

    const columns: Column[] = [
        {key: "place", header: "Poř.", cell: (r) => text(r.place)},
        {key: "sn", header: "S. číslo", cell: (r) => r.sn},
        {key: "name", header: "Jméno", cell: (r) => r.name},
    ];
    if (has("category")) {
        columns.push({key: "category", header: "Kategorie", cell: (r) => text(r.category)});
    }
    if (has("category_place")) {
        columns.push({key: "category_place", header: "Poř. kat.", cell: (r) => text(r.category_place)});
    }
    if (has("club")) {
        columns.push({key: "club", header: "Klub", cell: (r) => text(r.club)});
    }
    const discipline = has("discipline");
    if (discipline) {
        columns.push({key: "discipline", header: "Disciplína", cell: (r) => text(r.discipline)});
    }

    if (race.laps <= 1) {
        columns.push({key: "time", header: "Čas", cell: (r) => (disqualified(r) ? "DNF" : text(r.laps[0]?.time))});
        if (!discipline) {
            columns.push({key: "diff", header: "Ztráta", cell: (r) => (disqualified(r) ? "" : text(r.laps[0]?.diff))});
        }
        return columns;
    }

    for (let i = 0; i < race.laps; i++) {
        columns.push({
            key: `lap-${i + 1}`,
            header: formatKm((race.distance / race.laps) * (i + 1) / 1000),
            cell: (r) => {
                if (disqualified(r)) {
                    return i === 0 ? "DNF" : "";
                }
                // A row with fewer laps than the race still gets a (empty) cell for every lap.
                const lap = r.laps[i];
                if (!lap?.time) {
                    return "";
                }
                return lap.position ? `${lap.time} [${lap.position}]` : lap.time;
            },
        });
    }
    return columns;
}
