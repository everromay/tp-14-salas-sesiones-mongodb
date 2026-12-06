const mongoose = require("mongoose");
const { leerUriMongo } = require("./entorno");
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function conectarBaseDatos() {
    await mongoose.connect(leerUriMongo(), {
        serverSelectionTimeoutMS: 5000,
    });
}

async function desconectarBaseDatos() {
    await mongoose.disconnect();
}

function describirErrorConexion(error) {
  const nombre = error && error.name ? error.name : "Error";
  const codigo = error && error.code ? error.code : "sin código";
  const operacion = error && error.syscall ? error.syscall : "no identificada";

  console.error(`Tipo de error: ${nombre}`);
  console.error(`Código: ${codigo}`);
  console.error(`Operación DNS/red: ${operacion}`);
  console.error(`Mensaje del error: ${error.message}`);

  if (
    ["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ETIMEDOUT"].includes(codigo)
  ) {
    console.error(
      "Revise la resolución DNS, el acceso de red y la lista de IP permitidas en Atlas.",
    );
  } else if (nombre === "MongoServerError" || codigo === 18) {
    console.error(
      "Posible fallo de autenticación: revise usuario y contraseña de Atlas.",
    );
  } else {
    console.error(
      "Revise MONGODB_URI, la configuración de Atlas y el acceso al clúster.",
    );
  }
}

module.exports = { conectarBaseDatos, desconectarBaseDatos, describirErrorConexion };