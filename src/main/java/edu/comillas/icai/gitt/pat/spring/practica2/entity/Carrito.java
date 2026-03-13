package edu.comillas.icai.gitt.pat.spring.practica2.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;


@Entity
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) public Long idCarrito; //strategy significa que la base de datos se encargará de generar el id, y el tipo de generación es autoincremental

    @Column(nullable = false, unique = true) public String idUsuario; //unique implica que no puede haber dos contadores con el mismo nombre

    @Column(nullable = false) public String correo;

    @Column(nullable = false) public Double precio;
}
