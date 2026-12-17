import type { IProducto } from "../../../types/producto";
import type { ICategoria } from "../../../types/categoria";
import { getCategorias, getProductos } from "../../../utils/api";

const tbody = document.getElementById("tabla-productos") as HTMLElement;
const modalProducto = document.getElementById("modal-producto") as HTMLDialogElement;
const formProducto = document.getElementById("form-producto") as HTMLFormElement;
const modalTitulo = document.getElementById("modal-titulo") as HTMLElement;
const prodId = document.getElementById("prod-id") as HTMLInputElement;
const prodNombre = document.getElementById("prod-nombre") as HTMLInputElement;
const prodDescripcion = document.getElementById("prod-descripcion") as HTMLTextAreaElement;
const prodPrecio = document.getElementById("prod-precio") as HTMLInputElement;
const prodStock = document.getElementById("prod-stock") as HTMLInputElement;
const prodCategoria = document.getElementById("prod-categoria") as HTMLSelectElement;
const prodImagen = document.getElementById("prod-imagen") as HTMLInputElement;
const prodDisponible = document.getElementById("prod-disponible") as HTMLInputElement;
const mensajeProducto = document.getElementById("mensaje-producto") as HTMLElement;
const btnNuevo = document.getElementById("btn-nuevo") as HTMLButtonElement;
const btnCancelar = document.getElementById("btn-cancelar") as HTMLButtonElement;

let productos: IProducto[] = [];
let categorias: ICategoria[] = [];
let ultimoId = 0;

async function iniciar(): Promise<void> {
    try {
        const [productosJSON, categoriasJSON] = await Promise.all([getProductos(), getCategorias()]);
        categorias = categoriasJSON.filter((c) => !c.eliminado);
        productos = productosJSON.filter((p) => !p.eliminado);
        ultimoId = Math.max(...productosJSON.map((p) => p.id));

        llenarSelectCategorias();
        renderProductos();
    } catch (error) {
        console.error(error);
    }
}

function nombreCategoria(id: number): string {
    const categoria = categorias.find((c) => c.id === id);
    return categoria ? categoria.nombre : "Categoria eliminada";
}

function llenarSelectCategorias(): void {
    prodCategoria.innerHTML = '<option value="">Seleccioná...</option>';
    categorias.forEach((c) => {
        const opcion = document.createElement("option");
        opcion.value = String(c.id);
        opcion.textContent = c.nombre;
        prodCategoria.appendChild(opcion);
    });
}

function renderProductos(): void {
    tbody.innerHTML = "";
    productos.forEach((p) => {
        const fila = document.createElement("tr");

        const claseEstado = p.disponible ? "badge badge-disponible" : "badge badge-no-disponible";
        const textoEstado = p.disponible ? "Disponible" : "No disponible";

        fila.innerHTML = `
            <td>${p.id}</td>
            <td><img src="${p.imagen}" alt="${p.nombre}" width="50"></td>
            <td>${p.nombre}</td>
            <td>${p.descripcion}</td>
            <td>$${p.precio}</td>
            <td>${nombreCategoria(p.categoriaId)}</td>
            <td>${p.stock}</td>
            <td><span class="${claseEstado}">${textoEstado}</span></td>
            <td>
                <button type="button" class="btn-editar btn-secundario">Editar</button>
                <button type="button" class="btn-eliminar btn-secundario">Eliminar</button>
            </td>
        `;

        fila.querySelector(".btn-editar")?.addEventListener("click", () => {
            abrirModal(p);
        });

        fila.querySelector(".btn-eliminar")?.addEventListener("click", () => {
            if (confirm(`¿Eliminar el producto ${p.nombre}?`)) {
                productos = productos.filter((item) => item.id !== p.id);
                renderProductos();
            }
        });

        tbody.appendChild(fila);
    });
}

function abrirModal(producto?: IProducto): void {
    formProducto.reset();
    mensajeProducto.hidden = true;

    if (producto) {
        modalTitulo.textContent = "Editar producto";
        prodId.value = String(producto.id);
        prodNombre.value = producto.nombre;
        prodDescripcion.value = producto.descripcion;
        prodPrecio.value = String(producto.precio);
        prodCategoria.value = String(producto.categoriaId);
        prodStock.value = String(producto.stock);
        prodImagen.value = producto.imagen;
        prodDisponible.checked = producto.disponible;

    } else {
        modalTitulo.textContent = "Nuevo producto";
        prodId.value = "";
    }

    modalProducto.showModal();
}

function mostrarErrorProducto(mensaje: string): void {
    mensajeProducto.textContent = mensaje;
    mensajeProducto.className = "mensaje-error";
    mensajeProducto.hidden = false;
}

formProducto.addEventListener("submit", (evento) => {
    evento.preventDefault();
    mensajeProducto.hidden = true;
    const nombre = prodNombre.value.trim();
    const descripcion = prodDescripcion.value.trim();
    const imagen = prodImagen.value.trim();
    const precio = Number(prodPrecio.value.trim());
    const stock = Number(prodStock.value.trim());
    const categoriaId = Number(prodCategoria.value.trim());
    const disponible = prodDisponible.checked;

    if (!nombre) {
        mostrarErrorProducto("Error: El campo nombre no puede estar vacío.");
        return;
    }

    if ((prodPrecio.value.trim() === "" || Number.isNaN(precio) || precio <= 0)) {
        mostrarErrorProducto("Error: El campo precio no puede estar vacío y debe ser mayor a cero.");
        return;
    }

    if ((prodStock.value.trim() === "" || Number.isNaN(stock) || stock < 0)) {
        mostrarErrorProducto("Error: El campo stock no puede estar vacío, debe ser mayor o igual a 0");
        return;
    }

    if (!categoriaId) {
        mostrarErrorProducto("Error: El campo categoria no puede estar vacío.");
        return;
    }

    const textoId = prodId.value;
    if (!textoId) {
        ultimoId = ultimoId + 1;
        const producto: IProducto = {
            id: ultimoId,
            nombre: nombre,
            descripcion: descripcion,
            precio: precio,
            stock: stock,
            categoriaId: categoriaId,
            imagen: imagen,
            disponible: disponible,
            eliminado: false,
        };
        productos.push(producto);
    } else {
        const productoExistente = productos.find((item) => item.id === Number(textoId));

        if (productoExistente) {
            productoExistente.nombre = nombre;
            productoExistente.descripcion = descripcion;
            productoExistente.precio = precio;
            productoExistente.stock = stock;
            productoExistente.categoriaId = categoriaId;
            productoExistente.imagen = imagen;
            productoExistente.disponible = disponible;
        }
    }

    modalProducto.close();
    renderProductos();
});

btnNuevo.addEventListener("click", () => {
    abrirModal();
});

btnCancelar.addEventListener("click", () => {
    modalProducto.close();
});

iniciar();