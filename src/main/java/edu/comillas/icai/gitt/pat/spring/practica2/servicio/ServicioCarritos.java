package edu.comillas.icai.gitt.pat.spring.practica2.servicio;

import edu.comillas.icai.gitt.pat.spring.practica2.entity.Carrito;
import edu.comillas.icai.gitt.pat.spring.practica2.entity.LineaCarrito;
import edu.comillas.icai.gitt.pat.spring.practica2.repositorio.RepoCarrito;
import edu.comillas.icai.gitt.pat.spring.practica2.repositorio.RepoLineaCarrito;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;


@Service
public class ServicioCarritos {
    @Autowired RepoCarrito repoCarrito;
    @Autowired RepoLineaCarrito repoLineaCarrito;
    private final Logger logger = LoggerFactory.getLogger(getClass());
    @Transactional

    public Carrito anadirLinea(Long idCarrito, LineaCarrito lineaNueva) {
        logger.info("Servicio: Añadiendo línea al carrito " + idCarrito);

        // 1. Buscamos el carrito en la BD. Si no existe, lanzamos un error 404.
        Carrito carrito = repoCarrito.findById(idCarrito)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carrito no encontrado"));

        // 2. Calculamos el coste de esta línea: precio unitario * unidades
        lineaNueva.costeLinea = lineaNueva.precioUnitario * lineaNueva.numeroUnidades;

        // 3. Establecemos la relación: esta línea pertenece a este carrito (FK)
        lineaNueva.carrito = carrito;

        // 4. Actualizamos el precio total del Carrito (Cabecera)
        carrito.precio += lineaNueva.costeLinea;

        // 5. Guardamos la línea y el carrito actualizado
        repoLineaCarrito.save(lineaNueva);
        return repoCarrito.save(carrito);
    }

    //Solo queda borrar la línea

    @Transactional
    public void borrarLinea(Long idLinea) {
        logger.info("Servicio: Borrando línea " + idLinea);

        // 1. Buscamos la línea que queremos borrar
        LineaCarrito linea = repoLineaCarrito.findById(idLinea)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Línea no encontrada"));

        // 2. Obtenemos el carrito al que pertenece para poder restarle el dinero
        Carrito carrito = linea.carrito;

        // 3. Restamos el coste de la línea del total del carrito
        carrito.precio -= linea.costeLinea;

        // 4. Borramos la línea de la BD
        repoLineaCarrito.delete(linea);

        // 5. Guardamos el carrito con el nuevo precio total actualizado
        repoCarrito.save(carrito);
    }
}



