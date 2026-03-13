package edu.comillas.icai.gitt.pat.spring.practica2.entity;

import jakarta.persistence.*;


@Entity
public class LineaCarrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;

    @ManyToOne @JoinColumn(name = "id_carrito", referencedColumnName = "idCarrito", nullable = false) public Carrito carrito;

    @Column(nullable = false) public String idArticulo;

    @Column(nullable = false) public Double precioUnitario;

    @Column(nullable = false) public Integer numeroUnidades;

    @Column(nullable = false) public Double costeLinea;

}
