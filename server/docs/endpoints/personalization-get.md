# Obtener personalizacion
- **Ruta**: `GET /api/v1/personalization`
- **Metodo**: `GET`
- **Autenticacion**: no
- **Roles permitidos**: ninguno
- **Entrada (req.body / params / query / files)**: ninguna
- **Salida esperada**: `200` con `{ data: { id, heroText, heroImage, createdAt, updatedAt } }`.
- **Errores manejados**: ninguno específico (depende del ORM).
- **Notas internas**: siempre hay un registro (si no existe se crea uno con campos `null` via `getPersonalization`).
