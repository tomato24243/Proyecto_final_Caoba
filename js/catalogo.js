
const CLAVE_CATALOGO = 'productosCaoba';

//En caso de que se hayan relizado cambios se usa la lista en LocalStorage, en otro caso, se usa el json :D

async function obtenerProductos ( base = ''){
    try{
        const guardado = JSON.parse(localStorage.getItem(CLAVE_CATALOGO));
        if(Array.isArray(guardado)) return guardado;
    }catch{
        //En caso de que algo salga mal, se usa el json yeii
    }
    const respuesta = await fetch(base + 'data/productos.json')
    if(!respuesta.ok) throw new Error ('Archivo no encontrado');
    return respuesta.json();
}

//Pa saber si el almacenamiento ya se lleno 
function guardarCatalogo(lista){
    localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(lista));
}