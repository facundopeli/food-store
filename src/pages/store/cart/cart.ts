import { obtenerCarrito, calcularSubtotal, actualizarCantidad, eliminarDelCarrito, vaciarCarrito, actualizarBadge } from "../../../utils/cart";
import { ENVIO } from "../../../utils/config";
import { getPedidos } from "../../../utils/api";
import { obtenerSesion } from "../../../utils/auth";
import { obtenerPedidosLocales, agregarPedidoLocal } from "../../../utils/pedidos";
import type { IPedido, FormaPago } from "../../../types/pedido";

const contenedorCarrito = document.getElementById("contenedor-carrito") as HTMLElement;
const carritoVacio = document.getElementById("carrito-vacio") as HTMLElement;
const carritoContenido = document.getElementById("carrito-contenido") as HTMLElement;
const resumenSubtotal = document.getElementById("resumen-subtotal") as HTMLElement;
const resumenEnvio = document.getElementById("resumen-envio") as HTMLElement;
const resumenTotal = document.getElementById("resumen-total") as HTMLElement;
const btnVaciar = document.getElementById("btn-vaciar") as HTMLButtonElement;
const modalCheckout = document.getElementById("modal-checkout") as HTMLDialogElement;
const formCheckout = document.getElementById("form-checkout") as HTMLFormElement;
const inputTelefono = document.getElementById("telefono") as HTMLInputElement;
const inputFormaPago = document.getElementById("forma-pago") as HTMLSelectElement;
const checkoutTotal = document.getElementById("checkout-total") as HTMLElement;
const mensajeCheckout = document.getElementById("mensaje-checkout") as HTMLElement;
const btnCheckout = document.getElementById("btn-checkout") as HTMLButtonElement;
const btnCancelarCheckout = document.getElementById("btn-cancelar-checkout") as HTMLButtonElement;
const FORMATO_TELEFONO = /^\d{10}$/;

//Funciones
function renderCarrito(): void {
    const items = obtenerCarrito();

    actualizarBadge();
    if (items.length === 0) {
        carritoVacio.hidden = false;
        carritoContenido.hidden = true;
        return;
    }

    carritoVacio.hidden = true;
    carritoContenido.hidden = false;

    contenedorCarrito.innerHTML = "";

    items.forEach((item) => {
        const article = document.createElement("article");
        article.classList.add("item-carrito");
        article.innerHTML = `
            <img src="${item.producto.imagen}" alt="${item.producto.nombre}">
            <div>
                <h3>${item.producto.nombre}</h3>
                <p>$${item.producto.precio} c/u</p>
            </div>
            <div class="selector-cantidad">
                <button type="button" class="btn-restar">−</button>
                <span>${item.cantidad}</span>
                <button type="button" class="btn-sumar">+</button>
            </div>
            <p class="precio">$${item.producto.precio * item.cantidad}</p>
            <button type="button" class="btn-eliminar btn-secundario">Eliminar</button> 
        `;

        article.querySelector(".btn-sumar")?.addEventListener("click", () => {
            if (item.cantidad < item.producto.stock) {
                actualizarCantidad(item.producto.id, item.cantidad + 1);
                renderCarrito();
            }
        });
        article.querySelector(".btn-restar")?.addEventListener("click", () => {
            if (item.cantidad > 1) {
                actualizarCantidad(item.producto.id, item.cantidad - 1);
                renderCarrito();
            }
        });
        article.querySelector(".btn-eliminar")?.addEventListener("click", () => {
            eliminarDelCarrito(item.producto.id);
            renderCarrito();
        });
        contenedorCarrito.appendChild(article);
    });
    const subtotal = calcularSubtotal(items);
    resumenSubtotal.textContent = String(subtotal);
    resumenEnvio.textContent = String(ENVIO);
    resumenTotal.textContent = String(subtotal + ENVIO);
}

function mostrarErrorCheckout(mensaje: string): void {
    mensajeCheckout.textContent = mensaje;
    mensajeCheckout.className = "mensaje-error";
    mensajeCheckout.hidden = false;
}

//Listeners
btnVaciar.addEventListener("click", () => {
    vaciarCarrito();
    renderCarrito();
});

btnCheckout.addEventListener("click", () => {
    formCheckout.reset();
    mensajeCheckout.hidden = true;
    const subtotal = calcularSubtotal(obtenerCarrito());
    checkoutTotal.textContent = String(subtotal + ENVIO);
    modalCheckout.showModal();
});

btnCancelarCheckout.addEventListener("click", () => {
    modalCheckout.close();
});

formCheckout.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensajeCheckout.hidden = true;

    const telefono = inputTelefono.value.trim();
    const formaPago = inputFormaPago.value;

    if (telefono === "") {
        mostrarErrorCheckout("Por favor, ingrese un número de teléfono.");
        return;
    }

    if (!FORMATO_TELEFONO.test(telefono)) {
        mostrarErrorCheckout("El número de teléfono debe tener 10 dígitos.");
        return;
    }

    if (formaPago === "") {
        mostrarErrorCheckout("Por favor, seleccione una forma de pago.");
        return;
    }

    const sesion = obtenerSesion();

    if (!sesion) {
        window.location.href = "/src/pages/auth/login/login.html";
        return;
    }

    try {
        const items = obtenerCarrito();

        if (items.length === 0) {
            mostrarErrorCheckout("El carrito está vacío.");
            return;
        }

        const pedidosJson = await getPedidos();
        const todos = [...pedidosJson, ...obtenerPedidosLocales()];
        const nuevoId = Math.max(...todos.map((p) => p.id)) + 1;

        const pedido: IPedido = {
            id: nuevoId,
            fecha: new Date().toISOString().slice(0, 10),
            estado: "PENDIENTE",
            formaPago: formaPago as FormaPago,
            idUsuario: sesion.id,
            telefono: telefono,
            total: calcularSubtotal(items) + ENVIO,
            detalles: items.map((item) => ({
                idProducto: item.producto.id,
                cantidad: item.cantidad,
                subtotal: item.producto.precio * item.cantidad
            })),
        };
        agregarPedidoLocal(pedido);
        vaciarCarrito();

        mensajeCheckout.textContent = "¡Pedido confirmado!";
        mensajeCheckout.className = "mensaje";
        mensajeCheckout.hidden = false;

        setTimeout(() => {
            window.location.href = "/src/pages/client/orders/orders.html";
        }, 1500);

    } catch (error) {
        mostrarErrorCheckout("No se pudo confirmar el pedido. Intentá de nuevo.");
        console.error(error);
    }
}
);

renderCarrito();