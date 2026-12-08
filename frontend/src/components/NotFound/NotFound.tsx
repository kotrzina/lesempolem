import {FC} from "react";
import {Col, Row} from "react-bootstrap";
import {Link} from "react-router-dom";
import {Address} from "../../Address";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";

/** Catch-all page for URLs that match no route. */
export const NotFound: FC = () => {

    useDocumentTitle("Stránka nenalezena")

    return (
        <Row>
            <Col md={12}>
                <h1>Stránka nenalezena</h1>
                <p>Tahle stránka neexistuje.</p>
                <p><Link to={Address.homepage} className={'text-success'}>Zpět na úvodní stránku</Link></p>
            </Col>
        </Row>
    );
};
