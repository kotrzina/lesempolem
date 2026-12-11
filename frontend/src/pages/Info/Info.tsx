import {Button, Col, Row} from "react-bootstrap";
import {CategoryTable} from "./CategoryTable/CategoryTable";
import {List} from "./List/List";
import {useNavigate} from "react-router-dom";
import {routes} from "../../routes";
import './Info.css'
import {StartingFee} from "./StartingFee/StartingFee";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {FC} from "react";
import {races, registration, rules, startingFee} from "./infoData";
import {forestNote, storyClosing, storyIntro, storySections, storyTitle, storyWhen} from "./infoStory";

export const Info: FC = () => {

    useDocumentTitle("Informace")

    const navigate = useNavigate();

    function goto(add: string) {
        navigate(add)
    }

    return (
        <>
            {/* Desktop: the invitation (2/3) next to a sticky column with the essentials, so there is no empty space
                beside the long text. Mobile: everything stacks, the essentials right after the invitation. */}
            <Row>
                <Col xs={12} lg={8} className={'info-story info-story-col'}>
                    <h1>{storyTitle()}</h1>
                    <p className={'lead'}>{storyWhen()}</p>
                    {storyIntro.map((text) => <p key={text}>{text}</p>)}
                    {/* Mobile only: the essentials card comes after the long text, so offer the registration early. */}
                    <p className={'d-lg-none'}>
                        <Button onClick={() => goto(routes.registration)} variant={'success'}>
                            Chci se zaregistrovat
                        </Button>
                    </p>
                    {storySections.map((section) => (
                        <section key={section.heading}>
                            <h2>{section.heading}</h2>
                            {section.paragraphs.map((text) => <p key={text}>{text}</p>)}
                        </section>
                    ))}
                    <p className={'fw-semibold'}>{storyClosing()}</p>
                    <p className={'small mb-4'}>{forestNote}</p>
                </Col>

                <Col xs={12} lg={4} className={'info-aside-col'}>
                    <aside className={'info-aside mb-4'}>
                        <List header={'Propozice'} items={rules}/>
                        <StartingFee fees={startingFee}/>
                        <Button
                            onClick={() => goto(routes.registration)}
                            id={'registration-button'}
                            variant={'success'}
                            size={'lg'}
                        >
                            Chci se zaregistrovat
                        </Button>
                    </aside>
                </Col>
            </Row>

            {/* pb-4 + mb-3 = 40 px gap above the footer. */}
            <Row className={'pb-4 mb-3'}>
                <Col xs={12}>
                    <h2>Kategorie a harmonogram</h2>
                    <CategoryTable registration={registration} races={races}/>
                </Col>
            </Row>
        </>
    );
};
