/* ========= App JS =========
   Funciones principales:
   - Inicialización de datos por defecto (si no existen)
   - Render de productos
   - Filtros, búsqueda, rating interactivo
   - Panel de administración (login, dashboard, CRUD)
   - Gestión de imágenes para "Acerca de Nosotros"
   - Persistencia con localStorage
*/

// ----- Keys en localStorage -----
const LS_KEYS = {
  products: 'wf_products_v1',
  users: 'wf_users_v1',
  currentUser: 'wf_current_user_v1',
  reports: 'wf_reports_v1',
  categories: 'wf_categories_v1',
  gallery: 'wf_gallery_v1' // Nueva clave para la galería
};

// ----- Usuarios por defecto (admin) -----
const defaultUsers = [
  { id: 'u1', email: 'irvinadonismoraparedes@gmail.com', password: '1207523422_Irvin', role: 'admin', name: 'Administrador' },
];

// ----- Categorías por defecto -----
const defaultCategories = ["Proteínas", "Proteínas Whey", "Proteínas Vegetales", "Creatinas", "L-Carnitina", "Vitaminas", "Aminoácidos", "Accesorios"];

// ----- Galería por defecto -----
const defaultGallery = [
  {
    id: 'g1',
    url: 'img/gallery1.jpg',
    caption: 'Zona de pesas',
    description: 'Equipamiento profesional para entrenamiento de fuerza'
  },
  {
    id: 'g2',
    url: 'img/gallery2.jpg',
    caption: 'Área de cardio',
    description: 'Máquinas modernas para entrenamiento cardiovascular'
  },
  {
    id: 'g3',
    url: 'img/gallery3.jpg',
    caption: 'Entrenamiento funcional',
    description: 'Espacio dedicado para entrenamientos funcionales y crossfit'
  },
  {
    id: 'g4',
    url: 'img/gallery4.jpg',
    caption: 'Sala de clases',
    description: 'Amplio espacio para clases grupales y entrenamientos guiados'
  },
  {
    id: 'g5',
    url: 'img/gallery5.jpg',
    caption: 'Asesoría personalizada',
    description: 'Entrenadores expertos para planificar tu rutina ideal'
  },
  {
    id: 'g6',
    url: 'img/gallery6.jpg',
    caption: 'Zona de estiramiento',
    description: 'Área dedicada para recuperación y estiramientos'
  },
  {
    id: 'g7',
    url: 'img/gallery7.jpg',
    caption: 'Locker y vestidores',
    description: 'Instalaciones modernas y cómodas para tu comodidad'
  },
  {
    id: 'g8',
    url: 'img/gallery8.jpg',
    caption: 'Equipo profesional',
    description: 'Tecnología de punta para maximizar tus resultados'
  },
  {
    id: 'g9',
    url: 'img/gallery9.jpg',
    caption: 'Clientes en acción',
    description: 'Comunidad activa y motivada que alcanza sus metas'
  }
];

// ----- Util: guardar y cargar localStorage -----
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function load(key) {
  const v = localStorage.getItem(key);
  return v ? JSON.parse(v) : null;
}

// ----- Inicializar datos si no existen -----
function initData() {
  if (!load(LS_KEYS.products)) {
    save(LS_KEYS.products, defaultProducts);
  }
  if (!load(LS_KEYS.users)) {
    save(LS_KEYS.users, defaultUsers);
  }
  if (!load(LS_KEYS.reports)) {
    save(LS_KEYS.reports, { generated: [], last: null });
  }
  if (!load(LS_KEYS.gallery)) {
    save(LS_KEYS.gallery, defaultGallery);
  }
  initCategories();
}

// ----- Inicializar categorías -----
function initCategories() {
  if (!load(LS_KEYS.categories)) {
    save(LS_KEYS.categories, defaultCategories);
  }
}

// ----- Renderizar productos en grid -----
const productGrid = document.getElementById('productGrid');
const noResultsEl = document.getElementById('noResults');

function renderProducts(filter = { q: '', category: 'todas' }) {
  const products = load(LS_KEYS.products) || [];
  const q = filter.q.trim().toLowerCase();
  const category = filter.category.toLowerCase(); // Convertir la categoría a minúsculas

  // Filtrar productos por nombre/características y categoría
  const filtered = products.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.features.toLowerCase().includes(q);
    const matchCat = category === 'todas' || p.category.toLowerCase() === category; // Normalizar categoría
    return matchQ && matchCat;
  });

  const productGrid = document.getElementById('productGrid');
  const noResultsEl = document.getElementById('noResults');

  productGrid.innerHTML = '';
  if (filtered.length === 0) {
    noResultsEl.classList.remove('d-none');
  } else {
    noResultsEl.classList.add('d-none');
    filtered.forEach(p => {
      const col = document.createElement('div');
      col.className = 'prod-col p-2';
      col.innerHTML = `
                <div class="product-card">
                    <img src="${p.img}" alt="${escapeHtml(p.name)}" class="product-img mb-2">
                    <div class="d-flex justify-content-between align-items-start mb-1">
                        <h6 class="mb-0">${escapeHtml(p.name)}</h6>
                        <span class="badge-cat">${escapeHtml(p.category)}</span>
                    </div>
                    <p class="muted small mb-1">${escapeHtml(p.features)}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="price">$${Number(p.price).toFixed(2)}</div>
                            <div class="stars small">
                                ${renderStars(p.rating)}
                            </div>
                        </div>
                        <div class="text-end">
                            <button class="btn btn-sm btn-outline-light mb-1" onclick="openProductModal('${p.id}')">Ver</button>
                            <button class="btn btn-sm btn-primary" onclick="addToCart('${p.id}')"><i class="bi bi-cart-plus"></i> Añadir</button>
                        </div>
                    </div>
                </div>
            `;
      productGrid.appendChild(col);
    });
  }
}

// ----- Helpers: escapeHtml, renderStars -----
function escapeHtml(str) { return String(str).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
function renderStars(rating) {
  const full = Math.floor(rating || 0);
  const half = (rating - full) >= 0.5;
  let html = '';
  for (let i = 0; i < full; i++) html += '<i class="bi bi-star-fill"></i>';
  if (half) html += '<i class="bi bi-star-half"></i>';
  for (let i = full + (half ? 1 : 0); i < 5; i++) html += '<i class="bi bi-star"></i>';
  return html;
}

// ----- Open product modal (detalle + calificación) -----
function openProductModal(productId) {
  const products = load(LS_KEYS.products) || [];
  const p = products.find(x => x.id === productId);
  if (!p) return;
  const modalTitle = document.getElementById('pModalTitle');
  const modalBody = document.getElementById('pModalBody');
  modalTitle.innerText = p.name;
  modalBody.innerHTML = `
      <div class="row">
        <div class="col-md-5">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" class="img-fluid rounded">
        </div>
        <div class="col-md-7">
          <h5 class="mb-1">$${Number(p.price).toFixed(2)}</h5>
          <p class="muted small">${escapeHtml(p.features)}</p>
          <p>Categoria: <span class="badge-cat">${escapeHtml(p.category)}</span></p>
          <p>Ventas: <strong>${p.sales || 0}</strong></p>
          <div class="mb-2">
            <strong>Valoración:</strong>
            <div id="modalStars" class="stars" style="font-size:1.3rem">${renderStars(p.rating)}</div>
            <div class="mt-2">
              <label class="form-label small">Dejar valoración:</label>
              <div id="ratingInput" class="d-flex gap-1">
                ${[1, 2, 3, 4, 5].map(n => `<button class="btn btn-sm btn-outline-light" onclick="submitRating('${p.id}', ${n})">${n} <i class="bi bi-star-fill"></i></button>`).join('')}
              </div>
            </div>
          </div>
          <div>
            <button class="btn btn-success" onclick="addToCart('${p.id}')">Comprar</button>
            <button class="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>
    `;
  const modal = new bootstrap.Modal(document.getElementById('productModal'));
  modal.show();
}

// ----- Rating submission (simple average calc) -----
function submitRating(productId, newRating) {
  const products = load(LS_KEYS.products) || [];
  const p = products.find(x => x.id === productId);
  if (!p) return;
  // para simplicidad, promedio simple entre rating existente y nueva valoración
  const old = Number(p.rating) || 0;
  p.rating = ((old + newRating) / 2).toFixed(1);
  save(LS_KEYS.products, products);
  renderProducts({ q: document.getElementById('searchInput').value || '', category: document.getElementById('categorySelect').value });
  // actualizar modal
  const modalStars = document.getElementById('modalStars');
  if (modalStars) modalStars.innerHTML = renderStars(p.rating);
  alert('Gracias por tu valoración.');
}

// ----- Añadir al "carrito" (demo: incrementar ventas y contador de búsqueda) -----
function addToCart(productId) {
  const products = load(LS_KEYS.products) || [];
  const p = products.find(x => x.id === productId);
  if (!p) return;
  p.sales = (p.sales || 0) + 1;
  save(LS_KEYS.products, products);
  alert(`Añadido: ${p.name}`);
  // re-render para actualizar ventas si necesario
  renderProducts({ q: document.getElementById('searchInput').value || '', category: document.getElementById('categorySelect').value });
}

// ----- Search & filters binding -----
document.getElementById('searchInput').addEventListener('input', (e) => {
  renderProducts({ q: e.target.value, category: document.getElementById('categorySelect').value });
});
document.getElementById('categorySelect').addEventListener('change', (e) => {
  renderProducts({ q: document.getElementById('searchInput').value, category: e.target.value });
});
document.getElementById('btn-reset-filters').addEventListener('click', () => {
  document.getElementById('searchInput').value = '';
  document.getElementById('categorySelect').value = 'Todas';
  renderProducts({ q: '', category: 'Todas' });
});

// categorías del menú que redirigen y filtran
document.querySelectorAll('.cate-link').forEach(el => {
  el.addEventListener('click', (ev) => {
    ev.preventDefault();
    const cate = el.dataset.cate;
    document.getElementById('categorySelect').value = cate;
    document.getElementById('searchInput').value = '';
    renderProducts({ q: '', category: cate });
    window.scrollTo({ top: 200, behavior: 'smooth' });
  });
});

// Función para actualizar el dropdown de categorías en el encabezado (navbar)
function updateNavCategories() {
  const dropDown = document.querySelector('.dropdown-menu');
  if (dropDown) {
    let html = `<li>
            <a class="dropdown-item cate-link" href="#" data-cate="Todas">Todas</a>
        </li>
        <li>
            <hr class="dropdown-divider">
        </li>`;
    const categories = load(LS_KEYS.categories) || [];
    categories.forEach(cat => {
      html += `<li>
                <a class="dropdown-item cate-link" href="#" data-cate="${escapeHtml(cat)}">${escapeHtml(cat)}</a>
            </li>`;
    });
    dropDown.innerHTML = html;
    // Vincular nuevos manejadores de evento para cada enlace de categoría
    dropDown.querySelectorAll('.cate-link').forEach(el => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        const cate = el.dataset.cate;
        document.getElementById('categorySelect').value = cate;
        document.getElementById('searchInput').value = '';
        renderProducts({ q: '', category: cate });
        window.scrollTo({ top: 200, behavior: 'smooth' });
      });
    });
  }
}

// ----- Simple hash routing: show admin login/dashboard -----
function route() {
  const hash = location.hash || '#home';
  const homeSection = document.getElementById('home');
  const adminContainer = document.getElementById('admin');
  const aboutContact = document.getElementById('about-contact');
  const navbarBrand = document.querySelector('.navbar-brand');

  if (hash.startsWith('#admin')) {
    homeSection.style.display = 'none';
    adminContainer.classList.remove('d-none');
    if (aboutContact) aboutContact.style.display = 'none';
    if (navbarBrand) {
      navbarBrand.innerText = 'Warrior Fitness Club - Administración';
    }
    // Actualizar el título de la pestaña del navegador
    document.title = 'Warrior Fitness Club - Administración';
    renderAdmin(hash);
  } else {
    homeSection.style.display = '';
    adminContainer.classList.add('d-none');
    if (aboutContact) aboutContact.style.display = '';
    if (navbarBrand) {
      navbarBrand.innerText = 'Warrior Fitness Club - Tienda';
    }
    document.title = 'Warrior Fitness Club - Tienda';
  }
}

window.addEventListener('hashchange', route);

// ----- Render admin views: login / dashboard -----
function renderAdmin(hash) {
  const adminContainer = document.getElementById('admin');
  const currentUser = load(LS_KEYS.currentUser);
  // if hash = #admin-login -> show login form
  if (hash === '#admin-login' || hash === '#admin') {
    adminContainer.innerHTML = loginTemplate();
    bindLoginForm();
    return;
  }
  // dashboard route requires authentication & role
  if (!currentUser) {
    // redirect to login
    location.hash = '#admin-login';
    return;
  }
  // only admins or sellers allowed to see dashboard; further controls depend on role
  if (!['admin', 'seller'].includes(currentUser.role)) {
    adminContainer.innerHTML = `
        <div class="alert alert-warning">Acceso denegado. Debes ser administrador o vendedor para acceder al panel.</div>
        <div><button class="btn btn-light" onclick="logout()">Cerrar sesión</button></div>
      `;
    return;
  }
  // show dashboard
  adminContainer.innerHTML = dashboardTemplate(currentUser);
  bindDashboard(currentUser);
}

// ----- Login template -----
function loginTemplate() {
  return `
      <div class="row justify-content-center">
        <div class="col-md-6">
          <div class="admin-panel">
            <h3>Panel de Administración</h3>
            <p class="muted">Inicia sesión con una cuenta de administrador o vendedor.</p>
            <form id="loginForm">
              <div class="mb-3">
                <label class="form-label">Correo</label>
                <input required id="loginEmail" type="email" class="form-control" placeholder="usuario@ejemplo.com">
              </div>
              <div class="mb-3">
                <label class="form-label">Contraseña</label>
                <input required id="loginPass" type="password" class="form-control" placeholder="********">
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-primary" type="submit">Ingresar</button>
                <button class="btn btn-outline-light" type="button" id="showRegisterBtn">Registrar usuario</button>
                <button type="button" class="btn btn-secondary ms-auto" onclick="location.hash='#home'">Volver a tienda</button>
              </div>
            </form>

            <hr class="my-3">
            
            </div>
          </div>
        </div>
      </div>
    `;
}

// ----- Bind login form ----- 
function bindLoginForm() {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPass').value;
    const users = load(LS_KEYS.users) || [];
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === pass);
    if (!u) return alert('Credenciales incorrectas.');
    // guardar current user (no password en storage idealmente, pero para demo lo dejamos)
    save(LS_KEYS.currentUser, u);
    location.hash = '#admin-dashboard';
  });

  document.getElementById('showRegisterBtn').addEventListener('click', () => {
    showRegisterForm();
  });
}

function showRegisterForm() {
  // reemplaza el panel actual con un formulario de registro (usuarios normales)
  document.getElementById('admin').innerHTML = `
      <div class="row justify-content-center">
        <div class="col-md-6">
          <div class="admin-panel">
            <h4>Registrar usuario</h4>
            <form id="regForm">
              <div class="mb-3"><label>Nombre</label><input required id="regName" class="form-control"></div>
              <div class="mb-3"><label>Correo</label><input required id="regEmail" type="email" class="form-control"></div>
              <div class="mb-3"><label>Contraseña</label><input required id="regPass" type="password" class="form-control"></div>
              <div class="mb-3">
                <label>Rol</label>
                <select id="regRole" class="form-select">
                  <option value="customer">Cliente</option>
                  <option value="seller">Vendedor</option>
                  <option value="admin">Administrador</option>
                </select>
                <div class="small muted">Solo un admin existente debe asignar roles altos en producción.</div>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-success" type="submit">Registrar</button>
                <button class="btn btn-secondary" type="button" onclick="location.hash='#admin-login'">Volver</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  document.getElementById('regForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass = document.getElementById('regPass').value;
    const role = document.getElementById('regRole').value;
    let users = load(LS_KEYS.users) || [];
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return alert('El correo ya existe.');
    const id = 'u' + Date.now();
    users.push({ id, email, password: pass, role, name });
    save(LS_KEYS.users, users);
    alert('Usuario registrado correctamente.');
    location.hash = '#admin-login';
  });
}

// ----- Logout -----
function logout() {
  localStorage.removeItem(LS_KEYS.currentUser);
  location.hash = '#admin-login';
}

// ----- Dashboard template -----
function dashboardTemplate(user) {
  return `
      <div class="row">
        <div class="col-12 mb-3">
          <div class="d-flex justify-content-between align-items-center admin-panel">
            <div>
              <h4 class="mb-0">Dashboard</h4>
              <div class="muted small">Bienvenido, <strong>${escapeHtml(user.name)}</strong> — Rol: ${escapeHtml(user.role)}</div>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-light" id="btn-logout">Cerrar sesión</button>
              <button class="btn btn-primary" id="btn-add-product">Agregar producto</button>
            </div>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="admin-panel">
            <h5>Productos</h5>
            <div id="adminProductList"></div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="admin-panel mb-3">
            <h6>Usuarios</h6>
            <div id="adminUsersList"></div>
          </div>
          <div class="admin-panel">
            <h6>Reportes</h6>
            <div id="adminReports"></div>
          </div>
        </div>

        <!-- Sección de Categorías -->
        <div class="col-12">
          <div class="admin-panel">
            <h6>Categorías</h6>
            <button class="btn btn-sm btn-primary mb-2" id="btn-add-category">Agregar Categoría</button>
            <div id="adminCategoryList"></div>
          </div>
        </div>

        <!-- Sección de Galería "Acerca de Nosotros" -->
        <div class="col-12 mt-4">
          <div class="admin-panel">
            <h6>Galería "Acerca de Nosotros"</h6>
            <button class="btn btn-sm btn-primary mb-2" id="btn-add-gallery-image">Agregar Imagen</button>
            <div id="adminGalleryList"></div>
          </div>
        </div>
      </div>
    `;
}

// ----- Bind dashboard interactions -----
function bindDashboard(user) {
  document.getElementById('btn-logout').addEventListener('click', logout);
  document.getElementById('btn-add-product').addEventListener('click', () => showProductForm());

  renderAdminProductList(user);
  renderAdminUsers(user);
  renderAdminReports(user);

  // Vinculación para la sección de Categorías
  const btnAddCategory = document.getElementById('btn-add-category');
  if (btnAddCategory) {
    btnAddCategory.addEventListener('click', () => showCategoryForm(null, 'add'));
    renderAdminCategories();
    updateCategorySelect();
  }

  // Vinculación para la sección de Galería
  const btnAddGallery = document.getElementById('btn-add-gallery-image');
  if (btnAddGallery) {
    btnAddGallery.addEventListener('click', () => showGalleryForm(null));
    renderAdminGallery();
  }
}

// ----- Render admin product list + CRUD -----
function renderAdminProductList(user) {
  const container = document.getElementById('adminProductList');
  const products = load(LS_KEYS.products) || [];
  if (!products || products.length === 0) { container.innerHTML = '<p class="muted">No hay productos.</p>'; return; }

  let html = `<div class="list-group">` + products.map(p => `
      <div class="list-group-item list-group-item-dark d-flex justify-content-between align-items-center">
        <div>
          <strong>${escapeHtml(p.name)}</strong><br>
          <small class="muted">${escapeHtml(p.category)} · $${Number(p.price).toFixed(2)}</small>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-light" onclick="showProductForm('${p.id}')"><i class="bi bi-pencil"></i> Editar</button>
          <button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')"><i class="bi bi-trash"></i> Eliminar</button>
        </div>
      </div>
    `).join('') + `</div>`;
  container.innerHTML = html;
}

// ----- Delete product (confirm) -----
function deleteProduct(pid) {
  if (!confirm('¿Eliminar este producto?')) return;
  let products = load(LS_KEYS.products) || [];
  products = products.filter(x => x.id !== pid);
  save(LS_KEYS.products, products);
  renderProducts({ q: document.getElementById('searchInput').value || '', category: document.getElementById('categorySelect').value });
  // refresh admin list
  renderAdminProductList(load(LS_KEYS.currentUser));
  alert('Producto eliminado.');
}

// ----- Show product form (crear / editar) -----
function showProductForm(productId = null) {
  // modal-like panel within admin container (simpler)
  const admin = document.getElementById('admin');
  const products = load(LS_KEYS.products) || [];
  const p = productId ? products.find(x => x.id === productId) : null;

  // Generar opciones dinámicamente en base a las categorías almacenadas
  const categories = load(LS_KEYS.categories) || [];
  let categoriesOptions = "";
  categories.forEach(cat => {
    if (p && p.category === cat) {
      categoriesOptions += `<option selected>${escapeHtml(cat)}</option>`;
    } else {
      categoriesOptions += `<option>${escapeHtml(cat)}</option>`;
    }
  });

  const formHtml = `
      <div class="admin-panel mb-3">
        <h5>${p ? 'Editar' : 'Agregar'} producto</h5>
        <form id="productForm">
          <div class="mb-2">
            <label class="form-label">Nombre*</label>
            <input id="prodName" required class="form-control" value="${p ? escapeHtml(p.name) : ''}">
          </div>
          <div class="mb-2">
            <label class="form-label">Categoría*</label>
            <select id="prodCate" required class="form-select">
              ${categoriesOptions}
            </select>
          </div>
          <div class="mb-2">
            <label class="form-label">Precio* (USD)</label>
            <input id="prodPrice" required type="number" step="0.01" class="form-control" value="${p ? Number(p.price) : 0}">
          </div>
          <div class="mb-2">
            <label class="form-label">Características*</label>
            <textarea id="prodFeat" required class="form-control" rows="2">${p ? escapeHtml(p.features) : ''}</textarea>
          </div>
          <div class="mb-2">
            <label class="form-label">Imagen (URL)*</label>
            <input id="prodImg" class="form-control" value="${p ? escapeHtml(p.img) : ''}" placeholder="URL de la imagen">
          </div>
          <div class="mb-2">
            <label class="form-label">O subir imagen desde el ordenador:</label>
            <input type="file" id="prodImgFile" accept="image" class="form-control">
            <div class="form-text">Formatos aceptados: JPG, PNG, GIF. Máx. 2MB</div>
          </div>
          <div class="mb-2">
            <img id="imagePreview" class="image-preview" src="${p ? p.img : ''}" alt="Vista previa">
          </div>
          <div class="mb-2">
            <label class="form-label">Rating inicial (0-5)</label>
            <input id="prodRating" type="number" step="0.1" min="0" max="5" class="form-control" value="${p ? Number(p.rating) : 4}">
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-success" type="submit">${p ? 'Guardar cambios' : 'Agregar producto'}</button>
            <button class="btn btn-secondary" type="button" id="cancelProdForm">Cancelar</button>
          </div>
        </form>
      </div>
    `;
  // Insertar el formulario al inicio del contenedor admin
  admin.insertAdjacentHTML('afterbegin', formHtml);

  // Configurar vista previa de imagen
  const imgPreview = document.getElementById('imagePreview');
  const imgFileInput = document.getElementById('prodImgFile');

  if (p && p.img) {
    imgPreview.style.display = 'block';
  }

  imgFileInput.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
      // Validar tipo y tamaño de archivo
      if (!file.type.match('image.*')) {
        alert('Por favor, selecciona solo archivos de imagen.');
        this.value = '';
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen es demasiado grande. El tamaño máximo permitido es 2MB.');
        this.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        imgPreview.src = e.target.result;
        imgPreview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  document.getElementById('cancelProdForm').addEventListener('click', () => {
    // remove the form
    admin.querySelector('.admin-panel').remove();
  });

  document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    // validations
    const name = document.getElementById('prodName').value.trim();
    const cate = document.getElementById('prodCate').value;
    const price = parseFloat(document.getElementById('prodPrice').value);
    const feat = document.getElementById('prodFeat').value.trim();
    const imgUrl = document.getElementById('prodImg').value.trim();
    const imgFile = document.getElementById('prodImgFile').files[0];
    const rating = parseFloat(document.getElementById('prodRating').value) || 0;

    if (!name || !cate || !feat || isNaN(price)) return alert('Completa todos los campos obligatorios.');

    // Determinar la fuente de la imagen
    let finalImg = imgUrl;

    // Si se subió un archivo, convertirlo a base64
    if (imgFile) {
      const reader = new FileReader();
      reader.onload = function (e) {
        finalImg = e.target.result;
        saveProduct();
      };
      reader.readAsDataURL(imgFile);
    } else {
      saveProduct();
    }

    function saveProduct() {
      let products = load(LS_KEYS.products) || [];
      if (p) {
        // editar
        const idx = products.findIndex(x => x.id === p.id);
        products[idx] = { ...products[idx], name, category: cate, price, features: feat, img: finalImg, rating };
      } else {
        // nuevo producto
        const id = 'p' + Date.now();
        products.unshift({ id, name, category: cate, price, features: feat, img: finalImg, rating, sales: 0, searchCount: 0 });
      }
      save(LS_KEYS.products, products);
      // refresh UI
      renderProducts({ q: document.getElementById('searchInput').value || '', category: document.getElementById('categorySelect').value });
      renderAdminProductList(load(LS_KEYS.currentUser));
      // remove form
      admin.querySelector('.admin-panel').remove();
      alert('Cambios guardados.');
    }
  });
}

// ----- Admin users list + assign roles -----
function renderAdminUsers(user) {
  const container = document.getElementById('adminUsersList');
  const users = load(LS_KEYS.users) || [];
  if (!users || users.length === 0) { container.innerHTML = '<p class="muted">Sin usuarios.</p>'; return; }
  container.innerHTML = users.map(u => `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <div>
          <strong>${escapeHtml(u.name)}</strong><br>
          <small class="muted">${escapeHtml(u.email)}</small>
        </div>
        <div class="d-flex gap-1 align-items-center">
          <select class="form-select form-select-sm" style="width:130px" onchange="changeUserRole('${u.id}', this.value)">
            <option value="customer" ${u.role === 'customer' ? 'selected' : ''}>Cliente</option>
            <option value="seller" ${u.role === 'seller' ? 'selected' : ''}>Vendedor</option>
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
          <button class="btn btn-sm btn-danger" onclick="deleteUser('${u.id}')"><i class="bi bi-trash"></i></button>
        </div>
      </div>
    `).join('');
}

function changeUserRole(userId, newRole) {
  const current = load(LS_KEYS.currentUser);
  if (!current || current.role !== 'admin') { alert('Solo administradores pueden cambiar roles.'); renderAdminUsers(current); return; }
  let users = load(LS_KEYS.users) || [];
  const idx = users.findIndex(x => x.id === userId);
  if (idx === -1) return;
  users[idx].role = newRole;
  save(LS_KEYS.users, users);
  renderAdminUsers(current);
  alert('Rol actualizado.');
}
function deleteUser(userId) {
  if (!confirm('Eliminar usuario?')) return;
  let users = load(LS_KEYS.users) || [];
  users = users.filter(u => u.id !== userId);
  save(LS_KEYS.users, users);
  renderAdminUsers(load(LS_KEYS.currentUser));
}

// ----- Admin reports -----
function renderAdminReports(user) {
  const container = document.getElementById('adminReports');
  const products = load(LS_KEYS.products) || [];

  // Producto más vendido
  let topSold = products.slice().sort((a, b) => (b.sales || 0) - (a.sales || 0))[0];
  // Producto más buscado (usando searchCount)
  let topSearched = products.slice().sort((a, b) => (b.searchCount || 0) - (a.searchCount || 0))[0];

  // ventas por categoría
  const salesByCat = {};
  products.forEach(p => {
    salesByCat[p.category] = (salesByCat[p.category] || 0) + (p.sales || 0);
  });

  let html = `<div class="muted small">
      <p><strong>Producto más vendido:</strong> ${topSold ? escapeHtml(topSold.name) + ' (' + (topSold.sales || 0) + ' ventas)' : '—'}</p>
      <p><strong>Producto más buscado:</strong> ${topSearched ? escapeHtml(topSearched.name) + ' (' + (topSearched.searchCount || 0) + ' búsquedas)' : '—'}</p>
      <hr>
      <strong>Ventas por categoría:</strong>
      <ul>
        ${Object.entries(salesByCat).map(([c, s]) => `<li>${escapeHtml(c)}: ${s} ventas</li>`).join('')}
      </ul>
    </div>`;

  container.innerHTML = html;
}

// ----- Funciones para gestionar categorías -----
function updateCategorySelect() {
  const select = document.getElementById('categorySelect');
  if (select) {
    let options = `<option value="Todas">Todas las categorías</option>`;
    const categories = load(LS_KEYS.categories) || [];
    categories.forEach(cat => {
      options += `<option>${escapeHtml(cat)}</option>`;
    });
    select.innerHTML = options;
  }
}

function renderAdminCategories() {
  const container = document.getElementById('adminCategoryList');
  const categories = load(LS_KEYS.categories) || [];
  if (categories.length === 0) {
    container.innerHTML = '<p class="muted">Sin categorías.</p>';
    return;
  }
  let html = '<ul class="list-group">';
  categories.forEach((cat, index) => {
    html += `<li class="list-group-item d-flex justify-content-between align-items-center">
            ${escapeHtml(cat)}
            <div>
                <button class="btn btn-sm btn-primary" onclick="showCategoryForm(${index}, 'edit')">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="deleteCategory(${index})">Eliminar</button>
            </div>
        </li>`;
  });
  html += '</ul>';
  container.innerHTML = html;
}

// Función para agregar o editar categoría
function showCategoryForm(index, mode) {
  let mensaje = mode === 'edit' ? "Editar categoría:" : "Nueva categoría:";
  let newCategory = prompt(mensaje);
  if (newCategory == null || newCategory.trim() === "") return;
  newCategory = newCategory.trim().toLowerCase(); // Convertir a minúsculas para evitar problemas de coincidencia

  let categories = load(LS_KEYS.categories) || [];
  if (mode === 'edit') {
    categories[index] = newCategory;
  } else {
    categories.push(newCategory);
    updateCategoryHTML(newCategory); // Actualizar el HTML dinámicamente
  }
  save(LS_KEYS.categories, categories);
  renderAdminCategories();
}

// Función para actualizar el HTML de las categorías dinámicamente
function updateCategoryHTML(newCategory) {
  const dropdownMenu = document.querySelector('.dropdown-menu');
  const categorySelect = document.getElementById('categorySelect');

  // Agregar la nueva categoría al dropdown del navbar
  const newCategoryHTML = `
        <li><a class="dropdown-item cate-link" href="#" data-cate="${newCategory}">${newCategory}</a></li>
    `;
  dropdownMenu.insertAdjacentHTML('beforeend', newCategoryHTML);

  // Agregar la nueva categoría al select de búsqueda
  const newOptionHTML = `<option value="${newCategory}">${newCategory}</option>`;
  categorySelect.insertAdjacentHTML('beforeend', newOptionHTML);

  // Agregar evento de clic para la nueva categoría en el dropdown
  const newLink = dropdownMenu.querySelector(`[data-cate="${newCategory}"]`);
  newLink.addEventListener('click', (e) => {
    e.preventDefault();
    renderProducts({ q: '', category: newCategory });
  });
}

function deleteCategory(index) {
  if (!confirm("¿Eliminar esta categoría?")) return;
  let categories = load(LS_KEYS.categories) || [];
  categories.splice(index, 1);
  save(LS_KEYS.categories, categories);
  renderAdminCategories();
  updateCategorySelect();
  updateNavCategories();
}

// ----- Funciones para gestionar la galería "Acerca de Nosotros" -----
function renderAdminGallery() {
  const container = document.getElementById('adminGalleryList');
  const gallery = load(LS_KEYS.gallery) || [];

  if (gallery.length === 0) {
    container.innerHTML = '<p class="muted">No hay imágenes en la galería.</p>';
    return;
  }

  let html = '<div class="row g-2">';
  gallery.forEach((img, index) => {
    html += `
      <div class="col-md-4">
        <div class="card bg-dark text-white">
          <img src="${img.url}" class="card-img-top" alt="${img.caption}" style="height: 180px; object-fit: cover;">
          <div class="card-body p-2">
            <h6 class="card-title">${escapeHtml(img.caption)}</h6>
            <p class="card-text small">${escapeHtml(img.description || 'Instalaciones de primer nivel')}</p>
            <div class="d-flex justify-content-between">
              <button class="btn btn-sm btn-outline-light" onclick="editGalleryImage(${index})">Editar</button>
              <button class="btn btn-sm btn-danger" onclick="deleteGalleryImage(${index})">Eliminar</button>
            </div>
          </div>
        </div>
      </div>
    `;
  });
  html += '</div>';
  container.innerHTML = html;
}

function showGalleryForm(index = null) {
  const admin = document.getElementById('admin');
  const gallery = load(LS_KEYS.gallery) || [];
  const image = index !== null ? gallery[index] : null;

  const formHtml = `
    <div class="admin-panel mb-3">
      <h5>${image ? 'Editar' : 'Agregar'} imagen de galería</h5>
      <form id="galleryForm">
        <div class="mb-2">
          <label class="form-label">Título*</label>
          <input id="galleryCaption" required class="form-control" value="${image ? escapeHtml(image.caption) : ''}" placeholder="Ej: Zona de pesas">
        </div>
        <div class="mb-2">
          <label class="form-label">Descripción*</label>
          <textarea id="galleryDescription" required class="form-control" rows="2" placeholder="Ej: Equipamiento profesional para entrenamiento de fuerza">${image ? escapeHtml(image.description || '') : ''}</textarea>
        </div>
        <div class="mb-2">
          <label class="form-label">Imagen (URL)*</label>
          <input id="galleryImgUrl" class="form-control" value="${image ? escapeHtml(image.url) : ''}" placeholder="URL de la imagen">
        </div>
        <div class="mb-2">
          <label class="form-label">O subir imagen desde el ordenador:</label>
          <input type="file" id="galleryImgFile" accept="image" class="form-control">
          <div class="form-text">Formatos aceptados: JPG, PNG, GIF. Máx. 2MB</div>
        </div>
        <div class="mb-2">
          <img id="galleryImagePreview" class="image-preview" src="${image ? image.url : ''}" alt="Vista previa" style="max-height: 200px; display: ${image ? 'block' : 'none'}">
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-success" type="submit">${image ? 'Guardar cambios' : 'Agregar imagen'}</button>
          <button class="btn btn-secondary" type="button" id="cancelGalleryForm">Cancelar</button>
        </div>
      </form>
    </div>
  `;

  admin.insertAdjacentHTML('afterbegin', formHtml);

  // Configurar vista previa de imagen
  const imgPreview = document.getElementById('galleryImagePreview');
  const imgFileInput = document.getElementById('galleryImgFile');
  const imgUrlInput = document.getElementById('galleryImgUrl');

  imgFileInput.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
      if (!file.type.match('image.*')) {
        alert('Por favor, selecciona solo archivos de imagen.');
        this.value = '';
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen es demasiado grande. El tamaño máximo permitido es 2MB.');
        this.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        imgPreview.src = e.target.result;
        imgPreview.style.display = 'block';
        imgUrlInput.value = e.target.result; // Establecer como URL de datos
      };
      reader.readAsDataURL(file);
    }
  });

  imgUrlInput.addEventListener('input', function () {
    if (this.value) {
      imgPreview.src = this.value;
      imgPreview.style.display = 'block';
    } else {
      imgPreview.style.display = 'none';
    }
  });

  document.getElementById('cancelGalleryForm').addEventListener('click', () => {
    admin.querySelector('.admin-panel').remove();
  });

  document.getElementById('galleryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const caption = document.getElementById('galleryCaption').value.trim();
    const description = document.getElementById('galleryDescription').value.trim();
    const url = document.getElementById('galleryImgUrl').value.trim();

    if (!caption || !description || !url) return alert('Completa todos los campos obligatorios.');

    let gallery = load(LS_KEYS.gallery) || [];

    if (index !== null) {
      // Editar imagen existente
      gallery[index] = { caption, description, url };
    } else {
      // Añadir nueva imagen
      gallery.push({ caption, description, url });
    }

    save(LS_KEYS.gallery, gallery);
    renderAdminGallery();
    admin.querySelector('.admin-panel').remove();
    alert('Cambios guardados.');
  });
}

function editGalleryImage(index) {
  showGalleryForm(index);
}

function deleteGalleryImage(index) {
  if (!confirm('¿Eliminar esta imagen de la galería?')) return;
  let gallery = load(LS_KEYS.gallery) || [];
  gallery.splice(index, 1);
  save(LS_KEYS.gallery, gallery);
  renderAdminGallery();
  alert('Imagen eliminada.');
}

// ----- Utilities: small protections for global calls -----
window.openProductModal = openProductModal;
window.addToCart = addToCart;
window.submitRating = submitRating;
window.showProductForm = showProductForm;
window.deleteProduct = deleteProduct;
window.changeUserRole = changeUserRole;
window.deleteUser = deleteUser;
window.logout = logout;
window.showCategoryForm = showCategoryForm;
window.deleteCategory = deleteCategory;
window.editGalleryImage = editGalleryImage;
window.deleteGalleryImage = deleteGalleryImage;

// ----- Search tracking (increment searchCount when searching exact product name) -----
// For demo: when user clicks a product (openProductModal) increment searchCount
// We already updateVentas in addToCart; but here we can increment searchCount on modal open
(function patchOpenModal() {
  const orig = openProductModal;
  openProductModal = function (id) {
    incrementSearchCount(id);
    orig(id);
  }
  window.openProductModal = openProductModal;
})();

// ----- small helpers -----
document.getElementById('year').innerText = new Date().getFullYear();

// ----- Inicialización -----
initData();
initCategories();
updateCategorySelect();
updateNavCategories();
renderProducts({ q: '', category: 'Todas' });

// Hash routing start
route();

/* ===== Carousel automatic smoothing (Bootstrap already auto) =====
   We can make a minor JS enhancement to add fade effect using class
*/
document.querySelectorAll('#heroCarousel .carousel-item').forEach(item => {
  item.classList.add('carousel-fade');
});

/* ===== Fin del script ===== */


document.getElementById('uploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = new FormData();
  const fileInput = document.getElementById('productImage');
  formData.append('image', fileInput.files[0]);

  try {
    const response = await fetch('http://localhost:3000/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    if (response.ok) {
      document.getElementById('uploadStatus').innerHTML = `<p class="text-success">${result.message}</p>`;
      console.log('Imagen subida:', result.filePath);
    } else {
      document.getElementById('uploadStatus').innerHTML = `<p class="text-danger">Error al subir la imagen.</p>`;
    }
  } catch (error) {
    console.error('Error:', error);
    document.getElementById('uploadStatus').innerHTML = `<p class="text-danger">Error al subir la imagen.</p>`;
  }
});