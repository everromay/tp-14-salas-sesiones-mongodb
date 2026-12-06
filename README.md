# TP 14 - Reservas de Salas con Autenticación y Sesiones

Continuación del TP13 de Reservas de Salas.

Se agregó:

- Registro de usuarios.
- Inicio de sesión.
- Cierre de sesión.
- Persistencia de sesiones en MongoDB.
- Protección de escrituras en Web y API.

Las consultas continúan siendo públicas.

---

# Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- EJS
- bcryptjs
- express-session
- connect-mongo

---

# Instalación

Clonar el repositorio:

git clone URL_DEL_REPOSITORIO

Ingresar al proyecto:

cd tp-14-salas-sesiones-mongodb

Instalar dependencias:

npm install

---

# Variables de entorno

Crear un archivo .env a partir de .env.example

.env.example

PORT=3000
NODE_ENV=development
MONGODB_URI=
SESSION_SECRET=

---

# Generar SESSION_SECRET

Ejecutar:

node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Copiar el valor generado en SESSION_SECRET.

---

# Ejecución

npm run start:local

Aplicación disponible en:

http://localhost:3000

---

# Estructura principal

src/

- modelos
  - reserva.js
  - usuario.js

- servicios
  - reservas.js
  - usuarios.js

- controladores
  - reservas.js
  - auth.js

- middleware
  - autenticacion.js

- rutas
  - reservas.js
  - reservas-api.js
  - auth.js

- config
  - sesion.js

---

# Credenciales utilizadas para pruebas

Todas las cuentas y contraseñas utilizadas son ficticias.

Ejemplo:

Email:
estudiante@example.com

Contraseña:
Aula-14-clave-demo

---

# Preguntas conceptuales

## ¿Qué se guarda en usuarios?

Se guarda el email y el hash de la contraseña.

No se almacena la contraseña original.

## ¿Qué se guarda en sesiones?

Se guarda la información temporal de la sesión autenticada y su vencimiento.

## ¿Por qué no comparamos dos hashes nuevos?

Porque bcrypt genera una sal aleatoria. Dos hashes generados desde la misma contraseña pueden ser distintos.

Por eso se utiliza bcrypt.compare().

## ¿Qué envía la cookie?

Envía el identificador de la sesión.

No contiene la contraseña ni el hash.

## ¿Por qué registrar no inicia sesión?

Porque registrar una cuenta y autenticar un usuario son operaciones distintas.

Una cuenta puede crearse hoy e iniciar sesión más adelante.

## ¿Qué se invalida al salir?

Se destruye la sesión activa y se elimina la cookie del cliente.

La cuenta de usuario permanece en la base de datos.

---

# Matriz de comprobaciones
| Prueba | Resultado esperado | Resultado observado |
|----------|----------|----------|
| POST /api/auth/registro válido | 201 | Correcto |
| POST /api/auth/registro repetido | 409 | Correcto |
| POST /api/auth/login válido | 200 | Correcto |
| POST /api/auth/login inválido | 401 | Correcto |
| GET /api/auth/sesion autenticado | 200 | Correcto |
| GET /api/auth/sesion sin sesión | 401 | Correcto |
| POST /api/auth/salir | 204 | Correcto |
| POST /api/reservas sin sesión | 401 | Correcto |
| PUT /api/reservas sin sesión | 401 | Correcto |
| PATCH /api/reservas sin sesión | 401 | Correcto |
| DELETE /api/reservas sin sesión | 401 | Correcto |
| GET /reservas | Público | Correcto |
| GET /reservas/nueva sin sesión | 303 | Correcto |
| GET /reservas/nueva con sesión | 200 | Correcto |
| Crear reserva con sesión | Reserva creada | Correcto |
| Editar reserva con sesión | Reserva modificada | Correcto |
| Cambiar estado con sesión | Estado actualizado | Correcto |
| Eliminar reserva con sesión | Reserva eliminada | Correcto |
# Verificaciones Web

- Registro de usuario exitoso.
- Inicio de sesión exitoso.
- Visualización del email en el encabezado.
- Cierre de sesión exitoso.
- Protección de formularios de alta.
- Protección de formularios de edición.
- Protección de formularios de cambio de estado.
- Protección de formularios de eliminación.
- Búsqueda pública por estudiante.
- Filtro público por sala.
- Paginación pública.
# Verificaciones API

- Registro mediante JSON.
- Login mediante JSON.
- Recuperación del usuario autenticado.
- Logout mediante API.
- Protección de POST.
- Protección de PUT.
- Protección de PATCH.
- Protección de DELETE.
- Consultas públicas.