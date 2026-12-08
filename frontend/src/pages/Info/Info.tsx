import {Button, Col, Row} from "react-bootstrap";
import {CategoryTable} from "./CategoryTable/CategoryTable";
import {List} from "./List/List";
import {useNavigate} from "react-router-dom";
import {routes} from "../../routes";
import './Info.css'
import {StartingFee} from "./StartingFee/StartingFee";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {FC} from "react";
import {races, registration, rules, startingFee, track} from "./infoData";

export const Info: FC = () => {

    useDocumentTitle("Informace")

    const navigate = useNavigate();

    function goto(add: string) {
        navigate(add)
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

            {/* pb-4 + mb-3 = 40 px gap above the footer. */}
            <Row className={'pb-4 mb-3'}>
                <Col sm={12} md={6}>
                    <h2>Kategorie a harmonogram</h2>
                    <CategoryTable registration={registration} races={races}/>
                    <StartingFee fees={startingFee}/>
                </Col>

                <Col sm={12} md={6}>
                    <List header={'Propozice'} items={rules}/>

                    <List header={'Popis tratě'} items={track}/>
                    <Button
                        onClick={() => goto(routes.registration)}
                        id={'registration-button'}
                        variant={'success'}
                    >
                        Chci se zaregistrovat
                    </Button>
                </Col>
            </Row>
        </>
    );
};
