import { getCategorias } from "../../../utils/api";
import type { ICategoria } from "../../../types/categoria";

const tbody = document.getElementById("tabla-categorias") as HTMLElement;
const modalCategoria = document.getElementById("modal-categoria") as HTMLDialogElement;
const formCategoria = document.getElementById("form-categoria") as HTMLFormElement;
const modalTitulo = document.getElementById("modal-titulo") as HTMLElement;
const catId = document.getElementById("cat-id") as HTMLInputElement;
const catNombre = document.getElementById("cat-nombre") as HTMLInputElement;
const catDescripcion = document.getElementById("cat-descripcion") as HTMLTextAreaElement;
const catImagen = document.getElementById("cat-imagen") as HTMLInputElement;
const mensajeCategoria = document.getElementById("mensaje-categoria") as HTMLElement;
const btnNueva = document.getElementById("btn-nueva") as HTMLButtonElement;
const btnCancelar = document.getElementById("btn-cancelar") as HTMLButtonElement;

let categorias: ICategoria[] = [];
let ultimoId = 0;

async function iniciar(): Promise<void> {
    try {
        const categoriasJSON = await getCategorias();
        categorias = categoriasJSON.filter((c) => !c.eliminado);
        ultimoId = Math.max(...categoriasJSON.map((c) => c.id));

        renderCategorias();
    } catch (error) {
        console.error(error);
    }
}

function renderCategorias(): void {
    tbody.innerHTML = "";
    categorias.forEach((c) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${c.id}</td>
            <td><img src="${c.imagen}" alt="${c.nombre}" width="50"></td>
            <td>${c.nombre}</td>
            <td>${c.descripcion}</td>
            <td>
                <button type="button" class="btn-editar btn-secundario">Editar</button>
                <button type="button" class="btn-eliminar btn-secundario">Eliminar</button>
            </td>
        `;

        fila.querySelector(".btn-editar")?.addEventListener("click", () => {
            abrirModal(c);
        });

        fila.querySelector(".btn-eliminar")?.addEventListener("click", () => {
            if (confirm(`¿Eliminar la categoría ${c.nombre}?`)) {
                categorias = categorias.filter((item) => item.id !== c.id);
                renderCategorias();
            }
        });

        tbody.appendChild(fila);
    });
}

function abrirModal(categoria?: ICategoria): void {
    formCategoria.reset();
    mensajeCategoria.hidden = true;

    if (categoria) {
        modalTitulo.textContent = "Editar categoría";
        catId.value = String(categoria.id);
        catNombre.value = categoria.nombre;
        catDescripcion.value = categoria.descripcion;
        catImagen.value = categoria.imagen;

    } else {
        modalTitulo.textContent = "Nueva categoría";
        catId.value = "";
    }

    modalCategoria.showModal();
}

function mostrarErrorCategoria(mensaje: string): void {
    mensajeCategoria.textContent = mensaje;
    mensajeCategoria.className = "mensaje-error";
    mensajeCategoria.hidden = false;
}

btnNueva.addEventListener("click", () => {
    abrirModal();
});

btnCancelar.addEventListener("click", () => {
    modalCategoria.close();
});

formCategoria.addEventListener("submit", (evento) => {
    evento.preventDefault();
    mensajeCategoria.hidden = true;
    const nombre = catNombre.value.trim();
    const descripcion = catDescripcion.value.trim();
    const imagen = catImagen.value.trim();

    if (!nombre || !descripcion || !imagen) {
        mostrarErrorCategoria("Error: debe completar todos los campos. ");
        return;
    }
    const textoId = catId.value;
    if (!textoId) {
        ultimoId = ultimoId + 1;
        const categoria: ICategoria = {
            id: ultimoId,
            nombre: nombre,
            descripcion: descripcion,
            imagen: imagen,
            eliminado: false,
        };
        categorias.push(categoria);
    } else {
        const categoriaExistente = categorias.find((item) => item.id === Number(textoId));

        if (categoriaExistente) {
            categoriaExistente.nombre = nombre;
            categoriaExistente.descripcion = descripcion;
            categoriaExistente.imagen = imagen;
        }

    }

    modalCategoria.close();
    renderCategorias();
});

iniciar();
