-- =============================================================================
-- DATOS INICIALES (SEED DATA): MI PERÚ CONECTA
-- Base de datos inicializada ÚNICAMENTE con la cuenta Administradora Oficial
-- =============================================================================

-- 1. INSERCIÓN DE USUARIO ADMINISTRADOR ÚNICO INICIAL
INSERT INTO usuarios (nombre_completo, dni, correo, password_hash, rol, estado) VALUES
('Administrador Municipal', '00000000', 'admin@miperu.gob.pe', 'admin123', 'ADMINISTRADOR', 'ACTIVO');

-- 2. INSERCIÓN DE PUBLICACIONES INICIALES (Noticias, Obras, Actividades, Campañas, Avisos)
INSERT INTO publicaciones (titulo, categoria, contenido, estilo_visual, fecha_publicacion, id_usuario_admin) VALUES
('Nueva central de monitoreo y videovigilancia en Mi Perú', 'NOTICIAS', 'La municipalidad inauguró el nuevo centro de control vecinal equipado con 40 cámaras HD para reforzar la seguridad en todos los sectores.', 'primary', '30 JUL 2026', 1),
('Avances en la pavimentación y veredas del Sector 3', 'OBRAS', 'Continúan los trabajos de mejoramiento vial en las principales avenidas para facilitar la transitabilidad peatonal y vehicular.', 'obras', '28 JUL 2026', 1),
('Gran Feria Gastronómica y Cultural por Fiestas Patrias', 'ACTIVIDADES', 'Vecinos de Mi Perú disfrutaron de platos típicos, shows artísticos y talleres gratuitos para toda la familia en la Plaza de Armas.', 'actividades', '25 JUL 2026', 1),
('Campaña de Salud Gratuita y Nutrición Infantil', 'CAMPAÑA', 'Se brindaron atenciones en medicina general, odontología, vacunación y despistaje de anemia en el Polideportivo Municipal.', 'campaña', '22 JUL 2026', 1),
('Mantenimiento programado de alumbrado público', 'AVISOS', 'Se informa a los vecinos del Sector 1 que se realizarán trabajos de renovación de luminarias LED durante el fin de semana.', 'avisos', '20 JUL 2026', 1);

-- 3. REGISTRO EN BITÁCORA DE HISTORIAL
INSERT INTO historial_registros (id_usuario, tipo_evento, descripcion_evento) VALUES
(1, 'INICIO_SISTEMA', 'Se ha inicializado la base de datos de Mi Perú Conecta únicamente con la cuenta administradora oficial.');
