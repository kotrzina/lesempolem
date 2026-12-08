import {Col, Ratio, Row} from "react-bootstrap";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {Break} from "../../components/Break/Break";
import {FC} from "react";

export const Video: FC = () => {

    useDocumentTitle("Video")

    return (
        <Row>
            <Col md={12}>
                <h1>Video - jedno kolo</h1>
                <Ratio aspectRatio={'16x9'}>
                    {/* No sandbox: the third-party embed needs allow-scripts together with allow-same-origin
                        (storage/cookies of its own origin), which is exactly the combination this rule rejects;
                        the frame is cross-origin, so it cannot reach this page anyway. */}
                    {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
                    <iframe
                        className="embed-responsive-item"
                        src="https://www.youtube.com/embed/bgcMtzmA-7s?rel=0"
                        title="Video z trati Lesempolem"
                        loading="lazy"
                        allowFullScreen>
                    </iframe>
                </Ratio>
            </Col>
            <Break size={16}/>
        </Row>
    );
};
