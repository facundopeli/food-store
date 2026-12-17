package com.tp.jpa.repository;

import com.tp.jpa.model.Base;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.EntityTransaction;

import java.util.List;
import java.util.Optional;

import static com.tp.jpa.util.JPAUtil.getEntityManagerFactory;

public abstract class BaseRepository<T extends Base> {
    private final Class<T> entityClass;
    protected final EntityManagerFactory emf = getEntityManagerFactory();

    protected BaseRepository(Class<T> entityClass) {
        this.entityClass = entityClass;
    }

    public Class<T> getEntityClass() {
        return entityClass;
    }

    public T guardar(T entity){
        EntityManager em = emf.createEntityManager();
        EntityTransaction tx = em.getTransaction();
        try{
            tx.begin();
            if (entity.getId() == null) {
                /* Alta: persist() inserta la entidad y le asigna
                el id generado a esta misma instancia. */
                em.persist(entity);
            } else {
                /* Modificación: merge() devuelve una copia gestionada;
                se reasigna para retornar esa copia y no el original. */
                entity = em.merge(entity);
            }

            tx.commit();
            return entity;

        }catch (Exception e){
            if (tx.isActive()) {
                tx.rollback();
            }
            throw new RuntimeException("Error al guardar " + getEntityClass().getSimpleName(), e);
        }finally{
            em.close();
        }
    }

    public Optional<T> buscarPorId(Long id){
        EntityManager em = emf.createEntityManager();
        try{
            T entity = em.find(entityClass, id);
            return Optional.ofNullable(entity);
        } finally{
            em.close();
        }
    }

    public List<T> listarActivos() {
        EntityManager em = emf.createEntityManager();
        try {
            /* Consulta JPQL: retorna todos los registros activos de la entidad
            (los que tienen eliminado = false), excluyendo las bajas lógicas.
            El nombre de la entidad se arma con getEntityClass().getSimpleName()
            para que la misma consulta sirva para cualquier clase que extienda
            Base (Categoria, Producto, etc.). Se usa una consulta tipada
            (createQuery con entityClass) para obtener un List<T> sin casteos. */
            String jpql = "SELECT e FROM " + getEntityClass().getSimpleName()
                    + " e WHERE e.eliminado = false";
            return em.createQuery(jpql, entityClass).getResultList();
        } finally {
            em.close();
        }
    }

    public boolean eliminarLogico(Long id){
        EntityManager em = emf.createEntityManager();
        EntityTransaction tx = em.getTransaction();
        try{
            T entity = em.find(entityClass, id);

            if (entity == null || entity.isEliminado()) {
                return false;
            }

            tx.begin();
            entity.setEliminado(true);
            em.merge(entity);
            tx.commit();
            return true;
        }catch (Exception e){
            if (tx.isActive()) {
                tx.rollback();
            }
            throw new RuntimeException("Error al eliminar " + getEntityClass().getSimpleName(), e);

        }finally{
            em.close();
        }
    }
}
