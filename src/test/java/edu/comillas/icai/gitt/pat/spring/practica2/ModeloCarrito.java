package edu.comillas.icai.gitt.pat.spring.practica2;

import org.jspecify.annotations.NonNull;

public record ModeloCarrito(Long idCarrito,
                            Long idArticulo,
                            String descripcion,
                            int unidades,
                            double precioFinal) {
//debo crear una clase carrito con todos los atributos que necesite para definir un carrito
}
