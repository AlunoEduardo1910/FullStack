package br.com.jovemprogramador.todo.todolist.repository;


import org.springframework.data.jpa.repository.JpaRepository; 
import org.springframework.stereotype.Repository;

import br.com.jovemprogramador.todo.todolist.entity.Task; 
@Repository 
public interface TaskRepository extends JpaRepository<Task, Long> { 
// métodos CRUD padrão do JpaRepository já cobrem as necessidades 
} 
