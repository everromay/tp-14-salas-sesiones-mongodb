const express = require('express');
const {
    prepararSalas,
    validarReserva,
} = require("../middleware/reservas");
const { exigirSesion } = require("../middleware/autenticacion");

function crearRutasReservas(controladorReservas) {
    const reservasRouter = express.Router();

    reservasRouter.use(prepararSalas);

    reservasRouter.get("/", controladorReservas.listarReservas);

    reservasRouter.get("/nueva", exigirSesion, controladorReservas.mostrarFormulario);

    reservasRouter.get("/:id/editar", exigirSesion, controladorReservas.mostrarEdicion);

    reservasRouter.post("/:id/editar", exigirSesion, controladorReservas.guardarEdicion);

    reservasRouter.get("/:id/estado", exigirSesion, controladorReservas.mostrarCambioParcial);

    reservasRouter.post("/:id/estado", exigirSesion, controladorReservas.guardarCambioParcial);

    reservasRouter.get("/:id/eliminar", exigirSesion, controladorReservas.mostrarConfirmacionEliminacion);

    reservasRouter.post("/:id/eliminar", exigirSesion, controladorReservas.eliminarReserva);

    reservasRouter.get("/:id", controladorReservas.mostrarDetalle);

    reservasRouter.post("/", exigirSesion, validarReserva, controladorReservas.crear);

    return reservasRouter;
}

module.exports = { crearRutasReservas };