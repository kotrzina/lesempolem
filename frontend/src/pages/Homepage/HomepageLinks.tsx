import {FC} from "react";
import {Button} from "react-bootstrap";
import {Link} from "react-router-dom";
import {resultsPath, routes} from "../../routes";
import {edition} from "../../config/edition";
import {formatRaceDate} from "../../utils/date";

type Props = {
    /** `mobile`: a row of large buttons (below lg); `desktop`: the big button + text links over the picture (lg+). */
    layout: 'mobile' | 'desktop';
};

/** A link below the primary button: internal (`to`) or external (`href`, opens in a new tab). */
type SecondaryLink = {key: string; label: string} & ({to: string} | {href: string});

/**
 * The homepage call-to-action links, shared by the mobile and the desktop layout. Pre-race the primary button
 * promotes the registration and the previous results are a secondary link; post-race it promotes the results
 * of the edition that just finished. Photo albums are always listed.
 */
export const HomepageLinks: FC<Props> = ({layout}) => {
    const date = formatRaceDate(edition.raceDate, 'short')
    const preRace = edition.phase === 'pre-race'

    const primary = preRace
        ? {to: routes.registration, mobileLabel: `Registrace ${date}`, bigLabel: 'REGISTRACE'}
        : {to: resultsPath(String(edition.year)), mobileLabel: `Výsledky ${date}`, bigLabel: 'VÝSLEDKY'}

    const secondary: SecondaryLink[] = [
        ...(preRace
            ? [{key: 'previous-results', to: resultsPath(edition.previousResultsSlug), label: `Výsledky ${edition.previousResultsSlug}`}]
            : []),
        ...edition.photoAlbums.map((album) => ({key: album.url, href: album.url, label: `Fotky od ${album.author}`})),
    ]

    // Internal links are styled as Bootstrap buttons (react-bootstrap's `as={Link}` does not type-check).
    if (layout === 'desktop') {
        return (
            <>
                <Link to={primary.to} className={'btn btn-success btn-lg btn-big mb-3'}>
                    {primary.bigLabel}<br/>
                    {date}
                </Link>
                {secondary.map((link) => 'to' in link
                    ? <Link key={link.key} to={link.to} className={'photo-link'}>{link.label} →</Link>
                    : (
                        <a key={link.key} href={link.href} target={'_blank'} rel={'noopener noreferrer'}
                           className={'photo-link'}>
                            {link.label} →
                        </a>
                    ))}
            </>
        )
    }

    return (
        <>
            <Link to={primary.to} className={'btn btn-success btn-lg'}>
                {primary.mobileLabel}
            </Link>
            {secondary.map((link) => 'to' in link
                ? <Link key={link.key} to={link.to} className={'btn btn-success btn-lg'}>{link.label}</Link>
                : (
                    <Button key={link.key} variant={'success'} size={'lg'} href={link.href} target={'_blank'}
                            rel={'noopener noreferrer'}>
                        {link.label}
                    </Button>
                ))}
        </>
    )
}
