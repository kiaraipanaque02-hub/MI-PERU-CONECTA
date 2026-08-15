# Documentación de la Base de Datos: Mi Perú Conecta

Este directorio contiene la definición completa de la base de datos relacional para el portal **Mi Perú Conecta**.

---

## Estructura de Tablas

### 1. `usuarios`
Registra a todos los usuarios del sistema (Vecinos y Administradores).
- `id_usuario` (INT, PK, AUTO_INCREMENT)
- `nombre_completo` (VARCHAR(150))
- `dni` (VARCHAR(15), UNIQUE)
- `correo` (VARCHAR(100), UNIQUE)
- `password_hash` (VARCHAR(255))
- `rol` (`'ADMINISTRADOR'` | `'VECINO'`)
- `estado` (`'ACTIVO'` | `'INACTIVO'`)
- `fecha_registro` (TIMESTAMP)

> 💡 **Usuario Administrador Predeterminado:**
> - **Correo:** `admin@miperu.gob.pe`
> - **Rol:** `ADMINISTRADOR`

---

### 2. `publicaciones`
Almacena noticias, noticias de obras, actividades, campañas y avisos.
- `id_publicacion` (INT, PK)
- `titulo` (VARCHAR(200))
- `categoria` (`'NOTICIAS'`, `'OBRAS'`, `'ACTIVIDADES'`, `'CAMPAÑA'`, `'AVISOS'`)
- `contenido` (TEXT)
- `estilo_visual` (VARCHAR(30))
- `fecha_publicacion` (VARCHAR(50))
- `id_usuario_admin` (FK -> `usuarios.id_usuario`)

---

### 3. `aportes_ciudadanos`
Registra los comentarios, sugerencias y propuestas enviadas por los vecinos.
- `id_aporte` (INT, PK)
- `id_usuario` (FK -> `usuarios.id_usuario`)
- `nombres_ciudadano` (VARCHAR(150))
- `tipo_aporte` (`'Sugerencia'`, `'Comentario'`, `'Propuesta'`)
- `asunto` (VARCHAR(150))
- `descripcion` (TEXT)
- `estado` (`'PENDIENTE'`, `'EN_REVISION'`, `'ATENDIDO'`)

---

### 4. `reportes_incidencias`
Guarda las alertas sobre problemas de servicios en el distrito (alumbrado, pistas, limpieza, etc.).
- `id_reporte` (INT, PK)
- `id_usuario` (FK -> `usuarios.id_usuario`)
- `tipo_incidencia` (`'alumbrado'`, `'limpieza'`, `'pistas'`, `'parques'`, `'seguridad'`)
- `ubicacion` (VARCHAR(255))
- `descripcion` (TEXT)
- `estado` (`'PENDIENTE'`, `'EN_PROCESO'`, `'RESUELTO'`)

---

### 5. `historial_registros`
Bitácora de auditoría para registrar cada nuevo usuario o publicación.

---

## Cómo ejecutar en un gestor SQL (Oracle DB / MySQL / PostgreSQL)

1. **Crear esquema/base de datos:**
   ```sql
   CREATE DATABASE mi_peru_conecta;
   USE mi_peru_conecta;
   ```
2. **Ejecutar Tablas (DDL):**
   - Ejecutar el script `schema.sql`.
3. **Insertar Datos de Prueba (DML):**
   - Ejecutar el script `seed.sql`.
