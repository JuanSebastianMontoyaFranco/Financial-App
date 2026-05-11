# CRUD de clientes

### Crear cliente
- **Ruta**: `POST /api/v1/clients/create`
- **Metodo**: `POST`
- **Autenticacion**: si (Bearer JWT)
- **Roles permitidos**: `admin`
- **Entrada**:
  - `name`, `email`, `password`.
- **Salida**: `201` con `{ message: 'Cliente creado', data: { id, name, email, role, createdAt, updatedAt } }`.
- **Errores**: `400` si faltan campos, `409` si el email ya existe.

### Listar clientes
- **Ruta**: `GET /api/v1/clients/list`
- **Metodo**: `GET`
- **Autenticacion**: si (Bearer JWT)
- **Roles permitidos**: `admin`
- **Salida**: `200` con lista ordenada de clientes.

### Obtener cliente
- **Ruta**: `GET /api/v1/clients/detail/:id`
- **Metodo**: `GET`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `id`.
- **Salida**: `200` con cliente o `404` si no existe / no es cliente.

### Actualizar cliente
- **Ruta**: `PUT /api/v1/clients/update/:id`
- **Metodo**: `PUT`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `name`, `email`, `password` opcionales; el rol se mantiene como `client`.
- **Salida**: `200` y datos actualizados.

### Eliminar cliente
- **Ruta**: `DELETE /api/v1/clients/remove/:id`
- **Metodo**: `DELETE`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `id`.
- **Salida**: `200` confirmando eliminación.
