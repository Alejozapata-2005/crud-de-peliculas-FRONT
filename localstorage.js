const IMAGE_URLS = {
    INCEPTION: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400',
    DARK_KNIGHT: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400',
    INTERSTELLAR: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400',
    SHAWSHANK: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=400',
    PULP_FICTION: 'https://images.unsplash.com/photo-1594908900066-3f47337549d8?w=400',

    PLACEHOLDER: 'https://via.placeholder.com/400x600?text=Sin+Imagen',
    PLACEHOLDER_CAROUSEL: 'https://via.placeholder.com/300x450?text=Sin+Imagen'
};

let usuarioActual = null;
let peliculaEditando = null;
let peliculas = [];

document.addEventListener('DOMContentLoaded', function () {
    inicializarApp();
    configurarEventListeners();
    verificarSesion();
});


function inicializarApp() {
    // Crear usuarios de prueba si no existen
    if (!localStorage.getItem('usuarios')) {
        const usuariosPrueba = [
            {
                id: generarId(),
                nombre: 'Administrador',
                email: 'admin@cineflix.com',
                usuario: 'admin',
                password: 'admin123',
                fechaRegistro: new Date().toISOString()
            },
            {
                id: generarId(),
                nombre: 'Usuario Demo',
                email: 'demo@cineflix.com',
                usuario: 'demo',
                password: 'demo',
                fechaRegistro: new Date().toISOString()
            },
            {
                id: generarId(),
                nombre: 'Usuario Test',
                email: 'usuario@test.com',
                usuario: 'usuario',
                password: '1234',
                fechaRegistro: new Date().toISOString()
            }
        ];
        localStorage.setItem('usuarios', JSON.stringify(usuariosPrueba));
    }

    // Crear películas de ejemplo si no existen
    if (!localStorage.getItem('peliculas')) {
        const peliculasEjemplo = [
            {
                id: generarId(),
                titulo: 'Inception',
                genero: 'Ciencia Ficción',
                director: 'Christopher Nolan',
                ano: 2010,
                calificacion: 8.8,
                descripcion: 'Un ladrón que roba secretos corporativos a través del uso de la tecnología de compartir sueños.',
                imagen: IMAGE_URLS.INCEPTION,
                fechaCreacion: new Date().toISOString(),
                usuarioCreador: 'admin'
            },
            {
                id: generarId(),
                titulo: 'The Dark Knight',
                genero: 'Acción',
                director: 'Christopher Nolan',
                ano: 2008,
                calificacion: 9.0,
                descripcion: 'Batman tiene que mantener el equilibrio entre el heroísmo y el vigilantismo para luchar contra un villano caótico.',
                imagen: IMAGE_URLS.DARK_KNIGHT,
                fechaCreacion: new Date().toISOString(),
                usuarioCreador: 'admin'
            },
            {
                id: generarId(),
                titulo: 'Interstellar',
                genero: 'Ciencia Ficción',
                director: 'Christopher Nolan',
                ano: 2014,
                calificacion: 8.6,
                descripcion: 'Un equipo de exploradores viaja a través de un agujero de gusano en el espacio.',
                imagen: IMAGE_URLS.INTERSTELLAR,
                fechaCreacion: new Date().toISOString(),
                usuarioCreador: 'admin'
            },
            {
                id: generarId(),
                titulo: 'The Shawshank Redemption',
                genero: 'Drama',
                director: 'Frank Darabont',
                ano: 1994,
                calificacion: 9.3,
                descripcion: 'Dos hombres encarcelados forjan una amistad a lo largo de los años.',
                imagen: IMAGE_URLS.SHAWSHANK,
                fechaCreacion: new Date().toISOString(),
                usuarioCreador: 'demo'
            },
            {
                id: generarId(),
                titulo: 'Pulp Fiction',
                genero: 'Drama',
                director: 'Quentin Tarantino',
                ano: 1994,
                calificacion: 8.9,
                descripcion: 'Las vidas de dos sicarios, un boxeador y una pareja de atracadores se entrelazan.',
                imagen: IMAGE_URLS.PULP_FICTION,
                fechaCreacion: new Date().toISOString(),
                usuarioCreador: 'demo'
            }
        ];
        localStorage.setItem('peliculas', JSON.stringify(peliculasEjemplo));
    }
}

function configurarEventListeners() {
    // Event Listeners para Formularios de Autenticación
    document.getElementById('formLogin').addEventListener('submit', iniciarSesion);
    document.getElementById('formRegistro').addEventListener('submit', registrarUsuario);
    document.getElementById('btnLogout').addEventListener('click', cerrarSesion);

    // Event Listeners para enlace de cambio de pestaña
    document.getElementById('linkLogin')?.addEventListener('click', function (e) {
        e.preventDefault();
        document.getElementById('login-tab').click();
    });

    // Event Listeners para Modal de Película
    document.getElementById('btnAgregar').addEventListener('click', abrirModalNuevaPelicula);
    document.getElementById('btnGuardarPelicula').addEventListener('click', guardarPelicula);

    // Event Listeners para Búsqueda y Filtros
    document.getElementById('inputBuscar').addEventListener('input', filtrarPeliculas);
    document.getElementById('selectGenero').addEventListener('change', filtrarPeliculas);

    // Event Listener para modal cuando se cierra
    const modalPelicula = document.getElementById('modalPelicula');
    modalPelicula.addEventListener('hidden.bs.modal', function () {
        limpiarFormularioPelicula();
        peliculaEditando = null;
    });
}


function generarId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function mostrarNotificacion(mensaje, tipo = 'success') {
    // Crear notificación tipo toast
    const toastHTML = `
        <div class="toast align-items-center text-white bg-${tipo === 'error' ? 'danger' : 'success'} border-0" role="alert" style="position: fixed; top: 80px; right: 20px; z-index: 9999;">
            <div class="d-flex">
                <div class="toast-body">
                    ${mensaje}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', toastHTML);
    const toastElement = document.querySelector('.toast:last-child');
    const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
    toast.show();

    // Eliminar el elemento después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', function () {
        toastElement.remove();
    });
}


function registrarUsuario(e) {
    e.preventDefault();

    const nombre = document.getElementById('inputNombre').value.trim();
    const email = document.getElementById('inputEmail').value.trim();
    const usuario = document.getElementById('inputUserReg').value.trim();
    const password = document.getElementById('inputPasswordReg').value;
    const confirmPassword = document.getElementById('inputConfirmPassword').value;

    // Validaciones
    if (usuario.length < 4) {
        mostrarNotificacion('El usuario debe tener al menos 4 caracteres', 'error');
        return;
    }

    if (password.length < 6) {
        mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }

    if (password !== confirmPassword) {
        mostrarNotificacion('Las contraseñas no coinciden', 'error');
        return;
    }

    // Verificar si el usuario ya existe
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuarioExiste = usuarios.some(u => u.usuario === usuario || u.email === email);

    if (usuarioExiste) {
        mostrarNotificacion('El usuario o email ya está registrado', 'error');
        return;
    }

    // Crear nuevo usuario
    const nuevoUsuario = {
        id: generarId(),
        nombre: nombre,
        email: email,
        usuario: usuario,
        password: password,
        fechaRegistro: new Date().toISOString()
    };

    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    mostrarNotificacion('¡Usuario registrado exitosamente! Ahora puedes iniciar sesión');

    document.getElementById('formRegistro').reset();
    document.getElementById('login-tab').click();
}

function iniciarSesion(e) {
    e.preventDefault();

    const usuario = document.getElementById('inputUser').value.trim();
    const password = document.getElementById('inputPassword').value;

    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuarioEncontrado = usuarios.find(u => u.usuario === usuario && u.password === password);

    if (usuarioEncontrado) {
        usuarioActual = usuarioEncontrado;
        localStorage.setItem('sesionActiva', JSON.stringify(usuarioEncontrado));

        mostrarNotificacion(`¡Bienvenido ${usuarioEncontrado.nombre}!`);
        mostrarAppPrincipal();
        cargarPeliculas();

        
        document.getElementById('formLogin').reset();
    } else {
        mostrarNotificacion('Usuario o contraseña incorrectos', 'error');
    }
}

function cerrarSesion() {
    localStorage.removeItem('sesionActiva');
    usuarioActual = null;
    peliculas = [];

    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('btnAgregar').style.display = 'none';
    document.getElementById('btnLogout').style.display = 'none';
    document.getElementById('btnLogin').style.display = 'inline-block';

    mostrarNotificacion('Sesión cerrada correctamente');
}

function verificarSesion() {
    const sesion = localStorage.getItem('sesionActiva');
    if (sesion) {
        usuarioActual = JSON.parse(sesion);
        mostrarAppPrincipal();
        cargarPeliculas();
    }
}

function mostrarAppPrincipal() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('btnAgregar').style.display = 'inline-block';
    document.getElementById('btnLogout').style.display = 'inline-block';
    document.getElementById('btnLogin').style.display = 'none';
}


function cargarPeliculas() {
    peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    mostrarPeliculas(peliculas);
    mostrarCarousel(peliculas.slice(0, 10)); // Mostrar las 10 más recientes
}

function mostrarPeliculas(peliculasAMostrar) {
    const grid = document.getElementById('gridPeliculas');
    const sinResultados = document.getElementById('sinResultados');

    if (peliculasAMostrar.length === 0) {
        grid.innerHTML = '';
        sinResultados.style.display = 'block';
        return;
    }

    sinResultados.style.display = 'none';

    grid.innerHTML = peliculasAMostrar.map(pelicula => `
        <div class="col-md-4 col-lg-3">
            <div class="movie-card">
                <div class="movie-poster">
                    <img src="${pelicula.imagen}" alt="${pelicula.titulo}" onerror="this.src='${IMAGE_URLS.PLACEHOLDER}'">
                    <div class="movie-overlay">
                        <button class="btn btn-sm btn-info" onclick="verDetalles('${pelicula.id}')">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="editarPelicula('${pelicula.id}')">
                            <i class="bi bi-pencil"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarPelicula('${pelicula.id}')">
                            <i class="bi bi-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
                <div class="movie-info">
                    <h6 class="movie-title">${pelicula.titulo}</h6>
                    <p class="movie-meta">
                        <span class="badge bg-primary">${pelicula.genero}</span>
                        <span class="movie-year">${pelicula.ano}</span>
                    </p>
                    <div class="movie-rating">
                        <i class="bi bi-star-fill"></i> ${pelicula.calificacion}/10
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function mostrarCarousel(peliculasRecientes) {
    const carousel = document.getElementById('carouselMovies');

    carousel.innerHTML = peliculasRecientes.map(pelicula => `
        <div class="carousel-item" onclick="verDetalles('${pelicula.id}')">
            <img src="${pelicula.imagen}" alt="${pelicula.titulo}" onerror="this.src='${IMAGE_URLS.PLACEHOLDER_CAROUSEL}'">
            <div class="carousel-caption">
                <h6>${pelicula.titulo}</h6>
                <small>${pelicula.ano}</small>
            </div>
        </div>
    `).join('');
}

function abrirModalNuevaPelicula() {
    peliculaEditando = null;
    document.getElementById('modalTitulo').textContent = 'Agregar Película';
    limpiarFormularioPelicula();
}

function limpiarFormularioPelicula() {
    document.getElementById('formPelicula').reset();
}

function guardarPelicula() {
    const titulo = document.getElementById('inputTitulo').value.trim();
    const genero = document.getElementById('inputGenero').value;
    const director = document.getElementById('inputDirector').value.trim();
    const ano = parseInt(document.getElementById('inputAno').value);
    const calificacion = parseFloat(document.getElementById('inputCalificacion').value);
    const descripcion = document.getElementById('inputDescripcion').value.trim();
    const imagen = document.getElementById('inputImagen').value.trim();

    // Validación
    if (!titulo || !genero || !director || !ano || !calificacion || !descripcion || !imagen) {
        mostrarNotificacion('Por favor completa todos los campos', 'error');
        return;
    }

    if (calificacion < 1 || calificacion > 10) {
        mostrarNotificacion('La calificación debe estar entre 1 y 10', 'error');
        return;
    }

    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];

    if (peliculaEditando) {
        // Editar película existente
        const index = peliculas.findIndex(p => p.id === peliculaEditando.id);
        if (index !== -1) {
            peliculas[index] = {
                ...peliculas[index],
                titulo,
                genero,
                director,
                ano,
                calificacion,
                descripcion,
                imagen,
                fechaModificacion: new Date().toISOString()
            };
            mostrarNotificacion('Película actualizada exitosamente');
        }
    } else {
        // Crear nueva película
        const nuevaPelicula = {
            id: generarId(),
            titulo,
            genero,
            director,
            ano,
            calificacion,
            descripcion,
            imagen,
            fechaCreacion: new Date().toISOString(),
            usuarioCreador: usuarioActual.usuario
        };
        peliculas.unshift(nuevaPelicula); // Agregar al inicio
        mostrarNotificacion('Película agregada exitosamente');
    }

    // Guardar en localStorage
    localStorage.setItem('peliculas', JSON.stringify(peliculas));

    // Recargar películas y cerrar 
    cargarPeliculas();
    bootstrap.Modal.getInstance(document.getElementById('modalPelicula')).hide();
}

function editarPelicula(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const pelicula = peliculas.find(p => p.id === id);

    if (!pelicula) {
        mostrarNotificacion('Película no encontrada', 'error');
        return;
    }

    peliculaEditando = pelicula;

    document.getElementById('inputTitulo').value = pelicula.titulo;
    document.getElementById('inputGenero').value = pelicula.genero;
    document.getElementById('inputDirector').value = pelicula.director;
    document.getElementById('inputAno').value = pelicula.ano;
    document.getElementById('inputCalificacion').value = pelicula.calificacion;
    document.getElementById('inputDescripcion').value = pelicula.descripcion;
    document.getElementById('inputImagen').value = pelicula.imagen;

    document.getElementById('modalTitulo').textContent = 'Editar Película';

    const modal = new bootstrap.Modal(document.getElementById('modalPelicula'));
    modal.show();
}

function eliminarPelicula(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta película?')) {
        return;
    }

    let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    peliculas = peliculas.filter(p => p.id !== id);

    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    mostrarNotificacion('Película eliminada exitosamente');
    cargarPeliculas();
}

function verDetalles(id) {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const pelicula = peliculas.find(p => p.id === id);

    if (!pelicula) {
        mostrarNotificacion('Película no encontrada', 'error');
        return;
    }

    document.getElementById('detallesTitulo').textContent = pelicula.titulo;
    document.getElementById('detallesImagen').src = pelicula.imagen;
    document.getElementById('detallesGenero').textContent = pelicula.genero;
    document.getElementById('detallesDirector').textContent = pelicula.director;
    document.getElementById('detallesAno').textContent = pelicula.ano;
    document.getElementById('detallesCalificacion').textContent = pelicula.calificacion;
    document.getElementById('detallesDescripcion').textContent = pelicula.descripcion;

    const modal = new bootstrap.Modal(document.getElementById('modalDetalles'));
    modal.show();
}


function filtrarPeliculas() {
    const textoBusqueda = document.getElementById('inputBuscar').value.toLowerCase();
    const generoSeleccionado = document.getElementById('selectGenero').value;

    let peliculasFiltradas = peliculas;

    if (textoBusqueda) {
        peliculasFiltradas = peliculasFiltradas.filter(p =>
            p.titulo.toLowerCase().includes(textoBusqueda) ||
            p.director.toLowerCase().includes(textoBusqueda) ||
            p.descripcion.toLowerCase().includes(textoBusqueda)
        );
    }


    if (generoSeleccionado) {
        peliculasFiltradas = peliculasFiltradas.filter(p => p.genero === generoSeleccionado);
    }

    mostrarPeliculas(peliculasFiltradas);
}


function scrollSlider(direccion) {
    const carousel = document.getElementById('carouselMovies');
    const scrollAmount = 320; 
    carousel.scrollBy({
        left: direccion * scrollAmount,
        behavior: 'smooth'
    });
}
