import {FC, useEffect, useState} from "react";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {RegistrationForm} from "./RegistrationForm/RegistrationForm";
import {Registered} from "./Registered/Registered";
import {fetchRegisteredRacers, Racer} from "../../api/backend";
import './Registration.css'
import {RaceDate} from "../../components/RaceDate/RaceDate";

interface Props {
    enabled: boolean
}

export const Registration: FC<Props> = (props) => {

    useDocumentTitle("Registrace závodníků")

    const [racers, setRacers] = useState<Array<Racer>>([])
    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        void refreshRacers()
    }, [])

    async function refreshRacers() {
        // Early return to prevent unnecessary API calls when registration is disabled.
        if (!props.enabled) {
            return
        }

        setLoading(true)
        try {
            const fetched = await fetchRegisteredRacers()
            setRacers(fetched)
        } catch (e) {
            console.error(e)
        }

        setLoading(false)
    }

    return (
        // mb-4 + pb-1 = 28 px gap above the footer.
        <div className={'mb-4 pb-1'}>
            <h1>Registrace</h1>

            <p>
                Předběžná registrace na Lesempolem, které se uskuteční <RaceDate format={"short"}/>.
                Pokud stále nejsi rozhodnutý, rozklikni si další informace o Lesempolem.
            </p>

            {/*<p hidden={true}>*/}
            {/*    <Alert variant={"warning"}>*/}
            {/*        <strong>*/}
            {/*            Na zprovoznění online registrace usilovně pracujeme!*/}
            {/*        </strong>*/}
            {/*    </Alert>*/}

            {/*</p>*/}

            {<RegistrationForm enabled={props.enabled} refreshFn={refreshRacers}/>}
            {<Registered loading={loading} racers={racers}/>}
        </div>
    )

}


