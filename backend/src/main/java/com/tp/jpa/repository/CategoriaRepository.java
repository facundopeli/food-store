package com.tp.jpa.repository;

import com.tp.jpa.model.Categoria;
import com.tp.jpa.model.Producto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityTransaction;

import java.util.List;

public class CategoriaRepository extends BaseRepository<Categoria>{

    public CategoriaRepository() {
        super(Categoria.class);
    }

    public List<Producto> buscarProductosPorCategoria(Long categoriaId){
        EntityManager em = emf.createEntityManager();
        try{
            /* Consulta JPQL: retorna los productos activos de una categoría.
            Como la relación es unidireccional y Categoria es la dueña, se
            navega desde Categoria hacia su colección c.productos mediante JOIN.
            Se filtra por el id de la categoría (parámetro nombrado :catId) y
            por p.eliminado = false para excluir las bajas lógicas. */
            String jpql = "SELECT p FROM Categoria c JOIN c.productos p "
                    + "WHERE c.id = :catId AND p.eliminado = false";
            List<Producto> productos = em.createQuery(jpql, Producto.class)
                    .setParameter("catId", categoriaId)
                    .getResultList();
            return productos;
        }finally{
            em.close();
        }
    }

    public Producto agregarProducto(Long categoriaId, Producto producto){
        EntityManager em = emf.createEntityManager();
        EntityTransaction tx = em.getTransaction();
        try{
            tx.begin();
            Categoria categoria = em.find(Categoria.class, categoriaId);
            if (categoria == null || categoria.isEliminado()) {
                throw new IllegalArgumentException("La categoría no existe o está dada de baja");
            }
            em.persist(producto);
            categoria.addProducto(producto);
            tx.commit();

            return producto;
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
            throw new RuntimeException("Error al agregar el producto", e);
        }finally{
            em.close();
        }
    }
}
