// Use local Flask server when opened via another local port (e.g. VS Code Live Server);
// use same-origin relative URLs on Vercel and when served directly by Flask.
const API_BASE_URL =
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port !== "5000"
        ? "http://127.0.0.1:5000"
        : "";
