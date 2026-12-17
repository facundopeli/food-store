import type { ICategoria } from "../types/categoria";
import type { IProducto } from "../types/producto";
import type { IUsuario } from "../types/usuario";
import type { IPedido } from "../types/pedido";
import { BASE_URL } from "./config";

/* Nombre de cada recurso dentro de BASE_URL.
Hoy apuntan a los JSON de public/data; al conectar la API se cambian por los
endpoints (por ejemplo "products") y el resto del código no se toca. */
const RUTAS = {
    categorias: "categorias.json",
    productos: "productos.json",
    usuarios: "usuarios.json",
    pedidos: "pedidos.json",
};

/* Función genérica interna: arma la URL, hace el fetch y devuelve el JSON tipado.
fetch no lanza error ante un 404, así que se valida res.ok y se lanza a mano.
No atrapa el error: lo deja subir para que cada página decida qué mostrar. */
async function obtenerJSON<T>(endpoint: string): Promise<T> {
    const ruta = `${BASE_URL}/${endpoint}`;

    const res = await fetch(ruta);

    if (!res.ok) {
        throw new Error(`No se pudo cargar ${ruta} (status ${res.status})`);
    }

    return await res.json();
}

/* Funciones públicas: una por recurso. Las páginas solo usan estas,
nunca fetch directo, así no saben de dónde vienen los datos. */
export function getCategorias(): Promise<ICategoria[]> {
    return obtenerJSON<ICategoria[]>(RUTAS.categorias);
}

export function getProductos(): Promise<IProducto[]> {
    return obtenerJSON<IProducto[]>(RUTAS.productos);
}

export function getUsuarios(): Promise<IUsuario[]> {
    return obtenerJSON<IUsuario[]>(RUTAS.usuarios);
}

export function getPedidos(): Promise<IPedido[]> {
    return obtenerJSON<IPedido[]>(RUTAS.pedidos);
}

export async function getProductoPorId(id: number): Promise<IProducto | undefined> {
    const productos = await getProductos();
    return productos.find((p) => p.id === id);
}
