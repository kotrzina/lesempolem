import {Table} from "react-bootstrap";
import './StartingFees.css'
import {FC} from "react";

/** One starting fee; a fee with a note gets a footnote marker (`*`, `**`, …) after the price. */
export type Fee = {
    name: string;
    price: number;
    note?: string;
};

type Props = {
    fees: Fee[];
};

type MarkedFee = Fee & {
    /** Footnote marker of the note (`*`, `**`, …), empty when the fee has no note. */
    marker: string;
};

/**
 * Assigns footnote markers to the fees with a note, in order: the first gets `*`, the second `**`, …
 * Computed from the data alone, so rendering twice (StrictMode) gives the same markers.
 */
export function markFees(fees: Fee[]): MarkedFee[] {
    let noted = 0
    return fees.map((fee) => {
        if (fee.note === undefined) {
            return {...fee, marker: ''}
        }
        noted++
        return {...fee, marker: '*'.repeat(noted)}
    })
}

export const StartingFee: FC<Props> = (props: Props) => {
    const fees = markFees(props.fees)

    return (
        <>
            <h2>Startovné</h2>
            <p>Startovné bude hrazeno na místě v den závodu.</p>
            <Table id={'fees'}>
                <tbody>
                {fees.map((fee, feeIdx) => (
                    // The row class is positional: StartingFees.css colours the rows fee-0, fee-1, fee-2.
                    <tr className={'fee-' + feeIdx} key={fee.name}>
                        <td>{fee.name}</td>
                        <td>{fee.marker ? <>{fee.price} Kč {fee.marker}</> : <>{fee.price} Kč</>}</td>
                    </tr>
                ))}
                </tbody>
            </Table>
            {fees.filter((fee) => fee.note !== undefined).map((fee) => (
                <p key={fee.name}>
                    <i>{fee.marker}&nbsp;{fee.note}</i>
                </p>
            ))}
        </>
    );
};
