import type { ICartItem } from "../types/carrito";
import type { IProducto } from "../types/producto";

const CLAVE_CARRITO = "carrito";

export function obtenerCarrito(): ICartItem[]{
    const datos = localStorage.getItem(CLAVE_CARRITO);
    return datos ? JSON.parse(datos) : [];
}

export function guardarCarrito(items: ICartItem[]): void{
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
}

export function agregarAlCarrito(producto: IProducto, cantidad: number): boolean{
    const carrito = obtenerCarrito();
    const itemExistente = carrito.find((item) => item.producto.id === producto.id);

    const cantidadCarrito = itemExistente?.cantidad ?? 0;

    if (cantidadCarrito + cantidad > producto.stock) {
        return false;
    }

    if (itemExistente) {
        itemExistente.cantidad += cantidad;
    } else {
        carrito.push({ producto, cantidad });
    }

    guardarCarrito(carrito);
    return true;
}

export function calcularSubtotal(items: ICartItem[]): number{
    return items.reduce((total, item) => total + (item.producto.precio * item.cantidad), 0);
}

export function actualizarCantidad(idProducto: number, nuevaCantidad: number): void {
    const carrito = obtenerCarrito();

    const itemExistente = carrito.find((item) => item.producto.id === idProducto);

    if (itemExistente) {
        itemExistente.cantidad = nuevaCantidad;
    }
    guardarCarrito(carrito);
}

export function eliminarDelCarrito(idProducto: number): void {
    const carrito = obtenerCarrito();
    const nuevoCarrito = carrito.filter((item) => item.producto.id !== idProducto);
    guardarCarrito(nuevoCarrito);
}

export function vaciarCarrito(): void {
    localStorage.removeItem(CLAVE_CARRITO);
}

export function contarItems(): number{
    return obtenerCarrito().reduce((total, item) => total + item.cantidad, 0);
}

export function actualizarBadge(): void {
    const badge = document.getElementById("cart-badge");
    if (!badge){
        return;
    }
    badge.textContent = contarItems().toString();
}