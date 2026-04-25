package edu.comillas.icai.gitt.pat.spring.practica2;

import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;


@CrossOrigin(origins = {"http://localhost:5500", "http://127.0.0.1:5500", "http://localhost:8080"})
//el crossorigin es para permitir que el frontend (que se ejecuta en el puerto 5500) pueda acceder a este backend (que se ejecuta en el puerto 8080). Si no lo pongo, el navegador bloquea la petición por seguridad. Con esto, le digo que permita peticiones desde esos orígenes específicos.s

@RestController //con todo esto decimos que puede recibir peticiones
//si hago un @RequestMaping("/api/carrito"), no tendría que copiar la ruta todo el rato. Podría sólo sobreescribir lo nuevo.
//el controlador se encarga de recibir las peticiones enviadas desde el postman y decide qué hace con ellas y devuelve una respuesta

public class ControladorCarrito {

    private final Map<Long, ModeloCarrito> carritos = new ConcurrentHashMap<>(); //CurrentHashMap ->puede recibir múltiples peticiones a la vez

    @PostMapping("/api/carrito") /// para crear un nuevo carrito
    @ResponseStatus(HttpStatus.CREATED) //envío un "creado" para confirmar
        public ModeloCarrito crea(@RequestBody ModeloCarrito carritoNuevo) {
            carritos.put(carritoNuevo.idCarrito(), carritoNuevo);
            return carritoNuevo;
        }

    @GetMapping("/api/carrito")
    public Collection<ModeloCarrito> listar() {
        return carritos.values();
    }

        //para probar si fuciona --> Postman
    @GetMapping("/api/carrito/{idCarrito}") //para elegir el carrito que quiera (por ID)
    public ModeloCarrito buscar(@PathVariable Long idCarrito){
        if (carritos.get(idCarrito)== null) { //si no tengo ese carrito, devuelvo un null
            // Si no existe
            throw new ResponseStatusException(HttpStatus.NOT_FOUND); //lanzo excepción si no lo encuentro
        }
        return carritos.get(idCarrito);
    }

    @PutMapping("/api/carrito/{idCarrito}") //sirve para actualizar/modificar un carrito existente
    public ModeloCarrito actualizar(@PathVariable Long idCarrito,
                                    @RequestBody ModeloCarrito carritoActualizado) {
        if (!carritos.containsKey(idCarrito)) { //primero debo ver si encuentro el carrito a modificar
            throw new ResponseStatusException(HttpStatus.NOT_FOUND); //lanzo excepción si no lo encuentro
        }
        //si modifico el carrito existente (NO MODIFICO EL ID, SÓLO MODIFICO EL CONTENIDO):
        ModeloCarrito carritoModificado = new ModeloCarrito(
                idCarrito,
                carritoActualizado.idArticulo(),
                carritoActualizado.descripcion(),
                carritoActualizado.unidades(),
                carritoActualizado.precioFinal()
        );

        carritos.put(idCarrito, carritoModificado);
        return carritoModificado;
    }

    @DeleteMapping("/api/carrito/{idCarrito}") //elimino el carrito
    public void borrar(@PathVariable Long idCarrito){
        if (!carritos.containsKey(idCarrito)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND); //lanzo una excepción si no encuentro el carrito seleccionado
        }
        carritos.remove(idCarrito);

    }

}
