import './index.css';
import App from './App';
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";

// Canonical host is the apex domain; keep the whole URL (path, query and hash) when redirecting.
if (window.location.hostname === 'www.lesempolem.cz') {
    window.location.replace('https://lesempolem.cz' + window.location.pathname + window.location.search + window.location.hash)
}

const root = createRoot(document.getElementById("root") as HTMLElement);
root.render(
    <StrictMode>
        <BrowserRouter>
            <App/>
        </BrowserRouter>
    </StrictMode>
);
