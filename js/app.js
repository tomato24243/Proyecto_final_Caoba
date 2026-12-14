const contenedor = document.getElementById('contenedor-productos');
const formBusqueda = document.getElementById('form-busqueda');
const campoBusqueda = document.getElementById('busqueda');
const formFiltros = document.getElementById('form-filtros');
const selectOrden = document.getElementById('orden');
const sinResultados = document.getElementById('sin-resultados');
const contador = document.getElementById('contador-carrito');
const pesos = new Intl.NumberFormat("es-MX", {style: 'currency', currency: 'MXN'});


let productos = [];
const tarjetas = new Map(); // es el id para la tarjeta de cada producto super importante
let carrito = leerCarrito(); // es para la cantidad de productos en el carrito

function crearTarjeta(p) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'producto';

    tarjeta.innerHTML = `
        ${p.modelo
            ?  `<model-viewer src="${p.modelo}" alt="${p.nombre}" camera-controls auto-rotate loading="lazy"></model-viewer> `
            :  `<img src="${p.imagen}" alt="${p.nombre}" loading = "lazy"> `
        }
        <div class="producto-info">
            <h2 class="producto-titulo">${p.nombre}</h2>
            <p class="producto-descripcion">${p.descripcion}</p>
            <p class="producto-precio">${pesos.format(p.precio)}</p>
            <p class="producto-usd"></p>
            ${p.envioGratis ? '<p class="producto-envio">Envio gratis</p>' : ''}
            <div class="control-carrito"></div>
        </div> `;

    tarjeta.querySelector('.control-carrito').addEventListener('click', (e) => {
        const boton = e.target.closest('button');
        if(boton) cambiarCantidad(p.id, Number(boton.dataset.cambio));
    });

    const PAGINA = './html/pagina.html'
    tarjeta.dataset.id = p.id;
    tarjeta.querySelector('.producto-info').addEventListener('click', (e) =>{
        if(e.target.closest('button, a, .control-carrito')) return;
        location.href = `${PAGINA}#producto-${p.id}`;
    });

    return tarjeta;
}

function pintarControl(p){
    const control = tarjetas.get(p.id).querySelector('.control-carrito');
    const cantidad = carrito[p.id] || 0;

    control.innerHTML = cantidad === 0
        ? `<button type = "button" data-cambio = "1">Agregar</button>`
        : `<div class="selector">
            <span>Agregar</span>
            <button type="button" data-cambio = "-1">-</button>
            <strong>${cantidad}</strong>
            <button type="button" data-cambio = "1">+</button>
        </div>`;
}

const limpiar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); 
//Quitamos todo lo especial y mayusculas pa comparar el texto

const dolares = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
let tasaUSD = null;

async function cargarTasa(){
    try{
        const respuesta = await fetch ('https://api.frankfurter.dev/v2/rate/mxn/usd');
        if(!respuesta.ok) throw new Error('Repuesta' + respuesta.status);
        const datos = await respuesta.json();
        tasaUSD = datos.rate;
        avisoTasa(`Precios en dolares calculados con el tipo de cambio de Frankfurter: 1 MXN = ${tasaUSD.toFixed(4)} USD.`);
        localStorage.setItem('tasaUSD', JSON.stringify(tasaUSD)); //Uso de una API ᓚᘏᗢ
    }catch(error){
        console.error(error);
        tasaUSD = JSON.parse(localStorage.getItem('tasaUSD'));
        avisoTasa(tasaUSD
            ? 'No se pudo actualizar el tipo de cambio. Se muestra el ultimo valor guardado.'
            : 'No se pudo consultar el tipo de cambio. Los precios se muestran solo en pesos'
        );
    }
    pintarDolares();
}

function pintarDolares(){
    if(!tasaUSD) return;
    productos.forEach((p) => {
        tarjetas.get(p.id).querySelector('.producto-usd').textContent = 
            ` ≈ ${dolares.format(p.precio * tasaUSD)} USD`;
    })
}

function avisoTasa(texto){
    let nota = document.getElementById('aviso-tasa');
    if(!nota){
        nota = document.createElement('p');
        nota.id = 'aviso-tasa';
        nota.className = 'aviso-tasa';
        document.querySelector('.catalogo-header').after(nota);
    }

    nota.textContent = texto;
}

function actualizarCatalogo(){
    const texto = limpiar(campoBusqueda.value.trim());
    const categorias = [...formFiltros.querySelectorAll('[name = "categoria"]:checked')].map((c) => c.value);
    const minimo = Number(document.getElementById('precio-min').value) || 0;
    const maximo = Number(document.getElementById('precio-max').value) || Infinity;

    const orden = {
        'precio-asc': (a, b) => a.precio - b.precio,
        'precio-desc': (a, b) => b.precio - a.precio,
        'vendidos': (a, b) => (b.vendidos || 0) - (a.vendidos || 0),
    }[selectOrden.value];

    const lista = orden ? [...productos].sort(orden) : productos;

    let visibles = 0;
    lista.forEach((p) => {
        const coincide = 
        limpiar(`${p.nombre} ${p.descripcion}`).includes(texto) &&
        (categorias.length === 0 || categorias.includes(p.categoria)) &&
        p.precio >= minimo && p.precio <= maximo;

        const tarjeta = tarjetas.get(p.id);
        tarjeta.style.display = coincide ? '' : 'none';
        contenedor.appendChild(tarjeta);
        if(coincide ) visibles ++;

    });
    sinResultados.hidden = visibles > 0;

}

formBusqueda.addEventListener('submit', (e) => {
    e.preventDefault();
    actualizarCatalogo();
});

campoBusqueda.addEventListener('input', actualizarCatalogo);

formFiltros.addEventListener('submit', (e) => {
    e.preventDefault();
    actualizarCatalogo();
});

formFiltros.addEventListener('reset', () => setTimeout(actualizarCatalogo));

selectOrden.addEventListener('change', actualizarCatalogo);

const ventana = document.createElement('dialog');
ventana.className = 'ventana-carrito';
document.body.appendChild(ventana);

function leerCarrito(){
    try { return JSON.parse(localStorage.getItem('carritoCaoba')) || {};}
    catch {return {};}
}

function cambiarCantidad(id, cambio){
    carrito[id] = (carrito[id] || 0) + cambio;
    if (carrito[id] <= 0)  delete carrito [id];
    localStorage.setItem('carritoCaoba', JSON.stringify(carrito)); //Uso del localStorage ᓚᘏᗢ
    dibujarCarrito();
}

function dibujarCarrito(){
    const elegidos = productos.filter((p) => carrito[p.id]);
    const total = elegidos.reduce((suma, p) => suma + p.precio * carrito[p.id], 0);
    contador.textContent = elegidos.reduce((suma, p) => suma + carrito[p.id], 0);

    const filas = elegidos.map((p) => `
    <li>
        <span> ${p.nombre}<br><small>${pesos.format(p.precio)}</small></span>
        <span>
            <button type="button" data-id="${p.id}" data-cambio = "-1" aria-label = "Quitar uno">-</button>
            ${carrito[p.id]}
            <button type="button" data-id="${p.id}" data-cambio = "1" aria-label="Agregar uno">+</button>
        </span>
    </li>`).join('');

    ventana.innerHTML = `
    <h2>Tu carrito</h2>
    ${elegidos.length ? `<ul>${filas}</ul>` : '<p>Tu carrito está vacío</p>'}
    <p><strong>Total: ${pesos.format(total)}</strong></p>
    <button type="button" data-cerrar>Cerrar</button>`;

    productos.forEach(pintarControl);
}

ventana.addEventListener('click', (e) => {
    const boton = e.target.closest('button');
    if(!boton) return;
    if('cerrar' in boton.dataset) ventana.close();
    else cambiarCantidad(Number(boton.dataset.id), Number(boton.dataset.cambio));
});

document.getElementById('enlace-carrito').addEventListener('click', (e) =>{
    e.preventDefault();
    ventana.showModal();
})

async function cargarProductos() {
    try {
        productos = await obtenerProductos();
        contenedor.innerHTML = '';
        productos.forEach((p) => tarjetas.set(p.id, crearTarjeta(p)));
        campoBusqueda.value = new URLSearchParams(location.search).get('q') || '';
        actualizarCatalogo();
        dibujarCarrito();
        cargarTasa();
    } catch (error){
        console.error(error);
        contenedor.textContent = 'No se pudo cargar los productos.'
    }
}

cargarProductos();