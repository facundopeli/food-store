package com.tp.jpa.repository;

import com.tp.jpa.model.Pedido;
import com.tp.jpa.model.Usuario;
import jakarta.persistence.EntityManager;

import java.util.List;
import java.util.Optional;

public class UsuarioRepository extends BaseRepository<Usuario> {

    public UsuarioRepository() {
        super(Usuario.class);
    }

    public Optional<Usuario> buscarPorMail(String mail) {
        EntityManager em = emf.createEntityManager();
        try {
            /* Consulta JPQL: busca un usuario activo por su mail.
            Se filtra con el parámetro nombrado :mail y con u.eliminado = false
            para que un usuario dado de baja no cuente como existente.
            Se usa getResultList() en lugar de getSingleResult() porque este último
            lanza una excepción si no encuentra nada; con la lista, si viene vacía
            se retorna Optional.empty() y si no, Optional.of() con el primero. */
            String jpql = "SELECT u FROM Usuario u WHERE u.mail = :mail AND u.eliminado = false";
            List<Usuario> res = em.createQuery(jpql, Usuario.class)
                    .setParameter("mail", mail)
                    .getResultList();
            return res.isEmpty() ? Optional.empty() : Optional.of(res.get(0));
        } finally {
            em.close();
        }
    }

    public List<Pedido> buscarPedidosPorUsuario(Long idUsuario) {
        EntityManager em = emf.createEntityManager();
        try {
            /* Consulta JPQL: retorna los pedidos activos de un usuario.
            Como la relación es unidireccional y Usuario es el dueño (Pedido no conoce
            a su usuario), se navega desde Usuario hacia su colección u.pedidos con JOIN.
            Se filtra por el id del usuario (parámetro nombrado :uid) y por
            p.eliminado = false para excluir los pedidos dados de baja. */
            String jpql = "SELECT p FROM Usuario u JOIN u.pedidos p "
                    + "WHERE u.id = :uid AND p.eliminado = false";
            List<Pedido> pedidos = em.createQuery(jpql, Pedido.class)
                    .setParameter("uid", idUsuario)
                    .getResultList();
            return pedidos;
        } finally {
            em.close();
        }
    }

    public Optional<Usuario> buscarUsuarioDePedido(Long idPedido) {
        EntityManager em = emf.createEntityManager();
        try {
            /* Consulta JPQL: retorna el usuario dueño de un pedido.
            Hace falta porque la relación es unidireccional Usuario -> Pedido: Pedido no
            tiene un atributo usuario, así que no se puede navegar desde el pedido.
            Se usa el mismo JOIN que en buscarPedidosPorUsuario (desde Usuario hacia
            u.pedidos), pero se filtra por el id del pedido (parámetro nombrado :pid)
            y se selecciona el usuario en lugar del pedido.
            Se filtra u.eliminado = false para mostrar solo usuarios activos: si el
            dueño fue dado de baja, sus pedidos siguen en el sistema pero en los
            listados aparecen como "(sin usuario)".
            Se usa getResultList() y se retorna Optional.empty() si no hay resultado. */
            String jpql = "SELECT u FROM Usuario u JOIN u.pedidos p "
                    + "WHERE p.id = :pid AND u.eliminado = false";
            List<Usuario> res = em.createQuery(jpql, Usuario.class)
                    .setParameter("pid", idPedido)
                    .getResultList();
            return res.isEmpty() ? Optional.empty() : Optional.of(res.get(0));
        } finally {
            em.close();
        }
    }
}
