import {Route, Routes} from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'leaflet/dist/leaflet.css';
import './App.css';
import {NavBar} from "./components/Nav/Navigation";
import {Container} from "react-bootstrap";
import {Footer} from "./components/Footer/Footer";
import {Registration} from "./pages/Registration/Registration";
import {Info} from "./pages/Info/Info";
import {Video} from "./pages/Video/Video";
import {Track} from "./pages/Track/Track";
import {Contact} from "./pages/Contact/Contact";
import {Results} from "./pages/Result/Results";
import {ResultList} from "./pages/ResultList/ResultList";
import {Rules} from "./pages/Rules/Rules";
import {HomepagePage} from "./pages/Homepage/Homepage";
import {NotFound} from "./components/NotFound/NotFound";
import {routes, resultsPath} from "./routes";
import {resultsEditions} from "./data/results";

export default function App() {

    const registrationEnabled = false

    return (
        <div id={'app'}>
            <div>
                <NavBar/>
                <div className="content">
                    <Container>
                        <Routes>
                            <Route path={routes.registration}
                                   element={<Registration enabled={registrationEnabled}/>}/>
                            <Route path={routes.info} element={<Info/>}/>
                            <Route path={routes.video} element={<Video/>}/>
                            <Route path={routes.track} element={<Track/>}/>
                            <Route path={routes.contacts} element={<Contact/>}/>
                            <Route path={routes.results} element={<ResultList/>}/>
                            <Route path={routes.rules} element={<Rules/>}/>
                            <Route path={routes.homepage} element={<HomepagePage/>}/>
                            {/* One explicit path per edition: React Router does not support a param
                                inside a segment (`/vysledky-:slug.html`). Unknown slugs hit the 404 route. */}
                            {resultsEditions.map((edition) => (
                                <Route
                                    key={edition.slug}
                                    path={resultsPath(edition.slug)}
                                    element={<Results edition={edition}/>}
                                />
                            ))}
                            <Route path="*" element={<NotFound/>}/>
                        </Routes>
                    </Container>
                </div>
            </div>
            <Footer/>
        </div>
    );
}


