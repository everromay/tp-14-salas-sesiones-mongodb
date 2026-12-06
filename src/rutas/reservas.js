const express = require('express');
const {
    prepararSalas, 
    validarReserva,
} = require("../middleware/reservas");

function crearRutasReservas(controladorReservas) {
    const reservasRouter = express.Router();

    reservasRouter.use(prepararSalas);

    reservasRouter.get("/", controladorReservas.listarReservas);

    reservasRouter.get("/nueva", controladorReservas.mostrarFormulario);

    reservasRouter.get("/:id/editar", controladorReservas.mostrarEdicion);

    reservasRouter.post("/:id/editar", controladorReservas.guardarEdicion);

    reservasRouter.get("/:id/estado", controladorReservas.mostrarCambioParcial);

    reservasRouter.post("/:id/estado", controladorReservas.guardarCambioParcial);

    reservasRouter.get("/:id/eliminar", controladorReservas.mostrarConfirmacionEliminacion);

    reservasRouter.post("/:id/eliminar", controladorReservas.eliminarReserva);

    reservasRouter.get("/:id", controladorReservas.mostrarDetalle);

    reservasRouter.post("/", validarReserva, controladorReservas.crear);
    
    return reservasRouter;
}

module.exports = { crearRutasReservas };