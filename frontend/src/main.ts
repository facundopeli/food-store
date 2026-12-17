import { obtenerSesion, cerrarSesion } from "./utils/auth";
import { actualizarBadge } from "./utils/cart";
const rutaActual = window.location.pathname;

const RUTA_LOGIN = "/src/pages/auth/login/login.html";
const RUTA_TIENDA = "/src/pages/store/home/home.html";

function verificarSesion(): void {
  if (rutaActual.includes("/auth/")) {
    return;
  }
  const sesion = obtenerSesion();
  if (sesion === null) {
    window.location.href = RUTA_LOGIN;
    return;
  }
  if (rutaActual.includes("/admin/") && sesion.rol !== "ADMIN") {
    window.location.href = RUTA_TIENDA;
    return;
  }
}
verificarSesion();

actualizarBadge();

const btnLogout = document.getElementById("btn-logout");
btnLogout?.addEventListener("click", () => {
  cerrarSesion();
  window.location.href = RUTA_LOGIN;
});