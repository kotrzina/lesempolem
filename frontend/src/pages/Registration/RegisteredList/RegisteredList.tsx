import {FC} from "react";
import {Badge, Col, ListGroup, Row} from "react-bootstrap";
import {PublicRegistration, raceShortLabel} from "../../../api/registration";

type Props = {
    /** Registrations as the API returns them (oldest first). */
    registrations: PublicRegistration[];
};

/** List of registered runners, newest first, with a club and a race badge. Renders nothing when empty. */
export const RegisteredList: FC<Props> = ({registrations}) => {
    if (registrations.length === 0) {
        return null;
    }

    // The public API has no ids: the position in the API order (oldest first) is the stable key. Built as a new
    // array walking from the end, the props array is never mutated.
    const newestFirst = registrations.map((_, k) => {
        const position = registrations.length - 1 - k;
        return {registration: registrations[position] as PublicRegistration, position};
    });

    return (
        <Row>
            <Col md={12}>
                <h2>Registrovaní ({registrations.length}):</h2>
                <ListGroup>
                    {newestFirst.map(({registration: r, position}) => (
                        <ListGroup.Item key={position}>
                            {r.firstName} {r.lastName}
                            {r.club !== "" && <>&nbsp;&nbsp;<Badge bg="success">{r.club}</Badge></>}
                            &nbsp;&nbsp;<Badge bg="danger">{raceShortLabel(r.race)}</Badge>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </Col>
        </Row>
    );
};
