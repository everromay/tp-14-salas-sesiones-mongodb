const mongoose = require('mongoose');
const { Reserva } = require('../modelos/reserva');

function representarReserva(reserva) {
    const formatoReserva = {
        id: reserva._id.toString(),
        estudiante: reserva.estudiante,
        email: reserva.email,
        sala: reserva.sala,
        fecha: reserva.fecha,
        turno: reserva.turno,
        personas: reserva.personas,
        estado: reserva.estado
    }
    return formatoReserva;
}

function escaparTexto(texto) {
    const especiales = "\\^$.*+?()[]{}|";
    let literal = "";

    for (const caracter of texto) {
        if (especiales.includes(caracter)) literal += "\\";
        literal += caracter;
    }

    return literal;
}

function comprobarId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        const error = new Error("El ID de la reserva no es válido.");
        error.codigo = "ID_INVALIDO";
        throw error;
    }
}

function crearServicioReservasMongo() {
    async function listar(sala, turno) {
        const filtroReserva = {};
        if (sala !== undefined) {
            if (typeof sala !== "string" || !sala.trim()) {
                const error = new Error("Sala no válida");
                error.codigo = "FILTRO_INVALIDO";
                throw error;
            }
            filtroReserva.sala = sala.trim();
        }

        if (turno !== undefined) {
            if (typeof turno !== "string" || !turno.trim()) {
                const error = new Error("Turno no válido");
                error.codigo = "FILTRO_INVALIDO";
                throw error;
            }
            filtroReserva.turno = turno.trim();
        }
        const documentos = await Reserva.find(filtroReserva).lean();
        return documentos.map(representarReserva);
    }

    async function contar() {
        return await Reserva.countDocuments({});
    }

    async function obtenerPorId(id, ) {
        comprobarId(id);
        const documento = await Reserva.findById(id).lean();
        return documento ? representarReserva(documento) : null;
    }

    async function crear(datos,) {
        const documento = await Reserva.create({
            estudiante: datos.estudiante,
            email: datos.email,
            sala: datos.sala,
            fecha: datos.fecha,
            turno: datos.turno,
            personas: datos.personas,
        });
        return representarReserva(documento);
    }

    async function reemplazar(id, datos) {
        comprobarId(id);

        const documento = await Reserva.findByIdAndUpdate(
            id,
            {
                estudiante: datos.estudiante,
                email: datos.email,
                sala: datos.sala,
                fecha: datos.fecha,
                turno: datos.turno,
                personas: datos.personas,
                estado: datos.estado,
            },
            {
                new: true,
                runValidators: true,
                upsert: false,
            }
        );

        return documento ? representarReserva(documento) : null;
    }

    async function actualizar(id, datos) {
        comprobarId(id);

        const cambios = {};

        for (const campo of ["personas", "estado"]) {
            if (Object.hasOwn(datos, campo)) {
                cambios[campo] = datos[campo];
            }
        }

        if (Object.keys(cambios).length === 0) {
            const error = new Error("Actualización vacía.");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }

        const documento = await Reserva.findOneAndUpdate(
            { _id: id },
            { $set: cambios },
            {
                runValidators: true,
                returnDocument: "after",
                upsert: false,
            },
        );

        return documento ? representarReserva(documento) : null;
    }

    async function eliminar(id) {
        comprobarId(id);

        const resultado = await Reserva.deleteOne({ _id: id });

        return resultado.deletedCount === 1;
    }

    async function buscar(criterios) {
        const filtro = {};

        if (criterios.q !== "") {
            filtro.estudiante = {
                $regex: escaparTexto(criterios.q),
                $options: "i",
            };
        }

        if (criterios.sala !== "") {
            filtro.sala = criterios.sala;
        }

        let ordenMongo = { estudiante: 1, _id: 1 };

        if (criterios.orden === "personas-asc") {
            ordenMongo = { personas: 1, _id: 1 };
        }

        if (criterios.orden === "personas-desc") {
            ordenMongo = { personas: -1, _id: 1 };
        }

        const { pagina, limite } = criterios;
        const salto = (pagina - 1) * limite;

        const total = await Reserva.countDocuments(filtro);

        const documentos = await Reserva.find(filtro)
            .sort(ordenMongo)
            .skip(salto)
            .limit(limite)
            .lean();

        return {
            datos: documentos.map(representarReserva),
            pagina,
            limite,
            total,
            paginas: Math.ceil(total / limite),
        };
    }

    async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
        const filtro = {};
        if (sala !== undefined) {
            filtro.sala = sala.trim();
        }
        let ordenamiento = { estudiante: 1, _id: 1 };
        if (orden === "personas-asc") {
            ordenamiento = { personas: 1, _id: 1 };
        }
        if (orden === "personas-desc") {
            ordenamiento = { personas: -1, _id: 1 };
        }
        const salto = (pagina - 1) * limite;
        const total = await Reserva.countDocuments(filtro);
        const documentos = await Reserva.find(filtro)
            .sort(ordenamiento)
            .skip(salto)
            .limit(limite)
            .lean();

        return {
            datos: documentos.map(representarReserva),
            pagina,
            limite,
            total,
            paginas: Math.ceil(total / limite),
        };
    }

    return {
        listar,
        contar,
        obtenerPorId,
        crear,
        reemplazar,
        actualizar,
        eliminar,
        consultar,
        buscar
    };
}

module.exports = { crearServicioReservasMongo }