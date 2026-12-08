import {Col, Ratio, Row} from "react-bootstrap";
import {FC} from "react";
import {Link} from "react-router-dom";
import {DownloadableFiles} from "./DownloadableFiles";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {Break} from "../../components/Break/Break";
import {Address} from "../../Address";

export const Track: FC = () => {

    useDocumentTitle("Trať")

    return (
        <Row>
            <Col md={12}>
                <h1>Trať</h1>

                <p>Trať jednoho kola (14 km). Můžeš mrknout i na <Link to={Address.video}>VIDEO.</Link></p>

                <Ratio aspectRatio={'16x9'}>
                    {/* No sandbox: the third-party embed needs allow-scripts together with allow-same-origin
                        (storage/cookies of its own origin), which is exactly the combination this rule rejects;
                        the frame is cross-origin, so it cannot reach this page anyway. */}
                    {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
                    <iframe style={{border: 0}}
                            title="Mapa trati"
                            src="https://en.frame.mapy.cz/s/nucemavako"
                            width="100%"
                            height="400"
                            loading="lazy">
                    </iframe>
                </Ratio>
                <Break size={16}/>
                <DownloadableFiles files={[
                    {name: 'borak-veselice-14km.gpx', path: '/maps/borak-veselice-14km.gpx'},
                ]}/>
            </Col>
        </Row>
    );
};
