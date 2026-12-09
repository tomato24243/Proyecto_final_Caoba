const titulo = document.getElementById('titulo');
const contenido = document.getElementById('contenido');
const pesos = new Intl.NumberFormat('es-MX', {style: 'currency', currency: 'MXN'});

let productos = [];

const leer = (clave, inicial) => {
    try { return JSON.parse(localStorage.getItem(clave)) ?? inicial; }
    catch { return inicial;}
};

const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));

function rejilla(lista){
    if(!lista.length) return '<p>Todavía no hay productos en esta sección.</p>';
    return `<div class="productos-grid">${lista.map((p) => `
        <article class="producto">
            ${p.modelo
                ? `<model-viewer src="${p.modelo}" alt = "${p.nombre}" camera-controls></model-viewer>`
                : `<img src="${p.imagen}" alt= " ${p.nombre}">`}
            <div class="producto-info">
                <h2 class="producto-titulo">${p.nombre}</h2>
                <p class="producto-precio">${pesos.format(p.precio)}</p>
                <button type="button" data-agregar = "${p.id}">Agregar</button>
            </div>
        </article>`).join('')}</div>`;
}

function vistaPedidos (){
    const carrito = leer('carritoCaoba', {});
    const elegidos = productos.filter((p) => carrito[p.id]);
    const total = elegidos.reduce((s, p) => s + p.precio * carrito[p.id], 0);
    const actual = elegidos.length
        ? `<ul>${elegidos.map((p) => `<li>${carrito[p.id]} × ${p.nombre}</li>`).join('')}</ul>
            <p><strong>Total: ${pesos.format(total)}</strong></p>
            <button type="button" data-confirmar="${total}">Confirmar pedido (No real, no funciona, no lo intente, va tronar)</button>`
        : '<p>Tu carrito está vacio.</p>';
    return `<h2>Carrito actual</h2>${actual}<h2>Mis pedidos</h2>${vistaEstado()}`;
}

function vistaEstado(){
    const usuario = leer('sesionCaoba', null);
    const mios = leer('pedidosCaoba', []).filter((x) => x.usuario === usuario?.correo);
    if(!usuario) return '<p><a href="#perfil">Inicia sesión</a> para ver tus pedidos.</p>';
    if(!mios.length) return '<p>Aún no tienes pedidos.</p>';
    return `<ul>${mios.map((x) => `<li>Pedido #${x.id} · ${x.fecha} · ${pesos.format(x.total)} · En preparación</li>`).join('')}</ul>`;
}

function vistaPerfil(){
    const usuario = leer('sesionCaoba', null);
        if(usuario){
            return `<p>Hola, <strong>${seguro(usuario.nombre)}</strong> (${seguro(usuario.correo)})</p>
            <button type="button> data-salir>Cerrar sesión</button>`;
        }
        return `
            <p>Cuenta de pruebas, solo es una versión local. La contraseña es patito23 :D.</p>
            <form data.form="entrar">
                <h2>Iniciar sesión</h2>
                <input name="correo" type="email" placeholder="Correo..." required>
                <input name="clave" type="password" placeholder="Contraseña..." required>
                <button>Entrar</button>
            </form>
            <form data-from = "registro">
                <h2>Crear cuenta</h2>
                <input name = "nombre" placeholder = "Nombre" required>
                <input name = "correo" type = "email" placeholder = "Correo" required>
                <input name = "clave" type = "password" placeholder = "Contraseña (mínimo 3)" minlength = "6" required>
                <button>Registrarme</button>
            </form>`;            
}

async function cifrar(texto){
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const formulario = (tipo, extra) => `
    <form data-form = "${tipo}">
        <input name="nombre" placeholder = "Nombre" required>
        <input name = "correo" type = "email" placeholder = "Correo" required>
        <textarea name = "mensaje" rows = "4" placeholder = "${extra}" required></textarea>
        <button>Guardar mensaje</button>
    </form>`;

const secciones = {
    ofertas: ['Ofertas', () => rejilla(productos.filter((p) => p.oferta))],
    vendidos: ['Más vendidos', () => rejilla(productos.filter((p) => p.vendidos).sort((a, b) => b.venidos - a.vendidos))],
    nuevos: ['Nuevos ingresos', () => rejilla(productos.filter((p) => p.nuevo))],
    pedidos: ['Pedidos', vistaPedidos],
    estado: ['Estado del pedido', vistaEstado],
    perfil: ['Perfil', vistaPerfil],
    ayuda: ['Ayuda', () => '<p>Consulta las <a href="#preguntas">preguntas frecuentes</a> o <a href="#contacto">contáctanos</a>.</p>'],
    quienes: ['Caoba', () => '<div class="ScrollTextReveal_scroll_text-reveal_scroll-content_1byER"><div class="ScrollTextReveal_scroll_text-reveal_section_48Snc"><h2 class="heading--1 ScrollTextReveal_scrol_text-reveal_label_YsevD" style="--center-offset: 212.65625px";>' ],
    trabaja: ['Trabaja con nosotros', () => formulario('trabajo', 'Cuéntanos de ti')],
    pagos: ['Métodos de pago', () => '<ul><li>Tarjeta</li><li>Transferencia</li><li>Efectivo</li><li>Bytcoins</li></ul>'],
    preguntas: ['Preguntas frecuentes', () => '<details><summary>¿Hacen envíos?</summary><p>Hacemos envios dentro de Oaxaca de Juárez, contactanos para mayor información.</p></details><details><summary>¿Hacen pedidos personalizados?</summary><p>Si, realizamos pedidos personalizados, por favor contactanos para revisar tus necesitades.</p></details>'],
    contacto: ['Contáctanos', () => formulario('contacnto', 'Tu mensaje')],
};

function mostrar(){
    const [nombre, vista] = secciones [location.hash.slice(1)] || secciones.ayuda;
    titulo.textContent = nombre;
    document.title = `${nombre} | Caoba`;
    contenido.innerHTML = vista();
    const carrito = leer('carritoCaoba', {});
    document.getElementById('contador-carrito').textContent = Object.values(carrito).reduce((a, b) => a + b, 0);
}

contenido.addEventListener('click', (e) => {
    const {agregar, confirmar, salir} = e.target.dataset;
    if (agregar){
        const carrito = leer('carritoCaoba', {});
        carrito[agregar] = (carrito [agregar] || 0) + 1;
        guardar( 'carritoCaoba', carrito);
    } else if (confirmar){
        const usuario = leer('sesionCaoba', null);
        if (!usuario) { location.hash = 'perfil'; return;}
        const pedidos = leer ('pedidosCaoba', []);
        pedidos.push({ id: pedidos.length + 1, usuario: usuario.correo, total: Number(confirmar), fecha: new Date().toLocaleDateString('es-MX')});
        guardar('pedidosCaoba', pedidos);
        guardar('carritoCaoba', {});
    } else if (salir !== undefined){
        localStorage.removeItem('sesionCaoba');
    } else return;
    mostrar ();
});

contenido.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tipo = e.target.dataset.form;
    const datos = Object.fromEntries(new FormData(e.target));
    if( tipo === 'registr' || tipo === 'entregar'){
        const usuarios = leet('usuariosCaoba', []);
        const clave = await cifrar(datos.clave);
        let usuario = usuarios.find((u) => u.correo === datos.correo);
        if (tipo === 'registro'){
            if (usuario) return alert ('Ese correo ya está registrado.');
            usuario = {nombre: datos.nombre, correo: datos.correo, clave};
            guardar('usuarioCaoba', [...usuarios, usuario]);
        } else if (usuario?.clave !== clave){
            return alert('Correo o contraseña incorrectos.');
        }
        guardar('sesionCaoba', {nombre: usuario.nombre, correo: usuario.correo});
        mostrar();
    }else {
        guardar('mensajesCaoba', [...leer('mensajesCaoba', []), {tipo, ...datos}]);
        e.target.reset();
        alert('Mensaje guardado');
    }
});

window.addEventListener('hashchange', mostrar);

fetch('./data/productos.json')
    .then((r) => r.json())
    .then((datos) => {productos = datos; })
    .catch(console.error)
    .finally(mostrar);