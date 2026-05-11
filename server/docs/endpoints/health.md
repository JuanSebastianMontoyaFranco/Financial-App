# Health
- **Ruta**: `GET /health`
- **Metodo**: `GET`
- **Autenticacion**: no
- **Roles permitidos**: ninguno
- **Entrada (req.body / params / query / files)**: ninguna
- **Salida esperada**: `{ "status": "ok" }`
- **Errores manejados**: ninguno (responde 200 siempre que Express sobreviva)
- **Notas internas**: Endpoint simple para readiness/liveness checks antes de montar `/api/v1`.
