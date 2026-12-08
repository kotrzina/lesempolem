import {FC, ReactNode, useEffect, useReducer, useRef} from "react";
import {Alert, Button, Col, Form, Row} from "react-bootstrap";
import {Link} from "react-router-dom";
import {
    FieldErrorCode,
    Gender,
    raceLabel,
    RegistrationError,
    registerRacer,
} from "../../../api/registration";
import {turnstileSiteKey} from "../../../config/env";
import {routes} from "../../../routes";
import {Turnstile, TurnstileHandle} from "../../../components/Turnstile/Turnstile";
import {TextFormField} from "../TextFormField/TextFormField";
import {SelectFormField} from "../SelectFormField/SelectFormField";
import {CheckboxFormField} from "../CheckboxFormField/CheckboxFormField";
import {FormErrors, FormValues, MIN_BORN, normalize, todayIso, validate} from "../validation";

type Props = {
    /** Race codes from the API, in API order (the select shows them in this order). */
    races: string[];
    /** False while the list is loading, after a load error and when registration is closed. */
    enabled: boolean;

    /** Called after a successful registration (the page re-fetches the list). */
    onRegistered(): void;

    /** Called when the backend answers 403 `registration_closed` (the page switches to the closed state). */
    onClosed(): void;
};

type FormAlert = {
    variant: "success" | "danger";
    content: ReactNode;
};

type State = {
    values: FormValues;
    errors: FormErrors;
    /** Honeypot value; stays '' unless a bot fills the hidden field. */
    website: string;
    /** Turnstile token: null = not solved yet, '' = Turnstile off. */
    token: string | null;
    sending: boolean;
    alert: FormAlert | null;
    /** Bumped on every submit outcome, so the alert gets focus again even when its text did not change. */
    alertSeq: number;
};

type Action =
    | {type: "change"; field: keyof FormValues; value: string | boolean}
    | {type: "website"; value: string}
    | {type: "token"; token: string | null}
    | {type: "invalid"; errors: FormErrors}
    | {type: "sending"}
    | {type: "success"; content: ReactNode}
    | {type: "failure"; content: ReactNode; errors?: FormErrors};

const initialValues: FormValues = {
    firstName: "",
    lastName: "",
    email: "",
    club: "",
    born: "",
    gender: "m",
    // '' = the first race offered by the API (see `effectiveRace`).
    race: "",
    consent: false,
};

const initialState: State = {
    values: initialValues,
    errors: {},
    website: "",
    token: null,
    sending: false,
    alert: null,
    alertSeq: 0,
};

const CHECK_FIELDS = "Zkontroluj prosím označená pole.";

const FIELD_ERROR_TEXTS: Record<FieldErrorCode, string> = {
    required: "Povinné pole",
    too_long: "Příliš dlouhé",
    invalid: "Neplatná hodnota",
};

const CONSENT_ERROR = "Bez souhlasu s podmínkami se nelze registrovat.";

const GENDER_OPTIONS = [
    {value: "m", label: "Muž"},
    {value: "f", label: "Žena"},
];

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "change": {
            // Editing a field clears its error; the rest stays until the next submit.
            const errors = {...state.errors};
            delete errors[action.field];
            return {...state, values: {...state.values, [action.field]: action.value}, errors};
        }
        case "website":
            return {...state, website: action.value};
        case "token":
            return action.token === state.token ? state : {...state, token: action.token};
        case "invalid":
            return {
                ...state,
                errors: action.errors,
                alert: {variant: "danger", content: CHECK_FIELDS},
                alertSeq: state.alertSeq + 1,
            };
        case "sending":
            return {...state, sending: true, errors: {}};
        case "success":
            return {
                ...initialState,
                token: state.token,
                alert: {variant: "success", content: action.content},
                alertSeq: state.alertSeq + 1,
            };
        case "failure":
            return {
                ...state,
                sending: false,
                errors: action.errors ?? {},
                alert: {variant: "danger", content: action.content},
                alertSeq: state.alertSeq + 1,
            };
    }
}

/** Czech text for a field error; the consent box has its own sentence. */
function errorText(field: keyof FormValues, errors: FormErrors): string | undefined {
    const code = errors[field];
    if (code === undefined) {
        return undefined;
    }
    if (field === "consent") {
        return CONSENT_ERROR;
    }
    return code === "consent" ? CONSENT_ERROR : FIELD_ERROR_TEXTS[code];
}

/** Field errors of a 400 `validation` response, limited to the visible fields. */
function formErrorsFrom(err: RegistrationError): FormErrors {
    const errors: FormErrors = {};
    for (const field of Object.keys(initialValues) as (keyof FormValues)[]) {
        const code = err.fields[field];
        if (code !== undefined) {
            errors[field] = field === "consent" ? "consent" : code;
        }
    }
    return errors;
}

/** Alert text for a failed submit (plan §5.3 error mapping). */
function failureMessage(err: unknown): ReactNode {
    if (err instanceof RegistrationError) {
        if (err.status === 400 && err.code === "validation") {
            return CHECK_FIELDS;
        }
        if (err.status === 409 && err.code === "duplicate") {
            return "Tento závodník už je registrovaný.";
        }
        if (err.status === 403 && err.code === "registration_closed") {
            return "Registrace je uzavřená.";
        }
        if (err.status === 403 && err.code === "captcha_failed") {
            return "Ověření, že nejsi robot, se nepovedlo. Zkus to prosím znovu.";
        }
        if (err.status === 503 && err.code === "captcha_unavailable") {
            return "Ověření, že nejsi robot, je teď nedostupné. Zkus to prosím za chvíli.";
        }
        if (err.status === 429) {
            const minutes = err.retryAfterSeconds === null ? 10 : Math.max(1, Math.ceil(err.retryAfterSeconds / 60));
            return `Příliš mnoho registrací za krátkou dobu. Zkus to prosím za ${minutes} min.`;
        }
    }
    return (
        <>
            Registrace teď nefunguje. Zkus to prosím později nebo nám napiš (
            <Link to={routes.contacts}>kontakty</Link>).
        </>
    );
}

/** Registration form: client validation, Turnstile, submit to lesempolem-backend and the result alert. */
export const RegistrationForm: FC<Props> = (props) => {
    const [state, dispatch] = useReducer(reducer, initialState);
    const turnstileRef = useRef<TurnstileHandle>(null);
    const alertRef = useRef<HTMLDivElement>(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    // Move focus (and with it the viewport) to the alert after every submit outcome.
    useEffect(() => {
        if (state.alertSeq > 0) {
            alertRef.current?.focus();
        }
    }, [state.alertSeq]);

    const {values, errors} = state;
    // The race select shows the first API race until the user picks another one.
    const effectiveRace = props.races.includes(values.race) ? values.race : (props.races[0] ?? "");
    const disabled = !props.enabled || state.sending;

    const change = (field: keyof FormValues) => (value: string | boolean) => {
        dispatch({type: "change", field, value});
    };

    async function submit() {
        if (disabled || state.token === null) {
            return;
        }
        const normalized = normalize({...values, race: effectiveRace});
        const clientErrors = validate(normalized, props.races, todayIso());
        if (Object.keys(clientErrors).length > 0) {
            dispatch({type: "invalid", errors: clientErrors});
            return;
        }

        dispatch({type: "sending"});
        try {
            await registerRacer({
                firstName: normalized.firstName,
                lastName: normalized.lastName,
                email: normalized.email,
                club: normalized.club,
                born: normalized.born,
                gender: normalized.gender as Gender,
                race: normalized.race,
                consent: true,
                turnstileToken: state.token,
                website: state.website,
            });
        } catch (err) {
            if (!mountedRef.current) {
                return;
            }
            const fieldErrors = err instanceof RegistrationError && err.code === "validation"
                ? formErrorsFrom(err)
                : undefined;
            dispatch({type: "failure", content: failureMessage(err), errors: fieldErrors});
            turnstileRef.current?.reset();
            if (err instanceof RegistrationError && err.status === 403 && err.code === "registration_closed") {
                props.onClosed();
            }
            return;
        }

        if (!mountedRef.current) {
            return;
        }
        dispatch({
            type: "success",
            content: `🏃🏃🏃 ${normalized.firstName} ${normalized.lastName} je zaregistrován(a). Budeme se těšit!`,
        });
        turnstileRef.current?.reset();
        props.onRegistered();
    }

    return (
        <Row>
            {/* mb-4 + pb-1 = 28 px gap under the form. */}
            <Col md={12} className={"mb-4 pb-1"}>
                {state.alert !== null && (
                    <Alert variant={state.alert.variant} ref={alertRef} tabIndex={-1}>
                        <strong>{state.alert.content}</strong>
                    </Alert>
                )}

                <Form
                    noValidate
                    onSubmit={(e) => {
                        e.preventDefault();
                        void submit();
                    }}
                >
                    <TextFormField
                        id="firstName"
                        type="text"
                        label="Jméno"
                        value={values.firstName}
                        error={errorText("firstName", errors)}
                        placeholder="Zadej své jméno"
                        autoComplete="given-name"
                        required
                        disabled={disabled}
                        onChange={change("firstName")}
                    />
                    <TextFormField
                        id="lastName"
                        type="text"
                        label="Příjmení"
                        value={values.lastName}
                        error={errorText("lastName", errors)}
                        placeholder="Zadej své příjmení"
                        autoComplete="family-name"
                        required
                        disabled={disabled}
                        onChange={change("lastName")}
                    />
                    <TextFormField
                        id="email"
                        type="email"
                        label="E-mail"
                        value={values.email}
                        error={errorText("email", errors)}
                        placeholder="Kontaktní e-mail"
                        autoComplete="email"
                        required
                        disabled={disabled}
                        onChange={change("email")}
                    />
                    <TextFormField
                        id="club"
                        type="text"
                        label="Klub"
                        value={values.club}
                        error={errorText("club", errors)}
                        placeholder="Klub, bydliště nebo cokoliv jiného (nepovinné)"
                        disabled={disabled}
                        onChange={change("club")}
                    />
                    <TextFormField
                        id="born"
                        type="date"
                        label="Datum narození"
                        value={values.born}
                        error={errorText("born", errors)}
                        autoComplete="bday"
                        required
                        min={MIN_BORN}
                        max={todayIso()}
                        disabled={disabled}
                        onChange={change("born")}
                    />
                    <SelectFormField
                        id="gender"
                        label="Pohlaví"
                        value={values.gender}
                        options={GENDER_OPTIONS}
                        error={errorText("gender", errors)}
                        disabled={disabled}
                        onChange={change("gender")}
                    />
                    <SelectFormField
                        id="race"
                        label="Závod"
                        value={effectiveRace}
                        options={props.races.map((race) => ({value: race, label: raceLabel(race)}))}
                        error={errorText("race", errors)}
                        disabled={disabled}
                        onChange={change("race")}
                    />
                    <CheckboxFormField
                        id="consent"
                        label={
                            <>
                                Souhlasím s <Link to={routes.rules} target="_blank" rel="noopener noreferrer">
                                podmínkami registrace</Link>
                            </>
                        }
                        checked={values.consent}
                        error={errorText("consent", errors)}
                        required
                        disabled={disabled}
                        onChange={change("consent")}
                    />

                    {/* Honeypot for bots: hidden from people and screen readers, never focused by Tab. */}
                    <div className="visually-hidden" aria-hidden="true">
                        <Form.Label htmlFor="website">Web</Form.Label>
                        <Form.Control
                            id="website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={state.website}
                            onChange={(e) => dispatch({type: "website", value: e.target.value})}
                        />
                    </div>

                    <Turnstile
                        ref={turnstileRef}
                        siteKey={turnstileSiteKey}
                        onToken={(token) => dispatch({type: "token", token})}
                    />

                    <Button style={{width: "190px", backgroundColor: "#289c4a"}}
                            disabled={disabled || state.token === null}
                            size={"lg"}
                            type="submit">
                        {state.sending ? "Odesílám…" : "Provést registraci"}
                    </Button>
                </Form>
            </Col>
        </Row>
    );
};
