import femaleIcon from "./images/female.png";
import maleIcon from "./images/male.png";
import {FC} from "react";

type Props = {
    gender: string | 'm' | 'f';
};

const icons: Record<string, {src: string; alt: string}> = {
    m: {src: maleIcon, alt: 'Muž'},
    f: {src: femaleIcon, alt: 'Žena'},
};

/** Male / female icon; renders nothing for an unknown gender. */
export const GenderIcon: FC<Props> = (props: Props) => {
    const icon = icons[props.gender]
    if (!icon) {
        return null
    }

    return (
        <img data-testid={'gender-icon'} src={icon.src} alt={icon.alt}/>
    )
};
