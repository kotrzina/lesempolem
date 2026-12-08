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
import {Address} from "./Address";

export default function App() {

    const registrationEnabled = false

    // Newest first (order of the buttons on the results page).
    const results: string[] = [
        "2026", "2025", "2024-borak", "2024", "2023", "2022", "2021", "2019", "2018", "2017", "2016", "2015", "2014", "2013"
    ]

    return (
        <div id={'app'}>
            <div>
                <NavBar/>
                <div className="content">
                    <Container>
                        <Routes>
                            <Route path={Address.registration}
                                   element={<Registration enabled={registrationEnabled}/>}/>
                            <Route path={Address.info} element={<Info/>}/>
                            <Route path={Address.video} element={<Video/>}/>
                            <Route path={Address.track} element={<Track/>}/>
                            <Route path={Address.contacts} element={<Contact/>}/>
                            <Route path={Address.results} element={<ResultList years={results}/>}/>
                            <Route path={Address.rules} element={<Rules/>}/>
                            <Route path="/" element={<HomepagePage/>}/>
                            {results.map((year) => {
                                return (
                                    <Route
                                        key={year}
                                        path={Address.resultsPlaceholder.replace(':year', year)}
                                        element={<Results year={year.toString()}/>}
                                    />
                                )
                            })}
                            <Route path="*" element={<NotFound/>}/>
                        </Routes>
                    </Container>
                </div>
            </div>
            <Footer/>
        </div>
    );
}


