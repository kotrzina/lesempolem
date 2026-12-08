import {Button, Col, Row} from "react-bootstrap";
import {CategoryTable} from "./CategoryTable/CategoryTable";
import {List} from "./List/List";
import {useNavigate} from "react-router-dom";
import {routes} from "../../routes";
import {edition} from "../../config/edition";
import {formatRaceDate} from "../../utils/date";
import './Info.css'
import {StartingFee} from "./StartingFee/StartingFee";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {Break} from "../../components/Break/Break";
import {FC} from "react";
import {renderToString} from "react-dom/server";

const rules = [
    "Název: LESEMPOLEM",
    `Datum: ${formatRaceDate(edition.raceDate, 'short')}`,
    "Čas startu: 07:00 a 11:00",
    "Prezence min. 15 minut před startem závodu",
    "Místo startu: Víceúčelová budova kulturního domu ve Veselici",
    "Pro zařazení do kategorie je rozhodující rok narození.",
    "Maraton je zařazen do <a target=\"_blank\" href=\"https://www.oblblansko.cz/index.php?page=terminovka\">Okresní běžecké ligy Blansko</a>"
];

const track = [
    "Kolo 14 km",
    "Trať vede převážně po polních a lesních cestách (90 %) a pouze 10 % po asfaltových cestách"
];

const registration = {
    timetable: [
        { day: "pá", from: "18:00", to: "20:00" },
        { day: "so", from: "06:00", to: "10:45" }
    ],
    note: "Prezence min. 15 min před startem závodu"
};

const races = [
    {
        name: "Ultramaraton",
        start: "07:00",
        distance: "84 km",
        categories: [
            { name: "Muži do 39 let", gender: "m" },
            { name: "Muži 40–59 let", gender: "m" },
            { name: "Muži nad 60 let", gender: "m" },
            { name: "Ženy do 39 let", gender: "f" },
            { name: "Ženy 40–59 let", gender: "f" },
            { name: "Ženy nad 60 let", gender: "f" }
        ]
    },
    {
        name: "Maraton (OBL)",
        start: "11:00",
        distance: "42 km",
        categories: [
            { name: "Muži", gender: "m" },
            { name: "Ženy", gender: "f" }
        ]
    },
    {
        name: "Kolo",
        start: "11:00",
        distance: "14 km",
        categories: [
            { name: "Muži", gender: "m" },
            { name: "Ženy", gender: "f" }
        ]
    }
];

const startingFee = [
    { name: "Ultramaraton", price: 1000, note: "Pro členy ČAU sleva 200 Kč" },
    { name: "Maraton", price: 500 },
    { name: "Kolo", price: 200 }
];

export const Info: FC = () => {

    useDocumentTitle("Informace")

    const navigate = useNavigate();

    function goto(add: string) {
        navigate(add)
    }

    function getRaceTrack(): string {
        return renderToString(
            <a onClick={() => goto(routes.track)} className={'text-success'}>
                Detailní informace o trati včetně videa
            </a>
        )
    }

    return (
        <>
            <Row>
                <Col md={12}>
                    <h1>Informace pro účastníky</h1>
                    <p>Nejen vytrvalostní běžce, ale i všechny ty, kdo milují pohyb v přírodě, zveme na další ročník mezi běžci oblíbený ultra podnik navazující na tradiční Loštický „Borák“.</p>
                    <p>Jako každý rok bude v místě průběhu do dalšího kola a v cíli bude připraveno bohaté občerstvení dodané pořadateli (voda, čaj, iontový nápoj, sůl, Coca-Cola, ovoce) + stoly určené pro možnost uložení vlastního občerstvení. Mimo standardní servis na vás za Sloupečníkem čeká legendární občerstvovačka, kde zakladatel Boráku podává kromě povzbuzení i tradiční rum.</p>
                    <p>V cíli nebude chybět oblíbená tradiční Loštická pomazánka, poctivá domácí polévka i vegetariánské dobroty. Každý, kdo závod dokončí, dostane medaili a památeční startovní číslo. Na nejrychlejšího ultramaratonce čeká v hasičce putovní pohár.</p>
                    <p>Pro příchozí diváky bude připraven kulturní program – loutkové divadlo „O kohoutkovi a slepičce“ a nafukovací hrad pro děti, výčep a občerstvení. Napínavé doprovodné dětské běhy proběhnou v kategoriích dle vzrůstu, vyspělosti a počtu příchozích.</p>
                    <p>Prezence a zázemí závodu bude tradičně v kulturním domě (Informační centrum ve Veselici) v těsné blízkosti startu a cíle. Parkování bude zajištěno na parkovištích ve vzdálenosti 200&nbsp;m od prezentace. Z pátku na sobotu bude umožněno za symbolický poplatek přespání v kulturním domě ve vlastních spacácích.</p>
                    <p>Celá akce spočívá na dobrovolné práci pořadatelů – dobrovolníků ze spolku Kotržiny a partnerských organizací. Snad se i letos tak, jak v předešlých ročnících všechna vynaložená námaha a atmosféra příprav přenese až k vám, účastníkům a návštěvníkům tohoto závodu. Těšíme se na vás!</p>
                    <p>Konání akce umožnil podnik Lesy České republiky, s.&nbsp;p. Závod se koná na území, které spravuje státní podnik Lesy České republiky – jsou to i Vaše lesy, chovejme se tady ohleduplně.</p>
                </Col>
            </Row>

            <Row>
                <Col sm={12} md={6}>
                    <h2>Kategorie a harmonogram</h2>
                    <CategoryTable registration={registration} races={races}/>
                    <StartingFee fees={startingFee}/>
                </Col>

                <Col sm={12} md={6}>
                    <List header={'Propozice'} items={rules}/>

                    <List header={'Popis tratě'} items={[...track, getRaceTrack()]}/>
                    <Button
                        onClick={() => goto(routes.registration)}
                        id={'registration-button'}
                        variant={'success'}
                    >
                        Chci se zaregistrovat
                    </Button>
                </Col>
            </Row>
            <Break size={16}/>
        </>
    );
};
