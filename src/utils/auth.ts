import type { IUsuarioSesion } from "../types/usuario";

const CLAVE_USUARIO_SESION = "usuarioSesion";

export function guardarSesion(usuario: IUsuarioSesion): void {
    localStorage.setItem(CLAVE_USUARIO_SESION, JSON.stringify(usuario));
}

export function obtenerSesion(): IUsuarioSesion | null {
    const texto = localStorage.getItem(CLAVE_USUARIO_SESION);
    if (texto === null) {
        return null;
    }
    return JSON.parse(texto);
}

export function cerrarSesion(): void {
    localStorage.removeItem(CLAVE_USUARIO_SESION);
}