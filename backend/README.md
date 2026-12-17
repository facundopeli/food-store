# Food Store – Backend (JPA + Hibernate + H2, menú de consola)

[← Volver al README principal](../README.md)

**Trabajo Final Integrador – Programación III (UTN, Tecnicatura Universitaria en Programación a Distancia)**
**Alumno:** Facundo Pelizzari

## Descripción

Backend del sistema de gestión de pedidos de comida **Food Store**. La persistencia se resuelve con **JPA / Hibernate** sobre una base **H2 en archivo**. Toda la interacción se hace desde un **menú de consola** que permite gestionar categorías, productos, usuarios y pedidos (con sus líneas de detalle) y consultar reportes.

**Tecnologías:** Java 17+, Gradle, Hibernate ORM 6.4.4, H2 2.2 y Lombok.

## Requisitos

- **JDK 17 o superior** (probado con JDK 25). Gradle 9 necesita Java 17+ para ejecutarse.
- No hace falta instalar Gradle: el proyecto trae el wrapper (`gradlew` / `gradlew.bat`), que lo descarga solo junto con las dependencias la primera vez.

## Cómo ejecutarlo

### Desde la línea de comandos (Windows, PowerShell)

Parado en la carpeta `backend/`:

```
.\gradlew.bat compileJava --console=plain
.\gradlew.bat run --console=plain -q
```

En Linux / macOS: `./gradlew run --console=plain -q`.

- `--console=plain` y `-q` evitan que la barra de progreso de Gradle se mezcle con el menú.
- **Acentos en la consola de Windows:** si se ven caracteres raros (`categor├¡as`), ejecutar antes del `run`, en la misma terminal:

  ```
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  [Console]::InputEncoding = [System.Text.Encoding]::UTF8
  ```

  En `cmd` alcanza con `chcp 65001`.

### Desde IntelliJ IDEA

1. *File → Open* y elegir la carpeta `backend/`.
2. Esperar a que termine la sincronización de Gradle.
3. Ejecutar `src/main/java/com/tp/jpa/Main.java` con el botón ▶.

## Base de datos

- URL: `jdbc:h2:file:./data/jpa_db` (configurada en `src/main/resources/META-INF/persistence.xml`).
- La base se crea sola en la carpeta `data/` la primera vez que se ejecuta. Las tablas las genera Hibernate (`hbm2ddl.auto = update`).
- **Para empezar con la base vacía**, cerrar el programa y borrar la carpeta `data/`.
- `hibernate.show_sql` está en `false` para que la consola muestre solo el menú. Para ver el SQL que genera Hibernate, cambiarlo a `true` en `persistence.xml`.

## Estructura

```
src/main/java/com/tp/jpa/
├── model/              Entidades JPA: Base (@MappedSuperclass), Categoria, Producto,
│                       Usuario, Pedido (implementa Calculable), DetallePedido
├── model/enums/        Rol, Estado, FormaPago
├── util/JPAUtil.java   Única instancia del EntityManagerFactory y su cierre
├── repository/         BaseRepository<T> y un repositorio por entidad
└── Main.java           Menú de consola
```

### Repositorios

| Repositorio | Métodos propios (además del CRUD heredado) |
|---|---|
| `BaseRepository<T>` | `guardar` (persist si el id es null, merge si no), `buscarPorId` (Optional), `listarActivos` (JPQL genérica con `eliminado = false`), `eliminarLogico` |
| `CategoriaRepository` | `buscarProductosPorCategoria(catId)`, `agregarProducto(catId, producto)` |
| `ProductoRepository` | — |
| `UsuarioRepository` | `buscarPorMail(mail)`, `buscarPedidosPorUsuario(uid)`, `buscarUsuarioDePedido(pid)` |
| `PedidoRepository` | `buscarPorEstado(estado)`, `crearPedido(idUsuario, formaPago, items)` |

Todos los métodos abren su propio `EntityManager` y lo cierran en un bloque `finally`. Las escrituras manejan la transacción con `begin()` / `commit()` y hacen `rollback()` ante cualquier excepción.

## Menú

| Opción | Funcionalidad |
|---|---|
| 1. Gestionar categorías | Alta, modificación, baja lógica y listado |
| 2. Gestionar productos | Alta (asociado a una categoría activa), modificación, baja lógica y listado |
| 3. Gestionar usuarios | Alta (con mail único), modificación, baja lógica, listado y búsqueda por mail |
| 4. Gestionar pedidos | Alta con detalles, cambio de estado, baja lógica, listado, pedidos por usuario y por estado |
| 5. Reportes | Productos por categoría, pedidos por usuario, pedidos por estado y total facturado |
| 0. Salir | Cierra el `EntityManagerFactory` (`JPAUtil.close()`) y termina |

**Orden de uso recomendado:** categorías → productos → usuarios → pedidos.

## Decisiones técnicas

- **Alta de pedido en una única transacción** (`PedidoRepository.crearPedido`). Main arma una lista temporal `Map<idProducto, cantidad>` con solo IDs y validaciones previas. Después se abre un solo `EntityManager` y una sola transacción: se buscan el usuario y cada producto con `em.find` (quedan gestionados), se vuelven a validar existencia, disponibilidad y stock, se agregan los detalles con `addDetallePedido` (que calcula el subtotal), se descuenta el stock (sin `merge()`, porque el producto está gestionado), se calcula el total, se hace `persist` del pedido (los detalles se guardan por `cascade = ALL`) y se agrega a `usuario.pedidos`, que es lo que completa la columna `usuario_id`. Si cualquier validación falla se lanza `IllegalArgumentException` y se hace rollback completo: no se guarda nada y el stock no cambia.
- **Nombre del usuario en cada pedido.** La relación `Usuario → Pedido` es unidireccional, así que `Pedido` no conoce a su usuario. Para mostrarlo en los listados se usa la JPQL `buscarUsuarioDePedido`, que navega desde `Usuario` con `JOIN u.pedidos p` y filtra por el id del pedido.
- **Pedidos por usuario.** Tanto el menú Pedidos como Reportes usan `usuarioRepo.buscarPedidosPorUsuario`, la consulta definida en `UsuarioRepository`.
- **Mail único.** `buscarPorMail` solo considera usuarios activos (`eliminado = false`). Si un mail pertenece a un usuario dado de baja, la restricción `unique` de la base rechaza el guardado: ese caso se captura y se informa sin cerrar el programa.
- **Bajas siempre lógicas** (`eliminado = true`). Los registros dados de baja no aparecen en ningún listado activo. Al dar de baja un pedido el stock **no** se restaura y sus `DetallePedido` permanecen en la base. Una categoría con productos activos no se puede dar de baja.

## Notas de uso

- En las modificaciones, dejar un campo vacío (Enter) conserva el valor anterior.
- Los precios con decimales se escriben con **punto** (por ejemplo, `1500.50`).
- Roles, estados y formas de pago se eligen por número desde un listado de opciones.
- El total facturado suma los pedidos en estado **TERMINADO** y se muestra con dos decimales (`$12500.00`).

## Limitaciones de esta iteración

Este proyecto tiene fines educativos:

- Se usa solo desde la consola: todavía no expone una API ni está conectado con el frontend.
- Las contraseñas se guardan en texto plano y no hay inicio de sesión.
- No tiene tests automatizados.
