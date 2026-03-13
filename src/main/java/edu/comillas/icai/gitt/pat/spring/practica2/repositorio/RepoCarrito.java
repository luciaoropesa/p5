package edu.comillas.icai.gitt.pat.spring.practica2.repositorio;

import edu.comillas.icai.gitt.pat.spring.practica2.entity.Carrito;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;


public interface RepoCarrito extends CrudRepository<Carrito, Long>  {

}

