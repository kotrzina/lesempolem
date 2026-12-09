import {FC, useCallback, useEffect, useRef, useState} from "react";
import {Alert, Spinner} from "react-bootstrap";
import {Link} from "react-router-dom";
import {useDocumentTitle} from "../../hooks/useDocumentTitle";
import {fetchRegistrations, RegistrationList} from "../../api/registration";
import {RaceDate} from "../../components/RaceDate/RaceDate";
import {routes} from "../../routes";
import {RegistrationForm} from "./RegistrationForm/RegistrationForm";
import {RegisteredList} from "./RegisteredList/RegisteredList";
import './Registration.css'

/** Page state: the list from `GET /v1/registrations` decides whether the form is open. */
type PageState =
    | {status: "loading"}
    | {status: "error"}
    | {status: "ready"; list: RegistrationList};

function isAbort(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as {name?: unknown}).name === "AbortError";
}

export const Registration: FC = () => {

    useDocumentTitle("Registrace závodníků")

    const [page, setPage] = useState<PageState>({status: "loading"})
    // In-flight re-fetch after a registration; aborted when a newer one starts or the page unmounts.
    const refreshRef = useRef<AbortController | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        fetchRegistrations(controller.signal).then(
            (list) => setPage({status: "ready", list}),
            (err: unknown) => {
                if (!isAbort(err) && !controller.signal.aborted) {
                    console.error(err)
                    setPage({status: "error"})
                }
            },
        )
        return () => {
            controller.abort()
            refreshRef.current?.abort()
        }
    }, [])

    // Re-fetches the list after a successful registration, past the HTTP cache (the list may be cached for 30 s);
    // on failure the current list stays.
    const refresh = useCallback(() => {
        refreshRef.current?.abort()
        const controller = new AbortController()
        refreshRef.current = controller
        fetchRegistrations(controller.signal, {fresh: true}).then(
            (list) => setPage({status: "ready", list}),
            (err: unknown) => {
                if (!isAbort(err) && !controller.signal.aborted) {
                    console.error(err)
                }
            },
        )
    }, [])

    // 403 registration_closed from the POST: the backend closed registration since the list was loaded.
    const markClosed = useCallback(() => {
        setPage((prev) => prev.status === "ready" ? {status: "ready", list: {...prev.list, open: false}} : prev)
    }, [])

    const list = page.status === "ready" ? page.list : null

    return (
        // mb-4 + pb-1 = 28 px gap above the footer.
        <div className={'mb-4 pb-1'}>
            <h1>Registrace</h1>

            <p>
                Předběžná registrace na Lesempolem, které se uskuteční <RaceDate format={"short"}/>.
                Pokud stále nejsi rozhodnutý, rozklikni si <Link to={routes.info}>další informace o Lesempolem</Link>.
            </p>

            {page.status === "loading" && (
                <div className="mb-3" aria-live="polite">
                    <Spinner animation="border" variant="secondary">
                        <span className="visually-hidden">Načítám registraci…</span>
                    </Spinner>
                </div>
            )}
            {page.status === "error" && (
                <Alert variant="warning">Registraci se teď nepodařilo načíst. Zkus to prosím později.</Alert>
            )}
            {list !== null && !list.open && (
                <Alert variant="secondary">Registrace je momentálně uzavřená.</Alert>
            )}

            <RegistrationForm
                races={list?.races ?? []}
                enabled={list?.open === true}
                onRegistered={refresh}
                onClosed={markClosed}
            />
            <RegisteredList registrations={list?.registrations ?? []}/>
        </div>
    )
}
