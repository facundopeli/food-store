package com.tp.jpa.model;

import com.tp.jpa.model.enums.Estado;
import com.tp.jpa.model.enums.FormaPago;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(callSuper = true)
@Entity
public class Pedido extends Base implements Calculable {
    @Builder.Default
    private LocalDate fecha = LocalDate.now();
    @Enumerated(EnumType.STRING)
    private Estado estado;
    @Builder.Default
    private Double total = 0.0;
    @Enumerated(EnumType.STRING)
    private FormaPago formaPago;
    @Builder.Default
    @ToString.Exclude
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @JoinColumn(name = "pedido_id")
    private Set<DetallePedido> detallesPedido = new HashSet<>();

    @Override
    public void calcularTotal() {
        this.total = this.detallesPedido.stream()
                .mapToDouble(DetallePedido::getSubtotal)
                .sum();
    }

    public void addDetallePedido(int cantidad, Producto producto) {
        DetallePedido existente = findDetallePedidoByProducto(producto);

        if (existente != null) {
            existente.setCantidad(existente.getCantidad() + cantidad);
        } else {
            DetallePedido detalle = DetallePedido.builder()
                    .cantidad(cantidad)
                    .producto(producto)
                    .build();
            detalle.calcularSubtotal();
            this.detallesPedido.add(detalle);
        }
        calcularTotal();
    }
    public DetallePedido findDetallePedidoByProducto(Producto producto) {
        return this.detallesPedido.stream()
                .filter(dp -> dp.getProducto().equals(producto))
                .findFirst()
                .orElse(null);
    }

    public void deleteDetallePedidoByProducto(Producto producto) {
        if (this.detallesPedido.removeIf(dp -> dp.getProducto().equals(producto))) {
            calcularTotal();
        }
    }
}
