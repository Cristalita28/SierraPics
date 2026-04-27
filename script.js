// Claves para acceder a los datos en localStorage
const KEY_USUARIOS = 'sierrapics_usuarios';
const KEY_SESION = 'sierrapics_sesion';
const KEY_FOTOS = 'sierrapics_fotos';
const KEY_GENERACIONES = 'sierrapics_generaciones';
const KEY_COMENTARIOS = 'sierrapics_comentarios';
const KEY_REACCIONES = 'sierrapics_reacciones';
const KEY_REPORTES = 'sierrapics_reportes';

// Recupera datos desde localStorage usando una clave específica
// Si no existen datos, retorna un arreglo vacío
function obtener(clave) {
  return JSON.parse(localStorage.getItem(clave) || '[]');
}

// Guarda datos en localStorage convirtiéndolos a formato JSON
function guardar(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// SECCIÓN: DATOS INICIALES
// Se cargan una sola vez si localStorage está vacío.
// Incluye generaciones, usuarios de ejemplo y fotos del logo.
function inicializarDatos() {
  if (obtener(KEY_GENERACIONES).length === 0) {
    guardar(KEY_GENERACIONES, [
      { id: 'gen1', nombre: '2020-2024' },
      { id: 'gen2', nombre: '2021-2025' },
      { id: 'gen3', nombre: '2022-2026' }
    ]);
  }

  if (obtener(KEY_USUARIOS).length === 0) {
    guardar(KEY_USUARIOS, [
      {
        id: 'u1', nombre: 'Admin', apellidos: 'Sistema',
        correo: 'admin@unisierra.edu.mx',
        passHash: btoa('admin123'),
        idGeneracion: 'gen1', esAdmin: true,
        fechaRegistro: new Date().toISOString()
      },
      {
        id: 'u2', nombre: 'Cristal Alejandra', apellidos: 'Arvayo Cota',
        correo: 'a23050008@unisierra.edu.mx',
        passHash: btoa('alumna123'),
        idGeneracion: 'gen2', esAdmin: false,
        fechaRegistro: new Date().toISOString()
      }
    ]);
  }

  if (obtener(KEY_FOTOS).length === 0) {
    guardar(KEY_FOTOS, [
      {
        id: 'f1', descripcion: 'Ceremonia de bienvenida generación 2020', idUsuario: 'u1', idGeneracion: 'gen1',
        dataUrl: 'logoSierraPics.png', esExternal: true, fecha: new Date(2024, 8, 10).toISOString()
      },
      {
        id: 'f2', descripcion: 'Graduación campus universitario', idUsuario: 'u2', idGeneracion: 'gen2',
        dataUrl: 'logoSierraPics.png', esExternal: true, fecha: new Date(2025, 2, 15).toISOString()
      },
      {
        id: 'f3', descripcion: 'Día del estudiante UniSierra', idUsuario: 'u1', idGeneracion: 'gen1',
        dataUrl: 'logoSierraPics.png', esExternal: true, fecha: new Date(2025, 5, 20).toISOString()
      }
    ]);
  }
}

// SECCIÓN: AUTENTICACIÓN
function switchTab(tab) {
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-registro').classList.toggle('hidden', tab !== 'registro');
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-registro').classList.toggle('active', tab === 'registro');
  ocultarMensajes();
}

// Valida correo institucional, busca el usuario en localStorage
// y compara la contraseña antes de conceder acceso
function iniciarSesion() {
  const correo = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  const errEl = document.getElementById('login-error');

  if (!correo || !pass) { mostrarError(errEl, 'Por favor llena todos los campos.'); return; }

  if (!correo.endsWith('@unisierra.edu.mx')) {
    mostrarError(errEl, 'Debes usar un correo institucional @unisierra.edu.mx');
    return;
  }

  const usuario = obtener(KEY_USUARIOS).find(u => u.correo === correo && u.passHash === btoa(pass));

  if (!usuario) { mostrarError(errEl, 'Correo o contraseña incorrectos.'); return; }

  // Guardar sesión activa como JSON en localStorage
  localStorage.setItem(KEY_SESION, JSON.stringify({ id: usuario.id }));
  cargarApp();
}

// Valida todos los campos, verifica dominio institucional,
// coincidencia de contraseñas y que el correo no esté duplicado
function registrarUsuario() {
  const nombre = document.getElementById('reg-nombre').value.trim();
  const apellidos = document.getElementById('reg-apellidos').value.trim();
  const correo = document.getElementById('reg-email').value.trim();
  const pass = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;
  const errEl = document.getElementById('reg-error');
  const okEl = document.getElementById('reg-ok');

  if (!nombre || !apellidos || !correo || !pass || !pass2) {
    mostrarError(errEl, 'Todos los campos son obligatorios.'); return;
  }
  if (!correo.endsWith('@unisierra.edu.mx')) {
    mostrarError(errEl, 'El correo debe pertenecer al dominio @unisierra.edu.mx'); return;
  }
  if (pass !== pass2) { mostrarError(errEl, 'Las contraseñas no coinciden.'); return; }
  if (pass.length < 6) { mostrarError(errEl, 'La contraseña debe tener al menos 6 caracteres.'); return; }

  const usuarios = obtener(KEY_USUARIOS);
  if (usuarios.find(u => u.correo === correo)) {
    mostrarError(errEl, 'Este correo ya está registrado.'); return;
  }

  usuarios.push({
    id: generarId(), nombre, apellidos, correo,
    passHash: btoa(pass),
    idGeneracion: null, esAdmin: false,
    fechaRegistro: new Date().toISOString()
  });
  guardar(KEY_USUARIOS, usuarios);

  errEl.classList.add('hidden');
  mostrarOk(okEl, '¡Cuenta creada! Ya puedes iniciar sesión.');
  ['reg-nombre', 'reg-apellidos', 'reg-email', 'reg-pass', 'reg-pass2']
    .forEach(id => document.getElementById(id).value = '');
}

// Cierra la sesión del usuario eliminando los datos de autenticación
// del localStorage para evitar acceso no autorizado.
// Limpia los campos al salir de tu cuenta.
function cerrarSesion() {
  localStorage.removeItem(KEY_SESION);
  document.getElementById('main-header').classList.remove('hidden');
  document.getElementById('login-pass').value = '';
  document.getElementById('login-email').value = '';
  document.getElementById('screen-app').style.display = 'none';
  document.getElementById('screen-auth').style.display = 'block';
  switchTab('login');
}

// Obtiene el usuario actualmente autenticado desde localStorage
// Se usa para validar acciones como subir fotos, comentar o dar like
function usuarioActual() {
  const sesion = JSON.parse(localStorage.getItem(KEY_SESION) || 'null');
  if (!sesion) return null;
  return obtener(KEY_USUARIOS).find(u => u.id === sesion.id) || null;
}

// SECCIÓN: NAVEGACIÓN
function cargarApp() {
  document.getElementById('main-header').classList.add('hidden');
  document.getElementById('screen-auth').style.display = 'none';
  document.getElementById('screen-app').style.display = 'block';
  cargarSelectoresGeneraciones();

  // Mostrar/ocultar botón Usuarios si es administrador
  const usuario = usuarioActual();
  document.querySelectorAll('.nav-btn-usuarios').forEach(b => {
    b.style.display = (usuario && usuario.esAdmin) ? '' : 'none';
  });

  mostrarSeccion('feed');
}

function mostrarSeccion(sec) {
  // Mapa de sección
  const navTextos = {
    feed: 'Publicaciones',
    galeria: 'Galería',
    subir: 'Subir',
    usuarios: 'Usuarios',
    perfil: 'Perfil'
  };

  // Ocultar sección Usuarios para usuarios sin privilegios
  const usuario = usuarioActual();
  if (sec === 'usuarios' && (!usuario || !usuario.esAdmin)) {
    alert('Solo los administradores pueden gestionar usuarios.');
    return;
  }

  // Ocultar todas las secciones y mostrar solo la seleccionada con display directo
  document.querySelectorAll('.seccion').forEach(s => s.style.display = 'none');
  document.getElementById('sec-' + sec).style.display = 'block';

  // Marcar el botón de navegación correcto como activo
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const textoActivo = navTextos[sec];
  document.querySelectorAll('.nav-btn').forEach(b => {
    if (b.textContent.trim() === textoActivo) b.classList.add('active');
  });

  // Cargar el contenido de la sección
  if (sec === 'feed') cargarFeed();
  if (sec === 'galeria') cargarGaleria();
  if (sec === 'usuarios') cargarUsuarios();
  if (sec === 'perfil') cargarPerfil();
  if (sec === 'subir') cargarSelectoresGeneraciones();
}

function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('hidden');
}

// SECCIÓN: FOTOGRAFÍAS

// Se valida el tipo (JPEG/PNG) y el tamaño máximo (5 MB)
// antes de mostrar la vista previa y permitir la subida
function previsualizarFoto() {
  const archivo = document.getElementById('foto-archivo').files[0];
  const errEl = document.getElementById('subir-error');
  const wrap = document.getElementById('foto-preview-wrap');
  const preview = document.getElementById('foto-preview');

  if (!archivo) return;

  if (!['image/jpeg', 'image/png'].includes(archivo.type)) {
    mostrarError(errEl, 'Solo se permiten imágenes en formato JPEG o PNG.');
    document.getElementById('foto-archivo').value = '';
    wrap.classList.add('hidden'); return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    mostrarError(errEl, 'La imagen no debe superar los 5 MB.');
    document.getElementById('foto-archivo').value = '';
    wrap.classList.add('hidden'); return;
  }

  errEl.classList.add('hidden');
  const reader = new FileReader();
  // FileReader convierte la imagen a Base64 (dataUrl)
  // para poder almacenarla directamente en localStorage
  reader.onload = e => { preview.src = e.target.result; wrap.classList.remove('hidden'); };
  reader.readAsDataURL(archivo);
}

// Crea el objeto foto con todos sus datos
// y lo guarda en localStorage asociado a una generación
function subirFoto() {
  const archivo = document.getElementById('foto-archivo').files[0];
  const desc = document.getElementById('foto-desc').value.trim();
  const idGen = document.getElementById('foto-gen').value;
  const errEl = document.getElementById('subir-error');
  const okEl = document.getElementById('subir-ok');

  if (!archivo) { mostrarError(errEl, 'Selecciona una imagen para publicar.'); return; }
  if (!desc) { mostrarError(errEl, 'Escribe una descripción para la fotografía.'); return; }

  const usuario = usuarioActual();
  if (!usuario) return;

  const fotos = obtener(KEY_FOTOS);
  fotos.push({
    id: generarId(),
    descripcion: desc,
    idUsuario: usuario.id,
    idGeneracion: idGen || null,
    dataUrl: document.getElementById('foto-preview').src,
    esExternal: false,
    fecha: new Date().toISOString()
  });
  guardar(KEY_FOTOS, fotos);

  document.getElementById('foto-archivo').value = '';
  document.getElementById('foto-desc').value = '';
  document.getElementById('foto-gen').value = '';
  document.getElementById('foto-preview-wrap').classList.add('hidden');
  errEl.classList.add('hidden');
  mostrarOk(okEl, '¡Fotografía publicada con éxito! Redirigiendo al feed...');

  // Redirige al feed tras 1.5 segundos para que el usuario vea su publicación
  setTimeout(() => {
    mostrarSeccion('feed');
    okEl.classList.add('hidden');
  }, 1500);
}

// Ordena todas las fotos por fecha descendente (la más reciente primero)
function cargarFeed() {
  const fotos = obtener(KEY_FOTOS).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  renderizarFotos('feed-container', fotos);
}

function cargarGaleria() {
  const idGen = document.getElementById('galeria-gen').value;
  const contenedor = document.getElementById('galeria-container');

  if (!idGen) {
    contenedor.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--color-text-muted)">
        <div style="font-size:3rem;margin-bottom:1rem">🎓</div>
        <p style="font-size:1.1rem;margin-bottom:0.5rem">Selecciona una generación</p>
        <p style="font-size:0.85rem">Elige una generación académica del selector para ver sus fotografías.</p>
      </div>`;
    return;
  }

  const fotos = obtener(KEY_FOTOS)
    .filter(f => f.idGeneracion === idGen)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  if (fotos.length === 0) {
    const gen = obtener(KEY_GENERACIONES).find(g => g.id === idGen);
    contenedor.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--color-text-muted)">
        <div style="font-size:3rem;margin-bottom:1rem">📷</div>
        <p style="font-size:1.1rem;margin-bottom:0.5rem">Sin fotografías aún</p>
        <p style="font-size:0.85rem">La generación <strong style="color:var(--color-accent)">${gen ? gen.nombre : ''}</strong> todavía no tiene publicaciones.</p>
      </div>`;
    return;
  }
  renderizarFotos('galeria-container', fotos);
}

// Filtra en tiempo real por texto en descripción y/o generación seleccionada
function buscarFotos() {
  const texto = document.getElementById('search-input').value.toLowerCase().trim();
  const idGen = document.getElementById('search-gen').value;

  let fotos = obtener(KEY_FOTOS);
  if (texto) fotos = fotos.filter(f => f.descripcion.toLowerCase().includes(texto));
  if (idGen) fotos = fotos.filter(f => f.idGeneracion === idGen);
  fotos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  renderizarFotos('feed-container', fotos);
}

function renderizarFotos(contenedorId, fotos) {
  const contenedor = document.getElementById(contenedorId);
  const usuarios = obtener(KEY_USUARIOS);
  const generaciones = obtener(KEY_GENERACIONES);
  const reacciones = obtener(KEY_REACCIONES);

  if (fotos.length === 0) {
    contenedor.innerHTML = '<p style="color:var(--color-text-muted);grid-column:1/-1">No hay fotografías para mostrar.</p>';
    return;
  }

  contenedor.innerHTML = fotos.map(foto => {
    const autor = usuarios.find(u => u.id === foto.idUsuario);
    const gen = generaciones.find(g => g.id === foto.idGeneracion);
    const likes = reacciones.filter(r => r.idFoto === foto.id).length;

    return `
      <div class="foto-card" onclick="abrirModal('${foto.id}')">
        <img src="${foto.dataUrl}" alt="${foto.descripcion}" loading="lazy" />
        <div class="foto-card-body">
          <p class="foto-card-desc">${foto.descripcion}</p>
          <p class="foto-card-meta">📷 ${autor ? autor.nombre + ' ' + autor.apellidos : 'Usuario'} ${gen ? ' · ' + gen.nombre : ''}</p>
          <p class="foto-card-meta">🗓 ${new Date(foto.fecha).toLocaleDateString('es-MX')}</p>
        </div>
        <div class="foto-card-footer">
          <span style="color:var(--color-like);font-size:0.85rem">♡ ${likes}</span>
        </div>
      </div>`;
  }).join('');
}

// SECCIÓN: MODAL DE DETALLE

let fotoActualId = null;

function abrirModal(idFoto) {
  fotoActualId = idFoto;

  const fotos = obtener(KEY_FOTOS);
  const usuarios = obtener(KEY_USUARIOS);
  const generaciones = obtener(KEY_GENERACIONES);
  const reacciones = obtener(KEY_REACCIONES);
  const usuario = usuarioActual();
  const foto = fotos.find(f => f.id === idFoto);
  if (!foto) return;

  const autor = usuarios.find(u => u.id === foto.idUsuario);
  const gen = generaciones.find(g => g.id === foto.idGeneracion);

  document.getElementById('modal-img').src = foto.dataUrl;
  document.getElementById('modal-desc').textContent = foto.descripcion;
  document.getElementById('modal-autor').textContent = '👤 ' + (autor ? autor.nombre + ' ' + autor.apellidos : 'Usuario desconocido');
  document.getElementById('modal-fecha').textContent = '🗓 ' + new Date(foto.fecha).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('modal-gen').textContent = gen ? '🎓 Generación: ' + gen.nombre : '';

  // Refleja si el usuario ya dio like a esta foto
  const yaLeDioLike = reacciones.some(r => r.idFoto === idFoto && r.idUsuario === usuario?.id);
  const likes = reacciones.filter(r => r.idFoto === idFoto).length;
  const btnLike = document.getElementById('btn-like');
  btnLike.innerHTML = `${yaLeDioLike ? '♥' : '♡'} <span id="like-count">${likes}</span>`;
  btnLike.className = 'btn-like' + (yaLeDioLike ? ' liked' : '');

  // Botones de editar y eliminar solo visibles para autor o administrador
  const esAutorOAdmin = usuario && (usuario.id === foto.idUsuario || usuario.esAdmin);
  document.getElementById('btn-editar').style.display = esAutorOAdmin ? '' : 'none';
  document.getElementById('btn-eliminar').style.display = esAutorOAdmin ? '' : 'none';

  document.getElementById('edit-wrap').classList.add('hidden');
  cargarComentarios(idFoto);
  document.getElementById('modal-foto').classList.remove('hidden');
}

function cerrarModal() {
  document.getElementById('modal-foto').classList.add('hidden');
  fotoActualId = null;
}

// Agrega o quita el like del usuario actual.
// Usa findIndex para detectar si ya existe y hacer toggle
function reaccionar() {
  const usuario = usuarioActual();
  if (!usuario || !fotoActualId) return;

  const reacciones = obtener(KEY_REACCIONES);
  const idx = reacciones.findIndex(r => r.idFoto === fotoActualId && r.idUsuario === usuario.id);

  if (idx >= 0) {
    reacciones.splice(idx, 1);
  } else {
    reacciones.push({ id: generarId(), idFoto: fotoActualId, idUsuario: usuario.id, tipo: 'like', fecha: new Date().toISOString() });
  }

  guardar(KEY_REACCIONES, reacciones);

  const yaLeDioLike = reacciones.some(r => r.idFoto === fotoActualId && r.idUsuario === usuario.id);
  const likes = reacciones.filter(r => r.idFoto === fotoActualId).length;
  const btnLike = document.getElementById('btn-like');
  btnLike.innerHTML = `${yaLeDioLike ? '♥' : '♡'} <span id="like-count">${likes}</span>`;
  btnLike.className = 'btn-like' + (yaLeDioLike ? ' liked' : '');
}

function mostrarEdicion() {
  const foto = obtener(KEY_FOTOS).find(f => f.id === fotoActualId);
  if (!foto) return;
  document.getElementById('edit-desc').value = foto.descripcion;
  document.getElementById('edit-wrap').classList.remove('hidden');
}

// Antes de guardar, verifica que el usuario sea autor o admin
function guardarEdicion() {
  const nuevaDesc = document.getElementById('edit-desc').value.trim();
  if (!nuevaDesc) { alert('La descripción no puede estar vacía.'); return; }

  const usuario = usuarioActual();
  const fotos = obtener(KEY_FOTOS);
  const idx = fotos.findIndex(f => f.id === fotoActualId);
  if (idx < 0) return;

  if (fotos[idx].idUsuario !== usuario?.id && !usuario?.esAdmin) {
    alert('No tienes permiso para editar esta publicación.'); return;
  }

  fotos[idx].descripcion = nuevaDesc;
  guardar(KEY_FOTOS, fotos);
  document.getElementById('modal-desc').textContent = nuevaDesc;
  cancelarEdicion();
}

function cancelarEdicion() {
  document.getElementById('edit-wrap').classList.add('hidden');
}

// Verifica permisos, elimina la foto y en cascada
// sus comentarios y reacciones asociados en localStorage
function eliminarFoto() {
  if (!fotoActualId) return;
  if (!confirm('¿Seguro que deseas eliminar esta fotografía? Esta acción no se puede deshacer.')) return;

  const usuario = usuarioActual();
  let fotos = obtener(KEY_FOTOS);
  const foto = fotos.find(f => f.id === fotoActualId);
  if (!foto) return;

  if (foto.idUsuario !== usuario?.id && !usuario?.esAdmin) {
    alert('No tienes permiso para eliminar esta publicación.'); return;
  }

  guardar(KEY_FOTOS, fotos.filter(f => f.id !== fotoActualId));
  guardar(KEY_COMENTARIOS, obtener(KEY_COMENTARIOS).filter(c => c.idFoto !== fotoActualId));
  guardar(KEY_REACCIONES, obtener(KEY_REACCIONES).filter(r => r.idFoto !== fotoActualId));

  cerrarModal();
  cargarFeed();
}

// Evita reportes duplicados del mismo usuario para la misma foto
function reportarFoto() {
  if (!fotoActualId) return;
  const motivo = prompt('¿Por qué deseas reportar esta publicación?');
  if (!motivo || !motivo.trim()) return;

  const usuario = usuarioActual();
  const reportes = obtener(KEY_REPORTES);

  if (reportes.some(r => r.idFoto === fotoActualId && r.idUsuario === usuario?.id)) {
    alert('Ya has reportado esta publicación anteriormente.'); return;
  }

  reportes.push({ id: generarId(), idFoto: fotoActualId, idUsuario: usuario?.id, motivo: motivo.trim(), fecha: new Date().toISOString() });
  guardar(KEY_REPORTES, reportes);
  alert('Reporte enviado. Gracias por ayudarnos a mantener la comunidad segura.');
}

// SECCIÓN: COMENTARIOS

// Obtiene y muestra los comentarios asociados a una fotografía
// Filtra los comentarios usando el índice de la imagen
function cargarComentarios(idFoto) {
  const comentarios = obtener(KEY_COMENTARIOS).filter(c => c.idFoto === idFoto);
  const usuarios = obtener(KEY_USUARIOS);
  const lista = document.getElementById('lista-comentarios');

  if (comentarios.length === 0) {
    lista.innerHTML = '<li style="color:var(--color-text-muted);font-size:0.85rem">Sé el primero en comentar.</li>';
    return;
  }

  lista.innerHTML = comentarios.map(c => {
    const autor = usuarios.find(u => u.id === c.idUsuario);
    return `<li>
      <strong>${autor ? autor.nombre : 'Usuario'}</strong>: ${c.contenido}
      <span style="color:var(--color-text-muted);font-size:0.75rem;float:right">${new Date(c.fecha).toLocaleDateString('es-MX')}</span>
    </li>`;
  }).join('');
}

// Permite agregar un comentario a una fotografía específica
// Verifica que el usuario esté autenticado antes de guardar
function agregarComentario() {
  const input = document.getElementById('nuevo-comentario');
  const texto = input.value.trim();
  const usuario = usuarioActual();

  if (!texto) { alert('Escribe un comentario primero.'); return; }
  if (!usuario) return;

  const comentarios = obtener(KEY_COMENTARIOS);
  comentarios.push({ id: generarId(), idFoto: fotoActualId, idUsuario: usuario.id, contenido: texto, fecha: new Date().toISOString() });
  guardar(KEY_COMENTARIOS, comentarios);
  input.value = '';
  cargarComentarios(fotoActualId);
}

// SECCIÓN: GENERACIONES Y USUARIOS

// Valida que no exista una generación con el mismo nombre antes de guardarla
function crearGeneracion() {
  const nombre = document.getElementById('gen-nombre').value.trim();
  const errEl = document.getElementById('gen-error');
  const okEl = document.getElementById('gen-ok');

  if (!nombre) { mostrarError(errEl, 'Escribe un nombre para la generación.'); return; }

  const generaciones = obtener(KEY_GENERACIONES);
  if (generaciones.find(g => g.nombre.toLowerCase() === nombre.toLowerCase())) {
    mostrarError(errEl, 'Ya existe una generación con ese nombre.'); return;
  }

  generaciones.push({ id: generarId(), nombre });
  guardar(KEY_GENERACIONES, generaciones);
  document.getElementById('gen-nombre').value = '';
  errEl.classList.add('hidden');
  mostrarOk(okEl, 'Generación creada con éxito.');
  cargarSelectoresGeneraciones();
  renderizarListaGeneraciones();
}

function eliminarGeneracion(id) {
  if (!confirm('¿Eliminar esta generación? Las fotos asociadas quedarán sin generación.')) return;
  guardar(KEY_GENERACIONES, obtener(KEY_GENERACIONES).filter(g => g.id !== id));
  cargarSelectoresGeneraciones();
  renderizarListaGeneraciones();
}

// Actualiza el campo idGeneracion del usuario seleccionado en localStorage
function asignarGeneracion(idUsuario) {
  const idGen = document.getElementById('sel-gen-' + idUsuario).value;
  const usuarios = obtener(KEY_USUARIOS);
  const idx = usuarios.findIndex(u => u.id === idUsuario);
  if (idx < 0) return;
  usuarios[idx].idGeneracion = idGen || null;
  guardar(KEY_USUARIOS, usuarios);
  mostrarOk(document.getElementById('gen-ok'), 'Generación asignada correctamente.');
}

function cargarUsuarios() {
  renderizarTablaUsuarios();
  renderizarListaGeneraciones();
}

function renderizarTablaUsuarios() {
  const usuarios = obtener(KEY_USUARIOS);
  const generaciones = obtener(KEY_GENERACIONES);
  const tbody = document.getElementById('tbody-usuarios');

  if (usuarios.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--color-text-muted)">No hay usuarios registrados.</td></tr>';
    return;
  }

  tbody.innerHTML = usuarios.map(u => {
    const genActual = generaciones.find(g => g.id === u.idGeneracion);
    const opciones = generaciones.map(g =>
      `<option value="${g.id}" ${u.idGeneracion === g.id ? 'selected' : ''}>${g.nombre}</option>`
    ).join('');

    return `<tr>
      <td>${u.nombre} ${u.apellidos} ${u.esAdmin ? '<span style="color:var(--color-accent);font-size:0.75rem">(Admin)</span>' : ''}</td>
      <td>${u.correo}</td>
      <td>${genActual ? genActual.nombre : '—'}</td>
      <td>
        <select id="sel-gen-${u.id}">
          <option value="">Sin generación</option>
          ${opciones}
        </select>
      </td>
      <td><button class="btn-secondary" onclick="asignarGeneracion('${u.id}')">Asignar</button></td>
    </tr>`;
  }).join('');
}

function renderizarListaGeneraciones() {
  const generaciones = obtener(KEY_GENERACIONES);
  const lista = document.getElementById('lista-generaciones');

  if (generaciones.length === 0) {
    lista.innerHTML = '<li style="color:var(--color-text-muted)">No hay generaciones registradas.</li>';
    return;
  }

  lista.innerHTML = generaciones.map(g =>
    `<li>🎓 ${g.nombre} <button onclick="eliminarGeneracion('${g.id}')">✕ Eliminar</button></li>`
  ).join('');
}

function cargarSelectoresGeneraciones() {
  const generaciones = obtener(KEY_GENERACIONES);
  const opciones = generaciones.map(g => `<option value="${g.id}">${g.nombre}</option>`).join('');

  // Selector de galería: primera opción neutra
  const elGaleria = document.getElementById('galeria-gen');
  if (elGaleria) {
    elGaleria.innerHTML = '<option value="">— Selecciona una generación —</option>' + opciones;
  }

  // Selector de subir: sin generación como opción válida
  const elFotoGen = document.getElementById('foto-gen');
  if (elFotoGen) {
    elFotoGen.innerHTML = '<option value="">Sin generación</option>' + opciones;
  }

  // Selector de búsqueda en feed: todas las generaciones
  const elSearch = document.getElementById('search-gen');
  if (elSearch) {
    elSearch.innerHTML = '<option value="">Todas las generaciones</option>' + opciones;
  }
}

// SECCIÓN: PERFIL
function cargarPerfil() {
  const usuario = usuarioActual();
  if (!usuario) return;

  const gen = obtener(KEY_GENERACIONES).find(g => g.id === usuario.idGeneracion);
  const misfotos = obtener(KEY_FOTOS)
    .filter(f => f.idUsuario === usuario.id)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  // Badge admin
  const badgeAdmin = usuario.esAdmin ? '<span class="badge-admin">Admin</span>' : '';
  document.getElementById('perfil-nombre').innerHTML =
    usuario.nombre + ' ' + usuario.apellidos + badgeAdmin;
  document.getElementById('perfil-correo').textContent = usuario.correo;
  document.getElementById('perfil-gen').textContent =
    gen ? gen.nombre : 'Sin generación asignada';

  // Mostrar foto de perfil o inicial según corresponda
  const fotoEl = document.getElementById('perfil-foto');
  const inicialEl = document.getElementById('perfil-inicial');
  if (usuario.fotoPerfil) {
    fotoEl.src = usuario.fotoPerfil;
    fotoEl.classList.remove('hidden');
    inicialEl.textContent = '';
  } else {
    fotoEl.classList.add('hidden');
    fotoEl.src = '';
    inicialEl.textContent = usuario.nombre.charAt(0).toUpperCase();
  }

  // Subtítulo con conteo de publicaciones
  const h3Perfil = document.querySelector('#sec-perfil .form-card h3');
  if (h3Perfil) h3Perfil.textContent = `Mis publicaciones (${misfotos.length})`;

  renderizarFotos('mis-fotos', misfotos);
}

// SECCIÓN: EDITAR PERFIL
// Permite cambiar nombre, apellidos y foto de perfil

// Variable temporal para la nueva foto mientras el usuario no guarda
let nuevaFotoPerfilDataUrl = null;
let fotoPerfilEliminada = false;

function abrirModalEditarPerfil() {
  const usuario = usuarioActual();
  if (!usuario) return;

  // Prellenar campos con datos actuales
  document.getElementById('edit-perfil-nombre').value = usuario.nombre;
  document.getElementById('edit-perfil-apellidos').value = usuario.apellidos;
  document.getElementById('edit-perfil-error').classList.add('hidden');
  document.getElementById('edit-perfil-ok').classList.add('hidden');
  document.getElementById('input-foto-perfil').value = '';

  // Resetear estado temporal de foto
  nuevaFotoPerfilDataUrl = null;
  fotoPerfilEliminada = false;

  // Mostrar foto actual en el preview del modal
  actualizarPreviewModal(usuario.fotoPerfil || null);

  document.getElementById('modal-editar-perfil').classList.remove('hidden');
}

function cerrarModalEditarPerfil() {
  document.getElementById('modal-editar-perfil').classList.add('hidden');
  nuevaFotoPerfilDataUrl = null;
  fotoPerfilEliminada = false;
}

// Actualiza el avatar preview dentro del modal
function actualizarPreviewModal(dataUrl) {
  const imgEl = document.getElementById('modal-avatar-img');
  const inicialEl = document.getElementById('modal-avatar-inicial');
  const btnQuitar = document.getElementById('btn-quitar-foto');
  const usuario = usuarioActual();

  if (dataUrl) {
    imgEl.src = dataUrl;
    imgEl.classList.remove('hidden');
    inicialEl.textContent = '';
    btnQuitar.classList.remove('hidden');
  } else {
    imgEl.classList.add('hidden');
    imgEl.src = '';
    inicialEl.textContent = usuario ? usuario.nombre.charAt(0).toUpperCase() : '?';
    btnQuitar.classList.add('hidden');
  }
}

// Previsualiza la foto elegida antes de guardar
function previsualizarFotoPerfil() {
  const archivo = document.getElementById('input-foto-perfil').files[0];
  if (!archivo) return;

  if (!['image/jpeg', 'image/png'].includes(archivo.type)) {
    mostrarError(document.getElementById('edit-perfil-error'), 'Solo se permiten imágenes JPEG o PNG.');
    return;
  }
  if (archivo.size > 5 * 1024 * 1024) {
    mostrarError(document.getElementById('edit-perfil-error'), 'La imagen no debe superar los 5 MB.');
    return;
  }

  document.getElementById('edit-perfil-error').classList.add('hidden');
  const reader = new FileReader();
  reader.onload = e => {
    nuevaFotoPerfilDataUrl = e.target.result;
    fotoPerfilEliminada = false;
    actualizarPreviewModal(nuevaFotoPerfilDataUrl);
  };
  reader.readAsDataURL(archivo);
}

// Quita la foto del preview (no guarda hasta presionar "Guardar")
function quitarFotoPerfil() {
  nuevaFotoPerfilDataUrl = null;
  fotoPerfilEliminada = true;
  document.getElementById('input-foto-perfil').value = '';
  actualizarPreviewModal(null);
}

// Guarda los cambios de nombre, apellidos y foto en localStorage
function guardarEditarPerfil() {
  const nombre = document.getElementById('edit-perfil-nombre').value.trim();
  const apellidos = document.getElementById('edit-perfil-apellidos').value.trim();
  const errEl = document.getElementById('edit-perfil-error');
  const okEl = document.getElementById('edit-perfil-ok');

  if (!nombre || !apellidos) {
    mostrarError(errEl, 'El nombre y los apellidos no pueden estar vacíos.');
    return;
  }

  const sesion = JSON.parse(localStorage.getItem(KEY_SESION) || 'null');
  if (!sesion) return;

  const usuarios = obtener(KEY_USUARIOS);
  const idx = usuarios.findIndex(u => u.id === sesion.id);
  if (idx < 0) return;

  usuarios[idx].nombre = nombre;
  usuarios[idx].apellidos = apellidos;

  // Actualizar foto de perfil según la acción del usuario
  if (nuevaFotoPerfilDataUrl) {
    usuarios[idx].fotoPerfil = nuevaFotoPerfilDataUrl;
  } else if (fotoPerfilEliminada) {
    usuarios[idx].fotoPerfil = null;
  }

  guardar(KEY_USUARIOS, usuarios);

  errEl.classList.add('hidden');
  mostrarOk(okEl, '¡Perfil actualizado correctamente!');

  // Reflejar cambios en la pantalla de perfil inmediatamente
  setTimeout(() => {
    cerrarModalEditarPerfil();
    cargarPerfil();
  }, 1200);
}

// SECCIÓN: UTILIDADES DE UI
function mostrarError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

function mostrarOk(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3000);
}

function ocultarMensajes() {
  ['login-error', 'reg-error', 'reg-ok'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

// SECCIÓN: INICIALIZACIÓN
// Carga datos iniciales y verifica la sesión activa
(function init() {
  inicializarDatos();
  // Si ya existe una sesión guardada, entra directo a la app sin pasar por login
  if (localStorage.getItem(KEY_SESION)) cargarApp();
})();