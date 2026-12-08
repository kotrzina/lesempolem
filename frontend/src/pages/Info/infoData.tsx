import {ReactNode} from "react";
import {Link} from "react-router-dom";
import {routes} from "../../routes";
import {edition} from "../../config/edition";
import {formatRaceDate} from "../../utils/date";
import type {RaceInfo, RegistrationInfo} from "./CategoryTable/CategoryTable";
import type {Fee} from "./StartingFee/StartingFee";

/** Items of the "Propozice" list. */
export const rules: ReactNode[] = [
    "Název: LESEMPOLEM",
    `Datum: ${formatRaceDate(edition.raceDate, 'short')}`,
    "Čas startu: 07:00 a 11:00",
    "Prezence min. 15 minut před startem závodu",
    "Místo startu: Víceúčelová budova kulturního domu ve Veselici",
    "Pro zařazení do kategorie je rozhodující rok narození.",
    <span key="obl">
        Maraton je zařazen do{' '}
        <a target="_blank" rel="noopener noreferrer" href="https://www.oblblansko.cz/index.php?page=terminovka">
            Okresní běžecké ligy Blansko
        </a>
    </span>,
];

/** Items of the "Popis tratě" list. */
export const track: ReactNode[] = [
    "Kolo 14 km",
    "Trať vede převážně po polních a lesních cestách (90 %) a pouze 10 % po asfaltových cestách",
    <Link key="track-detail" to={routes.track} className={'text-success'}>
        Detailní informace o trati včetně videa
    </Link>,
];

export const registration: RegistrationInfo = {
    timetable: [
        {day: "pá", from: "18:00", to: "20:00"},
        {day: "so", from: "06:00", to: "10:45"},
    ],
    note: "Prezence min. 15 min před startem závodu",
};

export const races: RaceInfo[] = [
    {
        name: "Ultramaraton",
        start: "07:00",
        distance: "84 km",
        categories: [
            {name: "Muži do 39 let", gender: "m"},
            {name: "Muži 40–59 let", gender: "m"},
            {name: "Muži nad 60 let", gender: "m"},
            {name: "Ženy do 39 let", gender: "f"},
            {name: "Ženy 40–59 let", gender: "f"},
            {name: "Ženy nad 60 let", gender: "f"},
        ],
    },
    {
        name: "Maraton (OBL)",
        start: "11:00",
        distance: "42 km",
        categories: [
            {name: "Muži", gender: "m"},
            {name: "Ženy", gender: "f"},
        ],
    },
    {
        name: "Kolo",
        start: "11:00",
        distance: "14 km",
        categories: [
            {name: "Muži", gender: "m"},
            {name: "Ženy", gender: "f"},
        ],
    },
];

export const startingFee: Fee[] = [
    {name: "Ultramaraton", price: 1000, note: "Pro členy ČAU sleva 200 Kč"},
    {name: "Maraton", price: 500},
    {name: "Kolo", price: 200},
];
