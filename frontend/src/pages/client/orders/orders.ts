import type { IProducto } from "../../../types/producto";
import type { IPedido } from "../../../types/pedido";
import { obtenerSesion } from "../../../utils/auth";
import { getPedidos, getProductos } from "../../../utils/api";
import { obtenerPedidosLocales } from "../../../utils/pedidos";
import { ENVIO } from "../../../utils/config";

const contenedorPedidos = document.getElementById("contenedor-pedidos") as HTMLElement;
const pedidosVacio = document.getElementById("pedidos-vacio") as HTMLElement;
const modalPedido = document.getElementById("modal-pedido") as HTMLDialogElement;
const modalPedidoContenido = document.getElementById("modal-pedido-contenido") as HTMLElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;

let productos: IProducto[] = [];
let misPedidos: IPedido[] = [];

function nombreProducto(id: number): string{
    const producto = productos.find((p) => p.id === id);
    return producto ? producto.nombre : "Producto eliminado";
}

function formatearFecha(fecha: string): string{
    return fecha.split("-").reverse().join("/");
}

function abrirDetalle(pedido: IPedido): void{
    const fecha = formatearFecha(pedido.fecha);

    const filas = pedido.detalles
        .map((detalle) => `
            <tr>
                <td>${nombreProducto(detalle.idProducto)}</td>
                <td>${detalle.cantidad}</td>
                <td>$${detalle.subtotal}</td>
            </tr>
        `)
        .join("");

    const subtotal = pedido.detalles.reduce((total, detalle) => total + detalle.subtotal, 0);

    const telefono = pedido.telefono ?? "—";

    modalPedidoContenido.innerHTML = `
    <h3>Pedido #${pedido.id}</h3>
    <p><span class="badge badge-${pedido.estado}">${pedido.estado}</span></p>
    <p><strong>Fecha:</strong> ${fecha}</p>

    <h4>Entrega</h4>
    <p><strong>Teléfono:</strong> ${telefono}</p>
    <p><strong>Forma de pago:</strong> ${pedido.formaPago}</p>

    <h4>Productos</h4>
    <table>
        <thead>
            <tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr>
        </thead>
        <tbody>${filas}</tbody>
    </table>

    <h4>Costos</h4>
    <p>Subtotal: $${subtotal}</p>
    <p>Envío: $${ENVIO}</p>
    <p class="resumen-total">Total: $${pedido.total}</p>
    `;

    modalPedido.showModal();
    
}

function renderPedidos(lista: IPedido[]): void {
    if (lista.length === 0) {
        pedidosVacio.hidden = false;
        contenedorPedidos.innerHTML = "";
        return;
    }

    pedidosVacio.hidden = true;
    contenedorPedidos.innerHTML = "";

    lista.forEach((pedido) => {
        const fecha = formatearFecha(pedido.fecha);

        const nombres = pedido.detalles
            .slice(0, 3)
            .map((detalle) => nombreProducto(detalle.idProducto))
            .join(", ");

        const sobran = pedido.detalles.length - 3;
        const extra = sobran > 0 ? ` y ${sobran} más` : "";

        const resumenProductos = nombres + extra;

        const article = document.createElement("article");
        article.classList.add("pedido-card");
        article.innerHTML = `
            <div>
                <h3>Pedido #${pedido.id}</h3>
                <p>${fecha}</p>
                <p>${resumenProductos}</p>
            </div>
            <div>
                <span class="badge badge-${pedido.estado}">${pedido.estado}</span>
                <p class="precio">$${pedido.total}</p>
            </div>
        `;
        article.addEventListener("click", () => abrirDetalle(pedido));
        contenedorPedidos.appendChild(article);
    });
}

async function iniciar(): Promise<void> {
    const sesion = obtenerSesion();
    if (!sesion) {
        return;
    }
    try {
        const [pedidosJSON, productosJSON] = await Promise.all([getPedidos(), getProductos()]);
        productos = productosJSON;

        const todos = [...pedidosJSON, ...obtenerPedidosLocales()];

        misPedidos = todos
            .filter((p) => p.idUsuario === sesion.id)
            .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

        renderPedidos(misPedidos);

    } catch (error) {
        contenedorPedidos.innerHTML = `<p class="estado-vacio">No se pudieron cargar los pedidos.</p>`;
        console.error(error);
    }
}

btnCerrarModal.addEventListener("click", () => {
    modalPedido.close();
});

iniciar();