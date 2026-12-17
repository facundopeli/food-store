# Food Store

Sistema de gestión de pedidos para un local de comidas: una tienda web con panel de administración y un backend en Java con persistencia relacional.

**[Ver demo online](https://food-store-facundo.vercel.app)** (frontend) · **[Video de presentación](https://drive.google.com/file/d/1f-SdKuGXWQRv3y9VM1GbXPVHhMXF_XkJ/view?usp=sharing)**

| Para probar la demo | Mail | Contraseña |
|---|---|---|
| Cliente | `cliente@foodstore.com` | `cliente123` |
| Administrador | `admin@foodstore.com` | `admin123` |

| Catálogo | Mis pedidos |
|---|---|
| ![Catálogo de productos con filtros](docs/img/catalogo.png) | ![Listado de pedidos del cliente](docs/img/mis-pedidos.png) |
| **Dashboard de administración** | **Gestión de productos** |
| ![Dashboard del administrador](docs/img/admin-dashboard.png) | ![ABM de productos](docs/img/admin-productos.png) |

## Qué incluye

| | Frontend | Backend |
|---|---|---|
| **Stack** | TypeScript, Vite, HTML y CSS, sin frameworks | Java 17+, JPA / Hibernate 6, H2, Gradle, Lombok |
| **Qué hace** | Login por rol, catálogo con filtros, carrito, checkout, historial de pedidos y panel de administración | ABM de categorías, productos, usuarios y pedidos, y reportes, desde un menú de consola |
| **Datos** | Archivos JSON y `localStorage` | Base H2 en archivo |
| **Documentación** | [frontend/README.md](frontend/README.md) | [backend/README.md](backend/README.md) |

**Estado actual:** las dos partes comparten el mismo dominio, pero todavía funcionan por separado. El próximo paso es exponer el backend como API REST y conectarlo con el frontend.

## Puntos técnicos destacados

- **Alta de pedido atómica.** Validar el stock, descontarlo, calcular el total y guardar el pedido ocurre en una única transacción. Si algo falla, se hace rollback completo y el stock no cambia. Ver [`PedidoRepository.crearPedido`](backend/src/main/java/com/tp/jpa/repository/PedidoRepository.java).
- **Repositorio genérico.** `BaseRepository<T>` resuelve el guardado, la búsqueda, el listado y la baja lógica de todas las entidades. Cada repositorio agrega solo sus consultas JPQL.
- **Acceso a datos aislado en el frontend.** Ninguna página llama a `fetch()` directamente: la lectura de datos pasa por [`src/utils/api.ts`](frontend/src/utils/api.ts).
- **Tipado del dominio.** Las entidades tienen su interfaz en TypeScript, y los estados, roles y formas de pago usan los mismos valores que los enums de Java.

## Modelo de datos (backend)

```mermaid
erDiagram
    USUARIO ||--o{ PEDIDO : realiza
    PEDIDO ||--|{ DETALLE_PEDIDO : contiene
    PRODUCTO ||--o{ DETALLE_PEDIDO : "aparece en"
    CATEGORIA ||--o{ PRODUCTO : agrupa
```

## Cómo ejecutarlo

```bash
git clone https://github.com/facundopeli/food-store.git
cd food-store
```

**Frontend** (Node.js 20.19+ o 22.12+):

```bash
cd frontend
npm install
npm run dev
```

**Backend** (JDK 17 o superior; Gradle viene incluido):

```bash
cd backend
./gradlew run --console=plain -q        # Linux / macOS
.\gradlew.bat run --console=plain -q    # Windows
```

## Próximos pasos

- [ ] Exponer el backend como API REST
- [ ] Autenticación en el servidor, con contraseñas hasheadas
- [ ] Conectar el frontend a la API, incluidas las altas, ediciones y bajas
- [ ] Tests automatizados

## Autor

**Facundo Pelizzari** · [LinkedIn](https://www.linkedin.com/in/facundopelizzari-dev) · [GitHub](https://github.com/facundopeli)

Trabajo Final Integrador de Programación III, Tecnicatura Universitaria en Programación (UTN).
