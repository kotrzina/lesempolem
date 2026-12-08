import {FC, ReactNode} from "react";
import {Form} from "react-bootstrap";

type Props = {
    id: string;
    label: ReactNode;
    checked: boolean;
    /** Czech error text; the box is marked invalid while it is set. */
    error?: string;
    required?: boolean;
    disabled: boolean;

    onChange(checked: boolean): void;
};

/** Controlled checkbox with its label and an invalid-feedback text. */
export const CheckboxFormField: FC<Props> = (props) => {
    const invalid = props.error !== undefined;
    return (
        <Form.Group className="mb-3">
            <Form.Check id={props.id}>
                <Form.Check.Input
                    type="checkbox"
                    name={props.id}
                    checked={props.checked}
                    required={props.required}
                    disabled={props.disabled}
                    isInvalid={invalid}
                    aria-describedby={invalid ? `${props.id}-error` : undefined}
                    onChange={(e) => props.onChange(e.target.checked)}
                />
                <Form.Check.Label>{props.label}</Form.Check.Label>
                <Form.Control.Feedback type="invalid" id={`${props.id}-error`}>
                    {props.error}
                </Form.Control.Feedback>
            </Form.Check>
        </Form.Group>
    );
};
