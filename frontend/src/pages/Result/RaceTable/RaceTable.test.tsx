import {render, screen, within} from "@testing-library/react";
import {RaceTable} from "./RaceTable";
import results2021 from "../../../data/results/2021.json";

describe("RaceTable", () => {
    test("renders the 2021 ultramarathon as before", () => {
        const race = results2021.races[0];
        if (!race) {
            throw new Error("2021 has no races");
        }
        render(<RaceTable race={race}/>);

        expect(screen.getByRole("heading", {level: 2})).toHaveTextContent("MČR ultramaraton - 63 km");
        const [header, ...rows] = within(screen.getByRole("table")).getAllByRole("row");
        expect(within(header!).getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
            "Poř.", "S. číslo", "Jméno", "Kategorie", "10,5 km", "21 km", "31,5 km", "42 km", "52,5 km", "63 km",
        ]);
        expect(rows).toHaveLength(race.results.length);
        expect(within(rows[0]!).getAllByRole("cell").map((td) => td.textContent)).toEqual([
            "1", "1", "Daniel Orálek", "(50-54)",
            "00:50:34 [3]", "01:38:55 [1]", "02:27:13 [1]", "03:19:03 [1]", "04:19:45 [1]", "05:30:58 [1]",
        ]);
        // Disqualified runners: DNF in the first lap column, the rest of the row empty but present.
        const last = within(rows[rows.length - 1]!).getAllByRole("cell").map((td) => td.textContent);
        expect(last.slice(4)).toEqual(["DNF", "", "", "", "", ""]);
    });
});
