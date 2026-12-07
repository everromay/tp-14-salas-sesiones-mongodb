const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const path = require("node:path");
const {
    identificarSolicitud,
    medirDuracion,
} = require("./middleware/solicitudes");
const { crearManejadorErrores } = require("./middleware/errores");
const { crearSesion, compartirUsuario } = require("./config/sesion");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearRutasReservas } = require("./rutas/reservas");
const { crearRutasReservasApi } = require("./rutas/reservas-api");
const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth");
function crearApp({ servicioReservas, formatoRegistro }) {
    const app = express();
    const controlador = crearControladorReservas(servicioReservas);
    app.set("view engine", "ejs");
    app.set("views", path.join(__dirname, "..", "views"));
    app.set("layout", "layouts/main");
    app.use(morgan(formatoRegistro));
    app.use(identificarSolicitud);
    app.use(medirDuracion);
    app.use(expressLayouts);
    app.use(express.static(path.join(__dirname, "..", "public")));
    app.use(express.urlencoded({ extended: false }));
    app.use(express.json());

    app.use(crearSesion());
    app.use(compartirUsuario);

    app.use("/auth", crearRouterAuth());

    app.use("/api/auth", crearRouterAuthApi());
    app.get("/", (req, res) => {
        res.render("inicio", { titulo: "Salas de estudio" });
    });

    app.get("/estado", async (req, res) => {
    res.json({
      servicio: "activo",
      reservas: await servicioReservas.contar(),
      solicitudId: res.locals.solicitudId,
    });
  });
    app.use("/api/reservas", crearRutasReservasApi(controlador));

    app.use("/reservas", crearRutasReservas(controlador));

    app.use((req, res) => {
        if (req.path.startsWith("/api/")) {
            return res.status(404).json({ error: "Ruta no encontrada." });
        }
        res.status(404).render("no-encontrado", {
            titulo: "Página no encontrada",
            mensaje: "La dirección solicitada no existe.",
        });
    });

    app.use(crearManejadorErrores);
    
    return app;
}
module.exports = { crearApp };