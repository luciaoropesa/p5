package edu.comillas.icai.gitt.pat.spring.practica2.controlador;


import edu.comillas.icai.gitt.pat.spring.practica2.entity.Carrito;
import edu.comillas.icai.gitt.pat.spring.practica2.entity.LineaCarrito;
import edu.comillas.icai.gitt.pat.spring.practica2.servicio.ServicioCarritos;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class ControladorCarritos {

    @Autowired
    ServicioCarritos servicioCarritos;
    @PostMapping("/api/carritos/{id}")
    @ResponseStatus(HttpStatus.CREATED)
    public Carrito añadirLinea(@PathVariable Long id, @RequestBody LineaCarrito linea) {  //@RequestBody indica que el cuerpo de la solicitud HTTP se debe deserializar en un objeto Contador, y @RequestHeader("Authorization") indica que se espera un encabezado de autorización en la solicitud, y su valor se asignará a la variable credenciales

        return servicioCarritos.anadirLinea(id,linea);
    }



    @DeleteMapping("/api/lineas/{idLinea}")
    @ResponseStatus(HttpStatus.NO_CONTENT) // Si sale bien, devuelve código 204 (No Content)
    public void borrarLinea(@PathVariable Long idLinea) {

        servicioCarritos.borrarLinea(idLinea);
    }
}
