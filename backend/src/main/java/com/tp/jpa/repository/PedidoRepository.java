package com.tp.jpa.repository;

import com.tp.jpa.model.Categoria;
import com.tp.jpa.model.Pedido;
import com.tp.jpa.model.Producto;
import com.tp.jpa.model.Usuario;
import com.tp.jpa.model.enums.Estado;
import com.tp.jpa.model.enums.FormaPago;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityTransaction;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class PedidoRepository extends BaseRepository<Pedido> {

    public PedidoRepository() {
        super(Pedido.class);
    }

    public List<Pedido> buscarPorEstado(Estado estado) {
        EntityManager em = emf.createEntityManager();
        /* Consulta JPQL: retorna los pedidos activos que tienen un estado determinado.
        No necesita JOIN porque el estado es un campo propio de Pedido.
        Se filtra con el parámetro nombrado :estado y con p.eliminado = false para
        excluir las bajas lógicas. Se le pasa el enum directamente: como el campo
        tiene @Enumerated(EnumType.STRING), JPA lo compara por su nombre
        (PENDIENTE, CONFIRMADO, TERMINADO o CANCELADO). */
        try {
            String jpql = "SELECT p FROM Pedido p WHERE p.estado = :estado AND p.eliminado = false";
            List<Pedido> pedidos = em.createQuery(jpql, Pedido.class)
                    .setParameter("estado", estado)
                    .getResultList();
            return pedidos;
        } finally {
            em.close();
        }
    }

    public Pedido crearPedido(Long idUsuario, FormaPago formaPago, Map<Long, Integer> items) {
        EntityManager em = emf.createEntityManager();
        EntityTransaction tx = em.getTransaction();
        /* Alta de pedido en una única transacción atómica (sección 5.4.1).
        Recibe solo IDs (usuario y productos con su cantidad) porque las entidades
        tienen que ser buscadas con em.find en este mismo EntityManager para estar
        gestionadas. Pasos: se busca el usuario, se crea el Pedido (fecha de hoy,
        PENDIENTE y la forma de pago), y por cada item se busca el Producto, se
        vuelve a validar que exista, esté activo, disponible y con stock suficiente,
        se agrega el detalle con addDetallePedido (que calcula el subtotal) y se
        baja el stock. Como el Producto está gestionado, el cambio de stock se
        guarda solo en el commit, sin merge(). Después se calcula el total, se
        persiste el pedido (los detalles se guardan por cascade = ALL) y se agrega
        a usuario.pedidos, que es lo que completa la columna usuario_id.
        Si cualquier validación falla se lanza IllegalArgumentException y el catch
        hace rollback: no se guarda nada y el stock no se modifica. */
        try{
            tx.begin();
            Usuario usuario = em.find(Usuario.class, idUsuario);
            if (usuario == null || usuario.isEliminado()) {
                throw new IllegalArgumentException("El usuario no existe o está dado de baja");
            }

            Pedido pedido = Pedido.builder()
                    .fecha(LocalDate.now())
                    .estado(Estado.PENDIENTE)
                    .formaPago(formaPago)
                    .build();

            for (Map.Entry<Long, Integer> item : items.entrySet()) {
                Long idProducto = item.getKey();
                Integer cantidad = item.getValue();
                Producto producto = em.find(Producto.class, idProducto);
                if(producto == null || producto.isEliminado() || !producto.getDisponible()) {
                    throw new IllegalArgumentException("El producto " + idProducto + " no existe o no está disponible.");
                }
                if (cantidad > producto.getStock()) {
                    throw new IllegalArgumentException("Stock insuficiente de " + producto.getNombre() + ". Disponible: " + producto.getStock());
                }
                pedido.addDetallePedido(cantidad, producto);
                producto.setStock(producto.getStock() - cantidad);
            }
            pedido.calcularTotal();
            em.persist(pedido);
            usuario.addPedido(pedido);
            tx.commit();

            return pedido;
        } catch (IllegalArgumentException e) {
            /* Error de validación propio: se deshace la transacción y se
            relanza tal cual para que Main muestre el mensaje. */
            if (tx.isActive()) {
                tx.rollback();
            }
            throw e;
        } catch (Exception e) {
            /* Cualquier otro error: rollback y se envuelve con la causa. */
            if (tx.isActive()) {
                tx.rollback();
            }
            throw new RuntimeException("Error al crear el pedido", e);
        }finally{
            em.close();
        }
    }
}
