import {FC} from "react";
import {Button, Col, Row} from "react-bootstrap";
import {useNavigate} from "react-router-dom";
import './ResultList.css'
import {resultsPath} from "../../routes";
import {resultsEditions} from "../../data/results";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";

export const ResultList: FC = () => {

    useDocumentTitle("Výsledky závodů Lesempolem")

    const navigate = useNavigate();

    return (
        <>
            <Row>
                <Col md={12}>
                    <h1>Výsledky závodů Lesempolem</h1>
                </Col>
            </Row>

            <Row id={'resultList'}>
                {resultsEditions.map((edition) => (
                    <Col md={3} key={edition.slug}>
                        <Button
                            size={'lg'}
                            variant={'success'}
                            onClick={() => navigate(resultsPath(edition.slug))}
                        >
                            {edition.label}
                        </Button>
                    </Col>
                ))}
            </Row>
        </>
    );
};
