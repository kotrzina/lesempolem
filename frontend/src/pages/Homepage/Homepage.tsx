import {Button, Col, Row} from "react-bootstrap";
import {Link} from "react-router-dom";
import './Homepage.css';
import {resultsPath, routes} from "../../routes";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {FC} from "react";
import {edition} from "../../config/edition";
import {formatRaceDate} from "../../utils/date";

export const HomepagePage: FC = () => {

    useDocumentTitle('Běžecké závody ve Veselici')

    const date = formatRaceDate(edition.raceDate, 'short')
    const preRace = edition.phase === 'pre-race'

    // pre-race promotes the registration, post-race the results of the edition that just finished.
    const primary = preRace
        ? {to: routes.registration, mobileLabel: `Registrace ${date}`, bigLabel: 'REGISTRACE'}
        : {to: resultsPath(String(edition.year)), mobileLabel: `Výsledky ${date}`, bigLabel: 'VÝSLEDKY'}

    // In pre-race the results of the last finished edition are a secondary link.
    const previousResults = preRace
        ? {to: resultsPath(edition.previousResultsSlug), label: `Výsledky ${edition.previousResultsSlug}`}
        : null

    return (
        <>
            <Row className={'d-lg-none'}>
                <Col xs={12}>

                </Col>
                <Col xs={12}>
                    <h1 style={{padding: 0}}>Běžecké závody LESEMPOLEM</h1>

                    <p>
                        Lesempolem je jedinečný běžecký závod, který se každoročně koná v malebném prostředí obce
                        Veselice v Jihomoravském kraji. Trať závodu vede převážně lesními a polními cestami v okolí
                        rozhledny Podvrší, což nabízí nádherné výhledy a zážitek z běhu v přírodě. Závod je určen pro
                        široké spektrum běžců – od amatérů až po zkušené závodníky – a nabízí tři tratě: 14 km,
                        maraton (42 km) a ultramaraton (84 km). Díky různorodosti tratí si zde každý najde
                        výzvu odpovídající své kondici.
                        Maraton je součástí Okresní běžecké ligy Blansko.

                        Start a cíl se nachází ve sportovním areálu ve Veselici, kde na
                        běžce i jejich doprovod čeká bohatý program, občerstvení a přátelská atmosféra. Ať už jste
                        zkušený běžec, nebo si chcete užít pohyb v přírodě, Lesempolem je akcí, na kterou budete rádi
                        vzpomínat.

                        Pokud potřebujete další informace o nadcházejícím ročníku, sledujte naše oficiální stránky.
                        Těšíme se na vás na startovní čáře!
                    </p>
                </Col>
                <Col xs={12}>
                    <div className={'d-flex flex-wrap gap-2 mb-3'}>
                        <Link to={primary.to} className={'btn btn-success btn-lg'}>
                            {primary.mobileLabel}
                        </Link>
                        {previousResults && (
                            <Link to={previousResults.to} className={'btn btn-success btn-lg'}>
                                {previousResults.label}
                            </Link>
                        )}
                        {edition.photoAlbums.map((album) => (
                            <Button
                                key={album.url}
                                variant={'success'}
                                size={'lg'}
                                href={album.url}
                                target={'_blank'}
                                rel={'noopener noreferrer'}>
                                Fotky od {album.author}
                            </Button>
                        ))}
                    </div>
                </Col>
            </Row>

            <Row id={'bb'} className={'d-none d-sm-none d-md-none d-lg-block'}>
                {/* Internal links styled as Bootstrap buttons (react-bootstrap's `as={Link}` does not type-check). */}
                <Link to={primary.to} className={'btn btn-success btn-lg btn-big mb-3'}>
                    {primary.bigLabel}<br/>
                    {date}
                </Link>
                {previousResults && (
                    <Link to={previousResults.to} className={'photo-link'}>
                        {previousResults.label} →
                    </Link>
                )}
                {edition.photoAlbums.map((album) => (
                    <a
                        key={album.url}
                        href={album.url}
                        target={'_blank'}
                        rel={'noopener noreferrer'}
                        className={'photo-link'}>
                        Fotky od {album.author} →
                    </a>
                ))}
            </Row>
        </>
    );
}
