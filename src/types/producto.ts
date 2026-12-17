/* Espejo de public/data/productos.json. La relación con Categoria va como id plano (categoriaId). */
export interface IProducto {
    id: number;
    nombre: string;
    precio: number;
    descripcion: string;
    stock: number;
    imagen: string;
    disponible: boolean;
    eliminado: boolean;
    categoriaId: number;
}
