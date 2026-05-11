# CRUD de colaboradores

### Crear colaborador
- **Ruta**: `POST /api/v1/collaborators/create`
- **Metodo**: `POST`
- **Autenticacion**: si (Bearer JWT)
- **Roles permitidos**: `admin`
- **Entrada**:
  - `name`, `email`, `password` (mismas reglas que el registro normal).
- **Salida**: `201` con `{ message: 'Colaborador creado', data: { id, name, email, role, createdAt, updatedAt } }`.
- **Errores**: `400` si faltan campos, `409` si el email ya existe.

### Listar colaboradores
- **Ruta**: `GET /api/v1/collaborators/list`
- **Metodo**: `GET`
- **Autenticacion**: si (Bearer JWT)
- **Roles permitidos**: `admin`
- **Salida**: `200` con lista de colaboradores ordenada por `createdAt`.

### Obtener colaborador
- **Ruta**: `GET /api/v1/collaborators/detail/:id`
- **Metodo**: `GET`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `id` en params.
- **Salida**: `200` con colaborador respectivo o `404` si no existe / no corresponde al rol.

### Actualizar colaborador
- **Ruta**: `PUT /api/v1/collaborators/update/:id`
- **Metodo**: `PUT`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `name`, `email`, `password` opcionales; el rol siempre se mantiene como `collaborator`.
- **Salida**: `200` con mensaje de actualización.
- **Errores**: `404` si el id no pertenece a un colaborador, `409` si el email ya está en uso.

### Eliminar colaborador
- **Ruta**: `DELETE /api/v1/collaborators/remove/:id`
- **Metodo**: `DELETE`
- **Autenticacion**: si
- **Roles permitidos**: `admin`
- **Entrada**: `id` en params.
- **Salida**: `200` confirmando eliminación.
