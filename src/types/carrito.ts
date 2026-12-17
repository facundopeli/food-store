import type { IProducto } from "./producto";

/* Ítem del carrito en localStorage. Se guarda el producto completo para tener
precio, imagen y stock a mano al validar cantidades. */
export interface ICartItem {
    producto: IProducto;
    cantidad: number;
}
