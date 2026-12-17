import { getProductoPorId } from "../../../utils/api";
import type { IProducto } from "../../../types/producto";
import { agregarAlCarrito, actualizarBadge } from "../../../utils/cart";

const seccionDetalle = document.getElementById("detalle-producto") as HTMLElement;
const seccionNoEncontrado = document.getElementById("detalle-no-encontrado") as HTMLElement;
const detalleImagen = document.getElementById("detalle-imagen") as HTMLImageElement;
const detalleNombre = document.getElementById("detalle-nombre") as HTMLElement;
const detalleDescripcion = document.getElementById("detalle-descripcion") as HTMLElement;
const detallePrecio = document.getElementById("detalle-precio") as HTMLElement;
const detalleStock = document.getElementById("detalle-stock") as HTMLElement;
const inputCantidad = document.getElementById("cantidad") as HTMLInputElement;
const detalleBadge = document.getElementById("detalle-badge") as HTMLElement;
const btnMenos = document.getElementById("btn-menos") as HTMLButtonElement;
const btnMas = document.getElementById("btn-mas") as HTMLButtonElement;
const btnAgregar = document.getElementById("btn-agregar") as HTMLButtonElement;
const mensajeCarrito = document.getElementById("mensaje-detalle") as HTMLElement;

let producto: IProducto | undefined;

function mostrarNoEncontrado(): void {
    seccionDetalle.hidden = true;
    seccionNoEncontrado.hidden = false;
}

function setCantidad(valor: number): void {
    if (!producto) {
        return;
    }
    if (Number.isNaN(valor)) {
        valor = 1;
    }

    const cantidad = Math.max(1, Math.min(valor, producto.stock));
    inputCantidad.value = String(cantidad);
}

async function iniciar(): Promise<void> {

    const parametro = new URLSearchParams(window.location.search).get("id");

    try{
        producto = await getProductoPorId(Number(parametro));
        if(!producto || producto.eliminado){
            mostrarNoEncontrado();
            return;
        }
        detalleImagen.src = producto.imagen;
        detalleImagen.alt = producto.nombre;
        detalleNombre.textContent = producto.nombre;
        detalleDescripcion.textContent = producto.descripcion;
        detallePrecio.textContent = String(producto.precio);
        detalleStock.textContent = String(producto.stock);
        inputCantidad.value = "1";
        
        let claseBadge = "";
        let textoBadge = "";

        if (!producto.disponible) {
            claseBadge = "badge badge-no-disponible";
            textoBadge = "No disponible";
        } else if (producto.stock === 0) {
            claseBadge = "badge badge-sin-stock";
            textoBadge = "Sin stock";
        } else {
            claseBadge = "badge badge-disponible";
            textoBadge = "Disponible";
        }

        detalleBadge.className = claseBadge;
        detalleBadge.textContent = textoBadge;

        if (!producto.disponible || producto.stock === 0) {
            btnMenos.disabled = true;
            btnMas.disabled = true;
            inputCantidad.disabled = true;
            btnAgregar.disabled = true;
        }

    }catch(error){
        mostrarNoEncontrado();
        console.error(error);
    }
}

btnMenos.addEventListener("click", () => {
    setCantidad(Number(inputCantidad.value) - 1);
});

btnMas.addEventListener("click", () => {
    setCantidad(Number(inputCantidad.value) + 1);
});

inputCantidad.addEventListener("change", () => {
    setCantidad(Number(inputCantidad.value));
});

btnAgregar.addEventListener("click", () => {
    if (!producto) {
        return;
    }
    
    const cantidad = Number(inputCantidad.value);

    const agregado = agregarAlCarrito(producto, cantidad);

    if (agregado) {
        mensajeCarrito.textContent = `Agregaste ${cantidad} x ${producto.nombre} al carrito.`;
        mensajeCarrito.className = "mensaje";
        actualizarBadge();
    } else {
        mensajeCarrito.textContent = "No se puede agregar más de la cantidad disponible.";
        mensajeCarrito.className = "mensaje-error";
    }

    mensajeCarrito.hidden = false;

});

iniciar();
