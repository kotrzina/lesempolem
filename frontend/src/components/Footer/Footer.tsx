import './Footer.css'
import {Container, Row} from "react-bootstrap";
import AutoservisSkoumalImage from './sponsorImages/ruda_skoumal.png'
import TridoImage from './sponsorImages/trido.png'
import KolaNovakImage from './sponsorImages/kola_novak.png'
import KotrzinaImage from './sponsorImages/kotrzina-logo.png'
import DobryDost from './sponsorImages/dobrydost.webp'
import LesyCrImage from './sponsorImages/lesy_cr.jpg'
import TopPolepImage from './sponsorImages/top_polep.png'
import {FC} from "react";

export const Footer: FC = () => (
    <div id={'sponsors'}>
        <Container>
            <Row md={12} className={'list'}>
                <Sponsor
                    name={'Lesy České republiky, s. p.'}
                    link={'https://lesycr.cz/'}
                    image={LesyCrImage}
                />
                <Sponsor
                    name={'Dobrý Dost - Poctivý Jerky z Krasu'}
                    link={'https://www.dobrydost.cz/'}
                    image={DobryDost}
                />
                <Sponsor
                    name={'Kola Novák - vše pro cyklistiku a outdoor'}
                    link={'https://kolanovak.cz/'}
                    image={KolaNovakImage}
                />
                <Sponsor
                    name={'Autoservis Blansko, Rudolf Skoumal'}
                    link={'tel:+420728829500'}
                    image={AutoservisSkoumalImage}
                />
                <Sponsor
                    name={'Trido - Profesionální garážová vrata'}
                    link={'https://www.trido.cz/'}
                    image={TridoImage}
                />
                <Sponsor
                    name={'Top Polep - Reklamní polepy, tisk a světelná reklama'}
                    link={'https://www.top-polep.cz/'}
                    image={TopPolepImage}
                />
                {/* No website is known for Kotržina, so the logo is shown without a link. */}
                <Sponsor
                    name={'Společenství přátel Kotržiny'}
                    image={KotrzinaImage}
                />
            </Row>
        </Container>
    </div>
);

interface SponsorProps {
    name: string;
    /** Sponsor website (opens in a new tab); without it the logo is not a link. */
    link?: string;
    image: string;
}

export const Sponsor: FC<SponsorProps> = (props) => {
    const logo = <img src={props.image} alt={props.name}/>
    if (!props.link) {
        return <span className={'sponsor'}>{logo}</span>
    }

    return (
        <a className={'sponsor'} rel="noopener noreferrer" target={'_blank'} href={props.link}>
            {logo}
        </a>
    )
};
