package br.com.jovemprogramador.todo.todolist.service;

import java.util.List;

import br.com.jovemprogramador.todo.todolist.entity.Task;

public interface TaskService {

	Task create(Task task);
	List<Task>findAll();
	Task findById(Long id);
	Task update(Long id, Task task);
	void delete(Long id);
	Task markCompleted(Long id);
	Task toggle(Long id);
}
