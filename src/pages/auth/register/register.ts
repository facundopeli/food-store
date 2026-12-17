import type { IUsuario } from "../../../types/usuario";
import { getUsuarios } from "../../../utils/api";
import { guardarSesion } from "../../../utils/auth";

const formRegistro = document.getElementById("form-registro") as HTMLFormElement;
const inputNombre = document.getElementById("nombre") as HTMLInputElement;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const mensajeError = document.getElementById("mensaje-error") as HTMLParagraphElement;
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mostrarAviso(mensaje: string): void {
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
}

formRegistro.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeError.hidden = true;

    const nombre = inputNombre.value.trim();
    const email = inputEmail.value.trim();
    const password = inputPassword.value;

    if (nombre === "" || email === "" || password === "") {
        mostrarAviso("Completá todos los campos");
        return;
    }

    if (!FORMATO_EMAIL.test(email)) {
        mostrarAviso("El email no tiene un formato válido");
        return;
    }

    if (password.length < 6) {
        mostrarAviso("La contraseña debe tener al menos 6 caracteres");
        return;
    }

    try{
        const usuarios = await getUsuarios();
        const mailExiste = usuarios.some((u) => u.mail === email);

        if (mailExiste) {
            mostrarAviso("El email ya está registrado");
            return;
        }

        const nuevoId = Math.max(...usuarios.map((u) => u.id)) + 1;
        const nuevoUsuario: IUsuario = {
            id: nuevoId,
            nombre: nombre,
            apellido: "",
            celular: "",
            mail: email,
            password: password,
            rol: "USUARIO"
        };

        const { password: _pw, ...usuarioSesion } = nuevoUsuario;

        guardarSesion(usuarioSesion);
        window.location.href = "/src/pages/store/home/home.html";
        

    }catch (error) {
        mostrarAviso("Error. No se pudo registrar el usuario. Por favor, intentá nuevamente.");
        console.error("Error al obtener usuarios:", error);
    }
});

