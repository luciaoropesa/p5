const API_BASE_POR_DEFECTO = "http://localhost:8080";

const precios = {
    "funkipop-spiderman": 15.99,
    "funkipop-carl": 15.99,
    "funkipop-woody-buzz": 33.99,
    "funkipop-darth-vader": 15.99,
    "funkipop-freddy": 15.99
};

// Mapea cada producto con su recurso en el API REST del carrito.
const productoToCarrito = {
    "funkipop-spiderman": { idCarrito: 1, idArticulo: 101, descripcion: "Spiderman" },
    "funkipop-carl": { idCarrito: 2, idArticulo: 102, descripcion: "Carl Fredicksen" },
    "funkipop-woody-buzz": { idCarrito: 3, idArticulo: 103, descripcion: "Woody and Buzz" },
    "funkipop-darth-vader": { idCarrito: 4, idArticulo: 104, descripcion: "Darth Vader" },
    "funkipop-freddy": { idCarrito: 5, idArticulo: 105, descripcion: "Freddy Fazbear" }
};

const formPedido = document.getElementById("formPedido");
const productoSelect = document.getElementById("producto");
const cantidadInput = document.getElementById("cantidad");
const totalInput = document.getElementById("total");
const estadoPedido = document.getElementById("estadoPedido");

// Lee la URL base y normaliza para evitar dobles barras en endpoints.
function getBaseUrl() {
    const inputBase = document.getElementById("baseUrl");
    const base = inputBase?.value?.trim() || API_BASE_POR_DEFECTO;
    return base.replace(/\/$/, "");
}

// Recupera credenciales para la cabecera Authorization.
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

// Mensajeria de estado del envio, diferenciando errores visualmente.
function mostrarEstado(mensaje, esError = false) {
    estadoPedido.textContent = mensaje;
    estadoPedido.classList.toggle("mensaje-error", esError);
}

function mostrarError(error, prefijo = "Error") {
    mostrarEstado(`${prefijo}: ${error.message}`, true);
}

// Recalcula el total estimado en cliente para mejorar UX.
function actualizarTotal() {
    const precio = precios[productoSelect.value] || 0;
    const cantidad = Number(cantidadInput.value) || 0;
    const total = precio * cantidad;

    totalInput.value = `${total.toFixed(2).replace(".", ",")} €`;
}

// Gestion uniforme de respuestas: parseo y errores HTTP legibles.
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

function claveUnidades(idCarrito) {
    return `carrito-unidades-${idCarrito}`;
}

function leerUnidadesLocales(idCarrito) {
    const valor = Number(localStorage.getItem(claveUnidades(idCarrito)));
    return Number.isFinite(valor) && valor >= 0 ? valor : 0;
}

function guardarUnidadesLocales(idCarrito, unidades) {
    localStorage.setItem(claveUnidades(idCarrito), String(unidades));
}

// Crea/actualiza la línea del carrito asociada al producto seleccionado.
async function registrarPedidoEnApi() {
    const producto = productoSelect.value;
    const config = productoToCarrito[producto];
    if (!config) {
        throw new Error("Selecciona un producto válido.");
    }

    const cantidad = Number(cantidadInput.value);
    if (!Number.isFinite(cantidad) || cantidad < 1) {
        throw new Error("La cantidad debe ser un número mayor o igual que 1.");
    }

    const precioUnitario = precios[producto] || 0;
    const unidadesTotales = leerUnidadesLocales(config.idCarrito) + cantidad;

    const payload = {
        idCarrito: config.idCarrito,
        idArticulo: config.idArticulo,
        descripcion: config.descripcion,
        unidades: unidadesTotales,
        precioFinal: Number((precioUnitario * unidadesTotales).toFixed(2))
    };

    const postResponse = await fetch(`${getBaseUrl()}/api/carrito`, {
        method: "POST",
        headers: crearHeaders(true),
        body: JSON.stringify(payload)
    });

    const actualizado = await procesarRespuesta(postResponse);
    guardarUnidadesLocales(config.idCarrito, actualizado?.unidades ?? unidadesTotales);
    return actualizado;
}

// Envio principal del formulario con feedback al usuario.
formPedido.addEventListener("submit", async function (event) {
    event.preventDefault();

    try {
        mostrarEstado("Enviando pedido a la API...");
        const carritoActualizado = await registrarPedidoEnApi();
        mostrarEstado(`Pedido registrado correctamente. Unidades actuales en API: ${carritoActualizado?.unidades ?? "desconocidas"}.`);
        formPedido.reset();
        cantidadInput.value = "1";
        actualizarTotal();
    } catch (error) {
        mostrarError(error, "Error al registrar pedido");
    }
});

// Eventos de UI para mantener el total actualizado en vivo.
productoSelect.addEventListener("change", actualizarTotal);
cantidadInput.addEventListener("input", actualizarTotal);
actualizarTotal();
