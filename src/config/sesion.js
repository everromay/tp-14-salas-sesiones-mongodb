const session = require("express-session");
const MongoStore = require("connect-mongo");
const mongoose = require("mongoose");


const nombreCookie = "reservas.sid";

const opcionesCookie = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

function crearSesion() {
  const almacen = MongoStore.create({
    client: mongoose.connection.getClient(),
    collectionName: "sesiones",
  });

  return session({
    name: nombreCookie,
    secret: process.env.SESSION_SECRET,
    store: almacen,
    resave: false,
    saveUninitialized: false,
    cookie: {
      ...opcionesCookie,
      maxAge: 60 * 60 * 1000,
    },
  });
}

function compartirUsuario(req, res, next) {

  res.locals.usuario = req.session.usuario ?? null;

  res.set("Cache-Control", "no-store");

  next();
}

module.exports = {
  crearSesion,
  nombreCookie,
  opcionesCookie,
  compartirUsuario
};