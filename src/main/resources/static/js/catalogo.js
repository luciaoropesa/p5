const API_BASE_POR_DEFECTO = "http://localhost:8080";
const estadoApi = document.getElementById("estadoApi");
const btnCargarStock = document.getElementById("btnCargarStock");
const filasCatalogo = Array.from(document.querySelectorAll(".catalogo-tabla tbody tr"));

// Lee la URL base escrita por el usuario y quita una posible barra final.
function getBaseUrl() {
    const inputBase = document.getElementById("baseUrl");
    const base = inputBase?.value?.trim() || API_BASE_POR_DEFECTO;
    return base.replace(/\/$/, "");
}

// Recupera el valor de Authorization (Basic/Bearer) para cada peticion.
function getCredenciales() {
    return document.getElementById("credenciales")?.value?.trim() || "";
}

// Construye cabeceras comunes. Authorization es opcional.
function crearHeaders(conJson = false) {
    const credenciales = getCredenciales();
    const headers = {};

    if (credenciales) {
        headers.Authorization = credenciales;
    }

    if (conJson) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

// Muestra mensajes de estado y aplica estilo de error cuando corresponda.
function mostrarEstado(mensaje, esError = false) {
    if (estadoApi) {
        estadoApi.textContent = mensaje;
        estadoApi.classList.toggle("mensaje-error", esError);
    }
}

function mostrarError(error, prefijo = "Error") {
    mostrarEstado(`${prefijo}: ${error.message}`, true);
}

// Parsea respuestas JSON/texto y centraliza el manejo de errores HTTP.
async function procesarRespuesta(response) {
    const texto = await response.text();

    let datos;
    try {
        datos = texto ? JSON.parse(texto) : null;
    } catch {
        datos = texto;
    }

    if (!response.ok) {
        const mensaje = typeof datos === "object" && datos !== null
            ? JSON.stringify(datos)
            : texto || `HTTP ${response.status}`;
        throw new Error(mensaje);
    }

    return datos;
}

// Crea o actualiza la línea de carrito vinculada a la fila del catálogo.
async function guardarCarrito(producto, unidadesTotales) {
    const payload = {
        idCarrito: producto.idCarrito,
        idArticulo: producto.idArticulo,
        descripcion: producto.descripcion,
        unidades: unidadesTotales,
        precioFinal: Number((producto.precio * unidadesTotales).toFixed(2))
    };

    const postResponse = await fetch(`${getBaseUrl()}/api/carrito`, {
        method: "POST",
        headers: crearHeaders(true),
        body: JSON.stringify(payload)
    });

    return procesarRespuesta(postResponse);
}

// Extrae de una fila su configuración de producto para reutilizar lógica de API.
function extraerProducto(fila) {
    return {
        idCarrito: Number(fila.dataset.idCarrito),
        idArticulo: Number(fila.dataset.idArticulo),
        descripcion: fila.dataset.descripcion || fila.querySelector("th")?.textContent?.trim() || "",
        precio: Number(fila.dataset.precio)
    };
}

// Actualiza visualmente las unidades en la columna de carrito.
function pintarUnidadesEnFila(fila, unidades) {
    const celdaStock = fila.querySelector(".stock");
    celdaStock.textContent = String(unidades);
}

// Inserta controles de compra por fila para modificar el carrito desde el catálogo.
function insertarControlesFila() {
    for (const fila of filasCatalogo) {
        const celdaImagen = fila.children[4];
        const contenedor = document.createElement("div");
        contenedor.className = "acciones-carrito";

        const inputCantidad = document.createElement("input");
        inputCantidad.type = "number";
        inputCantidad.min = "1";
        inputCantidad.max = "5";
        inputCantidad.value = "1";
        inputCantidad.className = "cantidad-api";

        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Añadir";

        boton.addEventListener("click", async () => {
            const cantidad = Number(inputCantidad.value);
            if (!Number.isFinite(cantidad) || cantidad < 1) {
                mostrarEstado("La cantidad debe ser mayor o igual que 1.", true);
                return;
            }

            const producto = extraerProducto(fila);

            try {
                const unidadesActuales = Number(fila.querySelector(".stock")?.textContent) || 0;
                const nuevasUnidades = unidadesActuales + cantidad;
                const actualizado = await guardarCarrito(producto, nuevasUnidades);

                pintarUnidadesEnFila(fila, actualizado.unidades || nuevasUnidades);
                mostrarEstado(`Producto ${producto.descripcion} actualizado en carrito (id ${producto.idCarrito}).`);
            } catch (error) {
                mostrarError(error, `No se pudo actualizar ${producto.descripcion}`);
            }
        });

        contenedor.appendChild(inputCantidad);
        contenedor.appendChild(boton);
        celdaImagen.appendChild(contenedor);
    }
}

// Recorre todas las filas y trae el estado actual guardado en API para cada producto.
async function cargarStockDesdeApi() {
    try {
        mostrarEstado("Sincronizando catálogo con la API...");

        for (const fila of filasCatalogo) {
            const producto = extraerProducto(fila);
            const unidades = Number(fila.querySelector(".stock")?.textContent) || 0;
            await guardarCarrito(producto, unidades);
            pintarUnidadesEnFila(fila, unidades);
        }

        mostrarEstado("Catálogo sincronizado con la API sin errores de lectura.");
    } catch (error) {
        mostrarError(error, "Error al consultar la API");
    }
}

// Dispara la carga del stock al pulsar el boton del panel de API.
if (btnCargarStock) {
    btnCargarStock.addEventListener("click", cargarStockDesdeApi);
}

// Si no hay panel de API, sincroniza automáticamente al entrar en la página.
cargarStockDesdeApi().catch(() => {
    // Si falla la sincronización inicial, el usuario aún puede añadir unidades manualmente.
});
insertarControlesFila();
