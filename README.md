# tallerTEP

Servidor NestJS para catalogar muestras geológicas y anomalías biológicas halladas durante la exploración planetaria.

## Requisitos previos

- Node.js 20 o superior. Se recomienda instalar una versión LTS.
- npm, incluido con Node.js.

Comprueba que Node.js y npm estén disponibles:

```bash
node --version
npm --version
```

No es necesario instalar Nest CLI globalmente; el proyecto usa la versión local declarada en `package.json`.

## Instalación

Clona el repositorio y entra en su carpeta:

```bash
git clone https://github.com/fasanomarce/tallerTEP.git
cd tallerTEP
```

Instala las dependencias del proyecto:

```bash
npm install
```

Este comando instala los paquetes de ejecución y desarrollo indicados en `package.json`, y actualiza `package-lock.json`. Entre los paquetes principales se encuentran:

- NestJS (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`).
- GraphQL para NestJS (`@nestjs/graphql`, `@nestjs/apollo`), Apollo Server 5 y `graphql`.
- Integración de Apollo con Express 5 (`@as-integrations/express5` 1.x), compatible con Apollo Server 5.
- Validación de entradas (`class-validator`, `class-transformer`).
- Herramientas de desarrollo y pruebas (`@nestjs/cli`, TypeScript, Jest y `ts-jest`).

No instales `@as-integrations/express5` sin especificar versión por separado: la versión 2.x requiere Apollo Server 6. La dependencia compatible ya está declarada en `package.json`.

## Ejecutar en modo desarrollo

Desde la raíz del proyecto:

```bash
npm run start:dev
```

El servidor permanece ejecutándose y se reinicia al detectar cambios. Al iniciar expone:

- **Interfaz Web:** `http://localhost:3000/`
- **API REST:** `http://localhost:3000/api/samples`
- **API GraphQL (Playground):** `http://localhost:3000/graphql`

Ambas APIs comparten el mismo servicio en memoria (`SamplesService`), por lo que cualquier muestra creada, editada o eliminada en REST se refleja de inmediato en GraphQL y en la interfaz web. Para detener el servidor, pulsa `Ctrl+C` en la terminal.

Por defecto, el servidor escucha en el puerto `3000`. Se puede cambiar mediante la variable de entorno `PORT`. En PowerShell:

```powershell
$env:PORT = "3001"
npm run start:dev
```

Con ese ejemplo, los endpoints quedan en `http://localhost:3001/`, `http://localhost:3001/api/samples` y `http://localhost:3001/graphql`.

## Compilar y ejecutar en modo producción

`start:prod` ejecuta el JavaScript compilado; primero hay que generar la carpeta `dist`:

```bash
npm run build
npm run start:prod
```

Nest compila el punto de entrada en `dist/main.js`. Si aparece un error indicando que no encuentra ese archivo, revisa que `npm run build` haya terminado correctamente antes de iniciar producción.

## Pruebas

Ejecuta las pruebas unitarias:

```bash
npm test -- --runInBand
```

## Modelo de muestra

- `id`: identificador único generado por el servidor (UUID).
- `title` y `description`: título y descripción.
- `status`: `Quarantined`, `Scanning`, `Cataloged` o `Decommissioned` (en GraphQL: `QUARANTINED`, `SCANNING`, `CATALOGED`, `DECOMMISSIONED`).
- `properties`: lista de propiedades detectadas (`Radioactive`, `Organic`, `Crystalline`, `Volatile`; en GraphQL: `RADIOACTIVE`, `ORGANIC`, `CRYSTALLINE`, `VOLATILE`).
- `collectedAt`: fecha y hora de recolección en formato ISO 8601.
- `sector`: `Cráter Norte`, `Subsuelo Alpha` o `Zona Abisal` (en GraphQL: `NORTH_CRATER`, `ALPHA_SUBSURFACE`, `ABYSSAL_ZONE`).

## Operaciones REST

La API REST se encuentra bajo `/api/samples` y recibe/devuelve JSON usando los valores exactos de los enums definidos en el enunciado.

| Método | Ruta | Descripción | Código de éxito |
| --- | --- | --- | --- |
| `GET` | `/api/samples` | Lista todas las muestras. Admite filtros opcionales `?status=`, `?sector=`, `?property=`. | `200 OK` |
| `GET` | `/api/samples/:id` | Consulta una muestra por su identificador único. | `200 OK` |
| `POST` | `/api/samples` | Crea una nueva muestra en el catálogo. | `201 Created` |
| `PUT` | `/api/samples/:id` | Reemplaza todos los campos de una muestra existente. | `200 OK` |
| `PATCH` | `/api/samples/:id` | Actualiza parcialmente uno o más campos de una muestra existente. | `200 OK` |
| `DELETE` | `/api/samples/:id` | Elimina una muestra y devuelve el registro eliminado. | `200 OK` |

Crear una muestra:

```bash
curl -X POST http://localhost:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cristal de la zona abisal",
    "description": "Fragmento con estructura cristalina.",
    "status": "Scanning",
    "properties": ["Crystalline", "Volatile"],
    "collectedAt": "2026-12-16T12:00:00.000Z",
    "sector": "Zona Abisal"
  }'
```

Consultar todas las muestras (o filtrar por estado, sector o propiedad):

```bash
curl http://localhost:3000/api/samples
curl "http://localhost:3000/api/samples?status=Scanning&sector=Zona%20Abisal"
```

Consultar una muestra por ID:

```bash
curl http://localhost:3000/api/samples/ID_DE_LA_MUESTRA
```

Actualizar parcialmente una muestra (`PATCH`):

```bash
curl -X PATCH http://localhost:3000/api/samples/ID_DE_LA_MUESTRA \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Cataloged"
  }'
```

Reemplazar completamente una muestra (`PUT`):

```bash
curl -X PUT http://localhost:3000/api/samples/ID_DE_LA_MUESTRA \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cristal catalogado",
    "description": "Confirmado tras análisis espectral.",
    "status": "Cataloged",
    "properties": ["Crystalline"],
    "collectedAt": "2026-12-16T15:00:00.000Z",
    "sector": "Cráter Norte"
  }'
```

Eliminar una muestra:

```bash
curl -X DELETE http://localhost:3000/api/samples/ID_DE_LA_MUESTRA
```

Formato uniforme de error HTTP (gestionado por `HttpExceptionFilter`):

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "Sample with id \"ID_INEXISTENTE\" was not found",
  "path": "/api/samples/ID_INEXISTENTE",
  "method": "GET",
  "timestamp": "2026-12-17T04:15:45.945Z"
}
```

## Operaciones GraphQL

Usa las consultas y mutaciones en GraphQL Playground. Los nombres de los valores enum se escriben en mayúsculas, tal como se muestra en los ejemplos.

Consultar todas las muestras:

```graphql
query {
  samples {
    id
    title
    description
    status
    properties
    collectedAt
    sector
  }
}
```

Consultar una muestra:

```graphql
query {
  sample(id: "ID_DE_LA_MUESTRA") {
    id
    title
    status
  }
}
```

Crear una muestra:

```graphql
mutation {
  createSample(input: {
    title: "Cristal de la zona abisal"
    description: "Fragmento con estructura cristalina."
    status: SCANNING
    properties: [CRYSTALLINE, VOLATILE]
    collectedAt: "2026-12-16T12:00:00.000Z"
    sector: ABYSSAL_ZONE
  }) {
    id
    title
    status
  }
}
```

Editar una muestra (todos los campos excepto `id` son opcionales):

```graphql
mutation {
  updateSample(input: {
    id: "ID_DE_LA_MUESTRA"
    status: CATALOGED
  }) {
    id
    title
    status
  }
}
```

Eliminar una muestra (devuelve el registro eliminado):

```graphql
mutation {
  deleteSample(id: "ID_DE_LA_MUESTRA") {
    id
    title
  }
}
```

## Programación Orientada a Aspectos (AOP) y Logging

Las responsabilidades transversales se implementan separadas de la lógica de negocio siguiendo AOP en NestJS:

- **Validación global (`ValidationPipe`)**: valida y transforma DTOs (`class-validator` y `class-transformer`) con `whitelist`, `transform` y `forbidNonWhitelisted` antes de entrar a controladores y resolvers.
- **Logging REST (`HttpLoggingInterceptor`)**: interceptor global que audita únicamente el contexto HTTP, registrando método, ruta, código de estado, latencia en milisegundos y errores (`warn` para 4xx y `error` para 5xx).
- **Logging GraphQL (`GraphqlLoggingInterceptor`)**: interceptor global que audita únicamente el contexto GraphQL, registrando la finalización y los errores de cada resolver.
- **Normalización de errores HTTP (`HttpExceptionFilter`)**: filtro aplicado al controlador REST que estandariza el cuerpo JSON de las excepciones HTTP (`statusCode`, `error`, `message`, `path`, `method`, `timestamp`).

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run start` | Inicia el servidor una vez, sin modo watch. |
| `npm run start:dev` | Inicia el servidor en desarrollo y observa cambios. |
| `npm run build` | Compila el servidor en `dist/`. |
| `npm run start:prod` | Ejecuta el servidor compilado; requiere haber ejecutado `npm run build`. |
| `npm test -- --runInBand` | Ejecuta las pruebas unitarias en serie. |

## Estructura del proyecto

```text
src/
  backend/
    common/
      filters/             # Filtro AOP para respuestas de error HTTP
      interceptors/        # Interceptores globales de logging (REST y GraphQL)
    samples/
      dto/                 # DTOs de validación REST e inputs GraphQL
      models/              # Modelo compartido de muestra planetaria
      sample.enums.ts      # Enums del dominio
      samples.controller.ts# Controlador de la API REST (/api/samples)
      samples.resolver.ts  # Resolver de la API GraphQL (/graphql)
      samples.service.ts   # Servicio CRUD compartido en memoria
      samples.module.ts
    app.module.ts
    main.ts
  frontend/                # Interfaz web estática (HTML, CSS y JS) para REST y GraphQL
```

## GitFlow

Se usan `main` como rama estable, `develop` como rama de integración y ramas `feature/<nombre>` creadas desde `develop` para cada funcionalidad (por ejemplo, `feature/graphql-api` y `feature/rest-api`). Las versiones se preparan en ramas `release/<version>` y se integran en `main` y `develop`.
