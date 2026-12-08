import './index.css';
import App from './App';
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";

// Canonical host is the apex domain; keep the whole URL (path, query and hash) when redirecting.
if (window.location.hostname === 'www.lesempolem.cz') {
    window.location.replace('https://lesempolem.cz' + window.location.pathname + window.location.search + window.location.hash)
}

const root = createRoot(document.getElementById("root") as HTMLElement);
root.render(
    /* StrictMode is enabled by task 8 of the 2027 batch (docs/plan-2027.md). */
    <BrowserRouter>
        <App/>
    </BrowserRouter>
);
