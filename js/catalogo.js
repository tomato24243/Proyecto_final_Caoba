const clave_catalogo = 'productosCaoba';

async function obtenerProductos(){
    try{
        const guardado = JSON.parse(localStorage.getItem(clave_catalogo));
        if(Array.isArray(guardado)) return guardado;
    }catch{}
    const respuesta = await fetch('../data/productos.json');
    if(!respuesta.ok) throw new Error('Archivo no encontrado, ERROR');
    return respuesta.json();
}

function guardarCatalogo(lista){
    localStorage.setItem(clave_catalogo, json.stringify(lista));
}