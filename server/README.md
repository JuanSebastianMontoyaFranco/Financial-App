# Proyecto Base - Backend

Backend Node.js + Express + Sequelize listo para MySQL, con autenticacion JWT y arquitectura MVC.

## Requisitos
- Node.js 18+
- MySQL 8+

## Configuracion
1. Copia `.env.example` a `.env` y ajusta las credenciales de MySQL.
2. Instala dependencias: `npm install`
3. Crea la base si no existe: `npm run db:create`
4. Ejecuta migraciones: `npm run db:migrate`
5. Ejecuta seeders (crea admin por defecto): `npm run db:seed`
6. Inicia en desarrollo: `npm run dev`

El usuario sembrado es `admin@proyecto-base.dev` con contrasena `Admin123!`.

## Scripts disponibles
- `npm run dev`: ts-node-dev con recarga
- `npm run build`: compila a `dist/`
- `npm start`: ejecuta el build
- `npm run db:migrate`: aplica migraciones
- `npm run db:seed`: aplica seeders
- `npm run db:reset`: rehace todo desde cero

## Endpoints principales
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/users/create` (admin) ← crear usuarios con roles admin/collaborator/client
- `GET /api/v1/users/me`
- `GET /api/v1/users/list` (admin)
- `GET /api/v1/users/detail/:id` (admin)
- `PUT /api/v1/users/update/:id` (admin)
- `DELETE /api/v1/users/remove/:id` (admin)
- `GET /api/v1/personalization` (público): obtiene el texto/imagen configurado
- `POST /api/v1/personalization` (admin): actualiza texto o sube imagen (guardar en `/uploads`)

Incluye `/health` para chequeos rapidos.
