const titulo = document.getElementById('titulo');
const contenido = document.getElementById('contenido');
const pesos = new Intl.NumberFormat('es-MX', {style: 'currency', currency: 'MXN'});
let productos = [];
const ADMIN_Correo = 'admin@caoba.com';
const CATEGORIAS = ['escritorios', 'sillas', 'mesas', 'libreros', 'bancas'];

const BASE = '../';

const ruta = (r) => (!r || /^(data:|https?:)/.test(r) ? r : BASE + r.replace(/^\.?\//, ''));

//ᓚᘏᗢ Apartado para el localStorage ᓚᘏᗢ
const leer = (clave, inicial) => {
    try { 
        return JSON.parse(localStorage.getItem(clave)) ?? inicial;
    }catch {
        return inicial;
    }
};

const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));

const seguro = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&' : '&amp;', '<': '&lt;', '>' : '&gt', '%""' : '&quot;'} [c]));

//ᐠ｡ꞈ｡ᐟ\ JS para validaciones
const REGLAS = {
    nombre : (v) => (/^[A-Za-zÁÉÍÓÚÑáéíóúñ']{2, 40}$/.test(v.trim())? '' : 'Usa solo letras (mínimo 2).'),
    correo : (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Escribe un correo valido, como nombre@correo.com'),
    clave: (v) => {
        if(v.length < 6) return 'Mínimo 6 carácteres.';
        if(!/[A-Z]/.test(v)) return 'Incluye al menos una mayuscula.';
        if(!/[a-z]/.test(v)) return 'Incluye al menos una letra minúscula.';
        if(!/\d/.test(v)) return 'Inlcuye al menos un número.';
        return '';
    },
    mensaje: (v) => (v.trim().length >= 10 ? '' : 'Escribe al menos 10 carácteres'),
};

const CAMPOS = {
    registro : ['nombre', 'correo', 'clave'],
    entrar: ['correo'],
    contacto : ['nombre', 'correo', 'mensaje'],
    trabaja: ['nombre', 'correo', 'mensaje'],
};

function validar(tipo, datos){
    const errores = {};
    (CAMPOS[tipo] || []).forEach((campo) =>{
        const mensaje = REGLAS[campo](datos[campo] ?? '');
        if(mensaje) errores[campo] = mensaje;
    });
    if ( tipo === 'producto'){
        if((datos.nombre ?? '').trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 carácteres';
        if(!(Number(datos.precio) > 0)) errores.precio = 'El precio debe ser mayor que 0.';
        const v = datos.vendidos;
        if( v !== '' && v !== undefined && (!Number.isInteger(Number(v)) || Number(v) <0)) {
            errores.vendidos = 'Escribe un número entero (0 o más=).';
        }
    }
    return errores;
}

function mostrarErrores(form, errores){
    form.querySelectorAll('.error-campo').forEach((x) => x.remove());
    form.querySelectorAll('.invalido').forEach((x) => x.classList.remove('invalido'));
    Object.entries(errores).forEach(([campo, mensaje]) => {
        const input = form.elements[campo];
        if (!input) return;
        input.classList.add('invalido');
        input.insertAdjacentHTML('afterend', '<small class = "error-campo">${mensaje}</small>');
    });
    form.querySelector('.invalido')?.focus();
    return Object.keys(errores).length === 0;
}

function mensajeOk(form, texto){
    form.querySelector('.ok-form')?.remove();
    form.insertAdjacentHTML('beforeend', `<p class = "ok-form">${texto}</p>`);
}

//ᓚᘏᗢ Las vistas con productos ᓚᘏᗢ

function rejilla(lista){
    if(!lista.length) return '<p>Todvaía no hay productos en esta sección.</p>';
    return `<div class="productos-grid">${lista.map((p) => `
        <article class="producto" data-id = "${p.id}">
            ${p.oferta 
                ? '<span class = "etiqueta etiqueta-oferta">Oferta</span>'
                : p.nuevo ? '<span class = "etiqueta">Nuevo</span>' : ''
            }
            ${p.modelo
                ? `<model-viewer src="${ruta(p.modelo)}" alt="${seguro(p.nombre)}" camera-controls auto-rotate shadow-intensity = "1"></model-viewer>`
                : `<img src="${ruta(p.imagen)}" alt="${seguro(p.nombre)}">`}
            <div class="producto-info">
                <h2 class="producto-titulo">${seguro(p.nombre)}</h2>
                <p class = "producto-descripcion">${seguro(p.descripcion ?? '')}</p>
                <p class="producto-precio">${pesos.format(p.precio)}</p>
                <button type="button" data-agregar="${p.id}">Agregar</button>
            </div>
        </article>`).join('')}</div>`;
}

function recomendados(p, cantidad = 4){
    const otros = productos.filter((x) => x.id !== p.id);
    const misma = otros.filter((x) => x.categoria === p.categoria);
    const resto = otros.filter((x) => x.categoria !== p.categoria)
        .sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
    return [...misma, ...resto].slice(0, cantidad);
}

function vistaProducto(p){
    if (!p) return '<p>No encontramos este producto. Puede que ya no esté disponible.</p>';
    const enCarrito = leer('carritoCaoba', {})[p.id] || 0;
    const visual = p.modelo
        ? `<model-viewer src = "${ruta(p.modelo)}" alt = "${seguro(p.nombre)}" camera-controls auto-rotate shadow-intensity = "1" exposure = "1.1"></model-viewer>`
        : `<img src = "${ruta(p.imagen)}" alt = "${seguro(p.nombre)}">`;
    const chips = [p.oferta && 'Oferta', p.nuevo && 'Nuevo ingreso', p.envioGratis && 'Envio gratis' ]
        .filter(Boolean).map((t) => `<span class = "chip">${t}</span>`).join('');
    const sugeridos = recomendados (p);

    return `
        <nav class = "migas">
            <a href="${BASE}index.html">Inicio</a> › ${seguro(p.categoria)} › ${seguro(p.nombre)}
        </nav>
    <section class = "detalle">
        <div class = "detalle-visual">
            ${visual}
            ${p.modelo ? '<p class = "detalle-nota">Arrastra para girar el mueble y usa la rueda para acercar.</p>' : ''}
        </div>
        <div class = "detalle-info">
            <div class = "chips">${chips}</div>
            <p class = "detalle-precio">${pesos.format(p.precio)}</p>
            <p class = "detalle-descripcion">${seguro(p.descripcion || 'Este producto aún no tiene descripción.')}</p>
            <ul class = "detalle-datos">
                <li>
                    <span>Categoría</span>
                    ${seguro(p.categoria)}
                </li>
                ${p.vendidos ? `
                    <li>
                        <span>Vendidos</span>
                        ${p.vendidos}
                    </li>` : ''
                }
                <li>
                    <span>Envío</span>
                    ${p.envioGratis ? 'Gratis' : 'Consulta el costo al comprar'}
                </li>
            </ul>
            <button type = "button" data-agregar = "${p.id}">Agregar al carrito</button>
            ${enCarrito ? `<p class = "detalle-carrito">Tienes ${enCarrito} en tu carrito · <a href = "#pedidos">Ver carrito</a></p>` : ''}
        </div>
    </section>
    ${sugeridos.length ? `<section class = "recomendaciones"><h2>También te puede interesar</h2>${rejilla(sugeridos)}</section>` : ''}`;
}

const ESTADOS = ['Recibido', 'En preparacion', 'Enviado', 'Entregado'];
let aviso = '';
let consulta = '';

//ᓚᘏᗢ Para crear un id por cada pedido, nomas pa darle realismo ᓚᘏᗢ
function crearCodigo(pedidos){
    const letras = 'ABCDEFGHIJKLMNPQRSTUVWXYZ23456789';
    let codigo;
    do{
        const azar = crypto.getRandomValues(new Uint8Array(6));
        codigo = 'CAO-' + [...azar].map((n) => letras[n % letras.length]).join('');
    } while ( pedidos.some((x) => x.codigo === codigo));
    return codigo;
}

function pasos(estado){
    const actual = ESTADOS.indexOf(estado);
    return `<ol class = "pasos">${ESTADOS.map((e, i) =>
        `<li class="${i <= actual ? 'hecho' : ''}" > ${i <= actual ? 'listo' : 'en preparacion'} ${e}</li>`).join('')}</ol>`;
}

function detallePedido(x){
    return `<p><strong>${seguro(x.codigo)}</strong> · ${x.fecha} · ${pesos.format(x.total)}</p>
    <ul>${(x.items || []).map((i) => `<li>${i.cantidad} × ${seguro(i.nombre)}</li>`).join('')}</ul>
    ${pasos(x.estado)}`;
}

function vistaPedidos(){
    const carrito = leer('carritoCaoba', {});
    const elegidos = productos.filter((p) => carrito[p.id]);
    const total = elegidos.reduce((s, p) => s + p.precio * carrito[p.id], 0);
    const actual = elegidos.length
    ?  `
        <section class = "pedido-resumen"> 
            <div class = "pedido-cabecera">
                <h2>Carrito actual</h2>
                <span class = "pedido-cantidad">
                    ${elegidos.length} producto${elegidos.length !== 1 ? 's' : ''}
                </span>
            </div>
            <ul class = "pedido-lista">
                ${elegidos.map((p) =>  `
                    <li><span>${carrito[p.id]} × ${seguro(p.nombre)}</span>
                        <strong>${pesos.format(p.precio * carrito[p.id])}</strong></li> `).join('')}
            </ul>
            <div class = "pedido-total">
                <span>Total estimado</span>
                <strong>${pesos.format(total)}</strong>
            </div>
            <button type = "button" data-confirmar = "${total}">Confirmar pedido</button>
        </section>
    ` :  `
        <section class = "pedido-vacío">
            <h2>Carrito actual</h2>
            <p>Tu carrito está vacío</p>
        </section>
    `;
    const mensaje = aviso;
    aviso = '';
    return `
    ${mensaje} 
    ${actual}
    <section class = "historial-pedidos">
        <h2>Mis pedidos</h2>
        ${misPedidos()}
        </section> `;
}

function misPedidos(){
    const usuario = leer('sesionCaoba', null);
    if (!usuario) return '<p><a href = "#perfil">Inicia sesión</a> para ver tus pedidos.</p>';
    const mios = leer('pedidosCaoba', []).filter((x) => x.usuario === usuario.correo);
    if(!mios.length) return '<p>Aún no tienes pedidos.</p>';
    return mios.map((x) => `<div class = "pedido">${x.codigo ? detallePedido(x) : `<p>Pedido #${x.id} (anterior, sin código)</p>`}</div>`).join('');
}

function vistaEstado(){
    const pedido = leer('pedidosCaoba', []).find((x) => x.codigo === consulta);
    let resultado = '';
    if (consulta) resultado = pedido
        ? `<div class = "estado-resultado">
                <h3>Seguimiento encontrado.</h3>
                <div class = "pedido">
                    ${detallePedido(pedido)}
                </div>
            </div>`
        : `
            <div class = "estado-error">
                <h3>No encontramos tu pedido</h3>
                <p>Verifica que el código este escrito correctamente e intentalo nuevamente.</p>
            </div>
        `;
    return `
        <section class = "estado-hero">
            <div class = "estado-hero_contenido">
                <span class = "badge-estado">Seguimiento en tiempo real</span>
                <h2>Consulta el estado de tu pedido</h2>
                <p>Ingresa tu código de seguimiento para conocer el avance de tu compra.</p>
            </div>
        </section>
        <section class = "estado-cuenta">
            <form data-form = "seguimiento" class = "estado-form">
                <input name = "codigo" placeholder = "Código de seguimiento (CAO-XXXXXX)" value = "${seguro(consulta)}" required>
                <button>Consultar</button>
            </form>
        </section>
        ${resultado}
    `;
}

function pedidosAdmin() {
    const todos =  leer('pedidosCaoba', []);
    if (!todos.length) return '<h2>Pedidos de clientes</h2><p>Todavía no hay pedidos.</p>';
    return `<h2>Pedidos de clientes</h2>` + todos.filter((x) => x.codigo).map((x) => `
        <div class = "pedido padido-main">
            <div>
                <strong>${seguro(x.codigo)}</strong>
                <small>${seguro(x.usuario)} · ${x.fecha}</small>
            </div>
            <span class = "pedido-monto">${pesos.format(x.total)}</span>
            <select data-pedido = "${x.codigo}">${ESTADOS.map((e) =>
                `<option ${e === x.estado ? 'selected' : ''}>${e}</option>`).join('')}</select>
    </div>`).join('');
}

//ᓚᘏᗢ Funciones para el admin ᓚᘏᗢ
function formProducto(p = {}){
    const marca = (v) => (v ? 'checked' : '');
    const opciones = CATEGORIAS.map((c) => `<option value = "${c}" ${p.categoria === c ? 'selected' : ''}>${c}</option>`).join('');
    return `
        <form class = "form-producto ${p.id ? '' : 'form-nuevo'}" data-form = "producto" data-id = "${p.id ?? ''}">
            <h3>${p.id ? seguro(p.nombre) : '+ Nuevo producto'}</h3>
            <input name = "nombre" placeholder = "Nombre..." value = "${seguro(p.nombre ?? '')}" required>
            <textarea name="descripcion" rows="2" placeholder="Descripción...">${seguro(p.descripcion ?? '')}</textarea>
            <select name="categoria">${opciones}</select>
            <div class="fila-doble">
                <input name="precio" type="number" min="0" step="0.01" placeholder="Precio..." value="${p.precio ?? ''}" required>
                <input name="vendidos" type="number" min="0" placeholder="Vendidos..." value="${p.vendidos ?? ''}">
            </div>
            <div class="checks">
                <label><input type="checkbox" name="envioGratis" ${marca(p.envioGratis)}> Envío gratis</label>
                <label><input type="checkbox" name="oferta" ${marca(p.oferta)}> En oferta</label>
                <label><input type="checkbox" name="nuevo" ${marca(p.nuevo)}> Nuevo ingreso</label>
            </div>
            <label class="campo-archivo">Modelo 3D (.gltf / .glb) o imagen
                <input type="file" name="archivo" accept=".gltf,.glb,image/*">
            </label>
            <div class="acciones-form">
                <button>${p.id ? 'Guardar cambios' : 'Agregar producto'}</button>
                ${p.id ? `<button type="button" class="peligro" data-eliminar="${p.id}">Eliminar</button>` : ''}
            </div>
        </form>`;
}

function vistaAdmin() {
    const usuario = leer('sesionCaoba', null);
    if (usuario?.correo !== ADMIN_Correo){
        return '<p>Solo la cuenta del administrador puede entrar aquí. Inicia sesión desde <a href="#perfil">Perfil</a>.</p>';
    }
    return `
        <section class = "admin-resumen">
            <p>Hay ${productos.length} productos. Los cambios solo son visibles en este explorador.</p>
            <button type="button" class="secundario" data-restaurar>Restaurar catálogo original</button>
        </section>
        <section id = "estadisticas" class = "admin-seccion">${estadisticas()}</section>
        <section class="admin-seccion">${pedidosAdmin()}</section>
        <section class="admin-seccion">
            <h2>Productos</h2>
            <div class="admin-grid">
                ${formProducto()}
                ${productos.map((p) => formProducto(p)).join('')}
            </div>
        </section>
    `;
}

const leerArchivo = (archivo) => new Promise ((ok, fallo) => {
    const lector = new FileReader();
    lector.onload = () => ok(lector.result);
    lector.onerror = () => fallo(lector.error);
    lector.readAsDataURL(archivo);
});

async function guardarProducto(form){
    const f = new FormData(form);
    const id = Number(form.dataset.id) || null;
    const anterior = productos.find((p) => p.id === id) || {};
    const p = {
        ...anterior,
        id: id ?? Math.max(0, ...productos.map((x) => x.id)) + 1,
        nombre: f.get('nombre').trim(),
        descripcion: f.get('descripcion').trim(),
        categoria: f.get('categoria'),
        precio: Number(f.get('precio')),
        vendidos: Number(f.get('vendidos')) || 0,
        envioGratis: f.has('envioGratis'),
        oferta: f.has('oferta'),
        nuevo: f.has('nuevo'),
    };
    const archivo = f.get('archivo');
    if(archivo && archivo.size){
        if(archivo.size > 1024 * 1024) return alert('El archivo no cabe en el localStorage. Comprimelo.');
        const datos = await leerArchivo(archivo);
        if (/\.(gltf|glb)$/i.test(archivo.name)){ p.modelo = datos; delete p.imagen; }
        else { p.imagen = datos; delete p.modelo; }
    }
    if (!p.modelo && !p.imagen) return alert('Sube un modelo 3D o una imagen');

    const lista = id ? productos.map((x) => (x.id === id ? p : x)) : [...productos, p];
    try { guardarCatalogo(lista); }
    catch { return alert ('El almacenamiento del localStorage llego al limite, error.'); }
    productos = lista;
    mostrar();
}

function estadisticas() {
    const pedidos = leer('pedidosCaoba', []).filter((x) => x.codigo);
    const total = pedidos.reduce((suma, x) => suma + x.total, 0);
    const pendientes = pedidos.filter((x) => x.estado !== 'Entregado').length;
    const promedio = productos.length
        ? productos.reduce((suma, x) => suma + x.precio, 0) / productos.length : 0;
    const top = [...productos].sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0))[0];

    const datos = [
        ['Productos: ', productos.length],
        ['En oferta: ', productos.filter((x) => x.oferta).length],
        ['Precio promedio: ', pesos.format(promedio)],
        ['Pedidos: ', pedidos.length],
        ['Pendientes de entrega: ', pendientes],
        ['Total en pedidos: ', pesos.format(total)],
        ['Clientes registrados: ', leer('usuariosCaoba', []).length],
        ['Más vendido: ', top?.vendidos ? seguro(top.nombre) : '—'],
    ];

    const cuentas = CATEGORIAS.map((c) => [c, productos.filter((x) => x.categoria === c).length]);
    const maximo = Math.max(1, ...cuentas.map(([, n]) => n));
    const barras = cuentas.map(([c, n]) => `
        <li><span>${c}</span>
            <div class="barra"><div style="width:${(n / maximo) * 100}%"></div></div>
            <strong>${n}</strong></li>`).join('');

    return `<h2>Resumen</h2>
        <div class="stats">${datos.map(([t, v]) => `<div class="stat"><span>${t}</span><strong>${v}</strong></div>`).join('')}</div>
        <h3>Productos por categoría</h3>
        <ul class="barras">${barras}</ul>`;
}

//ᓚᘏᗢ Sección del perfil ᓚᘏᗢ
function vistaPerfil(){
    const usuario = leer('sesionCaoba', null);
    if(usuario){
        return `
            <section class = "perfil-hero">
                <div class = "perfil-avatar">
                    ${usuario.nombre.charAt(0).toUpperCase()}
                </div>
                <div class = "perfil-info">
                    <span class = "badge-perfil">Mi cuenta</span>
                    <h2>
                        ${seguro(usuario.nombre)}
                    </h2>
                    <p>
                        ${seguro(usuario.correo)}
                    </p>
                </div>
            </section>
            <section class = "perfil-opciones">
                ${
                    usuario.correo === ADMIN_Correo
                    ? `
                        <a href = "#admin" class = "perfil-card">
                            <h3>Administrar productos</h3>
                            <p>Gestiona el catálogo y los pedidos</p>
                        </a>
                    `
                    : ''
                }
                <a href = "#pedidos" class = "perfil-card">
                    <h3>Mis pedidos</h3>
                    <p>Consulta tus compras y pedidos realizados</p>
                </a>
                <a href = "#estado" class = "perfil-card">
                    <h3>Seguimiento</h3>
                    <p>Consulta el estado de tu pedido</p>
                </a>
            </section>
            <button type = "button" class = "btn-salir" data-salir>Cerrar sesion</button>
        `;

    }
    return `
        <section class = "perfil-inicio">
            <div class = "perfil-bienvenida">
                <span class = "badge-perfil">Bienvenido</span>
                <h2>Accede a tu cuenta Caoba</h2>
                <p>Gestiona tus pedidos, consulta su estado y disfruta de una experiencia personalizada.</p>
            </div>
            <div class = "perfil-formulario">
                <form data-form = "entrar" class = "perfil-form">
                    <h3>Iniciar sesión</h3>
                    <input name = "correo" type = "email" placeholder = "Correo electronico" required>
                    <input name = "clave" type = "password" placeholder = "Contraseña" required>
                    <button>Entrar</button>
                </form>
                <form data-form = "registro" class = "perfil-form">
                    <h3>Crear cuenta</h3>
                    <input name = "nombre" placeholder = "Nombre completo" required>
                    <input name = "correo" type = "email" placeholder = "Correo electrónico" required>
                    <input name = "clave" type = "password" placeholder = "Contraseña (mínimo 6 carácteres)" minlength = "6" required>
                    <button>Registrarme</button>
                </form>
            </div>
        </section>
`;
}

//ᓚᘏᗢ Función para poder iluminar el texto conforme se va bajando la pestaña /ᐠ｡ꞈ｡ᐟ\
function animarTitulo(){
    const titulo = document.querySelector('.titulo-reveal');

    if(!titulo || titulo.dataset.procesado) return;

    titulo.dataset.procesado = true;

    const texto = titulo.textContent;
    titulo.textContent = "";

    [...texto].forEach(letra => {
        const wrapper = document.createElement('span');
        wrapper.className = 'char';

        const inner = document.createElement('span');
        inner.textContent = letra === ' ' ? '\u00A0' : letra;

        wrapper.appendChild(inner);
        titulo.appendChild(wrapper);
    });
    const letras = titulo.querySelectorAll('.char');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if(entry.isIntersecting){
                letras.forEach((letra, i) => {
                    setTimeout(() => {
                        letra.classList.add('visible');
                    }, i * 30);
                });
            }
        });
    },{
        threshold: .4
    });
    observer.observe(titulo);
}

function animarTimeLine(){
    const items = document.querySelectorAll('.timeline-item');
    
    if(!items.length) return;

    const observer = new IntersectionObserver(entries =>{
        entries.forEach(entry =>{
            if(entry.isIntersecting){
                entry.target.classList.add('visible');
            }
        });
    },{
        threshold: .2
    });
    items.forEach(item => observer.observe(item));
}
//ᓚᘏᗢ Codificador de la contraseña pa ser pros cyberseguridad ᓚᘏᗢ
async function cifrar(texto){
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const formulario = (tipo, extra) => `
    <form data-form = "${tipo}">
        <input name = "nombre" placeholder = "Nombre" required>
        <input name = "correo" type = "email" placeholder = "Correo" required>
        <textarea name = "mensaje" rows = "4" placeholder = "${extra}" required></textarea>
        <button>Guardar mensaje</button>
    </form>`;

//ᓚᘏᗢ Las páginas
const secciones = {
    ofertas: [ 'Ofertas', () => `
        <section class = "ofertas-hero">
            <div class = "ofertas-hero_contenido">
                <span class = "badge-ofertas"> Promociones especiales </span>
                <h2>Aprovecha nuestras mejores ofertas</h2>
                <p>Encuentre muebles de madera de excelente calidad con precios especiales por tiempo limitado.
                Reueva tu hogar con el estilo único de Caoba.</p>
            </div>
        </section>
        <section class = "ofertas-contenedor">
            <div class = "ofertas-titulo">
                <h3>Productos en oferta</h3>
                <p>Los mejores descuentos seleccionados para ti.</p>
            </div>
            ${rejilla(productos.filter((p) => p.oferta))}
        </section>
        `,
    ],
    vendidos: [ 'Más vendidos', () => `
        <section class = "vendidos-hero">
            <div class = "vendidos-hero_contenido">
                <span class = "badge-vendidos"> Favoritos de nuestros clientes </span>
                <h2>Los muebles más elegidos</h2>
                <p>Descubre los productos que más han gustado a nuestros clientes. 
                    Calidad, diseño y funcionalidad en cada pieza.</p>
            </div>
        </section>
        <section class = "vendidos-contenedor">
            <div class = "vendidos-header">
                <h3>Más vendidos</h3>
                <p>Los productos más populares de Caoba</p>
            </div>
            ${rejilla(productos.filter((p) => p.vendidos).sort((a, b) => b.vendidos - a.vendidos))}
        </section>`,
    ],
    nuevos: [ 'Nuevos ingresos', () => `
        <section class = nuevos-hero>
            <div class = "nuevos-hero_contenido">
                <span class = "badge-nuevos">Recien agregados</span>
                <h2>Lo más nuevo en Caoba</h2>
                <p>Descubre los muebles más recientes de nuestro catalogo. 
                Nuevos diseños, acabados y propuestas creadas para inspirar cada espacio de tu hogar.</p>
            </div>
        </section>
        <section class = "nuevos-contenedor">
            <div class = "nuevos-header">
                <h3>Nuevas llegadas</h3>
                <p>Los productos más recientes de nuestra colección.</p>
            </div>
            ${rejilla(productos.filter((p) => p.nuevo))}
        </section> `
    ],
    pedidos: ['Pedidos', vistaPedidos],
    estado: ['Estado del pedido', vistaEstado],
    perfil: ['Perfil', vistaPerfil],
    admin: ['Administrar productos', vistaAdmin],
    ayuda: ['Centro de Ayuda', () =>  `
        <section class = "ayuda-hero">
            <div class = "ayuda-hero_contenido">
                <span class = "badge-ayuda">¿Necesitas ayuda?</span>
                <h2>Estamos aquí para ayudarte</h2>
                <p>Encuentra respuestas a las preguntas más frecuentes, información sobre pedidos, pagos y formas de contacto.</p>
            </div>
        </section>
        <section class = "ayuda-menu">
            <a href = "#pedidos" class = "ayuda-card">
                <h3>Mis pedidos</h3>
                <p>Consulta tus compras y pedidos realizados.</p>
            </a>
            <a href = "#pagos" class = "ayuda-card">
                <h3>Pagos</h3>
                <p>Información sobre métodos de pago disponibles.</p>
            </a>
            <a href = "#preguntas" class = "ayuda-card">
                <h3>Preguntas frecuentes</h3>
                <p>Resuelve dudas más comunes de nuestros clientes.</p>
            </a>
            <a href = "#contacto" class = "ayuda-card">
                <h3>Contacto</h3>
                <p>Comunícate con nuestro equipo de atención.</p>
            </a>
        </section> `
    ],
    quienes: ['Sobre Nosotros', () =>  `
        <section class = "nosotros-hero">
            <div class = "nosotros-hero_contenido">
                <span class = "badge-nosotros">Nuestra Historia</span>
                <h2 class = "titulo-reveal">Fabricamos espacios que cuentan historias.</h2>

                <p>En Caoba creemos que un mueble es mucho más que un objeto. Cada pieza 
                forma parte de los momentos, recuerdos y espacios donde las personas construyen su hogar.</p>
            </div>
        </section> 
        <section class = "nosotros-contenido">
            <article class = "nosotros-card">
                <h3>¿Quiénes somos?</h3>
                <p>Somos un negocio especializado en muebles de madera que busca combinar diseño, funcionalidad y durabilidad en cada producto.</p>
            </article>
            <article class = "nosotros-card">
                <h3>Nuestra misión</h3>
                <p>Crear muebles que transformen espacios cotidianos en lugares cómodos, cálidos y llenos de personalidad.</p>
            </article>
            <article class = "nosotros-card">
                <h3>Nuestros valores</h3>
                <div class = "valores-grid">
                    <div class = "valor">
                        <span>※</span>
                        <h4>Calidad</h4>
                    </div>
                    <div class = "valor">
                        <span>※</span>
                        <h4>Cofianza</h4>
                    </div>
                    <div class = "valor">
                        <span>※</span>
                        <h4>Diseño</h4>
                    </div>
                    <div class = "valor">
                        <span>※</span>
                        <h4>Eficiencia</h4>
                    </div>
                </div>
            </article>
        </section>`
    ],
    historia: ['Nuestra historia', () => `
        <section class = "historia-hero">
            <div class = "historia-hero_contenido">
                <span class = "badge-historial">Nuestro recorrido</span>
                <h2 class = "titulo-reveal">Cada gran espacio comienza con una idea</h2>
                <p>Descubre como nació Caoba y cómo seguimos creciendo para crear muebles que acompañen cada etapa de la vida.</p>
            </div>
        </section>
        <section class = "time-line">
            <article class = "timeline-item">
                <div class = "timeline-punto"></div>
                    <div class = "timeline-card">
                    <h3>El comienzo</h3>
                    <p>Todo comenzo con la idea de crear muebles que combinaran calidad, funcionalidad y diseño.</p>
                </div>
            </article>
            <article class = "timeline-item">
                <div class = "timeline-punto"></div>
                <div class = "timeline-card">
                    <h3>Primeros proyectos</h3>
                    <p>Con dedicación y atención al detalle, comenzamos a desarrollar piezas para hogares y espacios de trabajo.</p>
                </div>
            </article>
            <article class = "timeline-item">
                <div class = "timeline-punto"></div>
                <div class = "timeline-card">
                    <h3>Crecimiento</h3>
                    <p>Ampliamos nuestro catálogo para ofrecer más opciones adaptadas a diferentes necesidades.</p>
                </div>
            </article>
            <article class = "timeline-item">
                <div class = "timeline-punto"></div>
                <div class = "timeline-card">
                    <h3>Hoy</h3>
                    <p>Seguimos trabajando para construir espacios donde la calidad y el diseño se encuentren.</p>
                </div>
            </article>
        </section>
    `],
    trabaja: ['Trabaja con nosotros', () => `
        <section class = "trabaja-hero">
            <div class = "trabaja-hero_contenido">
                <span class = "badge-trabaja">Únete a nuestro equipo</span>
                <h2>Construyamos grandes espacios juntos</h2>
                <p>En caoba buscamos personas comprometidas, creativas y con pasión por la calidad. Queremos seguir creciendo junto a gente que comparta nuestros valores.</p>
            </div>
        </section>
        <section class = "trabaja-beneficios">
            <article class = "beneficio-card">
                <h3>Ambientes colaborativos</h3>
                <p>Trabaja con un equipo enfocado en crear experiencias y productos de calidad.</p>
            </article>
            <article class = "beneficio-card">
                <h3>Desarrollo profesional</h3>
                <p>Participa en nuevos proyectos y desarrolla tus habilidades continuamente</p>
            </article>
            <article class = "beneficio-card">
                <h3>Innovación</h3>
                <p>Valoramos las ideas y buscamos mejorar constantemente nuestros procesos.</p>
            </article>
        </section>
        <section class = "trabaja-formulario">
            <h3>Postúlate</h3>
            <p>Déjanos tus datos y cuéntanos por qué te gustaría formar parte de Caoba.</p>
            ${formulario(
                'trabajo', 'Háblanos de tu experiencia, intereses y habilidades'
            )}
        </section>`
    ],
    pagos: ['Métodos de pago', () => `
        <section class = "pagos-hero">
            <div class = "pagos-hero_contenido">
                <span class = "badge-pagos">Compra con seguridad</span>
                <h2>Métodos de pago</h2>
                <p>Conoce las formas de pago disponibles para realizar tus compras en Caoba de manera rápida y segura.</p>
            </div>
        </section>
        <section class = "pagos-contenedor">
            <article class = "pagos-card">
                <div class = "pago-icono">※</div>
                <h3>Tarjeta de débito y crédito</h3>
                <p>Realiza tus pagos utilizando tarjetas bancarias compatibles con la plataforma.</p>
            </article>
            <article class = "pagos-card">
                <div class = "pago-icono">※</div>
                <h3>Transferencias bancarias</h3>
                <p>Transfiere el importe de tu compra desde cualquier institución bancaria participante.</p>
            </article>
            <article class = "pagos-card">
                <div class = "pago-icono">※</div>
                <h3>Pagos en efectivo</h3>
                <p>Consulta la disponibilidad de esta modalidad según tu ubicación y tu método de entrega.</p>
            </article>
        </section>
        <section class = "pagos-info">
            <h3>Seguridad en tus compras</h3>
            <p>En Caoba buscamos ofrecer una experiencia confiable, protegiendo la información relacionada con tus pedidos y procesos de compra.</p>
        </section>
    `],
    preguntas: ['Preguntas Frecuentes', () => `
            <section class = "preguntas-hero">
                <div class = "preguntas-hero_contenido">
                    <span class = "badge-preguntas">Respuestas rápidas</span>
                    <h2>Preguntas frecuentes</h2>
                    <p>Encuentra respuestas a las dudas más comunes sobre nuestros productos, pedidos y servicios.</p>
                </div>
            </section>
            <section class = "faq">
                <details class = "faq-item">
                    <summary>¿Realizan envíos?</summary>
                    <p>Si. Consulta la disponibilidad y cobertura al realizar tu pedido.</p>
                </details>
                <details class = "faq-item">
                    <summary>¿Puedo solicitad un mueble personalizado?</summary>
                    <p>Si. Contáctanos y revisaremos las opciones disponibles para tu proyecto.</p>
                </details>
                <details class = "faq-item">
                    <summary>¿Qué materiales utilizan?</summary>
                    <p>Trabajamos principalmente con madera y materiales seleccionados para garantizar calidad y durabilidad.</p>
                </details>
                <details class = "faq-item">
                    <summary>¿Cómo puedo consultar mi pedido?</summary>
                    <p>Utiliza la sección <a href = "#estado">Estado del pedido</a> e introduce tu código de seguimiento.</p>
                </details>
                <details class = "faq-item">
                    <summary>¿Qué metodos de pago aceptan?</summary>
                    <p>Consulta la sección <a href = "#pagos">Métodos de pago</a> para conocer todas las opciones disponibles.</p>
                </details>
            </section>
        `],
        contacto: ['Contacto', () => `
            <section class = "contacto-hero">
                <div class = "contacto-hero_contenido">
                    <span class = "badge-contacto">Estamos para ayudarte</span>
                    <h2>Ponte en contacto con nosotros</h2>
                    <p>¿Tienes alguna duda, comentario o proyecto en mente? Nuestro equipo estará encantado de escucharte.</p>
                </div>
            </section>
            <section class = "contacto-grid">
                <article class = "contacto-card">
                    <span>☎</span>
                    <h3>Atención al cliente</h3>
                    <p>Resolvemos dudas sobre productos, pedidos y servicios.</p>
                </article>
                <article class = "contacto-card">
                    <span>✉</span>
                    <h3>Correo electrónico</h3>
                    <p>Escríbenos y nos pondremos en contacto contigo.</p>
                </article>
                <article class = "contacto-card">
                    <h3>Ubicación</h3>
                    <p>Información sobre entregas y cobertura.</p>
                </article>
            </section>
            <section class = "contacto-formulario">
                <h3>Envíanos un mensaje</h3>
                <p>Completa el formulario y nos pondremos en contacto contigo.</p>
                ${formulario('contacto', 'Escribe aqui tu mensaje...')}
            </section>
        `],
};

function mostrar(){
    const clave = location.hash.slice(1);
    let nombre, vista;

    if(clave.startsWith('producto-')){
        const p = productos.find((x) => x.id === Number(clave.slice(9)));
        nombre = p ? p.nombre : 'Producto no encontrado';
        vista = () => vistaProducto(p);
    } else {
        [nombre, vista] = secciones[clave] || secciones.ayuda;
    }
    titulo.textContent = nombre;
    document.title = `${nombre} | Caoba`;
    contenido.innerHTML = vista ();

    animarTitulo();
    animarTimeLine();

    const carrito = leer('carritoCaoba', {});
    document.getElementById('contador-carrito').textContent =
        Object.values(carrito).reduce((a, b) => a + b, 0);
}

contenido.addEventListener('click', (e) => {
    const info = e.target.closest('.producto-info');
    if (info && !e.target.closest('button', 'a')){
        location.hash = 'producto-' + info.closest('.producto').dataset.id;
        return;
    }
    
    const {agregar, confirmar, salir, eliminar, restaurar} = e.target.dataset;
    if(agregar){
        const carrito = leer ('carritoCaoba', {});
        carrito[agregar] = (carrito[agregar] || 0) + 1;
        guardar('carritoCaoba', carrito);
    } else if (confirmar){
        const usuario = leer('sesionCaoba', null);
        if(!usuario){location.hash = 'perfil'; return;}
        const carrito = leer ('carritoCaoba', {});
        const items = productos.filter((x) => carrito[x.id])
            .map((x) => ({ id: x.id, nombre: x.nombre, precio: x.precio, cantidad: carrito[x.id]}));
        if(!items.length) return;
        const pedidos = leer('pedidosCaoba', []);
        const pedido = {
            id: pedidos.length + 1,
            codigo: crearCodigo(pedidos),
            usuario: usuario.correo,
            items,
            total: items.reduce((s, x) => s + x.precio * x.cantidad, 0),
            fecha: new Date().toLocaleDateString('es-MX'),
            estado: ESTADOS[0],
        };
        guardar('pedidosCaoba', [...pedidos, pedido]);
        guardar('carritoCaoba', {});
        aviso = `<p class = "aviso">¡Pedido registrado! Tu código de seguimiento es <strong>${pedido.codigo}</strong>. Guárdalo para consultarlo en <a href="#estado">Estado del pedido</a>.</p>`;
    } else if (salir !== undefined){
        localStorage.removeItem('sesionCaoba');
    } else if (eliminar){
        if(!confirm('¿Eliminar este producto?')) return;
        productos = productos.filter((x) => x.id !== Number(eliminar));
        guardarCatalogo(productos);
    }else if (restaurar !== undefined) {
        if(!confirm('¿Borrar tus cambios y volver al catálogo original?')) return;
        localStorage.removeItem(CLAVE_CATALOGO);
        location.reload();
        return;
    } else return;
    mostrar();
});

contenido.addEventListener('submit', async (e) =>{
    e.preventDefault();
    const form = e.target;
    const tipo = form.dataset.form;

    if (tipo === 'seguimiento'){
        consulta = new FormData(form).get('codigo').trim().toUpperCase();
        mostrar();
        return;
    }

    const datos = Object.fromEntries(new FormData(form));
    if(!mostrarErrores(form, validar(tipo, datos))) return;

    if (tipo === 'registro' || tipo === 'entrar'){
        const usuarios = leer('usuariosCaoba', []);
        const clave = await cifrar(datos.clave);
        let usuario = usuarios.find((u) => u.correo === datos.correo);
        if(tipo === 'registro'){
            if(usuario ) return mostrarErrores(form, {correo: 'Este correo ya esta registrado.'});
            usuario = { nombre: datos.nombre, correo: datos.correo, clave};
            guardar('usuariosCaoba', [...usuarios. usuarios]);
        }else if(usuario?.clave !== clave){
            return mostrarErrores(form, {clave: 'Correo o contraseña incorrectos.'});
        }
        guardar('sesionCaoba', { nombre: usuario.nombre, correo: usuario.correo});
        mostrar();
    } else {
        guardar('mensajeCaoba', [...leer('mensajeCaoba', []), {tipo, ...datos}]);
        form.reset();
        mensajeOk(form, '¡Mensaje enviado! Gracias por escribirnos.');
    }
});

contenido.addEventListener('input', (e) =>{
    if(!e.target.classList?.contains('invalido')) return;
    e.target.classList.remove('invalido');
    const siguiente = e.target.nextElementSibling;
    if(siguiente?.classList.contains('error-campo')) siguiente.remove();
});

contenido.addEventListener('change', (e) => {
    const codigo = e.target.dataset.pedido;
    if(!codigo) return;
    const pedidos = leer('pedidosCaoba', []);
    const pedido = pedidos.find((x) => x.codigo === codigo);
    if(pedido) pedido.estado = e.target.value;
    guardar('pedidosCaoba', pedidos);
    document.getElementById('estadisticas').innerHTML = estadisticas ();
});

window.addEventListener('hashchange', () => {mostrar(); window.scrollTo(0, 0);});

obtenerProductos(BASE)
    .then((datos) => {productos = datos;})
    .catch(console.error)
    .finally(mostrar);