import type {Race, Result} from "../../../types/results";
import {buildColumns, formatDistance, raceHeading} from "./columns";

function race(overrides: Partial<Race>, results: Result[]): Race {
    return {title: "Závod", distance: 14000, laps: 1, lapDistance: 14000, results, ...overrides};
}

/** Header texts and the rendered rows of a race, as plain strings. */
function table(r: Race): {headers: unknown[]; rows: unknown[][]} {
    const columns = buildColumns(r);
    return {
        headers: columns.map((c) => c.header),
        rows: r.results.map((result, i) => columns.map((c) => c.cell(result, i))),
    };
}

describe("buildColumns", () => {
    test("plain single-lap race with categories and clubs", () => {
        const r = race({}, [
            {place: 1, category_place: 1, sn: "115", name: "Grün Vojtěch", club: "Salomon", category: "M",
                laps: [{lap: 1, time: "01:19:45", diff: "", position: 1}]},
            {place: 2, category_place: 1, sn: "7", name: "Nová Jana", club: "", category: "Z",
                laps: [{lap: 1, time: "01:25:00", diff: "+ 5m 15s", position: 2}]},
            {place: null, category_place: null, sn: "9", name: "Kos Petr", club: "Brno", category: "M", dnf: true, laps: []},
        ]);
        expect(table(r)).toEqual({
            headers: ["Poř.", "S. číslo", "Jméno", "Kategorie", "Poř. kat.", "Klub", "Čas", "Ztráta"],
            rows: [
                ["1", "115", "Grün Vojtěch", "M", "1", "Salomon", "01:19:45", ""],
                ["2", "7", "Nová Jana", "Z", "1", "", "01:25:00", "+ 5m 15s"],
                ["", "9", "Kos Petr", "M", "", "Brno", "DNF", ""],
            ],
        });
    });

    test("race with disciplines has a discipline column and no gap column", () => {
        const r = race({title: "Čárkaři", distance: 0, lapDistance: 0}, [
            {place: 1, sn: "301", name: "Pepa", club: "Veselice", discipline: "Maraton", laps: [{lap: 1, time: "04:10:00"}]},
            {place: 2, sn: "302", name: "Jarda", club: "Veselice", discipline: "Kolo", laps: [{lap: 1, time: "01:10:00"}]},
        ]);
        expect(table(r)).toEqual({
            headers: ["Poř.", "S. číslo", "Jméno", "Klub", "Disciplína", "Čas"],
            rows: [
                ["1", "301", "Pepa", "Veselice", "Maraton", "04:10:00"],
                ["2", "302", "Jarda", "Veselice", "Kolo", "01:10:00"],
            ],
        });
    });

    test("multi-lap race has one column per lap and rows of equal length", () => {
        const r = race({title: "Ultramaraton", distance: 31500, laps: 3, lapDistance: 10500}, [
            {place: 1, sn: "1", name: "Orálek Daniel", category: "(50-54)", laps: [
                {lap: 1, time: "00:50:34", position: 3},
                {lap: 2, time: "01:38:55", position: 1},
                {lap: 3, time: "02:27:13", position: 1},
            ]},
            {place: 2, sn: "58", name: "Šlégrová Marcela", category: "Z", laps: [
                {lap: 1, time: ""},
                {lap: 2, time: "02:00:00", position: null},
            ]},
            {place: null, sn: "3", name: "Kos Petr", category: "M", dnf: true, laps: []},
        ]);
        expect(table(r)).toEqual({
            headers: ["Poř.", "S. číslo", "Jméno", "Kategorie", "10,5 km", "21 km", "31,5 km"],
            rows: [
                ["1", "1", "Orálek Daniel", "(50-54)", "00:50:34 [3]", "01:38:55 [1]", "02:27:13 [1]"],
                ["2", "58", "Šlégrová Marcela", "Z", "", "02:00:00", ""],
                ["", "3", "Kos Petr", "M", "DNF", "", ""],
            ],
        });
    });

    test("race without categories and clubs has only the basic columns", () => {
        const r = race({title: undefined, distance: 10000, lapDistance: 10000}, [
            {place: 1, sn: "12", name: "Novák Jan", laps: [{lap: 1, time: "00:40:00", diff: "", position: 1}]},
            {place: 2, sn: "13", name: "Malý Petr", laps: [{lap: 1, time: "00:41:00", diff: "+ 1m", position: 2}]},
        ]);
        expect(table(r).headers).toEqual(["Poř.", "S. číslo", "Jméno", "Čas", "Ztráta"]);
    });

    test("optional columns look at every result, not only the first one", () => {
        const r = race({}, [
            {place: 1, sn: "1", name: "Bez kategorie", laps: [{lap: 1, time: "00:40:00"}]},
            {place: 2, sn: "2", name: "S kategorií", category: "M", club: "Brno", laps: [{lap: 1, time: "00:41:00"}]},
        ]);
        const {headers, rows} = table(r);
        expect(headers).toEqual(["Poř.", "S. číslo", "Jméno", "Kategorie", "Klub", "Čas", "Ztráta"]);
        expect(rows[0]).toEqual(["1", "1", "Bez kategorie", "", "", "00:40:00", ""]);
    });
});

describe("race heading", () => {
    test("formatDistance", () => {
        expect(formatDistance(200)).toBe("200 m");
        expect(formatDistance(1350)).toBe("1 350 m");
        expect(formatDistance(5150)).toBe("5,15 km");
        expect(formatDistance(84000)).toBe("84 km");
    });

    test("title and distance, either alone", () => {
        expect(raceHeading(race({title: "Maraton", distance: 42000}, []))).toBe("Maraton - 42 km");
        expect(raceHeading(race({title: undefined, distance: 10500}, []))).toBe("10,5 km");
        expect(raceHeading(race({title: "Čárkaři", distance: 0}, []))).toBe("Čárkaři");
    });
});
