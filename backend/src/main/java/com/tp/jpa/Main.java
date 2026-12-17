package com.tp.jpa;

import com.tp.jpa.model.*;
import com.tp.jpa.model.enums.Estado;
import com.tp.jpa.model.enums.FormaPago;
import com.tp.jpa.model.enums.Rol;
import com.tp.jpa.repository.CategoriaRepository;
import com.tp.jpa.repository.PedidoRepository;
import com.tp.jpa.repository.ProductoRepository;
import com.tp.jpa.repository.UsuarioRepository;
import com.tp.jpa.util.JPAUtil;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Scanner;

public class Main {

    private static final Scanner sc = new Scanner(System.in);
    private static final CategoriaRepository categoriaRepo = new CategoriaRepository();
    private static final ProductoRepository productoRepo = new ProductoRepository();
    private static final UsuarioRepository usuarioRepo = new UsuarioRepository();
    private static final PedidoRepository pedidoRepo = new PedidoRepository();

    public static void main(String[] args){
        int opcion;
        do {
            System.out.println("\n=== MENÚ ===");
            System.out.println("1. Gestionar categorías");
            System.out.println("2. Gestionar productos");
            System.out.println("3. Gestionar usuarios");
            System.out.println("4. Gestionar pedidos");
            System.out.println("5. Reportes");
            System.out.println("0. Salir");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion) {
                case 1 -> menuCategorias();
                case 2 -> menuProductos();
                case 3 -> menuUsuarios();
                case 4 -> menuPedidos();
                case 5 -> menuReportes();
                case 0 -> System.out.println("Cerrando sistema...");
                default -> System.out.println("Opción inválida.");
            }
        } while (opcion != 0);

        //"Se cierra el EntityManagerFactory antes de terminar."
        JPAUtil.close();
        System.out.println("¡Hasta luego!");
    }

    private static int leerOpcion() {
        String linea = sc.nextLine().trim();
        try {
            return Integer.parseInt(linea);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private static String leerTexto(String mensaje) {
        System.out.print(mensaje);
        return sc.nextLine().trim();
    }

    private static Long leerId (String mensaje){
        System.out.print(mensaje);
        String id = sc.nextLine().trim();
        try {
            return Long.parseLong(id);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Double leerDouble(String mensaje) {
        System.out.print(mensaje);
        String texto = sc.nextLine().trim();
        try {
            return Double.parseDouble(texto);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Integer leerEntero(String mensaje) {
        System.out.print(mensaje);
        String texto = sc.nextLine().trim();
        try {
            return Integer.parseInt(texto);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Double convertirDouble(String texto) {
        try {
            return Double.parseDouble(texto);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Integer convertirEntero(String texto) {
        try {
            return Integer.parseInt(texto);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static void menuCategorias() {
        int opcion;
        do{
            System.out.println("\n--- CATEGORÍAS ---");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion){
                case 1 -> altaCategoria();
                case 2 -> modificarCategoria();
                case 3 -> bajaCategoria();
                case 4 -> listadoCategorias();
                case 0 -> { } /* Vuelve al menú principal */
                default -> System.out.println("Opción inválida.");
            }
        }while (opcion != 0);
    }

    private static void altaCategoria() {
        String nombre = leerTexto("Nombre: ");
        if (nombre.isEmpty()) {
            System.out.println("[ERROR]: el nombre es obligatorio.");
            return;
        }
        String descripcion = leerTexto("Descripción (opcional): ");

        Categoria categoria = Categoria.builder()
                .nombre(nombre)
                .descripcion(descripcion)
                .build();

        /* El ID se lee del objeto que retorna guardar(), no del original. */
        Categoria guardada = categoriaRepo.guardar(categoria);
        System.out.println("Categoría creada con ID: " + guardada.getId());
    }

    private static boolean listadoCategorias(){
        List<Categoria> listaCat = categoriaRepo.listarActivos();
        if (listaCat.isEmpty()){
            System.out.println("No hay categorías activas. ");
            return false;
        }else{
            for (Categoria c : listaCat){
                System.out.println("ID: " + c.getId() +
                        " | Nombre: " + c.getNombre() +
                        " | Descripción: " + c.getDescripcion());
            }
        }
        return true;
    }

    private static void modificarCategoria(){
        if (!listadoCategorias()) {
            return;
        }
        Long id = leerId("ID de la categoría a modificar: ");
        if (id == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }
        Optional<Categoria> resultado = categoriaRepo.buscarPorId(id);
        if (resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: la categoría no existe o está dada de baja.");
            return;
        }
        Categoria categoria = resultado.get();
        System.out.println("Categoría: " + categoria.getNombre() +
                " | Descripción: " + categoria.getDescripcion());
        String nombre = leerTexto("Nuevo nombre (Enter para mantener): ");
        if (!nombre.isBlank()){
            categoria.setNombre(nombre);
        }
        String descripcion = leerTexto("Nueva descripción (Enter para mantener): ");
        if (!descripcion.isBlank()){
            categoria.setDescripcion(descripcion);
        }
        categoriaRepo.guardar(categoria);
        System.out.println("Categoría modificada correctamente.");
    }

    private static void bajaCategoria(){
        if (!listadoCategorias()) {
            return;
        }
        Long id = leerId("ID de la categoría a dar de baja: ");
        if (id == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }
        List <Producto> productos = categoriaRepo.buscarProductosPorCategoria(id);
        if (!productos.isEmpty()){
            System.out.println("[ERROR]: Esta categoría tiene " + productos.size() +
                    " productos activos. Primero hay que darlos de baja. ");
            return;
        }
        Optional<Categoria> resultado = categoriaRepo.buscarPorId(id);
        if(!categoriaRepo.eliminarLogico(id)){
            System.out.println("[ERROR]: no existe o ya está dada de baja. " );
        }else{
            Categoria categoria = resultado.get();
            System.out.println("Categoría " + categoria.getNombre() + " eliminada.");
        }
    }

    private static void menuProductos() {
        int opcion;
        do{
            System.out.println("\n--- PRODUCTOS ---");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion){
                case 1 -> altaProducto();
                case 2 -> modificarProducto();
                case 3 -> bajaProducto();
                case 4 -> listadoProductosPorCategoria();
                case 0 -> { } /* Vuelve al menú principal */
                default -> System.out.println("Opción inválida.");
            }
        }while (opcion != 0);
    }

    private static void altaProducto() {
        if (!listadoCategorias()) {
            return;
        }
        Long idCategoria = leerId("ID de la categoría del producto: ");

        if (idCategoria == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        String nombre = leerTexto("Nombre: ");
        if (nombre.isEmpty()) {
            System.out.println("[ERROR]: el nombre es obligatorio.");
            return;
        }

        Double precio = leerDouble("Precio: " );
        if(precio == null || precio <= 0){
            System.out.println("[ERROR]: el precio debe ser un número mayor a cero. ");
            return;
        }

        String descripcion = leerTexto("Descripción (opcional): ");

        Integer stock = leerEntero("Cantidad de stock: " );
        if (stock == null || stock < 0){
            System.out.println("[ERROR]: el stock debe ser un número mayor o igual a cero. ");
            return;
        }

        String respuesta = leerTexto("Disponible (S/N, Enter = S): ");
        boolean disponible = !respuesta.equalsIgnoreCase("N");

        String imagen = leerTexto("Imagen (nombre del archivo o URL) (opcional): ");

        Producto producto = Producto.builder()
                .nombre (nombre)
                .precio (precio)
                .descripcion (descripcion)
                .stock (stock)
                .imagen (imagen)
                .disponible (disponible)
                .build();

        try {
            Producto guardado = categoriaRepo.agregarProducto(idCategoria, producto);
            String nombreCategoria = categoriaRepo.buscarPorId(idCategoria).get().getNombre();
            System.out.println("Producto creado con ID: " + guardado.getId()
                    + " en la categoría: " + nombreCategoria);
        } catch (IllegalArgumentException e) {
            System.out.println("[ERROR]: " + e.getMessage());
        }
    }

    private static void bajaProducto() {
        if (!listadoProductosActivos()) {
            return;
        }

        Long id = leerId("ID del producto a dar de baja: ");
        if (id == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Producto> resultado = productoRepo.buscarPorId(id);
        if(!productoRepo.eliminarLogico(id)){
            System.out.println("[ERROR]: no existe o ya está dado de baja. " );
        }else{
            Producto producto = resultado.get();
            System.out.println("Producto " + producto.getNombre() + " dado de baja.");
        }
    }

    private static boolean listadoProductosActivos() {
        List<Producto> listaProductos = productoRepo.listarActivos();
        if (listaProductos.isEmpty()){
            System.out.println("No hay productos activos. ");
            return false;
        }else{
            for (Producto p : listaProductos){
                System.out.println("ID: " + p.getId() +
                        " | Nombre: " + p.getNombre() + " | Precio: " + p.getPrecio() +
                        " | Stock: " + p.getStock());
            }
        }
        return true;
    }

    private static void modificarProducto() {
        if (!listadoProductosActivos()){
            return;
        }
        Long idProducto = leerId("ID del producto a modificar: ");

        if (idProducto == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Producto> resultado = productoRepo.buscarPorId(idProducto);
        if (resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: el producto no existe o está dado de baja.");
            return;
        }

        Producto producto = resultado.get();
        System.out.println("Producto: " + producto.getNombre() +
                " | Precio: " + producto.getPrecio() + " | Stock: " + producto.getStock());

        String nombre = leerTexto("Nuevo nombre (Enter para mantener): ");
        if (!nombre.isBlank()){
            producto.setNombre(nombre);
        }

        String precio = leerTexto("Nuevo precio (Enter para mantener): ");
        if (!precio.isBlank()){
            Double nuevoPrecio = convertirDouble(precio);
            if (nuevoPrecio == null || nuevoPrecio <= 0){
                System.out.println("[ERROR]: el precio debe ser un número mayor a 0. ");
                return;
            }
            producto.setPrecio(nuevoPrecio);
        }

        String stock = leerTexto("Nuevo stock (Enter para mantener): ");
        if (!stock.isBlank()){
            Integer nuevoStock = convertirEntero(stock);
            if (nuevoStock == null || nuevoStock < 0){
                System.out.println("[ERROR]: el stock debe ser un número mayor o igual a 0");
                return;
            }
            producto.setStock(nuevoStock);
        }
        productoRepo.guardar(producto);
        System.out.println("Producto modificado correctamente.");
    }

    private static void listadoProductosPorCategoria(){
        List<Categoria> categorias = categoriaRepo.listarActivos();
        if (categorias.isEmpty()){
            System.out.println("No hay categorías activas. ");
            return;
        }
        boolean hayProductos = false;
        for (Categoria c : categorias){
            List<Producto> productos = categoriaRepo.buscarProductosPorCategoria(c.getId());
            for (Producto p : productos){
                System.out.println("ID: " + p.getId() + " | Producto: " + p.getNombre() +
                        " | Precio: " + p.getPrecio() + " | Stock: " + p.getStock() +
                        " | Disponible: " + (p.getDisponible() ? "Sí" : "No") +
                        " | Categoría: "  + c.getNombre());
                hayProductos = true;
            }
        }
        if (!hayProductos) {
            System.out.println("No hay productos activos.");
        }
    }

    private static void menuReportes() {
        int opcion;
        do{
            System.out.println("\n--- REPORTES ---");
            System.out.println("1. Productos por categoría");
            System.out.println("2. Pedidos por usuario");
            System.out.println("3. Pedidos por estado");
            System.out.println("4. Total facturado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion){
                case 1 -> productosPorCategoria();
                case 2 -> pedidosPorUsuario();
                case 3 -> pedidosPorEstado();
                case 4 -> totalFacturado();
                case 0 -> { } /* Vuelve al menú principal */
                default -> System.out.println("Opción inválida.");
            }
        }while (opcion != 0);
    }

    private static void productosPorCategoria(){
        if (!listadoCategorias()) {
            return;
        }

        Long idCategoria = leerId("ID de la categoría: ");

        if (idCategoria == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Categoria> resultado = categoriaRepo.buscarPorId(idCategoria);
        if (resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: la categoría no existe o está dada de baja.");
            return;
        }

        List<Producto> productos = categoriaRepo.buscarProductosPorCategoria(idCategoria);
        if (productos.isEmpty()){
            System.out.println("La categoría no tiene productos activos.");
            return;
        }

        for (Producto p : productos){
            System.out.println("ID: " + p.getId() + " | Producto: " + p.getNombre() +
                    " | Precio: " + p.getPrecio() + " | Stock: " + p.getStock());
        }
    }

    /* ===================== HELPERS NUEVOS ===================== */

    /* Muestra los valores de un enum numerados desde 1 y retorna el elegido,
    o null si la opción no es válida. Sirve para Rol, Estado y FormaPago. */
    private static <E extends Enum<E>> E leerEnum(String titulo, Class<E> tipo) {
        E[] valores = tipo.getEnumConstants();
        System.out.println(titulo + ":");
        for (int i = 0; i < valores.length; i++) {
            System.out.println((i + 1) + ". " + valores[i]);
        }
        Integer opcion = leerEntero("Opción: ");
        if (opcion == null || opcion < 1 || opcion > valores.length) {
            return null;
        }
        return valores[opcion - 1];
    }

    private static String formatearPrecio(Double valor) {
        return String.format(Locale.US, "$%.2f", valor == null ? 0.0 : valor);
    }

    /* Nombre completo del dueño de un pedido (Pedido no conoce a su Usuario). */
    private static String nombreUsuarioDePedido(Long idPedido) {
        return usuarioRepo.buscarUsuarioDePedido(idPedido)
                .map(u -> u.getNombre() + " " + u.getApellido())
                .orElse("(sin usuario)");
    }

    private static void imprimirPedido(Pedido p) {
        System.out.println("ID: " + p.getId() +
                " | Fecha: " + p.getFecha() +
                " | Estado: " + p.getEstado() +
                " | Pago: " + p.getFormaPago() +
                " | Usuario: " + nombreUsuarioDePedido(p.getId()) +
                " | Total: " + formatearPrecio(p.getTotal()));
    }

    /* ===================== USUARIOS ===================== */

    private static void menuUsuarios() {
        int opcion;
        do{
            System.out.println("\n--- USUARIOS ---");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja");
            System.out.println("4. Listado");
            System.out.println("5. Buscar por mail");
            System.out.println("0. Volver");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion){
                case 1 -> altaUsuario();
                case 2 -> modificarUsuario();
                case 3 -> bajaUsuario();
                case 4 -> listadoUsuarios();
                case 5 -> buscarUsuarioPorMail();
                case 0 -> { } /* Vuelve al menú principal */
                default -> System.out.println("Opción inválida.");
            }
        }while (opcion != 0);
    }

    private static void altaUsuario() {
        String nombre = leerTexto("Nombre: ");
        if (nombre.isEmpty()) {
            System.out.println("[ERROR]: el nombre es obligatorio.");
            return;
        }

        String apellido = leerTexto("Apellido: ");
        if (apellido.isEmpty()) {
            System.out.println("[ERROR]: el apellido es obligatorio.");
            return;
        }

        String mail = leerTexto("Mail: ");
        if (mail.isEmpty()) {
            System.out.println("[ERROR]: el mail es obligatorio.");
            return;
        }
        if (usuarioRepo.buscarPorMail(mail).isPresent()) {
            System.out.println("[ERROR]: ya existe un usuario con ese mail.");
            return;
        }

        String celular = leerTexto("Celular (opcional): ");

        String password = leerTexto("Contraseña: ");
        if (password.isEmpty()) {
            System.out.println("[ERROR]: la contraseña es obligatoria.");
            return;
        }

        Rol rol = leerEnum("Rol", Rol.class);
        if (rol == null) {
            System.out.println("[ERROR]: opción de rol inválida.");
            return;
        }

        Usuario usuario = Usuario.builder()
                .nombre(nombre)
                .apellido(apellido)
                .mail(mail)
                .celular(celular)
                .password(password)
                .rol(rol)
                .build();

        try{
            Usuario guardado = usuarioRepo.guardar(usuario);
            System.out.println("Usuario creado con ID: " + guardado.getId());
        }catch(RuntimeException e){
            System.out.println("[ERROR]: no se pudo guardar el usuario.");
        }
    }

    private static boolean listadoUsuarios() {
        List<Usuario> listaUsuario = usuarioRepo.listarActivos();
        if (listaUsuario.isEmpty()){
            System.out.println("No hay usuarios activos. ");
            return false;
        }else{
            for (Usuario u : listaUsuario){
                System.out.println("ID: " + u.getId() +
                        " | Nombre: " + u.getNombre() + " " + u.getApellido() +
                        " | Mail: " + u.getMail() + " | Rol: " + u.getRol());
            }
        }
        return true;
    }

    private static void modificarUsuario() {
        if (!listadoUsuarios()) return;

        Long idUsuario = leerId("ID del usuario a modificar: ");

        if (idUsuario == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Usuario> resultado = usuarioRepo.buscarPorId(idUsuario);
        if (resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: el usuario no existe o está dado de baja.");
            return;
        }

        Usuario u = resultado.get();
        System.out.println("ID: " + u.getId() +
                " | Nombre: " + u.getNombre() + " " + u.getApellido() +
                " | Mail: " + u.getMail() + " | Rol: " + u.getRol() +
                " | Celular: " + u.getCelular());

        String nombre = leerTexto("Nuevo nombre (Enter para mantener): ");
        if (!nombre.isBlank()){
            u.setNombre(nombre);
        }

        String apellido = leerTexto("Nuevo apellido (Enter para mantener): ");
        if (!apellido.isBlank()){
            u.setApellido(apellido);
        }

        String mail = leerTexto("Nuevo mail (Enter para mantener): ");
        if (!mail.isBlank() && !mail.equals(u.getMail())) {
            Optional<Usuario> otro = usuarioRepo.buscarPorMail(mail);
            if (otro.isPresent() && !otro.get().getId().equals(u.getId())) {
                System.out.println("[ERROR]: ese mail ya lo tiene otro usuario.");
                return;
            }
            u.setMail(mail);
        }

        String celular = leerTexto("Nuevo número de celular (Enter para mantener): ");
        if (!celular.isBlank()){
            u.setCelular(celular);
        }

        String password = leerTexto("Nueva contraseña (Enter para mantener): ");
        if (!password.isBlank()){
            u.setPassword(password);
        }

        try{
            usuarioRepo.guardar(u);
            System.out.println("Usuario modificado correctamente.");
        }catch(RuntimeException e){
            System.out.println("[ERROR]: no se pudo guardar el usuario.");
        }
    }

    private static void bajaUsuario() {
        if (!listadoUsuarios()) return;
        Long id = leerId("ID del usuario a dar de baja: ");
        if (id == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Usuario> resultado = usuarioRepo.buscarPorId(id);
        if(!usuarioRepo.eliminarLogico(id)){
            System.out.println("[ERROR]: no existe o ya está dado de baja. " );
        }else{
            Usuario u = resultado.get();
            System.out.println("Usuario " + u.getNombre() + " " + u.getApellido() + " dado de baja.");
        }
    }

    private static void buscarUsuarioPorMail() {

        String mailUsuario = leerTexto("Mail del usuario: ");

        if (mailUsuario.isEmpty()){
            System.out.println("[ERROR]: debe ingresar el mail del usuario. ");
            return;
        }

        Optional<Usuario> usuario = usuarioRepo.buscarPorMail(mailUsuario);
        if (usuario.isEmpty()){
            System.out.println("No existe usuario activo con ese mail");
            return;
        }

        Usuario u = usuario.get();

        System.out.println("ID: " + u.getId() +
                " | Nombre: " + u.getNombre() + " " + u.getApellido() +
                " | Mail: " + u.getMail() + " | Rol: " + u.getRol() +
                " | Celular: " + u.getCelular());
    }

    /* ===================== PEDIDOS ===================== */

    private static void menuPedidos() {
        int opcion;
        do{
            System.out.println("\n--- PEDIDOS ---");
            System.out.println("1. Alta de pedido");
            System.out.println("2. Cambiar estado");
            System.out.println("3. Baja");
            System.out.println("4. Listado");
            System.out.println("5. Pedidos por usuario");
            System.out.println("6. Pedidos por estado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");

            opcion = leerOpcion();

            switch (opcion){
                case 1 -> altaPedido();
                case 2 -> cambiarEstadoPedido();
                case 3 -> bajaPedido();
                case 4 -> listadoPedidos();
                case 5 -> pedidosPorUsuario();
                case 6 -> pedidosPorEstado();
                case 0 -> { } /* Vuelve al menú principal */
                default -> System.out.println("Opción inválida.");
            }
        }while (opcion != 0);
    }

    private static void altaPedido() {
        if (!listadoUsuarios()) return;
        Long usuarioId = leerId("ID del usuario para alta de pedido: ");
        if (usuarioId == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }
        Optional<Usuario> resultado = usuarioRepo.buscarPorId(usuarioId);
        if(resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: no existe o ya está dado de baja. " );
            return;
        }
        Usuario u = resultado.get();

        FormaPago formaPago = leerEnum("Forma de pago", FormaPago.class);
        if (formaPago == null) {
            System.out.println("[ERROR]: opción de forma de pago inválida.");
            return;
        }

        Map<Long, Integer> items = new LinkedHashMap<>();
        boolean seguir = true;
        while (seguir) {
            listadoProductosActivos();
            Long productoId = leerId("ID del producto: ");
            if (productoId == null) {
                System.out.println("[ERROR]: el ID debe ser un número.");
            }else{
                Optional<Producto> producto = productoRepo.buscarPorId(productoId);
                if (producto.isEmpty() || producto.get().isEliminado() || !producto.get().getDisponible()){
                    System.out.println("[ERROR]: el producto no existe o no está disponible.");
                }else{
                    Producto p = producto.get();
                    Integer cantidad = leerEntero("Cantidad: ");
                    int yaCargado = items.getOrDefault(productoId, 0);

                    if (cantidad == null || cantidad <= 0) {
                        System.out.println("[ERROR]: la cantidad debe ser mayor a 0.");
                    } else if (yaCargado + cantidad > p.getStock()) {
                        System.out.println("[ERROR]: stock insuficiente. Disponible: " + (p.getStock() - yaCargado));
                    } else {
                        items.merge(productoId, cantidad, Integer::sum);
                        System.out.println("Agregado: " + p.getNombre() + " x " + cantidad);
                    }
                }
            }
            String resp = leerTexto("¿Cargar otro? (S/N): ");
            seguir = resp.equalsIgnoreCase("S");
        }
        if (items.isEmpty()) {
            System.out.println("[ERROR]: el pedido debe tener al menos un producto.");
            return;
        }

        try {
            Pedido p = pedidoRepo.crearPedido(usuarioId, formaPago, items);

            System.out.println("\nPedido creado con ID: " + p.getId());
            System.out.println("Fecha: " + p.getFecha() + " | Usuario: " +
                    u.getNombre() + " " + u.getApellido() + " | Forma de pago: " +
                    p.getFormaPago());

            for (DetallePedido d : p.getDetallesPedido()) {
                System.out.println("Producto: " + d.getProducto().getNombre() + " | Cantidad: " +
                        d.getCantidad() + " | Subtotal: " + formatearPrecio(d.getSubtotal()));
            }

            System.out.println("Total: " + formatearPrecio(p.getTotal()));
        } catch (IllegalArgumentException e) {
            System.out.println("[ERROR]: " + e.getMessage());
        } catch (RuntimeException e) {
            System.out.println("[ERROR]: no se pudo crear el pedido.");
        }
    }

    private static void cambiarEstadoPedido() {
        if (!listadoPedidos()) return;

        Long pedidoId = leerId("Ingrese el ID del pedido: ");
        if(pedidoId == null){
            System.out.println("[ERROR]: el ID debe ser un número.");
            return;
        }
        Optional<Pedido> resultado = pedidoRepo.buscarPorId(pedidoId);

        if (resultado.isEmpty() || resultado.get().isEliminado()){
            System.out.println("[ERROR]: el pedido no existe o está dado de baja.");
            return;
        }

        Pedido p = resultado.get();
        System.out.println("Estado actual del pedido " + p.getId() + ": " + p.getEstado());

        Estado estado = leerEnum("Nuevo estado", Estado.class);
        if (estado == null){
            System.out.println("[ERROR]: opción de estado inválida.");
            return;
        }
        p.setEstado(estado);

        try{
            pedidoRepo.guardar(p);
            System.out.println("Estado del pedido modificado correctamente.");
            System.out.println("ID del pedido: " + p.getId() + " | Nuevo estado: " + p.getEstado());
        }catch(RuntimeException e){
            System.out.println("[ERROR]: no se pudo guardar el cambio de estado.");
        }
    }

    private static void bajaPedido() {
        if (!listadoPedidos()) return;
        Long id = leerId("ID del pedido a dar de baja: ");
        if (id == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }

        Optional<Pedido> resultado = pedidoRepo.buscarPorId(id);
        if(!pedidoRepo.eliminarLogico(id)){
            System.out.println("[ERROR]: no existe o ya está dado de baja. " );
        }else{
            Pedido p = resultado.get();
            System.out.println("Pedido: " + p.getId() +
                    " | Total:  " + formatearPrecio(p.getTotal()) + " dado de baja con éxito.");
        }
    }

    private static boolean listadoPedidos() {
        List<Pedido> pedidos = pedidoRepo.listarActivos();
        if(pedidos.isEmpty()){
            System.out.println("No hay pedidos activos.");
            return false;
        }
        for(Pedido p : pedidos){
            imprimirPedido(p);
        }
        return true;
    }

    private static void pedidosPorUsuario() {
        if(!listadoUsuarios()) return;

        Long usuarioId = leerId("Ingrese el ID del usuario: " );
        if (usuarioId == null){
            System.out.println("[ERROR]: el ID debe ser un número. ");
            return;
        }
        List<Pedido> pedidos = usuarioRepo.buscarPedidosPorUsuario(usuarioId);
        if(pedidos.isEmpty()){
            System.out.println("El usuario no tiene pedidos activos.");
            return;
        }

        for (Pedido p : pedidos){
            System.out.println("ID: " + p.getId() + " | Fecha: " + p.getFecha() +
                    " | Estado: " + p.getEstado() + " | Forma de pago: " + p.getFormaPago() +
                    " | Total: " + formatearPrecio(p.getTotal()));
        }
    }

    /* Se usa desde el menú Pedidos (opción 6) y desde Reportes (opción 3). */
    private static void pedidosPorEstado() {
        Estado estado = leerEnum("Estado", Estado.class);

        if(estado == null){
            System.out.println("[ERROR]: opción de estado inválida.");
            return;
        }

        List<Pedido> pedidos = pedidoRepo.buscarPorEstado(estado);
        if (pedidos.isEmpty()){
            System.out.println("No hay pedidos con estado " + estado);
            return;
        }

        for (Pedido p : pedidos){
            System.out.println("ID: " + p.getId() + " | Fecha: " + p.getFecha() +
                    " | Usuario: " + nombreUsuarioDePedido(p.getId()) + " | Total: " + formatearPrecio(p.getTotal()));
        }
    }

    private static void totalFacturado() {
        List<Pedido> pedidos = pedidoRepo.buscarPorEstado(Estado.TERMINADO);
        double suma = pedidos.stream()
                .mapToDouble(p -> p.getTotal() == null ? 0.0 : p.getTotal())
                .sum();

        System.out.println("Total facturado: " + formatearPrecio(suma));
    }
}
