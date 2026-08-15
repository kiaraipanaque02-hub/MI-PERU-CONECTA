// =============================================================================
// SERVICIO DE BASE DE DATOS LOCAL (PERSISTENTE) - MI PERÚ CONECTA
// Simula operaciones SQL sobre las tablas: usuarios, publicaciones, historial
// =============================================================================

const STORAGE_USERS_KEY = 'mpc_db_usuarios_v2';
const STORAGE_LOGS_KEY = 'mpc_db_historial_v1';
const STORAGE_NEWS_KEY = 'mpc_db_publicaciones_v1';

// ÚNICA CUENTA DE ADMINISTRADOR AUTORIZADA
export const OFFICIAL_ADMIN_EMAIL = 'admin@miperu.gob.pe';

// Imágenes HD temáticas de alta calidad para noticias
export const newsImages = {
  seguridad: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop',
  obras: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=600&auto=format&fit=crop',
  cultura: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop',
  salud: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop',
  alumbrado: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop',
  participativo: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?w=600&auto=format&fit=crop'
};

const DEFAULT_ADMIN_USER = {
  id_usuario: 1,
  nombre_completo: 'Administrador Municipal Oficial',
  dni: '00000000',
  correo: OFFICIAL_ADMIN_EMAIL,
  password_hash: 'admin123',
  rol: 'ADMINISTRADOR',
  estado: 'ACTIVO',
  fecha_registro: '2026-07-01 09:00:00'
};

// Base de datos de usuarios inicializada ÚNICAMENTE con la cuenta Administradora
const DEFAULT_USERS = [
  DEFAULT_ADMIN_USER
];

const DEFAULT_NEWS = [
  {
    id: 1,
    tag: 'NOTICIAS',
    date: '30 JUL 2026',
    title: 'Nueva central de monitoreo y videovigilancia en Mi Perú',
    text: 'La municipalidad inauguró el nuevo centro de control vecinal equipado con 40 cámaras HD para reforzar la seguridad en todos los sectores.',
    imageUrl: newsImages.seguridad,
    bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    autor: 'Administrador Municipal'
  },
  {
    id: 2,
    tag: 'OBRAS',
    date: '28 JUL 2026',
    title: 'Avances en la pavimentación y veredas del Sector 3',
    text: 'Continúan los trabajos de mejoramiento vial en las principales avenidas para facilitar la transitabilidad peatonal y vehicular.',
    imageUrl: newsImages.obras,
    bg: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    autor: 'Administrador Municipal'
  },
  {
    id: 3,
    tag: 'ACTIVIDADES',
    date: '25 JUL 2026',
    title: 'Gran Feria Gastronómica y Cultural por Fiestas Patrias',
    text: 'Vecinos de Mi Perú disfrutaron de platos típicos, shows artísticos y talleres gratuitos para toda la familia en la Plaza de Armas.',
    imageUrl: newsImages.cultura,
    bg: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    autor: 'Administrador Municipal'
  },
  {
    id: 4,
    tag: 'CAMPAÑA',
    date: '22 JUL 2026',
    title: 'Campaña de Salud Gratuita y Nutrición Infantil',
    text: 'Se brindaron atenciones en medicina general, odontología, vacunación y despistaje de anemia en el Polideportivo Municipal.',
    imageUrl: newsImages.salud,
    bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    autor: 'Administrador Municipal'
  },
  {
    id: 5,
    tag: 'AVISOS',
    date: '20 JUL 2026',
    title: 'Mantenimiento programado de alumbrado público',
    text: 'Se informa a los vecinos del Sector 1 que se realizarán trabajos de renovación de luminarias LED durante el fin de semana.',
    imageUrl: newsImages.alumbrado,
    bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    autor: 'Administrador Municipal'
  },
  {
    id: 6,
    tag: 'NOTICIAS',
    date: '15 JUL 2026',
    title: 'Convocatoria para el Presupuesto Participativo 2027',
    text: 'Invitan a los dirigentes y organizaciones sociales del distrito a inscribirse y registrar sus proyectos comunitarios.',
    imageUrl: newsImages.participativo,
    bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
    autor: 'Administrador Municipal'
  }
];

// =============================================================================
// GESTIÓN DE USUARIOS
// =============================================================================

export function getUsersTable() {
  try {
    const data = localStorage.getItem(STORAGE_USERS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error al leer tabla de usuarios:', err);
  }
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
}

export function registerUser(newUser) {
  const users = getUsersTable();
  
  const exists = users.find(u => u.correo.toLowerCase() === newUser.correo.toLowerCase());
  if (exists) {
    throw new Error('El correo electrónico ya se encuentra registrado.');
  }

  if (newUser.correo.toLowerCase() === OFFICIAL_ADMIN_EMAIL) {
    throw new Error('Este correo pertenece exclusivamente a la cuenta de Administración Municipal.');
  }

  const createdUser = {
    id_usuario: Date.now(),
    nombre_completo: newUser.nombre_completo,
    dni: newUser.dni || 'S/D',
    correo: newUser.correo.toLowerCase(),
    password_hash: newUser.password,
    rol: 'VECINO',
    estado: 'ACTIVO',
    fecha_registro: new Date().toLocaleString('es-PE')
  };

  const updatedUsers = [createdUser, ...users];
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updatedUsers));
  
  addHistoryLog(createdUser.id_usuario, 'REGISTRO_NUEVO_USUARIO', `Se ha registrado el nuevo vecino: ${createdUser.nombre_completo}`);

  return createdUser;
}

export function authenticateAdmin(correo, password) {
  const cleanEmail = correo.trim().toLowerCase();

  if (cleanEmail !== OFFICIAL_ADMIN_EMAIL) {
    throw new Error(`Acceso denegado: El correo "${correo}" no está autorizado. Únicamente la persona asignada (${OFFICIAL_ADMIN_EMAIL}) puede acceder al panel de administración.`);
  }

  const users = getUsersTable();
  const adminUser = users.find(
    u => u.correo.toLowerCase() === OFFICIAL_ADMIN_EMAIL && u.password_hash === password
  );

  if (!adminUser) {
    throw new Error('Contraseña de administrador incorrecta.');
  }

  addHistoryLog(adminUser.id_usuario, 'INICIO_SESION_ADMIN', `El Administrador Municipal Oficial ha iniciado sesión.`);
  return adminUser;
}

export function authenticateUser(correo, password) {
  const users = getUsersTable();
  const user = users.find(
    u => u.correo.toLowerCase() === correo.toLowerCase() && u.password_hash === password
  );

  if (!user) {
    throw new Error('Credenciales incorrectas. Verifique el correo o contraseña.');
  }

  addHistoryLog(user.id_usuario, 'INICIO_SESION', `El usuario ${user.nombre_completo} ha iniciado sesión.`);
  return user;
}

// =============================================================================
// RECUPERACIÓN Y CAMBIO DE CONTRASEÑA EN 3 PASOS
// =============================================================================

export function verifyUserIdentity(correo, dni) {
  const users = getUsersTable();
  const cleanEmail = correo.trim().toLowerCase();
  const cleanDni = dni.trim();

  const user = users.find(
    u => u.correo.toLowerCase() === cleanEmail && u.dni === cleanDni
  );

  if (!user) {
    throw new Error('Validación de identidad fallida: El correo electrónico y DNI ingresados no coinciden con ningún registro activo.');
  }

  // Generar código OTP de 6 dígitos simulado para el flujo
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

  // Enmascarar el correo para la UI (ejemplo: j***z@gmail.com)
  const parts = cleanEmail.split('@');
  const maskedEmail = parts[0].length > 2 
    ? `${parts[0][0]}***${parts[0][parts[0].length - 1]}@${parts[1]}`
    : cleanEmail;

  addHistoryLog(
    user.id_usuario,
    'SOLICITUD_RECUPERACION_OTP',
    `Código de recuperación generado para el usuario ${user.nombre_completo}.`
  );

  return {
    user,
    otpCode: generatedOtp,
    maskedEmail
  };
}

export function recoverAndUpdatePassword(correo, dni, newPassword) {
  const users = getUsersTable();
  const cleanEmail = correo.trim().toLowerCase();
  const cleanDni = dni.trim();

  const userIndex = users.findIndex(
    u => u.correo.toLowerCase() === cleanEmail && u.dni === cleanDni
  );

  if (userIndex === -1) {
    throw new Error('Validación fallida: Registro no encontrado en la base de datos.');
  }

  if (newPassword.length < 6) {
    throw new Error('La nueva contraseña debe tener al menos 6 caracteres por seguridad.');
  }

  if (users[userIndex].password_hash === newPassword) {
    throw new Error('La nueva contraseña debe ser diferente a la contraseña anterior.');
  }

  users[userIndex].password_hash = newPassword;
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));

  addHistoryLog(
    users[userIndex].id_usuario,
    'RECUPERACION_CONTRASEÑA',
    `El usuario ${users[userIndex].nombre_completo} ha restablecido su contraseña exitosamente.`
  );

  return users[userIndex];
}

// =============================================================================
// GESTIÓN PERSISTENTE DE PUBLICACIONES (NOTICIAS, OBRAS, ACTIVIDADES, CAMPAÑAS, AVISOS)
// =============================================================================

export function getNewsTable() {
  try {
    const data = localStorage.getItem(STORAGE_NEWS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error al leer la tabla de publicaciones:', err);
  }
  localStorage.setItem(STORAGE_NEWS_KEY, JSON.stringify(DEFAULT_NEWS));
  return DEFAULT_NEWS;
}

export function addNewsItem(pubData) {
  const newsList = getNewsTable();

  const gradients = {
    NOTICIAS: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    OBRAS: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    ACTIVIDADES: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    CAMPAÑA: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    AVISOS: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
  };

  const newItem = {
    id: Date.now(),
    tag: pubData.tag || 'NOTICIAS',
    date: pubData.date || new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(),
    title: pubData.title,
    text: pubData.text,
    imageUrl: pubData.imageUrl || newsImages.seguridad,
    bg: gradients[pubData.tag] || gradients.NOTICIAS,
    autor: pubData.autor || 'Administrador Municipal'
  };

  const updatedNews = [newItem, ...newsList];
  localStorage.setItem(STORAGE_NEWS_KEY, JSON.stringify(updatedNews));

  addHistoryLog(
    1,
    'NUEVA_PUBLICACION_DB',
    `El Administrador ha publicado una nueva entrada [${newItem.tag}] en la DB: "${newItem.title}".`
  );

  return updatedNews;
}

export function updateNewsItem(id, pubData) {
  const newsList = getNewsTable();

  const gradients = {
    NOTICIAS: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    OBRAS: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    ACTIVIDADES: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    CAMPAÑA: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    AVISOS: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
  };

  const updatedNews = newsList.map(item => {
    if (item.id === id) {
      return {
        ...item,
        title: pubData.title,
        tag: pubData.tag,
        text: pubData.text,
        imageUrl: pubData.imageUrl || item.imageUrl,
        bg: gradients[pubData.tag] || item.bg
      };
    }
    return item;
  });

  localStorage.setItem(STORAGE_NEWS_KEY, JSON.stringify(updatedNews));

  addHistoryLog(
    1,
    'MODIFICACION_PUBLICACION_DB',
    `El Administrador actualizó la publicación ID #${id}: "${pubData.title}".`
  );

  return updatedNews;
}

export function deleteNewsItem(id) {
  const newsList = getNewsTable();
  const itemToDelete = newsList.find(item => item.id === id);

  const updatedNews = newsList.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_NEWS_KEY, JSON.stringify(updatedNews));

  if (itemToDelete) {
    addHistoryLog(
      1,
      'ELIMINACION_PUBLICACION_DB',
      `El Administrador eliminó de la DB la publicación: "${itemToDelete.title}".`
    );
  }

  return updatedNews;
}

// =============================================================================
// BITÁCORA Y HISTORIAL DE AUDITORÍA
// =============================================================================

export function getHistoryLogs() {
  try {
    const data = localStorage.getItem(STORAGE_LOGS_KEY);
    if (data) return JSON.parse(data);
  } catch (err) {
    console.error('Error al leer historial:', err);
  }
  return [];
}

export function addHistoryLog(id_usuario, tipo_evento, descripcion) {
  const logs = getHistoryLogs();
  const newLog = {
    id_historial: Date.now(),
    id_usuario,
    tipo_evento,
    descripcion_evento: descripcion,
    fecha_evento: new Date().toLocaleString('es-PE')
  };
  localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify([newLog, ...logs]));
}
