const titulo = document.getElementById('titulo');
const contenido = document.getElementById('contenido');
const pesos = new Intl.NumberFormat('es-MX', {style: 'currency', currency: 'MXN'});

let productos = [];
const admin_correo = 'admin@caoba.com';
const categorias = ['escritorios', 'sillas', 'mesas', 'libreros', 'bancas'];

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

function formProductos(p = {}){
    const marca = (v) => (v ? 'checked' : '');
    const opciones = categorias.map((c) => `<option value = "${c}" ${p.categoria === c ? 'selected' : ''})>${c}</option>`).join('');
    return `
        <form data-form = "producto" data-id="${p.id ?? ''}">
            <h2>${p.id ? p.nombre : 'Nuevo producto'}</h2>
            <input name = "nombre" placeholder = "Nombre" value="${p.nombre ?? ''}" required>
            <textarea name="descripcion" rows="2" placeholder="Descripcion"> ${p.nombre ?? ''}" required>
            <select name = "categoria">${opciones}</select>
            <input name = "precio" type = "number" min = "0" step = "0.01" placeholder="Precio" value="${p.precio ?? ''}" required>
            <input name = "vendidos" type = "number"  min = "0" placeholder = "Vendidos" value = "${p.vendidos ?? 0}">
            <label><input type = "checkbox" name = "envioGratis" ${marca(p.envioGratis)}>Envio Gratis</label>
            <label><input type = "checkbox" name = "oferta"  ${marca(p.oferta)}> En oferta</label>
            <label><input type = "checkbox" name = "nuevo" ${marca(p.nuevo)}>Nuevo ingreso</label>
            <label>Modelo 3D (.gtlf / .glb) o imagen <input type = "file" name = "archivo" accept = ".gltf, .glb, image/*"></label>
            <button>${p.id ? 'Guardar cambios' : 'Agregar producto'}</button>
            ${p.id ? `<button type = "button" data-eliminar = "${p.id}">Eliminar</button>` : ''}
        </form>`;
}

function vistaAdmin(){
    const usuario = leer('sesionCaoba', null);
    if(usuario?.correo !== admin_correo){
        return '<p>Solo un administrador puede entrar aquí. Inicie sesión desde <a href = "#perfil">Perfil</a>.</p>';
    }
    return `
        <p>Hay ${productos.length} productos. Los cambios se guardan por medio de un localStorage.</p>
        <button type = "button" data-restaurar>Restaurar cátalogo original</button>
        ${formProductos()}
        ${productos.map((p) => formProductos(p)).join('')}`;
}

const leerArchivo = (archivo) => new Promise((ok, fallo) =>{
    const lector = new FileReader();
    lector.onload = () => ok(lector.result); //El archivo que se convirtio en texto es un data URL
    lector.onerror = () => fallo(lector.error);
    lector.readAsDataURL(archivo);
})

async function guardarProducto(form){
    const f = new FormData(form);
    const id = Number(form.dataset.id) || null;
    const anterior = productos.find((p) => p.id === id) || {};
    const p = {
        ...anterior,
        id : id ?? Math.max(0, ...productos.map((x) => x.id)) + 1,
        nombre: f.get('nombre').trim(),
        descripcion: f.get('descripcion').trim(),
        categoria: f.get('categoria'),
        precio: Number(f.get('precio')),
        vendidos: Number(f.get('vendido')) || 0,
        envioGratis: f.get('envioGratis'),
        oferta: f.get('oferta'),
        nuevo: f.get('nuevo'),
    };
    const archivo = f.get('archivo');
    if ( archivo && archivo.size){
        if(archivo.size >1024 * 1024) return alert('Archivo demasiado grande, solo se aceptan de 1MB para abajo');
        if(/\.(gltf|glb)$/i.test(archivo.name)) { p.modelo = datos; delete p.imagen;}
        else { p.imagen = datos; delete p.modelo;}
    }
    if (!p.modelo && !p.imagen) return alert('Sube un modelo 3D (en archivo gtlf / glb) o una imagen');

    const lista = id ? productos.map((x) => (x.id === x.id ? p : x)) : [...productos, p];
    
    try{ guardarCatalogo(lista); }
    catch { return alert('Ya no hay más espacio, elimina productos o pon un archivo más ligero');}

    productos = lista;
    mostrar();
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

fetch('../data/productos.json')
    .then((r) => r.json())
    .then((datos) => {
        productos = datos.map((p) => ({
            ...p,
            modelo: p.modelo ? `../${p.modelo.replace(/^\.?\//, '')}` : p.modelo,
            imagen: p.imagen ? `../${p.imagen.replace(/^\.?\//, '')}` : p.imagen
        }));
    })
    .catch(console.error)
    .finally(mostrar);