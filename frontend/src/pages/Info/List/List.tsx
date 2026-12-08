import {FC, ReactNode} from "react";

type Props = {
    header: ReactNode;
    items: ReactNode[];
};

export const List: FC<Props> = (props: Props) => {
    return (
        <>
            <h2>{props.header}</h2>
            <ul>
                {props.items.map((item, itemIdx) => (
                    // Static list of JSX items without an identity of their own; the position is the key.
                    <li key={itemIdx}>{item}</li>
                ))}
            </ul>
        </>
    );
};
