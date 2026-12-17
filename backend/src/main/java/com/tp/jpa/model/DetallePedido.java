package com.tp.jpa.model;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = false, onlyExplicitlyIncluded = true)
@Entity
public class DetallePedido extends Base {
    private int cantidad;
    private Double subtotal;
    @EqualsAndHashCode.Include
    @ManyToOne
    @JoinColumn(name = "producto_id")
    private Producto producto;

    public void setCantidad(int cantidad) {
        this.cantidad = cantidad;
        calcularSubtotal();
    }

    public void setProducto(Producto producto) {
        this.producto = producto;
        calcularSubtotal();
    }

    public void calcularSubtotal(){
        if (producto != null){
            this.subtotal = this.cantidad * this.producto.getPrecio();
        }
    }
}
