import {FC, useEffect, useState} from "react";
import {Alert, Button, Col, Row, Spinner} from "react-bootstrap";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCamera} from "@fortawesome/free-solid-svg-icons";
import {RaceTable} from "./RaceTable/RaceTable";
import './Results.css'
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {Break} from "../../components/Break/Break";
import {resultsLabel} from "../ResultList/ResultList";

type Props = {
    year: string;
}

export type Lap = {
    lap: number;
    time: string;
    diff: string;
    position?: number;
    lapTime?: string;
}

export type Result = {
    place?: number;
    category_place?: number;
    sn: string; // starting number
    name: string;
    club?: string;
    category?: string;
    discipline?: string;
    laps: Lap[];
    dnf?: boolean;
    dns?: boolean;
}

export type Race = {
    title: string;
    distance: number; // in meters
    laps: number;
    lapDistance: number;
    results: Result[]
}

export type PhotoAlbum = {
    author: string;
    url: string;
}

type Competition = {
    title: string;
    year: number;
    races: Race[];
    photoAlbums?: PhotoAlbum[];
}

/** Loaded data of one results year; `year` says which year it belongs to. */
type LoadState =
    | {year: string; status: 'loaded'; competition: Competition}
    | {year: string; status: 'error'}

export const Results: FC<Props> = (props) => {

    const label = resultsLabel(props.year)
    const [, setTitle] = useDocumentTitle("Výsledky závodu");

    const [state, setState] = useState<LoadState | null>(null)

    useEffect(() => {
        setTitle("Výsledky závodu v roce " + props.year)
        // Ignore a response that arrives after the year changed (or the page was left).
        let ignore = false
        // Template literal (not string concatenation) so Vite emits one chunk per results/*.json file.
        import(`./results/${props.year}.json`)
            .then((data: {default: Competition}) => {
                if (!ignore) {
                    setState({year: props.year, status: 'loaded', competition: data.default})
                }
            })
            .catch((err: unknown) => {
                console.error(err)
                if (!ignore) {
                    setState({year: props.year, status: 'error'})
                }
            })
        return () => {
            ignore = true
        }
    }, [props.year, setTitle])

    // Data of a previous year is never shown: until the current year has loaded we are loading.
    const current = state?.year === props.year ? state : null
    const competition = current?.status === 'loaded' ? current.competition : null
    const loading = current === null

    return (
        <>
            <Row id={'all-results'}>
                <Col sm={12}>
                    <h1>{competition?.title || `Výsledky ${label}`}</h1>
                </Col>

                {current?.status === 'error' && (
                    <Col sm={12}>
                        <Alert variant="danger">Výsledky se nepodařilo načíst.</Alert>
                    </Col>
                )}

                {competition?.photoAlbums && competition.photoAlbums.length > 0 && (
                    <Col sm={12}>
                        <div className={'d-flex flex-wrap gap-2 mb-3'}>
                            {competition.photoAlbums.map((album) => (
                                <Button
                                    key={album.url}
                                    variant={'success'}
                                    size={'lg'}
                                    href={album.url}
                                    target={'_blank'}
                                    rel={'noopener noreferrer'}>
                                    <FontAwesomeIcon icon={faCamera} className={'me-2'}/>
                                    {album.author}
                                </Button>
                            ))}
                        </div>
                    </Col>
                )}

                {loading && (
                    <Col sm={12} className={'center'}>
                        <Break size={16}/>
                        <Spinner animation="border" variant="success"/>
                        <Break size={16}/>
                    </Col>
                )}

                {competition?.races.map((race, raceIdx) => (
                    <RaceTable race={race} key={raceIdx}/>
                ))}
            </Row>
        </>
    );
};
