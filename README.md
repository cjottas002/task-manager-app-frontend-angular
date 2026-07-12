# Task Manager Web

Aplicación web para la gestión de tareas personales, desarrollada con Angular y conectada a la API de `task-manager-app-java-backend`.

## Stack

- Angular 20
- TypeScript 5.9 en modo estricto
- RxJS 7.8
- Signals
- Reactive Forms
- SCSS
- Karma y Jasmine
- Playwright
- Nginx
- Docker y Docker Compose

## Funcionalidades

- Autenticación mediante access token y refresh token.
- Renovación automática de sesión con un único refresh concurrente.
- Revocación del refresh token al cerrar sesión.
- Rutas privadas mediante guards funcionales.
- Listado paginado y filtrado de tareas.
- Creación, edición, finalización, reapertura y eliminación.
- Control de concurrencia optimista mediante `ETag` e `If-Match`.
- Tratamiento de errores `application/problem+json` conforme a RFC 9457.
- Estados de carga, error, vacío y confirmación.
- Interfaz responsive y accesible.

## Requisitos

- Node.js 24
- npm 11
- Chrome
- Docker con Docker Compose, si se utiliza el despliegue en contenedor
- `task-manager-app-java-backend` disponible en `http://localhost:8080`

## Configuración

La configuración de la API se encuentra en los environments de Angular:

```text
src/environments/environment.ts
src/environments/environment.production.ts
```

Configuración local predeterminada:

```text
API:      http://localhost:8080/api/v1
Frontend: http://localhost:4200
```

El origen público del frontend debe estar incluido en `CORS_ALLOWED_ORIGINS` en el backend.

## Desarrollo local

```bash
npm ci
npm start
```

La aplicación estará disponible en [http://localhost:4200](http://localhost:4200).

Credenciales del perfil de demostración:

```text
Usuario: demo
Contraseña: demo1234
```

## Scripts

| Comando                | Descripción                                               |
| ---------------------- | --------------------------------------------------------- |
| `npm start`            | Inicia el servidor de desarrollo.                         |
| `npm run build`        | Genera el build optimizado de producción.                 |
| `npm test`             | Ejecuta tests unitarios, de integración y de componentes. |
| `npm run test:watch`   | Ejecuta los tests en modo observación.                    |
| `npm run test:e2e`     | Ejecuta los flujos E2E contra la API real.                |
| `npm run lint`         | Analiza TypeScript y plantillas Angular.                  |
| `npm run format`       | Formatea el repositorio con Prettier.                     |
| `npm run format:check` | Verifica el formato sin modificar archivos.               |

## Arquitectura

```text
src/app
├── core
│   ├── auth
│   ├── config
│   ├── http
│   └── layout
├── shared
│   └── ui
└── features
    ├── authentication
    │   ├── data-access
    │   ├── domain
    │   └── pages
    └── tasks
        ├── data-access
        ├── domain
        └── pages
```

### Core

Contiene responsabilidades transversales de la aplicación:

- Gestión de sesión.
- Guards e interceptor HTTP.
- Almacenamiento de tokens.
- Configuración de API.
- Normalización de errores.
- Layout autenticado.

### Features

Cada feature separa acceso a datos, dominio y páginas. Los contratos HTTP permanecen en `data-access` y se convierten mediante mappers explícitos antes de llegar a la interfaz.

### Shared UI

El sistema visual se implementa mediante componentes propios:

- `UiButton`
- `UiInput`
- `UiTextarea`
- `UiSelect`
- `UiBadge`
- `UiSpinner`
- `UiAlert`
- `UiDialog`
- `UiPagination`

Las features no dependen directamente de librerías UI externas.

## Autenticación

El interceptor añade el access token a las peticiones protegidas. Ante una respuesta `401`:

1. Se inicia o reutiliza la operación de refresh en curso.
2. El backend rota el refresh token.
3. La petición original se reintenta una sola vez.
4. Si el refresh falla, se elimina la sesión y se redirige a `/login`.

Los tokens se almacenan detrás de la abstracción `TokenStorage`. La implementación actual utiliza `sessionStorage` para el entorno de demostración.

Para producción se recomienda gestionar el refresh token mediante una cookie `HttpOnly`, `Secure` y `SameSite`, junto con la configuración correspondiente de CORS y protección CSRF.

## Testing

La suite cubre:

- Mappers y modelos de dominio.
- Stores basados en Signals.
- Guards funcionales.
- Interceptor y refresh concurrente.
- Contratos HTTP mediante `HttpTestingController`.
- Formularios y componentes.
- Flujos E2E de autenticación y gestión de tareas.

Los tests siguen el patrón Arrange, Act, Assert.

Los E2E de Playwright validan:

1. Login.
2. Creación de tarea.
3. Cambio de estado y filtrado.
4. Edición.
5. Eliminación.
6. Logout.

## Docker

La imagen utiliza un build multi-stage:

1. Node.js compila la aplicación Angular.
2. Nginx sirve los archivos estáticos como usuario sin privilegios.

```bash
docker compose up --build --detach
docker compose ps
```

Healthcheck:

```text
GET http://localhost:4200/healthz
```

El puerto público puede configurarse mediante `FRONTEND_PORT`:

```bash
FRONTEND_PORT=4300 docker compose up --build --detach
```

Para detener el servicio:

```bash
docker compose down
```

La configuración del contenedor incluye:

- Usuario no privilegiado.
- Filesystem de solo lectura.
- Eliminación de capabilities Linux.
- `no-new-privileges`.
- Límite de procesos.
- `tmpfs` para archivos temporales.
- Fallback de Nginx para rutas SPA.
- Caché inmutable para assets versionados.

## CI/CD

### Integración continua

`.github/workflows/ci.yml` se ejecuta en pull requests, actualizaciones de `main` y ejecuciones manuales.

Incluye:

- Instalación reproducible con `npm ci`.
- Verificación de formato y lint.
- Tests con Chrome Headless y cobertura.
- Build de producción.
- Publicación temporal del build y la cobertura.
- Validación y smoke test de la imagen Docker.
- E2E contra `task-manager-app-java-backend` levantado mediante Docker Compose.

El workflow busca el backend en:

```text
<github.repository_owner>/task-manager-app-java-backend
```

Cuando el backend se encuentre bajo otro propietario, debe configurarse la variable de Actions `BACKEND_REPOSITORY` con el formato `propietario/repositorio`.

Para repositorios privados también debe configurarse `BACKEND_REPOSITORY_TOKEN` con permiso de lectura de contenidos.

### Entrega continua

`.github/workflows/cd.yml` publica la imagen en GitHub Container Registry al actualizar `main`, crear un tag `v*` o ejecutar el workflow manualmente.

La imagen se genera para:

- `linux/amd64`
- `linux/arm64`

Etiquetas publicadas:

```text
ghcr.io/<propietario>/task-manager-app-angular-frontend:main
ghcr.io/<propietario>/task-manager-app-angular-frontend:latest
ghcr.io/<propietario>/task-manager-app-angular-frontend:sha-<commit>
ghcr.io/<propietario>/task-manager-app-angular-frontend:<version>
```

El pipeline genera SBOM y procedencia del build. Las Actions externas están fijadas por SHA y Dependabot revisa semanalmente npm, Docker y GitHub Actions.

## Seguridad

- No se registran tokens ni credenciales en logs.
- Las peticiones de autenticación quedan fuera del ciclo del interceptor general.
- Las peticiones fallidas se reintentan como máximo una vez.
- Las imágenes base están fijadas mediante digest.
- El contenedor se ejecuta sin privilegios y con filesystem de solo lectura.
- Los estados de autenticación de Playwright y los archivos `.env` están excluidos del repositorio.

## Repositorios relacionados

- Backend: `task-manager-app-java-backend`
- Frontend: `task-manager-app-angular-frontend`
