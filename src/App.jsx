import { useState } from 'react'
import './App.css'
import { 
  registerUser, 
  authenticateUser, 
  authenticateAdmin, 
  verifyUserIdentity,
  recoverAndUpdatePassword, 
  getUsersTable, 
  getNewsTable,
  addNewsItem,
  updateNewsItem,
  deleteNewsItem,
  getHistoryLogs, 
  OFFICIAL_ADMIN_EMAIL,
  newsImages 
} from './services/db'

const featuresList = [
  {
    icon: '📰',
    title: 'Noticias, Obras y Campañas',
    text: 'Consulta en un solo lugar la información actualizada sobre proyectos de infraestructura, actividades comunitarias y campañas de salud.',
    link: '#noticias'
  },
  {
    icon: '💬',
    title: 'Portal de Sugerencias Vecinales',
    text: 'Envía comentarios y propuestas de mejora para tu comunidad. Tu opinión es evaluada por la gestión municipal.',
    link: '#participa'
  },
  {
    icon: '🏛️',
    title: 'Información Transparente',
    text: 'Accede a comunicados oficiales, proyectos de desarrollo y actividades públicas del distrito de Mi Perú.',
    link: '#noticias'
  },
  {
    icon: '🔔',
    title: 'Alertas y Avisos Destacados',
    text: 'Recibe avisos sobre cortes programados de agua o luz, campañas de vacunación y comunicados de emergencia en tiempo real.',
    link: '#noticias'
  },
  {
    icon: '🔐',
    title: 'Acceso Seguro Vecinal',
    text: 'Regístrate e inicia sesión de forma segura para dar seguimiento personalizado a todos tus aportes enviados.',
    link: '#inicio'
  }
]

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-overlay" onMouseDown={e => e.target.className === 'modal-overlay' && onClose()}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar modal">×</button>
        {title && <h3>{title}</h3>}
        {children}
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('TODAS')
  const [searchQuery, setSearchQuery] = useState('')
  const [modalType, setModalType] = useState(null)
  const [selectedNews, setSelectedNews] = useState(null)
  const [editingNews, setEditingNews] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  
  // News state synced with LocalStorage Database
  const [newsList, setNewsList] = useState(() => getNewsTable())
  
  // Authentication & User Session State
  const [currentUser, setCurrentUser] = useState(null)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [userListTab, setUserListTab] = useState('VECINOS')
  
  // Registration Form state
  const [regForm, setRegForm] = useState({
    nombre_completo: '',
    dni: '',
    correo: '',
    password: ''
  })

  // Login Form state
  const [loginForm, setLoginForm] = useState({
    correo: '',
    password: ''
  })

  // Recover Password Form state (Wizard en 3 pasos)
  const [recoverStep, setRecoverStep] = useState(1)
  const [recoverForm, setRecoverForm] = useState({
    correo: '',
    dni: '',
    generatedOtp: '',
    inputOtp: '',
    maskedEmail: '',
    newPassword: '',
    confirmPassword: '',
    userName: ''
  })
  const [showNewPass, setShowNewPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  // New publication form with Image selector
  const [pubForm, setPubForm] = useState({
    title: '',
    tag: 'NOTICIAS',
    date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(),
    text: '',
    presetImage: 'seguridad',
    customImageUrl: ''
  })

  // User feedback form
  const [aporteForm, setAporteForm] = useState({ tipo: 'Sugerencia', asunto: '', texto: '', nombres: '' })

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4000)
  }

  const openLogin = () => { setModalType('login'); setMenuOpen(false); }
  const openRegister = () => { setModalType('register'); setMenuOpen(false); }
  const openAdminUsers = (tab = 'VECINOS') => { setUserListTab(tab); setModalType('adminUsers'); setMenuOpen(false); }
  const openAdminPublish = () => {
    setEditingNews(null)
    setPubForm({
      title: '',
      tag: 'NOTICIAS',
      date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(),
      text: '',
      presetImage: 'seguridad',
      customImageUrl: ''
    })
    setModalType('adminPublish')
  }

  const openRecoverModal = () => {
    setRecoverStep(1)
    setRecoverForm({
      correo: '',
      dni: '',
      generatedOtp: '',
      inputOtp: '',
      maskedEmail: '',
      newPassword: '',
      confirmPassword: '',
      userName: ''
    })
    setShowNewPass(false)
    setShowConfirmPass(false)
    setModalType('recover')
  }

  const closeModal = () => { 
    setModalType(null); 
    setSelectedNews(null); 
    setEditingNews(null); 
  }

  const scrollToTop = (e) => {
    if (e) e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuOpen(false)
  }

  // Logout handlers
  const handleUserLogout = () => {
    setCurrentUser(null)
    setIsAdminLoggedIn(false)
    setMenuOpen(false)
    showToast('Sesión cerrada correctamente.')
  }

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false)
    setCurrentUser(null)
    setMenuOpen(false)
    showToast('Sesión de administración cerrada.')
  }

  // User Registration submit
  const handleUserRegisterSubmit = (e) => {
    e.preventDefault()
    try {
      registerUser(regForm)
      setRegForm({ nombre_completo: '', dni: '', correo: '', password: '' })
      closeModal()
      showToast(`¡Registro exitoso! Tu cuenta ha sido creada correctamente. Ya puedes iniciar sesión.`)
    } catch (err) {
      showToast(`⚠️ ${err.message}`)
    }
  }

  // User Login submit (Detección automática de Administrador)
  const handleUserLoginSubmit = (e) => {
    e.preventDefault()
    try {
      const cleanEmail = loginForm.correo.trim().toLowerCase()
      if (cleanEmail === OFFICIAL_ADMIN_EMAIL) {
        const adminUser = authenticateAdmin(cleanEmail, loginForm.password)
        setIsAdminLoggedIn(true)
        setCurrentUser(adminUser)
        setLoginForm({ correo: '', password: '' })
        closeModal()
        showToast(`¡Bienvenido ${adminUser.nombre_completo}! Acceso autorizado al Panel de Administración.`)
        return
      }

      const user = authenticateUser(cleanEmail, loginForm.password)
      setCurrentUser(user)
      setIsAdminLoggedIn(false)
      setLoginForm({ correo: '', password: '' })
      closeModal()
      showToast(`¡Bienvenido ${user.nombre_completo}! Sesión iniciada correctamente.`)
    } catch (err) {
      showToast(`⚠️ ${err.message}`)
    }
  }

  // ===========================================================================
  // FLUJO EN 3 PASOS PARA RECUPERACIÓN DE CONTRASEÑA
  // ===========================================================================
  
  const handleRecoverStep1 = (e) => {
    e.preventDefault()
    try {
      const { user, otpCode, maskedEmail } = verifyUserIdentity(recoverForm.correo, recoverForm.dni)
      setRecoverForm(prev => ({
        ...prev,
        generatedOtp: otpCode,
        maskedEmail: maskedEmail,
        userName: user.nombre_completo
      }))
      setRecoverStep(2)
      showToast(`🔑 Código de verificación enviado al correo ${maskedEmail}`)
    } catch (err) {
      showToast(`⚠️ ${err.message}`)
    }
  }

  const handleRecoverStep2 = (e) => {
    e.preventDefault()
    if (recoverForm.inputOtp.trim() !== recoverForm.generatedOtp) {
      showToast('⚠️ El código de seguridad ingresado es incorrecto. Verifícalo e inténtalo de nuevo.')
      return
    }
    setRecoverStep(3)
    showToast('✅ Identidad verificada correctamente. Crea tu nueva contraseña.')
  }

  const handleRecoverStep3 = (e) => {
    e.preventDefault()
    if (recoverForm.newPassword !== recoverForm.confirmPassword) {
      showToast('⚠️ Las contraseñas ingresadas no coinciden. Verifícalas e inténtalo de nuevo.')
      return
    }
    try {
      recoverAndUpdatePassword(recoverForm.correo, recoverForm.dni, recoverForm.newPassword)
      setRecoverStep(4)
      showToast(`🎉 ¡Contraseña restablecida con éxito para ${recoverForm.userName}!`)
    } catch (err) {
      showToast(`⚠️ ${err.message}`)
    }
  }

  const handleResendOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString()
    setRecoverForm(prev => ({ ...prev, generatedOtp: newOtp }))
    showToast(`🔄 Nuevo código de seguridad generado: ${newOtp}`)
  }

  const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: '', class: '' }
    let score = 0
    if (password.length >= 6) score += 1
    if (/\d/.test(password)) score += 1
    if (/[A-Z]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1

    if (score === 1) return { score: 1, label: 'Débil (Ingresa más de 6 caracteres)', class: 'weak' }
    if (score === 2) return { score: 2, label: 'Media (Agrega mayúsculas o símbolos)', class: 'medium' }
    return { score: 3, label: 'Fuerte y Segura ✅', class: 'strong' }
  }

  // ===========================================================================
  // GESTIÓN PERSISTENTE DE PUBLICACIONES (NUEVA, EDITAR, ELIMINAR EN DB)
  // ===========================================================================
  const handlePublishSubmit = (e) => {
    e.preventDefault()
    
    const selectedImg = pubForm.customImageUrl.trim() !== '' 
      ? pubForm.customImageUrl 
      : (newsImages[pubForm.presetImage] || newsImages.seguridad)

    const itemData = {
      title: pubForm.title,
      tag: pubForm.tag,
      date: pubForm.date,
      text: pubForm.text,
      imageUrl: selectedImg,
      autor: 'Administrador Municipal'
    }

    if (editingNews) {
      const updated = updateNewsItem(editingNews.id, itemData)
      setNewsList(updated)
      showToast('¡Publicación actualizada correctamente!')
    } else {
      const updated = addNewsItem(itemData)
      setNewsList(updated)
      showToast('¡Nueva noticia/obra publicada con éxito!')
    }
    
    closeModal()
  }

  const handleDeleteNews = (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta publicación?')) {
      const updated = deleteNewsItem(id)
      setNewsList(updated)
      showToast('Publicación eliminada correctamente.')
    }
  }

  const handleStartEdit = (item) => {
    setEditingNews(item)
    setPubForm({
      title: item.title,
      tag: item.tag,
      date: item.date,
      text: item.text,
      presetImage: 'seguridad',
      customImageUrl: item.imageUrl || ''
    })
    setModalType('adminPublish')
  }

  const handleAporteSubmit = (e) => {
    e.preventDefault()
    setAporteForm({ tipo: 'Sugerencia', asunto: '', texto: '', nombres: '' })
    closeModal()
    showToast('¡Gracias! Tu aporte ciudadano fue registrado correctamente.')
  }

  const filteredNews = newsList.filter(item => {
    const matchesTab = activeTab === 'TODAS' || 
      (activeTab === 'NOTICIAS' && item.tag === 'NOTICIAS') ||
      (activeTab === 'ACTIVIDADES' && item.tag === 'ACTIVIDADES') ||
      (activeTab === 'OBRAS' && item.tag === 'OBRAS') ||
      (activeTab === 'CAMPAÑAS' && item.tag === 'CAMPAÑA') ||
      (activeTab === 'AVISOS' && item.tag === 'AVISOS')
    
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.text.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesTab && matchesSearch
  })

  // Listas de datos para la administración
  const registeredUsers = getUsersTable()
  const citizenUsers = registeredUsers.filter(u => u.rol !== 'ADMINISTRADOR')
  const adminUsersList = registeredUsers.filter(u => u.rol === 'ADMINISTRADOR')
  const dbNewsList = getNewsTable()
  const dbAuditLogs = getHistoryLogs()

  return (
    <>
      <div id="inicio" style={{ position: 'absolute', top: 0, left: 0 }} />

      {/* Admin Status Notification Bar */}
      {isAdminLoggedIn && (
        <div className="admin-bar">
          <div className="container admin-bar-content">
            <div>
              <span className="admin-badge">⚡ MODO ADMINISTRADOR MUNICIPAL ACTIVO</span>
              <span style={{ marginLeft: '10px' }}>
                Estás en el Panel de Control Municipal ({citizenUsers.length} vecinos | {dbNewsList.length} publicaciones DB)
              </span>
            </div>
            <div className="admin-actions-bar">
              <button className="btn-admin-pub" onClick={() => openAdminUsers('PUBLICACIONES')} style={{ background: '#0284c7' }}>
                📢 Publicaciones DB ({dbNewsList.length})
              </button>
              <button className="btn-admin-pub" onClick={() => openAdminUsers('VECINOS')} style={{ background: '#3b82f6' }}>
                👥 Cuentas DB ({registeredUsers.length})
              </button>
              <button className="btn-admin-pub" onClick={openAdminPublish}>
                + Crear Noticia / Obra
              </button>
              <button className="btn-admin-logout" onClick={handleAdminLogout}>
                Cerrar Sesión Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Banner Notice */}
      {!isAdminLoggedIn && (
        <div className="top-bar">
          <div className="container top-bar-content">
            <div>
              <span className="top-bar-tag">AVISO DESTACADO</span>
              <span> Campaña de Salud Gratuita este Sábado en el Polideportivo Municipal.</span>
            </div>
            <a href="#noticias" className="top-bar-link">Ver detalles →</a>
          </div>
        </div>
      )}

      {/* Encabezado Separado */}
      <header className={`header ${isAdminLoggedIn ? 'header-admin-active' : ''}`}>
        <div className="container nav">
          <a className="brand" href="#inicio" onClick={scrollToTop}>
            <div className="brand-icon-wrapper">
              <span>MP</span>
            </div>
            <div className="brand-text">
              <strong>Mi Perú</strong>
              <small>{isAdminLoggedIn ? 'PANEL ADMIN' : 'CONECTA'}</small>
            </div>
            {isAdminLoggedIn && <span className="admin-mode-pill">ADMIN</span>}
          </a>

          <button 
            className="menu-toggle" 
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Abrir menú"
          >
            ☰
          </button>

          {/* Menú de navegación condicional */}
          {isAdminLoggedIn ? (
            <nav className={`menu ${menuOpen ? 'open' : ''}`}>
              <a href="#noticias" onClick={() => setMenuOpen(false)}>Noticias y Obras</a>
              <a href="#funcionalidades" onClick={() => setMenuOpen(false)}>Funcionalidades</a>
              <a href="#participa" onClick={() => setMenuOpen(false)}>Sugerencias Vecinales</a>
              <button onClick={() => openAdminUsers('PUBLICACIONES')} style={{ fontWeight: 600, color: '#0284c7' }}>
                Publicaciones DB ({dbNewsList.length})
              </button>
              <button onClick={() => openAdminUsers('VECINOS')} style={{ fontWeight: 600, color: '#4338ca' }}>
                Usuarios DB ({registeredUsers.length})
              </button>

              <div className="nav-actions-mobile">
                <button className="btn btn-coral" onClick={openAdminPublish}>+ Publicar Novedad</button>
                <button className="btn btn-outline" onClick={handleAdminLogout}>Cerrar Sesión Admin</button>
              </div>
            </nav>
          ) : (
            <nav className={`menu ${menuOpen ? 'open' : ''}`}>
              <a href="#inicio" onClick={scrollToTop}>Inicio</a>
              <a href="#noticias" onClick={() => setMenuOpen(false)}>Noticias y Avisos</a>
              <a href="#funcionalidades" onClick={() => setMenuOpen(false)}>Funcionalidades</a>
              <a href="#participa" onClick={() => setMenuOpen(false)}>Sugerencias</a>
              <a href="#contacto" onClick={() => setMenuOpen(false)}>Contacto</a>

              {/* Acciones móviles con comprobación de inicio de sesión */}
              <div className="nav-actions-mobile">
                {currentUser ? (
                  <>
                    <span style={{ fontWeight: 700, color: '#312e81', fontSize: '0.9rem', textAlign: 'center' }}>
                      👤 Hola, {currentUser.nombre_completo.split(' ')[0]}
                    </span>
                    <button className="btn btn-outline" onClick={handleUserLogout}>Cerrar Sesión</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-outline" onClick={openLogin}>Ingresar</button>
                    <button className="btn btn-primary" onClick={openRegister}>Registrarme</button>
                  </>
                )}
              </div>
            </nav>
          )}

          {/* Acciones de la cabecera Desktop */}
          <div className="nav-actions">
            {isAdminLoggedIn ? (
              <>
                <button className="btn btn-coral" onClick={openAdminPublish}>
                  + Publicar Novedad
                </button>
                <button className="btn btn-outline" onClick={handleAdminLogout} style={{ color: '#dc2626', borderColor: '#fca5a5' }}>
                  Cerrar Sesión Admin
                </button>
              </>
            ) : currentUser ? (
              <>
                <span style={{ fontWeight: 700, color: '#312e81', fontSize: '0.9rem', marginRight: '6px' }}>
                  👤 Hola, {currentUser.nombre_completo.split(' ')[0]}
                </span>
                <button className="btn btn-outline" onClick={handleUserLogout}>
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-outline" onClick={openLogin}>Ingresar</button>
                <button className="btn btn-primary" onClick={openRegister}>Registrarme</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Banner Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">
                🏛️ Portal Municipal + Participación Ciudadana
              </span>
              <h1>
                Tu voz y comunidad construyen <span>Mi Perú.</span>
              </h1>
              <p>
                <strong>Mi Perú Conecta</strong> es la plataforma digital oficial del distrito para consultar noticias con fotografías reales, obras públicas, actividades vecinales, campañas de salud y avisos en tiempo real.
              </p>
              
              <div className="hero-actions">
                <a className="btn btn-primary btn-large" href="#noticias">
                  Ver Noticias y Fotografía →
                </a>
                <a className="btn btn-outline btn-large" href="#participa">
                  Enviar Sugerencia
                </a>
              </div>

              <div className="hero-stats">
                <div>
                  <strong>100%</strong>
                  <span>Información<br />Municipal Centralizada</span>
                </div>
                <div>
                  <strong>{dbNewsList.length}</strong>
                  <span>Publicaciones<br />Oficiales</span>
                </div>
                <div>
                  <strong>{registeredUsers.length}</strong>
                  <span>Vecinos<br />Registrados</span>
                </div>
              </div>
            </div>

            <div className="hero-card">
              <div className="city-card">
                <div className="city-top">
                  <span>SISTEMA MUNICIPAL MI PERÚ</span>
                  <span className="live-badge">
                    <span className="dot-live" /> Portal En Vivo
                  </span>
                </div>
                <div className="city-illustration">
                  <div className="city-graphic">
                    <div className="graphic-b1" />
                    <div className="graphic-b2" />
                    <div className="graphic-b3" />
                  </div>
                </div>
                <div className="city-bottom">
                  <span>Portal Oficial y Publicaciones HD</span>
                  <strong>Juntos por un Mi Perú mejor</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Acceso Rápido */}
        <section className="quick">
          <div className="container quick-grid">
            <a href="#noticias" className="quick-item">
              <div className="quick-icon">📰</div>
              <div className="quick-info">
                <b>Noticias e Imágenes</b>
                <small>Proyectos y comunicados</small>
              </div>
              <span className="quick-arrow">→</span>
            </a>
            <a href="#noticias" className="quick-item">
              <div className="quick-icon">🏥</div>
              <div className="quick-info">
                <b>Campañas de Salud</b>
                <small>Atenciones y avisos</small>
              </div>
              <span className="quick-arrow">→</span>
            </a>
            <a href="#participa" className="quick-item">
              <div className="quick-icon">💬</div>
              <div className="quick-info">
                <b>Sugerencias Vecinales</b>
                <small>Comenta y propone</small>
              </div>
              <span className="quick-arrow">→</span>
            </a>
            <a href="#contacto" className="quick-item">
              <div className="quick-icon">📍</div>
              <div className="quick-info">
                <b>Atención Vecinal</b>
                <small>Contacto municipal</small>
              </div>
              <span className="quick-arrow">→</span>
            </a>
          </div>
        </section>

        {/* Sección de noticias */}
        <section className="section" id="noticias">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">COMUNICACIÓN OFICIAL MUNICIPAL</span>
                <h2>Noticias, Obras e Imágenes Destacadas</h2>
                <p>Mantente informado sobre las últimas actividades, proyectos y fotos oficiales en el distrito de Mi Perú.</p>
              </div>
              
              {isAdminLoggedIn && (
                <button className="btn btn-primary" onClick={openAdminPublish}>
                  + Publicar Noticia con Imagen
                </button>
              )}
            </div>

            {/* Filter Tabs & Search */}
            <div className="news-filters">
              {['TODAS', 'NOTICIAS', 'ACTIVIDADES', 'OBRAS', 'CAMPAÑAS', 'AVISOS'].map(tab => (
                <button
                  key={tab}
                  className={`filter-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'TODAS' ? 'Todas las publicaciones' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                </button>
              ))}

              <div className="search-box">
                <span className="search-icon-inside">🔍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Buscar noticia u obra..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* News Cards Grid */}
            <div className="news-grid">
              {filteredNews.length > 0 ? (
                filteredNews.map(item => (
                  <article className="news-card" key={item.id}>
                    <div className="news-image">
                      <img 
                        src={item.imageUrl || newsImages.seguridad} 
                        alt={item.title} 
                        className="news-img-element"
                        loading="lazy"
                        onError={(e) => { e.target.src = newsImages.seguridad }}
                      />
                      <div className="news-image-overlay">
                        <span className={`tag-badge ${item.tag.toLowerCase()}`}>{item.tag}</span>
                      </div>
                    </div>
                    <div className="news-body">
                      <span className="news-date">📅 {item.date}</span>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                      
                      <div className="news-card-actions">
                        <button 
                          className="link-btn"
                          onClick={() => { setSelectedNews(item); setModalType('newsDetail'); }}
                        >
                          Ver noticia completa →
                        </button>

                        {/* Admin Controls on Cards */}
                        {isAdminLoggedIn && (
                          <div className="admin-card-controls">
                            <button className="btn-icon btn-icon-edit" onClick={() => handleStartEdit(item)}>
                              ✏️ Editar
                            </button>
                            <button className="btn-icon btn-icon-delete" onClick={() => handleDeleteNews(item.id)}>
                              🗑️ Eliminar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '12px' }}>
                  <p>No se encontraron publicaciones que coincidan con la búsqueda.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Sección Funcionalidades */}
        <section className="section section-soft" id="funcionalidades">
          <div className="container">
            <div className="section-head center">
              <div>
                <span className="eyebrow">CAPACIDADES DEL SISTEMA</span>
                <h2>Principales Funcionalidades de Mi Perú Conecta</h2>
                <p>Una plataforma moderna e integral diseñada para unir a la municipalidad con sus vecinos de manera transparente y eficiente.</p>
              </div>
            </div>

            <div className="feature-grid">
              {featuresList.map((feat, idx) => (
                <article className="feature-card" key={idx}>
                  <div className="feature-icon-box">{feat.icon}</div>
                  <h3>{feat.title}</h3>
                  <p>{feat.text}</p>
                  <a href={feat.link}>Conocer más →</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Sección Sugerencias */}
        <section className="participation" id="participa">
          <div className="container participation-grid">
            <div>
              <span className="eyebrow eyebrow-light">COMPROMISO VECINAL</span>
              <h2>Tu opinión y propuesta hacen la diferencia.</h2>
              <p>
                Envía tus comentarios, sugerencias o propuestas de mejora para tu barrio o sector. El equipo municipal revisará tus aportes para incluirlos en los planes distritales.
              </p>
              <div className="participation-points">
                <span>✓ Comentarios Ciudadanos</span>
                <span>✓ Sugerencias Vecinales</span>
                <span>✓ Propuestas de Proyectos</span>
              </div>
            </div>

            <form className="participation-form" onSubmit={handleAporteSubmit}>
              <h3>Enviar Sugerencia o Aporte</h3>
              
              <div className="form-group">
                <label>Tu Nombre Completo</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej. Juan Pérez"
                  value={aporteForm.nombres}
                  onChange={e => setAporteForm({...aporteForm, nombres: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Tipo de Aporte</label>
                <select
                  className="form-select"
                  value={aporteForm.tipo}
                  onChange={e => setAporteForm({...aporteForm, tipo: e.target.value})}
                  required
                >
                  <option value="Sugerencia">Sugerencia de Mejora</option>
                  <option value="Comentario">Comentario Vecinal</option>
                  <option value="Propuesta">Propuesta de Proyecto</option>
                </select>
              </div>

              <div className="form-group">
                <label>Asunto o Tema Principal</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej. Iluminación en parque central"
                  value={aporteForm.asunto}
                  onChange={e => setAporteForm({...aporteForm, asunto: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción detallada de tu aporte</label>
                <textarea
                  className="form-textarea"
                  rows="4"
                  placeholder="Cuéntanos tu idea, opinión o detalle del proyecto..."
                  value={aporteForm.texto}
                  onChange={e => setAporteForm({...aporteForm, texto: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Enviar Aporte a la Municipalidad →
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Pie de Página */}
      <footer className="footer" id="contacto">
        <div className="container">
          <div className="footer-grid">
            <div>
              <a className="brand footer-brand" href="#inicio" onClick={scrollToTop}>
                <div className="brand-icon-wrapper">
                  <span>MP</span>
                </div>
                <div className="brand-text">
                  <strong>Mi Perú</strong>
                  <small>CONECTA</small>
                </div>
              </a>
              <p>
                Plataforma oficial de información municipal y participación ciudadana del distrito de Mi Perú, Callao.
              </p>
              <div className="footer-contact-info">
                <span>📍 Av. Ayacucho S/N, Distrito de Mi Perú - Callao, Perú</span>
                <span>📞 Teléfono Municipal: (01) 553-2000</span>
                <span>✉️ Correo: contacto@miperuconecta.gob.pe</span>
              </div>
            </div>

            <div>
              <h4>Secciones Principales</h4>
              <div className="footer-links">
                <a href="#inicio" onClick={scrollToTop}>Inicio</a>
                <a href="#noticias">Noticias e Imágenes</a>
                <a href="#funcionalidades">Funcionalidades</a>
                <a href="#participa">Sugerencias Vecinales</a>
              </div>
            </div>

            <div>
              <h4>Atención Vecinal</h4>
              <div className="footer-links">
                <a href="#participa">Sugerencias</a>
                <a href="#contacto">Contacto Municipal</a>
                {!isAdminLoggedIn && !currentUser && (
                  <button onClick={openLogin} style={{ color: '#94a3b8', textAlign: 'left' }}>Acceso Municipal Admin</button>
                )}
              </div>
            </div>

            {isAdminLoggedIn && (
              <div>
                <h4>Información del Sistema (Admin)</h4>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                  <strong>Sistema:</strong> Mi Perú Conecta v2.0<br />
                  <strong>Base de Datos:</strong> {registeredUsers.length} usuarios / {dbNewsList.length} publicaciones
                </p>
                <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                  <button className="btn btn-coral" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={openAdminPublish}>
                    + Publicar Novedad
                  </button>
                  <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '6px 12px', color: '#fca5a5', borderColor: '#fca5a5' }} onClick={handleAdminLogout}>
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="footer-bottom">
            <div>
              © 2026 <strong>Mi Perú Conecta</strong> · Sistema de Información Municipal y Participación Ciudadana.
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <a href="#inicio" onClick={scrollToTop}>Términos de Servicio</a>
              <a href="#inicio" onClick={scrollToTop}>Política de Privacidad</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ===========================================================================
          MODALES INTERACTIVOS Y GESTIÓN DB
          =========================================================================== */}

      {/* Modal de Gestión de Base de Datos para el Administrador */}
      {modalType === 'adminUsers' && (
        <Modal title="Gestor de Base de Datos Municipal (SQL DB)" onClose={closeModal}>
          <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '14px' }}>
            Consulte y administre en tiempo real los registros de la base de datos:
          </p>
          
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <button 
              className={`filter-btn ${userListTab === 'PUBLICACIONES' ? 'active' : ''}`}
              onClick={() => setUserListTab('PUBLICACIONES')}
              style={{ background: userListTab === 'PUBLICACIONES' ? '#0284c7' : '', borderColor: userListTab === 'PUBLICACIONES' ? '#0284c7' : '' }}
            >
              📢 Publicaciones DB ({dbNewsList.length})
            </button>
            <button 
              className={`filter-btn ${userListTab === 'VECINOS' ? 'active' : ''}`}
              onClick={() => setUserListTab('VECINOS')}
            >
              👤 Vecinos ({citizenUsers.length})
            </button>
            <button 
              className={`filter-btn ${userListTab === 'ADMINS' ? 'active' : ''}`}
              onClick={() => setUserListTab('ADMINS')}
              style={{ background: userListTab === 'ADMINS' ? '#dc2626' : '', borderColor: userListTab === 'ADMINS' ? '#dc2626' : '' }}
            >
              🛡️ Admins ({adminUsersList.length})
            </button>
            <button 
              className={`filter-btn ${userListTab === 'AUDITORIA' ? 'active' : ''}`}
              onClick={() => setUserListTab('AUDITORIA')}
              style={{ background: userListTab === 'AUDITORIA' ? '#475569' : '', borderColor: userListTab === 'AUDITORIA' ? '#475569' : '' }}
            >
              📜 Bitácora DB ({dbAuditLogs.length})
            </button>
          </div>

          <div style={{ maxHeight: '360px', overflowY: 'auto', marginBottom: '20px', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' }}>
            {/* Pestaña: PUBLICACIONES DB */}
            {userListTab === 'PUBLICACIONES' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '0.9rem', color: '#0369a1', margin: 0 }}>
                    Tabla <code>publicaciones</code> en Base de Datos ({dbNewsList.length})
                  </h4>
                  <button className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.78rem' }} onClick={openAdminPublish}>
                    + Agregar Publicación
                  </button>
                </div>
                {dbNewsList.length > 0 ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ background: '#e0f2fe', textAlign: 'left', color: '#0369a1' }}>
                        <th style={{ padding: '8px' }}>ID</th>
                        <th style={{ padding: '8px' }}>Categoría</th>
                        <th style={{ padding: '8px' }}>Título</th>
                        <th style={{ padding: '8px' }}>Fecha</th>
                        <th style={{ padding: '8px' }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dbNewsList.map(p => (
                        <tr key={p.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', fontWeight: 'bold' }}>#{p.id}</td>
                          <td style={{ padding: '8px' }}>
                            <span className={`tag-badge ${p.tag.toLowerCase()}`}>{p.tag}</span>
                          </td>
                          <td style={{ padding: '8px', fontWeight: 'bold', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {p.title}
                          </td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{p.date}</td>
                          <td style={{ padding: '8px' }}>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button 
                                className="btn-icon btn-icon-edit" 
                                onClick={() => handleStartEdit(p)}
                                style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                              >
                                ✏️ Editar
                              </button>
                              <button 
                                className="btn-icon btn-icon-delete" 
                                onClick={() => handleDeleteNews(p.id)}
                                style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ fontStyle: 'italic', color: '#64748b', padding: '20px 0', textAlign: 'center' }}>No hay publicaciones en la base de datos.</p>
                )}
              </>
            )}

            {/* Pestaña: VECINOS */}
            {userListTab === 'VECINOS' && (
              <>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '8px', color: '#4338ca' }}>
                  Tabla <code>usuarios</code> (Vecinos Registrados: {citizenUsers.length})
                </h4>
                {citizenUsers.length > 0 ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ background: '#e0e7ff', textAlign: 'left', color: '#3730a3' }}>
                        <th style={{ padding: '8px' }}>DNI</th>
                        <th style={{ padding: '8px' }}>Nombre Completo</th>
                        <th style={{ padding: '8px' }}>Correo Electrónico</th>
                        <th style={{ padding: '8px' }}>Fecha Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {citizenUsers.map(u => (
                        <tr key={u.id_usuario} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px' }}>{u.dni}</td>
                          <td style={{ padding: '8px', fontWeight: 'bold' }}>{u.nombre_completo}</td>
                          <td style={{ padding: '8px' }}>{u.correo}</td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{u.fecha_registro || 'Reciente'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ fontStyle: 'italic', color: '#64748b', padding: '20px 0', textAlign: 'center' }}>No hay vecinos registrados en este momento.</p>
                )}
              </>
            )}

            {/* Pestaña: ADMINS */}
            {userListTab === 'ADMINS' && (
              <>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '8px', color: '#dc2626' }}>
                  Tabla <code>usuarios</code> (Administradores Autorizados: {adminUsersList.length})
                </h4>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ background: '#fee2e2', textAlign: 'left', color: '#991b1b' }}>
                      <th style={{ padding: '8px' }}>ID</th>
                      <th style={{ padding: '8px' }}>Nombre del Administrador</th>
                      <th style={{ padding: '8px' }}>Correo Institucional</th>
                      <th style={{ padding: '8px' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminUsersList.map(u => (
                      <tr key={u.id_usuario} style={{ borderBottom: '1px solid #fee2e2' }}>
                        <td style={{ padding: '8px' }}>#{u.id_usuario}</td>
                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{u.nombre_completo}</td>
                        <td style={{ padding: '8px', color: '#dc2626', fontWeight: 600 }}>{u.correo}</td>
                        <td style={{ padding: '8px' }}>
                          <span className="tag-badge obras">AUTORIZADO</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Pestaña: AUDITORIA */}
            {userListTab === 'AUDITORIA' && (
              <>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '8px', color: '#334155' }}>
                  Tabla <code>historial_registros</code> (Bitácora de Auditoría)
                </h4>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', textAlign: 'left', color: '#334155' }}>
                      <th style={{ padding: '6px' }}>Fecha</th>
                      <th style={{ padding: '6px' }}>Evento</th>
                      <th style={{ padding: '6px' }}>Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dbAuditLogs.map(log => (
                      <tr key={log.id_historial} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px', color: '#64748b', whiteSpace: 'nowrap' }}>{log.fecha_evento}</td>
                        <td style={{ padding: '6px', fontWeight: 'bold', color: '#4338ca' }}>{log.tipo_evento}</td>
                        <td style={{ padding: '6px' }}>{log.descripcion_evento}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
          <button className="btn btn-outline btn-full" onClick={closeModal}>Cerrar Gestor de Base de Datos</button>
        </Modal>
      )}

      {/* Admin Publish/Edit Modal */}
      {modalType === 'adminPublish' && (
        <Modal title={editingNews ? "Editar Publicación en Base de Datos" : "Publicar Nueva Entrada en Base de Datos"} onClose={closeModal}>
          <p style={{ fontSize: '0.875rem', color: '#475569' }}>
            {editingNews ? "Modifica el contenido y la categoría en la DB." : "Selecciona la categoría (Noticias, Actividades, Obras, Campañas, Avisos) e ingresa la fotografía."}
          </p>
          <form onSubmit={handlePublishSubmit}>
            <div className="form-group">
              <label>Categoría / Tipo de Publicación</label>
              <select 
                className="form-select"
                value={pubForm.tag}
                onChange={e => setPubForm({...pubForm, tag: e.target.value})}
                required
              >
                <option value="NOTICIAS">📰 NOTICIAS</option>
                <option value="ACTIVIDADES">🎉 ACTIVIDADES</option>
                <option value="OBRAS">🚧 OBRAS</option>
                <option value="CAMPAÑA">🏥 CAMPAÑA</option>
                <option value="AVISOS">🔔 AVISOS</option>
              </select>
            </div>

            <div className="form-group">
              <label>Título de la Publicación</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Ej. Inauguración de la nueva plaza en Sector 2" 
                value={pubForm.title}
                onChange={e => setPubForm({...pubForm, title: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label>Fotografía Predeterminada HD</label>
              <select 
                className="form-select"
                value={pubForm.presetImage}
                onChange={e => setPubForm({...pubForm, presetImage: e.target.value, customImageUrl: ''})}
              >
                <option value="seguridad">📷 Central de Seguridad / Monitoreo HD</option>
                <option value="obras">📷 Obras Viales y Asfaltado HD</option>
                <option value="cultura">📷 Feria Gastronómica y Cultural HD</option>
                <option value="salud">📷 Campaña de Salud y Médicos HD</option>
                <option value="alumbrado">📷 Renovación de Alumbrado Público HD</option>
                <option value="participativo">📷 Presupuesto Participativo HD</option>
              </select>
            </div>

            <div className="form-group">
              <label>O Enlace URL de Imagen Personalizada (Opcional)</label>
              <input 
                type="url" 
                className="form-input" 
                placeholder="https://ejemplo.com/imagen.jpg" 
                value={pubForm.customImageUrl}
                onChange={e => setPubForm({...pubForm, customImageUrl: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>Fecha de Publicación</label>
              <input 
                type="text" 
                className="form-input" 
                value={pubForm.date}
                onChange={e => setPubForm({...pubForm, date: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label>Contenido / Descripción Detallada</label>
              <textarea 
                className="form-textarea" 
                rows="4" 
                placeholder="Escribe el texto informativo completo..." 
                value={pubForm.text}
                onChange={e => setPubForm({...pubForm, text: e.target.value})}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              {editingNews ? "Guardar Cambios →" : "Publicar Ahora →"}
            </button>
          </form>
        </Modal>
      )}

      {/* Login Modal */}
      {modalType === 'login' && (
        <Modal title="Ingresar a Mi Perú Conecta" onClose={closeModal}>
          <p style={{ fontSize: '0.9rem', color: '#475569' }}>
            Ingresa con tu correo registrado para acceder a las funcionalidades del portal.
          </p>
          <form onSubmit={handleUserLoginSubmit}>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="vecino@ejemplo.com" 
                value={loginForm.correo}
                onChange={e => setLoginForm({...loginForm, correo: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••" 
                value={loginForm.password}
                onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Iniciar Sesión →</button>
          </form>

          <div style={{ marginTop: '16px', textAlign: 'center', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
            <button 
              type="button"
              onClick={openRecoverModal}
              style={{ fontSize: '0.875rem', color: '#4338ca', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              🔑 ¿Olvidaste tu contraseña? Restablécela en 3 pasos aquí
            </button>
          </div>
        </Modal>
      )}

      {/* MODAL DE RECUPERACIÓN Y CAMBIO DE CONTRASEÑA EN 3 PASOS */}
      {modalType === 'recover' && (
        <Modal title="Recuperación y Cambio de Contraseña" onClose={closeModal}>
          <div className="recovery-steps-bar">
            <div className="recovery-step-line">
              <div 
                className="recovery-step-line-progress" 
                style={{ width: recoverStep === 1 ? '0%' : recoverStep === 2 ? '50%' : '100%' }}
              />
            </div>
            
            <div className={`recovery-step-item ${recoverStep === 1 ? 'active' : recoverStep > 1 ? 'completed' : ''}`}>
              <div className="step-circle">{recoverStep > 1 ? '✓' : '1'}</div>
              <span className="step-label-text">Identidad</span>
            </div>

            <div className={`recovery-step-item ${recoverStep === 2 ? 'active' : recoverStep > 2 ? 'completed' : ''}`}>
              <div className="step-circle">{recoverStep > 2 ? '✓' : '2'}</div>
              <span className="step-label-text">Código OTP</span>
            </div>

            <div className={`recovery-step-item ${recoverStep >= 3 ? 'active' : ''}`}>
              <div className="step-circle">{recoverStep === 4 ? '✓' : '3'}</div>
              <span className="step-label-text">Nueva Clave</span>
            </div>
          </div>

          {/* PASO 1 */}
          {recoverStep === 1 && (
            <form onSubmit={handleRecoverStep1}>
              <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '16px' }}>
                <strong>Paso 1:</strong> Ingresa tu correo electrónico registrado y tu número de DNI para validar tu identidad.
              </p>
              
              <div className="form-group">
                <label>Correo Electrónico Registrado</label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="ejemplo@correo.com" 
                  value={recoverForm.correo}
                  onChange={e => setRecoverForm({...recoverForm, correo: e.target.value})}
                  required 
                />
              </div>

              <div className="form-group">
                <label>Número de DNI Registrado</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="8 dígitos de tu documento" 
                  maxLength="8"
                  value={recoverForm.dni}
                  onChange={e => setRecoverForm({...recoverForm, dni: e.target.value.replace(/\D/g, '')})}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Verificar Identidad y Enviar Código →
              </button>

              <div style={{ marginTop: '14px', textAlign: 'center' }}>
                <button 
                  type="button" 
                  onClick={() => setModalType('login')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  ← Cancelar y volver al Inicio de Sesión
                </button>
              </div>
            </form>
          )}

          {/* PASO 2 */}
          {recoverStep === 2 && (
            <form onSubmit={handleRecoverStep2}>
              <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '12px' }}>
                <strong>Paso 2:</strong> Hola <strong>{recoverForm.userName}</strong>. Se ha generado un código de verificación de 6 dígitos para el correo <strong>{recoverForm.maskedEmail}</strong>.
              </p>

              <div className="otp-card">
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>CÓDIGO GENERADO DE SEGURIDAD SIMULADO:</span>
                <div className="otp-code-box">{recoverForm.generatedOtp}</div>
                <small style={{ color: '#475569' }}>Ingresa este código a continuación para autorizar el cambio de contraseña:</small>
              </div>

              <div className="form-group">
                <label>Código de Verificación (6 dígitos)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Ingresa los 6 dígitos" 
                  maxLength="6"
                  style={{ letterSpacing: '4px', fontSize: '1.1rem', textAlign: 'center', fontWeight: 'bold' }}
                  value={recoverForm.inputOtp}
                  onChange={e => setRecoverForm({...recoverForm, inputOtp: e.target.value.replace(/\D/g, '')})}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Validar Código de Seguridad →
              </button>

              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <button 
                  type="button" 
                  onClick={() => setRecoverStep(1)}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                >
                  ← Cambiar Correo/DNI
                </button>
                <button 
                  type="button" 
                  onClick={handleResendOtp}
                  style={{ background: 'none', border: 'none', color: '#4338ca', fontWeight: 700, cursor: 'pointer' }}
                >
                  🔄 Reenviar Código
                </button>
              </div>
            </form>
          )}

          {/* PASO 3 */}
          {recoverStep === 3 && (
            <form onSubmit={handleRecoverStep3}>
              <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '12px' }}>
                <strong>Paso 3:</strong> Crea una nueva contraseña segura para tu cuenta.
              </p>

              <div className="form-group">
                <label>Nueva Contraseña</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showNewPass ? 'text' : 'password'}
                    className="form-input" 
                    placeholder="Escribe tu nueva contraseña" 
                    value={recoverForm.newPassword}
                    onChange={e => setRecoverForm({...recoverForm, newPassword: e.target.value})}
                    required 
                  />
                  <button 
                    type="button" 
                    className="btn-toggle-eye"
                    onClick={() => setShowNewPass(!showNewPass)}
                    title={showNewPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showNewPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {recoverForm.newPassword && (
                <div className="strength-meter-box">
                  <div className="strength-info">
                    <span>Fortaleza de Contraseña:</span>
                    <span>{getPasswordStrength(recoverForm.newPassword).label}</span>
                  </div>
                  <div className="strength-bar-track">
                    <div className={`strength-bar-fill ${getPasswordStrength(recoverForm.newPassword).class}`} />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Confirmar Nueva Contraseña</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showConfirmPass ? 'text' : 'password'}
                    className="form-input" 
                    placeholder="Repite tu nueva contraseña" 
                    value={recoverForm.confirmPassword}
                    onChange={e => setRecoverForm({...recoverForm, confirmPassword: e.target.value})}
                    required 
                  />
                  <button 
                    type="button" 
                    className="btn-toggle-eye"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    title={showConfirmPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showConfirmPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="req-list">
                <div className={`req-item ${recoverForm.newPassword.length >= 6 ? 'met' : ''}`}>
                  <span>{recoverForm.newPassword.length >= 6 ? '✓' : '○'}</span> Mínimo 6 caracteres
                </div>
                <div className={`req-item ${/\d/.test(recoverForm.newPassword) ? 'met' : ''}`}>
                  <span>{/\d/.test(recoverForm.newPassword) ? '✓' : '○'}</span> Contiene al menos un número
                </div>
                <div className={`req-item ${recoverForm.newPassword && recoverForm.newPassword === recoverForm.confirmPassword ? 'met' : ''}`}>
                  <span>{recoverForm.newPassword && recoverForm.newPassword === recoverForm.confirmPassword ? '✓' : '○'}</span> Las contraseñas coinciden
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '16px' }}>
                🔒 Guardar Nueva Contraseña y Finalizar →
              </button>
            </form>
          )}

          {/* PASO 4 */}
          {recoverStep === 4 && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>🎉</div>
              <h3 style={{ color: '#047857', marginBottom: '8px' }}>¡Contraseña Restablecida con Éxito!</h3>
              <p style={{ color: '#475569', fontSize: '0.925rem', marginBottom: '24px' }}>
                Tu contraseña ha sido actualizada correctamente. Ya puedes iniciar sesión con tu nueva contraseña.
              </p>
              <button 
                className="btn btn-primary btn-full"
                onClick={() => setModalType('login')}
              >
                Iniciar Sesión Ahora →
              </button>
            </div>
          )}
        </Modal>
      )}

      {/* User Register Modal */}
      {modalType === 'register' && (
        <Modal title="Crear Cuenta Vecinal" onClose={closeModal}>
          <p style={{ fontSize: '0.875rem', color: '#475569' }}>
            Regístrate para dar seguimiento a tus aportes y acceder a todos los servicios del portal municipal.
          </p>
          <form onSubmit={handleUserRegisterSubmit}>
            <div className="form-group">
              <label>Nombre Completo</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Tu nombre y apellidos" 
                value={regForm.nombre_completo}
                onChange={e => setRegForm({...regForm, nombre_completo: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>DNI o Documento de Identidad</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="8 dígitos" 
                value={regForm.dni}
                onChange={e => setRegForm({...regForm, dni: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="correo@ejemplo.com" 
                value={regForm.correo}
                onChange={e => setRegForm({...regForm, correo: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Crear Contraseña</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Crea una contraseña segura" 
                value={regForm.password}
                onChange={e => setRegForm({...regForm, password: e.target.value})}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Crear Mi Cuenta →</button>
          </form>
        </Modal>
      )}

      {/* Detail Modal */}
      {modalType === 'newsDetail' && selectedNews && (
        <Modal title={selectedNews.title} onClose={closeModal}>
          <img 
            src={selectedNews.imageUrl || newsImages.seguridad} 
            alt={selectedNews.title}
            className="modal-news-img"
            onError={(e) => { e.target.src = newsImages.seguridad }}
          />
          <div style={{ marginBottom: '12px' }}>
            <span className={`tag-badge ${selectedNews.tag.toLowerCase()}`}>{selectedNews.tag}</span>
            <span style={{ marginLeft: '12px', fontSize: '0.85rem', color: '#64748b' }}>📅 {selectedNews.date}</span>
          </div>
          <p style={{ fontSize: '1rem', lineHeight: '1.6', color: '#334155', marginBottom: '20px' }}>
            {selectedNews.text}
          </p>
          <button className="btn btn-outline btn-full" onClick={closeModal}>Cerrar Publicación</button>
        </Modal>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast">
          <span>✅</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  )
}

export default App