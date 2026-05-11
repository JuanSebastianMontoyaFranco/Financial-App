# Listar usuarios
- **Ruta**: `GET /api/v1/users/list`
- **Metodo**: `GET`
- **Autenticacion**: si (Bearer JWT)
- **Roles permitidos**: `admin`
- **Entrada (req.body / params / query / files)**: ninguna
- **Salida esperada**: `200` con `{ message: 'OK', data: [ { id, name, email, role, createdAt, updatedAt }, ... ] }`.
- **Errores manejados**:
  - `401`/`403` si falta token o no es admin.
- **Notas internas**: los usuarios se ordenan por `createdAt` descendente y se sanitizan todos.
