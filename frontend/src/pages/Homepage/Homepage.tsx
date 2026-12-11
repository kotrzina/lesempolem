import {Col, Row} from "react-bootstrap";
import './Homepage.css';
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {FC} from "react";
import {HomepageLinks} from "./HomepageLinks";
import {Link} from "react-router-dom";
import {routes} from "../../routes";
import {storyIntro, storyWhen} from "../Info/infoStory";

export const HomepagePage: FC = () => {

    useDocumentTitle('Běžecké závody ve Veselici')

    return (
        <>
            <Row className={'d-lg-none'}>
                <Col xs={12}>
                    <h1 className={'p-0'}>Běžecké závody LESEMPOLEM</h1>
                    <p className={'lead'}>{storyWhen()}</p>
                    {storyIntro.map((text) => <p key={text}>{text}</p>)}
                    <p>
                        <Link to={routes.info} className={'text-success'}>Víc o závodě, trati a občerstvení</Link>
                    </p>
                </Col>
                <Col xs={12}>
                    <div className={'d-flex flex-wrap gap-2 mb-3'}>
                        <HomepageLinks layout={'mobile'}/>
                    </div>
                </Col>
            </Row>

            <Row id={'bb'} className={'d-none d-sm-none d-md-none d-lg-block'}>
                <HomepageLinks layout={'desktop'}/>
            </Row>
        </>
    );
}
