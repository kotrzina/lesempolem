import {FC, useMemo} from "react";
import {Col, Table} from "react-bootstrap";
import type {Race} from "../../../types/results";
import {buildColumns, raceHeading} from "./columns";

type Props = {
    race: Race
};

/** Heading and results table of one race; the columns come from `buildColumns`. */
export const RaceTable: FC<Props> = ({race}) => {
    const columns = useMemo(() => buildColumns(race), [race])
    return (
        <Col md={12}>
            <h2>{raceHeading(race)}</h2>
            <Table responsive={true}>
                <thead>
                <tr>
                    {columns.map((column) => (
                        <th key={column.key} className={column.className}>{column.header}</th>
                    ))}
                </tr>
                </thead>
                <tbody>
                {race.results.map((result, index) => (
                    <tr key={result.sn}>
                        {columns.map((column) => (
                            <td key={column.key} className={column.className}>{column.cell(result, index)}</td>
                        ))}
                    </tr>
                ))}
                </tbody>
            </Table>
        </Col>
    )
};
