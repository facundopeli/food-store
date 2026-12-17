/* Mismos valores que los enums Estado y FormaPago del backend. */
export type Estado = "PENDIENTE" | "CONFIRMADO" | "TERMINADO" | "CANCELADO";
export type FormaPago = "TARJETA" | "TRANSFERENCIA" | "EFECTIVO";

export interface IDetallePedido {
    idProducto: number;
    cantidad: number;
    subtotal: number;
}

/* Espejo de public/data/pedidos.json. total = suma de subtotales + ENVIO.
telefono es opcional: solo lo tienen los pedidos generados en el checkout. */
export interface IPedido {
    id: number;
    fecha: string;
    estado: Estado;
    total: number;
    formaPago: FormaPago;
    idUsuario: number;
    detalles: IDetallePedido[];
    telefono?: string;
}
