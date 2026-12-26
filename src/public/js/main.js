const API_BASE = '/api/v1';

// Estado en memoria para cruzar nombres en préstamos y selects
let librosCache = [];
let usuariosCache = [];

// Referencias DOM
const alertBox = document.getElementById('alert-box');

// Libros DOM
const formLibro = document.getElementById('form-libro');
const libroIdInput = document.getElementById('libro-id');
const libroTituloInput = document.getElementById('libro-titulo');
const libroAutorInput = document.getElementById('libro-autor');
const btnLibroSubmit = document.getElementById('btn-libro-submit');
const btnLibroCancel = document.getElementById('btn-libro-cancel');
const tbodyLibros = document.getElementById('tbody-libros');

// Socios DOM
const formUsuario = document.getElementById('form-usuario');
const usuarioIdInput = document.getElementById('usuario-id');
const usuarioNombreInput = document.getElementById('usuario-nombre');
const usuarioEmailInput = document.getElementById('usuario-email');
const btnUsuarioSubmit = document.getElementById('btn-usuario-submit');
const btnUsuarioCancel = document.getElementById('btn-usuario-cancel');
const tbodyUsuarios = document.getElementById('tbody-usuarios');

// Préstamos DOM
const formPrestamo = document.getElementById('form-prestamo');
const prestamoLibroSelect = document.getElementById('prestamo-libro');
const prestamoUsuarioSelect = document.getElementById('prestamo-usuario');
const btnPrestamoSubmit = document.getElementById('btn-prestamo-submit');
const tbodyPrestamos = document.getElementById('tbody-prestamos');

let alertTimeout = null;

function showAlert(message, type = 'success') {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type}`;
  if (alertTimeout) clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    alertBox.className = 'alert hidden';
  }, 4500);
}

async function apiFetch(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Error ${response.status}`);
  }
  return data;
}

function createCell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function createBadge(text, isPositive) {
  const span = document.createElement('span');
  span.className = `badge ${isPositive ? 'badge-success' : 'badge-warning'}`;
  span.textContent = text;
  return span;
}

function createButton(text, className, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `btn btn-sm ${className}`;
  btn.textContent = text;
  btn.addEventListener('click', onClick);
  return btn;
}

// --- LIBROS ---

function resetLibroForm() {
  libroIdInput.value = '';
  formLibro.reset();
  btnLibroSubmit.textContent = 'Guardar Libro';
  btnLibroCancel.classList.add('hidden');
}

function renderLibros(libros) {
  tbodyLibros.textContent = '';
  if (libros.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'empty-msg';
    td.textContent = 'No hay libros registrados';
    tr.appendChild(td);
    tbodyLibros.appendChild(tr);
    return;
  }

  libros.forEach((libro) => {
    const tr = document.createElement('tr');
    tr.appendChild(createCell(String(libro.id)));
    tr.appendChild(createCell(libro.titulo));
    tr.appendChild(createCell(libro.autor));

    const tdEstado = document.createElement('td');
    tdEstado.appendChild(createBadge(libro.available ? 'Disponible' : 'Prestado', libro.available));
    tr.appendChild(tdEstado);

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'actions-cell';
    tdAcciones.appendChild(
      createButton('Editar', 'btn-secondary', () => {
        libroIdInput.value = libro.id;
        libroTituloInput.value = libro.titulo;
        libroAutorInput.value = libro.autor;
        btnLibroSubmit.textContent = 'Actualizar Libro';
        btnLibroCancel.classList.remove('hidden');
        libroTituloInput.focus();
      })
    );
    tdAcciones.appendChild(
      createButton('Eliminar', 'btn-danger', async () => {
        if (!confirm(`¿Seguro que deseas eliminar el libro "${libro.titulo}"?`)) return;
        try {
          await apiFetch(`/libros/${libro.id}`, { method: 'DELETE' });
          showAlert('Libro eliminado correctamente');
          if (String(libroIdInput.value) === String(libro.id)) resetLibroForm();
          await loadAll();
        } catch (err) {
          showAlert(err.message, 'error');
        }
      })
    );
    tr.appendChild(tdAcciones);
    tbodyLibros.appendChild(tr);
  });
}

formLibro.addEventListener('submit', async (e) => {
  e.preventDefault();
  const titulo = libroTituloInput.value.trim();
  const autor = libroAutorInput.value.trim();

  if (!titulo || !autor) {
    showAlert('El título y el autor son obligatorios', 'error');
    return;
  }

  const id = libroIdInput.value;
  btnLibroSubmit.disabled = true;
  try {
    if (id) {
      await apiFetch(`/libros/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ titulo, autor })
      });
      showAlert('Libro actualizado correctamente');
    } else {
      await apiFetch('/libros', {
        method: 'POST',
        body: JSON.stringify({ titulo, autor })
      });
      showAlert('Libro creado correctamente');
    }
    resetLibroForm();
    await loadAll();
  } catch (err) {
    showAlert(err.message, 'error');
  } finally {
    btnLibroSubmit.disabled = false;
  }
});

btnLibroCancel.addEventListener('click', resetLibroForm);

// --- SOCIOS ---

function resetUsuarioForm() {
  usuarioIdInput.value = '';
  formUsuario.reset();
  btnUsuarioSubmit.textContent = 'Guardar Socio';
  btnUsuarioCancel.classList.add('hidden');
}

function renderUsuarios(usuarios) {
  tbodyUsuarios.textContent = '';
  if (usuarios.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.className = 'empty-msg';
    td.textContent = 'No hay socios registrados';
    tr.appendChild(td);
    tbodyUsuarios.appendChild(tr);
    return;
  }

  usuarios.forEach((usuario) => {
    const tr = document.createElement('tr');
    tr.appendChild(createCell(String(usuario.id)));
    tr.appendChild(createCell(usuario.nombre));
    tr.appendChild(createCell(usuario.email));

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'actions-cell';
    tdAcciones.appendChild(
      createButton('Editar', 'btn-secondary', () => {
        usuarioIdInput.value = usuario.id;
        usuarioNombreInput.value = usuario.nombre;
        usuarioEmailInput.value = usuario.email;
        btnUsuarioSubmit.textContent = 'Actualizar Socio';
        btnUsuarioCancel.classList.remove('hidden');
        usuarioNombreInput.focus();
      })
    );
    tdAcciones.appendChild(
      createButton('Eliminar', 'btn-danger', async () => {
        if (!confirm(`¿Seguro que deseas eliminar al socio "${usuario.nombre}"?`)) return;
        try {
          await apiFetch(`/usuarios/${usuario.id}`, { method: 'DELETE' });
          showAlert('Socio eliminado correctamente');
          if (String(usuarioIdInput.value) === String(usuario.id)) resetUsuarioForm();
          await loadAll();
        } catch (err) {
          showAlert(err.message, 'error');
        }
      })
    );
    tr.appendChild(tdAcciones);
    tbodyUsuarios.appendChild(tr);
  });
}

formUsuario.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nombre = usuarioNombreInput.value.trim();
  const email = usuarioEmailInput.value.trim();

  if (!nombre || !email) {
    showAlert('El nombre y el email son obligatorios', 'error');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAlert('El formato del email no es válido', 'error');
    return;
  }

  const id = usuarioIdInput.value;
  btnUsuarioSubmit.disabled = true;
  try {
    if (id) {
      await apiFetch(`/usuarios/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nombre, email })
      });
      showAlert('Socio actualizado correctamente');
    } else {
      await apiFetch('/usuarios', {
        method: 'POST',
        body: JSON.stringify({ nombre, email })
      });
      showAlert('Socio registrado correctamente');
    }
    resetUsuarioForm();
    await loadAll();
  } catch (err) {
    showAlert(err.message, 'error');
  } finally {
    btnUsuarioSubmit.disabled = false;
  }
});

btnUsuarioCancel.addEventListener('click', resetUsuarioForm);

// --- PRÉSTAMOS ---

function renderPrestamoSelects(libros, usuarios) {
  const prevLibro = prestamoLibroSelect.value;
  const prevUsuario = prestamoUsuarioSelect.value;

  prestamoLibroSelect.textContent = '';
  const defaultLibroOpt = document.createElement('option');
  defaultLibroOpt.value = '';
  defaultLibroOpt.textContent = 'Selecciona un libro...';
  prestamoLibroSelect.appendChild(defaultLibroOpt);

  libros
    .filter((l) => l.available)
    .forEach((libro) => {
      const opt = document.createElement('option');
      opt.value = libro.id;
      opt.textContent = `${libro.titulo} (${libro.autor})`;
      prestamoLibroSelect.appendChild(opt);
    });
  prestamoLibroSelect.value = prevLibro;

  prestamoUsuarioSelect.textContent = '';
  const defaultUsuarioOpt = document.createElement('option');
  defaultUsuarioOpt.value = '';
  defaultUsuarioOpt.textContent = 'Selecciona un socio...';
  prestamoUsuarioSelect.appendChild(defaultUsuarioOpt);

  usuarios.forEach((usuario) => {
    const opt = document.createElement('option');
    opt.value = usuario.id;
    opt.textContent = `${usuario.nombre} (${usuario.email})`;
    prestamoUsuarioSelect.appendChild(opt);
  });
  prestamoUsuarioSelect.value = prevUsuario;
}

function renderPrestamos(prestamos) {
  tbodyPrestamos.textContent = '';
  if (prestamos.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.className = 'empty-msg';
    td.textContent = 'No hay préstamos registrados';
    tr.appendChild(td);
    tbodyPrestamos.appendChild(tr);
    return;
  }

  prestamos.forEach((prestamo) => {
    const libro = librosCache.find((l) => l.id === prestamo.libro_id);
    const usuario = usuariosCache.find((u) => u.id === prestamo.usuario_id);

    const tr = document.createElement('tr');
    tr.appendChild(createCell(String(prestamo.id)));
    tr.appendChild(createCell(libro ? libro.titulo : `Libro #${prestamo.libro_id}`));
    tr.appendChild(createCell(usuario ? usuario.nombre : `Socio #${prestamo.usuario_id}`));

    const tdEstado = document.createElement('td');
    tdEstado.appendChild(createBadge(prestamo.returned ? 'Devuelto' : 'Pendiente', prestamo.returned));
    tr.appendChild(tdEstado);

    tr.appendChild(createCell(prestamo.prestamo_date || '-'));

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'actions-cell';

    if (!prestamo.returned) {
      tdAcciones.appendChild(
        createButton('Devolver', 'btn-success', async () => {
          try {
            await apiFetch(`/prestamos/${prestamo.id}`, {
              method: 'PUT',
              body: JSON.stringify({ returned: true })
            });
            showAlert('Préstamo marcado como devuelto');
            await loadAll();
          } catch (err) {
            showAlert(err.message, 'error');
          }
        })
      );
    }

    tdAcciones.appendChild(
      createButton('Eliminar', 'btn-danger', async () => {
        if (!confirm(`¿Seguro que deseas eliminar el préstamo #${prestamo.id}?`)) return;
        try {
          await apiFetch(`/prestamos/${prestamo.id}`, { method: 'DELETE' });
          showAlert('Préstamo eliminado correctamente');
          await loadAll();
        } catch (err) {
          showAlert(err.message, 'error');
        }
      })
    );
    tr.appendChild(tdAcciones);
    tbodyPrestamos.appendChild(tr);
  });
}

formPrestamo.addEventListener('submit', async (e) => {
  e.preventDefault();
  const libro_id = Number(prestamoLibroSelect.value);
  const usuario_id = Number(prestamoUsuarioSelect.value);

  if (!libro_id || !usuario_id) {
    showAlert('Debes seleccionar un libro y un socio', 'error');
    return;
  }

  btnPrestamoSubmit.disabled = true;
  try {
    await apiFetch('/prestamos', {
      method: 'POST',
      body: JSON.stringify({ libro_id, usuario_id })
    });
    showAlert('Préstamo registrado correctamente');
    formPrestamo.reset();
    await loadAll();
  } catch (err) {
    showAlert(err.message, 'error');
  } finally {
    btnPrestamoSubmit.disabled = false;
  }
});

// --- CARGA INICIAL ---

async function loadAll() {
  try {
    const [libros, usuarios, prestamos] = await Promise.all([
      apiFetch('/libros'),
      apiFetch('/usuarios'),
      apiFetch('/prestamos')
    ]);
    librosCache = libros;
    usuariosCache = usuarios;

    renderLibros(libros);
    renderUsuarios(usuarios);
    renderPrestamoSelects(libros, usuarios);
    renderPrestamos(prestamos);
  } catch (err) {
    showAlert(`Error al cargar los datos: ${err.message}`, 'error');
  }
}

document.addEventListener('DOMContentLoaded', loadAll);
