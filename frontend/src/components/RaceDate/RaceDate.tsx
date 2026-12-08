import {FC} from "react";
import {edition} from "../../config/edition";
import {DateFormat, formatRaceDate} from "../../utils/date";

type Props = {
    format: DateFormat;
}

/** Race day of the current edition (`edition.raceDate`), e.g. "18. 5. 2013" or "18. května 2013". */
export const RaceDate: FC<Props> = (props: Props) => {
    return <>{formatRaceDate(edition.raceDate, props.format)}</>;
};
