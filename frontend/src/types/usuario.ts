/* Mismos valores que el enum Rol del backend. */
export type Rol = "ADMIN" | "USUARIO";

/* Espejo de public/data/usuarios.json. */
export interface IUsuario {
    id: number;
    nombre: string;
    apellido: string;
    mail: string;
    celular: string;
    password: string;
    rol: Rol;
}

/* Lo que se guarda en localStorage como sesión: el usuario sin el password. */
export type IUsuarioSesion = Omit<IUsuario, "password">;
