const express = require("express");
const { validarReserva } = require("../middleware/reservas");
const { validarCambioReserva } = require("../middleware/cambios-reservas");

function crearRutasReservasApi(controlador) {
    const router = express.Router();

    router.get("/", controlador.listarApi);

    router.get("/consulta", controlador.consultarApi);

    router.get("/:id", controlador.mostrarDetalleApi);

    router.post("/", validarReserva, controlador.crearApi);

    router.put("/:id", validarCambioReserva, controlador.reemplazarApi);

    router.patch("/:id", validarCambioReserva, controlador.modificarApi);

    router.delete("/:id", controlador.eliminarApi);
    
    return router;
}

module.exports = { crearRutasReservasApi }