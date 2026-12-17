import { getUsuarios } from "../../../utils/api";
import { guardarSesion } from "../../../utils/auth";

const formLogin = document.getElementById("form-login") as HTMLFormElement;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const mensajeError = document.getElementById("mensaje-error") as HTMLParagraphElement;

function mostrarAviso(mensaje: string): void {
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
}

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeError.hidden = true;

    const email = inputEmail.value.trim();
    const password = inputPassword.value;

    if (email === "" || password === "") {
        mostrarAviso("Completá email y contraseña");
        return;
    }

    try{
        const usuarios = await getUsuarios();
        const usuario = usuarios.find((u) => u.mail === email && u.password === password);

        if (!usuario) {
            mostrarAviso("Email o contraseña incorrectos");
            return;
        }
        const { password: _pw, ...usuarioSesion } = usuario;

        // Guardar sesión y redirigir al usuario según rol
        guardarSesion(usuarioSesion);
        if (usuario.rol === "ADMIN") {
            window.location.href = "/src/pages/admin/adminHome/adminHome.html";
        } else {
            window.location.href = "/src/pages/store/home/home.html";
        }

    }catch (error) {
        mostrarAviso("Error al iniciar sesión. Por favor, intentá nuevamente.");
        console.error("Error al obtener usuarios:", error);
    }
});