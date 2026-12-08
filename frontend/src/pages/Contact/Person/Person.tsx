import {FC, ReactNode, useEffect, useRef, useState} from "react";
import {Button, Col, Image, InputGroup} from "react-bootstrap";
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {faCopy, faEnvelope, faPhone} from '@fortawesome/free-solid-svg-icons'

type PersonProps = {
    name: string;
    photoPath: string;
    description: string | ReactNode
    email: string;
    /** Czech phone number as displayed, e.g. "777 250 164". */
    phone: string;
}

/** How long the "Zkopírováno!" feedback stays visible. */
const COPIED_FEEDBACK_MS = 2000

type ContactField = 'email' | 'phone'

export const Person: FC<PersonProps> = (props: PersonProps) => {

    const [copied, setCopied] = useState<ContactField | null>(null)
    const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    // Do not fire the feedback reset after the card is gone.
    useEffect(() => () => clearTimeout(timeout.current), [])

    const phoneDigits = props.phone.replaceAll(' ', '')

    function copy(field: ContactField, value: string) {
        navigator.clipboard.writeText(value).then(() => {
            setCopied(field)
            clearTimeout(timeout.current)
            timeout.current = setTimeout(() => setCopied(null), COPIED_FEEDBACK_MS)
        }).catch((err: unknown) => console.error(err))
    }

    return (
        <Col lg={3} md={6} sm={12}>
            <div className="thumbnail">
                <Image className={'userImage'} roundedCircle src={props.photoPath} alt={`Fotka – ${props.name}`}/>
                <div className="caption">
                    {/* An h2 (the page has only an h1 above it), styled as before. */}
                    <h2 className="h3">{props.name}</h2>
                    <p>{props.description}</p>
                    <div>
                        <InputGroup>
                            <InputGroup.Text>
                                <FontAwesomeIcon icon={faEnvelope}/>
                            </InputGroup.Text>
                            <a className={'form-control text-truncate'} href={`mailto:${props.email}`} aria-live={'polite'}>
                                {copied === 'email' ? 'Zkopírováno!' : props.email}
                            </a>
                            <Button variant="outline-secondary" aria-label="Zkopírovat e-mail"
                                    onClick={() => copy('email', props.email)}>
                                <FontAwesomeIcon icon={faCopy}/>
                            </Button>
                        </InputGroup>
                        <InputGroup>
                            <InputGroup.Text>
                                <FontAwesomeIcon icon={faPhone}/>
                            </InputGroup.Text>
                            <a className={'form-control text-truncate'} href={`tel:+420${phoneDigits}`} aria-live={'polite'}>
                                {copied === 'phone' ? 'Zkopírováno!' : props.phone}
                            </a>
                            <Button variant="outline-secondary" aria-label="Zkopírovat telefon"
                                    onClick={() => copy('phone', phoneDigits)}>
                                <FontAwesomeIcon icon={faCopy}/>
                            </Button>
                        </InputGroup>
                    </div>
                </div>
            </div>
        </Col>
    )
}
