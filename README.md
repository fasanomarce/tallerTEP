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

El servidor permanece ejecutándose y se reinicia al detectar cambios. Abre `http://localhost:3000/graphql` en el navegador para usar GraphQL Playground. Para detenerlo, pulsa `Ctrl+C` en la terminal.

Por defecto, el servidor escucha en el puerto `3000`. Se puede cambiar mediante la variable de entorno `PORT`. En PowerShell:

```powershell
$env:PORT = "3001"
npm run start:dev
```

Con ese ejemplo, el endpoint queda en `http://localhost:3001/graphql`.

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

- `id`: identificador único generado por el servidor.
- `title` y `description`: título y descripción.
- `status`: `QUARANTINED`, `SCANNING`, `CATALOGED` o `DECOMMISSIONED`.
- `properties`: lista de propiedades detectadas (`RADIOACTIVE`, `ORGANIC`, `CRYSTALLINE`, `VOLATILE`).
- `collectedAt`: fecha y hora de recolección en formato ISO 8601.
- `sector`: `NORTH_CRATER`, `ALPHA_SUBSURFACE` o `ABYSSAL_ZONE`.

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

El backend valida las entradas con `class-validator`. Un interceptor global registra la finalización y los errores de los resolvers.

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
    common/interceptors/   # Interceptor global de logging
    samples/               # Modelo, DTOs, resolver y servicio GraphQL
    app.module.ts
    main.ts
  frontend/                # Reservado para la interfaz web
```

## GitFlow

Se usan `main` como rama estable, `develop` como rama de integración y `feature/graphql-api` para esta funcionalidad. Las nuevas funcionalidades deben trabajarse en ramas `feature/<nombre>` desde `develop`; las versiones se preparan en ramas `release/<version>` y se integran en `main` y `develop`.
