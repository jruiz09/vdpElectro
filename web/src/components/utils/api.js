// npm start -> API local; npm run build -> producción.
// Para apuntar a otra API: REACT_APP_API_URL en web/.env.development.local
var API = {
    urlAPI: process.env.REACT_APP_API_URL ||
        (process.env.NODE_ENV === "development"
            ? "http://localhost:3001/api/"
            : "https://vdpelectro.com.ar/api/api/")
}

export default API
