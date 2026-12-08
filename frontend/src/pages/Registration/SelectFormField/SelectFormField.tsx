import {FC} from "react";
import {Form} from "react-bootstrap";

export type SelectOption = {
    value: string;
    label: string;
};

type Props = {
    id: string;
    label: string;
    value: string;
    options: SelectOption[];
    /** Czech error text; the field is marked invalid while it is set. */
    error?: string;
    disabled: boolean;

    onChange(value: string): void;
};

/** Controlled select with a real label and an invalid-feedback text. */
export const SelectFormField: FC<Props> = (props) => {
    const invalid = props.error !== undefined;
    return (
        <Form.Group className="mb-3">
            <Form.Label htmlFor={props.id}><strong>{props.label}</strong></Form.Label>
            <Form.Select
                id={props.id}
                name={props.id}
                value={props.value}
                required
                disabled={props.disabled}
                isInvalid={invalid}
                aria-describedby={invalid ? `${props.id}-error` : undefined}
                onChange={(e) => props.onChange(e.target.value)}
            >
                {props.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Form.Select>
            <Form.Control.Feedback type="invalid" id={`${props.id}-error`}>
                {props.error}
            </Form.Control.Feedback>
        </Form.Group>
    );
};
