import { getCategorias, getProductos } from "../../../utils/api";
import type { IProducto } from "../../../types/producto";
import type { ICategoria } from "../../../types/categoria";

const contenedorProductos = document.getElementById("contenedor-productos") as HTMLElement;
const listaCategorias = document.getElementById("lista-categorias") as HTMLElement;
const tituloCatalogo = document.getElementById("titulo-catalogo") as HTMLElement;
const inputBuscador = document.getElementById("buscador") as HTMLInputElement;
const selectOrden = document.getElementById("orden") as HTMLSelectElement;

let productosVisibles: IProducto[] = [];
let categoriaSeleccionada: number | null = null;
let textoBuscado = "";
let ordenSeleccionado = "";

const renderProductos = (lista: IProducto[]) => {
    contenedorProductos.innerHTML = "";

    if (lista.length === 0) {
        contenedorProductos.innerHTML = `<p class="estado-vacio">No hay productos para mostrar.</p>`;
        return;
    }
    lista.forEach((producto) => {
        const claseBadge = producto.stock === 0 ? "badge badge-sin-stock" : "badge badge-disponible";
        const textoBadge = producto.stock === 0 ? "Sin stock" : "Disponible";

        const article = document.createElement("article");
        article.classList.add("producto-card");
        article.innerHTML = `
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <h3>${producto.nombre}</h3>
                <p>${producto.descripcion}</p>
                <p class="precio">$${producto.precio}</p>
                <span class="${claseBadge}">${textoBadge}</span>
            `;
        article.addEventListener("click", () => {
            window.location.href = `/src/pages/store/productDetail/productDetail.html?id=${producto.id}`;
        });

        contenedorProductos.appendChild(article);
    });
};

async function iniciar() {
    try {
        const [productos, categorias] = await Promise.all([getProductos(), getCategorias()]);
        productosVisibles = productos.filter((p) => p.disponible && !p.eliminado);
        renderCategorias(categorias);
        aplicarFiltros();
    } catch (error) {
        contenedorProductos.innerHTML = `<p class="estado-vacio">No se pudieron cargar los productos.</p>`;
        console.error(error);
    }
}

function aplicarFiltros(): void{
    const resultado = productosVisibles.filter((producto) => {
        const coincideCategoria = categoriaSeleccionada === null || producto.categoriaId === categoriaSeleccionada;
        const coincideBusqueda = producto.nombre.toLowerCase().includes(textoBuscado.toLowerCase());
        return coincideCategoria && coincideBusqueda;
    });

    switch (ordenSeleccionado) {
        case "nombre-asc":
            resultado.sort((a, b) => a.nombre.localeCompare(b.nombre));
            break;
        case "nombre-desc":
            resultado.sort((a, b) => b.nombre.localeCompare(a.nombre));
            break;
        case "precio-asc":
            resultado.sort((a, b) => a.precio - b.precio);
            break;
        case "precio-desc":
            resultado.sort((a, b) => b.precio - a.precio);
            break;
    }

    renderProductos(resultado);
}

function crearItemCategoria(texto: string, idCategoria: number | null): void {
    const li = document.createElement("li");
    li.innerHTML = `<a href="#">${texto}</a>`;

    li.addEventListener("click", (evento) => {
        evento.preventDefault();

        categoriaSeleccionada = idCategoria;
        tituloCatalogo.textContent = idCategoria === null ? "Todos los productos" : texto;

        listaCategorias.querySelectorAll("li").forEach((item) => item.classList.remove("activa"));
        li.classList.add("activa");

        aplicarFiltros();
    });

    listaCategorias.appendChild(li);
}

function renderCategorias(categorias: ICategoria[]): void {
    listaCategorias.innerHTML = "";
    crearItemCategoria("Todas", null);
    categorias
        .filter((categoria) => !categoria.eliminado)
        .forEach((categoria) => {
            crearItemCategoria(categoria.nombre, categoria.id);
        });
    listaCategorias.querySelector("li")?.classList.add("activa");
}

inputBuscador.addEventListener("input", () => {
    textoBuscado = inputBuscador.value.trim();
    aplicarFiltros();
});

selectOrden.addEventListener("change", () => {
    ordenSeleccionado = selectOrden.value;
    aplicarFiltros();
});

iniciar();

