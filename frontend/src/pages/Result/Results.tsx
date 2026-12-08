import {FC, useEffect, useState} from "react";
import {Alert, Button, Col, Row, Spinner} from "react-bootstrap";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCamera} from "@fortawesome/free-solid-svg-icons";
import {RaceTable} from "./RaceTable/RaceTable";
import './Results.css'
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {Break} from "../../components/Break/Break";
import type {ResultsEdition} from "../../data/results";
import type {ResultsFile} from "../../types/results";

type Props = {
    edition: ResultsEdition;
}

/** Loaded data of one edition; `slug` says which edition it belongs to. */
type LoadState =
    | {slug: string; status: 'loaded'; competition: ResultsFile}
    | {slug: string; status: 'error'}

export const Results: FC<Props> = (props) => {

    const {slug, label, load} = props.edition
    const [, setTitle] = useDocumentTitle("Výsledky závodu");

    const [state, setState] = useState<LoadState | null>(null)

    useEffect(() => {
        setTitle("Výsledky závodu v roce " + slug)
        // Ignore a response that arrives after the edition changed (or the page was left).
        let ignore = false
        load()
            .then((competition) => {
                if (!ignore) {
                    setState({slug, status: 'loaded', competition})
                }
            })
            .catch((err: unknown) => {
                console.error(err)
                if (!ignore) {
                    setState({slug, status: 'error'})
                }
            })
        return () => {
            ignore = true
        }
    }, [slug, load, setTitle])

    // Data of a previous edition is never shown: until the current one has loaded we are loading.
    const current = state?.slug === slug ? state : null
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
