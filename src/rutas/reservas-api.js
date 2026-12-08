const express = require("express");
const { validarReserva } = require("../middleware/reservas");
const { validarCambioReserva } = require("../middleware/cambios-reservas");
const { exigirSesion } = require("../middleware/autenticacion");

function crearRutasReservasApi(controlador) {
    const router = express.Router();

    router.get("/", controlador.listarApi);

    router.get("/consulta", controlador.consultarApi);

    router.get("/:id", controlador.mostrarDetalleApi);

    router.post("/", exigirSesion, validarReserva, controlador.crearApi);

    router.put("/:id", exigirSesion, validarCambioReserva, controlador.reemplazarApi);

    router.patch("/:id", exigirSesion, validarCambioReserva, controlador.modificarApi);

    router.delete("/:id", exigirSesion, controlador.eliminarApi);
    
    return router;
}

module.exports = { crearRutasReservasApi }