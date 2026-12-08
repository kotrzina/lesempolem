import {Col, Row} from "react-bootstrap";
import {FC} from "react";
import {MapContainer, Marker, Popup, TileLayer} from "react-leaflet";
import {Icon, LatLngLiteral} from "leaflet";
import "./LocationMap.css";
import rocketIcon from "./img/rocket.png";
import parkingIcon from "./img/parking.png";

// public browser key, restricted to lesempolem.cz referrers in the mapy.cz console (plan §8.3)
const MAPY_API_KEY = "imrnXWXDs-DB0RyF8CEB3Cskc8qEP5VTPDAloE1K874"

const TILE_URL = `https://api.mapy.cz/v1/maptiles/basic/256/{z}/{x}/{y}?lang=cs&apikey=${MAPY_API_KEY}`

// Attribution and logo required by the mapy.cz terms (https://developer.mapy.com/rest-api-mapy-cz/atribution/):
// both must stay visible on the map. Values from the tiles.json of the "basic" map set.
const TILE_ATTRIBUTION =
    '<a href="https://api.mapy.cz/copyright" target="_blank" rel="noopener noreferrer">&copy; Seznam.cz a.s. a další</a>'
const MAPY_LOGO_URL = "https://api.mapy.cz/img/api/logo.svg"

function createIcon(iconUrl: string, size: number): Icon {
    return new Icon({
        iconUrl: iconUrl,
        iconSize: [size, size],
    });
}

export const LocationMap: FC = () => {

    const center: LatLngLiteral = {
        lat: 49.3951897,
        lng: 16.7111050,
    }

    const kd: LatLngLiteral = {
        lat: 49.3933369,
        lng: 16.7069478,
    }

    const parking: LatLngLiteral = {
        lat: 49.3929028,
        lng: 16.7069583,
    }

    return (
        <Row>
            <Col md={12} className={"mb-4"}>
                <h2>Mapka:</h2>
                <div id="map-container">
                    <MapContainer center={center} zoom={16} scrollWheelZoom={true}>
                        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION}/>

                        <Marker position={parking} icon={createIcon(parkingIcon, 24)}>
                            <Popup>Parkování</Popup>
                        </Marker>

                        <Marker position={kd} icon={createIcon(rocketIcon, 28)}>
                            <Popup>Registrace / Start / Cíl</Popup>
                        </Marker>
                    </MapContainer>
                    <a className={'mapy-logo'} href="https://mapy.com/" target="_blank" rel="noopener noreferrer">
                        <img src={MAPY_LOGO_URL} alt="Mapy.com" width={100} height={30}/>
                    </a>
                </div>
            </Col>
        </Row>
    );
};
