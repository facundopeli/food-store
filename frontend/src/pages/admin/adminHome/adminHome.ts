import { getCategorias, getUsuarios, getPedidos, getProductos } from "../../../utils/api";
import { obtenerPedidosLocales } from "../../../utils/pedidos";

const statCategorias = document.getElementById("stat-categorias") as HTMLElement;
const statProductos = document.getElementById("stat-productos") as HTMLElement;
const statPedidos = document.getElementById("stat-pedidos") as HTMLElement;
const statDisponibles = document.getElementById("stat-disponibles") as HTMLElement;
const resCatActivas = document.getElementById("res-cat-activas") as HTMLElement;
const resProdActivos = document.getElementById("res-prod-activos") as HTMLElement;
const resProdInactivos = document.getElementById("res-prod-inactivos") as HTMLElement;
const resPedidosEstado = document.getElementById("res-pedidos-estado") as HTMLElement;

async function iniciar() {

    try {
        const [pedidosJSON, productosJSON, categoriasJSON] = await Promise.all([getPedidos(), getProductos(), getCategorias(), getUsuarios()]);

        const todos = [...pedidosJSON, ...obtenerPedidosLocales()];

        const activos = productosJSON.filter((p) => !p.eliminado).length;

        statCategorias.textContent = String(categoriasJSON.length);
        statPedidos.textContent = String(todos.length);
        statProductos.textContent = String(productosJSON.length);
        statDisponibles.textContent = String(productosJSON.filter((p) => p.disponible && !p.eliminado).length);
        resCatActivas.textContent = String(categoriasJSON.filter((c) => !c.eliminado).length);
        resProdActivos.textContent = String(activos);
        resProdInactivos.textContent = String(productosJSON.length - activos);

        const estados = ["PENDIENTE", "CONFIRMADO", "TERMINADO", "CANCELADO"];

        estados.forEach((estado) => {
            const cantidad = todos.filter((p) => p.estado === estado).length;
            const li = document.createElement("li");
            li.innerHTML = `<span class="badge badge-${estado}">${estado}</span> ${cantidad}`;
            resPedidosEstado.appendChild(li);
        });
    } catch (error) {
        console.error(error);
    }
}

iniciar();
