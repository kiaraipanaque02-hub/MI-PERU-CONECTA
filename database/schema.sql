-- =============================================================================
-- ESQUEMA DE BASE DE DATOS: MI PERÚ CONECTA
-- Sistema de Información Municipal y Participación Ciudadana
-- Compatible con Oracle Database, PostgreSQL y MySQL
-- =============================================================================

-- 1. TABLA DE USUARIOS (Vecinos y Administradores)
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    dni VARCHAR(15) NOT NULL UNIQUE,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'VECINO' CHECK (rol IN ('VECINO', 'ADMINISTRADOR')),
    estado VARCHAR(20) DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO', 'INACTIVO', 'BLOQUEADO')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABLA DE PUBLICACIONES (Noticias, Obras, Actividades, Campañas, Avisos)
CREATE TABLE publicaciones (
    id_publicacion INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    categoria VARCHAR(30) NOT NULL CHECK (categoria IN ('NOTICIAS', 'ACTIVIDADES', 'OBRAS', 'CAMPAÑA', 'AVISOS')),
    contenido TEXT NOT NULL,
    estilo_visual VARCHAR(30) DEFAULT 'primary',
    fecha_publicacion VARCHAR(50) NOT NULL,
    id_usuario_admin INT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_publicacion_admin FOREIGN KEY (id_usuario_admin) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- 3. TABLA DE APORTES CIUDADANOS (Sugerencias, Comentarios, Propuestas)
CREATE TABLE aportes_ciudadanos (
    id_aporte INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    nombres_ciudadano VARCHAR(150) NOT NULL,
    tipo_aporte VARCHAR(30) NOT NULL CHECK (tipo_aporte IN ('Sugerencia', 'Comentario', 'Propuesta')),
    asunto VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    estado VARCHAR(30) DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'EN_REVISION', 'ATENDIDO')),
    respuesta_municipal TEXT,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_aporte_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- 4. TABLA DE REPORTES DE INCIDENCIAS COMUNITARIAS
CREATE TABLE reportes_incidencias (
    id_reporte INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    tipo_incidencia VARCHAR(50) NOT NULL CHECK (tipo_incidencia IN ('alumbrado', 'limpieza', 'pistas', 'parques', 'seguridad')),
    ubicacion VARCHAR(255) NOT NULL,
    descripcion TEXT NOT NULL,
    estado VARCHAR(30) DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'EN_PROCESO', 'RESUELTO')),
    fecha_reporte TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reporte_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- 5. TABLA DE AUDITORÍA Y REGISTRO DE EVENTOS
CREATE TABLE historial_registros (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    tipo_evento VARCHAR(50) NOT NULL,
    descripcion_evento TEXT NOT NULL,
    fecha_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

-- ÍNDICES PARA OPTIMIZACIÓN DE BÚSQUEDAS
CREATE INDEX idx_usuarios_correo ON usuarios(correo);
CREATE INDEX idx_publicaciones_cat ON publicaciones(categoria);
CREATE INDEX idx_reportes_estado ON reportes_incidencias(estado);
