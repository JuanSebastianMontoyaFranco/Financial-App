# Backend - notas y catalogo de APIs

## 1. Vision general
- **Stack**: Node 18+, TypeScript, Express, Sequelize (MySQL), JWT para autenticacion y bcrypt para contrasenas.
- **Servidor**: `app.ts` arma cors, helmet, morgan, body parsers y expone `/uploads` (archivos subidos) y `/health` antes de montar `/api/v1`.
- **Arranque**: `index.ts` asegura conexion con la base (`connectDatabase`) y levanta el puerto definido en `.env`.

## 2. Arquitectura y flujo
- **Routes** (`src/routes`): agrupan `auth`, `users` y `personalization`. Cada ruta usa validadores y el middleware de `authenticate`/`authorize` cuando corresponde.
- **Controllers** (`src/controllers`): reciben peticiones, llaman a servicios y retornan respuestas formateadas (`successResponse`, `createdResponse`) o lanzan `ApiError`.
- **Services** (`src/services`): encapsulan la logica de datos (Sequelize), validan duplicados, hashean contrasenas y devuelven entidades sanitizadas.
- **Database**: modelos `User` y `SiteCustomization` (sequelize). Conexión definida en `src/database/sequelize.ts`.
- **Middlewares**: `authenticate`+`authorize` para JWT, `validateRequest` para errores de `express-validator`, y `errorHandler` centralizado.
- **Utils**: `token` (firma/verifica JWT), `password` (bcrypt), `sanitizeUser`, `ApiError` y `asyncHandler`.

## 3. Catalogo inicial de endpoints
Cada fila enlaza con una ficha dedicada para los detalles y notas de cada ruta.
| Metodo | Ruta | Autenticacion | Roles | Archivo de referencia |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | no | ninguno | [health](endpoints/health.md) |
| `POST` | `/api/v1/auth/register` | no | ninguno | [auth-register](endpoints/auth-register.md) |
| `POST` | `/api/v1/auth/login` | no | ninguno | [auth-login](endpoints/auth-login.md) |
| `GET` | `/api/v1/users/me` | si | cualquier rol | [users-me](endpoints/users-me.md) |
| `POST` | `/api/v1/users/create` | si | admin | [users-create](endpoints/users-create.md) |
| `GET` | `/api/v1/users/list` | si | admin | [users-list](endpoints/users-list.md) |
| `GET` | `/api/v1/users/detail/:id` | si | admin | [users-detail](endpoints/users-detail.md) |
| `PUT` | `/api/v1/users/update/:id` | si | admin | [users-update](endpoints/users-update.md) |
| `DELETE` | `/api/v1/users/remove/:id` | si | admin | [users-delete](endpoints/users-delete.md) |
| `GET` | `/api/v1/personalization` | no | ninguno | [personalization-get](endpoints/personalization-get.md) |
| `POST` | `/api/v1/personalization` | si | admin | [personalization-post](endpoints/personalization-post.md) |

## 4. Endpoints especializados
### Colaboradores
| Metodo | Ruta | Autenticacion | Roles | Archivo de referencia |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/collaborators/create` | si | admin | [colaboradores](endpoints/collaborators.md#create-colaborador) |
| `GET` | `/api/v1/collaborators/list` | si | admin | [colaboradores](endpoints/collaborators.md#listar-colaboradores) |
| `GET` | `/api/v1/collaborators/detail/:id` | si | admin | [colaboradores](endpoints/collaborators.md#obtener-colaborador) |
| `PUT` | `/api/v1/collaborators/update/:id` | si | admin | [colaboradores](endpoints/collaborators.md#actualizar-colaborador) |
| `DELETE` | `/api/v1/collaborators/remove/:id` | si | admin | [colaboradores](endpoints/collaborators.md#eliminar-colaborador) |

### Clientes
| Metodo | Ruta | Autenticacion | Roles | Archivo de referencia |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/clients/create` | si | admin | [clientes](endpoints/clients.md#create-cliente) |
| `GET` | `/api/v1/clients/list` | si | admin | [clientes](endpoints/clients.md#listar-clientes) |
| `GET` | `/api/v1/clients/detail/:id` | si | admin | [clientes](endpoints/clients.md#obtener-cliente) |
| `PUT` | `/api/v1/clients/update/:id` | si | admin | [clientes](endpoints/clients.md#actualizar-cliente) |
| `DELETE` | `/api/v1/clients/remove/:id` | si | admin | [clientes](endpoints/clients.md#eliminar-cliente) |

## 5. Registro de nuevas APIs
Cada vez que agregues un endpoint, copia esta plantilla y completala:

```
### Nombre amigable de la API
- **Ruta**: `GET /api/v2/ejemplo`
- **Metodo**: `GET` / `POST` / ...
- **Autenticacion**: necesaria / publica
- **Roles permitidos**: ...
- **Entrada (req.body / params / query / files)**: describe campos y formatos
- **Salida esperada**: estructura JSON, headers extra, etc.
- **Errores manejados**: 4xx/5xx clave que lanza `ApiError`
- **Notas internas**: validadores, side effects (archivos, emails, etc.)
```

Luego puedes mover esa seccion dentro del catalogo y actualizar la tabla anterior.
