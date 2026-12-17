# Food Store — Frontend

[← Volver al README principal](../README.md) · **[Demo online](https://food-store-facundo.vercel.app)**

Trabajo Final Integrador de **Programación III** (Tecnicatura Universitaria en Programación a Distancia, UTN).

Interfaz web del sistema de pedidos de comida **Food Store**, desarrollada con TypeScript y Vite, sin frameworks. En esta iteración los datos se obtienen con `fetch()` desde archivos JSON locales (`public/data/`). La lectura de datos está aislada en un solo módulo, para conectarla a la API REST del backend en una iteración posterior.

**Video de presentación:** [ver en Google Drive](https://drive.google.com/file/d/1f-SdKuGXWQRv3y9VM1GbXPVHhMXF_XkJ/view?usp=sharing)

## Tecnologías

- TypeScript
- Vite (servidor de desarrollo y build)
- HTML5 y CSS3

## Instalación y ejecución

Requiere Node.js 20.19 o superior de la rama 20, o 22.12 en adelante (lo pide Vite 8).

```bash
npm install
npm run dev
```

Abrir la dirección que muestra la consola (por defecto `http://localhost:5173`). La raíz redirige al login.

Para generar la versión de producción:

```bash
npm run build
npm run preview   # sirve localmente el resultado del build
```

## Credenciales de prueba

| Rol | Mail | Contraseña |
|---|---|---|
| ADMIN | admin@foodstore.com | admin123 |
| USUARIO | cliente@foodstore.com | cliente123 |
| USUARIO | martin@foodstore.com | martin123 |

## Funcionalidades

### Cliente (rol USUARIO)
- **Login y registro** contra `usuarios.json`, con validación de campos, formato de email y contraseña de al menos 6 caracteres. El registro hace auto-login.
- **Catálogo:** solo productos disponibles y no eliminados; filtro por categoría, búsqueda en tiempo real por nombre y ordenamiento por nombre o precio. Los tres filtros se combinan.
- **Detalle de producto:** selector de cantidad limitado al stock; no permite agregar al carrito si el producto no está disponible o no tiene stock.
- **Carrito:** persistido en `localStorage`; modificar cantidades (respetando el stock), eliminar ítems y vaciar. Resumen con subtotal, envío y total. Badge con la cantidad de ítems en el header.
- **Checkout:** teléfono (10 dígitos) y forma de pago (TARJETA, TRANSFERENCIA o EFECTIVO). Genera el pedido en estado PENDIENTE y redirige a Mis Pedidos.
- **Mis Pedidos:** pedidos del usuario en sesión, del más reciente al más antiguo, con badge de color por estado y modal con el detalle completo.

### Administrador (rol ADMIN)
- **Dashboard:** totales de categorías, productos, pedidos y productos disponibles; resumen de categorías activas, productos activos e inactivos y pedidos por estado.
- **CRUD de categorías y productos:** alta y edición en un mismo modal, con validaciones (en productos: precio mayor a 0, stock mayor o igual a 0 y categoría obligatoria), y eliminación con confirmación.
- **Gestión de pedidos:** todos los pedidos con el nombre del cliente, filtro por estado, detalle en modal y cambio de estado.

## Costo de envío

El envío es una constante fija definida en `src/utils/config.ts`:

```ts
export const ENVIO = 2000;
```

El total de cada pedido es `subtotal + ENVIO`. Los totales de `public/data/pedidos.json` ya lo incluyen.

## Capa de acceso a datos

Ninguna página hace `fetch()` directamente: todas usan las funciones de `src/utils/api.ts` (`getCategorias`, `getProductos`, `getUsuarios`, `getPedidos` y `getProductoPorId`).

```ts
// src/utils/config.ts
export const BASE_URL = "/data";
```

Para que las **lecturas** vengan del backend alcanza con cambiar `BASE_URL` (por ejemplo, a `"/api"`) y los nombres de recurso del objeto `RUTAS` en `api.ts`, siempre que la API devuelva el mismo formato que los JSON.

Las **escrituras** todavía no pasan por esta capa. Al conectar la API hay que agregar a `api.ts` las funciones correspondientes y usarlas en las páginas:

| Operación | Hoy | Con la API |
|---|---|---|
| Login | Compara mail y contraseña en el navegador | `POST`, validado en el servidor |
| Registro | Solo crea la sesión en `localStorage` | `POST` de usuario |
| Checkout | Guarda el pedido en `localStorage` | `POST` de pedido |
| Panel de administración | Cambios en memoria | `POST`, `PUT` y `DELETE` |

## Datos en el navegador (`localStorage`)

| Clave | Contenido |
|---|---|
| `usuarioSesion` | Usuario logueado, sin el password |
| `carrito` | Ítems del carrito (producto y cantidad) |
| `pedidos` | Pedidos generados en el checkout |

## Estructura

```
public/
├── data/            # categorias.json, productos.json, usuarios.json, pedidos.json
└── img/             # imágenes de productos y categorías
src/
├── main.ts          # guard de sesión y rol, logout y badge del carrito
├── css/             # estilos globales, login y admin
├── types/           # interfaces: categoria, producto, usuario, pedido, carrito
├── utils/           # api (fetch), auth (sesión), cart, pedidos, config
└── pages/
    ├── auth/        # login, register
    ├── store/       # home (catálogo), productDetail, cart
    ├── client/      # orders (Mis Pedidos)
    └── admin/       # adminHome, categories, products, orders
```

## Limitaciones de esta iteración

Este proyecto tiene fines educativos y no implementa seguridad real:

- Las contraseñas se comparan en texto plano contra el JSON y no hay tokens.
- La validación de rol es solo del lado del cliente: `localStorage` puede modificarse.
- Los usuarios registrados no se guardan en `usuarios.json`: después de cerrar sesión no pueden volver a ingresar.
- Las operaciones del administrador (crear, editar y eliminar categorías y productos, y cambiar el estado de un pedido) se aplican en memoria y se pierden al recargar la página.
- Los pedidos del checkout se guardan en `localStorage`; no se modifican los archivos JSON ni se descuenta stock.
