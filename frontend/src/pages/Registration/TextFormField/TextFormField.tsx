import {FC} from "react";
import {Form} from "react-bootstrap";

type Props = {
    id: string;
    type: "email" | "text" | "date";
    label: string;
    value: string;
    /** Czech error text; the field is marked invalid while it is set. */
    error?: string;
    placeholder?: string;
    autoComplete?: string;
    required?: boolean;
    disabled: boolean;
    /** Bounds of a date input (`YYYY-MM-DD`). */
    min?: string;
    max?: string;

    onChange(value: string): void;
};

/** Controlled text-like input (text, e-mail, date) with a real label and an invalid-feedback text. */
export const TextFormField: FC<Props> = (props) => {
    const invalid = props.error !== undefined;
    return (
        <Form.Group className="mb-3">
            <Form.Label htmlFor={props.id}><strong>{props.label}</strong></Form.Label>
            <Form.Control
                id={props.id}
                name={props.id}
                type={props.type}
                value={props.value}
                placeholder={props.placeholder}
                autoComplete={props.autoComplete}
                required={props.required}
                disabled={props.disabled}
                min={props.min}
                max={props.max}
                isInvalid={invalid}
                aria-describedby={invalid ? `${props.id}-error` : undefined}
                onChange={(e) => props.onChange(e.target.value)}
            />
            <Form.Control.Feedback type="invalid" id={`${props.id}-error`}>
                {props.error}
            </Form.Control.Feedback>
        </Form.Group>
    );
};
