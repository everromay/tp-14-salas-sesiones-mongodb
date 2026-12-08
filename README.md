# TP-14 — Sistema de Reservas de Salas con Autenticación y Sesiones en MongoDB

## Descripción

Aplicación web desarrollada con Node.js, Express, EJS, MongoDB Atlas y Mongoose para gestionar reservas de salas.

Este trabajo práctico continúa el TP13 e incorpora registro de usuarios, autenticación mediante email y contraseña, sesiones persistentes en MongoDB, cierre de sesión y protección de rutas mediante middleware.

Se mantienen las funcionalidades de las unidades anteriores: creación, consulta, edición, actualización parcial y eliminación de reservas, búsqueda literal por estudiante, filtro exacto por sala, ordenamiento y paginación.

Las consultas son públicas, mientras que las operaciones de escritura requieren una sesión activa.

La aplicación dispone de una interfaz web y una API REST.

## Tecnologías utilizadas

- Node.js
- JavaScript
- Express.js
- MongoDB Atlas
- Mongoose
- EJS
- express-ejs-layouts
- Morgan
- bcryptjs
- express-session
- connect-mongo
- Postman
- ESLint
- Prettier

## Estructura del proyecto

- `src/config/`: configuración del entorno, conexión a MongoDB y sesiones.
- `src/controladores/`: controladores de reservas y autenticación.
- `src/middleware/`: autenticación, validaciones, seguimiento de solicitudes y manejo de errores.
- `src/modelos/`: modelos de reservas y usuarios de Mongoose.
- `src/rutas/`: rutas web y rutas de la API REST.
- `src/servicios/`: operaciones sobre reservas y usuarios.
- `views/`: plantillas EJS de la interfaz web.
- `views/auth/`: formularios y vistas de autenticación.
- `views/reservas/`: vistas para gestionar reservas.
- `public/`: archivos estáticos.
- `scripts/`: scripts auxiliares.

## Instalación y configuración

1. Clonar o descargar el repositorio.
2. Abrir una terminal en la carpeta del proyecto.
3. Instalar las dependencias:

```bash
npm ci
```

4. Crear el archivo `.env` en la raíz del proyecto, tomando como referencia `.env.example`.
5. Configurar las variables de entorno:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA@CLUSTER/reservas_salas_u14
SESSION_SECRET=REEMPLAZAR_POR_UN_SECRETO_ALEATORIO
```

La variable `SESSION_SECRET` debe contener un valor aleatorio de al menos 32 caracteres.

Puede generarse mediante el siguiente comando:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

El secreto debe mantenerse estable entre reinicios del servidor para conservar la validez de las cookies de sesión.

El archivo `.env` contiene información privada y no debe incluirse en el repositorio.

## Base de datos

La base de datos utilizada es `reservas_salas_u14`.

Contiene las siguientes colecciones:

| Colección | Descripción |
|---|---|
| `reservas` | Reservas de salas |
| `usuarios` | Cuentas de usuarios registrados |
| `sesiones` | Sesiones administradas mediante connect-mongo |

## Ejecución

Iniciar el servidor mediante:

```bash
npm start
```

También puede ejecutarse directamente con:

```bash
node --env-file=.env src/index.js
```

La aplicación estará disponible en:

http://localhost:3000

## Registro de usuarios

La aplicación permite registrar usuarios mediante email y contraseña.

Las contraseñas no se almacenan en texto plano. Se utiliza bcryptjs para generar un hash antes de guardar las credenciales en MongoDB.

El email identifica de manera única a cada usuario.

El registro de una cuenta no inicia sesión automáticamente.

### Rutas web

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/auth/registro` | Mostrar formulario de registro |
| POST | `/auth/registro` | Registrar un usuario |

### Respuestas de la API

- HTTP 201: usuario registrado correctamente.
- HTTP 400: datos inválidos.
- HTTP 409: email registrado anteriormente.

## Autenticación de usuarios

El inicio de sesión permite comprobar las credenciales de un usuario registrado.

La contraseña recibida se compara con el hash almacenado mediante bcryptjs.

Cuando las credenciales son correctas, se regenera la sesión para evitar ataques de fijación de sesión.

Posteriormente, se almacenan los datos necesarios del usuario en `req.session.usuario` y se guarda la sesión antes de responder al cliente.

### Rutas web

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/auth/login` | Mostrar formulario de inicio de sesión |
| POST | `/auth/login` | Autenticar al usuario |

Cuando el inicio de sesión web es correcto, el servidor responde con HTTP 303 y redirige al listado de reservas.

### Respuestas de la API

- HTTP 200: autenticación correcta.
- HTTP 400: datos inválidos.
- HTTP 401: credenciales incorrectas.

## Sesiones persistentes

Las sesiones se administran mediante express-session y se almacenan en MongoDB utilizando connect-mongo.

Se reutiliza la conexión existente de Mongoose para acceder a la base de datos.

La configuración se encuentra en:

`src/config/sesion.js`

### Configuración de la cookie

| Propiedad | Valor |
|---|---|
| Nombre | `reservas.sid` |
| httpOnly | `true` |
| sameSite | `lax` |
| secure | `true` en producción |
| path | `/` |
| maxAge | 1 hora |
| resave | `false` |
| saveUninitialized | `false` |

La cookie contiene el identificador de sesión firmado, mientras que los datos de la sesión se almacenan en MongoDB.

El almacenamiento persistente permite recuperar sesiones válidas después de reiniciar el servidor.

Las sesiones del navegador y de Postman son independientes, ya que cada cliente administra sus propias cookies.

## Consulta de la sesión

La API permite consultar el usuario autenticado mediante:

`GET /api/auth/sesion`

Si existe una sesión activa, devuelve HTTP 200 junto con los datos del usuario.

Ejemplo:

```json
{
  "usuario": {
    "id": "IDENTIFICADOR_DEL_USUARIO",
    "email": "estudiante@example.com"
  }
}
```

Si no existe una sesión activa, devuelve HTTP 401:

```json
{
  "error": "Iniciá sesión."
}
```

## Cierre de sesión

El cierre de sesión elimina la sesión almacenada en MongoDB y solicita al cliente que elimine la cookie `reservas.sid`.

La cuenta del usuario permanece almacenada en la colección `usuarios`.

Se utilizan los métodos:

- `req.session.destroy()`
- `res.clearCookie()`

### Rutas de cierre de sesión

| Método | Ruta | Respuesta |
|---|---|---|
| POST | `/auth/salir` | HTTP 303, redirección al login |
| POST | `/api/auth/salir` | HTTP 204, sin cuerpo |

## Middleware de autenticación

El middleware `exigirSesion` se encuentra en:

`src/middleware/auth.js`

Comprueba la existencia de un usuario autenticado en `req.session.usuario`.

Si existe una sesión activa, permite continuar mediante `next()`.

Si no existe una sesión activa:

- Las solicitudes de la API reciben HTTP 401 con una respuesta JSON.
- Las solicitudes web reciben HTTP 303 y son redirigidas a `/auth/login`.

El middleware se ejecuta antes de las validaciones y los controladores de las operaciones protegidas.

## Funcionalidades de la aplicación web

### Crear reservas

Permite registrar una nueva reserva mediante un formulario web.

Cada reserva contiene los siguientes campos:

- Estudiante.
- Email.
- Sala.
- Fecha.
- Turno.
- Cantidad de personas.
- Estado.

Esta operación requiere autenticación.

### Listar reservas

Muestra las reservas almacenadas en MongoDB mediante un formulario GET con búsqueda, filtro, ordenamiento y límite.

Los enlaces Anterior y Siguiente conservan los criterios mediante `URLSearchParams`.

Una nueva búsqueda vuelve a la primera página y la opción Limpiar criterios restablece los valores predeterminados.

Se informa cuando no hay coincidencias o cuando la página solicitada está fuera de rango.

Esta funcionalidad es pública.

### Consultar una reserva

Permite visualizar los datos de una reserva mediante su identificador.

Esta funcionalidad es pública.

### Editar una reserva

Permite modificar todos los campos de una reserva existente.

El servidor valida los datos recibidos y utiliza `findOneAndReplace()` con las validaciones de Mongoose activadas.

Cuando la operación finaliza correctamente, el servidor responde con HTTP 303 y redirige al detalle de la reserva.

El identificador original se conserva.

Esta operación requiere autenticación.

### Cambiar parcialmente el estado

Permite modificar únicamente el estado de una reserva mediante un formulario específico.

Los estados admitidos son:

- `pendiente`
- `confirmada`

La actualización se realiza mediante `findOneAndUpdate()`.

Los demás campos permanecen sin modificaciones.

Esta operación requiere autenticación.

### Eliminar una reserva

Permite eliminar una reserva mediante una pantalla de confirmación.

- Cancelar: regresa al detalle sin eliminar la reserva.
- Confirmar: elimina la reserva mediante `deleteOne()` y redirige al listado.

La eliminación es definitiva.

Si la reserva no existe, la aplicación devuelve HTTP 404.

Esta operación requiere autenticación.

## Rutas web de reservas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/reservas` | Listar y consultar reservas | Público |
| GET | `/reservas/:id` | Consultar detalle | Público |
| GET | `/reservas/nueva` | Mostrar formulario de creación | Protegido |
| POST | `/reservas` | Crear reserva | Protegido |
| GET | `/reservas/:id/editar` | Mostrar formulario de edición | Protegido |
| POST | `/reservas/:id/editar` | Guardar edición | Protegido |
| GET | `/reservas/:id/estado` | Mostrar formulario de estado | Protegido |
| POST | `/reservas/:id/estado` | Guardar cambio de estado | Protegido |
| GET | `/reservas/:id/eliminar` | Mostrar confirmación | Protegido |
| POST | `/reservas/:id/eliminar` | Eliminar reserva | Protegido |

## Adaptación de las vistas EJS

La información del usuario autenticado se comparte con las vistas mediante `res.locals.usuario`.

Cuando existe una sesión activa, la interfaz muestra:

- Email del usuario autenticado.
- Botón Cerrar sesión.
- Enlaces para crear reservas.
- Botones de edición, cambio de estado y eliminación.

Cuando no existe una sesión activa, la interfaz muestra:

- Enlace Crear cuenta.
- Enlace Iniciar sesión.
- Listado y detalle de reservas.
- Búsqueda, filtros, ordenamiento y paginación.

Los botones de escritura permanecen ocultos para los visitantes no autenticados.

La protección efectiva de las operaciones se realiza en el servidor mediante el middleware `exigirSesion`, independientemente de la visibilidad de los botones.

## Validaciones de reservas

La aplicación comprueba que:

- El estudiante no esté vacío.
- El email contenga `@`.
- La sala sea Sala Norte, Sala Sur o Sala Multimedia.
- La fecha no esté vacía.
- El turno sea Mañana, Tarde o Noche.
- La cantidad de personas sea un número entero entre 1 y 6.
- El estado sea `pendiente` o `confirmada`.
- No se reciban campos adicionales en el reemplazo web.
- El cambio parcial de estado contenga únicamente un estado válido.

Las solicitudes inválidas devuelven HTTP 400.

Los identificadores inválidos se rechazan y las reservas inexistentes se informan mediante HTTP 404.

## API REST

### Endpoints de autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/sesion` | Consultar sesión actual |
| POST | `/api/auth/salir` | Cerrar sesión |

### Endpoints de reservas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/reservas` | Consultar reservas | Público |
| GET | `/api/reservas/consulta` | Búsqueda, filtros, orden y paginación | Público |
| GET | `/api/reservas/:id` | Consultar una reserva | Público |
| POST | `/api/reservas` | Crear una reserva | Protegido |
| PUT | `/api/reservas/:id` | Reemplazar una reserva | Protegido |
| PATCH | `/api/reservas/:id` | Actualizar parcialmente | Protegido |
| DELETE | `/api/reservas/:id` | Eliminar una reserva | Protegido |

El endpoint heredado `GET /api/reservas` conserva su contrato paginado y sus parámetros `sala`, `orden`, `pagina` y `limite`.

La consulta ampliada se encuentra en `GET /api/reservas/consulta`.

## Criterios de consulta

Se mantienen las funcionalidades desarrolladas en el TP13.

Los endpoints `GET /reservas` y `GET /api/reservas/consulta` comparten los siguientes criterios:

| Parámetro | Regla | Predeterminado |
|---|---|---|
| `q` | Fragmento literal del estudiante, máximo 60 caracteres | Vacío |
| `sala` | Coincidencia exacta, máximo 80 caracteres | Vacío |
| `orden` | `estudiante`, `personas-asc`, `personas-desc` | `estudiante` |
| `pagina` | Entero entre 1 y 1000 | 1 |
| `limite` | Entero entre 1 y 20 | 2 |

La búsqueda por estudiante no distingue mayúsculas de minúsculas, pero distingue tildes.

Los signos especiales se escapan para realizar búsquedas literales.

El filtro por sala exige igualdad exacta.

Los criterios se combinan y se eliminan los espacios exteriores.

El orden utiliza `_id` como criterio de desempate.

Se rechazan parámetros repetidos, desconocidos, no textuales y valores inválidos.

No se admiten operadores MongoDB enviados desde la URL.

La consulta utiliza:

- `countDocuments()`
- `sort()`
- `skip()`
- `limit()`

El total de páginas se calcula mediante `Math.ceil(total / limite)`.

La API devuelve un objeto JSON con `datos`, `pagina`, `limite`, `total` y `paginas`.

Una consulta sin coincidencias o una página válida fuera de rango responde HTTP 200 con `datos: []`.

Los criterios inválidos responden HTTP 400.

## Ejemplos de solicitudes

### Registro de usuario

```http
POST /api/auth/registro
```

```json
{
  "email": "estudiante@example.com",
  "clave": "CONTRASENA_DE_EJEMPLO"
}
```

### Inicio de sesión

```http
POST /api/auth/login
```

```json
{
  "email": "estudiante@example.com",
  "clave": "CONTRASENA_DE_EJEMPLO"
}
```

### Creación de una reserva

Requiere una sesión activa.

```http
POST /api/reservas
```

```json
{
  "estudiante": "Estudiante de prueba TP14",
  "email": "prueba14@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-12-10",
  "turno": "Mañana",
  "personas": 3
}
```

### Actualización parcial

Requiere una sesión activa.

```http
PATCH /api/reservas/:id
```

```json
{
  "personas": 5
}
```

### Consulta con filtros

No requiere autenticación.

```http
GET /api/reservas/consulta?q=ana&sala=Sala%20Norte&orden=personas-desc&pagina=1&limite=2
```

## Pruebas realizadas

Las pruebas se realizaron mediante el navegador y Postman.

### Registro, autenticación y sesiones

| Prueba | Resultado comprobado |
|---|---|
| Registro de usuario | Correcto |
| Almacenamiento de contraseña mediante hash | Correcto |
| Inicio de sesión web | Correcto |
| Inicio de sesión mediante API | HTTP 200 |
| Generación de cookie `reservas.sid` | Correcto |
| Consulta de sesión activa | HTTP 200 |
| Reinicio del servidor y consulta de sesión | HTTP 200 |
| Persistencia de sesiones en MongoDB | Correcto |
| Cierre de sesión web | Redirección al login |
| Cierre de sesión mediante API | HTTP 204 |
| Consulta después del cierre de sesión | HTTP 401 |

### Protección de la API REST

| Operación | Sin sesión | Con sesión |
|---|---|---|
| GET — Listar reservas | HTTP 200 | Permitido |
| POST — Crear reserva | HTTP 401 | HTTP 201 |
| PUT — Reemplazar reserva | HTTP 401 | HTTP 200 |
| PATCH — Actualizar parcialmente | HTTP 401 | HTTP 200 |
| DELETE — Eliminar reserva | HTTP 401 | HTTP 204 |

Después de eliminar la reserva de prueba, se consultó nuevamente su identificador y se obtuvo HTTP 404.

### Pruebas de la interfaz web

Se comprobó que los usuarios no autenticados pueden:

- Consultar el listado de reservas.
- Utilizar la búsqueda, filtros y paginación.
- Consultar el detalle de una reserva.

También se verificó que los botones de escritura permanecen ocultos y que el acceso directo al formulario de creación redirige al inicio de sesión.

Con una sesión activa se comprobó:

- Visualización de los botones de escritura.
- Creación de reservas.
- Edición completa.
- Cambio parcial de estado.
- Eliminación de reservas.

## Verificación del código

Para aplicar el formato establecido por Prettier:

```bash
npm run format
```

Para comprobar el formato y las reglas de calidad:

```bash
npm run check
```

Resultado final:

```text
Checking formatting...
All matched files use Prettier code style!
```

La verificación de Prettier y ESLint finalizó correctamente, sin errores ni advertencias.

## Consideraciones de seguridad

- Las contraseñas se almacenan mediante hashes generados con bcryptjs.
- Las credenciales y el secreto de sesión no se incluyen en el repositorio.
- La sesión se regenera después de una autenticación correcta.
- Las cookies utilizan las opciones httpOnly y sameSite.
- La opción secure se activa en producción.
- Las sesiones se almacenan de forma persistente en MongoDB.
- Las operaciones de escritura requieren autenticación.
- El cierre de sesión destruye la sesión y elimina la cookie.
- Las respuestas de autenticación no incluyen contraseñas ni hashes.

La implementación utiliza autenticación mediante sesiones, sin incorporar JWT, roles de usuario ni protección CSRF, funcionalidades que quedan fuera del alcance de este trabajo práctico.

## Conclusión

El TP14 amplía el sistema de reservas mediante la incorporación de registro de usuarios, autenticación segura de contraseñas y sesiones persistentes en MongoDB Atlas.

Se implementó la protección de rutas web y de la API REST mediante middleware de autenticación, manteniendo públicas las operaciones de consulta y restringiendo las operaciones de escritura a usuarios autenticados.

Se conservaron las funcionalidades CRUD, las validaciones, la búsqueda literal, los filtros, el ordenamiento y la paginación desarrollados en las unidades anteriores.

Las pruebas funcionales realizadas desde el navegador y Postman permitieron comprobar el funcionamiento de la autenticación, la persistencia de sesiones, el cierre de sesión y la protección de las operaciones de escritura.

El proyecto superó correctamente las verificaciones de Prettier y ESLint.