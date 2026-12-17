import type { IPedido } from "../types/pedido";

const CLAVE_PEDIDOS = "pedidos";

export function obtenerPedidosLocales(): IPedido[] {
  const pedidosLocales = localStorage.getItem(CLAVE_PEDIDOS);
  return pedidosLocales ? JSON.parse(pedidosLocales) : [];
}

export function guardarPedidosLocales(pedidos: IPedido[]): void {
    localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
}

export function agregarPedidoLocal(pedido: IPedido): void {
    const pedidosLocales = obtenerPedidosLocales();
    pedidosLocales.push(pedido);
    guardarPedidosLocales(pedidosLocales);
}
