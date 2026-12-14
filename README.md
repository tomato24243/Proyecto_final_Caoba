Caoba: Tienda en línea de muebles de madera
Proyecto Final de Diseño Web · HTML5, CSS3 y JavaScript
Introducción
Caoba es un sitio web de comercio electrónico para una tienda de muebles de madera. Permite consultar un catálogo con modelos 3D, buscar y filtrar productos, agregarlos a un carrito, registrarse, hacer pedidos de prueba y consultar su avance con un código de seguimiento. Incluye además un panel de administración para dar de alta, modificar y eliminar productos.
El sitio se desarrolló solo con HTML5, CSS3 y JavaScript, sin frameworks ni lenguajes de servidor. La información se conserva en el navegador mediante localStorage y se consulta un servicio web externo con Fetch API.

Objetivo general
Diseñar y desarrollar un sitio web interactivo y adaptable que integre estructura semántica en HTML5, estilos en CSS3 y funcionalidades en JavaScript (eventos, manipulación del DOM, formularios con validación, opciones CRUD, almacenamiento local y consumo de una API publica), aplicadas a una tienda virtual de muebles.

Descripción del sitio web y público objetivo
Propósito: Ofrecer un catálogo en línea de muebles de madera, donde el cliente puede ver cada pieza en 3D, comparar precios y organizar su compra.
Necesidad que atiende: Muchas tiendas de muebles locales no tienen un catálogo en línea. Caoba permite revisar los productos desde casa y consultar el estado de un pedido sin llamar a la tienda.
Lo que distingue: Los productos se muestran como modelos 3D que se pueden girar, y el administrador puede actualizar el catálogo desde el mismo sitio.
Público objetivo:
•	Personas adultas de entre 20 y 55 años que amueblan o renuevan su casa, un departamento o una oficina.
•	Negocios pequeños o grandes que buscan mobiliario para sus instalaciones como pueden ser cafeterías, restaurantes o mobiliario para recepción.
•	Usuarios acostumbrados a comprar en tiendas en línea como Mercado Libre, Amazon o Liverpool, que esperan buscar, filtros, carrito y seguimiento.
Análisis de sitios similares: Se revisaron Mercado Libre, Amazon México, Liverpool, OfficeDepot y Roblox
En general comparten: encabezado con buscador y acceso al carrito, menú de categorías, filtros laterales, catálogo en tarjetas y pie de página con enlaces de ayuda. De ellos se tomó esa organización; Caoba se diferencia por su identidad visual cálida en tonos de madera y por los modelos 3D.
Identidad visual:
•	Nombre: Caoba, por la madera.
•	Tipografías: Bebas Neue para títulos y Montserrat para el texto.
•	Paleta: Café Caoba #6E2A1F, Café Oscuro #4A1A13, Arena #F3E6D3, Fondo Gris Cálido #EEECEB, Naranja de Acción #D9730D y Verde #12803C para indicar envió gratis y avance.
•	Encabezado con logotipo, buscador y acceso a perfil y carrito, menú de acciones y pie de página con enlaces.
Mapa y estructura del sitio web
El sitio tiene dos archivos HTML principales. Index.html es la tienda, y pagina.html que es una plantilla única que cambia su contenido según el enlace (por ejemplo pagina.html#ofertas). Así se cuenta con más de 4 apartados reutilizando el mismo diseño.

Estructura de navegación:
•	Inicio
o	Detalle del producto, con recomendaciones
o	Carrito (ventana emergente)
•	Ofertas
•	Más vendidos
•	Nuevos ingresos
•	Pedidos y carrito actual
o	Estado del pedido (consulta por código de seguimiento)
•	Perfil (iniciar sesión y crear cuenta)
o	Administrar productos (solo administrador): estadísticas, pedidos y productos
•	Ayuda
o	Preguntas frecuentes
o	Métodos de pago
o	Contáctanos
•	Información de la empresa: ¿Quiénes somos?, Nuestra historia y Trabaja con Nosotros.
Estructura del archivo:
•	Index.html y pagina.html
•	Styles/styles.css y styles/pagina.css
•	Js/app.js, js/pagina.js y js/catalogo.js
•	Data/productos.json (cátalogo inicial)
•	Modelos/ (modelos 3D en formato gltf) e img/ (imágenes)
•	Styles /fonts/ (tipografías)
Funcionalidades implementadas
•	Catálogo de productos en tarjetas, con modelo 3D o imagen, precio en pesos y su equivalente aproximado en dólares.
•	Buscador (sin distinguir acentos ni mayúsculas), filtros por categoría y rango de precio, y ordenamiento por precio o más vendidos.
•	Carrito de compras con contador, ventana emergente, cambio de cantidades y total. Conserva su contenido al cargar.
•	Página de detalle de cada producto con su ficha, datos y productos recomendados (misma categoría y más vendidos).
•	Secciones de ofertas, más vendidos y nuevos ingresos, alimentadas por el mismo catálogo.
•	Registro e inicio de sesión de clientes de prueba.
•	Pedidos con código de seguimiento (por ejemplo CAO-XXXXXX), historial de pedidos y consulta su estado.
•	Panel de administración: estadísticas, cambio de estados de pedidos y alta, edición y baja de productos, incluyendo la carga de modelos 3D.
•	Formularios de contacto y de postulación.
•	Consulta de tipo de cambio mediante una API pública
Elementos HTML5 utilizados
•	Estructura: <!DOCTYPE html>, <html Lang = “es”>, head, meta charset, meta viewport, title y body.
•	Etiquetas semánticas: header, nav, main, section, article, aside y footer.
•	Contenidos: encabezados h1 a h4, párrafos, listas ordenadas y no ordenadas, enlaces, details y summary (preguntas frecuentes) y dialog (ventana del carrito).
•	Imágenes con atributo alt y carga diferida con loading = lazy.
•	Contenido multimedia 3D mediante el componente model-viewer y modelos en formato gltf.
•	Formularios: form, fieldset, legend, label, input (text, email, password, number, search, checkbox, file), select, textarea y button.
•	Atributos de accesibilidad como aria-label en navegaciones
Estilos y recursos CSS3
•	Hojas de estilo externas: styles.css (tienda) y pagina.css (plantilla de páginas).
•	Variables CSS (:root) para colores, tipografías y ancho máximo, lo que mantiene la consistencia visual.
•	Tipografías propias con @font-face: Bebas Neue y Montserrat.
•	Modelo de cajas con box-sizing: border-box, márgenes, rellenos, bordes y sombras.
•	Diseño con CSS Grid (catálogo, filtros, detalles del producto, estadísticas) y Flexbox (encabezado, menús, pie de página y selector de cantidad).
•	Selectores de clase, de id, de atributo y descendientes
•	Pseudoclases :hover, :focus-visible y selectores de atributo como [hidden].
•	Pseudoelemento: ::backdrop del cuadro de diálogo del carrito, ::before y ::after.
•	Transiciones: Elevaciones de tarjeta al pasar el cursor y barras de las estadísticas. Animaciones de aparición de titulo y de la línea de tiempo.
•	Diseño responsive con Media Queries en 1024px, 720px y 380px: filtros en una columna, rejilla de productos de una o dos columnas y botones de tamaño cómodo para el dedo.
Funciones desarrolladas con JavaScript
•	App.js controla la tienda: crea las tarjetas, aplica búsquedas, filtros y orden, administra el carrito y consulta el tipo de cambio.
•	Pagina.js controla la plantilla de páginas: navega por secciones, detalles del producto, perfil, pedidos, seguimiento y administración.
•	Catalogo.js decide si el catalogo se toma de localStorage (cambios del administrador) o productos.json
•	Conceptos de programación empleados: constantes y variables, tipos de datos (cadenas, números, booleanos, arreglos, objetos), operadores condicionales, ciclos (forEach, map, filter, reduco, do… while), funciones, funciones flecha, plantillas de texto y programación asíncrona con async y await.
•	Manejo de errores con try y catch
•	Generación del código de seguimiento con crypto.getRandomValues y cifrado de contraseñas con SHA-256 (crypto.subtle).
Eventos utilizados
•	Click: agregar productos, cambiar cantidades, abrir el carrito, abrir el detalle de un producto, eliminar productos y cerrar sesión.
•	Submit: búsqueda, filtros, registro, inicio de sesión, contacto, seguimiento del pedido y formulario de productos.
•	Input: ordenamiento del catálogo y cambio de estado de un pedido
•	Reset: limpieza de filtros.
•	Hashchange: cambio de sección en la plantilla de páginas
•	Eventos de carga: load de archivos con FileReader, y observadores de intersección para eliminar elementos al hacer scroll.
Manipulación del DOM
•	Creación de elementos con createElement y appendChild (tarjetas de productos y ventana del carrito)
•	Modificación del contenido con innerHTML, textContent e insertAdjacentHTML.
•	Eliminación de elementos con remove (avisos de error)
•	Cambios de clases con classList.add y classList.remove (campos inválidos y animaciones).
•	Mostrar y ocultar elementos con style.display y el atributo hidden (productos filtrados, mensaje de sin resultados).
•	Reordenamiento de tarjetas al cambiar el orden del catálogo.
•	Actualización del contador del carrito, del total y de las estadísticas sin recargar la página
Formularios y validaciones
Formularios del sitio: búsqueda, filtros, registro, inicio de sesión, contacto, postulaciones de empleo, seguimiento de pedido y alta o edición de productos.
Validación con HTML5: atributos required, type = email, type = number, con min y step, minlength, maxlength y accept en la carga de archivos.
Validaciones con JavaScript: 
•	Nombre: solo letras de 2 a 40 caracteres.
•	Correo: expresión regular para el formato nombre@dominio.net
•	Contraseña: mínimo 6 caracteres, con mayúscula, minúscula y número.
•	Mensajes: mínimo 10 caracteres.
•	Producto: nombre de al menos 3 caracteres, precio mayor que 0 y número de vendidos entero.
•	Archivos: tamaño máximo de 1MB y tipo gltf, glb o imagen.
•	Correo ya registrado y credenciales incorrectas.
Mensajes: los errores se muestran junto al campo, con borde rojo, y desaparecen al corregirlo. Los mensajes de confirmación (pedido registrado con su código, mensaje guardado) aparecen dentro de la página.

Operaciones crud
•	Create: el administrador agrega productos nuevos desde un formulario, con modelos 3D o imagen. Los nuevos clientes crean cuentas, pedidos y mensajes.
•	Read: el catálogo, el detalle, las secciones de ofertas, más vendidos y nuevos, el historial de pedidos y las estadísticas.
•	Update: el administrador edita nombre, descripción, categoría, precio y etiquetas de un producto, y cambia el estado de los pedidos. El cliente cambia las cantidades del carrito.
•	Delete: el administrador elimina productos, y el cliente quita productos del carrito.
Todas las operaciones se reflejan de inmediato en lo que ve el usuario. Un producto editado o eliminado cambia en el catálogo, y un pedido actualizado cambia en el seguimiento y en las estadísticas.
Almacenamiento con localstorage
Los datos se guardan como texto JSON y se leen al abrir el sitio, por lo que se conservan al cerrar y volver a abrir el navegador.
•	productosCaoba: catálogo modificado por el administrador. Si no existe, se usa data/productos.json
•	carritoCaoba: productos y cantidades del carrito.
•	usuariosCaoba: cuentas registradas (la contraseña se guarda cifrada con SHA-256)
•	sesionCaoba: pedidos con código, productos, total, fecha y estado.
•	mensajeCaoba: mensajes de contacto y postulaciones.
•	tasaUSD: último tipo de cambio obtenido, usado si la consulta falla.
Los modelos e imágenes que sube el administrador se convierten a texto y se guardan dentro del catálogo, con un límite de 1MB por archivo por el tamaño del almacenamiento.
Limitación: localStorage es propio de cada navegador, por	 lo que los datos de un usuario no los ve otro. Es suficiente para el alcance del proyecto, pero una tienda real necesitaría un servidor y una base de datos real.
API UTILIZADA Y CONSULTAS CON FETCH API
Se usa la API pública gratuita Frankfurter, que entrega tipos de cambio de referencia y no requieren clave.
•	Dirección consultada:
o	https://api.frankfurter.dev/v2/rate/mxn/usd
•	Se pide el valor de un peso mexicano en dólares. La respuesta JSON incluye el campo rate.
•	La consulta se hace con fetch() dentro de una función async, se procesa con respuesta.json() y el valor se multiplica por el precio de cada producto.
•	El resultado se muestra en cada tarjeta como un precio aproximado en dólares, junto con una nota que indica el tipo de cambio utilizado.
•	Manejo de errores: la consulta está dentro de un bloque try y catch. Si falla, se usa el último valor guardado en localStorage y se muestra un aviso en pantalla. Si no hay ningún valor guardado, los precios se muestran solo en pesos y también se informa al usuario.
