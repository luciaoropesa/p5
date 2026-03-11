package edu.comillas.icai.gitt.pat.spring.practica2.repositorio;

import edu.comillas.icai.gitt.pat.spring.practica2.entity.LineaCarrito;
import org.springframework.data.repository.CrudRepository;

public interface RepoLineaCarrito extends CrudRepository<LineaCarrito, Long>{

    //como piden buscar carritos por la id (PK), puedo dejar el Crud vacío

}