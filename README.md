# Proyecto Base

Stack completo listo para iniciar proyectos empresariales con:

- **Backend**: Node.js + Express + Sequelize (MySQL), autenticación JWT, migraciones, seeders, perfil propio, historial de actividad, notificaciones y panel de usuarios con rol `admin` / `user`.
- **Frontend**: React 19 + Vite, React Router y UI basada en MUI. Panel responsivo con login, navbar, sidebar, perfil, actividad y gestión de usuarios.

## Estructura
```
Proyecto Base/
- server/   # API REST (Express + Sequelize)
- client/   # Frontend React
```

## Backend rapido
```bash
cd server
cp .env.example .env   # ajusta credenciales MySQL
npm install
npm run db:create      # crea la base si no existe
npm run db:migrate
npm run db:seed
npm run dev
```
Usuario sembrado: `admin@proyecto-base.dev` / `Admin123!`.

## Frontend rapido
```bash
cd client
cp .env.example .env   # apunta a la URL del backend
npm install
npm run dev
```

## Docker
La forma más profesional de levantar todo es con Docker Compose:

```bash
docker compose up --build
```

Esto levanta:
- `MySQL` en `3306`
- `server` en `4000`
- `client` en `8080`

El frontend queda en `http://localhost:8080` y Nginx proxy-pasa `/api/v1` y `/uploads` al backend.

Si quieres cambiar SMTP o credenciales, ajusta las variables en el entorno antes de levantar los contenedores.

## Scripts clave
- server: `npm run dev`, `npm run build`, `npm start`, `npm run db:migrate`, `npm run db:seed`, `npm run db:reset`
- client: `npm run dev`, `npm run build`, `npm run preview`

## Comunicacion API
El frontend consume el backend via REST usando la variable `VITE_API_URL` (por defecto `http://localhost:4000/api/v1`).

Consulta `server/README.md` para detalles adicionales de la API.
