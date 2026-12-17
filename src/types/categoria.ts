/* Espejo de public/data/categorias.json (y de la entidad Categoria del backend). */
export interface ICategoria {
    id: number;
    nombre: string;
    descripcion: string;
    imagen: string;
    eliminado: boolean;
}
