import type { Estado, IPedido } from "../../../types/pedido";
import type { IProducto } from "../../../types/producto";
import type { IUsuario } from "../../../types/usuario";
import { getPedidos, getProductos, getUsuarios } from "../../../utils/api";
import { ENVIO } from "../../../utils/config";
import { obtenerPedidosLocales } from "../../../utils/pedidos";

const filtroEstado = document.getElementById("filtro-estado") as HTMLSelectElement;
const contenedorPedidos = document.getElementById("contenedor-pedidos") as HTMLElement;
const modalPedido = document.getElementById("modal-pedido") as HTMLDialogElement;
const modalPedidoContenido = document.getElementById("modal-pedido-contenido") as HTMLElement;
const nuevoEstado = document.getElementById("nuevo-estado") as HTMLSelectElement;
const btnCerrarModal = document.getElementById("btn-cerrar-modal") as HTMLButtonElement;
const btnGuardarEstado = document.getElementById("btn-guardar-estado") as HTMLButtonElement;

let pedidos: IPedido[] = [];
let usuarios: IUsuario[] = [];
let productos: IProducto[] = [];
let estadoSeleccionado = "";
let pedidoSeleccionado: IPedido | undefined;

function nombreCliente(id: number): string {
    const cliente = usuarios.find((u) => u.id === id);
    return cliente ? `${cliente.nombre} ${cliente.apellido}` : "Cliente desconocido";
}

function nombreProducto(id: number): string {
    const producto = productos.find((p) => p.id === id);
    return producto ? producto.nombre : "Producto eliminado";
}

function formatearFecha(fecha: string): string {
    return fecha.split("-").reverse().join("/");
}

async function iniciar(): Promise<void> {
    try {
        const [pedidosJSON, usuariosJSON, productosJSON] = await Promise.all([getPedidos(), getUsuarios(), getProductos()]);

        usuarios = usuariosJSON;

        const todos = [...pedidosJSON, ...obtenerPedidosLocales()];

        productos = productosJSON;

        pedidos = todos
            .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

        aplicarFiltros();

    } catch (error) {
        contenedorPedidos.innerHTML = `<p class="estado-vacio">No se pudieron cargar los pedidos.</p>`;
        console.error(error);
    }
}

function renderPedidos(lista: IPedido[]): void {
    if (lista.length === 0) {
        contenedorPedidos.innerHTML = '<p class="estado-vacio">No hay pedidos con ese estado.</p>';
        return;
    }

    contenedorPedidos.innerHTML = "";

    lista.forEach((pedido) => {
        const fecha = formatearFecha(pedido.fecha);

        const cliente = nombreCliente(pedido.idUsuario);
        const cantidad = pedido.detalles.reduce((total, detalle) => total + detalle.cantidad, 0);

        const article = document.createElement("article");
        article.classList.add("pedido-card");
        article.innerHTML = `
            <div>
            <h3>Pedido #${pedido.id}</h3>
            <p><strong>${cliente}</strong></p>
            <p>${fecha} · ${cantidad} productos</p>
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

function aplicarFiltros(): void {
    const resultado = pedidos.filter((pedido) => {
        const coincidePedido = estadoSeleccionado === "" || pedido.estado === estadoSeleccionado;
        return coincidePedido;
    });

    renderPedidos(resultado);
}

function abrirDetalle(pedido: IPedido): void {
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
    <p><strong>Cliente:</strong> ${nombreCliente(pedido.idUsuario)}</p>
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

    pedidoSeleccionado = pedido;
    nuevoEstado.value = pedido.estado;
    modalPedido.showModal();

}

filtroEstado.addEventListener("change", () => {
    estadoSeleccionado = filtroEstado.value;
    aplicarFiltros();
});

btnCerrarModal.addEventListener("click", () => {
    modalPedido.close();
});

btnGuardarEstado.addEventListener("click", () => {
    if (!pedidoSeleccionado) {
        return;
    }
    pedidoSeleccionado.estado = nuevoEstado.value as Estado;
    modalPedido.close();
    aplicarFiltros();
});

iniciar();